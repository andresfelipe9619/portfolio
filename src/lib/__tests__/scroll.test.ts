import { afterEach, describe, expect, it, vi } from 'vitest';
import { scrollToSection } from '../scroll';

function section(id: string) {
  const el = document.createElement('section');
  el.id = id;
  el.scrollIntoView = vi.fn();
  document.body.appendChild(el);
  return el;
}

describe('scrollToSection', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('scrolls to the section it was asked for', () => {
    const target = section('offer-embedded');
    section('offers');

    scrollToSection('offer-embedded', 'offers');

    expect(target.scrollIntoView).toHaveBeenCalled();
  });

  // A path clicked before the lazy offer cards load still lands somewhere.
  it('falls back while the target has not rendered yet', () => {
    const fallback = section('offers');

    scrollToSection('offer-embedded', 'offers');

    expect(fallback.scrollIntoView).toHaveBeenCalled();
  });

  it('does nothing, quietly, when neither exists', () => {
    expect(() => scrollToSection('nowhere')).not.toThrow();
  });
});
