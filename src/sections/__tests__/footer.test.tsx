import { render, screen } from '@/test/utils';
import { vi } from 'vitest';
import { Footer } from '../footer';
import { DATA } from '@/data/resume.tsx';

vi.mock('@/lib/ga', () => ({ logEvent: vi.fn() }));

describe('Footer', () => {
  // Site checkers (and people) look in the footer for a way to get in touch
  // and for the legal page. Both used to be missing.
  it('is a real <footer> with contact, email and privacy links', () => {
    const { container } = render(<Footer />);

    expect(container.querySelector('footer#footer')).not.toBeNull();
    expect(
      screen.getByRole('link', { name: 'footer.contact' }),
    ).toHaveAttribute('href', '/contact');
    expect(
      screen.getByRole('link', { name: 'footer.privacy' }),
    ).toHaveAttribute('href', '/privacy');
    expect(
      screen.getByRole('link', { name: DATA.contact.email }),
    ).toHaveAttribute('href', `mailto:${DATA.contact.email}`);
  });

  it('links the work: projects, open source and the blog', () => {
    render(<Footer />);

    expect(
      screen.getByRole('link', { name: 'footer.projects' }),
    ).toHaveAttribute('href', '/projects');
    expect(screen.getByRole('link', { name: 'footer.oss' })).toHaveAttribute(
      'href',
      '/oss',
    );
    expect(screen.getByRole('link', { name: 'footer.blog' })).toHaveAttribute(
      'href',
      '/blog',
    );
  });

  it('links every social profile', () => {
    render(<Footer />);

    for (const name of ['LinkedIn', 'GitHub', 'Instagram']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
  });
});
