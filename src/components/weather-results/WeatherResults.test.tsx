import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import WeatherResults from './WeatherResults';
import { type WeatherData } from '../../types/types';

describe('WeatherResults', () => {
  const weather: WeatherData = {
    city: 'Astana',
    temperature: 18,
    weatherCode: 1,
    latitude: 51.1694,
    longitude: 71.4491,
  };

  it('renders nothing when weather is null', () => {
    const { container } = render(<WeatherResults weather={null} onSave={vi.fn()} />);

    expect(container.firstChild).toBeNull();
  });

  it('renders weather information correctly', () => {
    render(<WeatherResults weather={weather} onSave={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Astana' })).toBeTruthy();

    expect(screen.getByText('Weather code: 1')).toBeTruthy();

    expect(screen.getByText('18°')).toBeTruthy();

    expect(screen.getByText('Search Result')).toBeTruthy();
  });

  it('calls onSave when Save Location button is clicked', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(<WeatherResults weather={weather} onSave={onSave} />);

    await user.click(screen.getByRole('button', { name: '+ Save Location' }));

    expect(onSave).toHaveBeenCalledTimes(1);
  });
});
