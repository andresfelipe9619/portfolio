import { reactErrorHandler } from '@sentry/react';
import type { RootOptions } from 'react-dom/client';

const reportRecoverable = reactErrorHandler();

/**
 * How the React root reports errors to Sentry.
 *
 * There is deliberately no `onCaughtError`. Everything React catches is caught
 * by our `Sentry.ErrorBoundary`, which reports it already, and hands that
 * event's ID to the "Submit Diagnostic Report" button. With `onCaughtError`
 * wired up as well, every crash was captured twice: Sentry's Dedupe kept the
 * first copy, and visitor feedback got filed against the copy it threw away.
 *
 * Recoverable errors are mostly hydration mismatches: the prerendered HTML
 * and the first browser render disagreed, and React rebuilt the page. Sentry
 * gets them everywhere; outside production they are also logged, because
 * Sentry's handler is silent and a mismatch otherwise looks like a page that
 * works.
 */
export const rootErrorHandlers = {
  onUncaughtError: reactErrorHandler(),
  onRecoverableError: (error, errorInfo) => {
    reportRecoverable(error, errorInfo);
    if (import.meta.env.VITE_VERCEL_ENV !== 'production') {
      console.warn('[recoverable]', error);
    }
  },
} satisfies RootOptions;
