import { getDb } from "@/lib/db";
import { recordActivity } from "@/lib/audit";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { requireAdmin } from "@/lib/admin";
import { assertMutationOrigin } from "@/lib/admin";
import { errorResponse, json, parseJsonBody } from "@/lib/http";
import { mediaUpdateSchema, validationIssues } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  const { id } = await params;
  const db = await getDb();
  let body: unknown;
  try { body = parseJsonBody(await request.json()); } catch { return errorResponse("INVALID_JSON", "Request body must be valid JSON.", 400); }
  const parsed = mediaUpdateSchema.safeParse(body);
  if (!parsed.success) return errorResponse("VALIDATION_ERROR", "Please check the media details.", 400, validationIssues(parsed.error));
  const row = await db.prepare("SELECT id FROM media WHERE id = ?").bind(id).first<{ id: string }>();
  if (!row) return errorResponse("NOT_FOUND", "Media item not found.", 404);
  await db.prepare("UPDATE media SET alt_text = ? WHERE id = ?").bind(parsed.data.altText, id).run();
  await recordActivity(db, { actorUserId: user.id, action: "media.update", entityType: "media", entityId: id });
  return json({ id, altText: parsed.data.altText });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireAdmin();
  if (!user) return errorResponse("UNAUTHORIZED", "Authentication is required.", 401);
  if (!(await assertMutationOrigin(request))) return errorResponse("INVALID_ORIGIN", "Request origin could not be verified.", 403);
  const { id } = await params;
  const db = await getDb();
  const references = await db.prepare(
    "SELECT title FROM posts WHERE cover_media_id = ? UNION ALL SELECT title FROM case_studies WHERE cover_media_id = ? LIMIT 3",
  ).bind(id, id).all<{ title: string }>();
  if (references.results.length > 0) {
    return errorResponse("MEDIA_IN_USE", "This media is used by content. Remove those references before deleting it.", 409);
  }
  const row = await db.prepare("SELECT r2_key FROM media WHERE id = ?").bind(id).first<Record<string, unknown>>();
  if (row) {
    const { env } = await getCloudflareContext({ async: true });
    await env.MEDIA_BUCKET.delete(String(row.r2_key));
  }
  await db.prepare("DELETE FROM media WHERE id = ?").bind(id).run();
  await recordActivity(db, { actorUserId: user.id, action: "media.delete", entityType: "media", entityId: id });
  return json({ id });
}

export const config = { runtime: "nodejs" };