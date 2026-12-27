import type { TFunction } from 'i18next';
import type { TimelineByYear, TimelineItem } from '@/data/timeline';

export type FlattenedItem = TimelineItem & {
  year: string;
  index: number; // stable positional index for roulette
};

export function flattenTimeline(timeline: TimelineByYear): FlattenedItem[] {
  const years = Object.keys(timeline).sort(); // ascending
  const out: FlattenedItem[] = [];
  let k = 0;
  for (const y of years) {
    for (const it of timeline[y]) out.push({ ...it, year: y, index: k++ });
  }
  return out;
}

// Country centroids (rough but great for camera focus)
export const COUNTRY_COORDS: Record<string, { lat: number; lon: number }> = {
  'United States': { lat: 39.0, lon: -98.0 },
  'San Francisco, USA': { lat: 37.77, lon: -122.41 },
  'North Carolina, USA': { lat: 35.75, lon: -79.01 },
  Spain: { lat: 40.4, lon: -3.7 },
  Chile: { lat: -35.7, lon: -71.5 },
  Brazil: { lat: -14.2, lon: -51.9 },
  Mexico: { lat: 23.6, lon: -102.5 },
  Colombia: { lat: 4.6, lon: -74.1 },
  Ecuador: { lat: -0.2, lon: -78.5 },
  'Costa Rica': { lat: 9.9, lon: -84.1 },
  Panama: { lat: 8.98, lon: -79.52 },
  'Dominican Republic': { lat: 18.9, lon: -70.4 },
  'United Kingdom': { lat: 55.0, lon: -3.0 },
  Israel: { lat: 31.0, lon: 34.8 },
};

/**
 * The ISO 3166 code of every country the timeline names, so the name can be
 * shown in the reader's language (Intl.DisplayNames) while the English name
 * stays the key for the globe's coordinates.
 */
export const COUNTRY_CODES: Record<string, string> = {
  'United States': 'US',
  Spain: 'ES',
  Chile: 'CL',
  Brazil: 'BR',
  Mexico: 'MX',
  Colombia: 'CO',
  Ecuador: 'EC',
  'Costa Rica': 'CR',
  Panama: 'PA',
  'Dominican Republic': 'DO',
  'United Kingdom': 'GB',
  Israel: 'IL',
};

/** "Spain" in the reader's language: "España", "Espagne", "Spanien". */
export function countryName(country: string, language: string): string {
  const code = COUNTRY_CODES[country];
  if (!code || language === 'en') return country;
  try {
    return (
      new Intl.DisplayNames([language], { type: 'region' }).of(code) ?? country
    );
  } catch {
    return country;
  }
}

/** The fields a translation may replace. Everything else (stack, links, flags, quotes) stays. */
const TEXT_FIELDS = [
  'title',
  'area',
  'kind',
  'summary',
  'description',
  'role',
  'period',
] as const;
const LIST_FIELDS = [
  'objectives',
  'scope',
  'achievements',
  'challenges',
  'solutions',
] as const;

export type LocalizedItem = FlattenedItem & {
  /** The country as the reader says it. `country` stays English for the globe. */
  countryLabel?: string;
  /** True when `testimonial` is a translation, so the page can say so. */
  testimonialTranslated?: boolean;
};

/**
 * A client's quote in the reader's language. Quotes are kept as the client
 * wrote them in English; another language shows its translation only when one
 * exists, and flags it, so a reader never takes it for the client's own words.
 */
export function localizedTestimonial(
  item: { id: string; testimonial?: string },
  t: TFunction,
  language: string,
): { text?: string; translated: boolean } {
  if (!item.testimonial || language === 'en')
    return { text: item.testimonial, translated: false };
  const key = `timelineItems.${item.id}.testimonial`;
  const value: unknown = t(key);
  return typeof value === 'string' && value && value !== key
    ? { text: value, translated: true }
    : { text: item.testimonial, translated: false };
}

/**
 * One item in the reader's language. English is the text in the data file;
 * the other languages keep theirs under `timelineItems.<id>`, and a field
 * they leave out falls back to English rather than to a raw key.
 */
export function localizeItem(
  item: FlattenedItem,
  t: TFunction,
  language: string,
): LocalizedItem {
  const out: LocalizedItem = {
    ...item,
    countryLabel: item.country
      ? countryName(item.country, language)
      : undefined,
  };
  if (language === 'en') return out;
  const quote = localizedTestimonial(item, t, language);
  out.testimonial = quote.text;
  out.testimonialTranslated = quote.translated;
  const translated: unknown = t(`timelineItems.${item.id}`, {
    returnObjects: true,
  });
  if (!translated || typeof translated !== 'object') return out;
  const fields = translated as Record<string, unknown>;
  for (const field of TEXT_FIELDS) {
    const value = fields[field];
    if (typeof value === 'string' && item[field] !== undefined)
      out[field] = value;
  }
  for (const field of LIST_FIELDS) {
    const value = fields[field];
    const original = item[field];
    if (
      Array.isArray(value) &&
      original &&
      value.length === original.length &&
      value.every((entry) => typeof entry === 'string')
    ) {
      out[field] = value as string[];
    }
  }
  return out;
}

export function focusGlobe(lat: number, lon: number) {
  window.dispatchEvent(
    new CustomEvent('globe:focus', { detail: { lat, lon } }),
  );
}
