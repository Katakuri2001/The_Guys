"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";

/* ---------------------------------------------------------------------------
   Rail collapse preference — read via useSyncExternalStore so the server
   snapshot is used during hydration and the stored preference applies
   immediately after. No hydration mismatch, no layout shift.
   --------------------------------------------------------------------------- */
const RAIL_KEY = "theguys-rail-state";
const RAIL_EVENT = "theguys-rail-change";
type RailState = "expanded" | "collapsed";

function readRail(): RailState {
  try {
    return window.localStorage.getItem(RAIL_KEY) === "collapsed"
      ? "collapsed"
      : "expanded";
  } catch {
    return "expanded";
  }
}

function subscribeRail(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(RAIL_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(RAIL_EVENT, onChange);
  };
}

function writeRail(state: RailState) {
  try {
    window.localStorage.setItem(RAIL_KEY, state);
  } catch {
    /* storage unavailable — the preference simply will not persist */
  }
  window.dispatchEvent(new Event(RAIL_EVENT));
}

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
}

const ICONS = {
  home: (
    <path d="M4 11.2 12 4l8 7.2V20a1 1 0 0 1-1 1h-5.2v-6.2H9.2V21H5a1 1 0 0 1-1-1v-8.8Z" />
  ),
  work: (
    <>
      <rect x="3.5" y="7" width="17" height="13" rx="2" />
      <path d="M8 7V5.8A2.8 2.8 0 0 1 10.8 3h2.4A2.8 2.8 0 0 1 16 5.8V7" />
    </>
  ),
  insights: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6.1 6.1l1.6 1.6M16.3 16.3l1.6 1.6M17.9 6.1l-1.6 1.6M7.7 16.3l-1.6 1.6" />
    </>
  ),
  method: (
    <>
      <circle cx="6" cy="7" r="2.2" />
      <circle cx="12" cy="17" r="2.2" />
      <circle cx="18" cy="7" r="2.2" />
      <path d="M8 8.2 10.4 15M13.6 15 16 8.2" />
    </>
  ),
  contact: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4.5 7.5 7.5 6 7.5-6" />
    </>
  ),
};

const LINKS: NavItem[] = [
  { href: "/", label: "Home", icon: ICONS.home },
  { href: "/work", label: "Work", icon: ICONS.work },
  { href: "/insights", label: "Insights", icon: ICONS.insights },
  { href: "/#method", label: "Method", icon: ICONS.method },
  { href: "/#contact", label: "Contact", icon: ICONS.contact },
];

function NavIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="h-4 w-4 flex-none"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/**
 * Shared link list. The active item is signalled three ways — filled surface,
 * teal bar, teal index numeral, plus `aria-current` — so the state never
 * depends on colour alone.
 */
