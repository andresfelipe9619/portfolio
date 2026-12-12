import { enableSessionReplay } from './instrument';

import { StrictMode, Suspense } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { initGA } from './lib/ga';
import { initClarity } from './lib/clarity';
import { rootErrorHandlers } from './lib/root-error-handlers';
import { MotionConfig } from 'motion/react';
import { hasConsent, onConsentChange } from './lib/consent';
import { ConsentedAnalytics } from './components/consented-analytics';
import { LanguageRouter } from './components/language-router';
import { i18nReady } from './lib/i18n';
import { redirectToPreferredLanguage } from './lib/language-preference';

/**
 * Measurement boots only for visitors who said yes — on first load if they
 * already agreed, or the moment they press accept on the banner.
 */
const bootMeasurement = () => {
  if (!hasConsent()) return;
  initGA();
  initClarity();
  void enableSessionReplay();
};

const app = (
  <StrictMode>
    {/* Transforms and layout animations stand down for reduced-motion visitors. */}
    <MotionConfig reducedMotion="user">
      <ConsentedAnalytics />
      <Suspense fallback={<div>Loading...</div>}>
        <LanguageRouter>
          <App />
        </LanguageRouter>
      </Suspense>
    </MotionConfig>
  </StrictMode>
);

if (!redirectToPreferredLanguage()) {
  bootMeasurement();
  onConsentChange(bootMeasurement);

  const container = document.getElementById('root')!;
  const trim = (path: string) => path.replace(/(.)\/$/, '$1');
  // Every page is prerendered at build time (scripts/prerender.mjs), so its
  // HTML is already here: hydrate it once its dictionary has arrived, or
  // React would render English over a Spanish page and throw both away.
  // Anything else (Vercel's 404.html under an unknown URL, a preview-only
  // route) is HTML for some other page, so it's cleared and rendered fresh.
  const prerendered = container.dataset.prerendered;
  const matches =
    prerendered !== undefined &&
    trim(prerendered) === trim(window.location.pathname);
  void i18nReady.finally(() => {
    if (matches) {
      hydrateRoot(container, app, rootErrorHandlers);
    } else {
      container.replaceChildren();
      createRoot(container, rootErrorHandlers).render(app);
    }
  });
}
