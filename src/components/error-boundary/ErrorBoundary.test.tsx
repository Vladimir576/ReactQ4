import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import ErrorBoundary from './ErrorBoundary';
import type { ReactNode } from 'react';

describe('ErrorBoundary', () => {
  it('shows fallback when child component throws an error', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    function BrokenComponent(): ReactNode {
      throw new Error('Test error');
    }

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
    expect(
      screen.getByText('The application encountered an unexpected error.'),
    ).toBeInTheDocument();
  });
});
