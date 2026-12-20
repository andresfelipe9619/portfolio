/* eslint-disable react-refresh/only-export-components -- a build-time entry run once in Node, never hot-reloaded. */
/**
 * Build-time renderer. scripts/prerender.mjs bundles this with
 * `vite build --ssr` and calls render() once per page and language, so every
 * URL ships real HTML (for crawlers, link previews and AI search) that the
 * browser then hydrates. Never shipped to visitors.
 */
import { StrictMode, Suspense } from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import App from './App';
import { SiteAnalytics } from './components/site-analytics';
import i18n, { i18nReady } from './lib/i18n';
import { SeoCollectorContext, type SeoCollector } from './lib/seo-collector';
import { buildHeadTags, headTagsToHtml } from './lib/seo-head';
import { basenameFor, languageFromPath, type Language } from './lib/site';

export {
  INDEXABLE_PATHS,
  NOINDEX_PATHS,
  LANGUAGES,
  SITE_URL,
  absoluteUrl,
  localizedPath,
  pageLanguages,
} from './lib/site';

export interface RenderResult {
  html: string;
  head: string;
  language: string;
}

async function renderOnce(
  url: string,
  language: Language,
  collector: SeoCollector,
) {
  // The same tree main.tsx hydrates, with a static router in place of the
  // browser one. Matching Suspense boundaries matter: hydration walks them.
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <SeoCollectorContext.Provider value={collector}>
          <SiteAnalytics />
          <Suspense fallback={<div>Loading...</div>}>
            <StaticRouter location={url} basename={basenameFor(language)}>
              <App />
            </StaticRouter>
          </Suspense>
        </SeoCollectorContext.Provider>
      </MotionConfig>
    </StrictMode>,
    // React outlines any Suspense boundary bigger than this into a hidden
    // <div id="S:…"> plus an inline script that moves it into place, so a
    // stream can show something sooner. A prerender has nobody waiting: keep
    // every boundary inline, readable without JavaScript and without inline
    // scripts the CSP would refuse.
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  );
  return prelude;
}

export async function render(url: string): Promise<RenderResult> {
  const language = languageFromPath(url);
  await i18nReady;
  await i18n.changeLanguage(language);

  const collector: SeoCollector = {};
  const prelude = await renderOnce(url, language, collector);

  let html = '';
  for await (const chunk of prelude) html += chunk.toString();

  return {
    html,
    head: collector.meta ? headTagsToHtml(buildHeadTags(collector.meta)) : '',
    language,
  };
}
