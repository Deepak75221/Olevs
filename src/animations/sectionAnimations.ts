import { chapterTimeline, fadeUp, revealLines, withMotion } from './motion';

/**
 * Scroll choreography for the editorial chapters. Each one is deliberately
 * small: the film carries the motion, the type answers it.
 * Positions use chapterTimeline units (see motion.ts): 0 = sliding in,
 * at(0) = pinned, at(1) = released.
 */

export function createDialAnimation(section: HTMLElement): () => void {
  return withMotion(({ wide }) => {
    const { tl, at } = chapterTimeline(section);
    const title = section.querySelector('[data-title]')!;
    revealLines(tl, title, 45, 40);
    fadeUp(tl, section.querySelectorAll('[data-reveal]'), 70, 26);
    fadeUp(tl, section.querySelectorAll('.spec'), 85, 22, '1rem');
    tl.to(title, { y: wide ? '-5svh' : '-3svh', duration: at(1) - 60 }, 60);

    // The loupe opens like a lens coming into focus.
    const loupe = section.querySelector('[data-loupe]');
    const lens = section.querySelector('[data-loupe] img');
    tl.fromTo(loupe, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(50% at 50% 50%)', duration: 34, ease: 'power3.inOut' }, at(0.05))
      .fromTo(lens, { scale: 1.6, rotate: -8 }, { scale: 1, rotate: 0, duration: at(1) - at(0.05), ease: 'power1.out' }, at(0.05))
      .fromTo(loupe, { y: '6svh' }, { y: '-4svh', duration: at(1) - at(0.05) }, at(0.05));
  });
}

export function createMovementAnimation(section: HTMLElement): () => void {
  return withMotion(() => {
    const { tl, at } = chapterTimeline(section);
    const title = section.querySelector('[data-title]')!;
    revealLines(tl, title, 50, 40);
    fadeUp(tl, section.querySelectorAll('[data-reveal]'), 80, 24);
    // The statement widens very slightly, like a breath held at the balance.
    tl.fromTo(section.querySelector('[data-statement]'), { letterSpacing: '0.01em' }, { letterSpacing: '0.05em', duration: at(1) - 100 }, 100);
  });
}

export function createMaterialsAnimation(section: HTMLElement): () => void {
  return withMotion(({ wide }) => {
    const { tl, at } = chapterTimeline(section);
    const title = section.querySelector('[data-title]')!;
    revealLines(tl, title, 45, 40);
    fadeUp(tl, section.querySelectorAll('[data-reveal]'), 72, 24);
    const rows = section.querySelectorAll('.spec');
    tl.fromTo(rows, { autoAlpha: 0, x: wide ? '3rem' : '1.5rem' }, { autoAlpha: 1, x: 0, duration: 24, stagger: 6, ease: 'power3.out' }, at(0.02));
    tl.to(title, { y: '-4svh', duration: at(1) - 60 }, 60);
  });
}

export function createDurabilityAnimation(section: HTMLElement): () => void {
  return withMotion(({ wide }) => {
    const { tl, at } = chapterTimeline(section);
    const title = section.querySelector('[data-title]')!;
    revealLines(tl, title, 45, 40);
    fadeUp(tl, section.querySelectorAll('[data-reveal]'), 75, 24);
    // Type settles slowly, as if seen through moving water.
    tl.fromTo(title, { y: wide ? '4svh' : '2svh' }, { y: wide ? '-4svh' : '-2svh', duration: at(1) - 40 }, 40);
  });
}

export function createFinalAnimation(section: HTMLElement): () => void {
  return withMotion(() => {
    const { tl } = chapterTimeline(section);
    const mark = section.querySelector('[data-wordmark]');
    tl.fromTo(mark, { autoAlpha: 0, letterSpacing: '0.6em' }, { autoAlpha: 1, letterSpacing: '0.18em', duration: 60, ease: 'power3.out' }, 40);
    fadeUp(tl, section.querySelectorAll('[data-reveal]'), 80, 24, '1.5rem');
  });
}
