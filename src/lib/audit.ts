import type { D1Database } from "@cloudflare/workers-types";

export type AuditAction =
  | "auth.login"
  | "auth.logout"
  | "post.create"
  | "post.update"
  | "post.delete"
  | "case_study.create"
  | "case_study.update"
  | "case_study.delete"
  | "package.create"
  | "package.update"
  | "package.delete"
  | "service.create"
  | "service.update"
  | "service.delete"
  | "media.upload"
  | "media.delete"
  | "lead.list"
  | "category.create"
  | "category.update"
  | "category.delete"
  | "content.update";

export interface AuditEntry {
  actorUserId: string;
  action: AuditAction | string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}

/**
 * Record a single audit-trail entry in activity_logs.
 *
 * Best-effort: a failure to write the audit row is logged but never masks the
 * already-completed mutation. Callers that need atomicity should use db.batch()
 * with the mutation statement instead.
 */
export async function recordActivity(db: D1Database, entry: AuditEntry): Promise<void> {
  const now = new Date().toISOString();
  try {
    await db
      .prepare(
        "INSERT INTO activity_logs (id, actor_user_id, action, entity_type, entity_id, metadata_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      .bind(
        crypto.randomUUID(),
        entry.actorUserId,
        entry.action,
        entry.entityType,
        entry.entityId ?? null,
        JSON.stringify(entry.metadata ?? {}),
        now,
      )
      .run();
  } catch (err) {
    // Never let audit logging break the primary operation.
    console.error("recordActivity failed:", err);
  }
}
