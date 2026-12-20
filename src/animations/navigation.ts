import type Lenis from 'lenis';
import { chapters, type ChapterId } from '../data/siteContent';
import { ScrollTrigger } from './gsap';

/** Scroll to the moment in a chapter where its content is composed. */
export function scrollToChapter(id: ChapterId, lenis: Lenis | null): void {
  const section = document.getElementById(id);
  const chapter = chapters.find((c) => c.id === id);
  if (!section || !chapter) return;

  const pinned = section.offsetHeight - window.innerHeight;
  const target = Math.min(
    section.offsetTop + pinned * chapter.anchorAt,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const heading = section.querySelector<HTMLElement>('h1, h2');
  const focus = () => heading?.focus({ preventScroll: true });

  if (lenis) {
    const distance = Math.abs(target - window.scrollY) / window.innerHeight;
    lenis.scrollTo(target, {
      duration: Math.min(2.6, 1.1 + distance * 0.12),
      easing: (t) => 1 - Math.pow(1 - t, 4),
      onComplete: focus,
    });
  } else {
    window.scrollTo({ top: target });
    focus();
  }
}

/**
 * Marks the current chapter on every element with data-chapter-link="<id>"
 * by setting aria-current. Pure DOM: no React state on scroll.
 */
export function trackActiveChapter(): () => void {
  const triggers = chapters.map((c) => {
    const section = document.getElementById(c.id);
    return ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => {
        if (!self.isActive) return;
        document.querySelectorAll<HTMLElement>('[data-chapter-link]').forEach((el) => {
          el.setAttribute('aria-current', String(el.dataset.chapterLink === c.id));
        });
      },
    });
  });
  return () => triggers.forEach((t) => t.kill());
}
