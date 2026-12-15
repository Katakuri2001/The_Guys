"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Trash2, Edit3, ArrowUpRight, Clock, Play, Plus, X, Eye } from "lucide-react";
import { AdminRevisionHistory } from "@/components/admin-revision-history";

export const dynamic = "force-dynamic";

interface CaseStudy {
  id: string;
  slug: string;
  client: string;
  title: string;
  serviceCategory: string;
  status: "draft" | "published" | "archived";
  featured: boolean;
  sortOrder?: number;
  coverMediaId?: string;
  challenge?: string;
  strategy?: string;
  execution?: string;
  results?: string;
  testimonial?: string;
  metrics: Array<{ label: string; value: string }>;
  publishedAt: string | null;
  scheduledAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface MediaOption {
  id: string;
  originalName: string;
}

interface CaseStudyDraft {
  slug: string;
  client: string;
  title: string;
  serviceCategory: string;
  challenge: string;
  strategy: string;
  execution: string;
  results: string;
  testimonial: string;
  coverMediaId: string;
  status: CaseStudy["status"];
  featured: boolean;
  sortOrder: string;
  publishedAt: string;
  scheduledAt: string;
  metrics: Array<{ label: string; value: string }>;
}

const EMPTY_DRAFT: CaseStudyDraft = {
  slug: "",
  client: "",
  title: "",
  serviceCategory: "",
  challenge: "",
  strategy: "",
  execution: "",
  results: "",
  testimonial: "",
  coverMediaId: "",
  status: "draft",
  featured: false,
  sortOrder: "0",
  publishedAt: "",
  scheduledAt: "",
  metrics: [],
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

export default function AdminCaseStudiesPage() {
  const [cases, setCases] = useState<CaseStudy[]>([]);
  const [media, setMedia] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDelete, setOpenDelete] = useState<string | null>(null);
  const [openPublish, setOpenPublish] = useState<{ id: string; status: "draft" | "published" } | null>(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CaseStudyDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [mutating, setMutating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError("");
    try {
      const [response, mediaResponse] = await Promise.all([
        fetch("/api/admin/case-studies", { headers: { "Content-Type": "application/json" } }),
        fetch("/api/admin/media", { headers: { "Content-Type": "application/json" } }),
      ]);
      if (!response.ok) throw new Error("Failed to load case studies");
      if (!mediaResponse.ok) throw new Error("Failed to load media");
      const body = (await response.json()) as { data: unknown };
      const mediaBody = (await mediaResponse.json()) as { data: unknown };
      setCases(body.data as CaseStudy[]);
      setMedia(mediaBody.data as MediaOption[]);
    } catch {
      setError("Unable to load case studies.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    setMutating(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/case-studies/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to delete case study");
      setOpenDelete(null);
      await fetchData();
    } catch {
      setError("Unable to delete case study. Please try again.");
    } finally {
      setMutating(false);
    }
  }

  /* The admin PUT route validates and writes the full record (it is not a
     partial merge), so publish/unpublish and featured changes are applied by
     spreading the current record and overriding just the changed field. This
     keeps title/body/challenge intact instead of nulling them. */
  async function patchCase(c: CaseStudy, overrides: Partial<CaseStudy>) {
    setMutating(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/case-studies/${c.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: c.slug,
          client: c.client,
          title: c.title,
          serviceCategory: c.serviceCategory,
          challenge: c.challenge ?? "",
          strategy: c.strategy ?? "",
          execution: c.execution ?? "",
          results: c.results ?? "",
          testimonial: c.testimonial ?? "",
          coverMediaId: c.coverMediaId ?? "",
          status: overrides.status ?? c.status,
          featured: overrides.featured ?? c.featured,
          sortOrder: overrides.sortOrder ?? c.sortOrder ?? 0,
          publishedAt: c.publishedAt ?? "",
          scheduledAt: overrides.status === "published" ? "" : c.scheduledAt ?? "",
          metrics: c.metrics ?? [],
        }),
      });
      if (!response.ok) throw new Error("Failed to update case study");
      await fetchData();
    } catch {
      setError("Unable to update case study. Check the content and try again.");
    } finally {
      setMutating(false);
    }
  }

  async function confirmPublish(id: string, status: "draft" | "published") {
    const c = cases.find((item) => item.id === id);
    if (c) await patchCase(c, { status });
    setOpenPublish(null);
  }

  async function toggleFeatured(c: CaseStudy) {
    await patchCase(c, { featured: !c.featured });
  }

  function startCreate() {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFormOpen(true);
    setError("");
  }

  function startEdit(item: CaseStudy) {
    setEditingId(item.id);
    setDraft({
      slug: item.slug,
      client: item.client,
      title: item.title,
      serviceCategory: item.serviceCategory,
      challenge: item.challenge ?? "",
      strategy: item.strategy ?? "",
      execution: item.execution ?? "",
      results: item.results ?? "",
      testimonial: item.testimonial ?? "",
      coverMediaId: item.coverMediaId ?? "",
      status: item.status,
      featured: item.featured,
      sortOrder: String(item.sortOrder ?? 0),
      publishedAt: toLocalDateTime(item.publishedAt),
      scheduledAt: toLocalDateTime(item.scheduledAt),
      metrics: item.metrics?.map(({ label, value }) => ({ label, value })) ?? [],
    });
    setFormOpen(true);
    setError("");
  }

  function cancelEdit() {
    setFormOpen(false);
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
  }

  async function saveCaseStudy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const publishedAt = draft.publishedAt
        ? new Date(draft.publishedAt).toISOString()
        : draft.status === "published" ? new Date().toISOString() : "";
      const scheduledAt = draft.scheduledAt ? new Date(draft.scheduledAt).toISOString() : "";
      const response = await fetch(editingId ? `/api/admin/case-studies/${editingId}` : "/api/admin/case-studies", {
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
        throw new Error(body.error?.message || "Unable to save case study.");
      }
      cancelEdit();
      await fetchData();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save case study.");
    } finally {
      setSaving(false);
    }
  }

  const filteredCases = cases.filter((item) => {
    const matchesSearch = `${item.title} ${item.client} ${item.slug}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (filterStatus === "all" || (filterStatus === "scheduled" ? Boolean(item.scheduledAt) : item.status === filterStatus));
  });

  if (loading) {
    return (
      <div className="admin-page">
        <div className="admin-skeleton-screen">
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
              <h1 className="admin-page-title">Case Studies</h1>
              <p className="admin-page-subtitle">Manage case studies and campaign work.</p>
            </div>
            <div className="admin-page-header-actions">
              <div className="admin-search-wrap">
                <input
                  type="search"
                  placeholder="Search case studies…"
                  aria-label="Search case studies"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="admin-search-input"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
                className="admin-filter-select"
                aria-label="Filter case studies by status"
              >
                <option value="all">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
              <a href="/work" className="btn btn-text" target="_blank" rel="noopener noreferrer">
                <ArrowUpRight size={14} strokeWidth={1.5} />
                View Work
              </a>
              <button type="button" className="btn btn-primary" onClick={startCreate}>
                New Case Study
              </button>
            </div>
          </header>

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}

          {formOpen && (
            <form className="admin-form glass-surface" onSubmit={saveCaseStudy}>
              <h2 className="admin-form-title">{editingId ? "Edit Case Study" : "New Case Study"}</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Client</span>
                  <input
                    value={draft.client}
                    minLength={2}
                    maxLength={120}
                    required
                    onChange={(event) => setDraft((current) => ({ ...current, client: event.target.value }))}
                  />
                </label>
                <label className="admin-field">
                  <span>Title</span>
                  <input
                    value={draft.title}
                    minLength={3}
                    maxLength={180}
                    required
                    onChange={(event) => {
                      const title = event.target.value;
                      setDraft((current) => ({ ...current, title, slug: editingId ? current.slug : slugify(title) }));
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
                  <span>Service category</span>
                  <input
                    value={draft.serviceCategory}
                    minLength={2}
                    maxLength={120}
                    required
                    onChange={(event) => setDraft((current) => ({ ...current, serviceCategory: event.target.value }))}
                  />
                </label>
                <label className="admin-field">
                  <span>Cover image (optional)</span>
                  <select value={draft.coverMediaId} onChange={(event) => setDraft((current) => ({ ...current, coverMediaId: event.target.value }))}>
                    <option value="">No cover image</option>
                    {media.map((item) => <option key={item.id} value={item.id}>{item.originalName}</option>)}
                  </select>
                </label>
                <label className="admin-field">
                  <span>Status</span>
                  <select value={draft.status} onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value as CaseStudy["status"] }))}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Challenge</span>
                  <textarea rows={5} value={draft.challenge} minLength={40} maxLength={5000} required onChange={(event) => setDraft((current) => ({ ...current, challenge: event.target.value }))} />
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Strategy</span>
                  <textarea rows={5} value={draft.strategy} minLength={40} maxLength={5000} required onChange={(event) => setDraft((current) => ({ ...current, strategy: event.target.value }))} />
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Execution</span>
                  <textarea rows={5} value={draft.execution} minLength={40} maxLength={5000} required onChange={(event) => setDraft((current) => ({ ...current, execution: event.target.value }))} />
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Results</span>
                  <textarea rows={5} value={draft.results} minLength={40} maxLength={5000} required onChange={(event) => setDraft((current) => ({ ...current, results: event.target.value }))} />
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Testimonial (optional)</span>
                  <textarea rows={3} value={draft.testimonial} minLength={20} maxLength={2000} onChange={(event) => setDraft((current) => ({ ...current, testimonial: event.target.value }))} />
                </label>
                <div className="admin-field admin-field-wide">
                  <span>Metrics (optional, up to 8)</span>
                  {draft.metrics.map((metric, index) => (
                    <div className="admin-form-grid" key={`metric-${index}`}>
                      <label className="admin-field">
                        <span>Label</span>
                        <input
                          value={metric.label}
                          maxLength={80}
                          onChange={(event) => setDraft((current) => ({
                            ...current,
                            metrics: current.metrics.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item),
                          }))}
                        />
                      </label>
                      <label className="admin-field">
                        <span>Value</span>
                        <input
                          value={metric.value}
                          maxLength={40}
                          onChange={(event) => setDraft((current) => ({
                            ...current,
                            metrics: current.metrics.map((item, itemIndex) => itemIndex === index ? { ...item, value: event.target.value } : item),
                          }))}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-text"
                        aria-label={`Remove metric ${index + 1}`}
                        onClick={() => setDraft((current) => ({ ...current, metrics: current.metrics.filter((_, itemIndex) => itemIndex !== index) }))}
                      >
                        <X size={15} /> Remove
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="btn btn-text"
                    disabled={draft.metrics.length >= 8}
                    onClick={() => setDraft((current) => ({ ...current, metrics: [...current.metrics, { label: "", value: "" }] }))}
                  >
                    <Plus size={15} /> Add metric
                  </button>
                </div>
                <label className="admin-field">
                  <span>Published date</span>
                  <input type="datetime-local" value={draft.publishedAt} onChange={(event) => setDraft((current) => ({ ...current, publishedAt: event.target.value }))} />
                </label>
                <label className="admin-field">
                  <span>Schedule publish time</span>
                  <input type="datetime-local" value={draft.scheduledAt} onChange={(event) => setDraft((current) => ({ ...current, scheduledAt: event.target.value, status: event.target.value ? "draft" : current.status }))} />
                </label>
                <label className="admin-field">
                  <span>Sort order</span>
                  <input type="number" min={0} max={10000} value={draft.sortOrder} onChange={(event) => setDraft((current) => ({ ...current, sortOrder: event.target.value }))} />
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
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : editingId ? "Save Changes" : "Create Case Study"}
                </button>
              </div>
            </form>
          )}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="admin-th">Client</th>
                  <th className="admin-th">Title</th>
                  <th className="admin-th">Category</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th">Featured</th>
                  <th className="admin-th admin-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((c) => (
                  <tr key={c.id} className="admin-tr">
                    <td className="admin-td">
                      <div className="admin-cell-title">{c.client}</div>
                    </td>
                    <td className="admin-td">{c.title}</td>
                    <td className="admin-td">
                      <span className="admin-badge admin-badge-category">{c.serviceCategory}</span>
                    </td>
                    <td className="admin-td">
                      <span className={`admin-badge admin-badge-status admin-badge-${c.status}`}>
                        {c.scheduledAt ? "Scheduled" : c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                      </span>
                    </td>
                    <td className="admin-td">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={c.featured}
                        disabled={mutating}
                        onClick={() => toggleFeatured(c)}
                        className={`admin-badge admin-badge-featured ${c.featured ? "is-on" : "is-off"}`}
                        title={c.featured ? "Unfeature (hide from homepage)" : "Feature (show on homepage)"}
                      >
                        {c.featured ? "Featured" : "—"}
                      </button>
                    </td>
                    <td className="admin-td admin-td-actions">
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-publish"
                        onClick={() => setOpenPublish({ id: c.id, status: c.status === "draft" ? "published" : "draft" })}
                        disabled={mutating}
                        title={c.status === "draft" ? "Publish" : "Unpublish"}
                      >
                        {c.status === "draft" ? <Play size={16} strokeWidth={1.5} /> : <Clock size={16} strokeWidth={1.5} />}
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-edit"
                        onClick={() => startEdit(c)}
                        title="Edit"
                        aria-label={`Edit ${c.title}`}
                      >
                        <Edit3 size={16} strokeWidth={1.5} />
                      </button>
                      <AdminRevisionHistory entityType="case_study" entityId={c.id} onRestored={() => void fetchData()} />
                      <a className="admin-icon-btn admin-icon-btn-view" href={`/admin/preview/case_study/${c.id}`} title="Preview" aria-label={`Preview ${c.title}`}>
                        <Eye size={16} strokeWidth={1.5} />
                      </a>
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-delete"
                        onClick={() => setOpenDelete(c.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredCases.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-td-empty">
                      <p className="admin-empty-text">{cases.length === 0 ? "No case studies yet." : "No case studies match these filters."}</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {openDelete && (
            <div className="admin-modal-overlay" onClick={() => setOpenDelete(null)}>
              <div className="admin-modal glass-surface-strong" onClick={(event) => event.stopPropagation()}>
                <h2 className="admin-modal-title">Delete Case Study</h2>
                <p className="admin-modal-body">Are you sure you want to delete this case study? This action cannot be undone.</p>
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
                <h2 className="admin-modal-title">{openPublish.status === "published" ? "Unpublish Case Study" : "Publish Case Study"}</h2>
                <p className="admin-modal-body">
                  {openPublish.status === "published"
                    ? "This case study will be removed from public view."
                    : "This case study will be published and visible on the website."}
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
