"use client";

import { useEffect, useState } from "react";
import type { CaseStudy, Package, Post, Service } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import en from "@/locales/en.json";
import my from "@/locales/my.json";

/* Public CMS content layer.
 *
 * The admin console is the source of truth for published case studies, posts,
 * and services. These hooks fetch the published set from the existing public
 * APIs so the marketing site always reflects what an administrator saved —
 * publishing, unpublishing, featuring, or reordering flows through without a
 * rebuild.
 *
 * The locale dictionaries remain the bilingual presentation layer: when a CMS
 * item's slug also exists in the dictionary and the active language is not
 * English, the localized title/description overlay the English CMS text. This
 * preserves the EN/MY experience while letting admin edits (status, feature
 * flag, ordering, English copy) drive what is shown. New admin-created items
 * simply render in English.
 *
 * Every hook degrades gracefully: if the API is unreachable or returns nothing
 * (e.g. an empty database in a fresh environment), the caller falls back to the
 * locale dictionary so the site never renders an empty section.
 */

type CaseDict = typeof en.cases;
type PostDict = typeof en.posts;

/** Map a CMS CaseStudy row to the shape the public case cards/detail render. */
export function caseToViewModel(cs: CaseStudy, lang: "en" | "my") {
  const localized = lang !== "en" ? (en.cases as CaseDict)[cs.slug as keyof CaseDict] : undefined;
  const firstMetric = cs.metrics[0];
  return {
    slug: cs.slug,
    client: cs.client,
    title: localized?.title ?? cs.title,
    category: localized?.category ?? cs.serviceCategory,
    /* Cards show a metric only when the record actually carries one — demo/
       concept entries ship without fabricated results. */
    metric: localized?.metric ?? firstMetric?.value ?? "",
    label: localized?.label ?? firstMetric?.label ?? "",
    description: localized?.description ?? cs.strategy,
    intro: localized?.intro ?? cs.challenge,
    challenge: cs.challenge,
    strategy: cs.strategy,
    execution: cs.execution,
    results: cs.results,
    testimonial: cs.testimonial,
    featured: cs.featured,
    metrics: cs.metrics.map((m) => ({ label: m.label, value: m.value })),
    hasMetrics: cs.metrics.length > 0,
  };
}

export type CaseViewModel = ReturnType<typeof caseToViewModel>;

/** Map a CMS Post row to the shape the public insight cards/detail render. */
export function postToViewModel(post: Post, lang: "en" | "my") {
  const localized = lang !== "en" ? (en.posts as PostDict)[post.slug as keyof PostDict] : undefined;
  /* CMS rows carry a resolved category name; the locale ref (e.g.
     "categories.strategy") is resolved against the active dictionary so both
     sources yield a plain display label. */
  const dict = lang === "my" ? my : en;
  const categories = (dict as unknown as { categories: Record<string, string> }).categories;
  const ref = localized?.category ?? post.category?.name;
  const category = ref?.startsWith("categories.")
    ? (categories[ref.slice("categories.".length)] ?? ref.slice("categories.".length))
    : (ref ?? "Insight");
  return {
    slug: post.slug,
    title: localized?.title ?? post.title,
    excerpt: localized?.excerpt ?? post.excerpt,
    body: post.body,
    category,
    date: (post.publishedAt ?? post.createdAt).slice(0, 10),
  };
}

export type PostViewModel = ReturnType<typeof postToViewModel>;

type ServiceDictItem = { id: string; number: string; title: string; tag: string; description: string };

/** Short eyebrow tag for a service name (e.g. "Content Marketing & Creative
   Production" → "CONTENT"). Used when an admin-created service has no locale
   entry to borrow a tag from. */
function deriveServiceTag(name: string): string {
  return name.trim().split(/\s+/)[0]?.replace(/[^\p{L}\p{N}&/]/gu, "").toUpperCase() || "SERVICE";
}

/** Map a CMS Service row to the shape the homepage service cards render. The
   number is derived from display position so deactivating or reordering rows
   never leaves a gap in the sequence. */
export function serviceToViewModel(svc: Service, lang: "en" | "my", index: number) {
  const dict = lang === "my" ? my : en;
  const items = (dict as unknown as { services: { items: ServiceDictItem[] } }).services.items;
  /* Locale ids match the CMS slug, so bilingual copy overlays by identity. */
  const localized = items.find((item) => item.id === svc.slug);
  return {
    id: svc.slug,
    number: String(index + 1).padStart(2, "0"),
    title: localized?.title ?? svc.name,
    tag: localized?.tag ?? deriveServiceTag(svc.name),
    description: localized?.description ?? (svc.description || svc.tagline),
  };
}

export type ServiceViewModel = ReturnType<typeof serviceToViewModel>;

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { ok: boolean; data: T };
    return json.ok ? json.data : null;
  } catch {
    return null;
  }
}

/** Published case studies. `featuredOnly` narrows to admin-featured rows. */
export function usePublishedCases(featuredOnly = false) {
  const { lang } = useI18n();
  const [cases, setCases] = useState<CaseStudy[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query = featuredOnly ? "?featured=true" : "";
    fetchJson<CaseStudy[]>(`/api/case-studies${query}`).then((data) => {
      if (!cancelled) setCases(data ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [featuredOnly]);

  const vms = (cases ?? []).map((cs) => caseToViewModel(cs, lang));
  return { cases: vms, loaded: cases !== null };
}

/** Published posts (insights). `featuredOnly` narrows to admin-featured rows. */
export function usePublishedPosts(featuredOnly = false) {
  const { lang } = useI18n();
  const [posts, setPosts] = useState<Post[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query = featuredOnly ? "?featured=true&limit=50" : "?limit=50";
    fetchJson<Post[]>(`/api/posts${query}`).then((data) => {
      if (!cancelled) setPosts(data ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [featuredOnly]);

  const vms = (posts ?? []).map((p) => postToViewModel(p, lang));
  return { posts: vms, loaded: posts !== null };
}

/** Active services from the CMS, mapped for display with locale overlay. */
export function useActiveServices() {
  const { lang } = useI18n();
  const [services, setServices] = useState<Service[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchJson<{ services: Service[] }>("/api/services").then((data) => {
      if (!cancelled) setServices(data?.services ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const vms = (services ?? []).map((svc, index) => serviceToViewModel(svc, lang, index));
  return { services: vms, loaded: services !== null };
}

/** A single published case study by slug, or null if not found/unpublished. */
export function usePublishedCase(slug: string) {
  const { lang } = useI18n();
  const [cs, setCs] = useState<CaseStudy | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    /* The public [slug] endpoint already rejects non-published rows with a 404. */
    fetchJson<CaseStudy>(`/api/case-studies/${slug}`).then((data) => {
      if (!cancelled) setCs(data ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const vm = cs ? caseToViewModel(cs, lang) : null;
  return { study: vm, loaded: cs !== undefined };
}

/** A single published post by slug, or null if not found/unpublished. */
export function usePublishedPost(slug: string) {
  const { lang } = useI18n();
  const [post, setPost] = useState<Post | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    fetchJson<Post>(`/api/posts/${slug}`).then((data) => {
      if (!cancelled) setPost(data ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const vm = post ? postToViewModel(post, lang) : null;
  return { post: vm, loaded: post !== undefined };
}

/** Active commercial packages, ordered for display. */
export function usePublishedPackages() {
  const [packages, setPackages] = useState<Package[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchJson<Package[]>("/api/packages").then((data) => {
      if (!cancelled) setPackages(data ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { packages: packages ?? [], loaded: packages !== null };
}
