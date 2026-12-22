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
    const target = section('featured-kuno');
    section('featured');

    scrollToSection('featured-kuno', 'featured');

    expect(target.scrollIntoView).toHaveBeenCalled();
  });

  // A path clicked before its target has rendered still lands somewhere.
  it('falls back while the target has not rendered yet', () => {
    const fallback = section('featured');

    scrollToSection('featured-kuno', 'featured');

    expect(fallback.scrollIntoView).toHaveBeenCalled();
  });

  it('does nothing, quietly, when neither exists', () => {
    expect(() => scrollToSection('nowhere')).not.toThrow();
  });
});
