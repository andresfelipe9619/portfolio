import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { TFunction } from 'i18next';
import en from '@/locales/en/translation.json';
import es from '@/locales/es/translation.json';
import fr from '@/locales/fr/translation.json';
import de from '@/locales/de/translation.json';
import { OFFERS } from '@/data/consulting';
import {
  OFFER_PRICES,
  faqJsonLd,
  professionalServiceJsonLd,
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
