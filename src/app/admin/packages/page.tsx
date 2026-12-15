"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Star, Trash2, Pencil, Power } from "lucide-react";

export const dynamic = "force-dynamic";

interface Pkg {
  id: string;
  slug: string;
  name: string;
  priceMmk: number;
  priceLabel: string;
  items: string[];
  featured: boolean;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

type Draft = {
  slug: string;
  name: string;
  priceMmk: string;
  priceLabel: string;
  items: string;
  sortOrder: string;
  featured: boolean;
  isActive: boolean;
};

const EMPTY_DRAFT: Draft = {
  slug: "",
  name: "",
  priceMmk: "",
  priceLabel: "",
  items: "",
  sortOrder: "0",
  featured: false,
  isActive: true,
};

function toDraft(p?: Pkg): Draft {
  if (!p) return EMPTY_DRAFT;
  return {
    slug: p.slug,
    name: p.name,
    priceMmk: String(p.priceMmk),
    priceLabel: p.priceLabel,
    items: (p.items ?? []).join("\n"),
    sortOrder: String(p.sortOrder),
    featured: p.featured,
    isActive: p.isActive,
  };
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<Pkg[]>([]);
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
      const res = await fetch("/api/admin/packages", {
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to load packages");
      const body = (await res.json()) as { data: Pkg[] };
      setPackages(body.data ?? []);
    } catch {
      setError("Unable to load packages.");
    } finally {
      setLoading(false);
    }
  }

  function startCreate() {
    setEditingId(null);
    setDraft(EMPTY_DRAFT);
    setFormOpen(true);
  }

  function startEdit(p: Pkg) {
    setEditingId(p.id);
    setDraft(toDraft(p));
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
        priceMmk: Number(draft.priceMmk),
        priceLabel: draft.priceLabel,
        items: draft.items
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        featured: draft.featured,
        sortOrder: Number(draft.sortOrder) || 0,
        isActive: draft.isActive,
      };
      const res = await fetch(
        editingId ? `/api/admin/packages/${editingId}` : "/api/admin/packages",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error("Failed to save package");
      cancelEdit();
      await fetchData();
    } catch {
      setError("Unable to save package. Check the fields and try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setMutating(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/packages/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to delete package");
      setOpenDelete(null);
      await fetchData();
    } catch {
      setError("Unable to delete package. Please try again.");
    } finally {
      setMutating(false);
    }
  }

