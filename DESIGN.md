# BVP Optica design system

Concept: **dark, cut and polished.** Everything is dark; everything catches light. Bling comes from optics: ray-traced cut stones, metal lettering, plates with polished edges, dichroic silk. Serious, precise, very rich.

The owner has rejected: plain/minimal, bordered-box grids, bright flat poster colours, stickers/tickets, starfields and space imagery, anything that looks AI-templated.

## Tokens (`src/app/globals.css`)
- Colour: `ink-deep` page, `ink`, `ink-raised`, `violet`, `violet-soft`, `violet-deep`, `pink`, `pink-soft`, `paper`, `mist` (secondary text), `line`. Large areas are always dark. Violet, white and pink appear only as light on something. No new hues.
- Type: Archivo (`font-display`, `.d1 .d2 .d3 .d4`), Instrument Sans (body), `.lede`, `.tnum`. Sentence case. No mono, no uppercase labels, no eyebrows above headings, no 01/02 numbering.
- `.wrap` for page width. Corners are round: cards 1.5rem and up, bars and buttons full.

## Material kit
- `<Type lines={[...]} as="h1" className="d1" now share={0.7} />` (`components/kit/Type`): metal lettering, letters open up, reflection slides on scroll, mouse lights it. Use for every section heading. `now` = page-open (hero only). Lines are hand-broken; keep them short so they are large on phones.
- `.metal.lit` on a plain element: the same metal for short static text (d3 and up).
- `.plate.lit`: the only card. Dark face, polished rim, moving glare. Do not add bg/border/shadow. Image inside: child `.plate-img`.
- `.lit` registers any element with the lamp (`components/optics/Lamp`), which supplies `--lx --ly`. Mouse on desktop, scroll on touch. Never write your own spotlight.
- `<Gem cuts={["brilliant","crystal"]} handle={ref} className="size-..." />` (`components/optics/Gem`), handle `{cut(f), turn(y,x)}`. Cuts: brilliant emerald crystal octahedron prism rose. At most one on screen at a time, square box.
- `<Interference mode handle />`: full-bleed light patterns 0 to 5 (Newton rings, double slit, Airy, grating, caustics, moire).
- `Silk` is already behind every site page. Sections stay **transparent**; use dark translucent gradients only where text needs them.
- `<Enter how="rise|wipe" each={0.08} now>` for text blocks. `ButtonLink`/`Button` tones `light | violet | line`.

## Motion
- GSAP only, imported from `@/lib/motion/gsap`, inside `useGSAP` with a scope, inside `gsap.matchMedia()` keyed on `MOTION`, `DESKTOP_MOTION`, `HOVER_MOTION`. Wait for the page transition with `whenRevealed(fn)` for page-open intros.
- Each page gets one signature scroll-driven set piece plus scrubbed detail in every section. Do not repeat a set piece another page has. Fades alone are not enough.
- Scrub from transforms, opacity and clip-path only. Prefer `position: sticky` in a tall parent over ScrollTrigger `pin`. No ScrollTrigger `snap`.
- **Phones get their own choreography**, not a disabled one: sensible sizes, vertical layouts, touch-friendly, never horizontal overflow. Tall sticky sections use `svh`.
- Reduced motion: everything visible and static (`motion-reduce:` / matchMedia). Content is visible without JS.
- One easing family: `expo.out`, `power3.inOut`. No bounce, no elastic.

## Copy
Plain, specific, sentence case. No invented facts or figures. No em dashes, no exclamation marks, no emoji.

## Light, glass and speed

- Background (`optics/silk-engine`): the film pattern is measured in page coordinates, so it never slips against the text. Lenis runs first in the GSAP ticker; anything drawn per frame must run after it.
- `.plate` is liquid glass drawn by that shader. Do not add blurred inset shadows, `backdrop-filter` or blend modes to it: they cost more than the glass does.
- three.js never loads up front. Mount WebGL through `load3d()` (`optics/load`) with a `near` element, pause it off screen, and let it drop its own resolution when frames run past 19 ms.
- Pointer (`cursor/`): a spot of white light that splits when it moves. Give a section or item a figure with `data-cursor="prism|slit|wave|figure|caustic|drag|layer|focus|ring|iris|lens"`. Buttons, links, photographs and headlines have one already.
- Footer (`layout/footer-light`): the pointer is the lamp and the logo's letters cast coloured shadows.
- `/links`: one beam in, one fibre per link. Colours come from `ray(i, n)`.
- Bars that float over content (navbar, filter tray) use `<LiquidGlass />` as their first child, inside a positioned, rounded parent. Chromium on desktop bends the live page through a displacement map; phones and other browsers get softened glass. A blend mode or filter anywhere above it in the tree cuts it off from the page, so keep those out of the bars. At most two on screen.
- Home hero (`home/lens`): the shader traces each ray through threaded tube walls, retaining rings, coated elements and a nine-blade iris. Reflections come from the baked studio (`optics/studio`), so light the studio, not the lens.
- Crystals (`optics/gem-engine`) pick their own resolution per device and remember it for the session.
- Team portraits change through a liquid drop (`team/lens-wipe`), topics on the home page through one focus ring (`home/FocusPull`).
- Share images (`lib/og`): `renderOgImage({ art, title, ... })` over a still of one of the site's own scenes, with the logo, Archivo metal title and Instrument Sans text. Give a new page an `opengraph-image.tsx`; do not set `images` in its metadata, or the file is ignored.
