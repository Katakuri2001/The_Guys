"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { useContent, useI18n } from "@/lib/i18n";
import { useActiveServices } from "@/lib/use-cms";

export function Footer() {
  const { t } = useI18n();
  const { serviceItems } = useContent();
  const { services: cmsServices, loaded } = useActiveServices();
  /* Mirror the homepage services list: CMS first, locale dictionary as the
     never-blank fallback. Both share {id, number, title, tag, description}. */
  const items = loaded && cmsServices.length > 0 ? cmsServices : serviceItems;
  const serviceLinks = items.slice(0, 3);
  const pathname = usePathname();

  /* The admin CMS has its own chrome; the marketing footer must not render
     underneath it. */
  if (pathname?.startsWith("/admin")) return null;
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand-lockup" aria-label={t("a11y.homeLink")}>
            <img
              src="/images/the-guys-logo.png"
              alt="The Guys — Marketing Agency"
              width={120}
              height={28}
              loading="lazy"
              decoding="async"
              className="brand-logo"
              draggable={false}
            />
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