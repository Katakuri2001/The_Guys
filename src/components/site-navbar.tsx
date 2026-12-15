"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";

/* ---------------------------------------------------------------------------
   Theme persistence — read from localStorage / OS preference after the first
   render so server and client HTML match during hydration, then flip without
   a mismatch warning. No hydration mismatch, no setState-in-effect.
   --------------------------------------------------------------------------- */
const THEME_KEY = "theguys-theme";
const THEME_EVENT = "theguys-theme-change";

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

const LINKS: { href: string; label: string; icon: ReactNode }[] = [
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
  active,
  onNavigate,
  vertical = false,
}: {
  active: string;
  onNavigate?: () => void;
  vertical?: boolean;
}) {
  return (
    <ul className={["flex gap-2", vertical ? "flex-col" : "flex-row"].join(" ")}>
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
                  "nav-bar absolute bottom-0 left-1/2 -translate-x-1/2 w-[40%] h-[2px] rounded-full",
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
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SiteNavBar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { lang, setLang, t } = useI18n();
  const [hashActive, setHashActive] = useState<string | null>(null);

  /* Hydrate theme from storage / OS preference after the first render so
     server and client HTML match during hydration, then flip without a
     mismatch warning. */
  useEffect(() => {
    let initial: "light" | "dark" = "light";
    try {
      const stored = window.localStorage.getItem(THEME_KEY);
      if (stored === "dark" || stored === "light") initial = stored;
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches)
        initial = "dark";
    } catch {
      /* private mode / storage disabled — keep light */
    }
    const timer = window.setTimeout(() => setTheme(initial), 0);
    return () => window.clearTimeout(timer);
  }, []);

  /* Apply + persist theme. */
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* private mode / storage disabled */
    }
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
  }, [theme]);

  useEffect(() => {
    function handleThemeChange(event: Event) {
      const nextTheme = (event as CustomEvent<unknown>).detail;
      if (nextTheme === "light" || nextTheme === "dark") setTheme(nextTheme);
    }
    window.addEventListener(THEME_EVENT, handleThemeChange);
    return () => window.removeEventListener(THEME_EVENT, handleThemeChange);
  }, []);

  /* Escape closes the mobile sheet. Focus returns to the menu button. */
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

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
     #contact) and the /work project list show a correct active state. */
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

  /* Resolve the single active href. On the homepage the scroll-spy decides
     between Home, Method and Contact. On /work any observed project row keeps
     the Work item active. On other inner routes the pathname wins. */
  const active =
    pathname === "/"
      ? hashActive === "method"
        ? "/#method"
        : hashActive === "contact"
          ? "/#contact"
          : "/"
      : pathname;

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  const toggleLang = () => setLang(lang === "en" ? "my" : "en");

  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      {/* Desktop — fixed top header, full width. Brand left, nav centre,
          theme + language right. Stays at 80px to match --header-height. */}
      <header
        className="site-navbar fixed inset-x-0 top-0 z-40 min-h-[80px] lg:block"
        aria-label={t("a11y.primaryNav")}
      >
        <div className="glass-surface relative flex items-center justify-between px-4 py-3">
          <Link
            href="/"
            aria-label={t("a11y.backHome")}
            className="brand-link flex items-center gap-2.5"
          >
            <img
              src="/images/the-guys-logo.png"
              alt="The Guys — Marketing Agency"
              width={120}
              height={28}
              loading="eager"
              decoding="async"
              className="brand-logo"
              draggable={false}
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            <NavLinks active={active} />
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
              }
              aria-pressed={theme === "dark"}
              className="glass-control rounded-xl px-2.5 py-2.5"
            >
              <span
                className="block text-[0.6875rem] font-medium leading-[1.7] tracking-[0.08em] text-accent-ink"
              >
                {t("theme.label")}
              </span>
              <span className="mt-0.5 flex items-baseline gap-1.5 text-[0.8125rem] font-medium leading-[1.6]">
                <span
                  className={theme === "light" ? "lang-on" : "lang-off"}
                >
                  {t("theme.light")}
                </span>
                <span className="text-accent-soft/40" aria-hidden="true">
                  /
                </span>
                <span
                  className={theme === "dark" ? "lang-on" : "lang-off"}
                >
                  {t("theme.dark")}
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={toggleLang}
              aria-label={
                lang === "en" ? t("a11y.langToMy") : t("a11y.langToEn")
              }
              aria-pressed={lang === "my"}
              title={lang === "en" ? t("a11y.langToMy") : t("a11y.langToEn")}
              className="glass-control rounded-xl px-2.5 py-2.5"
            >
              <span
                className="block text-[0.6875rem] font-medium leading-[1.7] tracking-[0.08em] text-accent-ink"
              >
                {t("a11y.language")}
              </span>
              <span className="mt-0.5 flex items-baseline gap-1.5 text-[0.8125rem] font-medium leading-[1.6]">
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
                  style={
                    lang === "my"
                      ? { fontFamily: "var(--font-my)" }
                      : undefined
                  }
                >
                  မြန်မာ
                </span>
              </span>
            </button>
          </div>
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

        <div
          className="pointer-events-auto mx-3 mb-[calc(0.6rem+env(safe-area-inset-bottom))] flex flex-col gap-2 sm:mx-5"
        >
          <div
            id="mobile-drawer"
            ref={drawerRef}
            hidden={!open}
            className="glass-surface-strong relative overflow-hidden p-2"
          >
            {/* Brand wordmark at the top of the expanded sheet. */}
            <Link
              href="/"
              aria-label={t("a11y.backHome")}
              className="brand-link flex items-center gap-2.5 mb-4"
            >
              <img
                src="/images/the-guys-logo.png"
                alt="The Guys — Marketing Agency"
                width={120}
                height={28}
                loading="eager"
                decoding="async"
                className="brand-logo"
                draggable={false}
              />
            </Link>

            <nav aria-label={t("a11y.allSections")} className="mb-4">
              <NavLinks active={active} onNavigate={() => setOpen(false)} vertical={true} />
            </nav>

            <div className="mx-2.5 h-px bg-white/10" aria-hidden="true" />

            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "dark"
                    ? "Switch to light theme"
                    : "Switch to dark theme"
                }
                aria-pressed={theme === "dark"}
                className="lang-toggle glass-control w-full rounded-xl px-2.5 py-2.5 text-left"
              >
                <span
                  className="block text-[0.625rem] font-medium leading-[1.7] tracking-[0.08em] text-accent-ink"
                >
                  {t("theme.label")}
                </span>
                <span className="mt-0.5 flex items-baseline gap-1.5 text-[0.8125rem] font-medium leading-[1.6]">
                  <span
                    className={theme === "light" ? "lang-on" : "lang-off"}
                  >
                    {t("theme.light")}
                  </span>
                  <span className="text-accent-soft/40" aria-hidden="true">
                    /
                  </span>
                  <span
                    className={theme === "dark" ? "lang-on" : "lang-off"}
                  >
                    {t("theme.dark")}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={toggleLang}
                aria-label={
                  lang === "en" ? t("a11y.langToMy") : t("a11y.langToEn")
                }
                aria-pressed={lang === "my"}
                title={lang === "en" ? t("a11y.langToMy") : t("a11y.langToEn")}
                className="lang-toggle glass-control w-full rounded-xl px-2.5 py-2.5 text-left"
              >
                <span
                  className="block text-[0.625rem] font-medium leading-[1.7] tracking-[0.08em] text-accent-ink"
                >
                  {t("a11y.language")}
                </span>
                <span className="mt-0.5 flex items-baseline gap-1.5 text-[0.8125rem] font-medium leading-[1.6]">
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
                    style={
                      lang === "my"
                        ? { fontFamily: "var(--font-my)" }
                        : undefined
                    }
                  >
                    မြန်မာ
                  </span>
                </span>
              </button>
            </div>
          </div>

          <nav
            aria-label={t("a11y.primaryNav")}
            className="mobile-dock glass-surface relative flex items-stretch justify-between gap-0.5 px-1.5 py-1.5"
          >
            {/* Brand mark doubles as the home button in the dock. */}
            <Link
              key="home-mark"
              href="/"
              onClick={() => setOpen(false)}
              aria-current={active === "/" ? "location" : undefined}
              className="glass-control flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 text-[0.625rem] font-medium tracking-tight transition-colors duration-200"
            >
              <span
                className={active === "/" ? "text-accent" : "text-accent-soft/75"}
              >
                <NavIcon>{ICONS.home}</NavIcon>
              </span>
              <span className="flex flex-col items-center gap-1">
                {t("brand")}
                <span
                  aria-hidden="true"
                  className="h-[3px] w-3.5 rounded-full transition-colors duration-200"
                  style={{
                    background:
                      active === "/" ? "var(--color-accent)" : "transparent",
                  }}
                />
              </span>
            </Link>

            {LINKS.slice(1).map((link) => {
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
                    className={
                      isActive ? "text-accent" : "text-accent-soft/75"
                    }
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
              aria-label={open ? "Close menu" : "Open menu"}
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
