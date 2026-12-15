import type { FC } from 'react';

import type { SavedLocation, Weather } from '@/types';

import SavedLocationItem from './SavedLocationItem';

type Props = {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefetch: (id: string) => void;
  onFetchSuccess: (id: string, weather: Weather) => void;
  onFetchError: (id: string, error: string) => void;
};

const SavedLocations: FC<Props> = ({ locations, ...handlers }) => {
  if (locations.length === 0) return <p>No saved locations yet.</p>;

  return (
    <ul className="saved-list">
      {locations.map((location) => (
        <SavedLocationItem key={location.id} location={location} {...handlers} />
      ))}
    </ul>
  );
};

export default SavedLocations;
