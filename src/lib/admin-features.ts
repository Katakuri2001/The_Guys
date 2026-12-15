import type { D1Database } from "@cloudflare/workers-types";

export function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export function buildCsv(headers: string[], rows: Array<Array<unknown>>): string {
  return [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

export function isFutureDate(value: string, now = new Date()): boolean {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && timestamp > now.getTime();
}

interface ScheduledRow {
  id: string;
  actor_user_id: string;
}

async function publishDueRows(
  db: D1Database,
  entity: "post" | "case_study",
  now: string,
): Promise<number> {
  const table = entity === "post" ? "posts" : "case_studies";
  const action = entity === "post" ? "post.publish.scheduled" : "case_study.publish.scheduled";
  const actorColumn = entity === "post" ? "author_id" : "NULL";
  const due = await db.prepare(
    `SELECT id, ${actorColumn} AS actor_user_id FROM ${table} WHERE status = 'draft' AND scheduled_at IS NOT NULL AND scheduled_at <= ?`,
  ).bind(now).all<ScheduledRow>();

  if (due.results.length === 0) return 0;
  const statements = due.results.flatMap((row) => [
    db.prepare(
      `UPDATE ${table} SET status = 'published', published_at = ?, scheduled_at = NULL, updated_at = ? WHERE id = ? AND status = 'draft' AND scheduled_at <= ?`,
    ).bind(now, now, row.id, now),
    db.prepare(
      "INSERT INTO activity_logs (id, actor_user_id, action, entity_type, entity_id, metadata_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
    ).bind(crypto.randomUUID(), row.actor_user_id || null, action, entity, row.id, "{}", now),
  ]);
  await db.batch(statements);
  return due.results.length;
}

export async function publishDueContent(db: D1Database, at = new Date()): Promise<{ posts: number; caseStudies: number }> {
  const now = at.toISOString();
  const [posts, caseStudies] = await Promise.all([
    publishDueRows(db, "post", now),
    publishDueRows(db, "case_study", now),
  ]);
  return { posts, caseStudies };
}
