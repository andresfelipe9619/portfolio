import { lazy, Suspense } from 'react';
import { useIsClient } from '@/hooks/use-is-client';

// Loaded after the page is up, so it never competes with the first paint.
const Analytics = lazy(() =>
  import('@vercel/analytics/react').then((m) => ({ default: m.Analytics })),
);

/**
 * Vercel Web Analytics for every visitor. It sets no cookies and keeps
 * nothing on the device, so it doesn't wait for the consent banner: most
 * people never answer it, and a visit count that misses them is no count.
 * Google Analytics and Clarity, which do use cookies, still wait for a yes.
 */
export function SiteAnalytics() {
  return useIsClient() ? (
    <Suspense fallback={null}>
      <Analytics />
    </Suspense>
  ) : null;
}
