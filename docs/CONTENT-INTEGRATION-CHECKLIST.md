# Content Integration & Admin CMS Wiring — Implementation Checklist

Source spec: user-provided "The Guys Marketing Agency — Portfolio Content Integration & Admin CMS Wiring"
(see conversation, sections 1–13). Logo/sidebar design approved separately (2026-10-27).

> Note: the spec text asks to preserve the burgundy/coffee/gold palette — superseded by the
> user's later LIGHT EDITORIAL re-skin (#F9F9F9 / #1A1A1A / #C88E55), which is now canonical.

## Phase 1 — Logo integration + sidebar collapse ✅ DONE (2026-10-27)
- [x] Generate assets from `public/images/Luxury Marketing Agency Poster (4).png`:
      transparent full lockup (the-guys-logo.png 803×298), mark crop (the-guys-mark.png 791×260),
      favicon (src/app/icon.png 512 white tile), apple-icon (180), OG card (the-guys-og.png 1200×630)
- [x] Public site sidebar: full lockup expanded / mark + icons only collapsed (hover tooltip for labels)
- [x] Admin rail: same treatment (replaced "TG" mark); collapsed = mark + icons only
- [x] Footer, admin login, hero LogoIntro → logo image (fixes invisible white "GUYS" bug)
- [x] layout.tsx favicon → Next file conventions (icon.svg deleted); seo.ts OG svg → png
- [x] Verified: tsc 0, eslint 0 err, build 34 routes incl. /icon.png + /apple-icon.png;
      head tags icon/apple/og correct; screenshots rails expanded+collapsed, footer, login, hero

## Phase 2 — Portfolio page sidebar scroll-spy ✅ DONE (2026-10-27)
- [x] /work rows given id="section-<slug>" scroll-spy anchors
- [x] site-sidebar route-aware observer tracks /work sections (retry until CMS rows mount);
      verified `/` → `/#method` → `/#contact`, `/work` stays active on row scroll, `/insights` active

## Phase 3 — Inspection (background agent) ✅ DONE — findings folded in
- [x] Docs vs code deltas (DESIGN-SYSTEM most stale, then API-REFERENCE, COMPONENTS, ARCHITECTURE)
- [x] DB schema: 14 tables; services existed (no packages/featured-on-posts); migration 0002 adds packages + curation fields
- [x] Public data flow: public pages were 100% locale-JSON, zero DB — now wired via use-cms.ts
- [x] PDF: 14 pages, text extracts cleanly; 6 packages/8 services confirmed; contact 09 670806672
- [x] Draft-leak found in public ?status= — FIXED

## Phase 4 — PDF-derived content ✅ DONE (2026-10-27)
- [x] 8 services + 6 packages (MMK) seeded into DB (idempotent upsert; locale dict still the MY presentation layer)
- [x] Services CMS-wired: homepage, footer links, lead-form dropdown read `useActiveServices()`
      (locale fallback; option values = service slug = locale id, so lead data stays comparable)
- [x] Packages section (6 MMK packages) CMS-wired via `usePublishedPackages()`; public `GET /api/packages` filters `is_active=1`
- [x] Campaign operations / Engine section rendered (was dead locale+CSS); ad-spend note verified:
      "client pays the direct ad spend budget to the platforms"; added missing `@keyframes slowSpin`

## Phase 5 — Demo portfolio + insights ✅ DONE (2026-10-27)
- [x] 6 demo/concept projects, clearly labeled concept, no fabricated metrics/clients/testimonials (0 metric rows)
- [x] 6 draft insight articles (4 published + 6 drafts); drafts hidden publicly (404 on detail, absent from list)

## Phase 6 — Admin CMS wiring (MOST IMPORTANT per spec §7) ✅ DONE (2026-10-27)
- [x] Fix draft-leak: public /api/posts + /api/case-studies hard-filter published (`?status=` override removed)
- [x] Client CMS layer src/lib/use-cms.ts (published cases/posts/services/packages + detail-by-slug; locale fallback preserves EN/MY)
- [x] Homepage Featured Work ← published+featured; Featured Insights ← published+featured; Packages ← active packages
- [x] /work, /insights, /work/[slug], /insights/[slug] read CMS w/ locale fallback; drafts excluded; empty metrics hidden
- [x] Migration 0002: packages table + posts.featured/sort_order + case_studies.sort_order (applied local)
- [x] Types/Zod/queries (Package type, mapPackage, getPackages, featured/sort, service/package input schemas)
- [x] Public /api/packages; admin CRUD /api/admin/packages + /api/admin/services
- [x] Seed PDF-derived content: deterministic IDs + `ON CONFLICT DO UPDATE` (repeatable, non-destructive; legacy
      AUREVIA rows removed by seeded ID only — verified idempotent across runs)
- [x] Admin UI: `/admin/packages`, `/admin/services` CRUD pages; featured switches on admin posts & case-studies
      (full-object patch helpers — admin PUT routes are full-replace, so partial `{status}` bodies were a pre-existing
      data-loss bug); admin nav + icons + `.admin-badge-featured` CSS
- [x] Dashboard: 9 stat cards + "Homepage" panel (Work 3/6, Insights 4/4) with working featured toggles —
      `verify-toggle.mjs` → **ALL PASS** (all 10 rows toggle+restore; public API + stat cards agree)
- [x] E2E verify: create→publish→visible→unpublish→hidden; draft detail 404; package featured toggle persists;
      EN/MY toggle + persistence; contrast 7.25–17.4 (all ≥4.5); reduced-motion benign
