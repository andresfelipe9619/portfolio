/**
 * The shape of the consulting offer. The words live in the locale files
 * (`paths.*`, `offers.*`, `stories.*`); this file only says which pieces
 * exist, in what order, and where each one leads.
 *
 * Positioning source of truth: `.agents/personal-brand.md`.
 */

/**
 * Where every "book a call" button goes: the Google Calendar appointment page
 * for the free 30-min fit call. `VITE_BOOKING_URL` overrides it (say, a test
 * calendar on a preview deploy).
 */
export const BOOKING_URL: string =
  import.meta.env.VITE_BOOKING_URL ||
  'https://calendar.app.google/gavQWV5mbGRAaGk3A';

/**
 * Spread onto an `<a>`: the calendar opens in a new tab, so the site stays
 * where the visitor left it. A real link, so it works before hydration too.
 */
export const BOOKING_LINK_PROPS = {
  href: BOOKING_URL,
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;

export type SituationId = 'idea' | 'running' | 'ship';

/** The three reasons people arrive, each pointing at its first step. */
export const SITUATION_PATHS: ReadonlyArray<{
  id: SituationId;
  target: string;
}> = [
  { id: 'idea', target: 'offer-realityCheck' },
  { id: 'running', target: 'offer-realityCheck' },
  { id: 'ship', target: 'offer-embedded' },
];

export type OfferId = 'fitCall' | 'realityCheck' | 'embedded' | 'keepWatch';

/** The offer ladder, cheapest first. `featured` is the hero offer. */
export const OFFERS: ReadonlyArray<{
  id: OfferId;
  /** Shown as "from X" when the price is a floor rather than fixed. */
  priceIsFloor: boolean;
  featured?: boolean;
}> = [
  { id: 'fitCall', priceIsFloor: false },
  { id: 'realityCheck', priceIsFloor: true, featured: true },
  { id: 'embedded', priceIsFloor: true },
  { id: 'keepWatch', priceIsFloor: true },
];

export type StoryId = 'klazia' | 'factoring' | 'kuno' | 'brooklyn';

/**
 * Judgment stories. `client` must match a `client` in the timeline when a
 * published testimonial exists, so the real quote sits next to the story.
 * Never add a quote here by hand.
 */
export const STORIES: ReadonlyArray<{
  id: StoryId;
  client: string;
  /** ISO 3166 region code; the name is localized at render time. */
  region: string;
  flag: string;
}> = [
  { id: 'klazia', client: 'Klazia', region: 'CO', flag: '🇨🇴' },
  {
    id: 'factoring',
    client: 'Factoring Abogados',
    region: 'CO',
    flag: '🇨🇴',
  },
  { id: 'kuno', client: 'Kuno Digital', region: 'PA', flag: '🇵🇦' },
  {
    id: 'brooklyn',
    client: 'Brooklyn Vendor Assurance',
    region: 'GB',
    flag: '🇬🇧',
  },
];
