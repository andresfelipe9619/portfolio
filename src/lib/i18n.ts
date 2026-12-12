import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from '../locales/en/translation.json';
import { createLazyBackend } from './i18n-backend';
import { LANGUAGES, languageFromPath } from './site';

export const SUPPORTED_LANGUAGES = LANGUAGES;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * The URL decides the language: / is English, /es/, /fr/ and /de/ are the
 * others. Each one is a prerendered page of its own, so the first render in
 * the browser has to be in the language the HTML was written in, or hydration
 * throws the page away and starts over.
 *
 * (It used to be guessed from the browser, which gave every language the same
 * URL: search engines could only ever index one of them.) The browser's
 * preference now only decides where a first visit to an English URL is sent;
 * see redirectToPreferredLanguage.
 */
const initialLanguage =
  typeof window === 'undefined'
    ? 'en'
    : languageFromPath(window.location.pathname);

/** Resolves once the page's dictionary has arrived. Hydrate after it. */
export const i18nReady = i18n
  // Only English ships in the main bundle. The other three are fetched the
  // first time someone actually needs them — previously every visitor
  // downloaded all four dictionaries to read the site in one of them.
  .use(
    createLazyBackend({
      es: () => import('../locales/es/translation.json'),
      fr: () => import('../locales/fr/translation.json'),
      de: () => import('../locales/de/translation.json'),
    }),
  )
  .use(initReactI18next)
  .init({
    lng: initialLanguage,
    supportedLngs: [...SUPPORTED_LANGUAGES],
    resources: {
      en: { translation: enTranslation },
    },
    // English is bundled; everything else comes through the backend above.
    partialBundledLanguages: true,
    fallbackLng: 'en',
    load: 'languageOnly',
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });

export default i18n;