  async function toggleField(id: string, patch: Partial<Pick<Pkg, "featured" | "isActive">>) {
    const p = packages.find((item) => item.id === id);
    if (!p) return;
    const payload = {
      slug: p.slug,
      name: p.name,
      priceMmk: p.priceMmk,
      priceLabel: p.priceLabel,
      items: p.items,
      featured: patch.featured ?? p.featured,
      sortOrder: p.sortOrder,
      isActive: patch.isActive ?? p.isActive,
    };
    setMutating(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/packages/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to update package");
      await fetchData();
    } catch {
      setError("Unable to update package. Please try again.");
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
              <h1 className="admin-page-title">Packages</h1>
              <p className="admin-page-subtitle">
                Manage the six MMK commercial packages shown on the homepage.
              </p>
            </div>
            <div className="admin-page-header-actions">
              <a href="/#packages" className="btn btn-text" target="_blank" rel="noopener noreferrer">
                <ArrowUpRight size={14} strokeWidth={1.5} />
                View on Site
              </a>
              <button type="button" className="btn btn-primary" onClick={startCreate}>
                New Package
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
              <h2 className="admin-form-title">{editingId ? "Edit Package" : "New Package"}</h2>
              <div className="admin-form-grid">
                <label className="admin-field">
                  <span>Name</span>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setDraft((d) => ({
                        ...d,
                        name,
                        slug: editingId ? d.slug : slugify(name),
                        priceLabel: d.priceLabel || (d.priceMmk ? `${Number(d.priceMmk).toLocaleString()} MMK` : ""),
                      }));
                    }}
                    placeholder="Premium Package"
                  />
                </label>
                <label className="admin-field">
                  <span>Slug</span>
                  <input
                    type="text"
                    value={draft.slug}
                    onChange={(e) => setDraft((d) => ({ ...d, slug: e.target.value }))}
                    placeholder="premium"
                  />
                </label>
                <label className="admin-field">
                  <span>Price (MMK, numeric)</span>
                  <input
                    type="number"
                    value={draft.priceMmk}
                    onChange={(e) => {
                      const priceMmk = e.target.value;
                      setDraft((d) => ({
                        ...d,
                        priceMmk,
                        priceLabel: priceMmk ? `${Number(priceMmk).toLocaleString()} MMK` : d.priceLabel,
                      }));
                    }}
                    placeholder="2650000"
                  />
                </label>
                <label className="admin-field">
                  <span>Price Label (display)</span>
                  <input
                    type="text"
                    value={draft.priceLabel}
                    onChange={(e) => setDraft((d) => ({ ...d, priceLabel: e.target.value }))}
                    placeholder="2,650,000 MMK"
                  />
                </label>
                <label className="admin-field admin-field-wide">
                  <span>Inclusions (one per line)</span>
                  <textarea
                    rows={6}
                    value={draft.items}
                    onChange={(e) => setDraft((d) => ({ ...d, items: e.target.value }))}
                    placeholder={"Commercial Video (2 Pcs)\nReels (5 Pcs)\nAds Management"}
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
                      checked={draft.featured}
                      onChange={(e) => setDraft((d) => ({ ...d, featured: e.target.checked }))}
                    />
                    <span>Featured</span>
                  </label>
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
                  {saving ? "Saving…" : editingId ? "Save Changes" : "Create Package"}
                </button>
              </div>
            </div>
          )}

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="admin-th">Name</th>
                  <th className="admin-th">Price</th>
                  <th className="admin-th">Inclusions</th>
                  <th className="admin-th">Order</th>
                  <th className="admin-th">Featured</th>
                  <th className="admin-th">Active</th>
                  <th className="admin-th admin-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((p) => (
                  <tr key={p.id} className="admin-tr">
                    <td className="admin-td">
                      <div className="admin-cell-title">{p.name}</div>
                      <span className="admin-cell-muted">/{p.slug}</span>
                    </td>
                    <td className="admin-td">{p.priceLabel}</td>
                    <td className="admin-td">
                      <span className="admin-cell-muted">{p.items?.length ?? 0} items</span>
                    </td>
                    <td className="admin-td">{p.sortOrder}</td>
                    <td className="admin-td">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={p.featured}
                        disabled={mutating}
                        onClick={() => toggleField(p.id, { featured: !p.featured })}
                        className={`admin-badge admin-badge-featured ${p.featured ? "is-on" : "is-off"}`}
                        title={p.featured ? "Unfeature" : "Feature"}
                      >
                        <Star size={12} strokeWidth={1.5} fill={p.featured ? "currentColor" : "none"} />
                        {p.featured ? "Featured" : "—"}
                      </button>
                    </td>
                    <td className="admin-td">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={p.isActive}
                        disabled={mutating}
                        onClick={() => toggleField(p.id, { isActive: !p.isActive })}
                        className={`admin-badge admin-badge-featured ${p.isActive ? "is-on" : "is-off"}`}
                        title={p.isActive ? "Deactivate (hide from site)" : "Activate (show on site)"}
                      >
                        <Power size={12} strokeWidth={1.5} />
                        {p.isActive ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="admin-td admin-td-actions">
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-edit"
                        onClick={() => startEdit(p)}
                        title="Edit"
                      >
                        <Pencil size={16} strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-delete"
                        onClick={() => setOpenDelete(p.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
                {packages.length === 0 && (
                  <tr>
                    <td colSpan={7} className="admin-td-empty">
                      <p className="admin-empty-text">No packages yet. Create your first package.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {openDelete && (
            <div className="admin-modal-overlay" onClick={() => setOpenDelete(null)}>
              <div className="admin-modal glass-surface-strong" onClick={(event) => event.stopPropagation()}>
                <h2 className="admin-modal-title">Delete Package</h2>
                <p className="admin-modal-body">
                  Are you sure you want to delete this package? This action cannot be undone.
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
