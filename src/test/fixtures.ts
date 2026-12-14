import type { SavedLocation, SearchResult } from '../types';

export const weather = { tempC: 15, code: 1, fetchedAt: 1000 };

export const place = { name: 'Barcelona, Spain', latitude: 41.39, longitude: 2.17 };

export const searchResult: SearchResult = { place, units: 'metric', weather };

export const savedLocation: SavedLocation = {
  id: '1',
  name: 'Barcelona, Spain',
  latitude: 41.39,
  longitude: 2.17,
  units: 'metric',
  status: 'idle',
};
