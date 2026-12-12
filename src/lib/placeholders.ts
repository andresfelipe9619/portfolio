/**
 * Missing facts are written as "[PLACEHOLDER: …]" in the locales, never
 * invented. They show in dev and on preview deploys so they get filled in,
 * and stay out of production so the live site never looks unfinished.
 */
export const SHOW_PLACEHOLDERS =
  import.meta.env.DEV || import.meta.env.VITE_VERCEL_ENV === 'preview';
