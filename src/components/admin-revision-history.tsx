"use client";

import { useState } from "react";

type RevisionEntity = "post" | "case_study";

interface Revision {
  id: string;
  actorName: string;
  title: string;
  status: string;
  createdAt: string;
}

export function AdminRevisionHistory({
  entityType,
  entityId,
  onRestored,
}: {
  entityType: RevisionEntity;
  entityId: string;
  onRestored: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState("");
  const [error, setError] = useState("");

  async function showHistory() {
    setOpen(true);
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ entityType, entityId });
      const response = await fetch(`/api/admin/revisions?${params}`);
      const body = await response.json() as { data?: Revision[]; error?: { message?: string } };
      if (!response.ok || !body.data) throw new Error(body.error?.message || "Unable to load version history.");
      setRevisions(body.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load version history.");
    } finally {
      setLoading(false);
    }
  }

  async function restore(revision: Revision) {
    setRestoring(revision.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/revisions/${revision.id}`, { method: "POST" });
      const body = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(body.error?.message || "Unable to restore this version.");
      setOpen(false);
      onRestored();
    } catch (restoreError) {
      setError(restoreError instanceof Error ? restoreError.message : "Unable to restore this version.");
    } finally {
      setRestoring("");
    }
  }

  return (
    <>
      <button type="button" className="btn btn-text" onClick={() => void showHistory()}>History</button>
      {open && (
        <div className="admin-modal-overlay" onClick={() => setOpen(false)}>
          <section className="admin-modal glass-surface-strong" role="dialog" aria-modal="true" aria-labelledby={`revision-title-${entityId}`} onClick={(event) => event.stopPropagation()}>
            <h2 className="admin-modal-title" id={`revision-title-${entityId}`}>Version History</h2>
            {error && <div className="admin-error" role="alert">{error}</div>}
            {loading ? <p>Loading versions…</p> : revisions.length === 0 ? <p>No saved versions yet. Versions are created when content is edited.</p> : (
              <ul className="admin-revision-list">
                {revisions.map((revision) => (
                  <li key={revision.id} className="admin-activity-item">
                    <div>
                      <strong>{revision.title}</strong>
                      <div className="admin-cell-muted">{revision.status} · {revision.actorName} · {new Date(revision.createdAt).toLocaleString()}</div>
                    </div>
                    <button type="button" className="btn btn-text" onClick={() => void restore(revision)} disabled={Boolean(restoring)}>
                      {restoring === revision.id ? "Restoring…" : "Restore"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="admin-modal-actions">
              <button type="button" className="btn btn-text" onClick={() => setOpen(false)} disabled={Boolean(restoring)}>Close</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
