import { useEffect, useLayoutEffect, useState } from 'react';
import LoadingScreen from '@/components/loading-screen';

const ENABLED = import.meta.env.VITE_LOADING_SCREEN_ENABLED === 'true';

/**
 * Once per page load. Switching language remounts the router (and this with
 * it); nobody wants to watch the boot sequence again for that.
 */
let shown = false;

/**
 * The fake boot sequence, laid over the page instead of replacing it: the
 * page underneath is what the prerendered HTML holds, and what crawlers read.
 *
 * Its state lives here, not in App, on purpose. It starts hidden, so the first
 * browser render matches the prerendered HTML, and a layout effect raises it
 * before anything is painted. Had that state been App's, raising it would
 * re-render App while the page below was still hydrating, and React answers
 * an update to a not-yet-hydrated Suspense boundary by throwing its server
 * HTML away and rendering it again, silently.
 *
 * While it's up, `contentId` is made inert so keyboard focus can't wander
 * into the page behind it.
 */
export function LoadingOverlay({ contentId }: { contentId: string }) {
  const [visible, setVisible] = useState(false);

  useLayoutEffect(() => {
    if (!ENABLED || shown) return;
    shown = true;
    setVisible(true);
  }, []);

  useEffect(() => {
    const content = document.getElementById(contentId);
    if (content) content.inert = visible;
    if (!visible) return;
    const timer = setTimeout(() => setVisible(false), 12000);
    return () => clearTimeout(timer);
  }, [visible, contentId]);

  if (!visible) return null;
  return (
    <div className="relative z-[200]">
      <LoadingScreen onSkip={() => setVisible(false)} />
    </div>
  );
}