function NavLinks({
  onNavigate,
  active,
  collapsed = false,
}: {
  onNavigate?: () => void;
  active: string;
  collapsed?: boolean;
}) {
  return (
    <ul className="flex flex-col gap-2">
      {LINKS.map((link) => {
        const isActive = active === link.href;
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={onNavigate}
              aria-current={isActive ? "location" : undefined}
              className={[
                "nav-link group relative",
                isActive ? "active" : "",
              ].join(" ")}
            >
              <span
                aria-hidden="true"
                className={[
                  "nav-bar absolute left-1 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full",
                  isActive
                    ? "bg-accent"
                    : "bg-accent-soft/50 group-hover:bg-accent",
                ].join(" ")}
              />

              <span className={isActive ? "text-accent" : "text-accent-soft/75"}>
                <NavIcon>{link.icon}</NavIcon>
              </span>

              <span className="nav-body flex min-w-0 flex-1 items-baseline">
                <span
                  className={[
                    "nav-label truncate text-[0.8125rem] tracking-tight transition-colors duration-200",
                    isActive
                      ? "font-semibold text-foreground"
                      : "font-medium text-foreground/78 group-hover:text-foreground",
                  ].join(" ")}
                >
                  {link.label}
                </span>
              </span>

              {/* Icon-only tooltip, revealed by CSS only when collapsed. */}
              {collapsed ? (
                <span className="nav-tooltip" role="tooltip">
                  {link.label}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SiteSidebar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { lang, setLang, t } = useI18n();
  const [hashActive, setHashActive] = useState<string | null>(null);

  const collapsed =
    useSyncExternalStore(subscribeRail, readRail, () => "expanded") ===
    "collapsed";

  /* Publish the state on <html> so the CSS custom properties that drive both
     the rail width and the content gutter react to it. Declared here rather
     than in an effect so there is no frame where the two disagree. */
  const applyRailState = useCallback((state: RailState) => {
    document.documentElement.dataset.rail = state;
  }, []);

  useEffect(() => {
    applyRailState(collapsed ? "collapsed" : "expanded");
  }, [collapsed, applyRailState]);

  /* Hydrate theme from storage / OS preference after the first render so
     server and client HTML match during hydration, then flip without a
     mismatch warning. */
  useEffect(() => {
    let initial: "light" | "dark" = "light";
    try {
      const stored = window.localStorage.getItem("theguys-theme");
      if (stored === "dark" || stored === "light") initial = stored;
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) initial = "dark";
    } catch {
      /* private mode / storage disabled — keep light */
    }
    if (initial !== theme) setTimeout(() => setTheme(initial), 0);
  }, []);

  /* Apply + persist theme. */
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem("theguys-theme", theme);
    } catch {
      /* private mode / storage disabled */
    }
  }, [theme]);

  const toggleCollapsed = useCallback(() => {
    writeRail(collapsed ? "expanded" : "collapsed");
  }, [collapsed]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    // Move focus into the drawer when it opens so keyboard users land
    // inside the menu instead of staying on the toggle.
    const drawer = drawerRef.current;
    if (drawer) {
      const firstFocusable = drawer.querySelector<HTMLElement>(
        "a, button, input, select, textarea, [tabindex]:not([tabindex='-1'])",
      );
      firstFocusable?.focus();
    }

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  /* Scroll-spy: track which section is in view so hash hrefs (#method,
     #contact) and the /work project list show a correct active state. On the
     homepage we observe the fixed section ids; on /work we observe every
     `section-<slug>` row so the Work item stays active while its list scrolls.
     Any other route clears the spy so the pathname wins. The observed ids are
     queried on each run so CMS-driven content (whose sections mount after the
     fetch resolves) is picked up. */
  useEffect(() => {
    const sectionIds =
      pathname === "/"
        ? ["hero", "method", "contact"]
        : pathname === "/work"
          ? null // resolved from the DOM: every section-* row
          : [];

    if (sectionIds !== null && sectionIds.length === 0) return;

    const els =
      sectionIds === null
        ? Array.from(document.querySelectorAll<HTMLElement>("[id^='section-']"))
        : sectionIds
            .map((id) => document.getElementById(id))
            .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setHashActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] }
    );

    for (const el of els) observer.observe(el);

    /* On /work the rows are fetched client-side, so the first pass may find
       none. Retry until they appear, then stop. */
    let retry: ReturnType<typeof setTimeout> | undefined;
    if (sectionIds === null && els.length === 0) {
      const tryAgain = () => {
        const fresh = Array.from(
          document.querySelectorAll<HTMLElement>("[id^='section-']")
        );
        if (fresh.length > 0) {
          for (const el of fresh) observer.observe(el);
          return;
        }
        retry = setTimeout(tryAgain, 500);
      };
      retry = setTimeout(tryAgain, 500);
    }

    return () => {
      if (retry) clearTimeout(retry);
      observer.disconnect();
    };
  }, [pathname]);

  /* Keep the URL hash in sync with the scroll-spy active section so deep
     links are shareable. Uses replaceState (no history entry) to avoid
     polluting the back button. Skips when the hash already matches. */
  useEffect(() => {
    if (pathname !== "/" || !hashActive) return;
    const target = hashActive === "hero" ? "" : `#${hashActive}`;
    if (window.location.hash !== target) {
      window.history.replaceState(null, "", target || window.location.pathname);
    }
  }, [hashActive, pathname]);

  /* The admin area renders its own rail (AdminSidebar). The public rail would
     otherwise render underneath it on every /admin route. Placed after every
     hook so the hook order stays stable across renders. */
  if (pathname?.startsWith("/admin")) return null;

  /* Resolve the single active href. On the homepage the scroll-spy decides
     between Home, Method and Contact. On /work any observed project row keeps
     the Work item active (the rows carry `section-<slug>` ids). On other inner
     routes the pathname wins. */
  const active =
    pathname === "/"
      ? hashActive === "method"
        ? "/#method"
        : hashActive === "contact"
          ? "/#contact"
          : "/"
      : pathname;

  return (
    <>
      {/* Desktop — floating vertical rail, vertically centred, inset from the
          left edge. Sized to its content so it never dominates the page, and
          collapsible to an icon column. Collapsing also narrows the layout
          gutter (see --rail in globals.css), so the content measure grows. */}
      <header
        className="site-sidebar pointer-events-none fixed left-6 top-1/2 -translate-y-1/2 lg:block"
      >
        <div
          className="glass-surface pointer-events-auto relative flex max-h-[calc(100dvh-1.5rem)] flex-col overflow-y-auto p-2"
          data-collapsed={collapsed}
        >
          <Link
            href="/"
            aria-label={t("a11y.backHome")}
            className="brand-link glass-control flex items-center gap-2.5 rounded-xl px-2.5 py-2.5"
          >
            {/* Real logo lockup. Collapsed rail swaps to the mark-only crop so
                the rail shows logo + icons with no text. */}
            <img
              src={collapsed ? "/images/the-guys-mark.png" : "/images/the-guys-logo.png"}
              alt="The Guys — Marketing Agency"
              width={collapsed ? 28 : 120}
              height={28}
              loading="eager"
              decoding="async"
              className="brand-logo"
              draggable={false}
            />
          </Link>

          <div className="mx-2.5 h-px bg-white/10" aria-hidden="true" />

          <nav aria-label={t("a11y.primaryNav")} className="pt-2.5">
            <NavLinks active={active} collapsed={collapsed} />
          </nav>

          <div className="mx-2.5 h-px bg-white/10" aria-hidden="true" />

          <div className="rail-footer-wrap">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              aria-pressed={theme === "dark"}
              className="lang-toggle glass-control w-full rounded-xl px-2.5 py-2.5"
            >
              <span className="block text-[0.625rem] font-medium leading-[1.7] tracking-[0.08em] text-accent-soft/70">
                {t("theme.label")}
              </span>
              <span className="mt-0.5 flex items-baseline gap-1.5 text-[0.75rem] font-medium leading-[1.6]">
                <span className={theme === "light" ? "lang-on" : "lang-off"}>{t("theme.light")}</span>
                <span className="text-accent-soft/40" aria-hidden="true">/</span>
                <span className={theme === "dark" ? "lang-on" : "lang-off"}>{t("theme.dark")}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "my" : "en")}
              aria-label={lang === "en" ? t("a11y.langToMy") : t("a11y.langToEn")}
              aria-pressed={lang === "my"}
              title={lang === "en" ? t("a11y.langToMy") : t("a11y.langToEn")}
              className="lang-toggle glass-control w-full rounded-xl px-2.5 py-2.5"
            >
              <span className="block text-[0.625rem] font-medium leading-[1.7] tracking-[0.08em] text-accent-soft/70">
                {t("a11y.language")}
              </span>
              <span className="mt-0.5 flex items-baseline gap-1.5 text-[0.75rem] font-medium leading-[1.6]">
                <span
                  className={lang === "en" ? "lang-on" : "lang-off"}
                  lang="en"
                >
                  EN
                </span>
                <span className="text-accent-soft/40" aria-hidden="true">
                  /
                </span>
                <span
                  className={lang === "my" ? "lang-on" : "lang-off"}
                  lang="my"
                  style={lang === "my" ? { fontFamily: "var(--font-my)" } : undefined}
                >
                  မြန်မာ
                </span>
              </span>
            </button>
          </div>

          <div className="mx-2.5 h-px bg-white/10" aria-hidden="true" />

          <button
            type="button"
            onClick={toggleCollapsed}
            aria-expanded={!collapsed}
            aria-label={collapsed ? t("a11y.expandNav") : t("a11y.collapseNav")}
            className="sidebar-toggle glass-control"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12.5 5 7.5 10l5 5" />
            </svg>
            <span className="rail-toggle-label">
              {collapsed ? t("a11y.expand") : t("a11y.collapse")}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile — compact glass dock pinned to the bottom with safe-area
          padding; "All sections" expands into a sheet above it. */}
      <header className="pointer-events-none fixed inset-x-0 bottom-0 z-50 lg:hidden">
        {open ? (
          <button
            type="button"
            className="pointer-events-auto absolute inset-x-0 -top-[100dvh] h-[100dvh] bg-black/30"
            aria-label={t("a11y.closeMenu")}
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
        ) : null}

        <div className="pointer-events-auto mx-3 mb-[calc(0.6rem+env(safe-area-inset-bottom))] flex flex-col gap-2 sm:mx-5">
          <div
            id="mobile-drawer"
            ref={drawerRef}
            hidden={!open}
            className="glass-surface-strong relative overflow-hidden p-2"
          >
            <nav aria-label={t("a11y.allSections")}>
              <NavLinks active={active} onNavigate={() => setOpen(false)} />
            </nav>
          </div>

          <nav
            aria-label={t("a11y.primaryNav")}
            className="mobile-dock glass-surface relative flex items-stretch justify-between gap-0.5 px-1.5 py-1.5"
          >
            {LINKS.map((link) => {
              const isActive = active === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive ? "location" : undefined}
                  className="glass-control flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[0.625rem] font-medium tracking-tight transition-colors duration-200"
                >
                  <span
                    className={isActive ? "text-accent" : "text-accent-soft/75"}
                  >
                    <NavIcon>{link.icon}</NavIcon>
                  </span>
                  <span
                    className={[
                      "flex flex-col items-center gap-1",
                      isActive
                        ? "font-semibold text-foreground"
                        : "text-foreground/75",
                    ].join(" ")}
                  >
                    {link.label}
                    {/* Second, non-colour signal for the active dock item. */}
                    <span
                      aria-hidden="true"
                      className="h-[3px] w-3.5 rounded-full transition-colors duration-200"
                      style={{
                        background: isActive ? "var(--color-accent)" : "transparent",
                      }}
                    />
                  </span>
                </Link>
              );
            })}
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-drawer"
              aria-label={open ? "Close menu" : "Open full menu"}
              className="mobile-menu-button glass-control flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[0.625rem] font-medium tracking-tight text-foreground/75 transition-colors duration-200"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {open ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M5 7h14M5 12h14M5 17h10" />
                )}
              </svg>
              <span className="flex flex-col items-center gap-1">
                Menu
                <span
                  aria-hidden="true"
                  className="h-[3px] w-3.5 rounded-full"
                  style={{
                    background: open ? "var(--color-accent)" : "transparent",
                  }}
                />
              </span>
            </button>
          </nav>
        </div>
      </header>
    </>
  );
}
