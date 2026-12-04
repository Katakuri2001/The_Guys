"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { useI18n } from "@/lib/i18n";
import { usePublishedCases, type CaseViewModel } from "@/lib/use-cms";
import en from "@/locales/en.json";

/* Fallback shown only when the CMS is unreachable or empty — keeps the page
   populated from the locale dictionary so it never renders blank. */
const FALLBACK_SLUGS = ["social-page-visuals", "performance", "premium-kvs"] as const;
const casesDict = en.cases as typeof en.cases;

function fallbackCases(lang: "en" | "my"): CaseViewModel[] {
  return FALLBACK_SLUGS.map((slug) => {
    const item = casesDict[slug as keyof typeof casesDict];
    const localized = lang !== "en" ? (en.cases as typeof en.cases)[slug as keyof typeof casesDict] : item;
    return {
      slug,
      client: item.client,
      title: localized?.title ?? item.title,
      category: localized?.category ?? item.category,
      metric: item.metric,
      label: item.label,
      description: localized?.description ?? item.description,
      intro: localized?.intro ?? item.intro,
      challenge: item.challenge,
      strategy: item.strategy,
      execution: item.execution,
      results: "",
      testimonial: "",
      featured: false,
      metrics: [],
      hasMetrics: false,
    } satisfies CaseViewModel;
  });
}

export default function WorkPage() {
  const { t, r, lang } = useI18n();
  const { cases: cmsCases, loaded } = usePublishedCases();

  /* Prefer published CMS projects; fall back to the locale dictionary until the
     CMS responds (or if it is empty) so the section is never blank. */
  const items = loaded && cmsCases.length > 0 ? cmsCases : fallbackCases(lang);

  return (
    <div className="inner-page">
      <div className="inner-page-header">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> {t("pages.work.eyebrow")}</div>
          <h1>{t("pages.work.title.1")}<br /><em>{t("pages.work.title.2")}</em></h1>
        </div>
        <p>{t("pages.work.intro")}</p>
      </div>
      {/* Each row is a scroll-spy target (id = section-<slug>) so the sidebar
          can track the project currently in view. */}
      <div className="inner-case-list">
        {items.map((item, index) => {
          const number = String(index + 1).padStart(2, "0");
          return (
            <Reveal key={item.slug} className="inner-case-row" id={`section-${item.slug}`}>
              <span className="inner-case-number">{number}</span>
              <div className="inner-case-copy">
                <small>{r(item.category)}</small>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                {item.hasMetrics && (
                  <div className="inner-case-metric">
                    <strong>{item.metric}</strong>
                    <span>{item.label}</span>
                  </div>
                )}
              </div>
              <Link href={`/work/${item.slug}`} className="round-link" aria-label={t("a11y.readCase", { client: item.client })}>
                <ArrowUpRight size={20} />
              </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
