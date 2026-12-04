"use client";

import { useEffect, useState } from "react";
import { Trash2, Search, ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

interface MediaItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  altText: string;
  createdAt: string;
}

export default function AdminMediaPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [openDelete, setOpenDelete] = useState<string | null>(null);

  async function fetchData() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/media", {
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to load media");
      const body = (await response.json()) as { data: unknown };
      setMedia(body.data as MediaItem[]);
    } catch {
      setError("Unable to load media library.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setLoading(true);
      fetchData();
    });
    return () => cancelAnimationFrame(id);
  }, []);

  async function handleDelete(id: string) {
    const response = await fetch(`/api/admin/media/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error("Failed to delete media");
    setOpenDelete(null);
    fetchData();
  }

  const filtered = media.filter((item) =>
    item.originalName.toLowerCase().includes(search.toLowerCase()) ||
    item.filename.toLowerCase().includes(search.toLowerCase())
  );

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
              <h1 className="admin-page-title">Media Library</h1>
              <p className="admin-page-subtitle">Manage images, videos, and assets for The Guys.</p>
            </div>
            <div className="admin-page-header-actions">
              <div className="admin-search-wrap">
                <Search size={16} strokeWidth={1.5} className="admin-search-icon" />
                <input
                  type="text"
                  placeholder="Search media…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="admin-search-input"
                />
              </div>
            </div>
          </header>

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}

          <div className="admin-media-grid">
            {filtered.map((item) => (
              <div key={item.id} className="admin-media-card glass-surface">
                <div className="admin-media-preview">
                  <img
                    src={item.url}
                    alt={item.altText || item.originalName}
                    className="admin-media-img"
                    loading="lazy"
                  />
                  <div className="admin-media-overlay">
                    <button
                      type="button"
                      className="admin-media-action"
                      onClick={() => window.open(item.url, "_blank")}
                      title="Open"
                    >
                      <ArrowUpRight size={16} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      className="admin-media-action admin-media-action-delete"
                      onClick={() => setOpenDelete(item.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <div className="admin-media-info">
                  <div className="admin-media-name" title={item.originalName}>
                    {item.originalName}
                  </div>
                  <div className="admin-media-meta">
                    <span className="admin-media-mime">{item.mimeType}</span>
                    <span className="admin-media-size">{(item.size / 1024).toFixed(1)} KB</span>
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="admin-media-empty">
                <div className="admin-media-empty-icon" />
                <p className="admin-empty-text">No media files found.</p>
              </div>
            )}
          </div>

          {openDelete && (
            <div className="admin-modal-overlay" onClick={() => setOpenDelete(null)}>
              <div className="admin-modal glass-surface-strong">
                <h2 className="admin-modal-title">Delete Media</h2>
                <p className="admin-modal-body">Are you sure you want to delete this media file? This action cannot be undone.</p>
                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-text" onClick={() => setOpenDelete(null)}>Cancel</button>
                  <button type="button" className="btn btn-primary" onClick={() => handleDelete(openDelete!)}>Delete</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
