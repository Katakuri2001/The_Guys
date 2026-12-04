import { getCaseStudies } from "@/lib/queries";

/* Public endpoint — always returns published case studies only. Draft and
   archived rows are never exposed here (draft leakage was a bug; the admin
   console reads drafts through its own authenticated routes). */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const featured = url.searchParams.get("featured");
  const studies = await getCaseStudies({
    status: "published",
    ...(featured !== null ? { featured: featured === "true" } : {}),
  });
  return Response.json({ ok: true, data: studies });
}

export const config = { runtime: "nodejs" };