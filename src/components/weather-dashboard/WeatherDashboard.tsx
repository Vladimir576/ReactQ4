import { useEffect, useReducer, useState } from 'react';

import SearchBar from '../search-bar/SearchBar';
import SavedLocations from '../saved-locations/SavedLocations';
import WeatherResults from '../weather-results/WeatherResults';

import { type Units, type WeatherData, type SavedLocation } from '../../types/types';

import { getCurrentWeather, getWeather } from '../../services/WeatherService';

import locationReducer from '../../reducers/locationReducer';
import useLocalStorage from '../../hooks/useLocalStorage';

import './WeatherDashboard.css';

interface RefreshRequest {
  location: SavedLocation;
  requestId: number;
}

export default function WeatherDashboard() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [searchCity, setSearchCity] = useState('');
  const [searchUnits, setSearchUnits] = useState<Units>('metric');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    'saved-locations',
    [],
  );

  const [savedLocations, dispatch] = useReducer(locationReducer, persistedLocations);

  const [refreshRequest, setRefreshRequest] = useState<RefreshRequest | null>(null);

  // Синхронизация reducer с localStorage
  useEffect(() => {
    setPersistedLocations(savedLocations);
  }, [savedLocations, setPersistedLocations]);

  // Поиск погоды
  useEffect(() => {
    if (!searchCity) return;

    const controller = new AbortController();

    async function fetchWeather() {
      try {
        const data = await getCurrentWeather(searchCity, searchUnits, controller.signal);

        if (!controller.signal.aborted) {
          setWeather(data);
        }
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(fetchError instanceof Error ? fetchError.message : 'Something went wrong');
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void fetchWeather();

    return () => {
      controller.abort();
    };
  }, [searchCity, searchUnits]);

  useEffect(() => {
    if (!refreshRequest) return;

    const controller = new AbortController();
    const location = refreshRequest.location;

    dispatch({
      type: 'FETCH_START',
      payload: location.id,
    });

    async function refreshWeather() {
      try {
        const data = await getWeather(
          location.latitude,
          location.longitude,
          location.units,
          controller.signal,
        );

        if (!controller.signal.aborted) {
          dispatch({
            type: 'FETCH_SUCCESS',
            payload: {
              id: location.id,
              weather: {
                temperature: data.temperature_2m,
                code: data.weather_code,
                fetchedAt: Date.now(),
              },
            },
          });
        }
      } catch (refreshError) {
        if (!controller.signal.aborted) {
          dispatch({
            type: 'FETCH_ERROR',
            payload: {
              id: location.id,
              error: refreshError instanceof Error ? refreshError.message : 'Something went wrong',
            },
          });
        }
      }
    }

    void refreshWeather();

    return () => {
      controller.abort();
    };
  }, [refreshRequest]);

  function handleSearch(city: string, units: Units) {
    setSearchCity(city);
    setSearchUnits(units);
    setIsLoading(true);
    setError(null);
    setWeather(null);
  }

  function handleSavedLocation() {
    if (!weather) return;

    const alreadySaved = savedLocations.some(
      (location) =>
        location.name.toLowerCase() === weather.city.toLowerCase() &&
        location.units === searchUnits,
    );

    if (alreadySaved) return;

    const newLocation: SavedLocation = {
      id: crypto.randomUUID(),
      name: weather.city,
      latitude: weather.latitude,
      longitude: weather.longitude,
      units: searchUnits,
      weather: {
        temperature: weather.temperature,
        code: weather.weatherCode,
        fetchedAt: Date.now(),
      },
      status: 'success',
    };

    dispatch({
      type: 'ADD_LOCATION',
      payload: newLocation,
    });
  }

  function handleRemoveLocation(id: string) {
    dispatch({
      type: 'REMOVE_LOCATION',
      payload: id,
    });
  }

  function handleRefreshLocation(location: SavedLocation) {
    setRefreshRequest((previous) => ({
      location,
      requestId: (previous?.requestId ?? 0) + 1,
    }));
  }

  return (
    <section className="dashboard-section">
      <div className="dashboard-heading">
        <h2>Weather Dashboard</h2>
        <p>Track current weather conditions across your saved cities.</p>
      </div>

      <SearchBar onSearch={handleSearch} />

      {isLoading && <div className="dashboard-message">Loading weather data...</div>}

      {error && (
        <div className="dashboard-error" role="alert">
          {error}
        </div>
      )}

      <WeatherResults weather={weather} onSave={handleSavedLocation} />

      <SavedLocations
        locations={savedLocations}
        onRemove={handleRemoveLocation}
        onRefresh={handleRefreshLocation}
      />
    </section>
  );
}
