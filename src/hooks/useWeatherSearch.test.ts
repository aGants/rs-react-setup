import { act, renderHook, waitFor } from '@testing-library/react';

import { fetchWeather, geocode } from '../api/weather';
import { place, weather } from '../test/fixtures';

import { useWeatherSearch } from './useWeatherSearch';

vi.mock('../api/weather');

beforeEach(() => {
  vi.mocked(geocode).mockResolvedValue(place);
  vi.mocked(fetchWeather).mockResolvedValue(weather);
});

describe('useWeatherSearch: success', () => {
  it('starts in idle state', () => {
    const { result } = renderHook(() => useWeatherSearch());

    expect(result.current.status).toBe('idle');
  });

  it('loads weather for searched city', async () => {
    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Barcelona', 'imperial');
    });

    expect(result.current.status).toBe('loading');

    await waitFor(() => expect(result.current.status).toBe('success'));

    expect(result.current.result).toEqual({ place, units: 'imperial', weather });
    expect(fetchWeather).toHaveBeenCalledWith(41.39, 2.17, 'imperial', expect.any(AbortSignal));
  });

  it('aborts previous request on new search', async () => {
    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Paris', 'metric');
    });

    const firstSignal = vi.mocked(geocode).mock.calls[0][1];

    act(() => {
      result.current.search('London', 'metric');
    });

    expect(firstSignal?.aborted).toBe(true);

    await waitFor(() => expect(result.current.status).toBe('success'));
  });
});

describe('useWeatherSearch: errors', () => {
  it('shows api error message', async () => {
    vi.mocked(geocode).mockRejectedValue(new Error('City "Qwerty" not found.'));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Qwerty', 'metric');
    });

    await waitFor(() => expect(result.current.status).toBe('error'));

    expect(result.current.error).toBe('City "Qwerty" not found.');
  });

  it('shows readable message on network error', async () => {
    vi.mocked(geocode).mockRejectedValue(new TypeError('Failed to fetch'));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Barcelona', 'metric');
    });

    await waitFor(() => expect(result.current.status).toBe('error'));

    expect(result.current.error).toBe('Network error. Check your connection.');
  });
});
