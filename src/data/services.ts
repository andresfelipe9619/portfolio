import type { ServiceSlug } from '@/lib/site';
import type { OfferId } from './consulting';

/**
 * One page per problem people search for. Buyers (and AI assistants) look for
 * "why is my AWS bill so high", not for an offer ladder, so each offer gets a
 * page of its own at /services/<slug>. The words live in the locale files
 * under `services.items.<key>`; this file only says which pages exist and
 * which offer each one sells.
 */
export const SERVICES = [
  { slug: 'code-audit', key: 'codeAudit', offer: 'realityCheck', price: 1500 },
  { slug: 'cloud-cost', key: 'cloudCost', offer: 'realityCheck', price: 2500 },
  {
    slug: 'forward-deployed',
    key: 'forwardDeployed',
    offer: 'embedded',
    price: 4000,
  },
  {
    slug: 'ai-in-production',
    key: 'aiInProduction',
    offer: 'realityCheck',
    price: 1500,
  },
] as const satisfies ReadonlyArray<{
  slug: ServiceSlug;
  key: string;
  offer: OfferId;
  /** The lowest price the page states, in USD: what JSON-LD may claim. */
  price: number;
}>;

export type Service = (typeof SERVICES)[number];

export function serviceBySlug(slug: string | undefined): Service | undefined {
  return SERVICES.find((service) => service.slug === slug);
}

/** Which service page an offer card links to, when it has one. */
export const OFFER_SERVICE: Partial<Record<OfferId, ServiceSlug>> = {
  realityCheck: 'code-audit',
  embedded: 'forward-deployed',
};
