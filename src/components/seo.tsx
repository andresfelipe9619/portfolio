import { useContext, useEffect } from 'react';
import { buildHeadTags, type PageMeta } from '@/lib/seo-head';
import { SeoCollectorContext } from '@/lib/seo-collector';
import { usePageLanguage } from '@/hooks/use-page-language';

type SeoProps = Omit<PageMeta, 'language'>;

/**
 * Per-page title, description, canonical, hreflang, social card and JSON-LD.
 *
 * The tags reach the page twice, on purpose, with one builder
 * (buildHeadTags) so the two can't drift:
 *
 * - At build time the prerender writes them into each page's HTML, for
 *   crawlers and link previews that never run JavaScript.
 * - In the browser this component replaces them after every navigation.
 *
 * It renders nothing itself. React 19 hoists <title> and <meta> rendered in
 * components, but it adds them next to the prerendered ones instead of
 * replacing them, which is how pages once shipped two canonicals.
 */
export function Seo(props: SeoProps) {
  const language = usePageLanguage();
  const collector = useContext(SeoCollectorContext);
  const meta: PageMeta = { ...props, language };

  // Rendering on the server: hand the meta to the prerender, nothing else.
  if (collector) collector.meta = meta;

  const key = JSON.stringify(meta);
  useEffect(() => {
    const current: PageMeta = JSON.parse(key);
    const head = document.head;
    head.querySelectorAll('[data-seo]').forEach((node) => node.remove());
    for (const { tag, attrs, text } of buildHeadTags(current)) {
      if (tag === 'title') {
        document.title = text ?? '';
        continue;
      }
      const element = document.createElement(tag);
      for (const [name, value] of Object.entries(attrs)) {
        element.setAttribute(name, value);
      }
      element.setAttribute('data-seo', '');
      if (text) element.textContent = text;
      head.appendChild(element);
    }
  }, [key]);

  return null;
}
