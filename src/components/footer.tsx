"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useContent, useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  const { serviceItems } = useContent();
  const serviceLinks = serviceItems.slice(0, 3);
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand-lockup" aria-label={t("a11y.homeLink")}>
            <span className="brand-mark">TG</span>
            <span className="brand-wordmark">{t("brand")}</span>
          </Link>
          <p className="footer-tagline">{t("footer.tagline")}</p>
        </div>
        <div className="footer-nav">
          <div className="footer-column">
            <span className="footer-heading">{t("footer.explore")}</span>
            <Link href="/work">{t("footer.work")}</Link>
            <Link href="/insights">{t("footer.insights")}</Link>
            <Link href="/#method">{t("footer.method")}</Link>
          </div>
          <div className="footer-column">
            <span className="footer-heading">{t("footer.services")}</span>
            {serviceLinks.map((s) => (
              <Link key={s.number} href="/#services">
                {s.title}
              </Link>
            ))}
          </div>
          <div className="footer-column">
            <span className="footer-heading">{t("footer.connect")}</span>
            <Link href="mailto:hello@theguys.studio">{t("footer.email")}</Link>
            <Link href="https://instagram.com" target="_blank" rel="noopener noreferrer">{t("footer.instagram")}</Link>
            <Link href="https://linkedin.com" target="_blank" rel="noopener noreferrer">{t("footer.linkedin")}</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {t("brand")}. {t("footer.rights")}</span>
        <span>{t("footer.demo")}</span>
        <Link href="#top" className="back-to-top">
          {t("footer.backToTop")} <ArrowUpRight size={14} />
        </Link>
      </div>
    </footer>
  );
}