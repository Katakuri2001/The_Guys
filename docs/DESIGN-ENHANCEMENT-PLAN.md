# Design Enhancement Plan — The Guys (aurevia)

**Date:** 2026-11-14
**Scope:** Public marketing site (admin CMS excluded — internal tooling, English-only by spec)
**Method:** Code inspection of `src/` + `globals.css` design tokens + `ui-ux-pro-max` design-intelligence search. No screenshots were viewable in this environment (image input unsupported), so recommendations are derived from the implemented markup/styles and the established design system, not from rendered output. Validate visually before shipping.

## 1. Current design language (what we have)

- **Palette (authoritative):** paper `#F9F9F9`, ink/charcoal `#1A1A1A`, bronze accent `#C88E55` (+ soft `#D6A274`, ink `#9A6528`). Burgundy tokens retained but remapped to warm bronze-ink. No purple/blue gradients.
- **Typography:** display = Bodoni Moda (serif, italic bronze emphasis), UI = Jost (sans), Myanmar = Pyidaungsu. Fluid type via `clamp()`. Uppercase headings, tight letter-spacing.
- **Surfaces:** "Liquid glass" — translucent white panels with backdrop-blur, bronze hairlines, soft shadows. Glass surface / strong / control variants.
- **Motion:** GSAP + CSS transitions; `--duration-*` scale (fast 200ms → hero 1600ms); `prefers-reduced-motion` honored globally (durations → 0, transforms neutralized, reveal opacity gate kept).
- **Layout:** 8px spacing scale, `--container-width` 92rem, rail sidebar (desktop, collapsible), bottom dock (mobile), `overflow-x: hidden`.
- **A11y baseline:** skip link, `:focus-visible` 2px bronze ring, `aria-hidden` on decorative SVGs, semantic landmarks, role="switch" featured toggle.

## 2. Strengths to preserve

1. Cohesive, distinctive brand voice (editorial serif + bronze, no generic AI-purple).
2. Token-driven theming — all colors/spacing/easing centralized in `globals.css` `:root` + `@theme`.
3. Reduced-motion support is first-class (global media query).
4. Liquid-glass surfaces are consistent across public + admin.
5. Bilingual (EN/MY) with Myanmar-script typography overrides.
6. Focus rings present (`:focus-visible`), skip link present.

## 3. Gaps & opportunities (prioritized)

### P0 — Accessibility (CRITICAL)
1. **Icon-only buttons need labels.** Rail toggle, mobile drawer scrim, media overlay actions (admin) — verify every icon-only control has `aria-label`. Public site-sidebar toggle already labels; double-check all.
2. **Touch targets.** Admin icon buttons are 36×36px (`.admin-icon-btn` width/height 36px) — below the 44×44px minimum. Public `.btn` padding gives ≥44px; verify `.glass-control` buttons on mobile dock.
3. **Contrast.** `--color-foreground-soft: #78716C` on paper `#F9F9F9` — check 4.5:1 for small text. `--color-foreground-muted: #57534E` clears 4.5:1 (noted in CSS). Audit all `text-foreground-soft` usages.
4. **Focus not obscured.** Sticky bottom mobile dock + fixed glass rail must not cover focused elements. Add `scroll-margin-top`/`scroll-padding` for anchor targets.
5. **Keyboard traps.** Mobile drawer: ensure Escape closes and focus returns to trigger; verify focus restoration in `site-sidebar.tsx`.

### P1 — Touch & interaction (CRITICAL)
6. **Loading feedback.** Lead form submit shows "Sending…" text but no spinner/disabled-while-pending beyond button text. Add `aria-busy` + disabled state + spinner.
7. **Hover-only reliance.** `.glass-card--interactive:hover` lifts card; ensure equivalent focus-visible treatment (already has `:focus-within` border). Mobile has no hover — verify tap feedback.
8. **Instant state changes.** Rail collapse transition 400ms is fine; ensure `prefers-reduced-motion` disables it (global rule covers duration).

### P2 — Performance (HIGH)
9. **Images.** `<img>` (not `next/image`) used in 11+ places (eslint warnings). Convert to `next/image` with proper `sizes` for LCP/CLS. Priority: hero logo, case-study covers, media grid.
10. **Fonts.** `next/font/google` fetches at build time (hardening note). Self-host Bodoni Moda + Jost from `public/fonts/` (ttf already present) for reproducible builds.
11. **CLS.** Reserve space for images (width/height or aspect-ratio). Media preview uses `padding-top: 75%` (good). Verify hero/logo dimensions.
12. **Bundle.** Check for unused heavy deps; GSAP is large — ensure only needed plugins imported.

### P3 — Style & visual polish (HIGH)
13. **Inconsistent border-radius.** Mix of `rounded-xl`, `rounded-2xl`, `rounded-full`, and `0` (admin buttons `border-radius: 0`). Standardize: cards 1rem, buttons 0 (sharp, on-brand), pills 999px.
14. **Shadow scale.** Single `--glass-shadow` value; add a 3-step shadow scale (sm/md/lg) for depth hierarchy.
15. **Icon set.** Lucide is used; ensure no emoji anywhere (grep confirmed none in JSX except data). Good.
16. **Empty states.** Admin empty states exist; public site (e.g., no insights) — verify not-found page styling.

