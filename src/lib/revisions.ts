import type { D1Database } from "@cloudflare/workers-types";

export type RevisionEntity = "post" | "case_study";

type RevisionSnapshot = Record<string, unknown>;

export async function saveCurrentRevision(
  db: D1Database,
  entityType: RevisionEntity,
  entityId: string,
  actorUserId: string,
): Promise<boolean> {
  const table = entityType === "post" ? "posts" : "case_studies";
  const row = await db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(entityId).first<Record<string, unknown>>();
  if (!row) return false;

  let snapshot: RevisionSnapshot;
  if (entityType === "post") {
    snapshot = {
      slug: row.slug, title: row.title, excerpt: row.excerpt, body: row.body,
      categoryId: row.category_id, coverMediaId: row.cover_media_id ?? "",
      seoTitle: row.seo_title, seoDescription: row.seo_description,
      status: row.status, featured: Number(row.featured) === 1,
      sortOrder: Number(row.sort_order), publishedAt: row.published_at ?? "",
      scheduledAt: row.scheduled_at ?? "",
    };
  } else {
    const metrics = await db.prepare(
      "SELECT label, value FROM case_study_metrics WHERE case_study_id = ? ORDER BY sort_order ASC",
    ).bind(entityId).all<{ label: string; value: string }>();
    snapshot = {
      slug: row.slug, client: row.client, title: row.title,
      serviceCategory: row.service_category, challenge: row.challenge,
      strategy: row.strategy, execution: row.execution, results: row.results,
      testimonial: row.testimonial, coverMediaId: row.cover_media_id ?? "",
      featured: Number(row.featured) === 1, sortOrder: Number(row.sort_order),
      status: row.status, publishedAt: row.published_at ?? "",
      scheduledAt: row.scheduled_at ?? "", metrics: metrics.results,
    };
  }

  const now = new Date().toISOString();
  await db.batch([
    db.prepare(
      "INSERT INTO content_revisions (id, entity_type, entity_id, actor_user_id, snapshot_json, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    ).bind(crypto.randomUUID(), entityType, entityId, actorUserId, JSON.stringify(snapshot), now),
    db.prepare(
      "DELETE FROM content_revisions WHERE entity_type = ? AND entity_id = ? AND id NOT IN (SELECT id FROM content_revisions WHERE entity_type = ? AND entity_id = ? ORDER BY created_at DESC LIMIT 50)",
    ).bind(entityType, entityId, entityType, entityId),
  ]);
  return true;
}

export function parseRevisionSnapshot(value: unknown): unknown | null {
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}
