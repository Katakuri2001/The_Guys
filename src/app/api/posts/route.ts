import { getPosts } from "@/lib/queries";

/* Public endpoint — always returns published posts only. Draft and archived
   rows are never exposed here; the admin console reads drafts through its own
   authenticated routes. `featured=true` narrows to admin-featured articles for
   the homepage showcase. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search") ?? undefined;
  const category = url.searchParams.get("category") ?? undefined;
  const featuredParam = url.searchParams.get("featured");
  const featured = featuredParam === "true" ? true : featuredParam === "false" ? false : undefined;
  const posts = await getPosts({ status: "published", category, search, featured, limit: Number(url.searchParams.get("limit") ?? 20) });
  return Response.json({ ok: true, data: posts });
}

export const config = { runtime: "nodejs" };