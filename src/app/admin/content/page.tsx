"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Clock, Play, ArrowUpRight, Trash2, Edit3 } from "lucide-react";
import { AdminRevisionHistory } from "@/components/admin-revision-history";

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
  coverMediaId?: string;
  seoTitle?: string;
  seoDescription?: string;
  featured?: boolean;
  sortOrder?: number;
  publishedAt: string | null;
  scheduledAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface Category {
  id: string;
  slug: string;
  name: string;
}

interface MediaOption {
  id: string;
  originalName: string;
}

interface PostDraft {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  categoryId: string;
  coverMediaId: string;
  seoTitle: string;
  seoDescription: string;
  status: Post["status"];
  featured: boolean;
  sortOrder: string;
  publishedAt: string;
  scheduledAt: string;
}

const EMPTY_DRAFT: PostDraft = {
  slug: "",
  title: "",
  excerpt: "",
  body: "",
  categoryId: "",
  coverMediaId: "",
  seoTitle: "",
  seoDescription: "",
  status: "draft",
  featured: false,
  sortOrder: "0",
  publishedAt: "",
  scheduledAt: "",
};

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function toLocalDateTime(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function AdminContentPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<PostDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [openDelete, setOpenDelete] = useState<string | null>(null);
  const [openPublish, setOpenPublish] = useState<{ id: string; status: "draft" | "published" } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError("");
    try {
      const [postsRes, catsRes, mediaRes] = await Promise.all([
        fetch("/api/admin/posts", { headers: { "Content-Type": "application/json" } }),
        fetch("/api/admin/categories", { headers: { "Content-Type": "application/json" } }),
        fetch("/api/admin/media", { headers: { "Content-Type": "application/json" } }),
      ]);
      if (!postsRes.ok) throw new Error("Failed to load posts");
      if (!catsRes.ok) throw new Error("Failed to load categories");
      if (!mediaRes.ok) throw new Error("Failed to load media");
      const postsBody = (await postsRes.json()) as { data: unknown };
      const catsBody = (await catsRes.json()) as { data: unknown };
      const mediaBody = (await mediaRes.json()) as { data: unknown };
      setPosts(postsBody.data as Post[]);
      setCategories(catsBody.data as Category[]);
      setMedia(mediaBody.data as MediaOption[]);
    } catch {
      setError("Unable to load content.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    setMutating(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to delete post");
      setOpenDelete(null);
      await fetchData();
    } catch {
      setError("Unable to delete post. Please try again.");
    } finally {
      setMutating(false);
    }
  }

  /* The admin PUT route validates and writes the full record (it is not a
     partial merge), so every change — publish/unpublish and featured alike —
     is applied by spreading the current post and overriding just the changed
     field. This keeps title/body/category intact instead of nulling them. */
  async function patchPost(post: Post, overrides: Partial<Post>) {
    setMutating(true);
    setError("");
    const categoryId =
      post.categoryId ??
      (typeof post.category === "object" && post.category ? post.category.id : (post.category as string) ?? "");
    try {
      const response = await fetch(`/api/admin/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          body: post.body ?? "",
          categoryId,
          coverMediaId: post.coverMediaId ?? "",
          status: overrides.status ?? post.status,
          featured: overrides.featured ?? post.featured ?? false,
          sortOrder: overrides.sortOrder ?? post.sortOrder ?? 0,
          seoTitle: post.seoTitle ?? post.title,
          seoDescription: post.seoDescription ?? post.excerpt,
          publishedAt: post.publishedAt ?? "",
          scheduledAt: overrides.status === "published" ? "" : post.scheduledAt ?? "",
        }),
      });
      if (!response.ok) throw new Error("Failed to update post");
      await fetchData();
    } catch {
      setError("Unable to update post. Check the content and try again.");
    } finally {
      setMutating(false);
    }
  }

  async function confirmPublish(id: string, status: "draft" | "published") {
    const post = posts.find((p) => p.id === id);
    if (post) await patchPost(post, { status });
    setOpenPublish(null);
  }

  async function toggleFeatured(post: Post) {
    await patchPost(post, { featured: !post.featured });
  }

  function startCreate() {
    setEditingId(null);
    setDraft({ ...EMPTY_DRAFT, categoryId: categories[0]?.id ?? "" });
    setFormOpen(true);
    setError("");
  }

  function startEdit(post: Post) {
    const categoryId =
      post.categoryId ??
      (typeof post.category === "object" && post.category ? post.category.id : (post.category as string) ?? "");
    setEditingId(post.id);
    setDraft({
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      body: post.body ?? "",
      categoryId,
      coverMediaId: post.coverMediaId ?? "",
      seoTitle: post.seoTitle ?? post.title,
      seoDescription: post.seoDescription ?? post.excerpt,
      status: post.status,
      featured: post.featured ?? false,
      sortOrder: String(post.sortOrder ?? 0),
      publishedAt: toLocalDateTime(post.publishedAt),
      scheduledAt: toLocalDateTime(post.scheduledAt),
    });
    setFormOpen(true);
    setError("");
  }

  function cancelEdit() {
    setFormOpen(false);
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
  }

  async function savePost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const publishedAt = draft.publishedAt
        ? new Date(draft.publishedAt).toISOString()
        : draft.status === "published" ? new Date().toISOString() : "";
      const scheduledAt = draft.scheduledAt ? new Date(draft.scheduledAt).toISOString() : "";
      const response = await fetch(editingId ? `/api/admin/posts/${editingId}` : "/api/admin/posts", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          slug: draft.slug || slugify(draft.title),
          sortOrder: Number(draft.sortOrder) || 0,
          publishedAt,
          scheduledAt,
        }),
      });
      if (!response.ok) {
        const body = await response.json() as { error?: { message?: string } };
        throw new Error(body.error?.message || "Unable to save post.");
      }
      cancelEdit();
      await fetchData();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save post.");
    } finally {
      setSaving(false);
    }
  }

  const filteredPosts = posts.filter((post) => {
    const matchesSearch = `${post.title} ${post.slug}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (filterStatus === "all" || (filterStatus === "scheduled" ? Boolean(post.scheduledAt) : post.status === filterStatus));
  });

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
              <a href="/insights" className="btn btn-text" target="_blank" rel="noopener noreferrer">
                <ArrowUpRight size={14} strokeWidth={1.5} />
                View Insights
              </a>
              <div className="admin-search-wrap">
                <input
                  type="search"
                  placeholder="Search posts…"
                  aria-label="Search posts"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="admin-search-input"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
                className="admin-filter-select"
                aria-label="Filter posts by status"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
              <button type="button" className="btn btn-primary" onClick={startCreate}>
                New Post
              </button>
            </div>
          </header>

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}

          {formOpen && (
            <form className="admin-form glass-surface" onSubmit={savePost}>
              <h2 className="admin-form-title">{editingId ? "Edit Post" : "New Post"}</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Title</span>
                  <input
                    value={draft.title}
                    maxLength={160}
                    minLength={3}
                    required
                    onChange={(event) => {
                      const title = event.target.value;
                      setDraft((current) => ({
                        ...current,
                        title,
                        slug: editingId ? current.slug : slugify(title),
                        seoTitle: current.seoTitle || title,
                      }));
                    }}
                  />
                </label>
                <label className="admin-field">
                  <span>Slug</span>
                  <input
                    value={draft.slug}
                    required
                    pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                    onChange={(event) => setDraft((current) => ({ ...current, slug: event.target.value }))}
                  />
                </label>
                <label className="admin-field">
                  <span>Category</span>
                  <select
                    value={draft.categoryId}
                    required
                    onChange={(event) => setDraft((current) => ({ ...current, categoryId: event.target.value }))}
                  >
                    <option value="" disabled>Select a category</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </label>
                <label className="admin-field">
                  <span>Cover image (optional)</span>
                  <select
                    value={draft.coverMediaId}
                    onChange={(event) => setDraft((current) => ({ ...current, coverMediaId: event.target.value }))}
                  >
                    <option value="">No cover image</option>
                    {media.filter((item) => item.originalName).map((item) => <option key={item.id} value={item.id}>{item.originalName}</option>)}
                  </select>
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Excerpt</span>
                  <textarea
                    rows={3}
                    minLength={20}
                    maxLength={400}
                    required
                    value={draft.excerpt}
                    onChange={(event) => setDraft((current) => ({ ...current, excerpt: event.target.value }))}
                  />
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Article body</span>
                  <textarea
                    rows={12}
                    minLength={80}
                    maxLength={50000}
                    required
                    value={draft.body}
                    onChange={(event) => setDraft((current) => ({ ...current, body: event.target.value }))}
                  />
                </label>
                <label className="admin-field">
                  <span>SEO title</span>
                  <input
                    value={draft.seoTitle}
                    minLength={10}
                    maxLength={80}
                    required
                    onChange={(event) => setDraft((current) => ({ ...current, seoTitle: event.target.value }))}
                  />
                </label>
                <label className="admin-field">
                  <span>SEO description</span>
                  <textarea
                    rows={3}
                    value={draft.seoDescription}
                    minLength={20}
                    maxLength={180}
                    required
                    onChange={(event) => setDraft((current) => ({ ...current, seoDescription: event.target.value }))}
                  />
                </label>
                <label className="admin-field">
                  <span>Status</span>
                  <select value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value as Post["status"] }))}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
                <label className="admin-field">
                  <span>Published date</span>
                  <input
                    type="datetime-local"
                    value={draft.publishedAt}
                    onChange={(event) => setDraft((current) => ({ ...current, publishedAt: event.target.value }))}
                  />
                </label>
                <label className="admin-field">
                  <span>Schedule publish time</span>
                  <input
                    type="datetime-local"
                    value={draft.scheduledAt}
                    onChange={(event) => setDraft((current) => ({ ...current, scheduledAt: event.target.value, status: event.target.value ? "draft" : current.status }))}
                  />
                </label>
                <label className="admin-field">
                  <span>Sort order</span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={draft.sortOrder}
                    onChange={(event) => setDraft((current) => ({ ...current, sortOrder: event.target.value }))}
                  />
                </label>
                <div className="admin-field admin-field-inline">
                  <label className="admin-check">
                    <input type="checkbox" checked={draft.featured} onChange={(event) => setDraft((current) => ({ ...current, featured: event.target.checked }))} />
                    <span>Feature on homepage</span>
                  </label>
                </div>
              </div>
              <div className="admin-form-actions">
                <button type="button" className="btn btn-text" onClick={cancelEdit} disabled={saving}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving || categories.length === 0}>
                  {saving ? "Saving…" : editingId ? "Save Changes" : "Create Post"}
                </button>
              </div>
            </form>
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
                {filteredPosts.map((post) => (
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
                        {post.scheduledAt ? "Scheduled" : post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                      </span>
                    </td>
                    <td className="admin-td">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={post.featured ?? false}
                        disabled={mutating}
                        onClick={() => toggleFeatured(post)}
                        className={`admin-badge admin-badge-featured ${post.featured ? "is-on" : "is-off"}`}
                        title={post.featured ? "Unfeature (hide from homepage)" : "Feature (show on homepage)"}
                      >
                        {post.featured ? "Featured" : "—"}
                      </button>
                    </td>
                    <td className="admin-td">
                      <span className="admin-cell-muted">
                        {formatDate(post.scheduledAt || post.publishedAt)}
                      </span>
                    </td>
                    <td className="admin-td admin-td-actions">
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-edit"
                        onClick={() => startEdit(post)}
                        title="Edit"
                        aria-label={`Edit ${post.title}`}
                      >
                        <Edit3 size={16} strokeWidth={1.5} />
                      </button>
                      <AdminRevisionHistory entityType="post" entityId={post.id} onRestored={() => void fetchData()} />
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-view"
                        onClick={() => router.push(`/admin/preview/post/${post.id}`)}
                        title="Preview"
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
                {filteredPosts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-td-empty">
                      <p className="admin-empty-text">{posts.length === 0 ? "No posts yet." : "No posts match these filters."}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {openDelete && (
            <div className="admin-modal-overlay" onClick={() => setOpenDelete(null)}>
              <div className="admin-modal glass-surface-strong" onClick={(event) => event.stopPropagation()}>
                <h2 className="admin-modal-title">Delete Post</h2>
                <p className="admin-modal-body">Are you sure you want to delete this post? This action cannot be undone.</p>
                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-text" onClick={() => setOpenDelete(null)}>Cancel</button>
                  <button type="button" className="btn btn-primary" onClick={() => handleDelete(openDelete!)} disabled={mutating}>{mutating ? "Deleting…" : "Delete"}</button>
                </div>
              </div>
            </div>
          )}

          {openPublish && (
            <div className="admin-modal-overlay" onClick={() => setOpenPublish(null)}>
              <div className="admin-modal glass-surface-strong" onClick={(event) => event.stopPropagation()}>
                <h2 className="admin-modal-title">{openPublish.status === "published" ? "Unpublish Post" : "Publish Post"}</h2>
                <p className="admin-modal-body">
                  {openPublish.status === "published"
                    ? "This post will be removed from public view."
                    : "This post will be published and visible on the website."}
                </p>
                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-text" onClick={() => setOpenPublish(null)}>Cancel</button>
                  <button type="button" className="btn btn-primary" onClick={() => confirmPublish(openPublish.id, openPublish.status)} disabled={mutating}>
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
