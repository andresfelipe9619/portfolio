import type { TFunction } from 'i18next';
import { OFFERS, type OfferId } from '@/data/consulting';
import type { Service } from '@/data/services';
import type { TimelineItem } from '@/data/timeline';
import type { Post } from '@/data/blog';
import {
  BLOG_PATH,
  COLOMBIA_PATH,
  blogPostPath,
  SITE_URL,
  absoluteUrl,
  localizedPath,
  ogImagePath,
  type Language,
} from './site';

/**
 * JSON-LD for search engines and AI assistants. Everything here is read from
 * the same data and locale strings the page shows: structured data that says
 * more than the page does is a spam signal, and a price in JSON-LD that
 * disagrees with the offer card is a lie told twice.
 */

const PERSON_ID = `${SITE_URL}/#person`;
const SERVICE_ID = `${SITE_URL}/#service`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** The public address the footer shows on every page. */
export const CONTACT_EMAIL = 'andresfelipe9619@gmail.com';

/**
 * Every profile the footer links to. Search engines and AI assistants use
 * `sameAs` to tie these to one person, so keep it in step with the footer.
 */
export const SAME_AS = [
  'https://github.com/andresfelipe9619',
  'https://www.linkedin.com/in/suarezdev96/',
  'https://www.instagram.com/suarezdev96/',
] as const;

/** The AS mark from the favicon, as a 512px PNG (Google wants a raster logo). */
export const LOGO_URL = absoluteUrl('/logo-512.png');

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
    email: `mailto:${CONTACT_EMAIL}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cali',
      addressCountry: 'CO',
    },
    sameAs: [...SAME_AS],
  };
}

/** The site itself, so search engines know its name and who runs it. */
export function websiteJsonLd(t: TFunction, language: Language) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'Andrés Suárez',
    url: SITE_URL,
    description: t('seo.home.description'),
    inLanguage: language,
    publisher: { '@id': PERSON_ID },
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
    logo: LOGO_URL,
    email: CONTACT_EMAIL,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: CONTACT_EMAIL,
      url: absoluteUrl(localizedPath('/contact', language)),
    },
    sameAs: [...SAME_AS],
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

/**
 * One service page. The price is the lowest the page itself states, so the
 * structured data never promises a cheaper start than the visitor reads.
 */
export function serviceJsonLd(
  service: Service,
  t: TFunction,
  language: Language,
) {
  const url = absoluteUrl(localizedPath(`/services/${service.slug}`, language));
  const { monthly } = OFFER_PRICES[service.offer];
  const name = t(`services.items.${service.key}.name`);
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    serviceType: name,
    description: t(`services.items.${service.key}.seoDescription`),
    url,
    inLanguage: language,
    provider: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'USD',
      priceSpecification: {
        '@type': monthly ? 'UnitPriceSpecification' : 'PriceSpecification',
        priceCurrency: 'USD',
        minPrice: service.price,
        ...(monthly ? { unitCode: 'MON', unitText: 'month' } : {}),
      },
    },
  };
}

interface FaqItem {
  question: string;
  answer: string;
}

/**
 * The Colombia page: the same practice, described for one market, with the
 * country it serves so a search for a consultant in Colombia can match it.
 */
export function colombiaJsonLd(description: string) {
  const url = absoluteUrl(localizedPath(COLOMBIA_PATH, 'es'));
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Andrés Suárez, consultor de software en Colombia',
    description,
    url,
    inLanguage: 'es',
    image: absoluteUrl(ogImagePath(COLOMBIA_PATH, 'es')),
    email: CONTACT_EMAIL,
    founder: { '@id': PERSON_ID },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cali',
      addressCountry: 'CO',
    },
    areaServed: { '@type': 'Country', name: 'Colombia' },
    availableLanguage: ['es', 'en'],
  };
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

/** The blog page: the articles it lists, each in the language it links to. */
export function blogJsonLd(
  t: TFunction,
  language: Language,
  posts: readonly Post[],
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: t('blog.title'),
    description: t('seo.blog.description'),
    url: absoluteUrl(localizedPath(BLOG_PATH, language)),
    inLanguage: language,
    author: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    blogPost: posts.map((post) => {
      const postLanguage = post.languages.includes(language) ? language : 'en';
      return {
        '@type': 'BlogPosting',
        headline: t(`blog.posts.${post.slug}.title`),
        url: absoluteUrl(localizedPath(blogPostPath(post.slug), postLanguage)),
        datePublished: post.published,
        inLanguage: postLanguage,
      };
    }),
  };
}

/** One article, as the page shows it. */
export function blogPostingJsonLd(
  post: Post,
  headline: string,
  description: string,
  language: Language,
  wordCount: number,
) {
  const path = blogPostPath(post.slug);
  const url = absoluteUrl(localizedPath(path, language));
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline,
    description,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl(ogImagePath(path, language)),
    datePublished: post.published,
    dateModified: post.published,
    inLanguage: language,
    wordCount,
    author: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    publisher: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
  };
}
