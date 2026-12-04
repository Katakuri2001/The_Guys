"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Clock, Play, ArrowUpRight, Trash2 } from "lucide-react";

export const dynamic = "force-dynamic";

interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body?: string;
  status: "draft" | "published" | "archived";
  /* The API populates `category` as an object (id/slug/name/...), not a bare
     id string. Typing it as a string made the `.find()` lookup always miss and
     fall back to rendering the raw object, which crashed React. */
  category: string | { id: string; name?: string } | null;
  categoryId?: string;
  seoTitle?: string;
  seoDescription?: string;
  featured?: boolean;
  sortOrder?: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Category {
  id: string;
  slug: string;
  name: string;
}

export default function AdminContentPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDelete, setOpenDelete] = useState<string | null>(null);
  const [openPublish, setOpenPublish] = useState<{ id: string; status: "draft" | "published" } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [postsRes, catsRes] = await Promise.all([
        fetch("/api/admin/posts", { headers: { "Content-Type": "application/json" } }),
        fetch("/api/admin/categories", { headers: { "Content-Type": "application/json" } }),
      ]);
      if (!postsRes.ok) throw new Error("Failed to load posts");
      if (!catsRes.ok) throw new Error("Failed to load categories");
      const postsBody = (await postsRes.json()) as { data: unknown };
      const catsBody = (await catsRes.json()) as { data: unknown };
      setPosts(postsBody.data as Post[]);
      setCategories(catsBody.data as Category[]);
    } catch {
      setError("Unable to load content.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const response = await fetch(`/api/admin/posts/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to delete post");
    setOpenDelete(null);
    fetchData();
  }

  /* The admin PUT route validates and writes the full record (it is not a
     partial merge), so every change — publish/unpublish and featured alike —
     is applied by spreading the current post and overriding just the changed
     field. This keeps title/body/category intact instead of nulling them. */
  async function patchPost(post: Post, overrides: Partial<Post>) {
    const categoryId =
      post.categoryId ??
      (typeof post.category === "object" && post.category ? post.category.id : (post.category as string) ?? "");
    const response = await fetch(`/api/admin/posts/${post.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        body: post.body ?? "",
        categoryId,
        status: overrides.status ?? post.status,
        featured: overrides.featured ?? post.featured ?? false,
        sortOrder: overrides.sortOrder ?? post.sortOrder ?? 0,
        seoTitle: post.seoTitle ?? post.title,
        seoDescription: post.seoDescription ?? post.excerpt,
        publishedAt: post.publishedAt ?? "",
      }),
    });
    if (!response.ok) throw new Error("Failed to update post");
    fetchData();
  }

  function confirmPublish(id: string, status: "draft" | "published") {
    const post = posts.find((p) => p.id === id);
    if (post) patchPost(post, { status });
    setOpenPublish(null);
  }

  function toggleFeatured(post: Post) {
    patchPost(post, { featured: !post.featured });
  }

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-skeleton-screen">
          <div className="admin-skeleton-line" />
          <div className="admin-skeleton-line" />
          <div className="admin-skeleton-line" />
          <div className="admin-skeleton-line" />
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-content-shell">
        <aside className="admin-sidebar-placeholder" />
        <div className="admin-main">
          <header className="admin-page-header">
            <div className="admin-page-header-content">
              <h1 className="admin-page-title">Content Manager</h1>
              <p className="admin-page-subtitle">Manage posts and insights for The Guys.</p>
            </div>
            <div className="admin-page-header-actions">
              <a href="/work" className="btn btn-text" target="_blank" rel="noopener noreferrer">
                <ArrowUpRight size={14} strokeWidth={1.5} />
                View Work
              </a>
            </div>
          </header>

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="admin-th">Title</th>
                  <th className="admin-th">Category</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th">Featured</th>
                  <th className="admin-th">Published</th>
                  <th className="admin-th admin-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id} className="admin-tr">
                    <td className="admin-td">
                      <div className="admin-cell-title">
                        <Link href={`/insights/${post.slug}`} className="admin-cell-link" target="_blank" rel="noopener noreferrer">
                          {post.title}
                        </Link>
                        <ArrowUpRight size={14} strokeWidth={1.5} className="admin-cell-icon" />
                      </div>
                    </td>
                    <td className="admin-td">
                      <span className="admin-badge admin-badge-category">
                        {typeof post.category === "object"
                          ? post.category?.name || "—"
                          : categories.find((c) => c.id === post.category)?.name || post.category || "—"}
                      </span>
                    </td>
                    <td className="admin-td">
                      <span className={`admin-badge admin-badge-status admin-badge-${post.status}`}>
                        {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                      </span>
                    </td>
                    <td className="admin-td">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={post.featured ?? false}
                        onClick={() => toggleFeatured(post)}
                        className={`admin-badge admin-badge-featured ${post.featured ? "is-on" : "is-off"}`}
                        title={post.featured ? "Unfeature (hide from homepage)" : "Feature (show on homepage)"}
                      >
                        {post.featured ? "Featured" : "—"}
                      </button>
                    </td>
                    <td className="admin-td">
                      <span className="admin-cell-muted">
                        {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "—"}
                      </span>
                    </td>
                    <td className="admin-td admin-td-actions">
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-view"
                        onClick={() => router.push(`/insights/${post.slug}`)}
                        title="View"
                      >
                        <Eye size={16} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-publish"
                        onClick={() => setOpenPublish({ id: post.id, status: post.status === "draft" ? "published" : "draft" })}
                        title={post.status === "draft" ? "Publish" : "Unpublish"}
                      >
                        {post.status === "draft" ? <Play size={16} strokeWidth={1.5} /> : <Clock size={16} strokeWidth={1.5} />}
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-delete"
                        onClick={() => setOpenDelete(post.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
                {posts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-td-empty">
                      <p className="admin-empty-text">No posts found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {openDelete && (
            <div className="admin-modal-overlay" onClick={() => setOpenDelete(null)}>
              <div className="admin-modal glass-surface-strong">
                <h2 className="admin-modal-title">Delete Post</h2>
                <p className="admin-modal-body">Are you sure you want to delete this post? This action cannot be undone.</p>
                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-text" onClick={() => setOpenDelete(null)}>Cancel</button>
                  <button type="button" className="btn btn-primary" onClick={() => handleDelete(openDelete!)}>Delete</button>
                </div>
              </div>
            </div>
          )}

          {openPublish && (
            <div className="admin-modal-overlay" onClick={() => setOpenPublish(null)}>
              <div className="admin-modal glass-surface-strong">
                <h2 className="admin-modal-title">{openPublish.status === "published" ? "Unpublish Post" : "Publish Post"}</h2>
                <p className="admin-modal-body">
                  {openPublish.status === "published"
                    ? "This post will be removed from public view."
                    : "This post will be published and visible on the website."}
                </p>
                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-text" onClick={() => setOpenPublish(null)}>Cancel</button>
                  <button type="button" className="btn btn-primary" onClick={() => confirmPublish(openPublish.id, openPublish.status)}>
                    {openPublish.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
