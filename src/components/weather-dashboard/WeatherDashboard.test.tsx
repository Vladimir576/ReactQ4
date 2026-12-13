import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

import WeatherDashboard from './WeatherDashboard';
import { getCurrentWeather, getWeather } from '../../services/WeatherService';

import type { SavedLocation, WeatherData } from '../../types/types';

vi.mock('../../services/WeatherService', () => ({
  getCurrentWeather: vi.fn(),
  getWeather: vi.fn(),
}));

vi.mock('../search-bar/SearchBar', () => ({
  default: ({ onSearch }: { onSearch: (city: string, units: 'metric' | 'imperial') => void }) => (
    <button onClick={() => onSearch('London', 'metric')}>Search London</button>
  ),
}));

vi.mock('../saved-locations/SavedLocations', () => ({
  default: ({
    locations,
    onRemove,
    onRefresh,
  }: {
    locations: SavedLocation[];
    onRemove: (id: string) => void;
    onRefresh: (location: SavedLocation) => void;
  }) => (
    <div>
      {locations.map((location) => (
        <div key={location.id}>
          <span>{location.name}</span>
          <span>{location.status}</span>

          <button onClick={() => onRemove(location.id)}>Remove {location.name}</button>

          <button onClick={() => onRefresh(location)}>Refresh {location.name}</button>
        </div>
      ))}
    </div>
  ),
}));

vi.mock('../weather-results/WeatherResults', () => ({
  default: ({ weather, onSave }: { weather: WeatherData | null; onSave: () => void }) => (
    <div>
      {weather && (
        <>
          <p>{weather.city}</p>
          <p>{weather.temperature}°</p>
          <button onClick={onSave}>Save city</button>
        </>
      )}
    </div>
  ),
}));

const mockWeather: WeatherData = {
  city: 'London',
  latitude: 51.5072,
  longitude: -0.1276,
  temperature: 20,
  weatherCode: 1,
};

const mockForecast = {
  temperature_2m: 22,
  weather_code: 2,
  time: '2026-12-14T10:00',
};

describe('WeatherDashboard', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders the dashboard', () => {
    render(<WeatherDashboard />);

    expect(screen.getByRole('button', { name: 'Search London' })).toBeInTheDocument();
  });

  it('fetches and displays weather after search', async () => {
    vi.mocked(getCurrentWeather).mockResolvedValue(mockWeather);

    render(<WeatherDashboard />);

    fireEvent.click(screen.getByRole('button', { name: 'Search London' }));

    expect(screen.getByText('Loading weather data...')).toBeInTheDocument();

    expect(getCurrentWeather).toHaveBeenCalledWith('London', 'metric', expect.any(AbortSignal));

    expect(await screen.findByText('London')).toBeInTheDocument();
    expect(screen.getByText('20°')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('Loading weather data...')).not.toBeInTheDocument();
    });
  });

  it('displays an error when weather request fails', async () => {
    vi.mocked(getCurrentWeather).mockRejectedValue(new Error('City not found'));

    render(<WeatherDashboard />);

    fireEvent.click(screen.getByRole('button', { name: 'Search London' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
  });

  it('saves a location after successful search', async () => {
    vi.mocked(getCurrentWeather).mockResolvedValue(mockWeather);

    render(<WeatherDashboard />);

    fireEvent.click(screen.getByRole('button', { name: 'Search London' }));

    fireEvent.click(await screen.findByRole('button', { name: 'Save city' }));

    expect(screen.getAllByText('London')).toHaveLength(2);
    expect(screen.getByText('success')).toBeInTheDocument();
  });

  it('does not save duplicate locations', async () => {
    vi.mocked(getCurrentWeather).mockResolvedValue(mockWeather);

    render(<WeatherDashboard />);

    fireEvent.click(screen.getByRole('button', { name: 'Search London' }));

    const saveButton = await screen.findByRole('button', {
      name: 'Save city',
    });

    fireEvent.click(saveButton);
    fireEvent.click(saveButton);

    expect(screen.getAllByText('London')).toHaveLength(2);
  });

  it('removes a saved location', async () => {
    vi.mocked(getCurrentWeather).mockResolvedValue(mockWeather);

    render(<WeatherDashboard />);

    fireEvent.click(screen.getByRole('button', { name: 'Search London' }));

    fireEvent.click(await screen.findByRole('button', { name: 'Save city' }));

    fireEvent.click(screen.getByRole('button', { name: 'Remove London' }));

    await waitFor(() => {
      expect(screen.queryByText('success')).not.toBeInTheDocument();
    });
  });

  it('refreshes a saved location successfully', async () => {
    vi.mocked(getCurrentWeather).mockResolvedValue(mockWeather);
    vi.mocked(getWeather).mockResolvedValue(mockForecast);

    render(<WeatherDashboard />);

    fireEvent.click(screen.getByRole('button', { name: 'Search London' }));

    fireEvent.click(await screen.findByRole('button', { name: 'Save city' }));

    fireEvent.click(screen.getByRole('button', { name: 'Refresh London' }));

    await waitFor(() => {
      expect(getWeather).toHaveBeenCalledWith(51.5072, -0.1276, 'metric', expect.any(AbortSignal));
    });

    await waitFor(() => {
      expect(screen.getByText('success')).toBeInTheDocument();
    });
  });

  it('handles refresh errors', async () => {
    vi.mocked(getCurrentWeather).mockResolvedValue(mockWeather);
    vi.mocked(getWeather).mockRejectedValue(new Error('Refresh failed'));

    render(<WeatherDashboard />);

    fireEvent.click(screen.getByRole('button', { name: 'Search London' }));

    fireEvent.click(await screen.findByRole('button', { name: 'Save city' }));

    fireEvent.click(screen.getByRole('button', { name: 'Refresh London' }));

    await waitFor(() => {
      expect(screen.getByText('error')).toBeInTheDocument();
    });
  });
});
