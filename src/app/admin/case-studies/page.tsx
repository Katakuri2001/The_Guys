"use client";

import { useEffect, useState } from "react";
import { Trash2, Edit3, ArrowUpRight, Clock, Play } from "lucide-react";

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
  challenge?: string;
  strategy?: string;
  execution?: string;
  results?: string;
  testimonial?: string;
  metrics: Array<{ label: string; value: string }>;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function AdminCaseStudiesPage() {
  const [cases, setCases] = useState<CaseStudy[]>([]);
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
      const response = await fetch("/api/admin/case-studies", {
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to load case studies");
      const body = (await response.json()) as { data: unknown };
      setCases(body.data as CaseStudy[]);
    } catch {
      setError("Unable to load case studies.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const response = await fetch(`/api/admin/case-studies/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to delete case study");
    setOpenDelete(null);
    fetchData();
  }

  /* The admin PUT route validates and writes the full record (it is not a
     partial merge), so publish/unpublish and featured changes are applied by
     spreading the current record and overriding just the changed field. This
     keeps title/body/challenge intact instead of nulling them. */
  async function patchCase(c: CaseStudy, overrides: Partial<CaseStudy>) {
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
        status: overrides.status ?? c.status,
        featured: overrides.featured ?? c.featured,
        sortOrder: overrides.sortOrder ?? c.sortOrder ?? 0,
        publishedAt: c.publishedAt ?? "",
        metrics: c.metrics ?? [],
      }),
    });
    if (!response.ok) throw new Error("Failed to update case study");
    fetchData();
  }

  function confirmPublish(id: string, status: "draft" | "published") {
    const c = cases.find((item) => item.id === id);
    if (c) patchCase(c, { status });
    setOpenPublish(null);
  }

  function toggleFeatured(c: CaseStudy) {
    patchCase(c, { featured: !c.featured });
  }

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
                  <th className="admin-th">Client</th>
                  <th className="admin-th">Title</th>
                  <th className="admin-th">Category</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th">Featured</th>
                  <th className="admin-th admin-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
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
                        {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                      </span>
                    </td>
                    <td className="admin-td">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={c.featured}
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
                        title={c.status === "draft" ? "Publish" : "Unpublish"}
                      >
                        {c.status === "draft" ? <Play size={16} strokeWidth={1.5} /> : <Clock size={16} strokeWidth={1.5} />}
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-edit"
                        onClick={() => {
                          console.log("Edit case study:", c.id);
                        }}
                        title="Edit"
                      >
                        <Edit3 size={16} strokeWidth={1.5} />
                      </button>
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
                {cases.length === 0 && (
                  <tr>
                    <td colSpan={6} className="admin-td-empty">
                      <p className="admin-empty-text">No case studies found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {openDelete && (
            <div className="admin-modal-overlay" onClick={() => setOpenDelete(null)}>
              <div className="admin-modal glass-surface-strong">
                <h2 className="admin-modal-title">Delete Case Study</h2>
                <p className="admin-modal-body">Are you sure you want to delete this case study? This action cannot be undone.</p>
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
                <h2 className="admin-modal-title">{openPublish.status === "published" ? "Unpublish Case Study" : "Publish Case Study"}</h2>
                <p className="admin-modal-body">
                  {openPublish.status === "published"
                    ? "This case study will be removed from public view."
                    : "This case study will be published and visible on the website."}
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
