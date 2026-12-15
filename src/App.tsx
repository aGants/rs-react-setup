import './App.css';

import { useWeatherSearch } from './hooks/useWeatherSearch';
import type { SearchResult } from '@/types';

import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import SavedLocations from './components/SavedLocations';
import BuggyButton from './components/BuggyButton';
import ErrorBoundary from './components/ErrorBoundary';

import { useSavedLocations } from './hooks/useSavedLocations';

export const App = () => {
  const { status, result, error, search } = useWeatherSearch();
  const { locations, add, remove, refetch, fetchSuccess, fetchError } = useSavedLocations();

  const handleSave = ({ place, units, weather }: SearchResult) => {
    add({
      id: crypto.randomUUID(),
      name: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
      units,
      weather,
      status: 'success',
    });
  };

  return (
    <main className="app">
      <h1>Weather Dashboard</h1>

      <div className="search-area">
        <ErrorBoundary>
          <section className="search">
            <SearchBar onSearch={search} />
            <BuggyButton />
          </section>

          <section className="results">
            <WeatherCard status={status} result={result} error={error} onSave={handleSave} />
          </section>
        </ErrorBoundary>
      </div>
      <section className="saved">
        <h2>Saved Locations</h2>
        <SavedLocations
          locations={locations}
          onRemove={remove}
          onRefetch={refetch}
          onFetchSuccess={fetchSuccess}
          onFetchError={fetchError}
        />
      </section>
    </main>
  );
};
