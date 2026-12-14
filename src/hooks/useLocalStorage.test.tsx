import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useLocalStorage from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns initialValue when localStorage is empty', () => {
    const initialValue = ['Astana', 'London'];

    const { result } = renderHook(() => useLocalStorage('cities', initialValue));

    expect(result.current[0]).toEqual(initialValue);
  });

  it('reads and parses stored value from localStorage', () => {
    const storedValue = ['Paris', 'Berlin'];

    localStorage.setItem('cities', JSON.stringify(storedValue));

    const { result } = renderHook(() => useLocalStorage('cities', []));

    expect(result.current[0]).toEqual(storedValue);
  });

  it('saves updated value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    act(() => {
      result.current[1](['Astana', 'London']);
    });

    expect(localStorage.getItem('cities')).toBe(JSON.stringify(['Astana', 'London']));
  });

  it('returns initialValue when stored JSON is invalid', () => {
    const initialValue = ['Astana'];

    localStorage.setItem('cities', '{invalid JSON');

    const { result } = renderHook(() => useLocalStorage('cities', initialValue));

    expect(result.current[0]).toEqual(initialValue);
  });

  it('handles localStorage write errors without crashing', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });

    const { result } = renderHook(() => useLocalStorage<string[]>('cities', []));

    act(() => {
      result.current[1](['Astana']);
    });

    expect(result.current[0]).toEqual(['Astana']);
    expect(consoleError).toHaveBeenCalled();
  });
});
