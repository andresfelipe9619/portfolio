import { render, screen, fireEvent } from '@/test/utils';
import { beforeEach, vi } from 'vitest';
import { ConsentChoice } from '../consent-choice';
import { setConsent, getConsent } from '@/lib/consent';

const { withdraw } = vi.hoisted(() => ({ withdraw: vi.fn() }));

vi.mock('@/lib/consent', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/consent')>();
  return {
    ...actual,
    withdrawConsent: () => {
      withdraw();
      actual.setConsent('denied');
    },
  };
});

describe('ConsentChoice', () => {
  beforeEach(() => {
    localStorage.clear();
    withdraw.mockClear();
  });

  it('offers both answers to someone who has not replied', async () => {
    render(<ConsentChoice />);

    expect(await screen.findByText('privacy.choice.unset')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'privacy.choice.accept' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'privacy.choice.decline' }),
    ).toBeInTheDocument();
  });

  it('records a yes given here', async () => {
    render(<ConsentChoice />);

    fireEvent.click(
      await screen.findByRole('button', { name: 'privacy.choice.accept' }),
    );

    expect(getConsent()).toBe('granted');
    expect(
      await screen.findByText('privacy.choice.granted'),
    ).toBeInTheDocument();
  });

  // Withdrawing has to be one press, the same as agreeing was.
  it('takes a yes back in one press', async () => {
    setConsent('granted');
    render(<ConsentChoice />);

    fireEvent.click(
      await screen.findByRole('button', { name: 'privacy.choice.withdraw' }),
    );

    expect(withdraw).toHaveBeenCalledOnce();
    expect(
      await screen.findByText('privacy.choice.denied'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'privacy.choice.withdraw' }),
    ).not.toBeInTheDocument();
  });
});
