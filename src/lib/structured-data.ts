import type { TFunction } from 'i18next';
import type { TimelineItem } from '@/data/timeline';
import type { Post } from '@/data/blog';
import {
  BLOG_PATH,
  blogPostPath,
  SITE_URL,
  absoluteUrl,
  localizedPath,
  ogImagePath,
  type Language,
} from './site';

/**
 * JSON-LD for search engines and AI assistants. Everything here is read from
 * the same data and locale strings the page shows: structured data that says
 * more than the page does is a spam signal, and a fact in JSON-LD that the
 * page doesn't is a claim nobody can check.
 */

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** The public address the footer shows on every page. */
export const CONTACT_EMAIL = 'andresfelipe9619@gmail.com';

/**
 * Every profile the footer links to. Search engines and AI assistants use
 * `sameAs` to tie these to one person, so keep it in step with the footer.
 */
export const SAME_AS = [
  'https://github.com/andresfelipe9619',
  'https://www.linkedin.com/in/suarezdev96/',
  'https://www.instagram.com/suarezdev96/',
] as const;

export function personJsonLd(t: TFunction) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Andrés Suárez',
    url: SITE_URL,
    image: absoluteUrl('/me.jpeg'),
    jobTitle: 'Senior Software & Solutions Engineer',
    description: t('seo.home.description'),
    email: `mailto:${CONTACT_EMAIL}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Cali',
      addressCountry: 'CO',
    },
    sameAs: [...SAME_AS],
  };
}

/** The site itself, so search engines know its name and who runs it. */
export function websiteJsonLd(t: TFunction, language: Language) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'Andrés Suárez',
    url: SITE_URL,
    description: t('seo.home.description'),
    inLanguage: language,
    publisher: { '@id': PERSON_ID },
  };
}

export function caseStudyJsonLd(
  project: TimelineItem,
  headline: string,
  language: Language,
) {
  const url = absoluteUrl(
    localizedPath(`/case-studies/${project.caseStudyId ?? ''}`, language),
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description: project.summary ?? project.description,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl('/og-card.jpg'),
    // The case study pages themselves are written in English.
    inLanguage: 'en',
    author: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    publisher: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    ...(project.stack?.length ? { keywords: project.stack.join(', ') } : {}),
    ...(project.area ? { articleSection: project.area } : {}),
  };
}

/** The blog page: the articles it lists, each in the language it links to. */
export function blogJsonLd(
  t: TFunction,
  language: Language,
  posts: readonly Post[],
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: t('blog.title'),
    description: t('seo.blog.description'),
    url: absoluteUrl(localizedPath(BLOG_PATH, language)),
    inLanguage: language,
    author: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    blogPost: posts.map((post) => {
      const postLanguage = post.languages.includes(language) ? language : 'en';
      return {
        '@type': 'BlogPosting',
        headline: t(`blog.posts.${post.slug}.title`),
        url: absoluteUrl(localizedPath(blogPostPath(post.slug), postLanguage)),
        datePublished: post.published,
        inLanguage: postLanguage,
      };
    }),
  };
}

/** One article, as the page shows it. */
export function blogPostingJsonLd(
  post: Post,
  headline: string,
  description: string,
  language: Language,
  wordCount: number,
) {
  const path = blogPostPath(post.slug);
  const url = absoluteUrl(localizedPath(path, language));
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline,
    description,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl(ogImagePath(path, language)),
    datePublished: post.published,
    dateModified: post.published,
    inLanguage: language,
    wordCount,
    author: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
    publisher: { '@id': PERSON_ID, '@type': 'Person', name: 'Andrés Suárez' },
  };
}
