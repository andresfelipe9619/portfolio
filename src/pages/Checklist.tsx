import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { RainbowButton } from '@/components/magicui/rainbow-button';
import { Footer } from '@/sections/footer';
import { Seo } from '@/components/seo';
import { logEvent, logKeyEvent } from '@/lib/ga';
import { BOOKING_LINK_PROPS } from '@/data/consulting';

type Item = { title: string; body: string };

/**
 * The path for people who aren't ready to talk (landing-kb:
 * lead-magnet-nurture-system, content-for-buyers-not-viewers). Ungated on
 * purpose: useful first, then one clear next step.
 */
export default function Checklist() {
  const { t } = useTranslation();
  const items = t('checklist.items', { returnObjects: true }) as
    | Item[]
    | string;

  return (
    <>
      <Seo
        title={t('seo.checklist.title')}
        description={t('seo.checklist.description')}
        path="/checklist"
      />
      <main className="relative flex min-h-[100dvh] flex-col bg-gray-950 text-white">
        <article className="mx-auto w-full max-w-3xl px-6 py-20">
          <Badge variant="secondary" className="mb-4 font-mono text-sm">
            {t('checklist.kicker')}
          </Badge>
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {t('checklist.title')}
          </h1>
          <p className="mt-6 text-pretty text-white/70 md:text-lg">
            {t('checklist.subtitle')}
          </p>

          <ol className="mt-12 space-y-8">
            {Array.isArray(items) &&
              items.map((item, i) => (
                <li key={item.title} className="flex gap-5">
                  <span
                    aria-hidden
                    className="font-mono text-sm text-blue-300 tabular-nums"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold">{item.title}</h2>
                    <p className="mt-2 leading-relaxed text-white/75">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
          </ol>

          <section
            aria-labelledby="checklist-cta"
            className="mt-16 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center"
          >
            <h2 id="checklist-cta" className="text-2xl font-semibold">
              {t('checklist.ctaTitle')}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-white/70">
              {t('checklist.ctaBody')}
            </p>
            <RainbowButton asChild className="mt-6 rounded-full px-6 py-3">
              <a
                {...BOOKING_LINK_PROPS}
                onClick={() => {
                  logEvent('Contact', 'Intent', 'Checklist');
                  logKeyEvent('book_call', { location: 'Checklist' });
                }}
              >
                {t('checklist.cta')}
              </a>
            </RainbowButton>
          </section>
        </article>
        <Footer />
      </main>
    </>
  );
}
