import { act, fireEvent, render, screen, waitFor, within } from '@/test/utils';
import Home from '../Home';
import { vi } from 'vitest';
import { logEvent } from '@/lib/ga';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn() }));

vi.mock('@/data/timeline', () => ({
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

    expect(
      screen.getByRole('heading', { name: 'stories.title' }),
    ).toBeInTheDocument();
  });

  // The work is the point of the site, so it comes right under the hero.
  it('opens with the featured projects, right under the hero', () => {
    render(<Home />);

    const featured = screen.getByRole('region', { name: 'stories.title' });
    expect(within(featured).getAllByRole('article')).toHaveLength(4);
    for (const id of ['brooklyn', 'factoring', 'klazia', 'kuno']) {
      expect(
        within(featured).getByText(`stories.items.${id}.hook`),
      ).toBeInTheDocument();
    }
  });

  it('takes the primary button to the projects', () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    render(<Home />);

    const hero = screen.getByRole('link', { name: 'hero.ctaPrimary' });
    expect(hero).toHaveAttribute('href', '/projects');
    expect(hero).not.toHaveAttribute('target');
    fireEvent.click(hero);
    expect(logEvent).toHaveBeenCalledWith('Navigation', 'See my work', 'Hero');

    expect(
      screen.getByRole('link', { name: 'finalCta.primary' }),
    ).toHaveAttribute('href', '/projects');
  });

  // A personal portfolio: no booking calendar, offers or prices anywhere.
  it('sells nothing', () => {
    const { container } = render(<Home />);

    expect(container.querySelector('a[href*="calendar"]')).toBeNull();
    expect(container.querySelector('#offers')).toBeNull();
    expect(container.textContent).not.toMatch(/offers\.|paths\.|faq/);
  });

  // A link from another page, like "/#featured"; the router doesn't jump to
  // anchors on its own.
  it('scrolls to the section a link from another page points at', async () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    render(<Home />, { initialEntries: ['/#featured'] });

    await waitFor(() => expect(scroll).toHaveBeenCalled());
    expect(scroll.mock.contexts[0]).toHaveAttribute('id', 'featured');
  });

  it('scrolls to the About section from the secondary button', async () => {
    sessionStorage.setItem('hasSeenHero', 'true');
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    render(<Home />);

    await screen.findByRole('heading', { name: 'about.title' });
    fireEvent.click(screen.getByRole('button', { name: 'hero.ctaSecondary' }));

    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll.mock.contexts[0]).toHaveAttribute('id', 'about');
  });

  it('ends with a way to say hi', () => {
    render(<Home />);

    expect(
      screen.getByRole('link', { name: /finalCta.secondary/ }),
    ).toHaveAttribute('href', '/contact');
  });

  // The "virus scan" is the joke; the résumé at the end is the point. It
  // lives in About.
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

  // The headline comes with the numbers behind it.
  it('backs the headline with numbers', () => {
    render(<Home />);

    expect(screen.getByText('9+')).toBeInTheDocument();
    expect(screen.getByText('heroStats.years')).toBeInTheDocument();
  });
});
