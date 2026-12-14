export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export type SearchBarProps = { onSearch: (city: string, units: Units) => void };

export interface WeatherData {
  city: string;
  temperature: number;
  weatherCode: number;
  latitude: number;
  longitude: number;
}

export interface WeatherCache {
  temperature: number;
  code: number;
  fetchedAt: number;
}

export type ReducerActions =
  | { type: 'ADD_LOCATION'; payload: SavedLocation }
  | { type: 'REMOVE_LOCATION'; payload: string }
  | { type: 'FETCH_START'; payload: string }
  | { type: 'FETCH_SUCCESS'; payload: { id: string; weather: WeatherCache } }
  | { type: 'FETCH_ERROR'; payload: { id: string; error: string } };

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherCache;
  status: Status;
  error?: string;
}