### P4 — Typography & color (MEDIUM)
17. **Type scale.** Fluid `clamp()` is good. Ensure body text ≥16px (it is). Line-height 1.75 for body, 1.08 for headings — good.
18. **Color tokens.** `--color-burgundy` is mislabeled (it's bronze-ink `#9A6528`). Rename to `--color-bronze-ink` for clarity (breaking but cosmetic). Or keep alias.
19. **Dark mode.** Site is light-only (`color-scheme: light`). Consider a dark variant? Not required; if added, needs full token audit. Defer unless requested.

### P5 — Animation (MEDIUM)
20. **Scroll-triggered reveals** use IntersectionObserver + CSS. Ensure `prefers-reduced-motion` disables transforms (done) but opacity fade kept instant. Good.
21. **Stagger timing.** `.reveal-text:nth-of-type(2/3)` delays 140/280ms. Verify not too slow on mobile.
22. **Magnetic hover** (`.magnetic`) — ensure reduced-motion disables transform.
23. **GSAP choreography** on hero — ensure it pauses when offscreen and cleans up on unmount (memory leak risk).

### P6 — Forms & feedback (MEDIUM)
24. **Lead form.** Labels are visible (good). Error shown at top via `t("form.error")` — move error inline near the failing field. Add field-level validation messages.
25. **Honeypot** field — ensure `aria-hidden` + `tabindex="-1"` + visually hidden (it may be). Verify.
26. **Success state.** "Signal received." replaces form — good, but add a "send another" reset.

### P7 — Navigation (HIGH)
27. **Predictable back.** Case study / insight pages have "All work"/"Back to home" — verify `router.back()` vs link consistency.
28. **Deep linking.** Scroll-spy updates URL hash? Currently `id={`section-${slug}`}`. Consider syncing active section to URL hash for shareability. (Low priority.)
29. **Bottom nav ≤5.** Mobile dock — verify item count ≤5.

### P8 — Responsive (HIGH)
30. **Breakpoints.** Tailwind default (sm 640, md 768, lg 1024, xl 1280). Rail switches at 1024. Verify no horizontal scroll at 375px (overflow-x: hidden on body masks it — find root cause instead).
31. **Container padding.** `--container-padding: 2rem` (32px) — on 375px that's 64px of horizontal padding, ~17% of width. Reduce to 1rem on mobile.
32. **Touch targets on mobile dock.** Verify ≥44px.

## 4. Recommended enhancement roadmap (phased)

### Phase A — Quick wins (1–2 days, no structural change)
- Fix `--container-padding` to 1rem below 640px (media query) — biggest mobile UX win.
- Add `scroll-margin-top` to section anchors for sticky-nav clearance.
- Convert "Call"/"Email" labels and other newly-extracted i18n strings (done).
- Add `aria-busy` + disabled state to lead form submit.
- Verify/enforce 44px touch targets on admin icon buttons and mobile dock.
- Add `loading="lazy"` + dimensions to below-fold images.

### Phase B — Polish pass (3–5 days)
- Convert `<img>` → `next/image` with `sizes` across public components (hero, work cards, media grid, footer logo).
- Self-host fonts (Bodoni Moda + Jost) from `public/fonts/`.
- Inline lead-form field errors; add "send another" reset.
- Standardize border-radius scale (document in design system).
- Add 3-step shadow scale tokens.
- Mobile drawer focus management (trap + restore).

### Phase C — Deeper (1–2 weeks, optional)
- Dark mode token set + toggle (full audit).
- GSAP cleanup audit (unmount, offscreen pause).
- Image optimization pipeline (WebP/AVIF via next/image).
- URL hash sync for scroll-spy.
- Admin i18n (if ever needed — currently out of scope).

## 5. Pre-delivery checklist (from ui-ux-pro-max)

- [ ] No emojis as icons (use SVG: Heroicons/Lucide) — verified none in JSX
- [ ] `cursor-pointer` on all clickable elements — verify custom buttons
- [ ] Hover states with smooth transitions (150–300ms) — verify `.glass-card`, `.btn`
- [ ] Light mode text contrast 4.5:1 minimum — audit `foreground-soft` usages
- [ ] Focus states visible for keyboard nav — `:focus-visible` present
- [ ] `prefers-reduced-motion` respected — global media query present
- [ ] Responsive: 375px, 768px, 1024px, 1440px — verify no horizontal scroll
- [ ] No content hidden behind fixed UI — scroll-margin + safe-area insets

## 6. Notes on ui-ux-pro-max search results

The design-system search suggested "Brutalism / pink+cyan" which does **not** match the established brand (charcoal + bronze on off-white). Recommendations above intentionally preserve the existing palette and typography per the spec's canonical colors. Only structural/UX guidance from the search (accessibility, touch targets, focus, reduced motion, responsive) is adopted; the style/color/font suggestions are discarded in favor of the brand's existing editorial-glass direction.

## 7. Next step

Pick a phase (A/B/C) and I'll implement it with TDD + verification gates. Phase A is the highest ROI and lowest risk.
