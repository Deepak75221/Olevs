import { useRef, type ReactNode } from 'react';
import { gsap } from '../animations/gsap';
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from '../data/breakpoints';
import { useGsap } from '../hooks/useGsap';

interface Props {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
}

/**
 * A link that leans toward the pointer. Only on fine pointers with motion
 * allowed; everywhere else it is a plain, fully accessible link.
 */
export function MagneticButton({ href, children, className = '', external }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  useGsap(ref, (el) => {
    if (!matchMedia(FINE_POINTER_QUERY).matches || matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const label = el.querySelector<HTMLElement>('[data-magnet-label]');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3.out' });
    const lxTo = label ? gsap.quickTo(label, 'x', { duration: 0.7, ease: 'power3.out' }) : null;

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * 0.22);
      yTo(dy * 0.3);
      lxTo?.(dx * 0.08);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
      lxTo?.(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  });

  return (
    <a
      ref={ref}
      href={href}
      className={`btn ${className}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      <span className="btn__dot" aria-hidden="true" />
      <span data-magnet-label>{children}</span>
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
}
