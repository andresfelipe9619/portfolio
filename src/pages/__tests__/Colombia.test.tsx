import { render, screen, within } from '@/test/utils';
import { vi } from 'vitest';
import ColombiaPage from '../Colombia';
import { BOOKING_URL } from '@/data/consulting';
import { formatAmount } from '@/data/colombia';
import { SERVICES } from '@/data/services';
import { usePageLanguage } from '@/hooks/use-page-language';
import es from '@/locales/es/translation.json';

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
    expect(headings[0]).toHaveTextContent('colombiaPage.title');
    const cta = screen.getByRole('link', { name: 'colombiaPage.cta' });
    expect(cta).toHaveAttribute('href', BOOKING_URL);
  });

  it('links every service page with its price', () => {
    render(<ColombiaPage />);
    const heading = screen.getByRole('heading', {
      name: 'colombiaPage.servicesTitle',
    });
    const list = within(heading.parentElement as HTMLElement);

    for (const service of SERVICES) {
      const name = `services.items.${service.key}.name`;
      const link = list.getByRole('link', { name });
      expect(link).toHaveAttribute('href', `/services/${service.slug}`);
      expect(link.closest('li')).toHaveTextContent(/colombiaPage\.priceFrom/);
    }
  });

  it('is a 404 in any other language', () => {
    vi.mocked(usePageLanguage).mockReturnValue('en');
    render(<ColombiaPage />);

    expect(screen.getByText('404')).toBeInTheDocument();
  });

  it('writes amounts the way they read in Colombia', () => {
    expect(formatAmount(1500)).toBe('1.500');
    expect(formatAmount(4000)).toBe('4.000');
    expect(formatAmount(800)).toBe('800');
  });

  // Google cuts titles near 60 characters and descriptions near 160.
  it('keeps the title and description short enough to show whole', () => {
    const title = `${es.colombiaPage.seoTitle} | Andrés Suárez`;
    expect(title.length).toBeLessThanOrEqual(70);
    expect(es.colombiaPage.seoDescription.length).toBeLessThanOrEqual(160);
  });
});
