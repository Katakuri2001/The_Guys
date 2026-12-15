"use client";

import { useCallback, useSyncExternalStore, type ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { UserRole } from "@/lib/types";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  FileText,
  FolderOpen,
  Package as PackageIcon,
  Layers as LayersIcon,
  Image as ImageIcon,
  Send,
  History,
  UsersRound,
  UserRound,
  LogOut,
  type LucideProps,
} from "lucide-react";

/* ---------------------------------------------------------------------------
   Collapse preference — read via useSyncExternalStore so the server snapshot
   is used during hydration and the stored value applies immediately after.
   No hydration mismatch, no setState-in-effect.
   --------------------------------------------------------------------------- */
const STORAGE_KEY = "theguys-admin-sidebar";
const RAIL_EVENT = "theguys-admin-rail-change";

function readExpanded(): boolean {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === null ? true : stored === "expanded";
  } catch {
    return true;
  }
}

function subscribeExpanded(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(RAIL_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(RAIL_EVENT, onChange);
  };
}

function writeExpanded(expanded: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, expanded ? "expanded" : "collapsed");
  } catch {
    /* storage unavailable — the preference simply will not persist */
  }
  window.dispatchEvent(new Event(RAIL_EVENT));
}

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: "layout" },
  { href: "/admin/content", label: "Posts", icon: "book" },
  { href: "/admin/case-studies", label: "Case Studies", icon: "file" },
  { href: "/admin/packages", label: "Packages", icon: "package" },
  { href: "/admin/services", label: "Services", icon: "layers" },
  { href: "/admin/media", label: "Media", icon: "image" },
  { href: "/admin/leads", label: "Leads", icon: "send" },
  { href: "/admin/activity", label: "Activity", icon: "history" },
  { href: "/admin/team", label: "Team", icon: "users" },
  { href: "/admin/account", label: "Account", icon: "user" },
] as const;

type AdminIconName = "layout" | "book" | "file" | "package" | "layers" | "image" | "send" | "history" | "users" | "user";

const ADMIN_ICON_MAP: Record<AdminIconName, ComponentType<LucideProps>> = {
  layout: LayoutDashboard,
  book: FileText,
  file: FolderOpen,
  package: PackageIcon,
  layers: LayersIcon,
  image: ImageIcon,
  send: Send,
  history: History,
  users: UsersRound,
  user: UserRound,
};

function AdminSidebarIcon({ name }: { name: AdminIconName }) {
  const Icon = ADMIN_ICON_MAP[name];
  return <Icon size={16} strokeWidth={1.5} aria-hidden="true" />;
}

export function AdminSidebar({
  onLogout,
  open = false,
  onNavigate,
  userRole,
}: {
  onLogout: () => void;
  open?: boolean;
  onNavigate?: () => void;
  userRole?: UserRole;
}) {
  const pathname = usePathname();
  const expanded = useSyncExternalStore(subscribeExpanded, readExpanded, () => true);
  const isExpanded = expanded || open;

  const toggle = useCallback(() => {
    writeExpanded(!expanded);
  }, [expanded]);

  return (
    <aside
      className={`admin-rail ${isExpanded ? "" : "is-collapsed"} ${open ? "is-open" : ""}`}
      aria-label="Admin navigation"
    >
      <button
        type="button"
        className="admin-rail-toggle"
        onClick={toggle}
        aria-expanded={isExpanded}
        aria-label={isExpanded ? "Collapse menu" : "Expand menu"}
        title={isExpanded ? "Collapse menu" : "Expand menu"}
      >
      {isExpanded ? (
          <ChevronLeft size={16} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
        )}
      </button>

      <div className="admin-rail-body">
        <div className="admin-rail-brand">
          <img
            src={isExpanded ? "/images/the-guys-logo.png" : "/images/the-guys-mark.png"}
            alt="The Guys — Marketing Agency"
            className="admin-rail-logo h-auto w-auto"
            draggable={false}
          />
          {isExpanded && <span className="admin-rail-caption">Content studio</span>}
        </div>

        <nav className="admin-rail-nav">
          {ADMIN_NAV_ITEMS.filter((item) => item.href !== "/admin/team" || userRole === "admin").map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-rail-link ${isActive ? "is-active" : ""}`}
                aria-current={isActive ? "page" : undefined}
                title={!isExpanded ? item.label : undefined}
                onClick={onNavigate}
              >
                <span className="admin-rail-icon">
                  <AdminSidebarIcon name={item.icon} />
                </span>
                {isExpanded && <span className="admin-rail-label">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="admin-rail-footer">
          <button
            type="button"
            className="admin-rail-logout"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={16} strokeWidth={1.5} aria-hidden="true" />
            {isExpanded && <span>Sign out</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
