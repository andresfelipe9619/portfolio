import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { RainbowButton } from '@/components/magicui/rainbow-button';
import { Seo } from '@/components/seo';
import { Footer } from '@/sections/footer';
import { usePageLanguage } from '@/hooks/use-page-language';
import { BOOKING_LINK_PROPS } from '@/data/consulting';
import { SERVICES, type Service } from '@/data/services';
import { formatAmount } from '@/data/colombia';
import { logEvent, logKeyEvent } from '@/lib/ga';
import { COLOMBIA_PATH } from '@/lib/site';
import { colombiaJsonLd, faqJsonLd } from '@/lib/structured-data';
import NotFound from './NotFound';

type Work = { client: string; body: string };
type Question = { question: string; answer: string };

/** A list from the locale file, or nothing when the key is missing. */
function useList<T>(key: string): T[] {
  const { t } = useTranslation();
  const value: unknown = t(key, { returnObjects: true });
  return Array.isArray(value) ? (value as T[]) : [];
}

/**
 * /es/consultor-software-colombia, for clients in Colombia searching in
 * Spanish. Its words are under `colombiaPage` in the Spanish locale file
 * only: in any other language the page doesn't exist, so it answers like
 * any unknown URL. Every fact on it is one the rest of the site states.
 */
export default function ColombiaPage() {
  const language = usePageLanguage();
  if (language !== 'es') return <NotFound />;
  return <ColombiaContent />;
}

function ColombiaContent() {
  const { t } = useTranslation();
  const work = useList<Work>('colombiaPage.work');
  const how = useList<string>('colombiaPage.how');
  const faq = useList<Question>('colombiaPage.faq');
  const description = t('colombiaPage.seoDescription');

  const priceLabel = ({ offer, price }: Service) => {
    const key = offer === 'embedded' ? 'priceFromMonthly' : 'priceFrom';
    return t(`colombiaPage.${key}`, { amount: formatAmount(price) });
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Seo
        title={t('colombiaPage.seoTitle')}
        description={description}
        path={COLOMBIA_PATH}
        jsonLd={[
          colombiaJsonLd(description),
          ...(faq.length ? [faqJsonLd(faq)] : []),
        ]}
      />
      <main className="relative flex min-h-[100dvh] flex-col bg-gray-950 text-white">
        <article className="mx-auto w-full max-w-3xl px-6 py-20">
          <Badge variant="secondary" className="mb-4 font-mono text-sm">
            {t('colombiaPage.kicker')}
          </Badge>
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {t('colombiaPage.title')}
          </h1>
          <p className="mt-6 text-pretty text-white/70 md:text-lg">
            {t('colombiaPage.intro')}
          </p>

          <section aria-labelledby="colombia-services" className="mt-12">
            <h2 id="colombia-services" className="text-xl font-semibold">
              {t('colombiaPage.servicesTitle')}
            </h2>
            <ul className="mt-4 space-y-3 text-white/80">
              {SERVICES.map((service) => (
                <li key={service.slug} className="flex gap-3 leading-relaxed">
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-blue-300"
                    aria-hidden
                  />
                  <span>
                    <Link
                      to={`/services/${service.slug}`}
                      className="font-medium text-white underline-offset-4 hover:underline"
                    >
                      {t(`services.items.${service.key}.name`)}
                    </Link>
                    {`: ${priceLabel(service)}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {work.length > 0 && (
            <section aria-labelledby="colombia-work" className="mt-12">
              <h2 id="colombia-work" className="text-xl font-semibold">
                {t('colombiaPage.workTitle')}
              </h2>
              <dl className="mt-4 space-y-5">
                {work.map(({ client, body }) => (
                  <div key={client}>
                    <dt className="font-medium">{client}</dt>
                    <dd className="mt-1 leading-relaxed text-white/70">
                      {body}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {how.length > 0 && (
            <section aria-labelledby="colombia-how" className="mt-12">
              <h2 id="colombia-how" className="text-xl font-semibold">
                {t('colombiaPage.howTitle')}
              </h2>
              <ul className="mt-4 space-y-3 text-white/80">
                {how.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-blue-300"
                      aria-hidden
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {faq.length > 0 && (
            <section aria-labelledby="colombia-faq" className="mt-12">
              <h2 id="colombia-faq" className="text-xl font-semibold">
                {t('colombiaPage.faqTitle')}
              </h2>
              <dl className="mt-4 space-y-5">
                {faq.map((item) => (
                  <div key={item.question}>
                    <dt className="font-medium">{item.question}</dt>
                    <dd className="mt-1 leading-relaxed text-white/70">
                      {item.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section
            aria-labelledby="colombia-cta"
            className="mt-16 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center"
          >
            <h2 id="colombia-cta" className="text-2xl font-semibold">
              {t('colombiaPage.ctaTitle')}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-white/70">
              {t('colombiaPage.ctaBody')}
            </p>
            <RainbowButton asChild className="mt-6 rounded-full px-6 py-3">
              <a
                {...BOOKING_LINK_PROPS}
                onClick={() => {
                  logEvent('Contact', 'Intent', 'Colombia');
                  logKeyEvent('book_call', { location: 'Colombia' });
                }}
              >
                {t('colombiaPage.cta')}
              </a>
            </RainbowButton>
          </section>
        </article>
        <Footer />
      </main>
    </>
  );
}
