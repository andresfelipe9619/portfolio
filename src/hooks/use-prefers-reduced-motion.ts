import { useReducedMotion } from 'motion/react';
import { useIsClient } from './use-is-client';

/**
 * Motion's useReducedMotion, made safe for hydration.
 *
 * Motion reads the media query on the very first render. The prerendered HTML
 * was made without one (on the server it's always "no"), so for a visitor who
 * prefers reduced motion the first browser render disagreed with the HTML,
 * and React silently threw the page away and rendered it again. This says
 * "no" while hydrating, like the HTML, and the truth one render later.
 */
export function usePrefersReducedMotion(): boolean {
  const prefersReducedMotion = useReducedMotion() === true;
  return useIsClient() && prefersReducedMotion;
}
