import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SearchBar from './SearchBar';

describe('SearchBar', () => {
  it('renders input, units selector and search button', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByPlaceholderText('Search the weather')).toBeInTheDocument();

    expect(screen.getByLabelText('Units')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('calls onSearch with city and metric units', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByPlaceholderText('Search the weather'), {
      target: { value: 'Astana' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('Astana', 'metric');
  });

  it('calls onSearch with imperial units', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByPlaceholderText('Search the weather'), {
      target: { value: 'London' },
    });

    fireEvent.change(screen.getByLabelText('Units'), {
      target: { value: 'imperial' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('London', 'imperial');
  });

  it('trims whitespace from city name', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByPlaceholderText('Search the weather'), {
      target: { value: '  Astana  ' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('Astana', 'metric');
  });

  it('does not call onSearch when city is empty', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('does not call onSearch when city contains only spaces', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByPlaceholderText('Search the weather'), {
      target: { value: '   ' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });
});
