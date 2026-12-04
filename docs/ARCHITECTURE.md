# Project Architecture — TheGuys

Marketing website for TheGuys, a creative marketing agency. Next.js 16 deployed to Cloudflare Workers via OpenNext, with a serverless D1 database, R2 object storage, and a bilingual (English / Myanmar) public site backed by an admin CMS.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, React Server Components by default) |
| Runtime | Node >= 22, `nodejs_compat` on Workers |
| Build | `next build --webpack` (not Turbopack) |
| Deploy target | Cloudflare Workers via `@opennextjs/cloudflare` |
| Database | Cloudflare D1 (SQLite), `wrangler d1 migrations` |
| Object storage | Cloudflare R2 (media) |
| Auth | Cookie sessions, `bcryptjs` password hashing, token hash storage |
| Validation | Zod schemas in `src/lib/validation.ts` |
| Styling | Tailwind CSS v4 + hand-authored `src/app/globals.css` design system |
| Fonts | `next/font/google` — Bodoni Moda (display), Jost (UI), Noto Sans Myanmar; plus local Pyidaungsu TTF |
| i18n | JSON dictionaries in `src/locales/` + custom React context |
| Public content | D1-backed CMS read client-side via `src/lib/use-cms.ts`, locale JSON as bilingual layer + fallback |

## High-Level Shape

```
Browser
  │
  ▼
Cloudflare Worker (OpenNext)
  │
  ├─ SSR/SSG React pages  ───────────► public shell (locale JSON embedded)
  │        │
  │        └─ on mount, use-cms.ts ───► fetch published rows from /api/*
  │                                     (locale overlay + never-blank fallback)
  │
  ├─ /api/* route handlers  ─────────► JSON APIs (public + admin)
  │       │
  │       ├─ src/lib/db.ts  ─────────► D1 (SQL)
  │       ├─ src/lib/auth.ts ────────► sessions (D1)
  │       ├─ src/lib/queries.ts ─────► typed query layer + row mappers
  │       ├─ src/lib/validation.ts ─► Zod schemas
  │       └─ src/lib/rate-limit.ts ──► IP hash throttling
  │
  └─ /admin/* ──────────────────────► authenticated CMS UI (English only)
```

## Directory Layout

```
src/
  app/
    layout.tsx              Root layout: fonts, <html lang>, LanguageProvider, sidebar/footer
    page.tsx                Homepage ("use client" — CMS + locale fallback)
    globals.css             Design tokens + all component styles
    icon.png / apple-icon.png  Favicon (Next file conventions)
    not-found.tsx           404 (client)
    work/
      page.tsx             Work index (client, CMS)
      [slug]/
        page.tsx            Server shell — validate slug, delegate to client view
        case-study-view.tsx Client view (CMS + locale overlay)
    insights/
      page.tsx             Insights index (client, CMS)
      [slug]/
        page.tsx            Server shell
        post-view.tsx       Client view (CMS + locale overlay)
    admin/
      layout.tsx            Admin shell (session gate)
      login/page.tsx        Login (logo)
      page.tsx              Dashboard — 9 stat cards + Homepage curation panel
      content/page.tsx      Posts editor (featured switch)
      case-studies/page.tsx Case study editor (featured switch)
      packages/page.tsx     Packages CRUD (new)
      services/page.tsx     Services CRUD (new)
      media/page.tsx        Media library
      leads/page.tsx        Lead inbox
    api/
      route.ts              Health check (admin-only)
      posts/                Public post listing + [slug]  (published only)
      case-studies/         Public case study listing + [slug]  (published only)
      packages/             Public package listing (active only)
      services/             Public service listing (active only) + 3 latest posts
      media/[...key]/      R2 media streaming
      leads/                Lead capture (POST, rate-limited, honeypot)
      admin/
        auth/               login / logout / me
        overview/           Dashboard stats + curation counts
        posts/              CRUD + [id]
        case-studies/       CRUD + [id]
        packages/           CRUD + [id]  (new)
        services/           CRUD + [id]  (new)
        categories/         CRUD
        media/              CRUD + [id]
        content/            Content actions
        leads/              Lead management
  components/
    site-sidebar.tsx        Fixed left rail — nav, lang toggle, collapse, scroll-spy, mobile menu
    admin-sidebar.tsx       Admin rail — nav + icons, collapse, logo mark
    footer.tsx              Footer nav + legal (CMS service links)
    lead-form.tsx           Contact form (CMS service options, posts to /api/leads)
    reveal.tsx              IntersectionObserver-based scroll reveal
    logo-intro.tsx          Hero logo entrance
    guys-logo.tsx           Logo mark SVG helper
    skip-link.tsx           Accessibility skip link
    campaign-image.tsx      Campaign visual helper
  lib/
    i18n.tsx                LanguageProvider, typed t(), useContent(), formatDate()
    use-cms.ts              Client CMS hooks + view-model mappers (locale overlay)
    db.ts                   D1 connection helper
    queries.ts              Typed SQL queries + row mappers (all DB access lives here)
    types.ts                Shared TypeScript domain types
    validation.ts           Zod schemas for every mutating API
    auth.ts                 Session helpers (create/verify/destroy)
    admin.ts                Server-side admin guards (requireAdmin, assertMutationOrigin)
    http.ts                 JSON envelope helpers ({ok,data} / {ok,error})
    rate-limit.ts           Fixed-window rate limiter keyed by IP hash
    seo.ts                  Centralized metadata defaults
  locales/
    en.json                 English dictionary (bilingual presentation layer)
    my.json                 Myanmar dictionary (parity-enforced)
migrations/
  0001_initial.sql          Schema (14 tables) + indexes
  0002_packages_and_curation.sql  packages table + featured/sort_order columns
scripts/
  seed.ts                   Idempotent seed: admin, categories, services, packages,
                            posts, case studies, settings (PDF-derived)
public/
  fonts/                    Pyidaungsu regular + bold TTF (local Myanmar fallback)
  images/                   Logo assets + OG card
```

