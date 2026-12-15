import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { assertMutationOrigin, requireAdmin, requireAdministrator } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { teamUserCreateSchema, validationIssues } from "@/lib/validation";

export async function GET() {
  const user = await requireAdministrator();
  if (!user) return errorResponse("FORBIDDEN", "Administrator access is required.", 403);
  const db = await getDb();
  const result = await db.prepare(
    "SELECT id, email, display_name, role, is_active, must_change_password, created_at, updated_at FROM users ORDER BY created_at ASC",
  ).all<Record<string, unknown>>();
  return json(result.results.map((row) => ({
    id: String(row.id),
    email: String(row.email),
    displayName: String(row.display_name),
    role: String(row.role),
    isActive: Number(row.is_active) === 1,
    mustChangePassword: Number(row.must_change_password) === 1,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  })));
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return errorResponse("FORBIDDEN", "Administrator access is required.", 403);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  if (user.role !== "admin") return errorResponse("FORBIDDEN", "Administrator access is required.", 403);
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = teamUserCreateSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the new team member details.", 400, validationIssues(parsed.error));
  const db = await getDb();
  const current = await db.prepare("SELECT password_hash FROM users WHERE id = ? AND is_active = 1")
    .bind(user.id).first<{ password_hash: string }>();
  if (!current || !(await verifyPassword(parsed.data.currentPassword, current.password_hash))) {
    return errorResponse("INVALID_CREDENTIALS", "Your current password is incorrect.", 401);
  }
  const existing = await db.prepare("SELECT id FROM users WHERE LOWER(email) = ?")
    .bind(parsed.data.email).first<{ id: string }>();
  if (existing) return errorResponse("EMAIL_IN_USE", "That email address already has an account.", 409);

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const passwordHash = await hashPassword(parsed.data.temporaryPassword);
  await db.prepare(
    "INSERT INTO users (id, email, display_name, password_hash, role, is_active, must_change_password, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, 1, ?, ?)",
  ).bind(id, parsed.data.email, parsed.data.displayName, passwordHash, parsed.data.role, now, now).run();
  await recordActivity(db, {
    actorUserId: user.id,
    action: "team.create",
    entityType: "user",
    entityId: id,
    metadata: { role: parsed.data.role },
  });
  return json({ id, email: parsed.data.email, displayName: parsed.data.displayName, role: parsed.data.role, mustChangePassword: true }, 201);
}

export const config = { runtime: "nodejs" };
