import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { assertMutationOrigin, requireAdmin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { teamUserUpdateSchema, validationIssues } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("FORBIDDEN", "Administrator access is required.", 403);
  if (user.role !== "admin") return errorResponse("FORBIDDEN", "Administrator access is required.", 403);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  const { id } = await params;
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = teamUserUpdateSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the team member changes.", 400, validationIssues(parsed.error));

  const db = await getDb();
  const [current, target] = await Promise.all([
    db.prepare("SELECT password_hash FROM users WHERE id = ? AND is_active = 1").bind(user.id).first<{ password_hash: string }>(),
    db.prepare("SELECT id, role, is_active FROM users WHERE id = ?").bind(id).first<{ id: string; role: string; is_active: number }>(),
  ]);
  if (!current || !(await verifyPassword(parsed.data.currentPassword, current.password_hash))) {
    return errorResponse("INVALID_CREDENTIALS", "Your current password is incorrect.", 401);
  }
  if (!target) return errorResponse("NOT_FOUND", "Team member not found.", 404);
  if (id === user.id && parsed.data.isActive === false) {
    return errorResponse("SELF_DEACTIVATION", "You cannot disable your own account.", 400);
  }

  const nextRole = parsed.data.role ?? target.role;
  const nextActive = parsed.data.isActive ?? Number(target.is_active) === 1;
  if (target.role === "admin" && Number(target.is_active) === 1 && (nextRole !== "admin" || !nextActive)) {
    const activeAdmins = await db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_active = 1")
      .first<{ count: number }>();
    if (Number(activeAdmins?.count ?? 0) <= 1) {
      return errorResponse("LAST_ADMIN", "At least one active administrator must remain.", 409);
    }
  }

  const passwordHash = parsed.data.resetPassword ? await hashPassword(parsed.data.resetPassword) : null;
  const now = new Date().toISOString();
  const statements = [
    db.prepare(
      "UPDATE users SET role = ?, is_active = ?, password_hash = COALESCE(?, password_hash), must_change_password = CASE WHEN ? = 1 THEN 1 ELSE must_change_password END, updated_at = ? WHERE id = ?",
    ).bind(nextRole, nextActive ? 1 : 0, passwordHash, passwordHash ? 1 : 0, now, id),
  ];
  if (!nextActive || passwordHash) {
    statements.push(db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id));
  }
  await db.batch(statements);
  await recordActivity(db, {
    actorUserId: user.id,
    action: "team.update",
    entityType: "user",
    entityId: id,
    metadata: {
      role: nextRole,
      isActive: nextActive,
      passwordReset: Boolean(passwordHash),
    },
  });
  return json({ id, role: nextRole, isActive: nextActive, passwordReset: Boolean(passwordHash) });
}

export const config = { runtime: "nodejs" };
