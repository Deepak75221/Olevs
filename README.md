# OLEVS — cinematic scroll site

React 19 · TypeScript · Vite · Tailwind CSS 4 · Lenis · GSAP ScrollTrigger. Frontend only.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run assets -- /path/to/olevs_cinematic_assets   # regenerate public/media
```

## How it works

```
wheel / touch
  → Lenis (smooth native scroll, driven by the GSAP ticker)
  → ScrollTrigger.update
  → per chapter: pinned range (top/top → bottom/bottom)
  → CinematicTimeline.sample(scrollY)  — pure function → FilmState
  → FilmRenderer.draw() on one fixed <canvas>  (only when state changed)
  + scrubbed GSAP timelines per chapter for typography and the exploded view
```

* **The film** is video 01 exported as an image sequence (`public/media/film`).
  Canvas sequences scrub precisely in both directions on every browser,
  including iOS Safari, where `video.currentTime` seeking is unreliable.
  Fractional frames cross-dissolve, so shot cuts become slow dissolves during
  the page turns between chapters.
* **Keyframe tracks** for the camera (frame, framing, zoom, tone, sheen,
  scrims) live in `src/data/filmTimeline.ts`, one track per chapter, with
  `narrow` overrides for the full-bleed phone layout.
* **Chapters** are tall sections with a CSS `position: sticky` stage. No
  ScrollTrigger pinning, so no pin spacers or reflow.
* **No React state changes on scroll.** Scroll work runs on the GSAP ticker
  and refs; active-chapter highlighting sets `aria-current` directly.

## Layouts

`(min-width: 1024px) and (min-aspect-ratio: 1/1)` is the **wide** layout:
the portrait film travels across an editorial split layout, with a chapter
rail. Everything else (phones, portrait tablets) is **narrow**: the film is
full-bleed and text sits on scrims. The same query appears in
`src/data/breakpoints.ts`, the `wide:` Tailwind variant (`styles/tokens.css`)
and the preload links in `index.html`. Keep the three in sync.

## Assets: what is used and why

| Asset | Use |
| --- | --- |
| `videos/01-main-cinematic-watch.mp4` | The whole film. Its six shots map to the chapters (see `filmTimeline.ts`). |
| `images/exploded/01-exploded-architecture-reference.png` | Sliced into seven alpha layers for chapter 03; baked title and labels removed and reset as live text. |
| `frames/*`, `images/storyboards/*` | Reference only. |
| `videos/02-secondary-cinematic-watch.mp4` | **Not used.** It shows a different watch (gold dial, black notched bezel, gold-striped bracelet). |
| `images/product/01-watch-reference.webp` | **Not used.** Also a different variant (black bezel, Roman numerals). |

Known issues in the source film, worth fixing at the source:

* A burned-in logo card appears from ~8.33 s; the camera frames it out.
* The dial shot shows the wordmark doubled ("OLEVS OLEVS"), a generation
  artifact visible in chapter 02.
* A sparkle watermark sits bottom-right in every frame. It has not been
  removed; export a clean master if your licence allows.
* The exploded view is 554 × 237 px. It is upscaled 3× and reads well at
  the sizes used, but a high-resolution or layered source would be sharper.

## Before launch

* `discover.ctaHref` in `src/data/siteContent.ts` points to the brand home
  page; replace it with the product page.
* No logo file was supplied; the wordmark is typeset in Bodoni Moda. Swap in
  the vector logo when available.
* Copy only states what the assets show or label. Add calibre, water
  resistance or other specifications only from verified product data.

## Performance

* Desktop sequence 240 frames (~8.6 MB), mobile 120 frames at 540 px
  (~3.2 MB). Frames load coarse-to-fine (every 16th first), so the whole film
  scrubs after a few hundred KB; Save-Data and 2G/3G stop at coarser strides.
* First frame preloaded per layout with `fetchpriority="high"`.
* Canvas DPR capped at 1.5; redraws only when the film state changes.
* `ScrollTrigger.config({ ignoreMobileResize: true })` and an `lvh` canvas
  avoid work when mobile browser chrome moves.
* Motion code (GSAP + Lenis) is a separate cached chunk.

## Accessibility

* Semantic sections with headings; skip link; keyboard-reachable navigation;
  modal menu with focus trap and Escape; gold `:focus-visible` rings.
* The canvas is decorative (`aria-hidden`); each chapter carries a
  text description of its footage, and the exploded view has an accessible
  label plus an ordered list of parts.
* **Reduced motion:** no Lenis, no canvas, no frame downloads, no scrubbed
  animation. Chapters collapse to normal flow, each with a still image.
