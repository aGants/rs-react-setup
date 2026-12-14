import { useEffect, useState } from 'react';

import { fetchWeather, geocode } from '../api/weather';
import type { SearchResult } from '../components/WeatherCard';
import type { Status, Units } from '../types';

type Query = {
  city: string;
  units: Units;
};

const getErrorMessage = (err: unknown): string => {
  if (err instanceof TypeError) return 'Network error. Check your connection.';

  if (err instanceof Error) return err.message;

  return 'Something went wrong.';
};

export const useWeatherSearch = () => {
  const [query, setQuery] = useState<Query | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<SearchResult>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();
    const { signal } = controller;

    const search = async () => {
      setStatus('loading');
      setError(undefined);

      try {
        const place = await geocode(query.city, signal);
        const weather = await fetchWeather(place.latitude, place.longitude, query.units, signal);

        if (signal.aborted) return;

        setResult({ place, units: query.units, weather });
        setStatus('success');
      } catch (err) {
        if (signal.aborted) return;

        setError(getErrorMessage(err));
        setStatus('error');
      }
    };

    search();

    return () => controller.abort();
  }, [query]);

  const search = (city: string, units: Units) => {
    setQuery({ city, units });
  };

  return { status, result, error, search };
};
