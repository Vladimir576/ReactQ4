import { type SavedLocation } from '../../types/types';
import './SavedLocations.css';
import getWeatherDescription from '../../utils/getWeatherDescription';
interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefresh: (location: SavedLocation) => void;
}

export default function SavedLocations({ locations, onRemove, onRefresh }: SavedLocationsProps) {
  const isRefreshing = locations.some((location) => location.status === 'loading');

  return (
    <section className="saved-locations">
      <div className="saved-locations-header">
        <h2>Saved Locations</h2>
      </div>

      {locations.length === 0 ? (
        <p className="saved-locations-empty">No saved locations yet.</p>
      ) : (
        <div className="saved-locations-grid">
          {locations.map((location) => (
            <article className="saved-location-card" key={location.id}>
              <div className="saved-location-header">
                <h3>{location.name}</h3>

                <button
                  type="button"
                  className="saved-location-remove"
                  onClick={() => onRemove(location.id)}
                  aria-label={`Remove ${location.name}`}
                >
                  ×
                </button>
              </div>

              <span className={`saved-location-status status-${location.status}`}>
                {location.status === 'loading'
                  ? 'Updating'
                  : location.status === 'success'
                    ? 'Updated'
                    : location.status === 'error'
                      ? 'Error'
                      : 'Waiting'}
              </span>

              <div className="saved-location-content">
                <div className="saved-location-weather">
                  <span className="saved-location-icon">☀</span>

                  <div className="saved-location-description">
                    {location.error
                      ? location.error
                      : location.weather
                        ? `${getWeatherDescription(location.weather.code)}`
                        : 'No weather data'}
                  </div>
                </div>

                {location.weather && (
                  <div className="saved-location-temperature">
                    {location.weather.temperature}
                    {location.units === 'metric' ? '°C' : '°F'}
                  </div>
                )}
              </div>

              <div className="saved-location-footer">
                {location.weather && (
                  <span className="saved-location-updated">
                    Last updated: {new Date(location.weather.fetchedAt).toLocaleString()}
                  </span>
                )}

                <button
                  type="button"
                  className="saved-location-refresh"
                  onClick={() => onRefresh(location)}
                  disabled={isRefreshing}
                >
                  {location.status === 'loading' ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
