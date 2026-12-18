import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { TFunction } from 'i18next';
import en from '@/locales/en/translation.json';
import es from '@/locales/es/translation.json';
import fr from '@/locales/fr/translation.json';
import de from '@/locales/de/translation.json';
import { OFFERS } from '@/data/consulting';
import { SERVICES } from '@/data/services';
import { DATA } from '@/data/resume.tsx';
import {
  CONTACT_EMAIL,
  OFFER_PRICES,
  SAME_AS,
  faqJsonLd,
  personJsonLd,
  professionalServiceJsonLd,
  serviceJsonLd,
  websiteJsonLd,
} from '../structured-data';

type Dictionary = typeof en;

/** A minimal t() over a real dictionary, enough for these builders. */
const tFor = (dictionary: Dictionary) =>
  ((key: string, options?: { defaultValue?: string }) => {
    const value = key
      .split('.')
      .reduce<unknown>(
        (node, part) => (node as Record<string, unknown> | undefined)?.[part],
        dictionary,
      );
    return typeof value === 'string' ? value : (options?.defaultValue ?? key);
  }) as unknown as TFunction;

const digits = (text: string) => text.replace(/\D/g, '');

describe('offer prices in JSON-LD', () => {
  // A price in structured data that disagrees with the offer card is a lie
  // told twice. The cards are the source of truth.
  it.each([
    ['en', en],
    ['es', es],
    ['fr', fr],
    ['de', de],
  ] as const)('match the offer cards in %s', (_, dictionary) => {
    for (const { id } of OFFERS) {
      const card = (dictionary as Dictionary).offers.items[id].price;
      const { price } = OFFER_PRICES[id];
      if (price === 0) {
        expect(digits(card)).toBe('');
      } else {
        expect(digits(card)).toBe(String(price));
      }
    }
  });

  it('lists all four offers, floors as minPrice', () => {
    const service = professionalServiceJsonLd(tFor(en), 'en');
    const offers = service.hasOfferCatalog.itemListElement;

    expect(offers.map((o) => o.name)).toEqual([
      'Fit call',
      'The Reality Check',
      'Embedded',
      'Keep Watch',
    ]);
    expect(offers[0]).toMatchObject({ price: 0, priceCurrency: 'USD' });
    expect(offers[1].priceSpecification).toMatchObject({ minPrice: 1500 });
    expect(offers[2].priceSpecification).toMatchObject({
      '@type': 'UnitPriceSpecification',
      minPrice: 4000,
      unitCode: 'MON',
    });
    expect(offers[3].priceSpecification).toMatchObject({ minPrice: 800 });
  });
});

describe('FAQPage', () => {
  it('carries the questions and answers the page shows', () => {
    const faq = faqJsonLd(en.faq);
    expect(faq.mainEntity).toHaveLength(en.faq.length);
    expect(faq.mainEntity[0]).toEqual({
      '@type': 'Question',
      name: en.faq[0].question,
      acceptedAnswer: { '@type': 'Answer', text: en.faq[0].answer },
    });
  });
});

// Names that must never reach a crawler or an AI summary: NDA clients, and
// anything beyond "regulated companies such as banks" for Brooklyn's.
describe('service pages in JSON-LD', () => {
  // The floor in structured data is the floor the page states in words.
  it.each([
    ['en', en],
    ['es', es],
    ['fr', fr],
    ['de', de],
  ] as const)('match the page price in %s', (language, dictionary) => {
    const t = tFor(dictionary as Dictionary);
    for (const service of SERVICES) {
      const { facts } = (dictionary as Dictionary).services.items[service.key];
      const json = serviceJsonLd(service, t, language);

      expect(json['@type']).toBe('Service');
      const prefix = language === 'en' ? '' : `/${language}`;
      const path = `${prefix}/services/${service.slug}`;
      expect(json.url).toBe(`https://www.andressuarez.dev${path}`);
      expect(json.offers.priceSpecification.minPrice).toBe(service.price);
      expect(digits(facts.map((f) => f.body).join(' '))).toContain(
        String(service.price),
      );
    }
  });
});

describe('what search and AI crawlers are told', () => {
  const llms = readFileSync(
    resolve(__dirname, '../../../public/llms.txt'),
    'utf8',
  );
  const jsonLd = JSON.stringify(professionalServiceJsonLd(tFor(en), 'en'));

  it.each(['ITAPP', 'JCJ', 'Benekiva', ' Ro '])('never names %s', (name) => {
    expect(llms).not.toContain(name);
    expect(jsonLd).not.toContain(name);
  });

  it('describes Brooklyn with the confirmed figures only', () => {
    expect(llms).toContain('regulated companies such as banks');
    expect(llms).toContain('~30% off the infrastructure bill');
    expect(llms).toContain('~80% of security vulnerabilities');
  });
});

// "Google can't cleanly read your business name, logo and links": these are
// the fields a site checker looks for, and each one has to match the footer.
describe('business details', () => {
  const service = professionalServiceJsonLd(tFor(en), 'en');
  const person = personJsonLd(tFor(en));

  it('names a logo that exists in public/', () => {
    expect(service.logo).toBe('https://www.andressuarez.dev/logo-512.png');
    expect(() =>
      readFileSync(resolve(__dirname, '../../../public/logo-512.png')),
    ).not.toThrow();
  });

  it('uses the email the footer shows', () => {
    expect(CONTACT_EMAIL).toBe(DATA.contact.email);
    expect(service.email).toBe(DATA.contact.email);
    expect(service.contactPoint.url).toBe(
      'https://www.andressuarez.dev/contact',
    );
  });

  it('lists every profile the footer links to', () => {
    const host = (url: string) =>
      new URL(url).hostname.replace(/^www\./, '') + new URL(url).pathname;
    const footerProfiles = [
      DATA.contact.social.GitHub.url,
      DATA.contact.social.LinkedIn.url,
      DATA.contact.social.Instagram.url,
    ].map((url) => host(url).replace(/\/$/, ''));
    const listed = SAME_AS.map((url) => host(url).replace(/\/$/, ''));

    expect(listed).toEqual(expect.arrayContaining(footerProfiles));
    expect(service.sameAs).toEqual([...SAME_AS]);
    expect(person.sameAs).toEqual([...SAME_AS]);
  });

  it('describes the site and who publishes it', () => {
    expect(websiteJsonLd(tFor(en), 'es')).toMatchObject({
      '@type': 'WebSite',
      url: 'https://www.andressuarez.dev',
      inLanguage: 'es',
      publisher: { '@id': 'https://www.andressuarez.dev/#person' },
    });
  });
});
