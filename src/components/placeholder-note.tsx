import { useTranslation } from 'react-i18next';
import { SHOW_PLACEHOLDERS } from '@/lib/placeholders';

/** A loud "[PLACEHOLDER: …]" note, visible in dev and preview only. */
export function PlaceholderNote({ text }: { text: string }) {
  const { t } = useTranslation();
  if (!SHOW_PLACEHOLDERS) return null;
  return (
    <p
      className="mt-3 rounded-md border border-dashed border-amber-400/60 bg-amber-400/10 px-3 py-2 font-mono text-xs text-amber-200"
      title={t('placeholderNote')}
      data-placeholder
    >
      {text}
    </p>
  );
}
