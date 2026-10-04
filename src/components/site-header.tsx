"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useI18n();

  const navItems = [
    { href: "/#method", label: t("nav.method") },
    { href: "/work", label: t("nav.work") },
    { href: "/insights", label: t("nav.insights") },
    { href: "/#contact", label: t("nav.contact") },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`site-header ${scrolled ? "scrolled" : ""} ${mobileOpen ? "mobile-open" : ""}`}
      role="banner"
    >
      <div className="header-inner">
        <Link href="/" className="brand-lockup" aria-label={t("a11y.homeLink")}>
          <span className="brand-mark">TG</span>
          <span className="brand-wordmark">{t("brand")}</span>
        </Link>

        <nav className="desktop-nav" aria-label={t("a11y.primaryNav")}>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="lang-toggle"
            aria-label={lang === "en" ? t("a11y.langToMy") : t("a11y.langToEn")}
            onClick={() => setLang(lang === "en" ? "my" : "en")}
          >
            {t("nav.langToggle")}
          </button>
          <Link className="header-cta" href="/#contact">
            {t("nav.cta")}
          </Link>
          <button
            className="mobile-menu-button"
            type="button"
            aria-label={mobileOpen ? t("a11y.closeMenu") : t("a11y.openMenu")}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-nav-overlay" onClick={() => setMobileOpen(false)} />
      )}

    </header>
  );
}