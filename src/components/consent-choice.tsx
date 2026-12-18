import { useTranslation } from 'react-i18next';
import { setConsent, withdrawConsent } from '@/lib/consent';
import { useConsent } from '@/hooks/use-consent';
import { useIsClient } from '@/hooks/use-is-client';

/**
 * The banner's question, asked again on demand. Once the banner is gone this
 * is where a visitor changes their mind, and taking a yes back is one press,
 * same as giving it.
 */
export function ConsentChoice() {
  const { t } = useTranslation();
  const consent = useConsent();
  // The answer lives in this browser, so the prerendered page can't know it.
  const isClient = useIsClient();
  if (!isClient) return null;

  // A yes is taken back; an open question is simply answered no.
  const saying = consent === 'granted' ? 'withdraw' : 'decline';

  return (
    <section
      aria-labelledby="consent-choice-title"
      className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-6"
    >
      <h2 id="consent-choice-title" className="text-lg font-semibold">
        {t('privacy.choice.title')}
      </h2>
      <p className="mt-2 leading-relaxed text-white/75" aria-live="polite">
        {t(`privacy.choice.${consent}`)}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {consent !== 'granted' && (
          <button
            onClick={() => setConsent('granted')}
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-950 transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
          >
            {t('privacy.choice.accept')}
          </button>
        )}
        {consent !== 'denied' && (
          <button
            onClick={() => withdrawConsent()}
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
          >
            {t(`privacy.choice.${saying}`)}
          </button>
        )}
      </div>
      <p className="mt-3 text-xs text-white/50">{t('privacy.choice.note')}</p>
    </section>
  );
}
