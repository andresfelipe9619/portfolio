import { fireEvent, render, screen } from '@/test/utils';
import { BOOKING_URL } from '@/data/consulting';
import { vi } from 'vitest';
import Checklist from '../Checklist';
import { logEvent } from '@/lib/ga';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn(), logKeyEvent: vi.fn() }));

describe('Checklist page', () => {
  it('has exactly one h1', () => {
    render(<Checklist />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  // Useful first, then one clear next step (landing-kb:
  // lead-magnet-nurture-system). And no email gate in front of it.
  it('ends with a single next step that opens the booking calendar', () => {
    render(<Checklist />);

    expect(screen.queryByRole('textbox')).toBeNull();
    const cta = screen.getByRole('link', { name: 'checklist.cta' });
    expect(cta).toHaveAttribute('href', BOOKING_URL);
    expect(cta).toHaveAttribute('target', '_blank');
    fireEvent.click(cta);
    expect(logEvent).toHaveBeenCalledWith('Contact', 'Intent', 'Checklist');
  });
});
