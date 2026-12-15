"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Trash2, Search, ArrowUpRight, Upload, Edit3, Copy } from "lucide-react";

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
  usage: Array<{ type: string; id: string; title: string }>;
}

export default function AdminMediaPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [openDelete, setOpenDelete] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [draftAltText, setDraftAltText] = useState("");
  const [savingAltText, setSavingAltText] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);

  async function fetchData() {
    setLoading(true);
    setError("");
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
    setError("");
    try {
      const response = await fetch(`/api/admin/media/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to delete media.");
      setOpenDelete(null);
      await fetchData();
    } catch {
      setError("Unable to delete media. Please try again.");
    }
  }

  async function saveAltText(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingItem) return;
    setSavingAltText(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/media/${editingItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ altText: draftAltText }),
      });
      if (!response.ok) throw new Error("Unable to update alt text.");
      setEditingItem(null);
      await fetchData();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to update alt text.");
    } finally {
      setSavingAltText(false);
    }
  }

  async function copyUrl(item: MediaItem) {
    setError("");
    try {
      await navigator.clipboard.writeText(new URL(item.url, window.location.origin).toString());
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((current) => current === item.id ? null : current), 1800);
    } catch {
      setError("Unable to copy the media URL. Check clipboard permissions and try again.");
    }
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedFile) {
      setError("Choose a file before uploading.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.set("file", selectedFile);
      form.set("altText", altText);
      const response = await fetch("/api/admin/media", { method: "POST", body: form });
      if (!response.ok) {
        if ((response.headers.get("content-type") ?? "").includes("application/json")) {
          const body = await response.json() as { error?: { message?: string } };
          throw new Error(body.error?.message || `Unable to upload media (HTTP ${response.status}).`);
        }
        throw new Error(`Unable to upload media (HTTP ${response.status}).`);
      }
      setSelectedFile(null);
      setFileInputKey((key) => key + 1);
      setAltText("");
      await fetchData();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload media.");
    } finally {
      setUploading(false);
    }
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

          <form className="admin-form glass-surface" onSubmit={handleUpload}>
            <h2 className="admin-form-title">Upload Media</h2>
            <div className="admin-form-grid">
              <label className="admin-field">
                <span>File (JPG, PNG, WebP, SVG, or MP4; up to 50 MB)</span>
                <input
                  key={fileInputKey}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml,video/mp4"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  required
                />
              </label>
              <label className="admin-field">
                <span>Alt text (optional)</span>
                <input
                  type="text"
                  maxLength={300}
                  value={altText}
                  onChange={(event) => setAltText(event.target.value)}
                  placeholder="Describe the image for accessibility"
                />
              </label>
            </div>
            <div className="admin-form-actions">
              <button type="submit" className="btn btn-primary" disabled={uploading || !selectedFile}>
                <Upload size={15} strokeWidth={1.5} />
                {uploading ? "Uploading…" : "Upload"}
              </button>
            </div>
          </form>

          {error && (
            <div className="admin-error" role="alert">
              {error}
            </div>
          )}

          <div className="admin-media-grid">
            {filtered.map((item) => (
              <div key={item.id} className="admin-media-card glass-surface">
                <div className="admin-media-preview">
                {item.mimeType === "video/mp4" ? (
                  <video
                    src={item.url}
                    aria-label={item.altText || item.originalName}
                    className="admin-media-img"
                    controls
                    preload="metadata"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.altText || item.originalName}
                    className="admin-media-img"
                    loading="lazy"
                  />
                )}
                  <div className="admin-media-overlay">
                    <button
                      type="button"
                      className="admin-media-action"
                      onClick={() => window.open(item.url, "_blank")}
                      title="Open"
                      aria-label={`Open ${item.originalName}`}
                    >
                      <ArrowUpRight size={16} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      className="admin-media-action"
                      onClick={() => void copyUrl(item)}
                      title={copiedId === item.id ? "Copied" : "Copy URL"}
                      aria-label={`Copy URL for ${item.originalName}`}
                    >
                      <Copy size={16} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      className="admin-media-action"
                      onClick={() => { setEditingItem(item); setDraftAltText(item.altText); }}
                      title="Edit alt text"
                      aria-label={`Edit alt text for ${item.originalName}`}
                    >
                      <Edit3 size={16} strokeWidth={1.5} />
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
                  <div className="admin-cell-muted">
                    {copiedId === item.id ? "URL copied" : `Used by ${item.usage.length} item${item.usage.length === 1 ? "" : "s"}`}
                  </div>
                  {item.usage.length > 0 && (
                    <ul className="admin-cell-muted">
                      {item.usage.map((reference) => (
                        <li key={`${reference.type}-${reference.id}`}>{reference.type === "post" ? "Post" : "Case study"}: {reference.title}</li>
                      ))}
                    </ul>
                  )}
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
                <div className="admin-modal glass-surface-strong" onClick={(event) => event.stopPropagation()}>
                <h2 className="admin-modal-title">Delete Media</h2>
                <p className="admin-modal-body">
                  {media.find((item) => item.id === openDelete)?.usage.length
                    ? "This file is still used by content. Remove those references before deleting it."
                    : "Are you sure you want to delete this media file? This action cannot be undone."}
                </p>
                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-text" onClick={() => setOpenDelete(null)}>Cancel</button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleDelete(openDelete)}
                    disabled={Boolean(media.find((item) => item.id === openDelete)?.usage.length)}
                  >Delete</button>
                </div>
              </div>
            </div>
          )}
          {editingItem && (
            <div className="admin-modal-overlay" onClick={() => setEditingItem(null)}>
              <form className="admin-modal glass-surface-strong" onSubmit={saveAltText} onClick={(event) => event.stopPropagation()}>
                <h2 className="admin-modal-title">Edit Alt Text</h2>
                <p className="admin-modal-body">{editingItem.originalName}</p>
                <label className="admin-field">
                  <span>Accessible image description</span>
                  <textarea rows={4} maxLength={300} value={draftAltText} onChange={(event) => setDraftAltText(event.target.value)} />
                </label>
                <div className="admin-modal-actions">
                  <button type="button" className="btn btn-text" onClick={() => setEditingItem(null)} disabled={savingAltText}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={savingAltText}>{savingAltText ? "Saving…" : "Save Alt Text"}</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
