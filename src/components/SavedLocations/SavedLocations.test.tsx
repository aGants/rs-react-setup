import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { savedLocation, weather } from '@/test/fixtures';

import SavedLocations from './SavedLocations';

const handlers = () => ({
  onRemove: vi.fn(),
  onRefetch: vi.fn(),
  onFetchSuccess: vi.fn(),
  onFetchError: vi.fn(),
});

describe('SavedLocations', () => {
  it('shows empty state when there are no locations', () => {
    render(<SavedLocations locations={[]} {...handlers()} />);

    expect(screen.getByText(/no saved locations/iu)).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('renders an item for each location', () => {
    const second = { ...savedLocation, id: '2', name: 'Paris, France' };

    render(<SavedLocations locations={[savedLocation, second]} {...handlers()} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Paris, France')).toBeInTheDocument();
  });

  it('passes handlers to items', async () => {
    const user = userEvent.setup();
    const props = handlers();

    render(
      <SavedLocations locations={[{ ...savedLocation, status: 'success', weather }]} {...props} />,
    );

    await user.click(screen.getByRole('button', { name: /remove/iu }));

    expect(props.onRemove).toHaveBeenCalledWith('1');
  });
});
