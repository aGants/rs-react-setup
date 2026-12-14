import type { Units, Weather } from '../types';

type GeocodingResponse = {
  results?: { name: string; latitude: number; longitude: number; country: string }[];
};

type ForecastResponse = {
  current: { temperature_2m: number; weather_code: number };
};

export type Place = {
  name: string;
  latitude: number;
  longitude: number;
};

const SERVICE_ERROR = 'Weather service is unavailable. Try again later.';

export const geocode = async (city: string, signal?: AbortSignal): Promise<Place> => {
  const params = new URLSearchParams({ name: city, count: '1' });
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, { signal });

  if (!res.ok) throw new Error(SERVICE_ERROR);

  const data = (await res.json()) as GeocodingResponse;
  const place = data.results?.[0];

  if (!place) throw new Error(`City "${city}" not found.`);

  return {
    name: `${place.name}, ${place.country}`,
    latitude: place.latitude,
    longitude: place.longitude,
  };
};

export const fetchWeather = async (
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<Weather> => {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
  });

  if (units === 'imperial') params.set('temperature_unit', 'fahrenheit');

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal });

  if (!res.ok) throw new Error(SERVICE_ERROR);

  const data = (await res.json()) as ForecastResponse;

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
};
