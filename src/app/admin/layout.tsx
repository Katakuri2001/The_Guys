"use client";

import React from "react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { AdminSidebar } from "@/components/admin-sidebar";
import type { UserRole } from "@/lib/types";

export const dynamic = "force-dynamic";

const THEME_EVENT = "theguys-theme-change";

function getThemeSnapshot(): "light" | "dark" {
  try {
    const current = document.documentElement.dataset.theme;
    if (current === "light" || current === "dark") return current;
    const stored = window.localStorage.getItem("theguys-theme");
    return stored === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function subscribeToTheme(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>();
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, () => "light");

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  async function handleLogout() {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch {
      // ignore logout errors, still redirect
    }
    router.push("/admin/login");
  }

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("theguys-theme", next);
    } catch {
      // The selected theme remains active until this page is closed.
    }
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: next }));
  }

  /* Escape closes the drawer. Focus returns to the menu button, which is the
     element the drawer was opened from. */
  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  /* The login screen is unauthenticated — it must not show CMS navigation
     or a sign-out control. */
  const showRail = pathname !== "/admin/login";

  useEffect(() => {
    if (!showRail) return;
    let cancelled = false;
    async function checkSession() {
      try {
        const response = await fetch("/api/admin/auth/me");
        if (response.status === 401) {
          router.replace("/admin/login");
          return;
        }
        const body = await response.json() as { data?: { user?: { role?: UserRole; mustChangePassword?: boolean } } };
        if (!response.ok || !body.data?.user) return;
        if (cancelled) return;
        setUserRole(body.data.user.role);
        if (body.data.user.mustChangePassword && pathname !== "/admin/account") {
          router.replace("/admin/account");
        }
      } catch {
        if (!cancelled) setUserRole(undefined);
      }
    }
    void checkSession();
    return () => { cancelled = true; };
  }, [pathname, router, showRail]);

  return (
    <div className={`admin-shell ${showRail ? "" : "no-rail"}`}>
      {showRail ? (
        <AdminSidebar onLogout={handleLogout} open={mobileOpen} onNavigate={closeMobile} userRole={userRole} />
      ) : null}
      {mobileOpen && (
        <div
          className="admin-nav-overlay"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}
      <div className={`admin-panel ${mobileOpen ? "has-open-nav" : ""}`}>
        {showRail ? (
          <header className="admin-topbar">
            <button
              type="button"
              className="admin-mobile-menu"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen
                ? <X size={18} strokeWidth={1.5} aria-hidden="true" />
                : <Menu size={18} strokeWidth={1.5} aria-hidden="true" />}
            </button>
            <div className="admin-topbar-brand" aria-label="The Guys admin workspace">
              <span className="admin-topbar-brand-name">The Guys</span>
              <span className="admin-topbar-divider" aria-hidden="true">/</span>
              <span className="admin-topbar-context">Admin Studio</span>
            </div>
            <button
              type="button"
              className="admin-theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark"
                ? <Sun size={16} strokeWidth={1.6} aria-hidden="true" />
                : <Moon size={16} strokeWidth={1.6} aria-hidden="true" />}
              <span>{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="admin-topbar-site"
            >
              View site
              <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
            </Link>
          </header>
        ) : null}
        {children}
      </div>
    </div>
  );
}
