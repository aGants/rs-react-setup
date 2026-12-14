import { useState, type FC, type FormEvent } from 'react';

import type { Units } from '../../types';

type Props = {
  onSearch: (city: string, units: Units) => void;
};

const SearchBar: FC<Props> = ({ onSearch }) => {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const value = city.trim();
    if (!value) return;

    onSearch(value, units);
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter city"
        aria-label="City"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />
      <select aria-label="Units" value={units} onChange={(e) => setUnits(e.target.value as Units)}>
        <option value="metric">°C</option>
        <option value="imperial">°F</option>
      </select>
      <button type="submit">Search</button>
    </form>
  );
};

export default SearchBar;
