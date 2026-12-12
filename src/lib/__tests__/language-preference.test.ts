import { vi } from 'vitest';
import {
  LANGUAGE_STORAGE_KEY,
  preferredLanguage,
  redirectToPreferredLanguage,
} from '../language-preference';

const setBrowserLanguages = (languages: string[]) => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
};

const visit = (path: string, search = '?situation=idea') => {
  const replace = vi.fn();
  vi.stubGlobal('location', {
    pathname: path,
    search,
    hash: '',
    origin: 'https://www.andressuarez.dev',
    replace,
  });
  return replace;
};

describe('language preference', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('prefers a choice the visitor made over the browser', () => {
    setBrowserLanguages(['de-DE']);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'es');
    expect(preferredLanguage()).toBe('es');
  });

  it('falls back to the first supported browser language', () => {
    setBrowserLanguages(['pt-BR', 'fr-CA', 'en']);
    expect(preferredLanguage()).toBe('fr');
  });

  it('sends a first visit to an English URL to the visitor’s language', () => {
    setBrowserLanguages(['es-419']);
    const replace = visit('/contact');
    expect(redirectToPreferredLanguage()).toBe(true);
    expect(replace).toHaveBeenCalledWith('/es/contact?situation=idea');
  });

  it('leaves English readers where they are', () => {
    setBrowserLanguages(['en-US']);
    const replace = visit('/');
    expect(redirectToPreferredLanguage()).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });

  it('respects a visitor who chose English', () => {
    setBrowserLanguages(['de-DE']);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
    expect(redirectToPreferredLanguage()).toBe(false);
  });

  // A link to /es/ is a choice somebody made; crawlers follow those too.
  it('never moves a page that already has a language in its URL', () => {
    setBrowserLanguages(['de-DE']);
    const replace = visit('/es/projects');
    expect(redirectToPreferredLanguage()).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });

  // Links from before languages had URLs.
  it('turns an old ?lng= link into the language URL, and remembers it', () => {
    setBrowserLanguages(['en-US']);
    const replace = visit('/contact', '?lng=fr&situation=idea');
    expect(redirectToPreferredLanguage()).toBe(true);
    expect(replace).toHaveBeenCalledWith('/fr/contact?situation=idea');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fr');
  });

  it('ignores a ?lng= it does not know', () => {
    setBrowserLanguages(['en-US']);
    const replace = visit('/', '?lng=pt');
    expect(redirectToPreferredLanguage()).toBe(false);
    expect(replace).not.toHaveBeenCalled();
  });

  // A 404 runs this code too, so a crafted path must not leave the site.
  it.each(['//evil.example/x', '///evil.example/x'])(
    'keeps %s on this site',
    (path) => {
      setBrowserLanguages(['en-US']);
      const replace = visit(path, '?lng=en');
      redirectToPreferredLanguage();
      for (const [target] of replace.mock.calls) {
        expect(target).toMatch(/^\/(?!\/)/);
        expect(new URL(target, 'https://www.andressuarez.dev').origin).toBe(
          'https://www.andressuarez.dev',
        );
      }
    },
  );
});
