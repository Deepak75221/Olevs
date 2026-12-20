import { ScrollTrigger } from './gsap';
import { FILM_DEFAULTS, filmTracks, type FilmKey, type FilmState } from '../data/filmTimeline';
import type { ChapterId } from '../data/siteContent';
import type { FilmLayout } from './filmRenderer';

/**
 * Scroll → film state.
 *
 * Each chapter is a tall section with a sticky stage. A ScrollTrigger per
 * chapter measures its pinned range (top/top → bottom/bottom). The film state
 * is a pure function of scroll position:
 *
 *   inside a chapter   sample that chapter's keyframe track at its progress
 *   between chapters   ease from one track's last key to the next's first key
 *
 * Being a pure function, it cannot drift, needs no React state, and is correct
 * after any jump (anchor links, refresh, resize).
 */

type ResolvedTrack = { at: number; state: FilmState }[];

const NUMERIC_KEYS = Object.keys(FILM_DEFAULTS) as (keyof FilmState)[];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Carry values forward key to key, and track to track, for one layout. */
export function resolveTracks(order: ChapterId[], layout: FilmLayout): Record<ChapterId, ResolvedTrack> {
  const out = {} as Record<ChapterId, ResolvedTrack>;
  let carry: FilmState = { ...FILM_DEFAULTS };
  for (const id of order) {
    out[id] = filmTracks[id].map((key: FilmKey) => {
      const { at, narrow, ...wide } = key;
      carry = { ...carry, ...wide, ...(layout === 'narrow' ? narrow : undefined) };
      return { at, state: { ...carry } };
    });
  }
  return out;
}

function lerpState(a: FilmState, b: FilmState, t: number, frameT: number, out: FilmState): FilmState {
  for (const k of NUMERIC_KEYS) {
    const tt = k === 'frame' ? frameT : t;
    out[k] = a[k] + (b[k] - a[k]) * tt;
  }
  // The sheen is "off" at -1: never interpolate through that sentinel.
  if (a.sheen < 0 || b.sheen < 0) out.sheen = t < 0.5 ? a.sheen : b.sheen;
  return out;
}

function sampleTrack(track: ResolvedTrack, p: number, out: FilmState): FilmState {
  const first = track[0]!;
  if (p <= first.at || track.length === 1) return Object.assign(out, first.state);
  for (let i = 1; i < track.length; i++) {
    const k1 = track[i]!;
    if (p <= k1.at) {
      const k0 = track[i - 1]!;
      const t = clamp01((p - k0.at) / (k1.at - k0.at || 1));
      // Frames advance linearly so scroll speed equals playback speed.
      return lerpState(k0.state, k1.state, easeSine(t), t, out);
    }
  }
  return Object.assign(out, track[track.length - 1]!.state);
}

export interface ChapterRange {
  id: ChapterId;
  trigger: ScrollTrigger;
}

export class CinematicTimeline {
  private tracks: Record<ChapterId, ResolvedTrack>;
  private readonly state: FilmState = { ...FILM_DEFAULTS };

  constructor(
    private readonly ranges: ChapterRange[],
    layout: FilmLayout,
  ) {
    this.tracks = resolveTracks(
      ranges.map((r) => r.id),
      layout,
    );
  }

  setLayout(layout: FilmLayout): void {
    this.tracks = resolveTracks(
      this.ranges.map((r) => r.id),
      layout,
    );
  }

  /** Film state for a scroll position. Returns a shared object; copy if kept. */
  sample(scrollY: number): FilmState {
    const { ranges, tracks, state } = this;
    for (let i = 0; i < ranges.length; i++) {
      const r = ranges[i]!;
      const { start, end } = r.trigger;
      if (scrollY <= end || i === ranges.length - 1) {
        if (scrollY >= start || i === 0) {
          const p = clamp01((scrollY - start) / (end - start || 1));
          return sampleTrack(tracks[r.id], p, state);
        }
        // In the page turn between the previous chapter and this one.
        const prev = ranges[i - 1]!;
        const from = tracks[prev.id];
        const to = tracks[r.id];
        const gap = start - prev.trigger.end || 1;
        const g = clamp01((scrollY - prev.trigger.end) / gap);
        return lerpState(from[from.length - 1]!.state, to[0]!.state, easeInOut(g), g, state);
      }
    }
    return state;
  }
}

/** Pinned range of a chapter section: matches the CSS sticky stage. */
export function createChapterTrigger(section: HTMLElement): ScrollTrigger {
  return ScrollTrigger.create({ trigger: section, start: 'top top', end: 'bottom bottom' });
}
