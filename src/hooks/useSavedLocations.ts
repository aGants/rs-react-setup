import { useCallback, useEffect, useReducer } from 'react';

import { locationsReducer } from '@/state/locationsReducer';
import type { SavedLocation, Weather } from '@/types';

import { useLocalStorage } from './useLocalStorage';

export const STORAGE_KEY = 'saved-locations';

export const useSavedLocations = () => {
  const [stored, setStored] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, []);
  const [locations, dispatch] = useReducer(locationsReducer, stored);

  useEffect(() => {
    setStored(locations);
  }, [locations, setStored]);

  const add = useCallback((location: SavedLocation) => {
    dispatch({ type: 'add', location });
  }, []);

  const remove = useCallback((id: string) => {
    dispatch({ type: 'remove', id });
  }, []);

  const refetch = useCallback((id: string) => {
    dispatch({ type: 'fetchStart', id });
  }, []);

  const fetchSuccess = useCallback((id: string, weather: Weather) => {
    dispatch({ type: 'fetchSuccess', id, weather });
  }, []);

  const fetchError = useCallback((id: string, error: string) => {
    dispatch({ type: 'fetchError', id, error });
  }, []);

  return { locations, add, remove, refetch, fetchSuccess, fetchError };
};
