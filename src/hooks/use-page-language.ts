import { useTranslation } from 'react-i18next';
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '@/lib/site';

/** The language the page is rendered in (what the text is, not what was asked for). */
export function usePageLanguage(): Language {
  const { i18n } = useTranslation();
  const resolved = i18n?.resolvedLanguage ?? i18n?.language;
  return isLanguage(resolved) ? resolved : DEFAULT_LANGUAGE;
}
