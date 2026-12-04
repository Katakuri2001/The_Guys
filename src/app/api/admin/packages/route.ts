import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { requireAdmin, assertMutationOrigin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { packageInputSchema, validationIssues } from "@/lib/validation";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const { getPackages } = await import("@/lib/queries");
  return json(await getPackages());
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = packageInputSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the highlighted fields.", 400, validationIssues(parsed.error));
  const db = await getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db.prepare("INSERT INTO packages (id,slug,name,price_mmk,price_label,items_json,featured,sort_order,is_active,created_at,updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, parsed.data.slug, parsed.data.name, parsed.data.priceMmk, parsed.data.priceLabel, JSON.stringify(parsed.data.items), parsed.data.featured ? 1 : 0, parsed.data.sortOrder, parsed.data.isActive ? 1 : 0, now, now)
    .run();
  await recordActivity(db, { actorUserId: user.id, action: "package.create", entityType: "package", entityId: id, metadata: { slug: parsed.data.slug } });
  return json({ id }, 201);
}

export const config = { runtime: "nodejs" };
