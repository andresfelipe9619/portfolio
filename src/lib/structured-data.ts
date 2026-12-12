import type { TFunction } from 'i18next';
import { OFFERS, type OfferId } from '@/data/consulting';
import type { TimelineItem } from '@/data/timeline';
import { SITE_URL, absoluteUrl, localizedPath, type Language } from './site';

/**
 * JSON-LD for search engines and AI assistants. Everything here is read from
 * the same data and locale strings the page shows: structured data that says
 * more than the page does is a spam signal, and a price in JSON-LD that
 * disagrees with the offer card is a lie told twice.
 */

const PERSON_ID = `${SITE_URL}/#person`;
const SERVICE_ID = `${SITE_URL}/#service`;

export function personJsonLd(t: TFunction) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Andrés Suárez',
    url: SITE_URL,
    image: absoluteUrl('/me.jpeg'),
    jobTitle: 'Independent consultant & Forward Deployed Engineer',
    description: t('seo.home.description'),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cali',
      addressCountry: 'CO',
    },
    sameAs: [
      'https://github.com/andresfelipe9619',
      'https://www.linkedin.com/in/suarezdev96/',
    ],
  };
}

/**
 * The prices as the offer cards state them. `min` is a floor ("from USD
 * 1,500"); `monthly` marks a recurring price. Keep in step with
 * `offers.items.*.price` in the locales: a test compares them.
 */
export const OFFER_PRICES: Record<
  OfferId,
  { price: number; floor: boolean; monthly: boolean }
> = {
  fitCall: { price: 0, floor: false, monthly: false },
  realityCheck: { price: 1500, floor: true, monthly: false },
  embedded: { price: 4000, floor: true, monthly: true },
  keepWatch: { price: 800, floor: true, monthly: true },
};

function offerJsonLd(id: OfferId, t: TFunction, url: string) {
  const { price, floor, monthly } = OFFER_PRICES[id];
  const priceAlt = t(`offers.items.${id}.priceAlt`, { defaultValue: '' });
  return {
    '@type': 'Offer',
    name: t(`offers.items.${id}.name`),
    description: [
      t(`offers.items.${id}.tagline`),
      t(`offers.items.${id}.duration`),
      priceAlt,
    ]
      .filter(Boolean)
      .join(' · '),
    url,
    priceCurrency: 'USD',
    ...(floor ? {} : { price }),
    priceSpecification: {
      '@type': monthly ? 'UnitPriceSpecification' : 'PriceSpecification',
      priceCurrency: 'USD',
      ...(floor ? { minPrice: price } : { price }),
      ...(monthly ? { unitCode: 'MON', unitText: 'month' } : {}),
    },
    itemOffered: {
      '@type': 'Service',
      name: t(`offers.items.${id}.name`),
      provider: { '@id': PERSON_ID },
    },
  };
}

export function professionalServiceJsonLd(t: TFunction, language: Language) {
  const url = absoluteUrl(localizedPath('/', language));
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': SERVICE_ID,
    name: 'Andrés Suárez, Independent consultant & Forward Deployed Engineer',
    description: t('seo.home.description'),
    url,
    image: absoluteUrl('/og-card.jpg'),
    founder: { '@id': PERSON_ID },
    employee: { '@id': PERSON_ID },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cali',
      addressCountry: 'CO',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: t('offers.kicker'),
      itemListElement: OFFERS.map(({ id }) => offerJsonLd(id, t, url)),
    },
  };
}

interface FaqItem {
  question: string;
  answer: string;
}

/** Only for pages that show these questions and answers. */
export function faqJsonLd(items: readonly FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

export function caseStudyJsonLd(
  project: TimelineItem,
  headline: string,
  language: Language,
) {
  const url = absoluteUrl(
    localizedPath(`/case-studies/${project.caseStudyId ?? ''}`, language),
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description: project.summary ?? project.description,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl('/og-card.jpg'),
    // The case study pages themselves are written in English.
    inLanguage: 'en',
    author: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    publisher: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    ...(project.stack?.length ? { keywords: project.stack.join(', ') } : {}),
    ...(project.area ? { articleSection: project.area } : {}),
  };
}
