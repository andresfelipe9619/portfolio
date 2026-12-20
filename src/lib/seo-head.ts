import {
  OG_LOCALES,
  absoluteUrl,
  localizedPath,
  ogImagePath,
  pageLanguages,
  type Language,
} from './site';

/** Everything one page says about itself in <head>. */
export interface PageMeta {
  /** The page's own title; " | Andrés Suárez" is added here. */
  title: string;
  description?: string;
  /** The page path without a language prefix, e.g. "/projects". */
  path: string;
  language: Language;
  /** Placeholders and errors: no canonical, no hreflang, never indexed. */
  noIndex?: boolean;
  ogType?: 'website' | 'article' | 'profile';
  /** Structured data, one object per JSON-LD block. */
  jsonLd?: readonly object[];
}

export interface HeadTag {
  tag: 'title' | 'meta' | 'link' | 'script';
  attrs: Record<string, string>;
  /** Text content, for <title> and JSON-LD. */
  text?: string;
}

const SITE_NAME = 'Andrés Suárez';

export function fullTitle(title: string): string {
  return `${title} | ${SITE_NAME}`;
}

/**
 * The head tags of a page. Prerendered into the HTML at build time (so
 * crawlers and link previews, which don't run JavaScript, see them) and
 * applied again by <Seo> in the browser when the visitor navigates.
 */
export function buildHeadTags(meta: PageMeta): HeadTag[] {
  const title = fullTitle(meta.title);
  const url = absoluteUrl(localizedPath(meta.path, meta.language));
  const image = absoluteUrl(ogImagePath(meta.path, meta.language));
  const tags: HeadTag[] = [{ tag: 'title', attrs: {}, text: title }];
  const add = (tag: HeadTag['tag'], attrs: Record<string, string>) =>
    tags.push({ tag, attrs });

  if (meta.description) {
    add('meta', { name: 'description', content: meta.description });
  }

  if (meta.noIndex) {
    add('meta', { name: 'robots', content: 'noindex, follow' });
  } else {
    add('link', { rel: 'canonical', href: url });
    const languages = pageLanguages(meta.path);
    for (const language of languages) {
      add('link', {
        rel: 'alternate',
        hreflang: language,
        href: absoluteUrl(localizedPath(meta.path, language)),
      });
    }
    // English when the page has it; a single-language page is its own default.
    const fallback = languages.includes('en') ? 'en' : languages[0];
    add('link', {
      rel: 'alternate',
      hreflang: 'x-default',
      href: absoluteUrl(localizedPath(meta.path, fallback)),
    });
  }

  add('meta', { property: 'og:type', content: meta.ogType ?? 'website' });
  add('meta', { property: 'og:site_name', content: SITE_NAME });
  add('meta', { property: 'og:title', content: title });
  if (meta.description) {
    add('meta', { property: 'og:description', content: meta.description });
  }
  add('meta', { property: 'og:url', content: url });
  add('meta', { property: 'og:locale', content: OG_LOCALES[meta.language] });
  add('meta', { property: 'og:image', content: image });
  add('meta', { property: 'og:image:width', content: '1200' });
  add('meta', { property: 'og:image:height', content: '630' });
  add('meta', { property: 'og:image:alt', content: title });
  add('meta', { name: 'twitter:card', content: 'summary_large_image' });
  add('meta', { name: 'twitter:title', content: title });
  if (meta.description) {
    add('meta', { name: 'twitter:description', content: meta.description });
  }
  add('meta', { name: 'twitter:image', content: image });

  for (const block of meta.jsonLd ?? []) {
    tags.push({
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      text: JSON.stringify(block),
    });
  }

  return tags;
}

const escapeAttr = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escapeText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * JSON inside <script> must not be able to close the tag. JSON.stringify
 * leaves "</script>" alone, so escape every "<".
 */
const escapeJson = (value: string) => value.replace(/</g, '\\u003c');

/** The tags as HTML, for the prerender. Every tag carries data-seo. */
export function headTagsToHtml(tags: HeadTag[]): string {
  return tags
    .map(({ tag, attrs, text }) => {
      const attributes = Object.entries({ ...attrs, 'data-seo': '' })
        .map(([key, value]) =>
          value === '' ? ` ${key}` : ` ${key}="${escapeAttr(value)}"`,
        )
        .join('');
      if (tag === 'meta' || tag === 'link') return `<${tag}${attributes}>`;
      const body =
        tag === 'script' ? escapeJson(text ?? '') : escapeText(text ?? '');
      return `<${tag}${attributes}>${body}</${tag}>`;
    })
    .join('\n    ');
}
