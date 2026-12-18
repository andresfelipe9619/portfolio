import { render, screen } from '@testing-library/react';
import { vi, beforeEach } from 'vitest';
import { SiteAnalytics } from '../site-analytics';

vi.mock('@vercel/analytics/react', () => ({
  Analytics: () => <div data-testid="vercel-analytics" />,
}));

describe('SiteAnalytics', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // Cookieless counting doesn't wait on the banner, which most visitors
  // never answer.
  it('counts a visitor who has not answered the banner', async () => {
    render(<SiteAnalytics />);

    expect(await screen.findByTestId('vercel-analytics')).toBeInTheDocument();
  });

  it('counts a visitor who declined cookies', async () => {
    localStorage.setItem('analytics-consent', 'denied');
    render(<SiteAnalytics />);

    expect(await screen.findByTestId('vercel-analytics')).toBeInTheDocument();
  });
});
