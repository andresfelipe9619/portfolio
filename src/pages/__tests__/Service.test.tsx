import { render, screen, within } from '@/test/utils';
import { Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import ServicePage from '../Service';
import { BOOKING_URL } from '@/data/consulting';
import { SERVICES } from '@/data/services';
import en from '@/locales/en/translation.json';
import es from '@/locales/es/translation.json';
import fr from '@/locales/fr/translation.json';
import de from '@/locales/de/translation.json';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn(), logKeyEvent: vi.fn() }));

const renderAt = (path: string) =>
  render(
    <Routes>
      <Route path="/services/:slug" element={<ServicePage />} />
    </Routes>,
    { initialEntries: [path] },
  );

describe('Service page', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  it.each(SERVICES.map((s) => [s.slug, s.key] as const))(
    'renders /services/%s with one h1 and the booking link',
    (slug, key) => {
      renderAt(`/services/${slug}`);

      const headings = screen.getAllByRole('heading', { level: 1 });
      expect(headings).toHaveLength(1);
      expect(headings[0]).toHaveTextContent(`services.items.${key}.title`);
      expect(
        screen.getByRole('link', { name: `services.items.${key}.cta` }),
      ).toHaveAttribute('href', BOOKING_URL);
    },
  );

  it('links to the other services, not to itself', () => {
    renderAt('/services/code-audit');
    const related = within(
      screen.getByRole('navigation', { name: 'services.related' }),
    );

    expect(
      related.getByRole('link', { name: 'services.items.cloudCost.name' }),
    ).toHaveAttribute('href', '/services/cloud-cost');
    expect(
      related.queryByRole('link', { name: 'services.items.codeAudit.name' }),
    ).not.toBeInTheDocument();
  });

  it('shows the 404 page for a service that does not exist', () => {
    renderAt('/services/nope');

    expect(screen.getByText('404')).toBeInTheDocument();
  });
});

// Four languages, one offer: a page that says less in one of them leaves
// those visitors guessing.
describe('service copy', () => {
  type Item = (typeof en.services.items)['codeAudit'];
  const items = (dictionary: typeof en) =>
    dictionary.services.items as Record<string, Item>;

  it.each([
    ['es', es],
    ['fr', fr],
    ['de', de],
  ] as const)('has the same shape in %s as in English', (_, dictionary) => {
    for (const { key } of SERVICES) {
      const english = items(en)[key];
      const other = items(dictionary as typeof en)[key];
      expect(other.sections).toHaveLength(english.sections.length);
      expect(other.facts).toHaveLength(english.facts.length);
      expect(other.faq).toHaveLength(english.faq.length);
      for (const [i, section] of other.sections.entries()) {
        expect(section.items).toHaveLength(english.sections[i].items.length);
      }
    }
  });

  it('keeps search titles and descriptions to a length Google shows', () => {
    for (const dictionary of [en, es, fr, de]) {
      for (const { key } of SERVICES) {
        const item = items(dictionary as typeof en)[key];
        // The page adds " | Andrés Suárez" (16 characters) to the title.
        expect(item.seoTitle.length + 16).toBeLessThanOrEqual(70);
        expect(item.seoDescription.length).toBeLessThanOrEqual(160);
      }
    }
  });
});
