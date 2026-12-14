import { describe, it, expect } from 'vitest';
import locationReducer from './locationReducer';
import type { SavedLocation } from '../types/types';

const initialState: SavedLocation[] = [
  {
    id: '1',
    name: 'Astana',
    latitude: 51.1694,
    longitude: 71.4491,
    units: 'metric',
    status: 'idle',
  },
  {
    id: '2',
    name: 'London',
    latitude: 51.5072,
    longitude: -0.1276,
    units: 'imperial',
    status: 'idle',
  },
];

const newLocation: SavedLocation = {
  id: '3',
  name: 'Paris',
  latitude: 48.8566,
  longitude: 2.3522,
  units: 'metric',
  status: 'idle',
};

describe('locationReducer', () => {
  it('adds a new location', () => {
    const result = locationReducer(initialState, {
      type: 'ADD_LOCATION',
      payload: newLocation,
    });

    expect(result).toHaveLength(3);
    expect(result[2]).toEqual(newLocation);
  });

  it('removes a location by id', () => {
    const result = locationReducer(initialState, {
      type: 'REMOVE_LOCATION',
      payload: '1',
    });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('sets location status to loading', () => {
    const state = [{ ...initialState[0], error: 'Previous error' }];

    const result = locationReducer(state, {
      type: 'FETCH_START',
      payload: '1',
    });

    expect(result[0].status).toBe('loading');
    expect(result[0].error).toBeUndefined();
  });

  it('updates location with successful weather data', () => {
    const weather = {
      temperature: 20,
      code: 1,
      fetchedAt: Date.now(),
    };

    const result = locationReducer(initialState, {
      type: 'FETCH_SUCCESS',
      payload: {
        id: '1',
        weather,
      },
    });

    expect(result[0].status).toBe('success');
    expect(result[0].weather).toEqual(weather);
    expect(result[0].error).toBeUndefined();
  });

  it('sets location status to error', () => {
    const result = locationReducer(initialState, {
      type: 'FETCH_ERROR',
      payload: {
        id: '1',
        error: 'Network error',
      },
    });

    expect(result[0].status).toBe('error');
    expect(result[0].error).toBe('Network error');
  });

  it('returns the same state for an unknown action', () => {
    const result = locationReducer(initialState, {
      type: 'UNKNOWN',
    } as never);

    expect(result).toBe(initialState);
  });

  it('does not modify other locations when updating one location', () => {
    const result = locationReducer(initialState, {
      type: 'FETCH_START',
      payload: '1',
    });

    expect(result[1]).toEqual(initialState[1]);
  });
});
