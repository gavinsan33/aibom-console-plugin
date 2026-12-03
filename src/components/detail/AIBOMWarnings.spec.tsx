import { render, screen } from '@testing-library/react';
import AIBOMWarnings from './AIBOMWarnings';

describe('AIBOMWarnings', () => {
  it('shows each warning', () => {
    render(<AIBOMWarnings warnings={['no gpu_utilization', 'lmdeploy is serving']} />);
    expect(screen.getByText('no gpu_utilization')).toBeVisible();
    expect(screen.getByText('lmdeploy is serving')).toBeVisible();
  });

  it('renders nothing for records without warnings', () => {
    const { container } = render(<AIBOMWarnings warnings={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });
});
