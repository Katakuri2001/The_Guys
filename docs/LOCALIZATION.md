# Localization — TheGuys

The public site is fully bilingual: **English** and **Myanmar (မြန်မာ)**. Switching is instant, client-side, and persists across visits.

## Architecture

```
src/locales/en.json ──┐
                      ├──► dictionaries { en, my }
src/locales/my.json ──┘           │
                                  ▼
                        LanguageProvider (React context)
                                  │
                    ┌─────────────┼─────────────┐
                    ▼             ▼             ▼
                  t(key)       useContent()   formatDate()
                    │             │             │
                    ▼             ▼             ▼
              String paths    Content arrays   Intl dates
```

## Files

| File | Role |
|---|---|
| `src/locales/en.json` | English dictionary (19 top-level keys, 313 nodes) |
| `src/locales/my.json` | Myanmar dictionary (parity-enforced, 313 nodes) |
| `src/lib/i18n.tsx` | `LanguageProvider`, `useI18n()`, `useContent()`, `formatDate()` |
| `src/lib/use-cms.ts` | CMS view-model mappers — apply the locale overlay to DB rows |
| `src/app/layout.tsx` | Wraps the app in `<LanguageProvider>` |

## CMS ↔ Locale Overlay

The admin CMS stores English source copy in D1; the locale JSON supplies the
Myanmar translation and acts as the never-blank fallback. `use-cms.ts` joins them:

```
CMS row (D1)                     locale dictionary (en/my by slug)
   │                                        │
   └──────────► view-model mapper ◄────────┘
                     │
                     ├─ lang === "en"  → English CMS copy
                     ├─ lang === "my"  → MY dictionary row if slug matches, else CMS copy
                     └─ API empty/unreachable → locale dictionary (section never blank)
```

- Locale `id` **equals** the CMS `slug` (e.g. `content-marketing`), so the
  overlay matches by identity.
- Admin-created items with no locale entry render in English.
- Service card `number` is derived from display position, so deactivating or
  reordering rows never leaves a gap in the sequence.

## API

### `useI18n()`

```ts
const { lang, setLang, t, r, d } = useI18n();
```

| Return | Type | Purpose |
|---|---|---|
| `lang` | `"en" \| "my"` | Active language |
| `setLang` | `(lang) => void` | Switch language |
| `t` | `(key: DictKey, vars?) => string` | Translate a dot-path key |
| `r` | `(ref: string) => string` | Resolve a content reference (e.g. category) |
| `d` | `Dict \| DictMy` | Raw dictionary object for content access |

### `useContent()`

```ts
const { lang, methodSteps, serviceItems, engineNodes, engineStats, roles, heroIndex, posts, cases } = useContent();
```

Returns the active language plus all typed content arrays.

### `formatDate(iso: string, lang: Lang)`

Formats an ISO date string using `Intl.DateTimeFormat`:
- English → `en-GB` → `18 Aug 2026`
- Myanmar → `my-MM` → `၁၈ ဩဂုတ် ၂၀၂၆`

## Key Format

Dotted paths, typed at compile time:

```ts
t("hero.title.1")           // "WE MAKE"
t("services.label")         // "03 / SERVICES"
t("pages.caseStudy.story")  // "THE STORY"
t("a11y.readCase", { client: "Halo Hospitality" })
```

The `DictKey` type is auto-generated from `en.json` via recursive template literals. **A typo is a build error**, not a silent fallback.

### Interpolation

Keys containing `{placeholder}` are filled at render time:

```json
"readCase": "Read case study: {client}"
```

```ts
t("a11y.readCase", { client: item.client })  // "Read case study: Halo Hospitality"
```

### Content references

Arrays like `posts` and `cases` store category labels as **dotted references**:

```json
{ "category": "categories.strategy" }
```

Use `r()` to resolve:

```tsx
r(item.category)  // "Strategy" / "ဗျူဟာ"
```

## Language Switching

1. User clicks the toggle in the sidebar rail.
2. `setLang("my")` updates state + `localStorage["theguys-lang"]`.
3. `useEffect` sets `<html lang="my">` and `data-lang="my"`.
4. All `t()` calls re-evaluate on next render.
5. On mount, `requestAnimationFrame` reads `localStorage` and applies the saved choice (avoids hydration mismatch).

## Myanmar-Specific CSS

```css
html[data-lang="my"] h1, h2, h3, h4, h5, h6 {
  letter-spacing: 0;        /* Myanmar has no letter-spacing */
  line-height: 1.35;        /* Taller leading for stacked diacritics */
  text-transform: none;     /* No uppercase — Myanmar has no case */
}

html[data-lang="my"] body,
html[data-lang="my"] p {
  line-height: 1.9;
}

html[data-lang="my"] em {
  font-family: var(--font-my-serif);  /* Noto Serif Myanmar */
}
```

## Adding a New Language

1. Copy `en.json` → `src/locales/{lang}.json`.
2. Translate every value (keep `{placeholders}` intact).
3. Add the language to the `Lang` union in `i18n.tsx`.
4. Add to the `dictionaries` map.
5. Add a `html[data-lang="{lang}"]` CSS block if typographic adjustments are needed.
6. Update the `langToggle` label in both dictionaries.

## Adding a New Key

1. Add the key to **both** `en.json` and `my.json` at the same path.
2. TypeScript immediately knows the new `DictKey` — no manual type update needed.
3. Use `t("your.new.key")` in any component.

## What Is NOT Localized

- `/admin` CMS — internal tooling, intentionally English-only.
- Database content — the admin UI manages English source content; the locale JSON is the public-facing translation layer.
- `<title>` and `<meta>` tags — set once at build time via `src/lib/seo.ts` (English). This is a known limitation for SEO in a fully client-rendered SPA; a future enhancement would be middleware-based locale detection with per-locale static rendering.