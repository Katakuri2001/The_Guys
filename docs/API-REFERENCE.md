# API Reference — TheGuys

Base URL: same origin. All responses are JSON. All mutating endpoints are
Zod-validated server-side (`src/lib/validation.ts`, Zod v4).

## Response Envelope

Every endpoint (success and error) uses a consistent envelope via `src/lib/http.ts`:

```jsonc
// success
{ "ok": true, "data": <payload> }

// error
{ "ok": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "issues": [...] } }
```

`issues` is present only on `400` validation errors:
`[{ "path": ["fieldName"], "message": "Validation detail" }]`.

Common error codes: `UNAUTHORIZED` (401), `NOT_FOUND` (404), `VALIDATION_ERROR`
(400), `INVALID_JSON` (400), `INVALID_ORIGIN` (403), `RATE_LIMITED` (429).

## Public Endpoints

Public content endpoints **hard-filter to published/active rows**. Drafts and
archived rows are never exposed — a request for a draft slug returns `404`
(this was a bug; the `?status=` override has been removed).

### `GET /api`
Health check. **Admin-only** — returns `401 UNAUTHORIZED` without a session
cookie. (There is no unauthenticated public health route.)

### `GET /api/posts`
List published posts.

**Query:** `?search=&category=&featured=true|false&limit=20`

**Response:** `data` is an array of post objects:

```jsonc
[{
  "id": "string",
  "slug": "string",
  "title": "string",
  "excerpt": "string",
  "body": "string",
  "status": "published",
  "featured": true,
  "sortOrder": 0,
  "seoTitle": "string",
  "seoDescription": "string",
  "publishedAt": "string | null",
  "createdAt": "string",
  "updatedAt": "string",
  "category": { "id": "string", "slug": "string", "name": "string" },
  "author": { "id": "string", "displayName": "string", "email": "string" },
  "cover": { "id": "string", "url": "string", "altText": "string" } | null
}]
```

---

### `GET /api/posts/[slug]`
Single **published** post by slug. Draft/archived → `404 {"ok":false,"error":{"code":"NOT_FOUND",…}}`.

---

### `GET /api/case-studies`
List published case studies (featured first, then `sort_order`).

**Query:** `?featured=true|false`

**Response:** array of case study objects:

```jsonc
[{
  "id": "string",
  "slug": "string",
  "client": "string",
  "title": "string",
  "serviceCategory": "string",
  "challenge": "string",
  "strategy": "string",
  "execution": "string",
  "results": "string",
  "testimonial": "string",      // "" for concept cases — never fabricated
  "featured": true,
  "status": "published",
  "sortOrder": 0,
  "metrics": [{ "id": "string", "label": "string", "value": "string" }],
  "cover": { "id": "string", "url": "string", "altText": "string" } | null,
  "publishedAt": "string | null",
  "createdAt": "string",
  "updatedAt": "string"
}]
```

---

### `GET /api/case-studies/[slug]`
Single published case study with metrics. Draft/archived → `404`.

---

### `GET /api/packages`
Commercial packages, **active rows only** (`is_active = 1`), ordered by
`sort_order`. Added with the content-integration work.

**Response:**
```jsonc
[{
  "id": "pkg-premium",
  "slug": "premium",
  "name": "Premium Package",
  "priceMmk": 2650000,
  "priceLabel": "2,650,000 MMK",
  "items": ["…"],
  "featured": true,
  "sortOrder": 0,
  "isActive": true
}]
```

---

### `GET /api/services`
**Active services only** (`is_active = 1`), plus the three most recent published
posts (footer/lead-form convenience).

**Response:**
```json
{ "ok": true, "data": { "services": [Service], "posts": [Post] } }
```

`Service`: `{ "id", "slug", "name", "tagline", "description", "icon", "accent", "sortOrder", "isActive" }`

> Note: the legacy `GET /api` (admin-only) and `GET /api/admin/services` return
> **all** service rows including inactive ones, so administrators can manage them.

