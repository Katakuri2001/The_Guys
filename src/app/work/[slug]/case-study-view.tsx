"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { useI18n } from "@/lib/i18n";

export function CaseStudyView({ slug }: { slug: string }) {
  const { t, r, d } = useI18n();
  const item = d.cases[slug as keyof typeof d.cases];

  if (!item) {
    return (
      <main className="case-page">
        <Link className="back-link" href="/work"><ArrowLeft size={16} /> {t("pages.caseStudy.back")}</Link>
        <h1>{t("pages.caseStudy.notFound")}</h1>
      </main>
    );
  }

  return (
    <main className="case-page">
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
            <div className="case-page-metrics">
              {item.metrics.map((metric) => (
                <div key={metric.label}>
                  <strong>{metric.value}</strong>
                  <span>{metric.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </main>
  );
}