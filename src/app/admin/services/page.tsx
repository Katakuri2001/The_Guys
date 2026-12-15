"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Power, Trash2, Pencil } from "lucide-react";

export const dynamic = "force-dynamic";

interface Service {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  sortOrder: number;
  isActive: boolean;
}

type Draft = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  sortOrder: string;
  isActive: boolean;
};

const EMPTY_DRAFT: Draft = {
  slug: "",
  name: "",
  tagline: "",
  description: "",
  icon: "spark",
  accent: "#c88e55",
  sortOrder: "0",
  isActive: true,
};

function toDraft(s?: Service): Draft {
  if (!s) return EMPTY_DRAFT;
  return {
    slug: s.slug,
    name: s.name,
    tagline: s.tagline,
    description: s.description,
    icon: s.icon,
    accent: s.accent,
    sortOrder: String(s.sortOrder),
    isActive: s.isActive,
  };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [openDelete, setOpenDelete] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/services", {
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to load services");
      const body = (await res.json()) as { data: Service[] };
      setServices(body.data ?? []);
    } catch {
      setError("Unable to load services.");
    } finally {
      setLoading(false);
    }
  }

  function startCreate() {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFormOpen(true);
  }

  function startEdit(s: Service) {
    setEditingId(s.id);
    setDraft(toDraft(s));
    setFormOpen(true);
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFormOpen(false);
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const payload = {
        slug: draft.slug || slugify(draft.name),
        name: draft.name,
        tagline: draft.tagline,
        description: draft.description,
        icon: draft.icon,
        accent: draft.accent,
        sortOrder: Number(draft.sortOrder) || 0,
        isActive: draft.isActive,
      };
      const res = await fetch(
        editingId ? `/api/admin/services/${editingId}` : "/api/admin/services",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error("Failed to save service");
      cancelEdit();
      await fetchData();
    } catch {
      setError("Unable to save service. Check the fields and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setMutating(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/services/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to delete service");
      setOpenDelete(null);
      await fetchData();
    } catch {
      setError("Unable to delete service. Please try again.");
    } finally {
      setMutating(false);
    }
  }

  async function toggleActive(s: Service) {
    const payload = {
      slug: s.slug,
      name: s.name,
      tagline: s.tagline,
      description: s.description,
      icon: s.icon,
      accent: s.accent,
      sortOrder: s.sortOrder,
      isActive: !s.isActive,
    };
    setMutating(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/services/${s.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to update service");
      await fetchData();
    } catch {
      setError("Unable to update service. Please try again.");
    } finally {
      setMutating(false);
    }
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
              <h1 className="admin-page-title">Services</h1>
              <p className="admin-page-subtitle">
                Manage the eight services shown on the homepage and work pages.
              </p>
            </div>
            <div className="admin-page-header-actions">
              <a href="/#services" className="btn btn-text" target="_blank" rel="noopener noreferrer">
                <ArrowUpRight size={14} strokeWidth={1.5} />
                View on Site
              </a>
              <button type="button" className="btn btn-primary" onClick={startCreate}>
                New Service
              </button>
            </div>
          </header>

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}

          {formOpen && (
            <div className="admin-form glass-surface">
              <h2 className="admin-form-title">{editingId ? "Edit Service" : "New Service"}</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Name</span>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setDraft((d) => ({ ...d, name, slug: editingId ? d.slug : slugify(name) }));
                    }}
                    placeholder="Content Marketing"
                  />
                </label>
                <label className="admin-field">
                  <span>Slug</span>
                  <input
                    type="text"
                    value={draft.slug}
                    onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
                    placeholder="content-marketing"
                  />
                </label>
                <label className="admin-field">
                  <span>Tagline</span>
                  <input
                    type="text"
                    value={draft.tagline}
                    onChange={(e) => setDraft((d) => ({ ...d, tagline: e.target.value }))}
                    placeholder="Customer-focused content that builds trust."
                  />
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Description</span>
                  <textarea
                    rows={4}
                    value={draft.description}
                    onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                    placeholder="Full service description shown to visitors."
                  />
                </label>
                <label className="admin-field">
                  <span>Icon</span>
                  <input
                    type="text"
                    value={draft.icon}
                    onChange={(e) => setDraft((d) => ({ ...d, icon: e.target.value }))}
                    placeholder="spark"
                  />
                </label>
                <label className="admin-field">
                  <span>Accent (hex)</span>
                  <input
                    type="text"
                    value={draft.accent}
                    onChange={(e) => setDraft((d) => ({ ...d, accent: e.target.value }))}
                    placeholder="#c88e55"
                  />
                </label>
                <label className="admin-field">
                  <span>Sort Order</span>
                  <input
                    type="number"
                    value={draft.sortOrder}
                    onChange={(e) => setDraft((d) => ({ ...d, sortOrder: e.target.value }))}
                  />
                </label>
                <div className="admin-field admin-field-inline">
                  <label className="admin-check">
                    <input
                      type="checkbox"
                      checked={draft.isActive}
                      onChange={(e) => setDraft((d) => ({ ...d, isActive: e.target.checked }))}
                    />
                    <span>Active (public)</span>
                  </label>
                </div>
              </div>
              <div className="admin-form-actions">
                <button type="button" className="btn btn-text" onClick={cancelEdit}>
                  Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
                  {saving ? "Saving…" : editingId ? "Save Changes" : "Create Service"}
                </button>
              </div>
            </div>
          )}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="admin-th">Name</th>
                  <th className="admin-th">Tagline</th>
                  <th className="admin-th">Order</th>
                  <th className="admin-th">Active</th>
                  <th className="admin-th admin-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id} className="admin-tr">
                    <td className="admin-td">
                      <div className="admin-cell-title">{s.name}</div>
                      <span className="admin-cell-muted">/{s.slug}</span>
                    </td>
                    <td className="admin-td">{s.tagline}</td>
                    <td className="admin-td">{s.sortOrder}</td>
                    <td className="admin-td">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={s.isActive}
                        disabled={mutating}
                        onClick={() => toggleActive(s)}
                        className={`admin-badge admin-badge-featured ${s.isActive ? "is-on" : "is-off"}`}
                        title={s.isActive ? "Deactivate (hide from site)" : "Activate (show on site)"}
                      >
                        <Power size={12} strokeWidth={1.5} />
                        {s.isActive ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="admin-td admin-td-actions">
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-edit"
                        onClick={() => startEdit(s)}
                        title="Edit"
                      >
                        <Pencil size={16} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-delete"
                        onClick={() => setOpenDelete(s.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
                {services.length === 0 && (
                  <tr>
                    <td colSpan={5} className="admin-td-empty">
                      <p className="admin-empty-text">No services yet. Create your first service.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {openDelete && (
            <div className="admin-modal-overlay" onClick={() => setOpenDelete(null)}>
              <div className="admin-modal glass-surface-strong" onClick={(event) => event.stopPropagation()}>
                <h2 className="admin-modal-title">Delete Service</h2>
                <p className="admin-modal-body">
                  Are you sure you want to delete this service? This action cannot be undone.
                </p>
                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-text" onClick={() => setOpenDelete(null)}>
                    Cancel
                  </button>
                  <button type="button" className="btn btn-primary" onClick={() => handleDelete(openDelete!)} disabled={mutating}>
                    {mutating ? "Deleting…" : "Delete"}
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
