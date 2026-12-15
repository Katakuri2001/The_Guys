import { requireAdmin } from "@/lib/admin";
import { buildCsv } from "@/lib/admin-features";
import { getDb } from "@/lib/db";
import { errorResponse } from "@/lib/http";

const LEAD_STATUSES = new Set(["new", "contacted", "qualified", "closed"]);

export async function GET(request: Request) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);

  const params = new URL(request.url).searchParams;
  const status = params.get("status") ?? "all";
  if (status !== "all" && !LEAD_STATUSES.has(status)) {
    return errorResponse("INVALID_FILTER", "Choose a valid lead status.", 400);
  }
  const search = params.get("search")?.trim().slice(0, 120) ?? "";
  const conditions: string[] = [];
  const values: string[] = [];
  if (status !== "all") {
    conditions.push("l.status = ?");
    values.push(status);
  }
  if (search) {
    conditions.push("(l.name LIKE ? OR l.email LIKE ? OR l.company LIKE ?)");
    const term = `%${search}%`;
    values.push(term, term, term);
  }

  const db = await getDb();
  const rows = await db.prepare(
    `SELECT l.name, l.email, l.company, l.service, l.message, l.status, l.created_at, l.follow_up_at, u.display_name AS assignee_name FROM leads l LEFT JOIN users u ON u.id = l.assignee_user_id ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""} ORDER BY l.created_at DESC`,
  ).bind(...values).all<Record<string, unknown>>();
  const csv = buildCsv(
    ["Name", "Email", "Company", "Service", "Message", "Status", "Created", "Follow-up", "Assigned to"],
    rows.results.map((row) => [
      row.name, row.email, row.company, row.service, row.message, row.status,
      row.created_at, row.follow_up_at, row.assignee_name,
    ]),
  );
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="aurevia-leads.csv"',
      "cache-control": "no-store",
    },
  });
}

export const config = { runtime: "nodejs" };
