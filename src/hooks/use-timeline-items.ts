import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { usePageLanguage } from '@/hooks/use-page-language';
import { TIMELINE_DATA } from '@/data/timeline';
import {
  flattenTimeline,
  localizeItem,
  type LocalizedItem,
} from '@/lib/timeline';

/**
 * Every project and milestone, oldest first, in the page's language. The
 * globe, the projects grid and the project dialog all read from here, so a
 * Spanish page never shows an English project card again.
 */
export function useTimelineItems(): LocalizedItem[] {
  const { t } = useTranslation();
  const language = usePageLanguage();
  return useMemo(
    () =>
      flattenTimeline(TIMELINE_DATA.timeline).map((item) =>
        localizeItem(item, t, language),
      ),
    [t, language],
  );
}
