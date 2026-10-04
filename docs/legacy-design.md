# Design System: THE GUYS — Cinematic Marketing Agency

## 1. Visual Theme & Atmosphere

A dark, cinematic, editorial experience that feels like a film title sequence meets a premium creative studio. The atmosphere is confident, bold, and slightly rebellious — like a fashion editorial for the digital age. Every section should feel art-directed, with typography as the primary visual element. The design communicates: "We know marketing, but we don't look like everyone else."

**Density:** Gallery-airy with moments of cinematic intensity (3/10)
**Variance:** Offset asymmetric with editorial rhythm (7/10)
**Motion:** Cinematic choreography with perpetual micro-interactions (7/10)

## 2. Color Palette & Roles

- **Near-Black Canvas** (#0A0A0A) — Primary background surface, deep and cinematic
- **Charcoal Depth** (#141414) — Alternate section background, subtle layering
- **Warm Off-White** (#F5F2EB) — Primary text, warm and editorial
- **Muted Stone** (#8A8782) — Secondary text, descriptions, metadata
- **Whisper Gray** (#C9C6C0) — Tertiary text, subtle accents
- **Signal Amber** (#E8A33D) — Single accent for CTAs, active states, focus rings, key metrics. Warm, confident, cinematic — not generic tech purple/blue.
- **Amber Glow** (rgba(232, 163, 61, 0.15)) — Subtle accent backgrounds, hover states
- **Border Line** (rgba(201, 198, 192, 0.12)) — Structural lines, dividers

**Banned:** Purple gradients, blue/purple neon, rainbow gradients, generic AI gradients, pure black (#000000)

## 3. Typography Rules

- **Display:** Space Grotesk — Track-tight (-0.04em), weight-driven hierarchy, uppercase for headlines. Used for hero statements, section titles, campaign typography.
- **Editorial:** DM Serif Display — Italic accents, manifesto statements, pull quotes. Used sparingly for contrast and editorial sophistication.
- **Body:** Space Grotesk — Relaxed leading (1.7), max 65ch width, muted stone color for descriptions.
- **Banned:** Inter, Times New Roman, Georgia, Garamond, Palatino

**Typography Scale:**
- Hero: clamp(3.5rem, 10vw, 10rem) — Massive, cinematic, uppercase
- Section Title: clamp(2.5rem, 6vw, 5rem) — Bold, editorial
- Subsection: clamp(1.5rem, 3vw, 2.5rem) — Clear hierarchy
- Body: 1rem–1.125rem — Readable, relaxed
- Label: 0.6875rem–0.75rem — Uppercase, letter-spaced, metadata

## 4. Component Stylings

* **Buttons:** Flat, no outer glow. Sharp corners (border-radius: 0). Amber fill for primary, ghost/outline for secondary. Tactile -1px translate on active. Arrow icon slides on hover.
* **Cards:** Used ONLY when elevation communicates hierarchy. Sharp corners or minimal radius (2px). Border-only definition, no heavy shadows. No glassmorphism.
* **Inputs:** Label above input, underline-only style (no boxes). Focus ring in amber. Error text below in muted red.
* **Navigation:** Fixed header, transparent → frosted glass on scroll. Minimal, typographic. Mobile: full-screen overlay menu.
* **Links:** Arrow icon with gap expansion on hover. Amber color on hover.

## 5. Layout Principles

- **Asymmetric editorial layout** — No centered hero. Left-aligned with generous negative space.
- **Typography as composition** — Large statements, dramatic line breaks, text interacting with visual space.
- **Section continuity** — Sections flow into each other with overlapping elements, not isolated cards.
- **Max-width containment** — 80rem centered, generous padding.
- **No 3-column equal card grids** — Use asymmetric grids, editorial lists, horizontal scroll.
- **Mobile-first collapse** — All multi-column layouts collapse to single column below 768px.

## 6. Motion & Interaction

- **Entrance:** Opacity + transform + clip-path mask reveals. Staggered cascade delays.
- **Typography:** Line reveals, word reveals. Masked text animation.
- **Images:** Scale on hover, clip-path reveals, subtle parallax.
- **Buttons:** Magnetic movement, arrow slide, underline transitions.
- **Scroll:** IntersectionObserver-driven reveals. Subtle parallax on key visual elements.
- **Performance:** Transform/opacity only. GPU-friendly. requestAnimationFrame for scroll handlers.
- **Reduced motion:** All animations disabled, instant reveals.

## 7. Anti-Patterns (Banned)

- No emojis anywhere
- No Inter font
- No generic serif fonts (Times New Roman, Georgia, Garamond)
- No pure black (#000000) — use #0A0A0A
- No neon/outer glow shadows
- No oversaturated accents — amber only, saturation < 80%
- No excessive gradient text on large headers
- No custom mouse cursors
- No overlapping elements — clean spatial separation always
- No 3-column equal card layouts
- No generic names ("John Doe", "Acme", "Nexus")
- No fake round numbers (99.99%, 50%)
- No fabricated data or statistics
- No AI copywriting clichés ("Elevate", "Seamless", "Unleash", "Next-Gen")
- No filler UI text: "Scroll to explore", "Swipe down", scroll arrows
- No glassmorphism overload
- No purple/blue gradients
- No generic SaaS template aesthetics
