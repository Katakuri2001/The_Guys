# Implementation Plan — TheGuys Redesign

> **ARCHIVED (2026-10-27).** This was the original redesign plan. Its burgundy /
> coffee / gold palette and Space Grotesk / DM Serif typography are **superseded**
> by the LIGHT EDITORIAL system documented in `docs/DESIGN-SYSTEM.md`. All phases
> below have since been completed or replaced. Kept for historical context only.

## Status
- [x] Phase 1 (Inspection): COMPLETE
- [x] Phase 2 (UI/UX Pro Max): COMPLETE — design direction established
- [x] Phase 3-4 (Design System): COMPLETE — superseded and implemented as the light editorial system
- [x] Phase 5 (Liquid Glass): COMPLETE — implemented for public/admin floating chrome and glass surfaces
- [x] Phase 6 (Collapsible Sidebar): COMPLETE — public navbar rail and persistent admin sidebar implemented
- [x] Phase 7 (Public Website): COMPLETE — homepage, work, insights, article, case-study, and 404 routes implemented
- [x] Phase 8 (Visual Backgrounds): COMPLETE — editorial hero/grid and campaign imagery implemented
- [x] Phase 9 (Scroll Animations): COMPLETE — reveal and IntersectionObserver behavior implemented
- [x] Phase 10 (Hover/Interactions): COMPLETE — buttons, links, cards, navigation, and reduced-motion states implemented
- [x] Phase 11 (Bilingual): COMPLETE — English/Myanmar switching and persistence preserved
- [x] Phase 12-16 (Admin Dashboard): COMPLETE — dashboard, login, posts, case studies, media, leads, packages, and services implemented
- [x] Phase 17 (Database/API): COMPLETE — D1-backed public/admin APIs and lead submission implemented
- [ ] Phase 18-25 (Testing/QA): NOT COMPLETE — validation is partial and lint/build follow-up remains

### Quality Gate Verification
- [x] `npm run typecheck` — passes
- [x] `npm run lint` — passes with 0 errors and 16 warnings
- [x] `npm run build` — passes
- [x] Production build generates the homepage, public inner routes, admin routes, and APIs
- [ ] All existing routes manually verified with HTTP 200 responses
- [ ] Sidebar expand/collapse and persistence manually verified
- [ ] Language switching manually verified
- [ ] Contact form submission manually verified end-to-end
- [ ] Admin login and CRUD flows manually verified end-to-end

## Design Decisions (from UI/UX Pro Max + user requirements)

### Color Palette (REQUIRED — user specified, overrides skill defaults)
| Token | Value | Role |
|---|---|---|
| --color-burgundy | #6F1D1B | Dramatic section transitions, selected surfaces |
| --color-gold | #BB9457 | Interactions, active nav, important actions |
| --color-coffee | #432818 | Primary dark foundation |
| --color-brown | #99582A | Image treatments, secondary surfaces |
| --color-pale-gold | #FFE6A7 | Readable highlights, lighter moments |

### Typography (preserved from existing)
- Space Grotesk (display/body)
- DM Serif Display (editorial accents)
- Pyidaungsu + Noto Sans Myanmar (Myanmar)

### Pattern
- Scroll-Triggered Storytelling (from UI/UX Pro Max)
- Glassmorphism for sidebar + floating controls (blur 10-20px, rgba 10-30%)

## File Changes Required

### Core design system
- `src/app/globals.css` — Replace amber tokens with burgundy/gold/brown; add glass utilities; add sidebar styles; update all component colors

### Navigation
- `src/components/site-header.tsx` → Replace with `src/components/site-sidebar.tsx` (collapsible glass sidebar)
- `src/app/layout.tsx` — Use sidebar instead of header; add sidebar wrapper

### Public pages (all client-rendered, use locale JSON)
- `src/app/page.tsx` — Homepage: cinematic hero, manifesto, method, services, work, about, engine, insights, contact
- `src/app/work/page.tsx` — Work listing: large asymmetric project cards
- `src/app/work/[slug]/case-study-view.tsx` — Immersive case study
- `src/app/insights/page.tsx` — Editorial insights listing
- `src/app/insights/[slug]/post-view.tsx` — Article detail
- `src/app/not-found.tsx` — 404

### Admin (full CMS — currently stubs)
- `src/app/admin/layout.tsx` — Admin shell with collapsible sidebar
- `src/app/admin/page.tsx` — Dashboard overview (real data)
- `src/app/admin/login/page.tsx` — Login form
- `src/app/admin/content/page.tsx` — Posts CRUD
- `src/app/admin/case-studies/page.tsx` — Case studies CRUD
- `src/app/admin/media/page.tsx` — Media library
- `src/app/admin/leads/page.tsx` — Lead inbox

### New components
- `src/components/site-sidebar.tsx` — Public collapsible glass sidebar
- `src/components/admin-sidebar.tsx` — Admin collapsible sidebar
- `src/components/glass-panel.tsx` — Reusable glass surface
- `src/components/campaign-image.tsx` — Optimized campaign image with fallback

## Quality Gates
- `npm run typecheck` — must pass
- `npm run lint` — 0 errors
- `npm run build` — must pass
- All existing routes return 200
- Sidebar expand/collapse + persistence works
- Language switching works (EN/My)
- Contact form submits through real API
- Admin login + CRUD works