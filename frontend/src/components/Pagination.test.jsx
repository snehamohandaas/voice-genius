import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import Pagination from './Pagination';

describe('Pagination', () => {
  it('renders nothing when there is only one page', () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} onChange={() => {}} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('disables the previous control on the first page', () => {
    render(<Pagination currentPage={1} totalPages={4} onChange={() => {}} />);

    expect(screen.getByLabelText('Previous result')).toBeDisabled();
    expect(screen.getByLabelText('Next result')).toBeEnabled();
  });

  it('disables the next control on the last page', () => {
    render(<Pagination currentPage={4} totalPages={4} onChange={() => {}} />);

    expect(screen.getByLabelText('Next result')).toBeDisabled();
  });

  it('windows the page list once there are more than five pages', () => {
    render(<Pagination currentPage={6} totalPages={12} onChange={() => {}} />);

    const numbered = screen.getAllByRole('button').filter((b) => /^\d+$/.test(b.textContent));
    expect(numbered).toHaveLength(5);
    expect(numbered.map((b) => b.textContent)).toEqual(['4', '5', '6', '7', '8']);
  });

  it('reports the requested page to its parent', async () => {
    const onChange = vi.fn();
    render(<Pagination currentPage={2} totalPages={4} onChange={onChange} />);

    await userEvent.click(screen.getByLabelText('Next result'));
    expect(onChange).toHaveBeenCalledWith(3);

    await userEvent.click(screen.getByLabelText('Previous result'));
    expect(onChange).toHaveBeenCalledWith(1);
  });
});
