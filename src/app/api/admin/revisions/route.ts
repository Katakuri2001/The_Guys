import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { errorResponse, json } from "@/lib/http";
import { parseRevisionSnapshot } from "@/lib/revisions";

export async function GET(request: Request) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const params = new URL(request.url).searchParams;
  const entityType = params.get("entityType");
  const entityId = params.get("entityId");
  if ((entityType !== "post" && entityType !== "case_study") || !entityId) {
    return errorResponse("INVALID_FILTER", "A valid content type and record ID are required.", 400);
  }
  const db = await getDb();
  const result = await db.prepare(
    "SELECT r.id, r.actor_user_id, u.display_name AS actor_name, r.snapshot_json, r.created_at FROM content_revisions r LEFT JOIN users u ON u.id = r.actor_user_id WHERE r.entity_type = ? AND r.entity_id = ? ORDER BY r.created_at DESC LIMIT 50",
  ).bind(entityType, entityId).all<Record<string, unknown>>();
  return json(result.results.map((row) => {
    const snapshot = parseRevisionSnapshot(row.snapshot_json);
    const record = snapshot && typeof snapshot === "object" ? snapshot as Record<string, unknown> : {};
    return {
      id: String(row.id),
      actorName: row.actor_name ? String(row.actor_name) : "Former user",
      title: typeof record.title === "string" ? record.title : "Untitled version",
      status: typeof record.status === "string" ? record.status : "unknown",
      createdAt: String(row.created_at),
    };
  }));
}

export const config = { runtime: "nodejs" };
