import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminContentPreviewPage({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const user = await requireAdmin();
  if (!user) redirect("/admin/login");
  const { type, id } = await params;
  const db = await getDb();

  if (type === "post") {
    const post = await db.prepare(
      "SELECT p.title, p.excerpt, p.body, p.seo_title, p.seo_description, c.name AS category FROM posts p JOIN categories c ON c.id = p.category_id WHERE p.id = ?",
    ).bind(id).first<Record<string, unknown>>();
    if (!post) notFound();
    return (
      <main className="admin-page">
        <article className="admin-preview glass-surface">
          <p className="admin-cell-muted">{String(post.category)} · Draft preview</p>
          <h1>{String(post.title)}</h1>
          <p className="admin-preview-excerpt">{String(post.excerpt)}</p>
          <div className="admin-preview-body">{String(post.body).split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
          <aside className="admin-preview-seo"><strong>SEO title:</strong> {String(post.seo_title)}<br /><strong>Description:</strong> {String(post.seo_description)}</aside>
        </article>
      </main>
    );
  }

  if (type === "case_study") {
    const study = await db.prepare(
      "SELECT title, client, service_category, challenge, strategy, execution, results, testimonial FROM case_studies WHERE id = ?",
    ).bind(id).first<Record<string, unknown>>();
    if (!study) notFound();
    return (
      <main className="admin-page">
        <article className="admin-preview glass-surface">
          <p className="admin-cell-muted">{String(study.client)} · {String(study.service_category)} · Draft preview</p>
          <h1>{String(study.title)}</h1>
          {(["challenge", "strategy", "execution", "results"] as const).map((section) => (
            <section key={section}><h2>{section[0].toUpperCase() + section.slice(1)}</h2><p>{String(study[section])}</p></section>
          ))}
          {study.testimonial ? <blockquote>{String(study.testimonial)}</blockquote> : null}
        </article>
      </main>
    );
  }

  notFound();
}
