import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getCityCoordinates, getWeather, getCurrentWeather } from './WeatherService';

describe('WeatherService', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('gets city coordinates successfully', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [
            {
              name: 'London',
              latitude: 51.5072,
              longitude: -0.1276,
              country: 'United Kingdom',
            },
          ],
        }),
    });

    const result = await getCityCoordinates('London');

    expect(result.name).toBe('London');
    expect(result.latitude).toBe(51.5072);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('name=London'),
      expect.objectContaining({ signal: undefined }),
    );
  });

  it('encodes city name in geocoding URL', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [
            {
              name: 'New York',
              latitude: 40.7128,
              longitude: -74.006,
              country: 'USA',
            },
          ],
        }),
    });

    await getCityCoordinates('New York');

    expect(fetchMock.mock.calls[0][0]).toContain('name=New%20York');
  });

  it('throws an error when geocoding response is not ok', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
    });

    await expect(getCityCoordinates('London')).rejects.toThrow('Response error, 500');
  });

  it('throws an error when city is not found', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ results: [] }),
    });

    await expect(getCityCoordinates('Unknown')).rejects.toThrow('City not found');
  });

  it('gets weather with metric units', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          current: {
            temperature_2m: 20,
            weather_code: 1,
            time: '2026-12-14T10:00',
          },
        }),
    });

    const result = await getWeather(51.5, -0.12, 'metric');

    expect(result.temperature_2m).toBe(20);
    expect(result.weather_code).toBe(1);
    expect(fetchMock.mock.calls[0][0]).toContain('temperature_unit=celsius');
  });

  it('gets weather with imperial units', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          current: {
            temperature_2m: 68,
            weather_code: 1,
            time: '2026-12-14T10:00',
          },
        }),
    });

    await getWeather(51.5, -0.12, 'imperial');

    expect(fetchMock.mock.calls[0][0]).toContain('temperature_unit=fahrenheit');
  });

  it('throws an error when weather response is not ok', async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
    });

    await expect(getWeather(51.5, -0.12, 'metric')).rejects.toThrow('Response error 500');
  });

  it('throws an error when weather data is unavailable', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });

    await expect(getWeather(51.5, -0.12, 'metric')).rejects.toThrow('Weather data unavailable');
  });

  it('gets current weather and combines geocoding and forecast data', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            results: [
              {
                name: 'London',
                latitude: 51.5072,
                longitude: -0.1276,
                country: 'United Kingdom',
              },
            ],
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            current: {
              temperature_2m: 20,
              weather_code: 1,
              time: '2026-12-14T10:00',
            },
          }),
      });

    const result = await getCurrentWeather('London', 'metric');

    expect(result).toEqual({
      city: 'London',
      latitude: 51.5072,
      longitude: -0.1276,
      temperature: 20,
      weatherCode: 1,
    });

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
