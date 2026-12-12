import {
  DEFAULT_LANGUAGE,
  isLanguage,
  languageFromPath,
  localizedPath,
  stripLanguage,
  type Language,
} from './site';

/**
 * The visitor's language choice. Same key the old i18next detector used, so
 * people who picked a language before URLs had languages keep their pick.
 */
export const LANGUAGE_STORAGE_KEY = 'i18nextLng';

export function rememberLanguage(language: Language) {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Private mode: the URL still carries the language.
  }
}

/** What the visitor chose before, or else what their browser asks for. */
export function preferredLanguage(): Language | undefined {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)?.slice(0, 2);
    if (isLanguage(stored)) return stored;
  } catch {
    // Unreadable storage: fall back to the browser.
  }
  for (const tag of navigator.languages ?? [navigator.language]) {
    const code = tag?.slice(0, 2).toLowerCase();
    if (isLanguage(code)) return code;
  }
  return undefined;
}

/**
 * Before languages had URLs, a link could ask for one with ?lng=fr. Those
 * links are still out there: send them to the language's own URL, and count
 * the link as the visitor's choice, the way the old detector did.
 */
function redirectFromLanguageQuery(): boolean {
  const { pathname, search, hash } = window.location;
  const params = new URLSearchParams(search);
  const requested = params.get('lng')?.slice(0, 2);
  if (!isLanguage(requested)) return false;
  rememberLanguage(requested);
  params.delete('lng');
  const query = params.toString();
  window.location.replace(
    localizedPath(stripLanguage(pathname), requested) +
      (query ? `?${query}` : '') +
      hash,
  );
  return true;
}

/**
 * Sends a visitor who lands on an English URL to their own language, the way
 * the site behaved before languages had URLs. Only English URLs redirect: a
 * link to /es/ is a choice someone made. Crawlers ask for English, so they
 * stay put and index every language at its own URL.
 *
 * Returns true when the page is about to be replaced.
 */
export function redirectToPreferredLanguage(): boolean {
  if (redirectFromLanguageQuery()) return true;
  const { pathname, search, hash } = window.location;
  if (languageFromPath(pathname) !== DEFAULT_LANGUAGE) return false;
  const preferred = preferredLanguage();
  if (!preferred || preferred === DEFAULT_LANGUAGE) return false;
  window.location.replace(
    localizedPath(stripLanguage(pathname), preferred) + search + hash,
  );
  return true;
}
