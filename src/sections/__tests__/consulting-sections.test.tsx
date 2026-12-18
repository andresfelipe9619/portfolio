import { render, screen, within } from '@/test/utils';
import { vi } from 'vitest';
import { JudgmentStories } from '../judgment-stories';
import { OfferLadder } from '../offer-ladder';
import { logEvent } from '@/lib/ga';
import { fireEvent } from '@testing-library/react';
import { BOOKING_URL } from '@/data/consulting';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn(), logKeyEvent: vi.fn() }));

// Only Klazia has a published testimonial in this fixture.
vi.mock('@/data/timeline', () => ({
  TESTIMONIALS: [
    { quote: 'Real published words', client: 'Klazia', country: 'Colombia' },
  ],
}));

describe('JudgmentStories', () => {
  // Never invent a quote: a story gets the client's words only when they
  // were actually published, and nothing otherwise.
  it('shows a client quote only where one was published', () => {
    render(<JudgmentStories />);

    const klazia = screen.getByRole('article', {
      name: 'stories.items.klazia.hook',
    });
    expect(within(klazia).getByText('Real published words')).toBeVisible();

    const kuno = screen.getByRole('article', {
      name: 'stories.items.kuno.hook',
    });
    expect(kuno.querySelector('blockquote')).toBeNull();
    expect(screen.getAllByText('Real published words')).toHaveLength(1);
  });

  // Country names are translated by the browser, not hardcoded in English.
  it('names each client country from its region code', () => {
    render(<JudgmentStories />);

    expect(
      screen.getByRole('article', { name: 'stories.items.kuno.hook' }),
    ).toHaveTextContent(/Kuno Digital · Panama/);
  });

  // landing-kb: credibility-show-judgment. What was advised against is
  // the part that shows judgment, so every story has one.
  it('tells every story as decision, what was advised against, and result', () => {
    render(<JudgmentStories />);

    for (const id of ['klazia', 'factoring', 'kuno', 'brooklyn']) {
      const story = screen.getByRole('article', {
        name: `stories.items.${id}.hook`,
      });
      for (const part of ['decision', 'against', 'result']) {
        expect(
          within(story).getByText(`stories.items.${id}.${part}`),
        ).toBeInTheDocument();
      }
    }
  });

  // Missing numbers are flagged loudly in dev and preview builds (tests run
  // as dev), so nobody mistakes a gap for a finished page.
  it('flags missing facts as placeholders outside production', () => {
    const { container } = render(<JudgmentStories />);

    expect(container.querySelectorAll('[data-placeholder]')).toHaveLength(4);
  });
});

describe('OfferLadder', () => {
  // Every offer starts with the fit call, so every card opens the calendar.
  it('sends each offer to the booking calendar in a new tab', () => {
    render(<OfferLadder />);

    for (const id of ['fitCall', 'realityCheck', 'embedded', 'keepWatch']) {
      const link = screen.getByRole('link', { name: `offers.items.${id}.cta` });
      expect(link).toHaveAttribute('href', BOOKING_URL);
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('marks the Reality Check as where most people start', () => {
    render(<OfferLadder />);

    const offer = document.getElementById('offer-realityCheck');
    expect(offer).not.toBeNull();
    expect(
      within(offer as HTMLElement).getByText('offers.items.realityCheck.badge'),
    ).toBeInTheDocument();
  });

  it('logs which rung of the ladder a visitor starts from', () => {
    render(<OfferLadder />);

    fireEvent.click(
      screen.getByRole('link', { name: 'offers.items.embedded.cta' }),
    );
    expect(logEvent).toHaveBeenCalledWith('Offers', 'CTA Click', 'embedded');
  });

  // landing-kb: selectivity-and-price-signal.
  it('says who it is not for', () => {
    render(<OfferLadder />);

    expect(screen.getByText('offers.notFor.title')).toBeInTheDocument();
  });
});
