import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { errorResponse, json } from "@/lib/http";
import { mapCategory } from "@/lib/queries";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const db = await getDb();
  const result = await db.prepare("SELECT * FROM categories ORDER BY sort_order ASC").all<Record<string, unknown>>();
  return json(result.results.map(mapCategory));
}

export const config = { runtime: "nodejs" };