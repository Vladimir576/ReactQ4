import { type SavedLocation, type ReducerActions } from '../types/types';

export default function locationReducer(
  state: SavedLocation[],
  action: ReducerActions,
): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION':
      return [...state, action.payload];

    case 'REMOVE_LOCATION':
      return state.filter((location) => location.id !== action.payload);

    case 'FETCH_START':
      return state.map((current) => {
        if (current.id === action.payload) {
          return {
            ...current,
            status: 'loading',
            error: undefined,
          };
        }
        return current;
      });

    case 'FETCH_SUCCESS':
      return state.map((current) => {
        if (current.id === action.payload.id) {
          return {
            ...current,
            status: 'success',
            weather: action.payload.weather,
            error: undefined,
          };
        }
        return current;
      });

    case 'FETCH_ERROR':
      return state.map((current) => {
        if (current.id === action.payload.id) {
          return {
            ...current,
            status: 'error',
            error: action.payload.error,
          };
        }
        return current;
      });

    default:
      return state;
  }
}
