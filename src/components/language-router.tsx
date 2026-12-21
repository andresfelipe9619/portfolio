import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BLOG_PATH,
  basenameFor,
  languageFromPath,
  localizedPath,
  pageLanguages,
  stripLanguage,
  type Language,
} from '@/lib/site';

type MoveToLanguage = (language: Language) => void;

const MoveToLanguageContext = createContext<MoveToLanguage>(() => {});

/** Moves the current page to its URL in another language. */
// eslint-disable-next-line react-refresh/only-export-components
export const useMoveToLanguage = () => useContext(MoveToLanguageContext);

/**
 * The router, mounted under the language's prefix (basename "/es" for
 * Spanish). Every link in the app stays a plain "/contact" and lands on
 * "/es/contact" by itself.
 *
 * Changing language changes the basename, which means a fresh router: it is
 * keyed by language, so it remounts and reads the new URL.
 */
export function LanguageRouter({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const [language, setLanguage] = useState<Language>(() =>
    languageFromPath(window.location.pathname),
  );

  const moveTo = useCallback<MoveToLanguage>((next) => {
    const { pathname, search, hash } = window.location;
    const path = stripLanguage(pathname);
    // A page that doesn't exist in that language sends you to its home, or,
    // for an article, to the blog list in that language.
    const fallback = path.startsWith(`${BLOG_PATH}/`) ? BLOG_PATH : '/';
    const target = pageLanguages(path).includes(next)
      ? localizedPath(path, next) + search + hash
      : localizedPath(fallback, next);
    window.history.pushState(null, '', target);
    setLanguage(next);
  }, []);

  // Back and forward can cross languages too.
  useEffect(() => {
    const onPopState = () => {
      const next = languageFromPath(window.location.pathname);
      if (next === language) return;
      void i18n.changeLanguage(next).then(() => setLanguage(next));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [language, i18n]);

  return (
    <MoveToLanguageContext.Provider value={moveTo}>
      <BrowserRouter key={language} basename={basenameFor(language)}>
        {children}
      </BrowserRouter>
    </MoveToLanguageContext.Provider>
  );
}
