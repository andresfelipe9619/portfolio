import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, waitFor } from '@/test/utils';
import { Seo } from '../seo';
import { SeoCollectorContext, type SeoCollector } from '@/lib/seo-collector';

const all = (selector: string, attribute: string) =>
  [...document.head.querySelectorAll(selector)].map((node) =>
    node.getAttribute(attribute),
  );

const headTags = () => ({
  title: document.title,
  descriptions: all('meta[name="description"]', 'content'),
  canonicals: all('link[rel="canonical"]', 'href'),
  robots: all('meta[name="robots"]', 'content'),
});

describe('Seo', () => {
  beforeEach(() => {
    document.head.querySelectorAll('[data-seo]').forEach((n) => n.remove());
  });

  it('renders a suffixed title, a description and a canonical on the site host', async () => {
    render(
      <Seo title="Projects" description="Selected work." path="/projects" />,
    );

    await waitFor(() => {
      expect(headTags()).toEqual({
        title: 'Projects | Andrés Suárez',
        descriptions: ['Selected work.'],
        canonicals: ['https://www.andressuarez.dev/projects'],
        robots: [],
      });
    });
  });

  it('points every language at its own URL, with English as x-default', async () => {
    render(<Seo title="Home" path="/" />);

    await waitFor(() => {
      expect(
        [...document.head.querySelectorAll('link[rel="alternate"]')].map(
          (l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`,
        ),
      ).toEqual([
        'en https://www.andressuarez.dev/',
        'es https://www.andressuarez.dev/es/',
        'fr https://www.andressuarez.dev/fr/',
        'de https://www.andressuarez.dev/de/',
        'x-default https://www.andressuarez.dev/',
      ]);
    });
  });

  it('points a two-language page at those two alone', async () => {
    render(<Seo title="Article" path="/blog/before-you-inherit-code" />);

    await waitFor(() => {
      expect(
        [...document.head.querySelectorAll('link[rel="alternate"]')].map(
          (l) => `${l.getAttribute('hreflang')} ${l.getAttribute('href')}`,
        ),
      ).toEqual([
        'en https://www.andressuarez.dev/blog/before-you-inherit-code',
        'es https://www.andressuarez.dev/es/blog/before-you-inherit-code',
        'x-default https://www.andressuarez.dev/blog/before-you-inherit-code',
      ]);
    });
  });

  it('gives every page its own social card', async () => {
    render(<Seo title="Open source" description="Tools." path="/oss" />);

    await waitFor(() => {
      expect(all('meta[property="og:url"]', 'content')).toEqual([
        'https://www.andressuarez.dev/oss',
      ]);
    });
    expect(all('meta[property="og:title"]', 'content')).toEqual([
      'Open source | Andrés Suárez',
    ]);
    expect(all('meta[property="og:image"]', 'content')).toEqual([
      'https://www.andressuarez.dev/og/oss.en.jpg',
    ]);
    expect(all('meta[name="twitter:image"]', 'content')).toEqual([
      'https://www.andressuarez.dev/og/oss.en.jpg',
    ]);
  });

  it('keeps the portrait card for the home page', async () => {
    render(<Seo title="Home" path="/" />);

    await waitFor(() => {
      expect(all('meta[property="og:image"]', 'content')).toEqual([
        'https://www.andressuarez.dev/og-card.jpg',
      ]);
    });
  });

  // The bug this component exists to prevent: two canonicals on one page.
  it('replaces the previous page tags instead of adding to them', async () => {
    const { rerender } = render(<Seo title="One" path="/one" />);
    await waitFor(() => expect(document.title).toBe('One | Andrés Suárez'));

    rerender(<Seo title="Two" path="/two" />);

    await waitFor(() => {
      expect(headTags().canonicals).toEqual([
        'https://www.andressuarez.dev/two',
      ]);
    });
    expect(
      document.head.querySelectorAll('meta[property="og:title"]'),
    ).toHaveLength(1);
  });

  // A noindex page pointing its canonical somewhere is a contradiction
  // search engines have to resolve for you. Better not to ask.
  it('marks noindex pages as such and gives them no canonical or hreflang', async () => {
    render(<Seo title="Nope" path="/nope" noIndex />);

    await waitFor(() => {
      expect(headTags().robots).toEqual(['noindex, follow']);
    });
    expect(headTags().canonicals).toEqual([]);
    expect(all('link[rel="alternate"]', 'href')).toEqual([]);
  });

  it('omits the description tag when there is nothing to say', async () => {
    render(<Seo title="Quiet" path="/quiet" />);

    await waitFor(() => {
      expect(document.title).toBe('Quiet | Andrés Suárez');
    });
    expect(headTags().descriptions).toEqual([]);
  });

  it('writes JSON-LD blocks', async () => {
    render(
      <Seo title="Home" path="/" jsonLd={[{ '@type': 'Person', name: 'A' }]} />,
    );

    await waitFor(() => {
      const blocks = all('script[type="application/ld+json"]', 'type');
      expect(blocks).toHaveLength(1);
    });
    const block = document.head.querySelector(
      'script[type="application/ld+json"]',
    );
    expect(JSON.parse(block?.textContent ?? '')).toEqual({
      '@type': 'Person',
      name: 'A',
    });
  });

  it('hands its meta to the prerender when rendered inside a collector', () => {
    const collector: SeoCollector = {};
    render(
      <SeoCollectorContext.Provider value={collector}>
        <Seo title="Projects" path="/projects" />
      </SeoCollectorContext.Provider>,
    );

    expect(collector.meta).toMatchObject({
      title: 'Projects',
      path: '/projects',
      language: 'en',
    });
  });
});

// index.html is the template every page is prerendered into. Anything
// page-specific in it would ship on every page next to that page's own tag:
// two titles, two canonicals, a social card that describes the wrong page.
describe('index.html', () => {
  const html = readFileSync(resolve(__dirname, '../../../index.html'), 'utf8');
  // Comments don't count — index.html explains in one why these tags are gone.
  const head = html
    .slice(0, html.indexOf('</head>'))
    .replace(/<!--[\s\S]*?-->/g, '');

  it('ships no static <title>', () => {
    expect(head).not.toMatch(/<title>/);
  });

  it('ships no static description, canonical or keywords', () => {
    expect(head).not.toMatch(/name="description"/);
    expect(head).not.toMatch(/rel="canonical"/);
    expect(head).not.toMatch(/name="keywords"/);
  });

  it('ships no static social card or JSON-LD', () => {
    expect(head).not.toMatch(/property="og:/);
    expect(head).not.toMatch(/name="twitter:/);
    expect(head).not.toMatch(/application\/ld\+json/);
  });

  it('has the empty #root the prerender fills', () => {
    expect(html).toContain('<div id="root"></div>');
  });
});
