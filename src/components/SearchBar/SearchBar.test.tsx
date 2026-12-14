import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('calls onSearch with city and selected units', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), '  Barcelona ');
    await user.selectOptions(screen.getByRole('combobox', { name: /units/iu }), 'imperial');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).toHaveBeenCalledWith('Barcelona', 'imperial');
  });

  it('submits on Enter', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Paris{Enter}');

    expect(onSearch).toHaveBeenCalledWith('Paris', 'metric');
  });

  it('does not search with empty input', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(onSearch).not.toHaveBeenCalled();
  });
});
