#!/usr/bin/env node
/**
 * Prerenders every page in every language into dist/, then writes the
 * sitemap and robots.txt for the same URLs.
 *
 * Runs after `vite build` (the browser bundle, dist/) and
 * `vite build --ssr src/entry-server.tsx` (the renderer, dist-ssr/). Each
 * page becomes dist/<language>/<path>/index.html with its own <html lang>,
 * title, description, canonical, hreflang, social card and JSON-LD, and the
 * page's content in #root for the browser to hydrate.
 *
 * Before this, every URL answered with the same empty <div id="root">, and
 * search engines, link previews and AI crawlers that don't run JavaScript
 * saw nothing at all.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');

const {
  render,
  INDEXABLE_PATHS,
  NOINDEX_PATHS,
  SITE_URL,
  absoluteUrl,
  localizedPath,
  pageLanguages,
} = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

const template = readFileSync(join(dist, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html has no empty #root to prerender into.');
}

/** "/es/projects" → dist/es/projects/index.html; "/" → dist/index.html. */
const fileFor = (url) =>
  join(dist, ...url.split('/').filter(Boolean), 'index.html');

function writePage(url, file, { html, head, language }) {
  // Content streamed out of order arrives as hidden <div id="S:…"> segments
  // and inline scripts; crawlers without JavaScript and the CSP both lose.
  // entry-server turns that off; fail loudly if it comes back.
  if (/<script|id="S:\d/.test(html)) {
    throw new Error(
      `${url} rendered out of order: a Suspense boundary was outlined (see progressiveChunkSize in entry-server.tsx).`,
    );
  }
  const page = template
    .replace(/<html lang="[^"]*"/, `<html lang="${language}"`)
    .replace('</head>', `    ${head}\n  </head>`)
    .replace(
      '<div id="root"></div>',
      // main.tsx hydrates only when this matches the URL it was opened at;
      // anything else (the 404 page served for an unknown URL) renders fresh.
      `<div id="root" data-prerendered="${url}">${html}</div>`,
    );
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page, 'utf8');
}

let count = 0;
for (const path of [...INDEXABLE_PATHS, ...NOINDEX_PATHS]) {
  // Most pages exist in every language; the Colombia page only in Spanish,
  // the articles in English and Spanish.
  for (const language of pageLanguages(path)) {
    const url = localizedPath(path, language);
    writePage(url, fileFor(url), await render(url));
    count++;
  }
}

// Served by Vercel, with a 404 status, for any URL that isn't a file.
writePage('/404', join(dist, '404.html'), await render('/404'));

/**
 * The date a page last changed, from git: the newest commit touching the
 * files that page is made of. Build dates would claim every page changed on
 * every deploy, and Google stops trusting a lastmod that does that.
 */
const PAGE_SOURCES = {
  '/': ['src/pages/Home.tsx', 'src/sections', 'src/data/consulting.ts'],
  '/projects': ['src/pages/Projects.tsx', 'src/data/timeline.ts'],
  '/oss': ['src/pages/OpenSource.tsx', 'src/data/open-source.ts'],
  '/contact': ['src/pages/Contact.tsx'],
  '/checklist': ['src/pages/Checklist.tsx'],
  '/privacy': ['src/pages/Privacy.tsx'],
  '/consultor-software-colombia': [
    'src/pages/Colombia.tsx',
    'src/data/colombia.ts',
    'src/data/services.ts',
  ],
  '/blog': ['src/pages/Blog.tsx', 'src/data/blog.ts'],
};
const SERVICE_SOURCES = ['src/pages/Service.tsx', 'src/data/services.ts'];
const CASE_STUDY_SOURCES = ['src/pages/CaseStudy.tsx', 'src/data/timeline.ts'];
const POST_SOURCES = ['src/pages/BlogPost.tsx', 'src/data/blog.ts'];
const lastModified = (path) => {
  const sources =
    PAGE_SOURCES[path] ??
    (path.startsWith('/services/')
      ? SERVICE_SOURCES
      : path.startsWith('/blog/')
        ? POST_SOURCES
        : CASE_STUDY_SOURCES);
  try {
    const date = execFileSync(
      'git',
      ['log', '-1', '--format=%cs', '--', ...sources, 'src/locales'],
      { cwd: root, encoding: 'utf8' },
    ).trim();
    if (date) return date;
  } catch {
    // No git (or a shallow clone without these files): use the build day.
  }
  return new Date().toISOString().slice(0, 10);
};

const alternates = (path) => {
  const languages = pageLanguages(path);
  const fallback = languages.includes('en') ? 'en' : languages[0];
  return [
    ...languages.map(
      (language) =>
        `    <xhtml:link rel="alternate" hreflang="${language}" href="${absoluteUrl(localizedPath(path, language))}"/>`,
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(localizedPath(path, fallback))}"/>`,
  ].join('\n');
};

const urls = INDEXABLE_PATHS.flatMap((path) => {
  const lastmod = lastModified(path);
  return pageLanguages(path).map(
    (language) =>
      `  <url>\n    <loc>${absoluteUrl(localizedPath(path, language))}</loc>\n    <lastmod>${lastmod}</lastmod>\n${alternates(path)}\n  </url>`,
  );
});

writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`,
  'utf8',
);

writeFileSync(
  join(dist, 'robots.txt'),
  `# https://www.robotstxt.org/robotstxt.html
User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`,
  'utf8',
);

rmSync(ssrDir, { recursive: true, force: true });

console.warn(
  `Prerendered ${count} pages + 404.html; sitemap.xml lists ${urls.length} URLs.`,
);
