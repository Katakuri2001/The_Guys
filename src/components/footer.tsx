"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand-lockup" aria-label="The Guys home">
            <span className="brand-mark">TG</span>
            <span className="brand-wordmark">The Guys</span>
          </Link>
          <p className="footer-tagline">{t("footer.tagline")}</p>
        </div>
        <div className="footer-nav">
          <div className="footer-column">
            <span className="footer-heading">{t("footer.explore")}</span>
            <Link href="/work">Work</Link>
            <Link href="/insights">Insights</Link>
            <Link href="/#method">Method</Link>
          </div>
          <div className="footer-column">
            <span className="footer-heading">{t("footer.services")}</span>
            <Link href="/#services">Content Marketing</Link>
            <Link href="/#services">Paid Media</Link>
            <Link href="/#services">Growth Intelligence</Link>
          </div>
          <div className="footer-column">
            <span className="footer-heading">{t("footer.connect")}</span>
            <Link href="mailto:hello@theguys.studio">Email</Link>
            <Link href="https://instagram.com" target="_blank" rel="noopener noreferrer">Instagram</Link>
            <Link href="https://linkedin.com" target="_blank" rel="noopener noreferrer">LinkedIn</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} The Guys. {t("footer.rights")}</span>
        <span>{t("footer.demo")}</span>
        <Link href="#top" className="back-to-top">
          {t("footer.top")} <ArrowUpRight size={14} />
        </Link>
      </div>
    </footer>
  );
}