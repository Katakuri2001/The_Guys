import { getPackages } from "@/lib/queries";

/* Public endpoint — returns active commercial packages ordered for display.
   Featured status and ordering are admin-controlled. */
export async function GET() {
  const packages = await getPackages({ activeOnly: true });
  return Response.json({ ok: true, data: packages });
}

export const config = { runtime: "nodejs" };
