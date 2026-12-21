import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  BLOG_POSTS,
  COLOMBIA_PATH,
  INDEXABLE_PATHS,
  LANGUAGES,
  NOINDEX_PATHS,
  SERVICE_SLUGS,
  SITE_URL,
  basenameFor,
  blogPostPath,
  languageFromPath,
  localizedPath,
  ogImagePath,
  pageLanguages,
  stripLanguage,
} from '../site';

describe('language URLs', () => {
  it.each([
    ['/', 'en'],
    ['/projects', 'en'],
    ['/es/', 'es'],
    ['/es', 'es'],
    ['/fr/contact', 'fr'],
    ['/de/case-studies/proaxdata', 'de'],
    // English has no prefix; "/en/…" is just an unknown English page.
    ['/en/projects', 'en'],
    ['/esperanto', 'en'],
  ])('%s is in %s', (path, language) => {
    expect(languageFromPath(path)).toBe(language);
  });

  it('puts English at the root and the others under a prefix', () => {
    expect(localizedPath('/', 'en')).toBe('/');
    expect(localizedPath('/', 'es')).toBe('/es/');
    expect(localizedPath('/projects', 'en')).toBe('/projects');
    expect(localizedPath('/projects', 'de')).toBe('/de/projects');
  });

  it('strips the prefix back off', () => {
    expect(stripLanguage('/es/projects')).toBe('/projects');
    expect(stripLanguage('/es/')).toBe('/');
    expect(stripLanguage('/es')).toBe('/');
    expect(stripLanguage('/projects')).toBe('/projects');
  });

  it('gives the router a basename only for prefixed languages', () => {
    expect(basenameFor('en')).toBe('');
    expect(basenameFor('fr')).toBe('/fr');
  });
});

describe('the route list', () => {
  it('indexes the blog and every article', () => {
    expect(INDEXABLE_PATHS).toContain('/blog');
    for (const { slug } of BLOG_POSTS) {
      expect(INDEXABLE_PATHS).toContain(blogPostPath(slug));
    }
    expect(NOINDEX_PATHS).not.toContain('/blog');
  });

  it('lists every case study page', () => {
    expect(INDEXABLE_PATHS).toEqual(
      expect.arrayContaining([
        '/case-studies/sentir-creativo',
        '/case-studies/proaxdata',
      ]),
    );
  });

  it('lists every service page', () => {
    for (const slug of SERVICE_SLUGS) {
      expect(INDEXABLE_PATHS).toContain(`/services/${slug}`);
    }
  });

  it('keeps the Colombia page in Spanish only, and every other page in all four', () => {
    expect(INDEXABLE_PATHS).toContain(COLOMBIA_PATH);
    expect(pageLanguages(COLOMBIA_PATH)).toEqual(['es']);
    expect(pageLanguages('/projects')).toEqual(LANGUAGES);
  });

  it('keeps the articles in English and Spanish, and the blog list in all four', () => {
    expect(pageLanguages('/blog')).toEqual(LANGUAGES);
    expect(pageLanguages('/blog/before-you-inherit-code')).toEqual([
      'en',
      'es',
    ]);
  });
});

describe('social cards', () => {
  const publicDir = resolve(__dirname, '../../../public');

  it('gives every indexable page but the home its own card per language', () => {
    expect(ogImagePath('/services/cloud-cost', 'es')).toBe(
      '/og/services-cloud-cost.es.jpg',
    );
    expect(ogImagePath('/', 'fr')).toBe('/og-card.jpg');
    expect(ogImagePath('/blog', 'en')).toBe('/og/blog.en.jpg');
    expect(ogImagePath('/blog/cut-aws-bill-without-rewrite', 'es')).toBe(
      '/og/blog-cut-aws-bill-without-rewrite.es.jpg',
    );
    expect(ogImagePath('/test-error', 'en')).toBe('/og-card.jpg');
  });

  // A card that points at a missing file shows no picture at all.
  it('has a file for every card (run scripts/og-images.py)', () => {
    const files = INDEXABLE_PATHS.flatMap((path) =>
      pageLanguages(path).map((language) => ogImagePath(path, language)),
    );
    const missing = files.filter((file) => !existsSync(join(publicDir, file)));
    expect(missing).toEqual([]);
  });
});

// One host. The old vercel.app address lingered in canonicals, social cards,
// JSON-LD, the sitemap, robots.txt and Sentry long after the domain was back.
describe('the site host', () => {
  const repo = resolve(__dirname, '../../..');
  const filesUnder = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) {
        return name === '__tests__' ? [] : filesUnder(path);
      }
      return /\.(tsx?|json|html|txt|mjs)$/.test(name) ? [path] : [];
    });

  it('is www.andressuarez.dev', () => {
    expect(SITE_URL).toBe('https://www.andressuarez.dev');
  });

  it('is the only host the app, public files and index.html mention', () => {
    const files = [
      ...filesUnder(join(repo, 'src')),
      ...filesUnder(join(repo, 'public')),
      ...filesUnder(join(repo, 'scripts')),
      join(repo, 'index.html'),
    ];
    const offenders = files.filter((file) =>
      /vercel\.app/.test(readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });

  it('is what llms.txt links to, with full URLs', () => {
    const llms = readFileSync(join(repo, 'public', 'llms.txt'), 'utf8');
    const urls = llms.match(/https?:\/\/[^\s)]+/g) ?? [];
    const onSite = urls.filter((url) => url.includes('andressuarez.dev'));
    expect(onSite.length).toBeGreaterThan(5);
    expect(onSite.every((url) => url.startsWith(SITE_URL))).toBe(true);
    expect(llms).toContain(`${SITE_URL}/blog/before-you-inherit-code`);
    expect(llms).not.toMatch(/^- `\//m);
  });

  it('is where the old vercel.app host redirects, permanently', () => {
    const vercel = JSON.parse(
      readFileSync(join(repo, 'vercel.json'), 'utf8'),
    ) as {
      redirects: Array<{
        has?: Array<{ value: string }>;
        destination: string;
        permanent: boolean;
      }>;
    };
    const redirect = vercel.redirects.find((r) =>
      r.has?.some((h) => h.value.endsWith('.vercel.app')),
    );
    expect(redirect).toMatchObject({
      destination: `${SITE_URL}/:path*`,
      permanent: true,
    });
  });
});
