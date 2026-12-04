"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import en from "@/locales/en.json";
import my from "@/locales/my.json";

export type Lang = "en" | "my";

const STORAGE_KEY = "theguys-lang";

type Dict = typeof en;
type DictMy = typeof my;

export type Translation = typeof en;

/** Union of every dotted string path in the dictionary (arrays excluded). */
type StringPaths<T> = T extends string
  ? never
  : T extends readonly unknown[]
    ? never
    : {
        [K in keyof T & string]: T[K] extends string ? K : `${K}.${StringPaths<T[K]>}`;
      }[keyof T & string];

export type DictKey = StringPaths<Dict>;

type Vars = Record<string, string | number>;

function lookup(source: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, segment) => {
    if (acc && typeof acc === "object" && segment in (acc as object)) {
      return (acc as Record<string, unknown>)[segment];
    }
    return undefined;
  }, source);
}

export function interpolate(template: string, vars?: Vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function formatDate(iso: string, lang: Lang) {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === "my" ? "my-MM" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: DictKey, vars?: Vars) => string;
  /** Resolve a dotted reference stored in content data (e.g. "categories.strategy"). */
  r: (ref: string) => string;
  d: Dict | DictMy;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => (lookup(en, key) as string) ?? key,
  r: (ref) => ref,
  d: en,
});

const dictionaries: Record<Lang, Dict | DictMy> = { en, my };

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "my" || stored === "en") {
      const id = requestAnimationFrame(() => setLangState(stored));
      return () => cancelAnimationFrame(id);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;
  }, [lang]);

  /* Persist as well as set — exposing the raw state setter meant the choice
     was never written to storage, so a reload always fell back to English. */
  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode / storage disabled — the language still switches */
    }
  }, []);

  const value = useMemo<I18nContextValue>(() => {
    const d = dictionaries[lang];

    function t(key: DictKey, vars?: Vars) {
      const translated = lookup(d, key);
      if (typeof translated === "string") return interpolate(translated, vars);
      // Fall back to English when a key is missing from a translation.
      const fallback = lookup(en, key);
      if (typeof fallback === "string") return interpolate(fallback, vars);
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[i18n] Missing translation key: "${key}" (${lang})`);
      }
      return key;
    }

    /** Content data stores category labels as references so they stay translatable. */
    function r(ref: string) {
      let current = lookup(d, ref);
      if (typeof current !== "string") current = lookup(en, ref);
      return typeof current === "string" ? current : ref;
    }

    return { lang, setLang, t, r, d };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

/** Convenience helper for content arrays (services, cases, posts, method steps). */
export function useContent() {
  const { d, lang } = useI18n();
  return {
    lang,
    methodSteps: d.method.steps,
    serviceItems: d.services.items,
    engineNodes: d.engine.nodes,
    engineStats: d.engine.stats,
    roles: d.about.roles,
    heroIndex: d.hero.index,
    posts: d.posts,
    cases: d.cases,
  };
}