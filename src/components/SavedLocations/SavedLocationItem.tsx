import { useEffect, type FC } from 'react';

import { fetchWeather } from '@/api/weather';
import { type SavedLocation, type Weather, UNITS_LABELS } from '@/types';
import { getErrorMessage } from '@/utils/getErrorMessage';

type Props = {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onFetchSuccess: (id: string, weather: Weather) => void;
  onFetchError: (id: string, error: string) => void;
};

const SavedLocationItem: FC<Props> = ({
  location,
  onRemove,
  onRefetch,
  onFetchError,
  onFetchSuccess,
}) => {
  const { id, name, latitude, longitude, units, weather, status, error } = location;

  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();

    fetchWeather(latitude, longitude, units, controller.signal)
      .then((data) => onFetchSuccess(id, data))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        onFetchError(id, getErrorMessage(err));
      });

    return () => controller.abort();
  }, [status, latitude, longitude, units, id, onFetchSuccess, onFetchError]);

  return (
    <li className="saved-item">
      <span>{name}</span>
      <span>{weather && `${Math.round(weather.tempC)}${UNITS_LABELS[units]}`}</span>
      {status === 'error' && <span role="alert">{error}</span>}
      <button type="button" disabled={status === 'loading'} onClick={() => onRefetch(id)}>
        {status === 'loading' ? 'Loading...' : 'Refresh'}
      </button>
      <button type="button" onClick={() => onRemove(id)}>
        Remove
      </button>
    </li>
  );
};

export default SavedLocationItem;
