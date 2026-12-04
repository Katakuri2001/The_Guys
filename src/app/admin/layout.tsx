"use client";

import React from "react";
import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { AdminSidebar } from "@/components/admin-sidebar";

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  async function handleLogout() {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch {
      // ignore logout errors, still redirect
    }
    router.push("/admin/login");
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

  return (
    <div className={`admin-shell ${showRail ? "" : "no-rail"}`}>
      {showRail ? (
        <AdminSidebar onLogout={handleLogout} open={mobileOpen} onNavigate={closeMobile} />
      ) : null}
      {mobileOpen && (
        <div
          className="admin-nav-overlay"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}
      <div className="admin-panel">
        {showRail ? (
          <button
            type="button"
            className="admin-mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        ) : null}
        {children}
      </div>
    </div>
  );
}
