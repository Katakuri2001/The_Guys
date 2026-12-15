import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, json } from "@/lib/http";

export async function GET(request: Request) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);

  const params = new URL(request.url).searchParams;
  const conditions: string[] = [];
  const values: string[] = [];
  for (const key of ["from", "to"] as const) {
    const value = params.get(key);
    if (!value) continue;
    if (!Number.isFinite(Date.parse(value))) {
      return errorResponse("INVALID_FILTER", `The ${key} date is invalid.`, 400);
    }
    conditions.push(`a.created_at ${key === "from" ? ">=" : "<="} ?`);
    values.push(value);
  }
  for (const key of ["entityType", "action"] as const) {
    const value = params.get(key)?.trim();
    if (!value) continue;
    conditions.push(`a.${key === "entityType" ? "entity_type" : "action"} = ?`);
    values.push(value);
  }

  const parsedLimit = Number(params.get("limit") ?? 100);
  const limit = Number.isInteger(parsedLimit) ? Math.min(Math.max(parsedLimit, 1), 200) : 100;
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const db = await getDb();
  const result = await db.prepare(
    `SELECT a.id, a.actor_user_id, u.display_name AS actor_name, a.action, a.entity_type, a.entity_id, a.metadata_json, a.created_at FROM activity_logs a LEFT JOIN users u ON u.id = a.actor_user_id ${where} ORDER BY a.created_at DESC LIMIT ?`,
  ).bind(...values, limit).all<Record<string, unknown>>();

  return json(result.results.map((row) => {
    let metadata: Record<string, unknown> = {};
    try {
      const parsed: unknown = JSON.parse(String(row.metadata_json ?? "{}"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) metadata = parsed as Record<string, unknown>;
    } catch {
      metadata = {};
    }
    return {
      id: String(row.id),
      actorUserId: row.actor_user_id ? String(row.actor_user_id) : undefined,
      actorName: row.actor_name ? String(row.actor_name) : "Former user",
      action: String(row.action),
      entityType: String(row.entity_type),
      entityId: row.entity_id ? String(row.entity_id) : undefined,
      metadata,
      createdAt: String(row.created_at),
    };
  }));
}

export const config = { runtime: "nodejs" };
