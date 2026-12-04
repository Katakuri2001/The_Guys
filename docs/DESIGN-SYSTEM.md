# Design System — TheGuys

Premium editorial × creative agency, **Light Editorial Glass** (design system v4).
Off-white canvas, charcoal ink, single bronze accent. Typography-driven, asymmetric, spacious.

> Supersedes the earlier dark re-skin (`#070707` / `#f4f1ea` / amber `#E8A33D`), which is retired.

## Color Palette

Authoritative brand colors (from `:root` / `@theme` in `src/app/globals.css`):

| Token | Value | Role |
|---|---|---|
| `--color-paper` | `#F9F9F9` | Page background (canonical off-white) |
| `--color-paper-warm` | `#FFFFFF` | Alternate section background |
| `--color-paper-soft` | `#F0EEEA` | Softer warm surface |
| `--color-ink` / `--color-foreground` | `#1A1A1A` | Primary text — charcoal |
| `--color-ink-deep` | `#111111` | Dark badges / solid controls |
| `--color-foreground-muted` | `#57534E` | Secondary text (clears 4.5:1 on `#F9F9F9`) |
| `--color-foreground-soft` | `#78716C` | Tertiary text |
| `--color-bronze` / `--color-accent` | `#C88E55` | Accent — highlights, active states, key metrics |
| `--color-accent-soft` | `#A9713A` | Hover partner |
| `--color-accent-ink` | `#9A6528` | Accessible small-text bronze (4.6:1 on paper) |
| `--color-focus-ring` | `#9A6528` | Focus ring (clears 3:1 on paper) |
| `--color-border` | `rgba(26,26,26,0.1)` | Structural dividers |
| `--color-border-strong` | `rgba(26,26,26,0.22)` | Emphasized dividers |

**Legacy-name aliases** (kept so old selectors compile; new code should use the
bronze/charcoal names above): `--color-burgundy` → `#9A6528`, `--color-burgundy-deep`
→ `#7A4E1E`, `--color-coffee` → `#1A1A1A`, `--color-brown` → `#9A6528`,
`--color-gold` → `#C88E55`, `--color-gold-pale` → `#E6C9A3`.

**Liquid glass** (surface treatment for floating chrome and cards):

| Token | Value |
|---|---|
| `--color-glass` | `rgba(255,255,255,0.72)` |
| `--color-glass-strong` | `rgba(255,255,255,0.92)` |
| `--color-glass-border` | `rgba(26,26,26,0.08)` |
| `--glass-blur` | `22px` |
| `--glass-shadow` | layered soft charcoal drop + inset highlight |

**Banned:** purple gradients, blue/purple neon, rainbow gradients, generic AI
gradients, pure black `#000000`, and the retired burgundy/coffee/gold palette as
*primary* colors (only the alias tokens above remain for compatibility).

## Typography

| Use | Family | Notes |
|---|---|---|
| Display / headings | **Bodoni Moda** (`next/font/google`, variable `--font-display`) | Serif editorial headlines |
| UI / body / labels | **Jost** (`next/font/google`, variable `--font-ui`) | Sans for body, nav, labels, UI |
| Myanmar | Pyidaungsu | Local TTF, loaded via `@font-face` in `globals.css` |
| Myanmar fallback | Noto Sans Myanmar (`next/font/google`, `--font-fallback-my`) | glyph-level fallback for missing Pyidaungsu codepoints (e.g. U+103C) |
| Myanmar serif | Pyidaungsu → Noto Serif Myanmar | editorial accents |

CSS declares `--font-display: var(--font-bodoni-moda), "Playfair Display", serif`
and `--font-ui: var(--font-jost), "Montserrat", sans-serif`.

**Scale:**

| Element | Size |
|---|---|
| Hero | `clamp(3.25rem, 9.5vw, 9.5rem)` |
| Section title | `clamp(2rem, 4.6vw, 4rem)` |
| Subsection | `clamp(1.375rem, 2.6vw, 2.25rem)` |
| Body | `1rem`–`1.125rem` |
| Label | `0.6875rem`–`0.75rem` |

**Myanmar adjustments** (`html[data-lang="my"]`):
- No uppercase transform (Myanmar has no case)
- `letter-spacing: 0`
- `line-height: 1.35` (headings), `1.9` (body)
- Serif fallback for editorial accents: Noto Serif Myanmar

**Banned fonts:** Inter, Times New Roman, Georgia, Garamond, Palatino.

## Spacing

8px-based scale:

```
--space-xs:   0.25rem   (4px)
--space-sm:   0.5rem    (8px)
--space-md:   1rem      (16px)
--space-lg:   1.5rem    (24px)
--space-xl:   2rem      (32px)
--space-2xl:  3rem      (48px)
--space-3xl:  4rem      (64px)
--space-4xl:  6rem      (96px)
--space-5xl:  8rem      (128px)
```

Container: `--container-width: 92rem`, `padding: 0 2rem` (1rem on small screens).
Header height: `--header-height: 80px`.

## Layout Principles

- **Asymmetric editorial** — no centered hero; left-aligned with generous negative space
- **Typography as composition** — large statements, dramatic line breaks
- **Section continuity** — sections flow into each other with overlapping elements, not isolated cards
- **No 3-column equal card grids** — asymmetric grids, editorial lists, horizontal scroll
- **Mobile-first collapse** — all multi-column layouts collapse to single column below 768px

## Sidebar Rails

Both the public site and the admin console use a fixed left rail that collapses to
icons-only. State persists in `localStorage`.

