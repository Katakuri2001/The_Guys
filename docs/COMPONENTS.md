# Components & Pages — TheGuys

## Public Site Pages

| Route | File | Type | Description |
|---|---|---|---|
| `/` | `src/app/page.tsx` | client | Homepage (see section order below) |
| `/work` | `src/app/work/page.tsx` | client | Work index — published CMS case studies (fallback: 3 locale slugs) |
| `/work/[slug]` | `src/app/work/[slug]/page.tsx` + `case-study-view.tsx` | server shell + client view | Case study detail; draft → 404 |
| `/insights` | `src/app/insights/page.tsx` | client | Insights index — published CMS posts (fallback: 4 locale slugs) |
| `/insights/[slug]` | `src/app/insights/[slug]/page.tsx` + `post-view.tsx` | server shell + client view | Article detail; draft → 404 |
| `/404` | `src/app/not-found.tsx` | client | Not found |

### Homepage Sections (in order)

1. **Hero** — oversized headline, LogoIntro reveal, method index stack on the right
2. **Manifesto** — masked line reveals, italic serif lede
3. **Method** — 5 numbered rows (`01–05`), title / statement / description
4. **Services** — 8 editorial list rows — **CMS** (`useActiveServices()`), locale fallback
5. **Packages** — 6 MMK commercial packages — **CMS** (`usePublishedPackages()`), locale fallback
6. **Work** — featured case cards — **CMS** (`usePublishedCases(true)`), locale fallback
7. **About** — "Who are the Guys?" + role list
8. **Engine** — OPERATING SYSTEM: end-to-end execution copy (carries the **ad-spend note** —
   the client pays media budget directly to the platforms), 5-node radial diagram, 3 stats
9. **Insights** — 4 featured article rows — **CMS** (`usePublishedPosts(true)`), locale fallback
10. **Contact** — statement headline + lead form (service dropdown is CMS-driven)

## Shared Components

| Component | File | Purpose |
|---|---|---|
| `SiteSidebar` | `src/components/site-sidebar.tsx` | Fixed left rail — nav, language toggle, rail collapse (`theguys-rail-state`), **scroll-spy** (route-aware IntersectionObserver with CMS mount retry), mobile overlay |
| `Footer` | `src/components/footer.tsx` | Footer nav (Explore / Services / Connect), logo, legal, back-to-top; hides on `/admin`; service links CMS-driven |
| `LeadForm` | `src/components/lead-form.tsx` | Contact form — posts to `/api/leads`, honeypot, Zod-validated server-side; service options CMS-driven (value = service slug) |
| `Reveal` | `src/components/reveal.tsx` | IntersectionObserver-based scroll reveal with configurable delay |
| `SkipLink` | `src/components/skip-link.tsx` | Accessibility skip-to-content link |
| `LogoIntro` | `src/components/logo-intro.tsx` | Hero logo entrance animation |
| `AdminSidebar` | `src/components/admin-sidebar.tsx` | Admin rail — nav + icons, collapse (`theguys-admin-sidebar`), logo mark when collapsed |
| `CaseStudyView` | `src/app/work/[slug]/case-study-view.tsx` | Client view for case study detail (CMS + locale overlay) |
| `PostView` | `src/app/insights/[slug]/post-view.tsx` | Client view for article detail (CMS + locale overlay) |

> There is no `SiteHeader` — the fixed header was replaced by `SiteSidebar`.

## Client CMS Layer

**`src/lib/use-cms.ts`** — the bridge between the admin CMS and the public site.

| Hook | Fetches | Notes |
|---|---|---|
| `usePublishedCases(featuredOnly?)` | `GET /api/case-studies[?featured=true]` | → `CaseViewModel[]` |
| `usePublishedPosts(featuredOnly?)` | `GET /api/posts[?featured=true]` | → `PostViewModel[]` |
| `usePublishedPackages()` | `GET /api/packages` | active packages |
| `useActiveServices()` | `GET /api/services` | → `ServiceViewModel[]` |
| `usePublishedCase(slug)` | `GET /api/case-studies/[slug]` | detail; `null` on 404 |
| `usePublishedPost(slug)` | `GET /api/posts/[slug]` | detail; `null` on 404 |

Mappers (`caseToViewModel`, `postToViewModel`, `serviceToViewModel`) apply the
**locale overlay**: when the active language is not English and the CMS item's
slug matches a locale-dictionary key, the localized title/description are used.
English CMS copy remains authoritative for `en`.

**Every hook degrades gracefully**: if the API is unreachable or returns empty,
the consumer falls back to the locale dictionary, so no section ever renders blank.

## Admin Pages (English-only, session-gated)

| Route | File | Purpose |
|---|---|---|
| `/admin/login` | `src/app/admin/login/page.tsx` | Login form (logo) |
| `/admin` | `src/app/admin/page.tsx` | Dashboard — 9 stat cards + **Homepage curation panel** (featured toggles for Work and Insights) + recent activity |
| `/admin/content` | `src/app/admin/content/page.tsx` | Posts CRUD (incl. featured switch) |
| `/admin/case-studies` | `src/app/admin/case-studies/page.tsx` | Case studies CRUD (incl. featured switch) |
| `/admin/packages` | `src/app/admin/packages/page.tsx` | Packages CRUD (new) |
| `/admin/services` | `src/app/admin/services/page.tsx` | Services CRUD (new) — `isActive` toggle hides a service publicly |
| `/admin/media` | `src/app/admin/media/page.tsx` | Media library (R2 upload/manage) |
| `/admin/leads` | `src/app/admin/leads/page.tsx` | Lead inbox |

## Layout & Shell

**`src/app/layout.tsx`** (server):
- Loads fonts via `next/font/google`: **Bodoni Moda** (`--font-display`),
  **Jost** (`--font-ui`), **Noto Sans Myanmar** (`--font-fallback-my`)
- Sets `<html lang="en">`, font CSS variables, `scroll-smooth`
- Wraps children in `<LanguageProvider>`
- Renders `<SkipLink />`, `<SiteSidebar />`, `<main id="main-content">`, `<Footer />`

Favicon / apple-icon / OG image come from Next file conventions
(`src/app/icon.png`, `src/app/apple-icon.png`) and `src/lib/seo.ts`.

## CSS Architecture

All component styles live in `src/app/globals.css`. No CSS Modules and no
styled-jsx; Tailwind v4 is imported (`@import "tailwindcss"` + `@theme`) but the
design system is hand-authored CSS with custom properties.

### Key CSS patterns

```css
/* Token-based theming (light editorial) */
.hero-title {
  font-size: clamp(3.25rem, 9.5vw, 9.5rem);
  color: var(--color-ink);
}

/* Reveal system */
.reveal { opacity: 0; transform: translateY(40px); transition: ...; }
.reveal.is-visible { opacity: 1; transform: translateY(0); }

/* Masked line reveal */
.reveal-text { overflow: hidden; }
.reveal-text > span { display: block; transform: translateY(110%); transition: ...; }

/* Myanmar adjustments */
html[data-lang="my"] h1 { letter-spacing: 0; text-transform: none; }

/* Reduced motion — transform removed, opacity gate kept */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001s !important;
    transition-duration: 0.001s !important;
  }
  .reveal { transform: none; }
  .reveal-text > span { transform: none; }
}
```
