import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False in the prerendered HTML and during hydration, true from the next
 * render on. For UI that only makes sense once a real visitor is here (a
 * consent prompt), so it stays out of what crawlers read and the first
 * browser render still matches the HTML.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
