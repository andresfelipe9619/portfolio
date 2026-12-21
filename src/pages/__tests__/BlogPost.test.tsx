import { Suspense } from 'react';
import { render, screen, within } from '@/test/utils';
import { Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import BlogPost from '../BlogPost';
import { BOOKING_URL } from '@/data/consulting';
import { POSTS, loadArticle, readingMinutes, wordCount } from '@/data/blog';
import { usePageLanguage } from '@/hooks/use-page-language';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn(), logKeyEvent: vi.fn() }));
vi.mock('@/hooks/use-page-language', () => ({
  usePageLanguage: vi.fn(() => 'en'),
}));

const renderAt = (path: string) =>
  render(
    <Suspense fallback={<p>loading</p>}>
      <Routes>
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </Suspense>,
    { initialEntries: [path] },
  );

describe('Blog post page', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.mocked(usePageLanguage).mockReturnValue('en');
  });

  it.each(POSTS.map((post) => [post.slug, post.service] as const))(
    'renders /blog/%s with its text, one h1 and the booking link',
    async (slug, service) => {
      // Load the text first: the first dynamic import of a JSON file can
      // take longer than findBy's one second on a busy CI runner.
      const article = await loadArticle('en', slug);
      renderAt(`/blog/${slug}`);

      const h1 = await screen.findByRole('heading', { level: 1 });
      expect(h1).toHaveTextContent(`blog.posts.${slug}.title`);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

      const [firstHeading] = article.body.flatMap((block) =>
        block.type === 'h2' ? [block.text] : [],
      );
      expect(
        screen.getByRole('heading', { level: 2, name: firstHeading }),
      ).toBeInTheDocument();

      // The footer links the services too: look inside the closing box.
      const cta = within(screen.getByRole('region', { name: 'blog.ctaTitle' }));
      expect(cta.getByRole('link', { name: 'blog.cta' })).toHaveAttribute(
        'href',
        BOOKING_URL,
      );
      expect(
        cta.getByRole('link', { name: /services\.items\..*\.name/ }),
      ).toHaveAttribute('href', `/services/${service}`);
      expect(screen.getByRole('link', { name: 'blog.back' })).toHaveAttribute(
        'href',
        '/blog',
      );
    },
  );

  it('is a 404 for an article that does not exist', () => {
    renderAt('/blog/nope');
    expect(screen.getByText('404')).toBeInTheDocument();
  });

  it('is a 404 in a language the article is not written in', () => {
    vi.mocked(usePageLanguage).mockReturnValue('de');
    renderAt(`/blog/${POSTS[0].slug}`);
    expect(screen.getByText('404')).toBeInTheDocument();
  });
});

describe('article texts', () => {
  it.each(POSTS.map(({ slug }) => slug))(
    '%s reads the same in English and Spanish, block for block',
    async (slug) => {
      const [english, spanish] = await Promise.all([
        loadArticle('en', slug),
        loadArticle('es', slug),
      ]);
      expect(spanish.body.map((block) => block.type)).toEqual(
        english.body.map((block) => block.type),
      );
      english.body.forEach((block, i) => {
        const other = spanish.body[i];
        if (block.type === 'ul' && other.type === 'ul') {
          expect(other.items).toHaveLength(block.items.length);
        }
      });
      // Long enough to be worth reading, short enough to finish.
      expect(wordCount(english)).toBeGreaterThan(500);
      expect(readingMinutes(english)).toBeLessThanOrEqual(8);
    },
  );

  it('fails loudly for a text that does not exist', async () => {
    await expect(loadArticle('fr', POSTS[0].slug)).rejects.toThrow(
      /No article/,
    );
  });
});
