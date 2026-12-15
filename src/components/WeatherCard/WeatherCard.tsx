import type { FC } from 'react';

import { type Status, type SearchResult, UNITS_LABELS } from '@/types';

type Props = {
  status: Status;
  result?: SearchResult;
  error?: string;
  onSave: (result: SearchResult) => void;
};

const WeatherCard: FC<Props> = ({ status, result, error, onSave }) => {
  if (status === 'idle') return <p>Search for a city to see the weather.</p>;

  if (status === 'loading') return <output>Loading...</output>;

  if (status === 'error') return <p role="alert">{error}</p>;

  if (!result) return null;

  const unitSymbol = UNITS_LABELS[result.units];

  return (
    <article className="weather-card">
      <h2>{result.place.name}</h2>
      <p>
        {Math.round(result.weather.tempC)}
        {unitSymbol}
      </p>
      <button type="button" onClick={() => onSave(result)}>
        Save location
      </button>
    </article>
  );
};

export default WeatherCard;
