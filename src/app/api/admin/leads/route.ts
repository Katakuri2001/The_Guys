import { requireAdmin } from "@/lib/admin";
import { errorResponse, json } from "@/lib/http";
import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { getLeads } from "@/lib/queries";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const leads = await getLeads();
  const db = await getDb();
  await recordActivity(db, { actorUserId: user.id, action: "lead.list", entityType: "lead", entityId: null, metadata: { count: leads.length } });
  return json(leads);
}

export const config = { runtime: "nodejs" };