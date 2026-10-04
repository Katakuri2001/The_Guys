"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { formatDate, useContent, useI18n } from "@/lib/i18n";

const POST_SLUGS = ["attention-economy", "brand-narrative", "full-funnel", "measurement"] as const;

export default function InsightsPage() {
  const { t, r } = useI18n();
  const { posts, lang } = useContent();

  return (
    <main className="inner-page insights-page">
      <div className="inner-page-header">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> {t("pages.insights.eyebrow")}</div>
          <h1>{t("pages.insights.title.1")}<br /><em>{t("pages.insights.title.2")}</em></h1>
        </div>
        <p>{t("pages.insights.intro")}</p>
      </div>
      <div className="insights-page-list">
        {POST_SLUGS.map((slug, index) => {
          const post = posts[slug];
          return (
            <Reveal key={slug} delay={index * 0.05} className="insights-page-row">
              <span>{formatDate(post.date, lang)}</span>
              <div>
                <small>{r(post.category)}</small>
                <h2>{post.title}</h2>
                <p>{post.excerpt}</p>
              </div>
              <Link href={`/insights/${slug}`} className="round-link" aria-label={t("a11y.readArticle", { title: post.title })}>
                <ArrowUpRight size={20} />
              </Link>
            </Reveal>
          );
        })}
      </div>
    </main>
  );
}