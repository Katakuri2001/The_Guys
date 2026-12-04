import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { requireAdmin, assertMutationOrigin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { serviceInputSchema, validationIssues } from "@/lib/validation";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  const { id } = await params;
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = serviceInputSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the highlighted fields.", 400, validationIssues(parsed.error));
  const db = await getDb();
  await db.prepare("UPDATE services SET slug=?, name=?, tagline=?, description=?, icon=?, accent=?, sort_order=?, is_active=? WHERE id=?")
    .bind(parsed.data.slug, parsed.data.name, parsed.data.tagline, parsed.data.description, parsed.data.icon, parsed.data.accent, parsed.data.sortOrder, parsed.data.isActive ? 1 : 0, id)
    .run();
  await recordActivity(db, { actorUserId: user.id, action: "service.update", entityType: "service", entityId: id, metadata: { slug: parsed.data.slug } });
  return json({ id });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const { id } = await params;
  const db = await getDb();
  await db.prepare("DELETE FROM services WHERE id = ?").bind(id).run();
  await recordActivity(db, { actorUserId: user.id, action: "service.delete", entityType: "service", entityId: id });
  return json({ id });
}

export const config = { runtime: "nodejs" };
