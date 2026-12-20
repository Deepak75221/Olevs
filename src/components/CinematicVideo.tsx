import { useLayoutEffect, useRef } from 'react';
import { createFilmEngine } from '../animations/filmEngine';

/**
 * The film: video 01 as a scroll-scrubbed frame sequence on one fixed canvas,
 * shared by every chapter. Decorative; each chapter carries its own text and
 * alt descriptions.
 */
export function CinematicVideo() {
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
    return createFilmEngine(canvas, sections);
  }, []);

  return <canvas ref={ref} className="film" data-film aria-hidden="true" />;
}
