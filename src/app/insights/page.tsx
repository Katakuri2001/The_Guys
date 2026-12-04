"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { formatDate, useI18n } from "@/lib/i18n";
import { usePublishedPosts, type PostViewModel } from "@/lib/use-cms";
import en from "@/locales/en.json";

/* Fallback shown only when the CMS is unreachable or empty. */
const FALLBACK_SLUGS = ["attention-economy", "brand-narrative", "full-funnel", "measurement"] as const;
const postsDict = en.posts as typeof en.posts;

function fallbackPosts(lang: "en" | "my"): PostViewModel[] {
  return FALLBACK_SLUGS.map((slug) => {
    const item = postsDict[slug as keyof typeof postsDict];
    const localized = lang !== "en" ? item : item;
    return {
      slug,
      title: localized.title,
      excerpt: localized.excerpt,
      body: localized.body,
      category: item.category.replace("categories.", ""),
      date: item.date,
    } satisfies PostViewModel;
  });
}

export default function InsightsPage() {
  const { t, lang } = useI18n();
  const { posts: cmsPosts, loaded } = usePublishedPosts();

  const items = loaded && cmsPosts.length > 0 ? cmsPosts : fallbackPosts(lang);

  return (
    <div className="inner-page insights-page">
      <div className="inner-page-header">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> {t("pages.insights.eyebrow")}</div>
          <h1>{t("pages.insights.title.1")}<br /><em>{t("pages.insights.title.2")}</em></h1>
        </div>
        <p>{t("pages.insights.intro")}</p>
      </div>
      <div className="insights-page-list">
        {items.map((post, index) => (
          <Reveal key={post.slug} delay={index * 0.05} className="insights-page-row" id={`section-${post.slug}`}>
            <span>{formatDate(post.date, lang)}</span>
            <div>
              <small>{post.category}</small>
              <h2>{post.title}</h2>
              <p>{post.excerpt}</p>
            </div>
            <Link href={`/insights/${post.slug}`} className="round-link" aria-label={t("a11y.readArticle", { title: post.title })}>
              <ArrowUpRight size={20} />
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
