/**
 * The Colombia page (src/pages/Colombia.tsx) exists in Spanish only, so its
 * words live in src/locales/es/translation.json under `colombiaPage` and
 * nowhere else. This file only formats its prices.
 */

/** 1500 → "1.500", the way amounts read in Colombia. */
export function formatAmount(amount: number): string {
  return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
