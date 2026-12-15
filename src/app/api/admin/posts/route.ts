import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { requireAdmin, assertMutationOrigin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { postInputSchema, validationIssues } from "@/lib/validation";
import { isFutureDate } from "@/lib/admin-features";

export async function GET() {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  const { getPosts } = await import("@/lib/queries");
  return json(await getPosts());
}

export async function POST(request: Request) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = postInputSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the highlighted fields.", 400, validationIssues(parsed.error));
  if (parsed.data.scheduledAt && !isFutureDate(parsed.data.scheduledAt)) {
    return errorResponse("INVALID_SCHEDULE", "Choose a publish time in the future.", 400);
  }
  const db = await getDb();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const status = parsed.data.scheduledAt ? "draft" : parsed.data.status;
  const publishedAt = parsed.data.scheduledAt ? null : parsed.data.publishedAt || (status === "published" ? now : null);
  await db.prepare("INSERT INTO posts (id,slug,title,excerpt,body,category_id,cover_media_id,author_id,status,featured,sort_order,seo_title,seo_description,published_at,scheduled_at,created_at,updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(id, parsed.data.slug, parsed.data.title, parsed.data.excerpt, parsed.data.body, parsed.data.categoryId, parsed.data.coverMediaId || null, user.id, status, parsed.data.featured ? 1 : 0, parsed.data.sortOrder, parsed.data.seoTitle, parsed.data.seoDescription, publishedAt, parsed.data.scheduledAt || null, now, now)
    .run();
  await recordActivity(db, { actorUserId: user.id, action: "post.create", entityType: "post", entityId: id, metadata: { slug: parsed.data.slug, status, scheduledAt: parsed.data.scheduledAt || null } });
  return json({ id }, 201);
}

export const config = { runtime: "nodejs" };