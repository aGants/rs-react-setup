import type { SavedLocation, Weather } from '@/types';

export type LocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'fetchStart'; id: string }
  | { type: 'fetchSuccess'; id: string; weather: Weather }
  | { type: 'fetchError'; id: string; error: string };

export const locationsReducer = (
  state: SavedLocation[],
  action: LocationsAction,
): SavedLocation[] => {
  switch (action.type) {
    case 'add': {
      const isDuplicate = state.some(
        (loc) =>
          loc.latitude === action.location.latitude &&
          loc.longitude === action.location.longitude &&
          loc.units === action.location.units,
      );

      return isDuplicate ? state : [...state, action.location];
    }

    case 'remove':
      return state.filter((loc) => loc.id !== action.id);

    case 'fetchStart':
      return state.map((loc) =>
        loc.id === action.id ? { ...loc, status: 'loading', error: undefined } : loc,
      );

    case 'fetchSuccess':
      return state.map((loc) =>
        loc.id === action.id ? { ...loc, status: 'success', weather: action.weather } : loc,
      );

    case 'fetchError':
      return state.map((loc) =>
        loc.id === action.id ? { ...loc, status: 'error', error: action.error } : loc,
      );
  }
};
