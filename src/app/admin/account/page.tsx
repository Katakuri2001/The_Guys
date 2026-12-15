"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export const dynamic = "force-dynamic";

interface AccountProfile {
  id: string;
  email: string;
  displayName: string;
  role: "admin" | "editor";
  mustChangePassword: boolean;
}

interface AccountResponse {
  data?: { user?: AccountProfile; updated?: boolean };
  error?: { message?: string };
}

export default function AdminAccountPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [profilePassword, setProfilePassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        const response = await fetch("/api/admin/account");
        const body = await response.json() as AccountResponse;
        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }
        if (!response.ok || !body.data?.user) {
          throw new Error(body.error?.message || "Unable to load account details.");
        }
        if (!cancelled) {
          setProfile(body.data.user);
          setDisplayName(body.data.user.displayName);
          setEmail(body.data.user.email);
        }
      } catch (loadError) {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : "Unable to load account details.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingProfile(true);
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/api/admin/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, currentPassword: profilePassword }),
      });
      const body = await response.json() as AccountResponse;
      if (!response.ok || !body.data?.user) {
        throw new Error(body.error?.message || "Unable to save account details.");
      }
      setProfile(body.data.user);
      setDisplayName(body.data.user.displayName);
      setEmail(body.data.user.email);
      setProfilePassword("");
      setSuccess("Account details saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save account details.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const response = await fetch("/api/admin/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const body = await response.json() as AccountResponse;
      if (!response.ok) {
        throw new Error(body.error?.message || "Unable to change password.");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      if (profile?.mustChangePassword) {
        setProfile({ ...profile, mustChangePassword: false });
        router.replace("/admin");
      }
      setSuccess("Password updated. Other signed-in sessions have been signed out.");
    } catch (passwordError) {
      setError(passwordError instanceof Error ? passwordError.message : "Unable to change password.");
    } finally {
      setSavingPassword(false);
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
              <h1 className="admin-page-title">Account Settings</h1>
              <p className="admin-page-subtitle">Update your profile and sign-in credentials.</p>
            </div>
          </header>

          {error && <div className="admin-error" role="alert">{error}</div>}
          {success && <div className="admin-success" role="status">{success}</div>}
          {profile?.mustChangePassword && (
            <div className="admin-error" role="status">
              Your administrator issued a temporary password. Change it before using the admin workspace.
            </div>
          )}

          {profile && (
            <>
              {!profile.mustChangePassword && <form className="admin-form glass-surface" onSubmit={saveProfile}>
                <h2 className="admin-form-title">Profile</h2>
                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>Display name</span>
                    <input
                      type="text"
                      autoComplete="name"
                      minLength={2}
                      maxLength={100}
                      required
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span>Sign-in email</span>
                    <input
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span>Current password (to confirm profile changes)</span>
                    <input
                      type="password"
                      autoComplete="current-password"
                      minLength={8}
                      required
                      value={profilePassword}
                      onChange={(event) => setProfilePassword(event.target.value)}
                    />
                  </label>
                  <div className="admin-field">
                    <span>Role</span>
                    <p>{profile.role === "admin" ? "Administrator" : "Editor"}</p>
                  </div>
                </div>
                <div className="admin-form-actions">
                  <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                    {savingProfile ? "Saving…" : "Save Profile"}
                  </button>
                </div>
              </form>}

              <form className="admin-form glass-surface" onSubmit={changePassword}>
                <h2 className="admin-form-title">Change Password</h2>
                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>Current password</span>
                    <input
                      type="password"
                      autoComplete="current-password"
                      minLength={8}
                      required
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span>New password</span>
                    <input
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                    />
                  </label>
                  <label className="admin-field">
                    <span>Confirm new password</span>
                    <input
                      type="password"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                    />
                  </label>
                </div>
                <div className="admin-form-actions">
                  <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                    {savingPassword ? "Updating…" : "Update Password"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
