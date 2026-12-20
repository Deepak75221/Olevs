import type { ChapterId } from './siteContent';

/**
 * The film is video 01 (10 s, 24 fps). Its six shots map one-to-one onto the
 * narrative, and every shot starts on a keyframe:
 *
 *   A   0–34   watch on dark rock           → hero
 *   B  35–73   dial macro, moon phase       → dial
 *   C  74–118  crystal lifts off the case   → into the architecture
 *   D 119–153  movement macro               → movement
 *   E 154–191  crown and case profile       → case + bracelet
 *   F 192–239  water splash, then end card  → durability, final
 *
 * From frame ~200 the source burns in a logo card at the top of the frame.
 * Shot F is always framed (zoom + fy) so that band stays outside the viewport;
 * the site sets its own crisp wordmark instead.
 */
export const SHOTS = {
  hero: [0, 34],
  dial: [35, 73],
  crystal: [74, 118],
  movement: [119, 153],
  case: [154, 191],
  water: [192, 239],
} as const;

export interface FilmState {
  /** Source frame, fractional values cross-dissolve between neighbours. */
  frame: number;
  /** Screen position of the focal point, as fractions of the viewport. */
  x: number;
  cy: number;
  /** Focal point inside the source frame (0..1). */
  fx: number;
  fy: number;
  /** 1 = frame height equals viewport height (wide) or covers it (narrow). */
  zoom: number;
  /** Degrees. Used sparingly for the movement macro. */
  rot: number;
  alpha: number;
  /** Mixes the page tone from near-black (0) to deep cinematic blue (1). */
  blue: number;
  /** Position of the specular sweep across the frame, -1 = off. */
  sheen: number;
  /** Legibility scrim for text laid over the film (narrow layout). */
  scrimTop: number;
  scrimBottom: number;
}

export type FilmKey = { at: number } & Partial<FilmState> & {
  /** Overrides for the narrow, full-bleed layout. */
  narrow?: Partial<FilmState>;
};

export const FILM_DEFAULTS: FilmState = {
  frame: 0,
  x: 0.5,
  cy: 0.5,
  fx: 0.5,
  fy: 0.5,
  zoom: 1,
  rot: 0,
  alpha: 1,
  blue: 0.3,
  sheen: -1,
  scrimTop: 0,
  scrimBottom: 0,
};

/**
 * One track per chapter. `at` is chapter progress while its stage is pinned
 * (section top at viewport top → section bottom at viewport bottom). Between
 * chapters, the 100vh "page turn" interpolates from one track's last key to
 * the next track's first key, so cuts in the source become slow dissolves.
 */
export const filmTracks: Record<ChapterId, FilmKey[]> = {
  hero: [
    { at: 0, frame: 0, x: 0.7, cy: 0.5, fy: 0.47, zoom: 1.72, blue: 0.6, narrow: { x: 0.5, cy: 0.36, zoom: 1.18, scrimBottom: 0.9, scrimTop: 0.35 } },
    { at: 1, frame: 34, zoom: 2.0, cy: 0.47, narrow: { zoom: 1.42, cy: 0.38 } },
  ],
  dial: [
    { at: 0, frame: 35, x: 0.33, fy: 0.5, zoom: 1.06, blue: 0.25, narrow: { x: 0.5, cy: 0.42, zoom: 1.02, scrimTop: 0.6, scrimBottom: 0.95 } },
    { at: 1, frame: 73, zoom: 1.38, narrow: { zoom: 1.28 } },
  ],
  craftsmanship: [
    { at: 0, frame: 74, x: 0.5, fy: 0.42, zoom: 1.12, blue: 0.15, narrow: { cy: 0.5, zoom: 1.05, scrimTop: 0.4, scrimBottom: 0.4 } },
    { at: 0.17, frame: 118, zoom: 1.22, alpha: 1, narrow: { zoom: 1.12 } },
    { at: 0.27, alpha: 0.1, zoom: 1.32, narrow: { alpha: 0.08 } },
    { at: 0.8, frame: 118, alpha: 0.1, fy: 0.5 },
    { at: 0.82, frame: 119, zoom: 1.6, narrow: { zoom: 1.4 } },
    { at: 1, alpha: 1, zoom: 1.4, blue: 0, narrow: { zoom: 1.2, scrimTop: 0, scrimBottom: 0.6 } },
  ],
  movement: [
    { at: 0, frame: 120, x: 0.5, fy: 0.5, zoom: 1.4, blue: 0, narrow: { zoom: 1.2, scrimBottom: 0.75 } },
    { at: 1, frame: 153, zoom: 1.75, rot: 3, narrow: { zoom: 1.55 } },
  ],
  materials: [
    { at: 0, frame: 154, x: 0.36, fx: 0.52, fy: 0.46, zoom: 1.24, rot: 0, blue: 0.55, sheen: 0, narrow: { x: 0.5, cy: 0.4, zoom: 1.08, scrimBottom: 0.95 } },
    { at: 1, frame: 191, zoom: 1.42, sheen: 1, narrow: { zoom: 1.26 } },
  ],
  durability: [
    { at: 0, frame: 192, x: 0.7, fy: 0.6, zoom: 1.32, blue: 1, sheen: -1, narrow: { x: 0.5, fy: 0.62, cy: 0.4, zoom: 1.36, scrimTop: 0.3, scrimBottom: 0.95 } },
    { at: 1, frame: 222, zoom: 1.4, narrow: { zoom: 1.42 } },
  ],
  discover: [
    { at: 0, frame: 224, x: 0.5, cy: 0.34, fy: 0.6, zoom: 1.36, blue: 0.9, narrow: { cy: 0.36, zoom: 1.4, scrimTop: 0.25, scrimBottom: 0.95 } },
    { at: 1, frame: 239, zoom: 1.32, narrow: { zoom: 1.36 } },
  ],
};
