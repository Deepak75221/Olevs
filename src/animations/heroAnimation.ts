import { gsap } from './gsap';
import { chapterTimeline, withMotion } from './motion';
import { waitForFilm } from './filmEngine';

/**
 * The page's single orchestrated moment: once the first film frame and the
 * display face are ready, the film fades up and the headline rises line by
 * line. Everything else on the page answers to scroll.
 */
export function playHeroIntro(root: HTMLElement): () => void {
  const lines = root.querySelectorAll('[data-line]');
  const quiet = root.querySelectorAll('[data-reveal], [data-scroll-cue]');
  const film = document.querySelector('[data-film]');
  const chrome = document.querySelectorAll('[data-nav], [data-rail]');

  gsap.set(lines, { yPercent: 108 });
  gsap.set([...quiet, ...chrome], { autoAlpha: 0 });

  let tl: gsap.core.Timeline | null = null;
  let cancelled = false;
  const fonts = document.fonts?.load('1em "Bodoni Moda Variable"').catch(() => undefined);

  void Promise.all([waitForFilm(), fonts, new Promise((r) => setTimeout(r, 120))]).then(() => {
    if (cancelled) return;
    tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to(film, { opacity: 1, duration: 2.2, ease: 'power2.inOut' }, 0)
      .fromTo(film, { scale: 1.06 }, { scale: 1, duration: 2.8, ease: 'power3.out' }, 0)
      .to(lines, { yPercent: 0, duration: 1.6, stagger: 0.14 }, 0.45)
      .to(quiet, { autoAlpha: 1, duration: 1.2, stagger: 0.1, ease: 'power2.out' }, 1.15)
      .to(chrome, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 1.3)
      .set(film, { clearProps: 'scale' });
  });

  return () => {
    cancelled = true;
    tl?.kill();
  };
}

/** As the hero scrolls, the headline pulls apart and gives way to the film. */
export function createHeroScroll(root: HTMLElement): () => void {
  return withMotion(({ wide }) => {
    const { tl, at } = chapterTimeline(root);
    const masks = root.querySelectorAll<HTMLElement>('[data-line-mask]');
    const headline = root.querySelector('[data-headline]');
    const quiet = root.querySelectorAll('[data-support], [data-hero-label]');
    const cue = root.querySelector('[data-cue-wrap]');

    tl.to(cue, { opacity: 0, duration: 8 }, at(0))
      .to(quiet, { opacity: 0, y: '-1.5rem', duration: 30 }, at(0.08))
      .to(masks[0] ?? [], { y: wide ? '-14svh' : '-8svh', duration: 90 }, at(0))
      .to(masks[1] ?? [], { x: wide ? '5vw' : '3vw', duration: 90 }, at(0))
      .to(masks[2] ?? [], { y: wide ? '9svh' : '5svh', duration: 90 }, at(0))
      .to(headline, { opacity: 0, duration: 40 }, at(0.5));
  });
}
