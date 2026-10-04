"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { formatDate, useI18n } from "@/lib/i18n";

export function PostView({ slug }: { slug: string }) {
  const { t, r, d, lang } = useI18n();
  const post = d.posts[slug as keyof typeof d.posts];

  if (!post) {
    return (
      <main className="article-page">
        <Link className="back-link" href="/insights"><ArrowLeft size={16} /> {t("pages.insights.eyebrow")}</Link>
        <h1>{t("pages.insights.notFound")}</h1>
      </main>
    );
  }

  return (
    <main className="article-page">
      <Link className="back-link" href="/insights"><ArrowLeft size={16} /> {t("pages.insights.eyebrow")}</Link>
      <Reveal>
        <article>
          <div className="article-header">
            <div className="eyebrow"><span className="eyebrow-dot" /> {r(post.category)} / {formatDate(post.date, lang)}</div>
            <h1>{post.title}</h1>
            <p className="article-deck">{post.excerpt}</p>
          </div>
          <div className="article-body">
            {post.body.split("\n\n").map((paragraph) => (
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
    </main>
  );
}