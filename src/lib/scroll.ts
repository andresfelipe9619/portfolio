/**
 * Scrolls to a section by id. Smooth for most people, instant for anyone who
 * asked their OS for less motion. `fallbackId` covers targets inside a
 * section that hasn't loaded yet: the click still goes somewhere.
 */
export function scrollToSection(id: string, fallbackId?: string) {
  const reduce =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const target =
    document.getElementById(id) ??
    (fallbackId ? document.getElementById(fallbackId) : null);
  target?.scrollIntoView({
    behavior: reduce ? 'auto' : 'smooth',
    block: 'start',
  });
}
