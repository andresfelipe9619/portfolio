import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { TFunction } from 'i18next';
import en from '@/locales/en/translation.json';
import es from '@/locales/es/translation.json';
import fr from '@/locales/fr/translation.json';
import de from '@/locales/de/translation.json';
import { DATA } from '@/data/resume.tsx';
import {
  CONTACT_EMAIL,
  SAME_AS,
  personJsonLd,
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

const ALL = [
  ['en', en],
  ['es', es],
  ['fr', fr],
  ['de', de],
] as const;

// A personal site sells nothing: no offers, prices or services for crawlers.
describe('what the structured data claims', () => {
  it.each(ALL)(
    'has no offer, price or service in %s',
    (language, dictionary) => {
      const t = tFor(dictionary as Dictionary);
      const json = JSON.stringify([
        personJsonLd(t),
        websiteJsonLd(t, language),
      ]);
      for (const word of [
        'Offer',
        'ProfessionalService',
        'priceSpecification',
        'FAQPage',
      ]) {
        expect(json).not.toContain(word);
      }
    },
  );
});

// Names that must never reach a crawler or an AI summary: NDA clients, and
// anything beyond "regulated companies such as banks" for Brooklyn's.
describe('what search and AI crawlers are told', () => {
  const llms = readFileSync(
    resolve(__dirname, '../../../public/llms.txt'),
    'utf8',
  );
  const jsonLd = JSON.stringify(personJsonLd(tFor(en)));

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

// The details a site checker looks for, each one matching the footer.
describe('personal details', () => {
  const person = personJsonLd(tFor(en));

  it('names the title the résumé uses', () => {
    expect(person.jobTitle).toBe('Senior Software & Solutions Engineer');
  });

  it('uses the email the footer shows', () => {
    expect(CONTACT_EMAIL).toBe(DATA.contact.email);
    expect(person.email).toBe(`mailto:${DATA.contact.email}`);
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
