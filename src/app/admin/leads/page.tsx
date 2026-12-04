"use client";

import { useEffect, useState } from "react";
import { Search, Edit3 } from "lucide-react";

export const dynamic = "force-dynamic";

interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  status: "new" | "contacted" | "qualified" | "closed";
  createdAt: string;
}

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  closed: "Closed",
};

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  async function fetchData() {
    try {
      const response = await fetch("/api/admin/leads", {
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Failed to load leads");
      const body = (await response.json()) as { data: unknown };
      setLeads(body.data as Lead[]);
    } catch {
      setError("Unable to load leads.");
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

  const filtered = leads.filter((lead) => {
    const matchesSearch =
      lead.name.toLowerCase().includes(search.toLowerCase()) ||
      lead.email.toLowerCase().includes(search.toLowerCase()) ||
      lead.company.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || lead.status === filterStatus;
    return matchesSearch && matchesStatus;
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
              <h1 className="admin-page-title">Lead Inbox</h1>
              <p className="admin-page-subtitle">Manage inquiries from The Guys website.</p>
            </div>
            <div className="admin-page-header-actions">
              <div className="admin-filter-wrap">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="admin-filter-select"
                >
                  <option value="all">All Statuses</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div className="admin-search-wrap">
                <Search size={16} strokeWidth={1.5} className="admin-search-icon" />
                <input
                  type="text"
                  placeholder="Search leads…"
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

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th className="admin-th">Name</th>
                  <th className="admin-th">Email</th>
                  <th className="admin-th">Company</th>
                  <th className="admin-th">Service</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th">Date</th>
                  <th className="admin-th admin-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((lead) => (
                  <tr key={lead.id} className="admin-tr">
                    <td className="admin-td">{lead.name}</td>
                    <td className="admin-td">
                      <a href={`mailto:${lead.email}`} className="admin-cell-link">
                        {lead.email}
                      </a>
                    </td>
                    <td className="admin-td">{lead.company}</td>
                    <td className="admin-td">{lead.service}</td>
                    <td className="admin-td">
                      <span className={`admin-badge admin-badge-status admin-badge-${lead.status}`}>
                        {STATUS_LABELS[lead.status]}
                      </span>
                    </td>
                    <td className="admin-td">
                      <span className="admin-cell-muted">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="admin-td admin-td-actions">
                      <button
                        type="button"
                        className="admin-icon-btn admin-icon-btn-edit"
                        onClick={() => {
                          console.log("Edit lead:", lead.id);
                        }}
                        title="Edit"
                      >
                        <Edit3 size={16} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="admin-td-empty">
                      <p className="admin-empty-text">No leads found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
