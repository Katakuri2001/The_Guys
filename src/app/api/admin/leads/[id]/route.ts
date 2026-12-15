import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { requireAdmin, assertMutationOrigin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { leadStatusSchema, validationIssues } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);

  const { id } = await params;
  let body: unknown;
  try {
    body = parseJsonBody(await request.json());
  } catch {
    return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = leadStatusSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please choose a valid lead status.", 400, validationIssues(parsed.error));

  const db = await getDb();
  const lead = await db.prepare("SELECT id FROM leads WHERE id = ?").bind(id).first<{ id: string }>();
  if (!lead) return errorResponse("NOT_FOUND", "Lead not found.", 404);

  if (parsed.data.assigneeUserId) {
    const owner = await db.prepare("SELECT id FROM users WHERE id = ? AND is_active = 1")
      .bind(parsed.data.assigneeUserId)
      .first<{ id: string }>();
    if (!owner) return errorResponse("INVALID_ASSIGNEE", "Choose an active team member.", 400);
  }

  const updates = ["status = ?"];
  const values: Array<string | null> = [parsed.data.status];
  if (parsed.data.internalNote !== undefined) {
    updates.push("internal_note = ?");
    values.push(parsed.data.internalNote);
  }
  if (parsed.data.assigneeUserId !== undefined) {
    updates.push("assignee_user_id = ?");
    values.push(parsed.data.assigneeUserId);
  }
  if (parsed.data.followUpAt !== undefined) {
    updates.push("follow_up_at = ?");
    values.push(parsed.data.followUpAt);
  }
  values.push(id);
  await db.prepare(`UPDATE leads SET ${updates.join(", ")} WHERE id = ?`).bind(...values).run();
  await recordActivity(db, {
    actorUserId: user.id,
    action: "lead.update",
    entityType: "lead",
    entityId: id,
    metadata: {
      status: parsed.data.status,
      assigned: parsed.data.assigneeUserId !== undefined,
      followUpUpdated: parsed.data.followUpAt !== undefined,
    },
  });
  return json({
    id,
    status: parsed.data.status,
    internalNote: parsed.data.internalNote,
    assigneeUserId: parsed.data.assigneeUserId,
    followUpAt: parsed.data.followUpAt,
  });
}

export const config = { runtime: "nodejs" };
