import { render, screen } from '@/test/utils';
import { Route, Routes } from 'react-router-dom';
import CaseStudy from '../CaseStudy';

vi.mock('@/data/timeline', () => ({
  TIMELINE_DATA: {
    timeline: {
      featured: [
        {
          caseStudyId: 'rocket-app',
          title: 'Rocket App',
          summary: 'Launches features at orbital speed.',
          description: 'A production system built for scale.',
          kind: 'Product',
          area: 'Fintech',
          client: 'Acme Corp',
          country: 'Colombia',
          flag: '🇨🇴',
          date: '2025',
          stack: ['React', 'TypeScript'],
        },
      ],
    },
  },
}));

vi.mock('@/components/magicui/particles', () => ({
  Particles: () => <div data-testid="particles" />,
}));

describe('CaseStudy page', () => {
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  it('renders case study content for a valid case-study id', () => {
    render(
      <Routes>
        <Route path="/case-studies/:id" element={<CaseStudy />} />
      </Routes>,
      { initialEntries: ['/case-studies/rocket-app'] },
    );

    expect(screen.getByText('Rocket App')).toBeInTheDocument();
    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(
      screen.getByText('Launches features at orbital speed.'),
    ).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  // Visitors from a search result have no history to go back to, so both
  // ways out are real links to the projects page.
  it('links back to the projects page instead of relying on history', () => {
    render(
      <Routes>
        <Route path="/case-studies/:id" element={<CaseStudy />} />
      </Routes>,
      { initialEntries: ['/case-studies/rocket-app'] },
    );

    expect(
      screen.getByRole('link', { name: 'caseStudyPage.back' }),
    ).toHaveAttribute('href', '/projects');
    expect(
      screen.getByRole('link', { name: 'caseStudyPage.backToProjects' }),
    ).toHaveAttribute('href', '/projects');
  });

  it('shows a not-found state for an unknown id', () => {
    render(
      <Routes>
        <Route path="/case-studies/:id" element={<CaseStudy />} />
      </Routes>,
      { initialEntries: ['/case-studies/unknown'] },
    );

    expect(screen.getByText('caseStudyPage.notFoundTitle')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'caseStudyPage.returnHome' }),
    ).toHaveAttribute('href', '/');
  });
});
