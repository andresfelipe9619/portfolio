import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { RainbowButton } from '@/components/magicui/rainbow-button';
import { Seo } from '@/components/seo';
import { Footer } from '@/sections/footer';
import { usePageLanguage } from '@/hooks/use-page-language';
import { BOOKING_LINK_PROPS } from '@/data/consulting';
import { SERVICES, serviceBySlug, type Service } from '@/data/services';
import { logEvent, logKeyEvent } from '@/lib/ga';
import { faqJsonLd, serviceJsonLd } from '@/lib/structured-data';
import NotFound from './NotFound';

type Section = { title: string; items: string[] };
type Fact = { label: string; body: string };
type Question = { question: string; answer: string };

/** A list from the locale file, or nothing when the key is missing. */
function useList<T>(key: string): T[] {
  const { t } = useTranslation();
  const value: unknown = t(key, { returnObjects: true });
  return Array.isArray(value) ? (value as T[]) : [];
}

/**
 * One page per problem people search for: /services/code-audit,
 * /services/cloud-cost and so on. Each one answers a single question in the
 * buyer's words, shows the price and the proof, and ends with the same next
 * step as the rest of the site: the free fit call.
 */
export default function ServicePage() {
  const { slug } = useParams<{ slug: string }>();
  const service = serviceBySlug(slug);
  if (!service) return <NotFound />;
  return <ServiceContent key={service.slug} service={service} />;
}

function ServiceContent({ service }: { service: Service }) {
  const { t } = useTranslation();
  const language = usePageLanguage();
  const base = `services.items.${service.key}`;
  const sections = useList<Section>(`${base}.sections`);
  const facts = useList<Fact>(`${base}.facts`);
  const faq = useList<Question>(`${base}.faq`);
  const others = SERVICES.filter(({ slug }) => slug !== service.slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [service.slug]);

  return (
    <>
      <Seo
        title={t(`${base}.seoTitle`)}
        description={t(`${base}.seoDescription`)}
        path={`/services/${service.slug}`}
        jsonLd={[
          serviceJsonLd(service, t, language),
          ...(faq.length ? [faqJsonLd(faq)] : []),
        ]}
      />
      <main className="relative flex min-h-[100dvh] flex-col bg-gray-950 text-white">
        <article className="mx-auto w-full max-w-3xl px-6 py-20">
          <Badge variant="secondary" className="mb-4 font-mono text-sm">
            {t(`${base}.kicker`)}
          </Badge>
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {t(`${base}.title`)}
          </h1>
          <p className="mt-6 text-pretty text-white/70 md:text-lg">
            {t(`${base}.intro`)}
          </p>

          {sections.map((section) => (
            <section key={section.title} className="mt-12">
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <ul className="mt-4 space-y-3 text-white/80">
                {section.items.map((item) => (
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
          ))}

          {facts.length > 0 && (
            <dl className="mt-12 space-y-6 border-t border-white/10 pt-10">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-sm font-semibold uppercase tracking-wider text-blue-200">
                    {fact.label}
                  </dt>
                  <dd className="mt-2 leading-relaxed text-white/80">
                    {fact.body}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {faq.length > 0 && (
            <section aria-labelledby="service-faq" className="mt-12">
              <h2 id="service-faq" className="text-xl font-semibold">
                {t('services.faqTitle')}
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
            aria-labelledby="service-cta"
            className="mt-16 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center"
          >
            <h2 id="service-cta" className="text-2xl font-semibold">
              {t('services.ctaTitle')}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-white/70">
              {t('services.ctaBody')}
            </p>
            <RainbowButton asChild className="mt-6 rounded-full px-6 py-3">
              <a
                {...BOOKING_LINK_PROPS}
                onClick={() => {
                  logEvent('Contact', 'Intent', `Service: ${service.slug}`);
                  logKeyEvent('book_call', {
                    location: `Service: ${service.slug}`,
                  });
                }}
              >
                {t(`${base}.cta`)}
              </a>
            </RainbowButton>
          </section>

          <nav aria-labelledby="service-related" className="mt-16">
            <h2
              id="service-related"
              className="text-sm font-semibold uppercase tracking-wider text-white/60"
            >
              {t('services.related')}
            </h2>
            <ul className="mt-4 flex flex-col gap-2">
              {others.map(({ slug, key }) => (
                <li key={slug}>
                  <Link
                    to={`/services/${slug}`}
                    className="text-white/80 underline-offset-4 hover:text-white hover:underline"
                  >
                    {t(`services.items.${key}.name`)}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/#offers"
                  className="text-white/80 underline-offset-4 hover:text-white hover:underline"
                >
                  {t('services.allOffers')}
                </Link>
              </li>
            </ul>
          </nav>
        </article>
        <Footer />
      </main>
    </>
  );
}
