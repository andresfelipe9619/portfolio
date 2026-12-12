import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useMoveToLanguage } from '@/components/language-router';
import { rememberLanguage } from '@/lib/language-preference';
import { isLanguage } from '@/lib/site';

/**
 * Switches language: the dictionary, the URL (/es/…) and the remembered
 * choice, and owns the unhappy path.
 *
 * i18next already waits for the dictionary to arrive before applying a switch,
 * and ignores a slow switch that a newer one has overtaken. What it can't do
 * is tell the visitor when a download fails (offline, or a stale tab asking
 * for a chunk a newer deploy has replaced). Left alone, the menu would claim a
 * language the page isn't in. So on failure we put things back and say so,
 * and the URL never moves.
 */
export function useLanguageSwitch() {
  const { t, i18n } = useTranslation();
  const moveToLanguage = useMoveToLanguage();
  const latestAttempt = useRef(0);

  return useCallback(
    async (code: string) => {
      if (!isLanguage(code)) return;
      const previous = i18n.resolvedLanguage ?? i18n.language ?? 'en';
      const attempt = ++latestAttempt.current;

      await i18n.changeLanguage(code);

      // A newer pick overtook this one; i18next has already discarded it.
      if (attempt !== latestAttempt.current) return;

      if (!i18n.hasResourceBundle(code, 'translation')) {
        await i18n.changeLanguage(previous);
        toast(t('languageLoadError.title'), {
          description: t('languageLoadError.description'),
        });
        return;
      }

      rememberLanguage(code);
      moveToLanguage(code);
    },
    [i18n, t, moveToLanguage],
  );
}
