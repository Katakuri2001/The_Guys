import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { requireAdmin, assertMutationOrigin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { postInputSchema, validationIssues } from "@/lib/validation";
import { isFutureDate } from "@/lib/admin-features";
import { saveCurrentRevision } from "@/lib/revisions";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  const { id } = await params;
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = postInputSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the highlighted fields.", 400, validationIssues(parsed.error));
  if (parsed.data.scheduledAt && !isFutureDate(parsed.data.scheduledAt)) {
    return errorResponse("INVALID_SCHEDULE", "Choose a publish time in the future.", 400);
  }
  const db = await getDb();
  if (!(await saveCurrentRevision(db, "post", id, user.id))) {
    return errorResponse("NOT_FOUND", "Post not found.", 404);
  }
  const status = parsed.data.scheduledAt ? "draft" : parsed.data.status;
  const publishedAt = parsed.data.scheduledAt ? null : parsed.data.publishedAt || (status === "published" ? new Date().toISOString() : null);
  await db.prepare("UPDATE posts SET slug=?, title=?, excerpt=?, body=?, category_id=?, cover_media_id=?, status=?, featured=?, sort_order=?, seo_title=?, seo_description=?, published_at=?, scheduled_at=?, updated_at=? WHERE id=?")
    .bind(parsed.data.slug, parsed.data.title, parsed.data.excerpt, parsed.data.body, parsed.data.categoryId, parsed.data.coverMediaId || null, status, parsed.data.featured ? 1 : 0, parsed.data.sortOrder, parsed.data.seoTitle, parsed.data.seoDescription, publishedAt, parsed.data.scheduledAt || null, new Date().toISOString(), id)
    .run();
  await recordActivity(db, { actorUserId: user.id, action: "post.update", entityType: "post", entityId: id, metadata: { slug: parsed.data.slug, status, scheduledAt: parsed.data.scheduledAt || null } });
  return json({ id });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const { id } = await params;
  const db = await getDb();
  await db.prepare("DELETE FROM posts WHERE id = ?").bind(id).run();
  await recordActivity(db, { actorUserId: user.id, action: "post.delete", entityType: "post", entityId: id });
  return json({ id });
}

export const config = { runtime: "nodejs" };