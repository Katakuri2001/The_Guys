import { cookies } from "next/headers";
import { deleteSession, getCookieHeader, clearSessionCookie } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";

export async function POST() {
  const store = await cookies();
  const token = getCookieHeader(store.toString(), "aurevia_session");
  const userId = await deleteSession(token);
  if (userId) {
    const db = await getDb();
    await recordActivity(db, { actorUserId: userId, action: "auth.logout", entityType: "user", entityId: userId });
  }
  return new Response(JSON.stringify({ ok: true, data: { message: "Signed out." } }), { status: 200, headers: { "content-type": "application/json", "set-cookie": clearSessionCookie() } });
}

export const config = { runtime: "nodejs" };