# Content Model — TheGuys

Two content systems that now **cooperate**: a **database-backed** catalogue
(admin-editable, source of truth for what is published) and a
**dictionary-backed** locale layer (code-controlled, the bilingual presentation
and never-blank fallback).

## Database (D1, admin-editable)

### Tables (15)

| Table | Purpose | Key columns |
|---|---|---|
| `users` | Admin accounts | id, email, display_name, password_hash, role |
| `sessions` | Auth sessions | id, user_id, token_hash, expires_at, ip_hash |
| `categories` | Post taxonomy | id, slug, name, description, sort_order |
| `services` | Service offerings | id, slug, name, tagline, description, icon, accent, sort_order, is_active |
| `packages` | Commercial packages (MMK) | id, slug, name, price_mmk, price_label, items_json, featured, sort_order, is_active |
| `media` | R2 media registry | id, filename, mime_type, r2_key, url, alt_text |
| `posts` | Insights articles | id, slug, title, excerpt, body, category_id, author_id, status, **featured**, **sort_order**, seo_* |
| `case_studies` | Work case studies | id, slug, client, title, service_category, challenge, strategy, execution, results, testimonial, featured, **sort_order**, status |
| `case_study_metrics` | Metric rows per case study | id, case_study_id, label, value, sort_order |
| `testimonials` | Pull quotes | id, name, role, company, quote, case_study_id, featured |
| `leads` | Contact form submissions | id, name, email, company, service, message, status, ip_hash |
| `campaigns` | Campaign tracking | id, name, service, status, objective, budget_cents, start/end |
| `site_settings` | Key/value config | key, value, value_type (incl. `ad_spend_note`) |
| `seo_metadata` | Per-page SEO | id, page_key, title, description, canonical_url, og_image |
| `activity_logs` | Audit trail | id, actor_user_id, action, entity_type, entity_id, metadata_json |

`packages`, `posts.featured`, `posts.sort_order`, and `case_studies.sort_order`
come from `migrations/0002_packages_and_curation.sql`.

### Relations

```
users ──< sessions
users ──< posts (author_id)
categories ──< posts (category_id, RESTRICT)
media ──< posts (cover_media_id, SET NULL)
media ──< case_studies (cover_media_id, SET NULL)
case_studies ──< case_study_metrics (CASCADE)
case_studies ──< testimonials (SET NULL)
```

### Status enums

- Content: `draft` / `published` / `archived`
- Visibility: `services.is_active`, `packages.is_active` (0/1) — `0` hides the row from public endpoints
- Curation: `posts.featured`, `case_studies.featured`, `packages.featured` (0/1) — homepage showcase
- Leads: `new` / `contacted` / `qualified` / `closed`
- Campaigns: `planning` / `active` / `paused` / `completed`
- Users: `admin` / `editor`

### Visibility rules

| Surface | Rows shown |
|---|---|
| `GET /api/posts`, `/api/posts/[slug]` | `status = 'published'` only (drafts/archived → 404) |
| `GET /api/case-studies`, `/api/case-studies/[slug]` | `status = 'published'` only |
| `GET /api/packages` | `is_active = 1` only |
| `GET /api/services` | `is_active = 1` only (nested with 3 latest posts) |
| `GET /api/admin/*` | **all** rows (admin must see what they hide) |
| Homepage showcase | additionally `featured = 1` via `?featured=true` |

The public routes **no longer accept a `?status=` override** — that was the
draft-leak bug and it is closed.

### Query Layer (`src/lib/queries.ts`)

Every table has a typed **mapper function** (`mapUser`, `mapPost`, `mapCaseStudy`, …) that converts a raw D1 row into a domain object. Coercion helpers handle SQLite's dynamic typing:

- `toBoolean(row.x)` — `Number(value) === 1`
- `toNumber(row.x, fallback)` — safe numeric parse
- `optionalString(row.x)` — `""` → `undefined`

All route handlers go through these mappers; nothing consumes raw D1 rows directly.

## Locale JSON (code-controlled, public site)

Files: `src/locales/en.json`, `src/locales/my.json` — **19 top-level keys, 313
nodes each, exact parity enforced** (verified: zero en-only / my-only nodes).

### Role in the CMS architecture

The locale dictionaries are the **bilingual presentation layer**, not the source
of truth for what is published:

- The admin CMS (D1) decides *whether* an item is visible, featured, ordered,
  and its English copy.
- The locale dictionary supplies the **Myanmar translation** and serves as the
  **never-blank fallback** if the API is unreachable or empty.
- `src/lib/use-cms.ts` joins the two: if the active language is not `en` and a
  CMS row's `slug` matches a locale key, the localized title/description overlay
  the English CMS text. New admin-created rows simply render in English.

### Structure

```
{
  brand            Site name string
  a11y.*           Accessibility labels (11)
  nav.*            Rail / navigation labels (6)
  hero.*           Hero copy + method index array (7)
  manifesto.*      Manifesto section (4)
  method.*         Method section + steps[] array (4)
  services.*       Services section label/title/description + items[8] (5)
  work.*           Work section copy (5)
  about.*          About section + roles[] array (5)
  engine.*         OPERATING SYSTEM section + nodes[5] + stats[3] + ad-spend copy (6)
  insights.*       Insights section copy (4)
  contact.*        Contact section copy (5)
  form.*           Lead form labels (15)
  footer.*         Footer nav + legal (14)
  pages.*          Inner page copy (work, caseStudy, insights, notFound) (4)
  categories.*     Category label lookup (9)
  packages.*       Packages section label/intro + 6 package blocks (8)
  posts{}          Article content keyed by slug — 4 published slugs
  cases{}          Case study content keyed by slug — 3 fallback slugs
}
```

### Content references

`posts.*.category` and `cases.*.category` store **dotted references**
(e.g. `"categories.strategy"`) rather than literals. The `r()` resolver in
`i18n.tsx` follows the reference at render time, so category labels stay
translatable and defined once.

### Service items

Each service carries a stable `id` that **equals the CMS `slug`**
(`content-marketing`, `branding-strategy`, …). The lead form submits that slug as
the value and renders the localized `title` as the visible label, so the database
stays language-neutral and existing lead records stay comparable across the
CMS/locale split.

### Packages

`packages.premium | classic | standard | friendi | social | starter` hold the
locale (English + Myanmar) presentation for the six MMK packages. The DB rows
(`packages` table) hold price, inclusions, ordering, and visibility.

## Type Coercion Map

| SQLite storage | TypeScript type | Via |
|---|---|---|
| `INTEGER 0/1` | `boolean` | `toBoolean` |
| `TEXT` ISO date | `string` | direct cast |
| `NULL` | `string \| undefined` | `optionalString` |
| `TEXT` JSON | parsed object | explicit `JSON.parse` in handler |