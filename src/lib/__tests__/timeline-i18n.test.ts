import type { TFunction } from 'i18next';
import { TIMELINE_DATA } from '@/data/timeline';
import es from '@/locales/es/translation.json';
import fr from '@/locales/fr/translation.json';
import de from '@/locales/de/translation.json';
import {
  countryName,
  flattenTimeline,
  localizeItem,
  localizedTestimonial,
  quoteLanguage,
} from '../timeline';

const items = flattenTimeline(TIMELINE_DATA.timeline);
const LISTS = [
  'objectives',
  'scope',
  'achievements',
  'challenges',
  'solutions',
] as const;
const TEXTS = [
  'title',
  'area',
  'kind',
  'summary',
  'description',
  'role',
] as const;

/** A t() that reads one dictionary, the way i18next does with returnObjects. */
function tFor(dictionary: Record<string, unknown>): TFunction {
  return ((key: string) => {
    const value = key
      .split('.')
      .reduce<unknown>(
        (node, part) =>
          node && typeof node === 'object'
            ? (node as Record<string, unknown>)[part]
            : undefined,
        dictionary,
      );
    return value ?? key;
  }) as unknown as TFunction;
}

describe('timeline data', () => {
  it('gives every item a unique id and at least one kind of work', () => {
    const ids = items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of items)
      expect(item.focus.length, item.id).toBeGreaterThan(0);
  });

  it('only links to real web addresses', () => {
    for (const item of items)
      for (const link of item.links ?? [])
        expect(link.href, item.id).toMatch(/^https?:\/\//);
  });
});

describe.each([
  ['es', es],
  ['fr', fr],
  ['de', de],
] as const)('%s project translations', (_language, dictionary) => {
  const translations = (
    dictionary as { timelineItems: Record<string, Record<string, unknown>> }
  ).timelineItems;

  it('cover every project, and only real ones', () => {
    expect(Object.keys(translations).sort()).toEqual(
      items.map((item) => item.id).sort(),
    );
  });

  it('translate every text the English has, list for list', () => {
    for (const item of items) {
      const copy = translations[item.id];
      for (const field of TEXTS)
        if (item[field])
          expect(typeof copy[field], `${item.id}.${field}`).toBe('string');
      for (const field of LISTS)
        if (item[field])
          expect((copy[field] as string[]).length, `${item.id}.${field}`).toBe(
            item[field]!.length,
          );
    }
  });

  it('translate every client quote, and none that does not exist', () => {
    for (const item of items)
      expect(typeof translations[item.id].testimonial, item.id).toBe(
        item.testimonial ? 'string' : 'undefined',
      );
  });
});

describe('what the portfolio shows about people', () => {
  it('names a person client by first name and initial only', () => {
    const people = items.filter((item) =>
      /^[^\s-]+ [A-Z]\. - /.test(item.title),
    );
    expect(people.length).toBeGreaterThan(0);
    for (const item of people)
      if (item.client) expect(item.client, item.id).toMatch(/ [A-Z]\.$/);
  });

  it('gives no percentage it cannot back up', () => {
    for (const item of items)
      for (const line of item.achievements ?? [])
        expect(line, item.id).not.toMatch(/250\s?%/);
  });
});

describe('localizeItem', () => {
  const benekiva = items.find((item) => item.id === 'benekiva')!;

  it('leaves English as written, with the country as it is', () => {
    const out = localizeItem(benekiva, tFor(es), 'en');
    expect(out.summary).toBe(benekiva.summary);
    expect(out.countryLabel).toBe('United States');
  });

  it('swaps in the translation and keeps what is not text', () => {
    const out = localizeItem(benekiva, tFor(es), 'es');
    expect(out.summary).toMatch(/aseguradoras/);
    expect(out.stack).toEqual(benekiva.stack);
    expect(out.country).toBe('United States');
    expect(out.countryLabel).toBe('Estados Unidos');
  });

  it('falls back to English when a list does not line up', () => {
    const broken = tFor({
      timelineItems: { benekiva: { challenges: ['only one'] } },
    });
    expect(localizeItem(benekiva, broken, 'es').challenges).toEqual(
      benekiva.challenges,
    );
  });

  it('shows a quote written in Spanish in Spanish, as the client wrote it', () => {
    const klazia = items.find((item) => item.id === 'klazia')!;
    expect(quoteLanguage(klazia)).toBe('es');
    const quote = localizedTestimonial(klazia, tFor(es), 'es');
    expect(quote.text).toMatch(/solucionarnos la vida/);
    expect(quote.translated).toBe(false);
    expect(localizedTestimonial(klazia, tFor(es), 'en')).toEqual({
      text: klazia.testimonial,
      translated: true,
    });
    expect(localizedTestimonial(klazia, tFor(fr), 'fr').translated).toBe(true);
  });

  it('keeps a quote received in English as the original', () => {
    const todosurf = items.find((item) => item.id === 'todosurf')!;
    expect(quoteLanguage(todosurf)).toBe('en');
    expect(localizedTestimonial(todosurf, tFor(es), 'en').translated).toBe(
      false,
    );
    expect(localizedTestimonial(todosurf, tFor(es), 'es').translated).toBe(
      true,
    );
  });

  it('flags English shown for want of a translation', () => {
    const klazia = items.find((item) => item.id === 'klazia')!;
    expect(localizedTestimonial(klazia, tFor({}), 'de')).toEqual({
      text: klazia.testimonial,
      translated: true,
    });
    expect(localizeItem(klazia, tFor(es), 'es').testimonialTranslated).toBe(
      false,
    );
  });

  it('falls back to English when there is no translation at all', () => {
    const out = localizeItem(benekiva, tFor({}), 'fr');
    expect(out.title).toBe(benekiva.title);
  });
});

describe('countryName', () => {
  it('names the country in the reader’s language', () => {
    expect(countryName('Spain', 'de')).toBe('Spanien');
    expect(countryName('Spain', 'en')).toBe('Spain');
  });

  it('keeps a name it has no code for', () => {
    expect(countryName('Atlantis', 'es')).toBe('Atlantis');
  });
});
