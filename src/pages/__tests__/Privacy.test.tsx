import { render, screen } from '@/test/utils';
import Privacy from '../Privacy';
import en from '@/locales/en/translation.json';
import es from '@/locales/es/translation.json';
import fr from '@/locales/fr/translation.json';
import de from '@/locales/de/translation.json';

describe('Privacy page', () => {
  it('has exactly one h1 and links back to contact', () => {
    render(<Privacy />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('link', { name: 'footer.contact' }),
    ).toHaveAttribute('href', '/contact');
  });

  // Four languages, one policy: a section missing in one of them is a
  // promise that only English speakers get.
  it.each([
    ['es', es],
    ['fr', fr],
    ['de', de],
  ] as const)('says as much in %s as in English', (_, dictionary) => {
    expect(dictionary.privacy.sections).toHaveLength(
      en.privacy.sections.length,
    );
    for (const section of dictionary.privacy.sections) {
      expect(section.title).toBeTruthy();
      expect(section.body).toBeTruthy();
    }
  });

  it('gives people an address to write to', () => {
    for (const dictionary of [en, es, fr, de]) {
      const bodies = dictionary.privacy.sections.map((s) => s.body).join(' ');
      expect(bodies).toContain('{{email}}');
    }
  });
});
