import { useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { gsap } from '../animations/gsap';

/**
 * Runs GSAP setup scoped to an element. Everything created inside (tweens,
 * timelines, ScrollTriggers, matchMedia) is reverted on unmount, including
 * React StrictMode's double mount.
 */
export function useGsap(
  scope: RefObject<HTMLElement | null>,
  setup: (root: HTMLElement) => void | (() => void),
  deps: DependencyList = [],
): void {
  useLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    let cleanup: void | (() => void);
    const ctx = gsap.context(() => {
      cleanup = setup(root);
    }, root);
    return () => {
      cleanup?.();
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