## Rendering Model

The public site is **client-rendered for language switching**, and now also for
content: pages import `"use client"`, render the locale dictionary as their base
copy, then hydrate from the CMS.

```
Server (SSR/SSG shell)
  └─ client component renders locale-JSON copy immediately (never blank)
       └─ useEffect → src/lib/use-cms.ts → GET /api/<content>
            ├─ rows found → view model (locale overlay applied when lang ≠ "en")
            └─ empty / unreachable → keep locale-JSON fallback
```

The two detail routes (`/work/[slug]`, `/insights/[slug]`) keep a thin **server
shell** for `generateStaticParams`, then delegate to a client view:

```
app/work/[slug]/page.tsx                (server — validate slug)
  └─ app/work/[slug]/case-study-view.tsx  (client — CMS detail + locale overlay)
```

Draft or archived slugs are **never** served: the public API filters to
`status = 'published'`, so a draft detail request resolves to `404`.

The `/admin` area is **server-rendered** with a session gate; it is intentionally
English-only.

## Request Flow

### Public page
1. Worker receives request.
2. Next renders the page. Server components emit static HTML; client components
   ship with the locale dictionary embedded.
3. On mount, `LanguageProvider` reads `localStorage["theguys-lang"]` and sets
   `<html lang>` + `data-lang`.
4. `use-cms.ts` hooks fetch the published set and swap in CMS rows (with locale
   overlay), retrying until the rows mount where a section needs them (e.g. the
   sidebar scroll-spy waits for `/work` anchors).

### Public API (`/api/posts`, `/api/case-studies`, `/api/packages`, `/api/services`)
Route handler → `src/lib/queries.ts` → D1 → `{ ok: true, data }`.
Each handler hard-filters its visibility rule (published / active) — there is no
caller-supplied status override.

### Lead capture
1. Client POSTs JSON to `/api/leads`.
2. Rate limiter checks IP hash against a fixed window.
3. Zod validates the payload (`leadSchema`), including a hidden honeypot field.
4. Row inserted with `status = "new"`, `ip_hash` stored for abuse tracking.

### Admin API
Route handler → `requireAdmin()` (validates session cookie against D1) →
`assertMutationOrigin()` on mutations → Zod validate → query → response.

> **PUT routes are full-replace, not merge.** Admin list pages send the complete
> object (spread + override) rather than a partial patch.

## Data Flow

```
D1 ──► queries.ts (mapRow functions) ──► typed objects ──► route handlers ──► JSON {ok,data}
                                                                          │
locale JSON ──► LanguageProvider ──► useI18n()/useContent() ──► React components
                          │                                            ▲
                          └──────────── use-cms.ts view models ────────┘
                                      (CMS rows + locale overlay + fallback)
```

All database access is centralized in `src/lib/queries.ts`. No component or
route handler writes raw SQL.

## Security Notes

- Passwords hashed with bcrypt (cost factor 12).
- Session tokens stored as SHA-256 hashes, never in plaintext.
- Session cookies are `HttpOnly`, `SameSite=Lax`, `Secure` in production
  (`aurevia_session`).
- All mutating endpoints validated with Zod before touching the database.
- Mutating admin routes additionally call `assertMutationOrigin()` (CSRF origin
  check) in addition to `requireAdmin()`.
- Lead endpoint is rate-limited and carries a honeypot.
- Admin routes guarded server-side; the admin UI hides itself when unauthenticated.
- `ip_hash` columns store salted hashes, not raw IPs.
- Public content endpoints hard-filter to published/active rows — drafts are not
  reachable by any public query parameter.

> Known limitations (documented, not yet addressed): the `/api/leads` rate limiter
> is per-isolate in-memory state (not shared across Workers isolates); a broader
> security audit produced findings that were deferred to a separate pass.

## Environment

Secrets live in `.dev.vars` (local, gitignored) and Cloudflare Worker secrets (production). Wrangler bindings: `DB` (D1), `MEDIA_BUCKET` (R2), `ASSETS` (static), `WORKER_SELF_REFERENCE`.

## Commands

```bash
npm run dev              # local dev (uses .dev.vars)
npm run build            # production build
npm run lint / typecheck # quality gates
npm run db:migrate:local # apply D1 migrations locally
npm run db:migrate:remote# apply D1 migrations to production
npm run db:seed          # seed PDF-derived content (idempotent, local)
npm run db:seed:remote   # seed production (SEED_REMOTE=1)
npm run preview          # build + preview on Cloudflare
npm run deploy           # typecheck + lint + build + wrangler deploy
```