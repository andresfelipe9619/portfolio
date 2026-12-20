import {
  BLOG_POSTS,
  type BlogSlug,
  type Language,
  type ServiceSlug,
} from '@/lib/site';

/**
 * The articles, newest first. Each one's title and description live in the
 * locale files under `blog.posts.<slug>` (all four, so the list reads in every
 * language); the text itself lives in src/locales/<language>/blog/<slug>.json,
 * in the languages BLOG_POSTS gives it, and loads only when someone opens it.
 */
export const POSTS = [
  {
    slug: 'before-you-inherit-code',
    published: '2026-12-20',
    service: 'code-audit',
  },
  {
    slug: 'cut-aws-bill-without-rewrite',
    published: '2026-12-20',
    service: 'cloud-cost',
  },
] as const satisfies ReadonlyArray<{
  slug: BlogSlug;
  /** YYYY-MM-DD, the day it went live. */
  published: string;
  /** The service page the article ends on. */
  service: ServiceSlug;
}>;

export type Post = (typeof POSTS)[number] & {
  languages: readonly Language[];
};

export function postBySlug(slug: string | undefined): Post | undefined {
  const post = POSTS.find((candidate) => candidate.slug === slug);
  const languages = BLOG_POSTS.find((entry) => entry.slug === slug)?.languages;
  return post && languages ? { ...post, languages } : undefined;
}

/** Every article, newest first, with the languages it is written in. */
export function allPosts(): Post[] {
  return POSTS.map((post) => postBySlug(post.slug))
    .filter((post): post is Post => post !== undefined)
    .sort((a, b) => b.published.localeCompare(a.published));
}

/** One block of an article: a heading, a paragraph or a list. */
export type Block =
  | { type: 'h2'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] };

export interface Article {
  body: Block[];
}

const articleFiles = import.meta.glob<{ default: Article }>(
  '../locales/*/blog/*.json',
);
const articles = new Map<string, Promise<Article>>();

/**
 * The text of one article in one language, fetched once and kept. The same
 * promise comes back every time, so a component can hand it to React's use().
 */
export function loadArticle(language: Language, slug: string) {
  const file = `../locales/${language}/blog/${slug}.json`;
  let article = articles.get(file);
  if (!article) {
    const load = articleFiles[file];
    const loading = load
      ? load().then((module) => module.default)
      : Promise.reject(new Error(`No article at ${file}`));
    // Mark it the way React's use() reads a settled promise, so a text that
    // has already arrived renders at once instead of suspending again.
    loading.then(
      (value) => Object.assign(loading, { status: 'fulfilled', value }),
      () => {},
    );
    article = loading;
    articles.set(file, article);
  }
  return article;
}

/** How many words an article has, headings and lists included. */
export function wordCount(article: Article): number {
  return article.body
    .flatMap((block) => (block.type === 'ul' ? block.items : [block.text]))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Minutes to read, at a calm 220 words a minute. */
export function readingMinutes(article: Article): number {
  return Math.max(1, Math.ceil(wordCount(article) / 220));
}

/** "December 20, 2026", "20 de diciembre de 2026", in UTC so server and browser agree. */
export function formatPublished(date: string, language: Language): string {
  return new Intl.DateTimeFormat(language, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}
