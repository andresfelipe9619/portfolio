import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { BOOKING_PATH, OFFERS, type OfferId } from '@/data/consulting';
import { SectionHeading } from '@/components/section-heading';
import { logEvent } from '@/lib/ga';
import { cn } from '@/lib/utils';

/**
 * Which intake answer each offer's button pre-selects on the booking page.
 * The Reality Check serves both ideas and running systems, so it guesses
 * neither: the visitor picks.
 */
const SITUATION_FOR: Partial<Record<OfferId, string>> = {
  embedded: 'ship',
};

/**
 * The offer ladder (landing-kb: offer-ladder-entry-and-recurring,
 * selectivity-and-price-signal): a free first step, a paid entry offer that
 * lets people experience the judgment, the core engagement, then recurring
 * care. Prices are shown on purpose; "safe" pricing is blending in.
 */
export function OfferLadder() {
  const { t } = useTranslation();
  const notFor = t('offers.notFor.items', { returnObjects: true }) as
    | string[]
    | string;

  return (
    <section
      id="offers"
      aria-labelledby="offers-title"
      className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20"
    >
      <SectionHeading
        id="offers-title"
        kicker={t('offers.kicker')}
        title={t('offers.title')}
        subtitle={t('offers.subtitle')}
      />

      <ol className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {OFFERS.map(({ id, priceIsFloor, featured }, index) => {
          const gets = t(`offers.items.${id}.gets`, {
            returnObjects: true,
          }) as string[] | string;
          const situation = SITUATION_FOR[id];
          const href = situation
            ? `${BOOKING_PATH}?situation=${situation}`
            : BOOKING_PATH;
          return (
            <li
              key={id}
              id={`offer-${id}`}
              className={cn(
                'relative flex scroll-mt-24 flex-col rounded-2xl border p-6',
                featured
                  ? 'border-blue-300/60 bg-blue-400/[0.07] shadow-[0_0_40px_-12px_rgba(147,197,253,0.4)]'
                  : 'border-white/10 bg-white/[0.03]',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-white/50">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {featured && (
                  <span className="rounded-full bg-blue-300/15 px-3 py-1 text-xs font-medium text-blue-200">
                    {t(`offers.items.${id}.badge`)}
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-xl font-semibold">
                {t(`offers.items.${id}.name`)}
              </h3>
              <p className="mt-1 text-sm text-white/60">
                {t(`offers.items.${id}.tagline`)}
              </p>
              <p className="mt-5 text-2xl font-semibold tabular-nums">
                {priceIsFloor && (
                  <span className="mr-1 text-sm font-normal text-white/60">
                    {t('offers.from')}
                  </span>
                )}
                {t(`offers.items.${id}.price`)}
              </p>
              {id === 'realityCheck' && (
                <p className="mt-1 text-xs text-white/60">
                  {t('offers.items.realityCheck.priceAlt')}
                </p>
              )}
              <p className="mt-2 text-xs uppercase tracking-wider text-white/50">
                {t(`offers.items.${id}.duration`)}
              </p>
              {Array.isArray(gets) && (
                <ul className="mb-6 mt-5 space-y-2 text-sm text-white/80">
                  {gets.map((g) => (
                    <li key={g} className="flex gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-blue-300"
                        aria-hidden
                      />
                      {g}
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to={href}
                onClick={() => logEvent('Offers', 'CTA Click', id)}
                className={cn(
                  'mt-auto inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium transition-colors',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70',
                  featured
                    ? 'bg-white text-gray-950 hover:bg-white/90'
                    : 'border border-white/20 text-white hover:bg-white/10',
                )}
              >
                {t(`offers.items.${id}.cta`)}
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <p className="text-pretty text-sm leading-relaxed text-white/70">
          {t('offers.capacity')}
        </p>
        <div>
          <h3 className="text-sm font-semibold text-white">
            {t('offers.notFor.title')}
          </h3>
          {Array.isArray(notFor) && (
            <ul className="mt-3 space-y-2 text-sm text-white/70">
              {notFor.map((n) => (
                <li key={n} className="flex gap-2">
                  <X
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-300/80"
                    aria-hidden
                  />
                  {n}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
