import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { render, screen } from '@/test/utils';
import { vi } from 'vitest';
import Blog from '../Blog';
import { POSTS, allPosts, formatPublished } from '@/data/blog';
import { usePageLanguage } from '@/hooks/use-page-language';
import { BLOG_POSTS, LANGUAGES } from '@/lib/site';
import en from '@/locales/en/translation.json';
import es from '@/locales/es/translation.json';
import fr from '@/locales/fr/translation.json';
import de from '@/locales/de/translation.json';

vi.mock('@/hooks/use-page-language', () => ({
  usePageLanguage: vi.fn(() => 'en'),
}));

const dictionaries = { en, es, fr, de };
type PostCopy = { title: string; seoTitle: string; description: string };

describe('Blog page', () => {
  beforeEach(() => {
    vi.mocked(usePageLanguage).mockReturnValue('en');
  });

  it('lists every article under one h1, linked to its page', () => {
    render(<Blog />);

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('blog.title');
    for (const { slug } of POSTS) {
      const link = screen.getByRole('link', {
        name: `blog.posts.${slug}.title`,
      });
      expect(link).toHaveAttribute('href', `/blog/${slug}`);
      expect(link).not.toHaveAttribute('hreflang');
    }
    expect(screen.queryByText('blog.inEnglish')).not.toBeInTheDocument();
  });

  it('sends French and German readers to the English text, and says so', () => {
    vi.mocked(usePageLanguage).mockReturnValue('fr');
    render(<Blog />);

    for (const { slug } of POSTS) {
      const link = screen.getByRole('link', {
        name: `blog.posts.${slug}.title`,
      });
      expect(link).toHaveAttribute('href', `/blog/${slug}`);
      expect(link).toHaveAttribute('hreflang', 'en');
    }
    expect(screen.getAllByText('blog.inEnglish')).toHaveLength(POSTS.length);
  });

  it('shows the newest article first', () => {
    const dates = allPosts().map((post) => post.published);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('writes dates the way each language reads them', () => {
    expect(formatPublished('2026-12-20', 'en')).toBe('December 20, 2026');
    expect(formatPublished('2026-12-20', 'es')).toBe('20 de diciembre de 2026');
  });
});

describe('the articles', () => {
  const locales = resolve(__dirname, '../../locales');

  it('has the same list in the page data and the route list', () => {
    expect(POSTS.map(({ slug }) => slug).sort()).toEqual(
      BLOG_POSTS.map(({ slug }) => slug).sort(),
    );
  });

  it('has a text for every language it claims, and none it does not', () => {
    for (const { slug, languages } of BLOG_POSTS) {
      for (const language of LANGUAGES) {
        const file = join(locales, language, 'blog', `${slug}.json`);
        expect(existsSync(file), file).toBe(
          (languages as readonly string[]).includes(language),
        );
      }
    }
  });

  it('has a title and description in all four languages', () => {
    for (const { slug } of POSTS) {
      for (const dictionary of Object.values(dictionaries)) {
        const posts: Record<string, PostCopy> = dictionary.blog.posts;
        expect(posts[slug].title).toBeTruthy();
        expect(posts[slug].seoTitle).toBeTruthy();
        expect(posts[slug].description).toBeTruthy();
      }
    }
  });

  // Google cuts titles near 60 characters and descriptions near 160.
  it('keeps search titles and descriptions to a length Google shows', () => {
    for (const dictionary of Object.values(dictionaries)) {
      const pages = [
        dictionary.seo.blog,
        ...Object.values(dictionary.blog.posts).map((post) => ({
          title: post.seoTitle,
          description: post.description,
        })),
      ];
      for (const page of pages) {
        expect(page.title.length + 16).toBeLessThanOrEqual(70);
        expect(page.description.length).toBeLessThanOrEqual(160);
      }
    }
  });
});
