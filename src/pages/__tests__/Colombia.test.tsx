import { render, screen, within } from '@/test/utils';
import { vi } from 'vitest';
import ColombiaPage from '../Colombia';
import { BOOKING_URL } from '@/data/consulting';
import { COLOMBIA_COPY, COLOMBIA_SEO, priceLabel } from '@/data/colombia';
import { SERVICES } from '@/data/services';
import { usePageLanguage } from '@/hooks/use-page-language';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn(), logKeyEvent: vi.fn() }));
vi.mock('@/hooks/use-page-language', () => ({
  usePageLanguage: vi.fn(() => 'es'),
}));

describe('Colombia page', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.mocked(usePageLanguage).mockReturnValue('es');
  });

  it('renders in Spanish with one h1 and the booking link', () => {
    render(<ColombiaPage />);

    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(COLOMBIA_COPY.title);
    const cta = screen.getByRole('link', { name: COLOMBIA_COPY.cta });
    expect(cta).toHaveAttribute('href', BOOKING_URL);
  });

  it('links every service page with its price', () => {
    render(<ColombiaPage />);
    const heading = screen.getByRole('heading', {
      name: 'En qué te puedo ayudar',
    });
    const list = within(heading.parentElement as HTMLElement);

    for (const service of SERVICES) {
      const name = `services.items.${service.key}.name`;
      const link = list.getByRole('link', { name });
      expect(link).toHaveAttribute('href', `/services/${service.slug}`);
      expect(link.closest('li')).toHaveTextContent(priceLabel(service));
    }
  });

  it('is a 404 in any other language', () => {
    vi.mocked(usePageLanguage).mockReturnValue('en');
    render(<ColombiaPage />);

    expect(screen.getByText('404')).toBeInTheDocument();
  });

  it('writes prices the way they read in Colombia', () => {
    expect(priceLabel(SERVICES[0])).toBe('desde USD 1.500');
    const embedded = SERVICES.find((s) => s.offer === 'embedded');
    expect(embedded && priceLabel(embedded)).toBe('desde USD 4.000 al mes');
  });

  // Google cuts titles near 60 characters and descriptions near 160.
  it('keeps the title and description short enough to show whole', () => {
    const title = `${COLOMBIA_SEO.title} | Andrés Suárez`;
    expect(title.length).toBeLessThanOrEqual(70);
    expect(COLOMBIA_SEO.description.length).toBeLessThanOrEqual(160);
  });
});
