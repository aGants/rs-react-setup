export type Status = 'idle' | 'loading' | 'success' | 'error';

export const UNITS = ['metric', 'imperial'] as const;
export type Units = (typeof UNITS)[number];

export const UNITS_LABELS: Record<Units, string> = {
  metric: '°C',
  imperial: '°F',
};

export type Place = {
  name: string;
  latitude: number;
  longitude: number;
};

export type SearchResult = {
  place: Place;
  units: Units;
  weather: Weather;
};

export interface Weather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}
