import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from './App';

vi.mock('./components/weather-dashboard/WeatherDashboard', () => ({
  default: () => <div>Weather Dashboard</div>,
}));

vi.mock('./components/error-boundary/ErrorTest', () => ({
  default: () => <button>Trigger error</button>,
}));

describe('App', () => {
  it('renders WeatherDashboard and ErrorTest inside the application', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', {
        name: 'Weather Dashboard',
        level: 1,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Trigger error',
      }),
    ).toBeInTheDocument();
  });
});
