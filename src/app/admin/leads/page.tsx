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
  internalNote: string;
  assigneeUserId?: string;
  assigneeName?: string;
  followUpAt?: string;
  followUpOverdue: boolean;
  createdAt: string;
}

interface LeadOwner {
  id: string;
  displayName: string;
}

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  closed: "Closed",
};

export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [owners, setOwners] = useState<LeadOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [followUpFilter, setFollowUpFilter] = useState<"all" | "overdue" | "scheduled" | "unset">("all");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [draftStatus, setDraftStatus] = useState<Lead["status"]>("new");
  const [draftNote, setDraftNote] = useState("");
  const [draftOwner, setDraftOwner] = useState("");
  const [draftFollowUp, setDraftFollowUp] = useState("");
  const [saving, setSaving] = useState(false);

  async function fetchData() {
    try {
      const [response, ownersResponse] = await Promise.all([
        fetch("/api/admin/leads"),
        fetch("/api/admin/leads/owners"),
      ]);
      if (!response.ok || !ownersResponse.ok) throw new Error("Failed to load leads");
      const body = (await response.json()) as { data: Lead[] };
      const ownersBody = (await ownersResponse.json()) as { data: LeadOwner[] };
      setLeads(body.data);
      setOwners(ownersBody.data);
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
    const matchesFollowUp = followUpFilter === "all" ||
      (followUpFilter === "overdue" && lead.followUpOverdue) ||
      (followUpFilter === "scheduled" && Boolean(lead.followUpAt) && !lead.followUpOverdue) ||
      (followUpFilter === "unset" && !lead.followUpAt);
    return matchesSearch && matchesStatus && matchesFollowUp;
  });

  function openLead(lead: Lead) {
    setSelectedLead(lead);
    setDraftStatus(lead.status);
    setDraftNote(lead.internalNote ?? "");
    setDraftOwner(lead.assigneeUserId ?? "");
    setDraftFollowUp(lead.followUpAt
      ? new Date(new Date(lead.followUpAt).getTime() - new Date(lead.followUpAt).getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
      : "");
  }

  async function saveLead() {
    if (!selectedLead) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/leads/${selectedLead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: draftStatus,
          internalNote: draftNote,
          assigneeUserId: draftOwner || null,
          followUpAt: draftFollowUp ? new Date(draftFollowUp).toISOString() : null,
        }),
      });
      if (!response.ok) throw new Error("Unable to update lead status.");
      setLeads((current) =>
        current.map((lead) => lead.id === selectedLead.id ? {
          ...lead,
          status: draftStatus,
          internalNote: draftNote,
          assigneeUserId: draftOwner || undefined,
          assigneeName: owners.find((owner) => owner.id === draftOwner)?.displayName,
          followUpAt: draftFollowUp ? new Date(draftFollowUp).toISOString() : undefined,
        } : lead)
      );
      setSelectedLead(null);
    } catch {
      setError("Unable to update lead status. Please try again.");
    } finally {
      setSaving(false);
    }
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
              <div className="admin-filter-wrap">
                <select
                  value={followUpFilter}
                  onChange={(event) => setFollowUpFilter(event.target.value as typeof followUpFilter)}
                  className="admin-filter-select"
                  aria-label="Filter leads by follow-up"
                >
                  <option value="all">All Follow-ups</option>
                  <option value="overdue">Overdue</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="unset">No Follow-up</option>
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
              <a
                className="btn btn-text"
                href={`/api/admin/leads/export?${new URLSearchParams({
                  status: filterStatus,
                  search,
                })}`}
                download
              >
                Export CSV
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
                  <th className="admin-th">Name</th>
                  <th className="admin-th">Email</th>
                  <th className="admin-th">Company</th>
                  <th className="admin-th">Service</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th">Follow-up</th>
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
                      {lead.followUpAt ? (
                        <span className={lead.followUpOverdue ? "admin-badge admin-badge-closed" : "admin-cell-muted"}>
                          {new Date(lead.followUpAt).toLocaleDateString()}
                          {lead.followUpOverdue ? " · overdue" : ""}
                        </span>
                      ) : "—"}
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
                        onClick={() => openLead(lead)}
                        title="View and update lead"
                        aria-label={`View and update ${lead.name}`}
                      >
                        <Edit3 size={16} strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="admin-td-empty">
                      <p className="admin-empty-text">No leads found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {selectedLead && (
        <div className="admin-modal-overlay" onClick={() => setSelectedLead(null)}>
          <div className="admin-modal glass-surface-strong" onClick={(event) => event.stopPropagation()}>
            <h2 className="admin-modal-title">{selectedLead.name}</h2>
            <div className="admin-modal-body">
              <p><a className="admin-cell-link" href={`mailto:${selectedLead.email}`}>{selectedLead.email}</a></p>
              <p>{selectedLead.company} · {selectedLead.service}</p>
              <p>{selectedLead.message}</p>
            </div>
            <label className="admin-field">
              <span>Status</span>
              <select value={draftStatus} onChange={(event) => setDraftStatus(event.target.value as Lead["status"])}>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="closed">Closed</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Assigned to</span>
              <select value={draftOwner} onChange={(event) => setDraftOwner(event.target.value)}>
                <option value="">Unassigned</option>
                {owners.map((owner) => <option key={owner.id} value={owner.id}>{owner.displayName}</option>)}
              </select>
            </label>
            <label className="admin-field">
              <span>Follow-up date</span>
              <input type="datetime-local" value={draftFollowUp} onChange={(event) => setDraftFollowUp(event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Internal note</span>
              <textarea rows={4} maxLength={5000} value={draftNote} onChange={(event) => setDraftNote(event.target.value)} />
            </label>
            <div className="admin-modal-actions">
              <button type="button" className="btn btn-text" onClick={() => setSelectedLead(null)} disabled={saving}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={saveLead} disabled={saving}>
                {saving ? "Saving…" : "Save Lead"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
