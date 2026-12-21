import { ThemeProvider } from '@/components/theme-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from 'sonner';
import { cn } from '@/lib/utils';
import { Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { lazy, useEffect, useState, Suspense } from 'react';
import { LoadingOverlay } from '@/components/loading-overlay';
import { RouteFallback } from '@/components/route-fallback';
import { Header } from '@/components/ui/navbar/header.tsx';
import { useKeyListener } from '@/hooks/useKeyListener.tsx';
import { useHackAttemptEasterEgg } from '@/hooks/use-easter-egg';
import { useWebMCP } from '@/hooks/use-web-mcp';
import { useDocumentLanguage } from '@/hooks/use-document-language';
import { logPageView } from './lib/ga';
import { COLOMBIA_PATH } from './lib/site';
import ErrorBoundary from '@/components/error-boundary';
import { ConsentBanner } from '@/components/consent-banner';

// Lazy loaded pages to improve initial load time (LCP, INP)
const Home = lazy(() => import('./pages/Home'));
const OpenSourcePage = lazy(() => import('@/pages/OpenSource'));
const Contact = lazy(() => import('./pages/Contact'));
const Projects = lazy(() => import('./pages/Projects'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const CaseStudy = lazy(() => import('./pages/CaseStudy'));
const Checklist = lazy(() => import('./pages/Checklist'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Service = lazy(() => import('./pages/Service'));
const Colombia = lazy(() => import('./pages/Colombia'));
// The file explorer and its GitHub-backed tree are code nobody needs until
// they press Cmd+E or the header button.
const DraggableExplorer = lazy(() =>
  import('@/components/ui/navbar/draggable-explorer.tsx').then((m) => ({
    default: m.DraggableExplorer,
  })),
);
const TestError = lazy(() => import('./pages/TestError'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  const [explorerOpen, setExplorerOpen] = useState(false);
  // Downloaded on first open, then kept mounted so it remembers where it was
  // dragged to. (Setting state during render is React's own pattern for
  // latching a value from a previous render.)
  const [explorerLoaded, setExplorerLoaded] = useState(false);
  if (explorerOpen && !explorerLoaded) setExplorerLoaded(true);
  const location = useLocation();
  const { t } = useTranslation();

  useWebMCP();
  useDocumentLanguage();
  useKeyListener(setExplorerOpen);
  useHackAttemptEasterEgg(
    location.pathname,
    t('easterEggs.hackPathTitle'),
    t('easterEggs.hackDesc'),
    t('easterEggs.hackShortcutTitle'),
  );

  useEffect(() => {
    logPageView();
  }, [location]);

  return (
    <ThemeProvider defaultTheme="dark">
      <Toaster position="top-center" richColors theme="dark" closeButton />
      <TooltipProvider delayDuration={0}>
        <div className={cn('min-h-screen bg-background font-sans antialiased')}>
          <LoadingOverlay contentId="app-content" />
          <div id="app-content">
            <ErrorBoundary>
              <Header onClick={() => setExplorerOpen((v) => !v)} />
              {explorerLoaded && (
                <Suspense fallback={null}>
                  <DraggableExplorer
                    open={explorerOpen}
                    onClose={() => setExplorerOpen(false)}
                  />
                </Suspense>
              )}
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/oss" element={<OpenSourcePage />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/:slug" element={<BlogPost />} />
                  <Route path="/checklist" element={<Checklist />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/services/:slug" element={<Service />} />
                  <Route path="/case-studies/:id" element={<CaseStudy />} />
                  <Route path={COLOMBIA_PATH} element={<Colombia />} />
                  {/* Sentry's panic button. In dev, and on Vercel preview
                      deploys so the whole path (report, issue, alert email)
                      can be checked before a change ships. Never in
                      production, where it's a free way to burn error quota. */}
                  {(import.meta.env.DEV ||
                    import.meta.env.VITE_VERCEL_ENV === 'preview') && (
                    <Route path="/test-error" element={<TestError />} />
                  )}
                  {/* Catches everything else, so unknown URLs stop rendering
                      a blank page behind a cheerful HTTP 200. */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              <ConsentBanner />
            </ErrorBoundary>
          </div>
        </div>
      </TooltipProvider>
    </ThemeProvider>
  );
}
