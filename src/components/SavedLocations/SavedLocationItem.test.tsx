import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { fetchWeather } from '@/api/weather';
import { savedLocation, weather } from '@/test/fixtures';
import type { SavedLocation } from '@/types';

import SavedLocationItem from './SavedLocationItem';

vi.mock('@/api/weather');

beforeEach(() => {
  vi.clearAllMocks();
});

const renderItem = (location: SavedLocation = savedLocation) => {
  const handlers = {
    onRemove: vi.fn(),
    onRefetch: vi.fn(),
    onFetchSuccess: vi.fn(),
    onFetchError: vi.fn(),
  };

  const utils = render(
    <ul>
      <SavedLocationItem location={location} {...handlers} />
    </ul>,
  );

  return { ...handlers, ...utils };
};

describe('SavedLocationItem: display and buttons', () => {
  it('shows name and temperature in saved units', () => {
    renderItem({ ...savedLocation, status: 'success', weather });

    expect(screen.getByText('Barcelona, Spain')).toBeInTheDocument();
    expect(screen.getByText('15°C')).toBeInTheDocument();
  });

  it('shows error text in error status', () => {
    renderItem({ ...savedLocation, status: 'error', error: 'Failed to load' });

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load');
  });

  it('calls onRefetch with id on Refresh', async () => {
    const user = userEvent.setup();
    const { onRefetch } = renderItem();

    await user.click(screen.getByRole('button', { name: /refresh/iu }));

    expect(onRefetch).toHaveBeenCalledWith('1');
  });

  it('calls onRemove with id on Remove', async () => {
    const user = userEvent.setup();
    const { onRemove } = renderItem();

    await user.click(screen.getByRole('button', { name: /remove/iu }));

    expect(onRemove).toHaveBeenCalledWith('1');
  });
});

describe('SavedLocationItem: refetch effect', () => {
  it('does not fetch when status is not loading', () => {
    renderItem({ ...savedLocation, status: 'success', weather });

    expect(fetchWeather).not.toHaveBeenCalled();
  });

  it('fetches weather when status is loading', async () => {
    vi.mocked(fetchWeather).mockResolvedValue(weather);

    const { onFetchSuccess } = renderItem({ ...savedLocation, status: 'loading' });

    expect(screen.getByRole('button', { name: /loading/iu })).toBeDisabled();

    await waitFor(() => expect(onFetchSuccess).toHaveBeenCalledWith('1', weather));
  });

  it('reports readable error when fetch fails', async () => {
    vi.mocked(fetchWeather).mockRejectedValue(new TypeError('Failed to fetch'));

    const { onFetchError } = renderItem({ ...savedLocation, status: 'loading' });

    await waitFor(() =>
      expect(onFetchError).toHaveBeenCalledWith('1', 'Network error. Check your connection.'),
    );
  });

  it('aborts request on unmount without reporting error', async () => {
    vi.mocked(fetchWeather).mockImplementation(
      (_lat, _lon, _units, signal) =>
        new Promise((_, reject) => {
          signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );

    const { unmount, onFetchError } = renderItem({ ...savedLocation, status: 'loading' });
    const signal = vi.mocked(fetchWeather).mock.lastCall?.[3];

    unmount();
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(signal?.aborted).toBe(true);
    expect(onFetchError).not.toHaveBeenCalled();
  });
});