---

### `GET /api/media/[...key]`
Stream a media file from R2. The `[...key]` param captures the full R2 object key.
**404** on miss.

---

### `POST /api/leads`
Submit a lead from the contact form.

**Rate limited:** fixed window per salted IP hash (`src/lib/rate-limit.ts`).

**Request:**
```json
{
  "name": "string (2–100)",
  "email": "string (valid email)",
  "company": "string (2–120)",
  "service": "string (2–100)",   // service slug from the lead-form dropdown
  "message": "string (20–3000)",
  "website": ""                  // honeypot — must be empty
}
```

**Success:** `201 { "ok": true, "data": { "id": "string", "status": "new" } }`

**Errors:** `400` validation · `429` rate limit · `500` server error

---

## Admin Endpoints

All admin endpoints require a valid session cookie **and** a verified request
origin on mutations (`assertMutationOrigin`). Unauthenticated → `401 UNAUTHORIZED`.

### Auth

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/admin/auth/login` | Authenticate → sets session cookie |
| `POST` | `/api/admin/auth/logout` | Destroy session |
| `GET` | `/api/admin/auth/me` | Current user info |

**Login request:** `{ "email": "string", "password": "string (≥8)" }`

---

### Dashboard

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/overview` | Stats + homepage curation counts |

**Response `data`:**
```jsonc
{
  "publishedContent": 4,
  "drafts": 6,
  "caseStudies": 6,
  "leads": 1,
  "publishedCaseStudies": 6,
  "featuredPosts": 4,      // homepage Insights
  "featuredCases": 3,      // homepage Work
  "activePackages": 6,
  "activeServices": 8,
  "recentActivity": [ ActivityLog ]   // newest 8
}
```

---

### Posts CRUD

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/posts` | List all posts (any status) |
| `POST` | `/api/admin/posts` | Create post |
| `GET` | `/api/admin/posts/[id]` | Single post |
| `PUT` | `/api/admin/posts/[id]` | Update post (**full replace**) |
| `DELETE` | `/api/admin/posts/[id]` | Delete post |

**Post input (Zod `postInputSchema`):**
```json
{
  "slug": "kebab-case",
  "title": "string (3–160)",
  "excerpt": "string (20–400)",
  "body": "string (80–50000)",
  "categoryId": "string",
  "coverMediaId": "string | \"\"",
  "seoTitle": "string (10–80)",
  "seoDescription": "string (20–180)",
  "status": "draft | published | archived",
  "featured": false,          // .default(false)
  "sortOrder": 0,             // .default(0)
  "publishedAt": "ISO datetime | \"\""
}
```

> **PUT is full-replace, not merge.** Callers must send the complete object —
> a partial `{ status }` body would null the other fields. The admin list pages
> use full-object patch helpers for this reason.

---

### Case Studies CRUD

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/case-studies` | List all case studies |
| `POST` | `/api/admin/case-studies` | Create case study |
| `GET` | `/api/admin/case-studies/[id]` | Single case study |
| `PUT` | `/api/admin/case-studies/[id]` | Update case study (**full replace**) |
| `DELETE` | `/api/admin/case-studies/[id]` | Delete case study |

**Case study input (Zod `caseStudyInputSchema`):**
```json
{
  "slug": "kebab-case",
  "client": "string (2–120)",
  "title": "string (3–180)",
  "serviceCategory": "string (2–120)",
  "challenge": "string (40–5000)",
  "strategy": "string (40–5000)",
  "execution": "string (40–5000)",
  "results": "string (40–5000)",
  "testimonial": "string (20–2000) | \"\"",   // optional — empty allowed
  "coverMediaId": "string | \"\"",
  "featured": false,
  "sortOrder": 0,
  "status": "draft | published | archived",
  "publishedAt": "ISO datetime | \"\"",
  "metrics": [{ "label": "1–80", "value": "1–40" }]   // max 8, may be []
}
```

