import './App.css';
import { useEffect, useReducer } from 'react';

import { useLocalStorage } from './hooks/useLocalStorage';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { locationsReducer } from './state/locationsReducer';
import type { SavedLocation, SearchResult } from '@/types';

import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';

export const App = () => {
  const { status, result, error, search } = useWeatherSearch();

  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );
  const [locations, dispatch] = useReducer(locationsReducer, storedLocations);

  useEffect(() => {
    setStoredLocations(locations);
  }, [locations, setStoredLocations]);

  const handleSave = ({ place, units, weather }: SearchResult) => {
    dispatch({
      type: 'add',
      location: {
        id: crypto.randomUUID(),
        name: place.name,
        latitude: place.latitude,
        longitude: place.longitude,
        units,
        weather,
        status: 'success',
      },
    });
  };

  return (
    <main className="app">
      <h1>Weather Dashboard</h1>

      <section className="search">
        <SearchBar onSearch={search} />
      </section>

      <section className="results">
        <WeatherCard status={status} result={result} error={error} onSave={handleSave} />
      </section>
    </main>
  );
};
