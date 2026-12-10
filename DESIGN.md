# BVP Optica — design system (2026 overhaul)

Concept: **light, refracted.** Void black stage, ink-purple depth, one violet accent, white type. The brand palette is fixed; everything else is a tint of it.

## Tokens (src/app/globals.css `@theme`)
- Colour: `void #000`, `ink #120339`, `ink-deep #0a0222`, `ink-raised #1c0a4d`, `violet #A48FF5`, `violet-soft #c9bcfa`, `violet-deep #6f56d6`, `paper #fff`, `mist #d8d1f2` (body on dark), `fog #9a90c4` (meta). No pink, no gradients across hues, no other accent.
- Type: `font-display` Bricolage Grotesque (headlines), `font-body` Geist, `font-mono` Geist Mono (labels, dates, eyebrows). Classes: `.h-hero .h-display .h-title .lede .eyebrow .tnum`.
- Layout: `.wrap` (max 96rem, `--gutter` padding). Radius `--radius-card` 20px, buttons pill. One card style: `border border-white/10 bg-ink/70`, hover lifts 4px and border goes `violet/50`.
- Links: `.link-draw` (underline draws on hover). Rules: `.rule`.

## Motion (GSAP + ScrollTrigger + SplitText, Lenis for scroll, three.js for 3D)
- Lenis is mounted by `components/layout/Chrome.tsx` for site routes. Never call `scrollTo` on window for smooth scroll — use `useLenis()`.
- All GSAP lives in `useGSAP` with a `scope` ref, inside `gsap.matchMedia()` gated on `(prefers-reduced-motion: no-preference)`. Import only from `@/lib/motion/gsap`.
- Primitives: `Reveal` (rise-in block, or `stagger` children), `SplitHeading` (masked line reveal), `Marquee`, `Button`/`ButtonLink`.
- Pinned/scroll-jacked moments are rare: one per page at most. Home has the horizontal pinned `Benefits` and the scrubbed manifesto.
- Hover: pointer answers on every link/card/button (lift 1–4px, underline draw, arrow swap). Press = scale .97. No tilt.
- 3D: at most one live WebGL canvas per page. Home owns `components/three/HomeStage`. Load with `dynamic(..., {ssr:false})`, cap dpr 1.5, static fallback when reduced motion / no WebGL.
- Content is visible without JS; hiding is done by the `.js` class set in `<head>` only when motion is allowed.

## Rules
- Pattern to copy: `src/components/home/*` and `src/app/page.tsx` (server component loads data, client component animates).
- Pages are `<section>`s inside `<main>`; chrome (Navbar, Footer) comes from layout. Do not render footers or navs in pages.
- Headings name things; buttons are verb + object; sentence case; no emoji icons; no invented stats.
- Sections have a clear h2 first; transparent sections only where the home canvas shows (home only). Elsewhere use solid `bg-void` / `bg-ink` / `bg-ink-deep`.
- Mobile first: single column at 390px, tap targets ≥ 44px, no horizontal overflow. Pinned/horizontal scroll only from `md` up.

## Bling layer (required — the user rejected the plain look twice)
The site must feel rich: purple glow, glass, light. Flat black blocks and plain bordered boxes are bugs.
- **Backdrop:** `components/layout/Ambient.tsx` paints drifting violet/pink glows + stars behind every site page. Sections should be **transparent** (or semi-transparent gradients) so it shows. Never use opaque `bg-void`/`bg-black` section fills; avoid hard colour seams between sections. Layer `.glow-top/.glow-mid/.glow-corner` inside sections for local light.
- **Cards:** every card/tile/panel uses `.card` (glass gradient, live conic gradient rim on hover, cursor spotlight fed by `components/ui/Spotlight.tsx`). Add `.card-lift` on linked/interactive cards. Do not put `bg-*`/`border-*` utilities on a `.card` (they override it). Use `overflow-hidden` + an inner rounded wrapper for images inside cards.
- **Image frames:** photos sit in a `.card p-2` frame with an inner `rounded-[14px] overflow-hidden`, optional blurred radial glow behind (`absolute -inset-6 blur-2xl` violet→pink radial). Hover: image scale 1.04.
- **Icons:** `.icon-tile` (gradient squircle with glow) with lucide icons at `strokeWidth={1.6}`.
- **Numerals:** big numbers use `.text-spectrum` + `.glow-text`; decorative `.num-ghost` outline numerals behind card content.
- **Chips/pills/badges:** `border-violet/30 bg-violet/[0.08] shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]`; active state gradient fill.
- **Headings:** one `.text-spectrum` key word per major heading.
- **Lists/rows:** hover sweeps a gradient band in from the left (see `components/home/EventsRail.tsx`).
- **Motion:** every section's content rises in (Reveal / stagger) once; nothing stays invisible. Pins are created synchronously inside `useGSAP` (never after an async await), with `refreshPriority` so triggers below measure correctly.
