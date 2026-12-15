import { act, renderHook } from '@testing-library/react';

import { savedLocation, weather } from '@/test/fixtures';

import { STORAGE_KEY, useSavedLocations } from './useSavedLocations';

const readStorage = () => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown[];

beforeEach(() => {
  localStorage.clear();
});

describe('useSavedLocations: list and storage', () => {
  it('starts with locations from storage', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([savedLocation]));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([savedLocation]);
  });

  it('adds location and saves it to storage', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.add(savedLocation);
    });

    expect(result.current.locations).toEqual([savedLocation]);
    expect(readStorage()).toEqual([savedLocation]);
  });

  it('removes location', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([savedLocation]));

    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.remove('1');
    });

    expect(result.current.locations).toEqual([]);
  });
});

describe('useSavedLocations: fetch lifecycle', () => {
  it('goes through loading to success', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.add(savedLocation);
      result.current.refetch('1');
    });

    expect(result.current.locations[0].status).toBe('loading');

    act(() => {
      result.current.fetchSuccess('1', weather);
    });

    expect(result.current.locations[0]).toMatchObject({ status: 'success', weather });
  });

  it('saves error text on fetchError', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.add(savedLocation);
      result.current.fetchError('1', 'Failed');
    });

    expect(result.current.locations[0]).toMatchObject({ status: 'error', error: 'Failed' });
  });

  it('keeps handlers stable between renders', () => {
    const { result, rerender } = renderHook(() => useSavedLocations());
    const { remove, refetch, fetchSuccess, fetchError } = result.current;

    rerender();

    expect(result.current.remove).toBe(remove);
    expect(result.current.refetch).toBe(refetch);
    expect(result.current.fetchSuccess).toBe(fetchSuccess);
    expect(result.current.fetchError).toBe(fetchError);
  });
});
