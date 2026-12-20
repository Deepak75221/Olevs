import { gsap } from './gsap';
import { FILM_WIDE_QUERY } from '../data/breakpoints';

export interface MotionConditions {
  wide: boolean;
}

/**
 * Runs `setup` only when motion is allowed, and re-runs it when the layout
 * flips between wide and narrow. Everything inside is reverted automatically.
 */
export function withMotion(setup: (c: MotionConditions) => void | (() => void)): () => void {
  const mm = gsap.matchMedia();
  mm.add({ wide: FILM_WIDE_QUERY, motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
    const { wide, motion } = ctx.conditions as { wide: boolean; motion: boolean };
    if (!motion) return;
    return setup({ wide });
  });
  return () => mm.revert();
}

/**
 * A scrubbed timeline whose time unit is one viewport height of scroll.
 * Position 0: the chapter's top meets the viewport bottom (it starts sliding
 * in). Position 100: its stage pins. Position `length`: the pin releases.
 */
export function chapterTimeline(section: HTMLElement) {
  const length = Number(section.dataset.length ?? 200);
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: section,
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
    },
  });
  tl.set({}, {}, length); // fixes total duration to the chapter length
  /** Timeline position for pinned progress p (0..1), matching the film tracks. */
  const at = (p: number) => 100 + p * (length - 100);
  return { tl, at, length };
}

/** Lines rising through their masks. */
export function revealLines(tl: gsap.core.Timeline, root: Element, position: number, span = 30) {
  const lines = root.querySelectorAll('[data-line]');
  tl.fromTo(
    lines,
    { yPercent: 108 },
    { yPercent: 0, duration: span, ease: 'power3.out', stagger: span * 0.18 },
    position,
  );
}

export function fadeUp(tl: gsap.core.Timeline, targets: gsap.TweenTarget, position: number, span = 20, y = '2.5rem') {
  tl.fromTo(targets, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration: span, ease: 'power2.out', stagger: span * 0.15 }, position);
}
