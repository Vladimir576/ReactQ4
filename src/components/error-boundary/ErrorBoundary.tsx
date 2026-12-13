import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error Boundary caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section role="alert">
          <h2>Something went wrong.</h2>
          <p>The application encountered an unexpected error.</p>
          <button
            type="button"
            className="retry-button"
            onClick={() => this.setState({ hasError: false })}
          >
            Try again
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
