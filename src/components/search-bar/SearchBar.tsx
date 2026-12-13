import { useState } from 'react';
import { type SearchBarProps, type Units } from '../../types/types';
import './SearchBar.css';

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function formSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedCity = city.trim();
    if (trimmedCity.length === 0) return;

    onSearch(trimmedCity, units);
  }

  return (
    <div className="search-bar-container">
      <form className="search-bar-form" onSubmit={formSubmit}>
        <div className="search-input-wrapper">
          <input
            type="text"
            id="city-input"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search the weather"
            className="search-bar-input"
          />
        </div>

        <div className="search-units-wrapper">
          <label htmlFor="metrical-system">Units</label>

          <select
            id="metrical-system"
            className="search-units-select"
            onChange={(e) => setUnits(e.target.value as Units)}
            value={units}
          >
            <option value="metric">Metric (°C, km/h)</option>
            <option value="imperial">Imperial (°F, mph)</option>
          </select>
        </div>

        <button type="submit" className="search-bar-button">
          Search
        </button>
      </form>
    </div>
  );
}
