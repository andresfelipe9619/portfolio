import { fireEvent, render, screen } from '@/test/utils';
import { Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import Checklist from '../Checklist';
import { logEvent } from '@/lib/ga';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn() }));

describe('Checklist page', () => {
  it('has exactly one h1', () => {
    render(<Checklist />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  // Useful first, then one clear next step (landing-kb:
  // lead-magnet-nurture-system). And no email gate in front of it.
  it('ends with a single next step that goes to the booking page', async () => {
    render(
      <Routes>
        <Route path="/" element={<Checklist />} />
        <Route path="/contact" element={<p>booking page</p>} />
      </Routes>,
    );

    expect(screen.queryByRole('textbox')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'checklist.cta' }));

    expect(await screen.findByText('booking page')).toBeInTheDocument();
    expect(logEvent).toHaveBeenCalledWith('Contact', 'Intent', 'Checklist');
  });
});
