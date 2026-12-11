/**
 * Scrolls to a section by id. Smooth for most people, instant for anyone who
 * asked their OS for less motion.
 */
export function scrollToSection(id: string) {
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
