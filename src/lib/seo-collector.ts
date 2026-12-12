import { createContext } from 'react';
import type { PageMeta } from './seo-head';

/**
 * Filled in during the build-time prerender: the page's <Seo> leaves its
 * meta here, and the prerender writes the matching tags into the HTML file.
 * Absent (null) in the browser.
 */
export interface SeoCollector {
  meta?: PageMeta;
}

export const SeoCollectorContext = createContext<SeoCollector | null>(null);
