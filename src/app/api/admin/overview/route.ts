import { requireAdmin } from "@/lib/admin";
import { errorResponse, json } from "@/lib/http";
import { getDashboardOverview } from "@/lib/queries";

export async function GET(request: Request) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const rawDays = new URL(request.url).searchParams.get("days");
  const days = rawDays === "7" || rawDays === "90" ? Number(rawDays) : 30;
  if (rawDays && !["7", "30", "90"].includes(rawDays)) {
    return errorResponse("INVALID_FILTER", "Choose 7, 30, or 90 days.", 400);
  }
  return json(await getDashboardOverview(days));
}

export const config = { runtime: "nodejs" };