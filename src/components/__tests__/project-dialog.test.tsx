import { render, screen } from '@/test/utils';
import ProjectDialog from '../project-dialog';
import type { FlattenedItem } from '@/lib/timeline';

const project = (extra: Partial<FlattenedItem>): FlattenedItem =>
  ({ title: 'Klazia', year: '2022', ...extra }) as FlattenedItem;

describe('ProjectDialog', () => {
  // The story behind a project is the problem and what was done about it,
  // so each challenge sits next to its own solution.
  it('pairs every hard part with what was done about it', () => {
    render(
      <ProjectDialog
        open
        onOpenChange={() => {}}
        project={project({
          challenges: ['Migrating a live platform', 'Cutting cost'],
          solutions: ['A staged migration', 'Right-sized the server'],
        })}
      />,
    );

    expect(screen.getByText('projectDialog.hardPart')).toBeVisible();
    const first = screen.getByText('Migrating a live platform').closest('li');
    expect(first).toHaveTextContent('A staged migration');
    expect(first).not.toHaveTextContent('Right-sized the server');
  });

  it('leaves the section out when there is no story to tell', () => {
    render(
      <ProjectDialog open onOpenChange={() => {}} project={project({})} />,
    );

    expect(screen.queryByText('projectDialog.hardPart')).toBeNull();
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
