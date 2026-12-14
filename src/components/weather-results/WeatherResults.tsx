import { type WeatherData } from '../../types/types';
import './WeatherResults.css';
import getWeatherDescription from '../../utils/getWeatherDescription';

interface WeatherResultsProps {
  weather: WeatherData | null;
  onSave: () => void;
}

export default function WeatherResults({ weather, onSave }: WeatherResultsProps) {
  if (!weather) return null;

  return (
    <section className="weather-results-card">
      <div className="weather-results-header">
        <div>
          <span className="weather-results-badge">Search Result</span>
          <h2>{weather.city}</h2>
        </div>
      </div>

      <div className="weather-results-content">
        <div className="weather-results-description">
          <span className="weather-results-icon">☀</span>
          <span>{getWeatherDescription(weather.weatherCode)}</span>
        </div>

        <div className="weather-results-temperature">{weather.temperature}°</div>

        <button type="button" className="weather-save-button" onClick={onSave}>
          + Save Location
        </button>
      </div>
    </section>
  );
}
