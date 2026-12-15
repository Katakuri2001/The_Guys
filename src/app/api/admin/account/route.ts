import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { assertMutationOrigin, requireUser } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { getCookieHeader, hashPassword, hashToken, verifyPassword } from "@/lib/auth";
import { accountPasswordSchema, accountProfileSchema, validationIssues } from "@/lib/validation";

export async function GET() {
  const user = await requireUser();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  return json({
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    },
  });
}

export async function PATCH(request: Request) {
  const user = await requireUser();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (user.mustChangePassword) return errorResponse("PASSWORD_CHANGE_REQUIRED", "Change your temporary password before editing your profile.", 403);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);

  let body: unknown;
  try {
    body = parseJsonBody(await request.json());
  } catch {
    return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400);
  }
  const parsed = accountProfileSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check your account details.", 400, validationIssues(parsed.error));

  const db = await getDb();
  const row = await db.prepare("SELECT password_hash FROM users WHERE id = ?").bind(user.id).first<{ password_hash: string }>();
  if (!row) return errorResponse("NOT_FOUND", "Account not found.", 404);
  if (!(await verifyPassword(parsed.data.currentPassword, row.password_hash))) {
    return errorResponse("INVALID_CREDENTIALS", "Your current password is incorrect.", 401);
  }

  const existing = await db.prepare("SELECT id FROM users WHERE LOWER(email) = ? AND id != ?")
    .bind(parsed.data.email, user.id)
    .first<{ id: string }>();
  if (existing) return errorResponse("EMAIL_IN_USE", "That email address is already associated with another account.", 409);

  await db.prepare("UPDATE users SET display_name = ?, email = ?, updated_at = ? WHERE id = ?")
    .bind(parsed.data.displayName, parsed.data.email, new Date().toISOString(), user.id)
    .run();
  await recordActivity(db, {
    actorUserId: user.id,
    action: "account.profile.update",
    entityType: "user",
    entityId: user.id,
    metadata: { emailChanged: parsed.data.email !== user.email, displayNameChanged: parsed.data.displayName !== user.displayName },
  });

  return json({
    user: {
      id: user.id,
      email: parsed.data.email,
      displayName: parsed.data.displayName,
      role: user.role,
      mustChangePassword: false,
    },
  });
}

export async function PUT(request: Request) {
  const user = await requireUser();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  const cookieStore = await cookies();
  const token = getCookieHeader(cookieStore.toString(), "aurevia_session");
  if (!token) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const tokenHash = await hashToken(token);

  let body: unknown;
  try {
    body = parseJsonBody(await request.json());
  } catch {
    return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400);
  }
  const parsed = accountPasswordSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the new password requirements.", 400, validationIssues(parsed.error));

  const db = await getDb();
  const row = await db.prepare("SELECT password_hash FROM users WHERE id = ?").bind(user.id).first<{ password_hash: string }>();
  if (!row) return errorResponse("NOT_FOUND", "Account not found.", 404);
  if (!(await verifyPassword(parsed.data.currentPassword, row.password_hash))) {
    return errorResponse("INVALID_CREDENTIALS", "Your current password is incorrect.", 401);
  }
  if (await verifyPassword(parsed.data.newPassword, row.password_hash)) {
    return errorResponse("PASSWORD_UNCHANGED", "Choose a new password that differs from your current password.", 400);
  }

  const passwordHash = await hashPassword(parsed.data.newPassword);
  await db.prepare("UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?")
    .bind(passwordHash, new Date().toISOString(), user.id)
    .run();
  await db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").bind(user.id, tokenHash).run();
  await recordActivity(db, {
    actorUserId: user.id,
    action: "account.password.update",
    entityType: "user",
    entityId: user.id,
  });

  return json({ updated: true, otherSessionsRevoked: true });
}

export const config = { runtime: "nodejs" };
