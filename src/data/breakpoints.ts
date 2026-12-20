/**
 * Layout switch for the film. "Wide" means a landscape screen with room for an
 * editorial split layout; everything else (phones, portrait tablets) gets the
 * full-bleed portrait film. Mirrored by the `wide` variant in styles/tokens.css
 * and the preload media queries in index.html.
 */
export const FILM_WIDE_QUERY = '(min-width: 1024px) and (min-aspect-ratio: 1/1)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
