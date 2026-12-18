import { act, fireEvent, render, screen, waitFor, within } from '@/test/utils';
import Home from '../Home';
import { vi } from 'vitest';
import { logEvent } from '@/lib/ga';
import { showEasterEggToast } from '@/hooks/use-easter-egg';
import { BOOKING_URL } from '@/data/consulting';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn(), logKeyEvent: vi.fn() }));
vi.mock('@/hooks/use-easter-egg', () => ({ showEasterEggToast: vi.fn() }));

vi.mock('@/data/timeline', () => ({
  TESTIMONIALS: [
    {
      quote: 'Test quote',
      client: 'Test Client',
      country: 'Test Country',
      flag: '🇺🇸',
    },
  ],
  TIMELINE_DATA: {
    timeline: {
      '2024': [{ title: 'Test Project', testimonial: 'Test quote' }],
    },
  },
}));

// Keep WebGL / Canvas / heavy DOM component mocks
vi.mock('@/components/magicui/particles', () => ({
  Particles: () => <div data-testid="particles" />,
}));

describe('Home page', () => {
  beforeEach(() => {
    // Reset any storage state to ensure predictable tests
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // The first line is the largest thing on the page, so it is what "loaded"
  // means to a visitor (and to Lighthouse).
  it('shows the headline’s first line from the very first frame', () => {
    render(<Home />);

    expect(screen.getAllByText('hero.line1').length).toBeGreaterThan(0);
  });

  // The page had no h1 at all. Screen readers now get the whole sentence
  // once, instead of a headline typing itself letter by letter.
  it('has one h1 that reads as a whole sentence', () => {
    render(<Home />);

    const [h1] = screen.getAllByRole('heading', { level: 1 });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(h1).toHaveTextContent('hero.line1 hero.line2 hero.punch');
  });

  // First visits used to lock scrolling for the whole intro.
  it('never locks scrolling, even while the intro plays', () => {
    render(<Home />);

    expect(document.body).not.toHaveClass('no-scroll');
  });

  // ...and to hold back every section below the hero until it finished.
  it('renders the rest of the page without waiting for the intro', () => {
    render(<Home />);

    expect(screen.getByText('faqTitle')).toBeInTheDocument();
  });

  // landing-kb: homepage-welcome-video-and-paths. Three situations, right
  // under the hero.
  it('offers three ways in, right under the hero', () => {
    render(<Home />);

    const paths = screen.getByRole('region', { name: 'paths.title' });
    expect(within(paths).getAllByRole('listitem').length).toBeGreaterThan(2);
    for (const id of ['idea', 'running', 'ship']) {
      expect(
        within(paths).getByText(`paths.items.${id}.label`),
      ).toBeInTheDocument();
    }
  });

  // The primary button used to fire two seconds of confetti before leaving.
  // Jokes never stand between a visitor and what they asked for.
  it('takes the primary button straight to the booking calendar', () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    render(<Home />);

    const hero = screen.getByRole('link', { name: 'hero.ctaPrimary' });
    expect(hero).toHaveAttribute('href', BOOKING_URL);
    expect(hero).toHaveAttribute('target', '_blank');
    fireEvent.click(hero);
    expect(logEvent).toHaveBeenCalledWith('Contact', 'Intent', 'Hero');

    expect(
      screen.getByRole('link', { name: 'finalCta.primary' }),
    ).toHaveAttribute('href', BOOKING_URL);
  });

  // landing-kb: cta-say-what-happens-next. The button's promise is spelled
  // out right under it.
  it('says what the call costs and what you get, under the button', () => {
    render(<Home />);

    expect(screen.getByText('hero.ctaMicro')).toBeInTheDocument();
  });

  // Service pages link to "/#offers"; the router doesn't jump to anchors.
  it('scrolls to the section a link from another page points at', async () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    render(<Home />, { initialEntries: ['/#offers'] });

    await waitFor(() => expect(scroll).toHaveBeenCalled());
    expect(scroll.mock.contexts[0]).toHaveAttribute('id', 'offers');
  });

  // The secondary button does the scrolling; the joke rides along.
  it('scrolls to the offers when asked how it works, with the joke as a toast', async () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    render(<Home />);

    await screen.findByRole('heading', { name: 'offers.title' });
    fireEvent.click(screen.getByRole('button', { name: 'hero.ctaSecondary' }));

    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll.mock.contexts[0]).toHaveAttribute('id', 'offers');
    expect(showEasterEggToast).toHaveBeenCalledWith(
      'explore-universe',
      'exploreToast.title',
      'exploreToast.description',
    );
  });

  // landing-kb: lead-magnet-nurture-system. Not everyone is ready today.
  it('gives people who aren’t ready a second path', () => {
    render(<Home />);

    expect(
      screen.getByRole('link', { name: /finalCta.secondary/ }),
    ).toHaveAttribute('href', '/checklist');
  });

  // The testimonial cards were clickable divs: no focus, no Enter key, no way
  // in without a mouse.
  it('opens a testimonial’s project from the keyboard', async () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    render(<Home />);

    const [card] = screen.getAllByRole('button', { name: /Test quote/ });
    expect(card).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(card, { key: 'Enter' });

    // The dialog is a lazy chunk; on a cold, coverage-instrumented CI runner
    // its first import can take longer than findBy's default second.
    expect(
      await screen.findByRole('dialog', undefined, { timeout: 5_000 }),
    ).toHaveTextContent('Test Project');
  });

  // The "virus scan" is the joke; the résumé at the end is the point. It now
  // lives in About, off the path to booking.
  it('runs its “virus scan”, then hands over the résumé', async () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    const download = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    render(<Home />);

    fireEvent.click(
      await screen.findByRole('button', { name: 'downloadResume' }),
    );
    const dialog = await screen.findByRole('dialog');

    vi.useFakeTimers();
    try {
      fireEvent.click(
        within(dialog).getByRole('button', { name: 'resumeScan.confirm' }),
      );
      act(() => vi.advanceTimersByTime(3_000));
      fireEvent.click(
        screen.getByRole('button', { name: 'resumeScan.download' }),
      );

      expect(download).toHaveBeenCalledTimes(1);
      expect(download.mock.contexts[0]).toHaveAttribute(
        'download',
        'andres-suarez-resume.pdf',
      );
      expect(logEvent).toHaveBeenCalledWith(
        'Resume',
        'Downloaded',
        'Resume Downloaded',
      );
    } finally {
      vi.useRealTimers();
      download.mockRestore();
    }
  });

  // Anyone in a hurry skips the joke and still gets the PDF in one click.
  it('lets a visitor skip the scan and download straight away', async () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    const download = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    try {
      render(<Home />);

      fireEvent.click(
        await screen.findByRole('button', { name: 'downloadResume' }),
      );
      const dialog = await screen.findByRole('dialog');
      fireEvent.click(
        within(dialog).getByRole('button', { name: 'resumeScan.skip' }),
      );

      await waitFor(() => expect(download).toHaveBeenCalledTimes(1));
    } finally {
      download.mockRestore();
    }
  });

  // A headline that makes a promise needs receipts next to it.
  it('backs the headline with numbers', () => {
    render(<Home />);

    expect(screen.getByText('9+')).toBeInTheDocument();
    expect(screen.getByText('heroStats.years')).toBeInTheDocument();
  });
});
