"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { formatDate, useI18n } from "@/lib/i18n";
import { usePublishedPost } from "@/lib/use-cms";

export function PostView({ slug }: { slug: string }) {
  const { t, d, lang } = useI18n();
  const { post, loaded } = usePublishedPost(slug);

  /* Fall back to the locale dictionary for the designed showcase articles (and
     while the CMS request is in flight). Unknown slugs render "not found". */
  const dictPost = (d.posts as Record<string, { category: string; date: string; title: string; excerpt: string; body: string }>)[slug];
  const fallback = dictPost
    ? {
        slug,
        title: dictPost.title,
        excerpt: dictPost.excerpt,
        body: dictPost.body,
        category: d.categories[dictPost.category.replace("categories.", "") as keyof typeof d.categories] ?? dictPost.category,
        date: dictPost.date,
      }
    : null;

  const item = loaded && post ? post : fallback;

  if (!item) {
    return (
      <div className="article-page">
        <Link className="back-link" href="/insights"><ArrowLeft size={16} /> {t("pages.insights.eyebrow")}</Link>
        <h1>{t("pages.insights.notFound")}</h1>
      </div>
    );
  }

  return (
    <div className="article-page">
      <Link className="back-link" href="/insights"><ArrowLeft size={16} /> {t("pages.insights.eyebrow")}</Link>
      <Reveal>
        <article>
          <div className="article-header">
            <div className="eyebrow"><span className="eyebrow-dot" /> {item.category} / {formatDate(item.date, lang)}</div>
            <h1>{item.title}</h1>
            <p className="article-deck">{item.excerpt}</p>
          </div>
          <div className="article-body">
            {item.body.split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="article-cta">
            <div>
              <small>{t("pages.insights.ctaSmall")}</small>
              <h2>{t("pages.insights.ctaTitle")}</h2>
            </div>
            <Link className="button button-primary" href="/#contact">
              {t("pages.insights.ctaButton")} <ArrowUpRight size={16} />
            </Link>
          </div>
        </article>
      </Reveal>
    </div>
  );
}
