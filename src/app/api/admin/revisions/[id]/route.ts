import { requireAdmin, assertMutationOrigin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { errorResponse, json } from "@/lib/http";
import { postInputSchema, caseStudyInputSchema, validationIssues } from "@/lib/validation";
import { isFutureDate } from "@/lib/admin-features";
import { parseRevisionSnapshot, saveCurrentRevision } from "@/lib/revisions";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  const { id } = await params;
  const db = await getDb();
  const revision = await db.prepare(
    "SELECT entity_type, entity_id, snapshot_json FROM content_revisions WHERE id = ?",
  ).bind(id).first<{ entity_type: string; entity_id: string; snapshot_json: string }>();
  if (!revision) return errorResponse("NOT_FOUND", "Content revision not found.", 404);
  const snapshot = parseRevisionSnapshot(revision.snapshot_json);

  if (revision.entity_type === "post") {
    const parsed = postInputSchema.safeParse(snapshot);
    if (!parsed.success) return errorResponse("INVALID_REVISION", "This saved post version can no longer be restored.", 409, validationIssues(parsed.error));
    if (parsed.data.scheduledAt && !isFutureDate(parsed.data.scheduledAt)) {
      return errorResponse("INVALID_REVISION", "This scheduled version is no longer in the future.", 409);
    }
    if (!(await saveCurrentRevision(db, "post", revision.entity_id, user.id))) {
      return errorResponse("NOT_FOUND", "Post no longer exists.", 404);
    }
    const data = parsed.data;
    const status = data.scheduledAt ? "draft" : data.status;
    const publishedAt = data.scheduledAt ? null : data.publishedAt || (status === "published" ? new Date().toISOString() : null);
    await db.prepare(
      "UPDATE posts SET slug=?, title=?, excerpt=?, body=?, category_id=?, cover_media_id=?, status=?, featured=?, sort_order=?, seo_title=?, seo_description=?, published_at=?, scheduled_at=?, updated_at=? WHERE id=?",
    ).bind(data.slug, data.title, data.excerpt, data.body, data.categoryId, data.coverMediaId || null, status, data.featured ? 1 : 0, data.sortOrder, data.seoTitle, data.seoDescription, publishedAt, data.scheduledAt || null, new Date().toISOString(), revision.entity_id).run();
  } else if (revision.entity_type === "case_study") {
    const parsed = caseStudyInputSchema.safeParse(snapshot);
    if (!parsed.success) return errorResponse("INVALID_REVISION", "This saved case-study version can no longer be restored.", 409, validationIssues(parsed.error));
    if (parsed.data.scheduledAt && !isFutureDate(parsed.data.scheduledAt)) {
      return errorResponse("INVALID_REVISION", "This scheduled version is no longer in the future.", 409);
    }
    if (!(await saveCurrentRevision(db, "case_study", revision.entity_id, user.id))) {
      return errorResponse("NOT_FOUND", "Case study no longer exists.", 404);
    }
    const data = parsed.data;
    const status = data.scheduledAt ? "draft" : data.status;
    const publishedAt = data.scheduledAt ? null : data.publishedAt || (status === "published" ? new Date().toISOString() : null);
    const statements = [
      db.prepare(
        "UPDATE case_studies SET slug=?, client=?, title=?, service_category=?, challenge=?, strategy=?, execution=?, results=?, testimonial=?, cover_media_id=?, featured=?, sort_order=?, status=?, published_at=?, scheduled_at=?, updated_at=? WHERE id=?",
      ).bind(data.slug, data.client, data.title, data.serviceCategory, data.challenge, data.strategy, data.execution, data.results, data.testimonial, data.coverMediaId || null, data.featured ? 1 : 0, data.sortOrder, status, publishedAt, data.scheduledAt || null, new Date().toISOString(), revision.entity_id),
      db.prepare("DELETE FROM case_study_metrics WHERE case_study_id = ?").bind(revision.entity_id),
      ...data.metrics.map((metric, index) => db.prepare(
        "INSERT INTO case_study_metrics (id, case_study_id, label, value, sort_order) VALUES (?, ?, ?, ?, ?)",
      ).bind(crypto.randomUUID(), revision.entity_id, metric.label, metric.value, index)),
    ];
    await db.batch(statements);
  } else {
    return errorResponse("INVALID_REVISION", "This revision type is not supported.", 409);
  }

  await recordActivity(db, {
    actorUserId: user.id,
    action: "content.revision.restore",
    entityType: revision.entity_type,
    entityId: revision.entity_id,
    metadata: { revisionId: id },
  });
  return json({ restored: true });
}

export const config = { runtime: "nodejs" };
