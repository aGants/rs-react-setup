import { act, renderHook } from '@testing-library/react';

import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns initial value when storage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('key', [1]));

    expect(result.current[0]).toEqual([1]);
  });

  it('reads existing value from storage', () => {
    localStorage.setItem('key', JSON.stringify([2]));

    const { result } = renderHook(() => useLocalStorage('key', [1]));

    expect(result.current[0]).toEqual([2]);
  });

  it('writes updated value to storage', () => {
    const { result } = renderHook(() => useLocalStorage('key', [1]));

    act(() => {
      result.current[1]([3]);
    });

    expect(JSON.parse(localStorage.getItem('key') ?? '')).toEqual([3]);
  });

  it('falls back to initial value on broken JSON', () => {
    localStorage.setItem('key', '{broken');

    const { result } = renderHook(() => useLocalStorage('key', [1]));

    expect(result.current[0]).toEqual([1]);
  });
});
