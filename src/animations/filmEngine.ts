import { gsap, ScrollTrigger } from './gsap';
import { CinematicTimeline, createChapterTrigger, type ChapterRange } from './cinematicTimeline';
import { FilmRenderer, type FilmLayout } from './filmRenderer';
import { FrameSequence } from './frameSequence';
import { FILM_WIDE_QUERY } from '../data/breakpoints';
import { filmSequences, SOURCE_FRAMES } from '../data/media';
import type { FilmState } from '../data/filmTimeline';
import type { ChapterId } from '../data/siteContent';

export const FILM_READY_EVENT = 'olevs:film-ready';
let filmReady = false;

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

function finestStride(step: number): number {
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (conn?.saveData || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') return step * 4;
  if (conn?.effectiveType === '3g') return step * 2;
  return step;
}

function sameState(a: FilmState, b: FilmState): boolean {
  return (
    Math.abs(a.frame - b.frame) < 0.002 &&
    Math.abs(a.zoom - b.zoom) < 0.0005 &&
    Math.abs(a.x - b.x) < 0.0005 &&
    Math.abs(a.cy - b.cy) < 0.0005 &&
    Math.abs(a.alpha - b.alpha) < 0.002 &&
    Math.abs(a.sheen - b.sheen) < 0.002 &&
    Math.abs(a.rot - b.rot) < 0.002 &&
    Math.abs(a.blue - b.blue) < 0.002 &&
    Math.abs(a.scrimTop - b.scrimTop) < 0.002 &&
    Math.abs(a.scrimBottom - b.scrimBottom) < 0.002 &&
    a.fx === b.fx &&
    a.fy === b.fy
  );
}

/**
 * Mounts the scroll-scrubbed film on a canvas. Returns a cleanup function.
 * Nothing here touches React state: it runs entirely on the GSAP ticker.
 */
export function createFilmEngine(canvas: HTMLCanvasElement, sections: HTMLElement[]): () => void {
  const renderer = new FilmRenderer(canvas);
  const mq = window.matchMedia(FILM_WIDE_QUERY);
  let layout: FilmLayout = mq.matches ? 'wide' : 'narrow';
  let dirty = true;
  let announced = false;
  let last: FilmState | null = null;

  const makeSequence = (l: FilmLayout) => {
    const cfg = filmSequences[l];
    return new FrameSequence({
      total: SOURCE_FRAMES,
      step: cfg.step,
      url: cfg.url,
      finestStride: finestStride(cfg.step),
      onFrame: (i) => {
        dirty = true;
        if (i === 0 && !announced) {
          announced = true;
          filmReady = true;
          document.dispatchEvent(new CustomEvent(FILM_READY_EVENT));
        }
      },
    });
  };

  let sequence = makeSequence(layout);
  sequence.start();

  const ranges: ChapterRange[] = sections.map((el) => ({
    id: el.id as ChapterId,
    trigger: createChapterTrigger(el),
  }));
  const timeline = new CinematicTimeline(ranges, layout);

  const onLayoutChange = () => {
    const next: FilmLayout = mq.matches ? 'wide' : 'narrow';
    if (next === layout) return;
    layout = next;
    sequence.dispose();
    sequence = makeSequence(layout);
    sequence.start();
    timeline.setLayout(layout);
    dirty = true;
  };
  mq.addEventListener('change', onLayoutChange);

  const onRefresh = () => {
    renderer.resize();
    dirty = true;
  };
  ScrollTrigger.addEventListener('refresh', onRefresh);

  let resizeRaf = 0;
  const onResize = () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      if (renderer.resize()) dirty = true;
    });
  };
  window.addEventListener('resize', onResize, { passive: true });
  renderer.resize();

  const tick = () => {
    const state = timeline.sample(window.scrollY);
    if (!dirty && last && sameState(state, last)) return;
    renderer.draw(state, sequence, layout);
    last = { ...state };
    dirty = false;
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    mq.removeEventListener('change', onLayoutChange);
    ScrollTrigger.removeEventListener('refresh', onRefresh);
    window.removeEventListener('resize', onResize);
    cancelAnimationFrame(resizeRaf);
    ranges.forEach((r) => r.trigger.kill());
    sequence.dispose();
  };
}

/** Resolves when the first film frame is decoded, or after `timeout` ms. */
export function waitForFilm(timeout = 1600): Promise<void> {
  return new Promise((resolve) => {
    if (filmReady) return resolve();
    const done = () => {
      clearTimeout(timer);
      document.removeEventListener(FILM_READY_EVENT, done);
      resolve();
    };
    const timer = setTimeout(done, timeout);
    document.addEventListener(FILM_READY_EVENT, done, { once: true });
  });
}
