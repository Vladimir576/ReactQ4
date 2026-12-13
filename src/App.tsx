/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */

import WeatherDashboard from './components/weather-dashboard/WeatherDashboard';
import ErrorBoundary from '../src/components/error-boundary/ErrorBoundary';
import ErrorTest from '../src/components/error-boundary/ErrorTest';
import './App.css';

export function App() {
  return (
    <main className="app">
      <header className="app-header">
        <span className="app-header-icon">☀</span>
        <h1>Weather Dashboard</h1>
      </header>
      <ErrorBoundary>
        <WeatherDashboard></WeatherDashboard>
        <ErrorTest></ErrorTest>
      </ErrorBoundary>
    </main>
  );
}
