import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { requireAdmin, assertMutationOrigin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { caseStudyInputSchema, validationIssues } from "@/lib/validation";
import { isFutureDate } from "@/lib/admin-features";
import { saveCurrentRevision } from "@/lib/revisions";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  const { id } = await params;
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = caseStudyInputSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the highlighted fields.", 400, validationIssues(parsed.error));
  if (parsed.data.scheduledAt && !isFutureDate(parsed.data.scheduledAt)) {
    return errorResponse("INVALID_SCHEDULE", "Choose a publish time in the future.", 400);
  }
  const db = await getDb();
  if (!(await saveCurrentRevision(db, "case_study", id, user.id))) {
    return errorResponse("NOT_FOUND", "Case study not found.", 404);
  }
  const status = parsed.data.scheduledAt ? "draft" : parsed.data.status;
  const publishedAt = parsed.data.scheduledAt ? null : parsed.data.publishedAt || (status === "published" ? new Date().toISOString() : null);
  await db.prepare("UPDATE case_studies SET slug=?, client=?, title=?, service_category=?, challenge=?, strategy=?, execution=?, results=?, testimonial=?, cover_media_id=?, featured=?, sort_order=?, status=?, published_at=?, scheduled_at=?, updated_at=? WHERE id=?")
    .bind(parsed.data.slug, parsed.data.client, parsed.data.title, parsed.data.serviceCategory, parsed.data.challenge, parsed.data.strategy, parsed.data.execution, parsed.data.results, parsed.data.testimonial, parsed.data.coverMediaId || null, parsed.data.featured ? 1 : 0, parsed.data.sortOrder, status, publishedAt, parsed.data.scheduledAt || null, new Date().toISOString(), id)
    .run();
  await recordActivity(db, { actorUserId: user.id, action: "case_study.update", entityType: "case_study", entityId: id, metadata: { slug: parsed.data.slug, status, scheduledAt: parsed.data.scheduledAt || null } });
  await db.prepare("DELETE FROM case_study_metrics WHERE case_study_id = ?").bind(id).run();
  /* db.batch() rejects an empty statement list, so rows that carry no metrics
     (concept/demo entries, which ship without fabricated results) must skip
     the round trip rather than fail the whole update. */
  if (parsed.data.metrics.length > 0) {
    await db.batch(parsed.data.metrics.map((metric, index) => db.prepare("INSERT INTO case_study_metrics (id,case_study_id,label,value,sort_order) VALUES (?, ?, ?, ?, ?)").bind(crypto.randomUUID(), id, metric.label, metric.value, index)));
  }
  return json({ id });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const { id } = await params;
  const db = await getDb();
  await db.prepare("DELETE FROM case_studies WHERE id = ?").bind(id).run();
  await recordActivity(db, { actorUserId: user.id, action: "case_study.delete", entityType: "case_study", entityId: id });
  return json({ id });
}

export const config = { runtime: "nodejs" };