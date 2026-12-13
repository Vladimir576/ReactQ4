import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SavedLocations from './SavedLocations';
import { type SavedLocation } from '../../types/types';

const mockLocation: SavedLocation = {
  id: '1',
  name: 'Astana',
  latitude: 51.1694,
  longitude: 71.4491,
  units: 'metric',
  weather: {
    temperature: 20,
    code: 1,
    fetchedAt: Date.now(),
  },
  status: 'success',
};

describe('SavedLocations', () => {
  it('renders empty state when there are no locations', () => {
    render(<SavedLocations locations={[]} onRemove={vi.fn()} onRefresh={vi.fn()} />);

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('renders saved location information', () => {
    render(<SavedLocations locations={[mockLocation]} onRemove={vi.fn()} onRefresh={vi.fn()} />);

    expect(screen.getByText('Astana')).toBeInTheDocument();
    expect(screen.getByText('Updated')).toBeInTheDocument();
    expect(screen.getByText('Weather code: 1')).toBeInTheDocument();
    expect(screen.getByText('20°C')).toBeInTheDocument();
  });

  it('renders temperature in Fahrenheit for imperial units', () => {
    const imperialLocation: SavedLocation = {
      ...mockLocation,
      units: 'imperial',
    };

    render(
      <SavedLocations locations={[imperialLocation]} onRemove={vi.fn()} onRefresh={vi.fn()} />,
    );

    expect(screen.getByText('20°F')).toBeInTheDocument();
  });

  it('calls onRemove with location id', () => {
    const onRemove = vi.fn();

    render(<SavedLocations locations={[mockLocation]} onRemove={onRemove} onRefresh={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Remove Astana' }));

    expect(onRemove).toHaveBeenCalledWith('1');
  });

  it('calls onRefresh with location', () => {
    const onRefresh = vi.fn();

    render(<SavedLocations locations={[mockLocation]} onRemove={vi.fn()} onRefresh={onRefresh} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));

    expect(onRefresh).toHaveBeenCalledWith(mockLocation);
  });

  it('shows updating status and disables refresh while loading', () => {
    const loadingLocation: SavedLocation = {
      ...mockLocation,
      status: 'loading',
    };

    render(<SavedLocations locations={[loadingLocation]} onRemove={vi.fn()} onRefresh={vi.fn()} />);

    expect(screen.getByText('Updating')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Refreshing...' })).toBeDisabled();
  });

  it('renders location error', () => {
    const errorLocation: SavedLocation = {
      ...mockLocation,
      status: 'error',
      error: 'Unable to fetch weather',
    };

    render(<SavedLocations locations={[errorLocation]} onRemove={vi.fn()} onRefresh={vi.fn()} />);

    expect(screen.getByText('Unable to fetch weather')).toBeInTheDocument();
  });
});
