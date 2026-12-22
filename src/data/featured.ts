/**
 * The projects the home page opens with. The words live in the locale files
 * (`stories.items.<id>`); this file only says which projects, in what order.
 * `client` must match a `client` in the timeline: the card takes its period,
 * role and stack from there, and its quote when the client published one.
 */
export type FeaturedId = 'brooklyn' | 'factoring' | 'klazia' | 'kuno';

export const FEATURED: ReadonlyArray<{
  id: FeaturedId;
  client: string;
  /** ISO 3166 region code; the name is localized at render time. */
  region: string;
  flag: string;
}> = [
  {
    id: 'brooklyn',
    client: 'Brooklyn Vendor Assurance',
    region: 'GB',
    flag: '🇬🇧',
  },
  {
    id: 'factoring',
    client: 'Factoring Abogados',
    region: 'CO',
    flag: '🇨🇴',
  },
  { id: 'klazia', client: 'Klazia', region: 'CO', flag: '🇨🇴' },
  { id: 'kuno', client: 'Kuno Digital', region: 'PA', flag: '🇵🇦' },
];
