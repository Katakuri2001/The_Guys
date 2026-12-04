import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { requireAdmin, assertMutationOrigin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { serviceInputSchema, validationIssues } from "@/lib/validation";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const { getServices } = await import("@/lib/queries");
  return json(await getServices());
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = serviceInputSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the highlighted fields.", 400, validationIssues(parsed.error));
  const db = await getDb();
  const id = crypto.randomUUID();
  await db.prepare("INSERT INTO services (id,slug,name,tagline,description,icon,accent,sort_order,is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, parsed.data.slug, parsed.data.name, parsed.data.tagline, parsed.data.description, parsed.data.icon, parsed.data.accent, parsed.data.sortOrder, parsed.data.isActive ? 1 : 0)
    .run();
  await recordActivity(db, { actorUserId: user.id, action: "service.create", entityType: "service", entityId: id, metadata: { slug: parsed.data.slug } });
  return json({ id }, 201);
}

export const config = { runtime: "nodejs" };
