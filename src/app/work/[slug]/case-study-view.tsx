"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { useI18n } from "@/lib/i18n";
import { usePublishedCase } from "@/lib/use-cms";

type CaseDictEntry = {
  client: string; title: string; category: string; metric: string; label: string;
  description: string; intro: string; challenge: string; strategy: string; execution: string;
  metrics: Array<{ label: string; value: string }>;
};

export function CaseStudyView({ slug }: { slug: string }) {
  const { t, r, d } = useI18n();
  const { study, loaded } = usePublishedCase(slug);

  /* Fall back to the locale dictionary for the designed showcase entries (and
     while the CMS request is in flight). Unknown slugs render "not found". */
  const dictItem = (d.cases as Record<string, CaseDictEntry>)[slug];
  const fallback = dictItem
    ? {
        slug,
        client: dictItem.client,
        title: dictItem.title,
        category: dictItem.category,
        metric: dictItem.metric,
        label: dictItem.label,
        description: dictItem.description,
        intro: dictItem.intro,
        challenge: dictItem.challenge,
        strategy: dictItem.strategy,
        execution: dictItem.execution,
        results: "",
        testimonial: "",
        featured: false,
        metrics: dictItem.metrics,
        hasMetrics: dictItem.metrics.length > 0,
      }
    : null;

  const item = loaded && study ? study : fallback;

  if (!item) {
    return (
      <div className="case-page">
        <Link className="back-link" href="/work"><ArrowLeft size={16} /> {t("pages.caseStudy.back")}</Link>
        <h1>{t("pages.caseStudy.notFound")}</h1>
      </div>
    );
  }

  return (
    <div className="case-page">
      <Link className="back-link" href="/work"><ArrowLeft size={16} /> {t("pages.caseStudy.back")}</Link>
      <Reveal>
        <div className="case-page-hero">
          <div className="eyebrow"><span className="eyebrow-dot" /> {r(item.category)} / {t("pages.caseStudy.eyebrow")}</div>
          <h1>{item.title}</h1>
          <p>{item.intro}</p>
        </div>
        <div className="case-page-content">
          <div className="case-page-sticky">
            <span>{t("pages.caseStudy.story")}</span>
            <strong>{t("pages.caseStudy.storyRange")}</strong>
          </div>
          <div className="case-page-body">
            <section>
              <small>{t("pages.caseStudy.challenge")}</small>
              <h2>{item.challenge}</h2>
            </section>
            <section>
              <small>{t("pages.caseStudy.strategy")}</small>
              <h2>{item.strategy}</h2>
            </section>
            <section>
              <small>{t("pages.caseStudy.execution")}</small>
              <h2>{item.execution}</h2>
            </section>
            {item.hasMetrics && (
              <div className="case-page-metrics">
                {item.metrics.map((metric) => (
                  <div key={metric.label}>
                    <strong>{metric.value}</strong>
                    <span>{metric.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </div>
  );
}
