import { render, screen } from '@/test/utils';
import ProjectDialog from '../project-dialog';
import type { FlattenedItem } from '@/lib/timeline';

const project = (extra: Partial<FlattenedItem>): FlattenedItem =>
  ({ title: 'Klazia', year: '2022', ...extra }) as FlattenedItem;

describe('ProjectDialog', () => {
  // Every project reads the way a client asks about it: the problem, what
  // was done, and what changed, in that order.
  it('tells the problem, then what was done, then the result', () => {
    render(
      <ProjectDialog
        open
        onOpenChange={() => {}}
        project={project({
          challenges: ['Migrating a live platform'],
          solutions: ['A staged migration'],
          achievements: ['Zero downtime'],
        })}
      />,
    );

    const headings = screen
      .getAllByRole('heading', { level: 4 })
      .map((h) => h.textContent);
    expect(headings).toEqual([
      'stories.labels.problem',
      'stories.labels.decision',
      'stories.labels.result',
    ]);
    expect(screen.getByText('A staged migration')).toBeVisible();
  });

  it('leaves a section out when there is nothing to tell', () => {
    render(
      <ProjectDialog open onOpenChange={() => {}} project={project({})} />,
    );

    expect(screen.queryByText('stories.labels.problem')).toBeNull();
    expect(screen.queryByText('stories.labels.result')).toBeNull();
  });

  it('says when the work came through an agency, and for how long', () => {
    render(
      <ProjectDialog
        open
        onOpenChange={() => {}}
        project={project({ via: 'Kuno Digital', period: '2023 – 2024' })}
      />,
    );

    expect(screen.getByText(/2023 – 2024/)).toBeVisible();
    expect(screen.getByText(/projectDialog\.via/)).toBeVisible();
  });

  // One story, one source: a client that is also a judgment story on Home
  // tells that (translated) story instead of a second English copy.
  it('tells the judgment story for a client that has one', () => {
    render(
      <ProjectDialog
        open
        onOpenChange={() => {}}
        project={project({ client: 'Klazia', summary: 'Old English copy' })}
      />,
    );

    expect(screen.getByText('stories.labels.problem')).toBeVisible();
    expect(screen.getByText('stories.items.klazia.context')).toBeVisible();
    expect(screen.getByText('stories.items.klazia.against')).toBeVisible();
    expect(screen.getByText('stories.items.klazia.result')).toBeVisible();
    expect(screen.queryByText('Old English copy')).toBeNull();
  });

  it('falls back to the short description when there is no summary', () => {
    render(
      <ProjectDialog
        open
        onOpenChange={() => {}}
        project={project({ description: 'Evaluation and training.' })}
      />,
    );

    expect(screen.getByText('Evaluation and training.')).toBeVisible();
  });
});
