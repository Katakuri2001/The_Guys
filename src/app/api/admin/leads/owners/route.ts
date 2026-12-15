import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { errorResponse, json } from "@/lib/http";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const db = await getDb();
  const result = await db.prepare(
    "SELECT id, display_name AS displayName FROM users WHERE is_active = 1 ORDER BY display_name ASC",
  ).all<{ id: string; displayName: string }>();
  return json(result.results);
}

export const config = { runtime: "nodejs" };
