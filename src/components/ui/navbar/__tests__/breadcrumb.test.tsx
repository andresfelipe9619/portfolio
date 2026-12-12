import { render, screen } from '@/test/utils';
import { Breadcrumb } from '../breadcrumb';

describe('Breadcrumb', () => {
  it('shows the Home path at the root', () => {
    render(<Breadcrumb />, { initialEntries: ['/'] });
    expect(screen.getByTestId('breadcrumb-path')).toHaveTextContent(
      '~/src/pages/Home',
    );
  });

  it.each([
    ['/projects', '~/src/pages/Projects'],
    ['/contact', '~/src/pages/Contact'],
    ['/oss', '~/src/pages/Oss'],
    ['/blog', '~/src/pages/Blog'],
  ])('renders %s as %s', (route, expected) => {
    render(<Breadcrumb />, { initialEntries: [route] });
    expect(screen.getByTestId('breadcrumb-path')).toHaveTextContent(expected);
  });

  it('always shows the prompt arrow', () => {
    render(<Breadcrumb />, { initialEntries: ['/projects'] });
    expect(screen.getByText('➜')).toBeInTheDocument();
  });
});
