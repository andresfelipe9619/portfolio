/**
 * Where the site lives and which URLs it has. One place, so the canonical,
 * the social cards, the JSON-LD, the sitemap, robots.txt and Sentry can never
 * disagree about the host again (they did: the old Vercel-assigned host lingered in
 * all of them long after the custom domain came back).
 *
 * Plain data, no React, no browser APIs: the build-time prerender imports it
 * too.
 */

export const SITE_URL = 'https://www.andressuarez.dev';

export const LANGUAGES = ['en', 'es', 'fr', 'de'] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'en';

/** The `og:locale` for each language. */
export const OG_LOCALES: Record<Language, string> = {
  en: 'en_US',
  es: 'es_ES',
  fr: 'fr_FR',
  de: 'de_DE',
};

export function isLanguage(value: unknown): value is Language {
  return (LANGUAGES as readonly unknown[]).includes(value);
}

/**
 * The language a URL is in. English lives at the root; the others under
 * their own prefix: /, /es/, /fr/, /de/.
 */
export function languageFromPath(pathname: string): Language {
  const first = pathname.split('/')[1];
  return isLanguage(first) && first !== DEFAULT_LANGUAGE
    ? first
    : DEFAULT_LANGUAGE;
}

/** The router basename for a language: '' for English, '/es' for Spanish. */
export function basenameFor(language: Language): string {
  return language === DEFAULT_LANGUAGE ? '' : `/${language}`;
}

/** The page path without its language prefix: '/es/projects' → '/projects'. */
export function stripLanguage(pathname: string): string {
  const base = basenameFor(languageFromPath(pathname));
  const rest = base ? pathname.slice(base.length) : pathname;
  return rest.startsWith('/') ? rest : `/${rest}`;
}

/**
 * The path of a page in a given language. Language homes end in a slash
 * (/es/), like the directory they are served from; inner pages don't.
 */
export function localizedPath(path: string, language: Language): string {
  const base = basenameFor(language);
  if (path === '/') return base ? `${base}/` : '/';
  return `${base}${path}`;
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

/** The two case studies with their own page. */
export const CASE_STUDY_IDS = ['sentir-creativo', 'proaxdata'] as const;

/** The service pages, one per problem: /services/<slug>. */
export const SERVICE_SLUGS = [
  'code-audit',
  'cloud-cost',
  'forward-deployed',
  'ai-in-production',
] as const;
export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

/**
 * The page for clients in Colombia. It exists in Spanish only, at
 * /es/consultor-software-colombia: a page written for one market reads
 * wrong translated, and nobody searches for it in French.
 */
export const COLOMBIA_PATH = '/consultor-software-colombia';

/** Pages that exist in one language only. Every other page is in all four. */
export const SINGLE_LANGUAGE_PATHS: Readonly<Record<string, Language>> = {
  [COLOMBIA_PATH]: 'es',
};

/** The languages a page exists in. */
export function pageLanguages(path: string): readonly Language[] {
  const only = SINGLE_LANGUAGE_PATHS[path];
  return only ? [only] : LANGUAGES;
}

/**
 * Every page worth indexing, in every language it exists in (pageLanguages).
 * Leave out anything that renders noindex (/blog, /test-error, the 404): a
 * sitemap that submits a noindex URL only earns a warning in Search Console.
 */
export const INDEXABLE_PATHS: readonly string[] = [
  '/',
  '/projects',
  '/oss',
  '/contact',
  '/checklist',
  '/privacy',
  ...SERVICE_SLUGS.map((slug) => `/services/${slug}`),
  ...CASE_STUDY_IDS.map((id) => `/case-studies/${id}`),
  COLOMBIA_PATH,
];

/**
 * The social card a page shares with. Every indexable page but the home has
 * its own, drawn by scripts/og-images.py into public/og/ in each language;
 * the home and everything else share the portrait card.
 */
export function ogImagePath(path: string, language: Language): string {
  if (path === '/' || !INDEXABLE_PATHS.includes(path)) return '/og-card.jpg';
  return `/og/${path.slice(1).replace(/\//g, '-')}.${language}.jpg`;
}

/** Pages that are prerendered but kept out of the index. */
export const NOINDEX_PATHS: readonly string[] = ['/blog'];
