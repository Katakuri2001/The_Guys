"use client";

import { useEffect, useState, type FormEvent } from "react";

interface Activity {
  id: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

function entityHref(activity: Activity): string | undefined {
  switch (activity.entityType) {
    case "post": return "/admin/content";
    case "case_study": return "/admin/case-studies";
    case "lead": return "/admin/leads";
    case "media": return "/admin/media";
    case "user": return "/admin/team";
    default: return undefined;
  }
}

export default function AdminActivityPage() {
  const [items, setItems] = useState<Activity[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [entityType, setEntityType] = useState("");
  const [action, setAction] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(query = "") {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/activity${query ? `?${query}` : ""}`);
      const body = await response.json() as { data?: Activity[]; error?: { message?: string } };
      if (!response.ok || !body.data) throw new Error(body.error?.message || "Unable to load activity.");
      setItems(body.data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load activity.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => { void load(); });
    return () => cancelAnimationFrame(frame);
  }, []);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (from) params.set("from", new Date(`${from}T00:00:00`).toISOString());
    if (to) params.set("to", new Date(`${to}T23:59:59.999`).toISOString());
    if (entityType) params.set("entityType", entityType);
    if (action.trim()) params.set("action", action.trim());
    void load(params.toString());
  }

  return (
    <div className="admin-page">
      <div className="admin-content-shell">
        <aside className="admin-sidebar-placeholder" />
        <main className="admin-main">
          <header className="admin-page-header">
            <div className="admin-page-header-content">
              <h1 className="admin-page-title">Activity Log</h1>
              <p className="admin-page-subtitle">Review recent changes across the admin workspace.</p>
            </div>
          </header>
          <form className="admin-page-header-actions" onSubmit={applyFilters} aria-label="Filter activity">
            <label className="admin-field">
              <span>From</span>
              <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
            </label>
            <label className="admin-field">
              <span>To</span>
              <input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Record type</span>
              <select value={entityType} onChange={(event) => setEntityType(event.target.value)}>
                <option value="">All types</option>
                <option value="post">Posts</option>
                <option value="case_study">Case studies</option>
                <option value="lead">Leads</option>
                <option value="media">Media</option>
                <option value="user">Users</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Exact action</span>
              <input value={action} onChange={(event) => setAction(event.target.value)} placeholder="e.g. post.update" />
            </label>
            <button type="submit" className="btn btn-primary">Apply filters</button>
          </form>

          {error && <div className="admin-error" role="alert">{error}</div>}
          {loading ? (
            <div className="admin-skeleton-screen"><div className="admin-skeleton-line" /><div className="admin-skeleton-line" /></div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th className="admin-th">When</th><th className="admin-th">Who</th><th className="admin-th">Action</th><th className="admin-th">Record</th><th className="admin-th">Details</th></tr></thead>
                <tbody>
                  {items.map((item) => {
                    const href = entityHref(item);
                    return (
                      <tr key={item.id} className="admin-tr">
                        <td className="admin-td">{new Date(item.createdAt).toLocaleString()}</td>
                        <td className="admin-td">{item.actorName}</td>
                        <td className="admin-td">{item.action}</td>
                        <td className="admin-td">
                          {href ? <a className="admin-cell-link" href={href}>{item.entityType}{item.entityId ? ` · ${item.entityId.slice(0, 8)}` : ""}</a> : item.entityType}
                        </td>
                        <td className="admin-td">{Object.entries(item.metadata).map(([key, value]) => `${key}: ${String(value)}`).join(" · ") || "—"}</td>
                      </tr>
                    );
                  })}
                  {items.length === 0 && <tr><td colSpan={5} className="admin-td-empty">No activity matches these filters.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