- [x] Pre-existing bugs found & fixed en route: (a) `caseStudyInputSchema.testimonial` required ≥20 chars while
      all 6 concept cases ship `""` → every case PUT 400 (now `min(20)` or `""`); (b) `db.batch([])` threw
      `D1_ERROR: No SQL statements detected` → 500 for zero-metric cases (guarded in both case-study routes)
- [x] Services `is_active` filter: `getServices({activeOnly})` — only public `/api/services` opts in
      (root `/api` and `/api/admin/services` still show all rows)

## Phase 7 — Mobile responsiveness (all public pages + admin console) ✅ DONE (2026-10-27)
- [x] Audit 390/768/1024 × 8 routes (`/`, `/work`, `/insights`, both detail pages, `/admin/packages|services|content`)
      — **ALL PASS**: no document overflow, 1 `<main>` each, 0 public console errors
      (admin 401s expected unauthenticated; admin tables scroll inside their wrapper by design)

## Phase 8 — Docs update per current changes ✅ DONE (2026-10-27)
- [x] DESIGN-SYSTEM — rewritten for light editorial palette (tokens, Bodoni Moda/Jost,
      logo assets, sidebar rails, reduced-motion, updated CSS section map)
- [x] ARCHITECTURE — CMS wiring (`use-cms.ts`), new routes/tables/migrations, fonts,
      full-replace PUT note, security notes + known limitations, commands
- [x] CONTENT-MODEL — 15 tables incl. `packages`, visibility rules, locale counts
      (19 top keys / 313 nodes), CMS ↔ locale overlay, service slug = locale id
- [x] API-REFERENCE — `{ok,data}` envelope, `/api/packages`, `activeOnly` filter,
      admin packages/services CRUD, featured/sort fields, draft-leak fix, seeding
- [x] COMPONENTS — homepage order (10 sections), SiteSidebar/AdminSidebar/LogoIntro,
      use-cms hook table, admin pages incl. packages/services, layout fonts
- [x] LOCALIZATION — CMS ↔ locale overlay diagram, sidebar toggle, key counts
- [x] IMPLEMENTATION-PLAN.md archived → `docs/legacy/IMPLEMENTATION-PLAN-redesign.md`
      (palette superseded; banner added)

## Phase 9 — Verification (spec §12) + final report (§13) ✅ DONE (2026-10-28)
- [x] `tsc --noEmit` → 0 errors
- [x] `eslint src` → 0 errors, 11 warnings (pre-existing `<img>` suggestions, baseline)
- [x] `npm run build` → success; 40 static pages + all API routes;
      SSG only for published slugs (4 insights / 3 work), drafts not prerendered
- [x] App running: `npm run dev -- --port 3016`
- [x] E2E admin→public flow → **ALL PASS** (`/tmp/opencode/e2e-final.mjs`):
      draft leak closed (6 drafts → 404 API + 404 page, absent from list);
      create→publish→visible on /insights→unpublish→hidden; package featured toggle
      persists + restores; EN/MY toggle + reload persistence; scroll-spy
      (Home→Method→Contact, /work row scroll); 0 public HTTP/page errors
- [x] Mobile 390/768/1024 × 12 routes (public + authenticated admin) → **ALL PASS**
      (`/tmp/opencode/mobile-final.mjs`): no document overflow, 1 `<main>` each
- [x] Contrast: 9 sampled text nodes, min **6.58** (threshold 4.5) — PASS
- [x] Reduced motion: 0 animations >10ms, 0 transforms on `.reveal`/`.reveal-text > span`,
      reveals still appear on scroll (4/4 visible) — PASS
- [x] Dashboard featured toggles: all 10 rows toggle+restore, public API + stat cards agree
      → **ALL PASS** (`/tmp/opencode/verify-toggle.mjs`)
- [x] Services `is_active` flow: 8 → deactivate → 7 → restore → 8
- [x] Visual review: home, services, engine, work, dashboard screenshots

### Defects found & fixed during verification
1. `caseStudyInputSchema.testimonial` required ≥20 chars while all 6 concept cases ship `""`
   → every case-study PUT returned 400 (admin save/publish/feature all broken). Now allows `""`.
2. `db.batch([])` throws `D1_ERROR: No SQL statements detected` → 500 on any case study with
   zero metrics. Guarded in both case-study routes.
3. Admin PUT routes are full-replace; list pages previously sent partial `{status}` bodies
   (would null title/body) → full-object patch helpers.
4. **Reduced-motion reveal rule lost the cascade**: `.reveal { transform: none }` sat at line 144,
   the base `.reveal { transform: translateY(40px) }` at line 1587 (equal specificity, later) won,
   leaving all 49 reveals offset 40px. Moved the override into its own media block *after* the
   reveal system (all variants covered) + `transition-delay: 0ms` to cancel `.reveal-text` staggers.
5. **Engine stat labels crowded the numbers**: `.engine-stat span` was inline next to the large
   `<strong>` → read as "80%BUYERS". Now `display: block`.
6. **`/admin/leads` overflowed 390px viewports**: fixed 260px search + 121px filter = 397px in a
   358px header, and `.admin-page-header-actions { flex-shrink: 0 }` refused to shrink →
   413px document. Added `max-width: 100%` + `flex-wrap: wrap` (+ `min-width: 0`).
   Verified 390 = 390; sweeps re-run clean.
