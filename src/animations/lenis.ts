import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

/**
 * Lenis drives the native scroll position; GSAP's ticker drives Lenis, and
 * every Lenis scroll event updates ScrollTrigger. One clock for everything:
 * scroll smoothing, scrubbed timelines and the film renderer.
 */
export function createLenis(): { lenis: Lenis; destroy: () => void } {
  const lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.9,
    smoothWheel: true,
    // Touch keeps native momentum: smoother on phones, cheaper on the CPU.
    syncTouch: false,
  });

  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  // Prioritised so the scroll position is final before anything else reads it.
  gsap.ticker.add(tick, false, true);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    destroy() {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
