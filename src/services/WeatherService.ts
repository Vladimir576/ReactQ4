import type { Units } from '../types/types';

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface WeatherApiResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
    time: string;
  };
}

export async function getCityCoordinates(
  city: string,
  signal?: AbortSignal,
): Promise<GeocodingResult> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&language=en&format=json`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Response error, ${response.status}`);
  }

  const responseData: GeocodingResponse = await response.json();

  if (!responseData.results?.length) {
    throw new Error('City not found');
  }

  return responseData.results[0];
}

export async function getWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<WeatherApiResponse['current']> {
  const temperatureUnit = units === 'metric' ? 'celsius' : 'fahrenheit';

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&temperature_unit=${temperatureUnit}&timezone=auto`;

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Response error ${response.status}`);
  }

  const responseData: WeatherApiResponse = await response.json();

  if (!responseData.current) {
    throw new Error('Weather data unavailable');
  }

  return responseData.current;
}

export async function getCurrentWeather(city: string, units: Units, signal?: AbortSignal) {
  const cityCoordinates = await getCityCoordinates(city, signal);

  const weather = await getWeather(
    cityCoordinates.latitude,
    cityCoordinates.longitude,
    units,
    signal,
  );

  return {
    city: cityCoordinates.name,
    latitude: cityCoordinates.latitude,
    longitude: cityCoordinates.longitude,
    temperature: weather.temperature_2m,
    weatherCode: weather.weather_code,
  };
}