> Two guards added with the content-integration work: `testimonial` accepts `""`
> (concept cases must never carry invented praise), and metric replacement skips
> `db.batch([])` when `metrics` is empty (an empty batch throws `D1_ERROR`).

---

### Packages CRUD (new)

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/packages` | List all packages (incl. inactive) |
| `POST` | `/api/admin/packages` | Create package |
| `GET` | `/api/admin/packages/[id]` | Single package |
| `PUT` | `/api/admin/packages/[id]` | Update package (**full replace**) |
| `DELETE` | `/api/admin/packages/[id]` | Delete package |

**Package input (Zod `packageInputSchema`):**
```json
{
  "slug": "kebab-case",
  "name": "string (2–80)",
  "priceMmk": 2650000,          // int, 0–1000000000
  "priceLabel": "string (1–40)",
  "items": ["string (1–160)"],  // 1–20 entries
  "featured": false,
  "sortOrder": 0,
  "isActive": true
}
```

---

### Services CRUD (new)

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/services` | List **all** services (incl. inactive) |
| `POST` | `/api/admin/services` | Create service |
| `GET` | `/api/admin/services/[id]` | Single service |
| `PUT` | `/api/admin/services/[id]` | Update service (**full replace**) |
| `DELETE` | `/api/admin/services/[id]` | Delete service |

**Service input (Zod `serviceInputSchema`):**
```json
{
  "slug": "kebab-case",
  "name": "string (2–120)",
  "tagline": "string (2–200)",
  "description": "string (10–2000)",
  "icon": "spark",              // default "spark"
  "accent": "#c88e55",          // default "#c88e55"
  "sortOrder": 0,
  "isActive": true              // false hides it from public /api/services
}
```

---

### Categories

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/categories` | List categories |
| `POST` | `/api/admin/categories` | Create category |

---

### Media CRUD

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/media` | List media files |
| `POST` | `/api/admin/media` | Upload to R2 + register |
| `GET` | `/api/admin/media/[id]` | Single media record |
| `PUT` | `/api/admin/media/[id]` | Update alt text / metadata |
| `DELETE` | `/api/admin/media/[id]` | Delete from R2 + database |

---

### Leads

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/admin/leads` | List leads (newest first) |
| `PUT` | `/api/admin/leads/[id]` | Update lead status |

**Lead statuses:** `new` → `contacted` → `qualified` → `closed`

---

### Content Actions

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/admin/content` | Bulk content actions (publish/unpublish) |

---

## Rate Limiting

`/api/leads` uses a fixed-window rate limiter (`src/lib/rate-limit.ts`) keyed by
salted IP hash, limits configurable via env vars; exceeding returns `429`.

> Known limitation: the limiter is per-isolate in-memory state, so it is not
> shared across Workers isolates in production.

## Authentication

Admin endpoints use cookie-based sessions:

1. `POST /api/admin/auth/login` verifies a bcrypt password hash against D1.
2. On success, generates a random session token, stores its SHA-256 hash in the
   `sessions` table, and sets an `HttpOnly` / `SameSite=Lax` / `Secure` cookie
   (`aurevia_session`).
3. Subsequent requests are validated by hashing the cookie token and looking up
   the session (`requireAdmin()`).
4. Mutations additionally call `assertMutationOrigin(request)` to verify the
   request origin (CSRF guard).
5. Sessions expire after a configurable TTL.
6. `POST /api/admin/auth/logout` deletes the session row and clears the cookie.

## Seeding

`scripts/seed.ts` populates the PDF-derived catalogue (8 services, 6 packages,
4 published + 6 draft posts, 6 concept case studies, admin user, site settings
incl. `ad_spend_note`). It is **repeatable and non-destructive**: deterministic
IDs with `ON CONFLICT(id) DO UPDATE`, and legacy AUREVIA-era rows are removed
only when they collide with a seeded ID. Re-running it converges to the same
state without deleting administrator-created content.