| Rail | Expanded | Collapsed | Storage key |
|---|---|---|---|
| Public (`site-sidebar.tsx`) | `12rem` — logo + nav labels | `5.75rem` — logo mark + icons only (hover tooltip for labels) | `theguys-rail-state` |
| Admin (`admin-sidebar.tsx`) | `16rem` — logo + nav labels | `5.5rem` — logo mark + icons only | `theguys-admin-sidebar` |

The public rail's collapsed state is applied via `html[data-rail="collapsed"]`;
the admin rail uses the `is-collapsed` class on `.admin-rail`.

### Logo assets

Generated from `public/images/Luxury Marketing Agency Poster (4).png` (the pasted
logo, 1050×600, white background). Original preserved untouched.

| File | Size | Use |
|---|---|---|
| `public/images/the-guys-logo.png` | 803×298 | Full lockup — expanded rails, footer, admin login, hero LogoIntro |
| `public/images/the-guys-mark.png` | 791×260 | Mark crop — collapsed rails |
| `src/app/icon.png` | 512 | Favicon (Next file convention) |
| `src/app/apple-icon.png` | 180 | Apple touch icon |
| `public/images/the-guys-og.png` | 1200×630 | Open Graph card |

## Motion

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | Standard transitions |
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Reveals, entrances |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Playful micro-interactions |
| `--duration-fast` | `200ms` | Hover states |
| `--duration-medium` | `400ms` | Standard transitions |
| `--duration-slow` | `800ms` | Image reveals |
| `--duration-editorial` | `1200ms` | Scroll reveals |
| `--duration-hero` | `1600ms` | Hero entrance |

**Reduced motion** (`@media (prefers-reduced-motion: reduce)`):
- All durations → `0ms`
- `animation-duration: 0.001s !important`
- `animation-iteration-count: 1 !important`
- `transition-duration: 0.001s !important`
- `.reveal` elements start visible — `transform: none` (opacity gate kept, so content is never stranded invisible)
- `.reveal-text > span { transform: none }`
- `.hero-stack-word` entrance animation disabled
- Cursor effects disabled

## Component Patterns

### Buttons
- Flat, sharp corners (`border-radius: 0`)
- Primary: bronze fill, charcoal/white text
- Secondary: ghost/outline
- Tactile `-1px` translate on active
- Arrow icon slides on hover
- Focus ring: `2px solid var(--color-focus-ring)`, offset 4px

### Cards
- Used only when elevation communicates hierarchy
- Sharp corners or minimal radius (2px)
- Border-only definition, no heavy shadows; glass surfaces where chrome floats
- No glassmorphism on content cards

### Inputs
- Label above input
- Underline-only style (no boxes)
- Focus ring in bronze-ink
- Error text below in muted red (`#ff8f8f`)

### Navigation
- Fixed left rail (desktop) — see **Sidebar Rails**
- Minimal, typographic
- Mobile: full-screen overlay menu
- Public nav uses an IntersectionObserver **scroll-spy** to highlight the section in view

### Links
- Arrow icon with gap expansion on hover
- Bronze color on hover

## CSS Architecture

All component styles live in `src/app/globals.css`. Components use semantic class
names (`hero-title`, `service-item`, `work-card`, `method-row`, `engine-node`,
`insight-item`, `contact-form`, etc.) rather than CSS Modules or styled-jsx.
Tailwind v4 utilities are available via `@import "tailwindcss"` + `@theme`.

### Major sections in `globals.css`

```
:root / @theme          Design tokens (light editorial palette)
Reset & base            box-sizing, html/body, headings, paragraphs
:focus-visible          Global focus ring
.skip-link              Accessibility skip link
Reveal system           .reveal, .reveal-text
Hero                    .hero-section, .hero-title, .hero-stack
Manifesto               .manifesto-section, .manifesto-title
Method                  .method-section, .method-row
Services                .services-section, .service-item
Packages                .packages-section, .package-card
Work                    .work-section, .work-card, .work-card-shape
About                   .about-section, .about-roles
Engine                  .engine-section, .engine-node, .engine-center, .engine-ring
Insights                .insights-section, .insight-item
Contact                 .contact-section, .contact-layout
Lead form               .lead-form, .form-grid
Footer                  .site-footer, .footer-nav
Sidebar rails           .site-sidebar, .admin-rail (+ collapsed states)
Logo intro              .logo-intro, logoIntroIn
Inner pages             .inner-page, .inner-page-header
Case study page         .case-page, .case-page-hero, .case-page-sticky
Article page            .article-page, .article-header, .article-cta
Admin console           .admin-* (tables, forms, stat cards, dashboard groups)
404                     Reuses hero-title + hero-deck
Responsive              @media breakpoints at 1024px, 900px, 768px, 640px, 480px
```

## Icons

Lucide React (`lucide-react`). No emoji as icons. Key icons used: `ArrowUpRight`,
`ArrowDown`, `ArrowLeft`, `Menu`, `X`, `Send`, `CheckCircle2`, plus the admin
nav set (`LayoutDashboard`, `FileText`, `Briefcase`, `Package`, `Layers`, `Image`, `Inbox`).

## Accessibility

- Semantic HTML5 landmarks (`header`, `nav`, `main`, `footer`, `article`, `section`)
- Proper heading hierarchy (one `<h1>` per page)
- `aria-label` on icon-only buttons (collapsed rails expose tooltips)
- `aria-labelledby` on all sections
- Skip-to-content link
- `:focus-visible` ring on all interactive elements
- `prefers-reduced-motion` fully respected
- Minimum touch target 44×44px on mobile menu button
- Contrast: measured 7.25–17.4 across the site (all ≥ 4.5:1 WCAG AA)
