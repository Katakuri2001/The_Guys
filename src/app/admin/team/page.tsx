"use client";

import { useEffect, useState, type FormEvent } from "react";

interface TeamUser {
  id: string;
  email: string;
  displayName: string;
  role: "admin" | "editor";
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
}

interface UserDraft {
  role: "admin" | "editor";
  isActive: boolean;
  resetPassword: string;
}

interface TeamResponse {
  data?: TeamUser[];
  error?: { message?: string };
}

export default function AdminTeamPage() {
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [drafts, setDrafts] = useState<Record<string, UserDraft>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "editor">("editor");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [creating, setCreating] = useState(false);

  async function loadUsers() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/team");
      const body = await response.json() as TeamResponse;
      if (!response.ok || !body.data) throw new Error(body.error?.message || "Unable to load team members.");
      setUsers(body.data);
      setDrafts(Object.fromEntries(body.data.map((member) => [member.id, {
        role: member.role,
        isActive: member.isActive,
        resetPassword: "",
      }])));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load team members.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const frame = requestAnimationFrame(() => { void loadUsers(); });
    return () => cancelAnimationFrame(frame);
  }, []);

  async function createMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          email,
          role,
          temporaryPassword,
          currentPassword: createPassword,
        }),
      });
      const body = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(body.error?.message || "Unable to create team member.");
      setDisplayName("");
      setEmail("");
      setTemporaryPassword("");
      setCreatePassword("");
      setSuccess("Account created. Share the temporary password with the new member through a secure channel; they must change it at first sign-in.");
      await loadUsers();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Unable to create team member.");
    } finally {
      setCreating(false);
    }
  }

  async function updateMember(event: FormEvent<HTMLFormElement>, member: TeamUser) {
    event.preventDefault();
    const draft = drafts[member.id];
    if (!draft) return;
    setSavingId(member.id);
    setError("");
    setSuccess("");
    try {
      const response = await fetch(`/api/admin/team/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: draft.role,
          isActive: draft.isActive,
          ...(draft.resetPassword ? { resetPassword: draft.resetPassword } : {}),
          currentPassword: adminPassword,
        }),
      });
      const body = await response.json() as { error?: { message?: string } };
      if (!response.ok) throw new Error(body.error?.message || "Unable to update team member.");
      setAdminPassword("");
      setSuccess(draft.resetPassword
        ? "Team member updated. Their current sessions were revoked and the reset password must be changed at next sign-in."
        : "Team member updated.");
      await loadUsers();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Unable to update team member.");
    } finally {
      setSavingId("");
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-content-shell">
        <aside className="admin-sidebar-placeholder" />
        <main className="admin-main">
          <header className="admin-page-header">
            <div className="admin-page-header-content">
              <h1 className="admin-page-title">Team Management</h1>
              <p className="admin-page-subtitle">Create accounts, assign roles, and revoke access.</p>
            </div>
          </header>
          {error && <div className="admin-error" role="alert">{error}</div>}
          {success && <div className="admin-success" role="status">{success}</div>}

          <form className="admin-form glass-surface" onSubmit={createMember}>
            <h2 className="admin-form-title">Add Team Member</h2>
            <div className="admin-form-grid">
              <label className="admin-field"><span>Display name</span><input value={displayName} minLength={2} maxLength={100} required onChange={(event) => setDisplayName(event.target.value)} /></label>
              <label className="admin-field"><span>Email</span><input type="email" autoComplete="email" value={email} maxLength={254} required onChange={(event) => setEmail(event.target.value)} /></label>
              <label className="admin-field"><span>Role</span><select value={role} onChange={(event) => setRole(event.target.value as "admin" | "editor")}><option value="editor">Editor</option><option value="admin">Administrator</option></select></label>
              <label className="admin-field"><span>Temporary password (12+ characters)</span><input type="password" autoComplete="new-password" value={temporaryPassword} minLength={12} required onChange={(event) => setTemporaryPassword(event.target.value)} /></label>
              <label className="admin-field"><span>Your current password</span><input type="password" autoComplete="current-password" value={createPassword} minLength={8} required onChange={(event) => setCreatePassword(event.target.value)} /></label>
            </div>
            <div className="admin-form-actions"><button className="btn btn-primary" type="submit" disabled={creating}>{creating ? "Creating…" : "Create Account"}</button></div>
          </form>

          <section className="admin-recent-activity">
            <h2 className="admin-section-title">Accounts</h2>
            <label className="admin-field admin-team-confirm">
              <span>Confirm account changes with your current password</span>
              <input type="password" autoComplete="current-password" value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} />
            </label>
            {loading ? <div className="admin-skeleton-screen"><div className="admin-skeleton-line" /><div className="admin-skeleton-line" /></div> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th className="admin-th">Member</th><th className="admin-th">Role</th><th className="admin-th">Access</th><th className="admin-th">Reset password</th><th className="admin-th">Action</th></tr></thead>
                  <tbody>
                    {users.map((member) => {
                      const draft = drafts[member.id];
                      if (!draft) return null;
                      return (
                        <tr className="admin-tr" key={member.id}>
                          <td className="admin-td"><strong>{member.displayName}</strong><br /><span className="admin-cell-muted">{member.email}</span></td>
                          <td className="admin-td">
                            <select value={draft.role} onChange={(event) => setDrafts((current) => ({ ...current, [member.id]: { ...draft, role: event.target.value as UserDraft["role"] } }))}>
                              <option value="editor">Editor</option><option value="admin">Administrator</option>
                            </select>
                          </td>
                          <td className="admin-td">
                            <label className="admin-check"><input type="checkbox" checked={draft.isActive} onChange={(event) => setDrafts((current) => ({ ...current, [member.id]: { ...draft, isActive: event.target.checked } }))} /><span>{draft.isActive ? "Active" : "Disabled"}</span></label>
                            {member.mustChangePassword && <div className="admin-cell-muted">Password change required</div>}
                          </td>
                          <td className="admin-td"><input type="password" autoComplete="new-password" minLength={12} placeholder="Optional, 12+ chars" value={draft.resetPassword} onChange={(event) => setDrafts((current) => ({ ...current, [member.id]: { ...draft, resetPassword: event.target.value } }))} /></td>
                          <td className="admin-td">
                            <form onSubmit={(event) => void updateMember(event, member)}>
                              <button type="submit" className="btn btn-text" disabled={savingId === member.id || !adminPassword}>{savingId === member.id ? "Saving…" : "Save"}</button>
                            </form>
                          </td>
                        </tr>
                      );
                    })}
                    {users.length === 0 && <tr><td className="admin-td-empty" colSpan={5}>No team accounts found.</td></tr>}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <p className="admin-cell-muted">Editors can manage content, media, and leads. Only administrators can manage team accounts. Disabling an account revokes all active sessions.</p>
        </main>
      </div>
    </div>
  );
}
