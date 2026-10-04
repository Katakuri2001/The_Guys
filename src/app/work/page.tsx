"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { useContent, useI18n } from "@/lib/i18n";

const CASE_SLUGS = ["halo-hospitality", "arc-finance", "nova-living"] as const;

export default function WorkPage() {
  const { t, r } = useI18n();
  const { cases } = useContent();

  return (
    <main className="inner-page">
      <div className="inner-page-header">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> {t("pages.work.eyebrow")}</div>
          <h1>{t("pages.work.title.1")}<br /><em>{t("pages.work.title.2")}</em></h1>
        </div>
        <p>{t("pages.work.intro")}</p>
      </div>
      <div className="inner-case-list">
        {CASE_SLUGS.map((slug, index) => {
          const item = cases[slug];
          return (
            <Reveal key={slug} className="inner-case-row">
              <span className="inner-case-number">0{index + 1}</span>
              <div className="inner-case-copy">
                <small>{r(item.category)}</small>
                <h2>{item.title}</h2>
                <p>{item.description}</p>
                <div className="inner-case-metric">
                  <strong>{item.metric}</strong>
                  <span>{item.label}</span>
                </div>
              </div>
              <Link href={`/work/${slug}`} className="round-link" aria-label={t("a11y.readCase", { client: item.client })}>
                <ArrowUpRight size={20} />
              </Link>
            </Reveal>
          );
        })}
      </div>
    </main>
  );
}