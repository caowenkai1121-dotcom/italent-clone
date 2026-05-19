import { Component, type ReactNode, type ErrorInfo } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          padding: 40,
        }}>
          <div style={{
            fontSize: 48,
            marginBottom: 16,
            color: 'var(--danger)',
            lineHeight: 1,
          }}>!</div>
          <h2 style={{
            fontSize: 20,
            fontWeight: 600,
            color: 'var(--text-primary)',
            margin: '0 0 8px',
          }}>Something went wrong</h2>
          <p style={{
            fontSize: 14,
            color: 'var(--text-muted)',
            margin: '0 0 24px',
            textAlign: 'center',
            maxWidth: 400,
          }}>
            An unexpected error occurred. Please try again.
          </p>
          <button
            onClick={this.handleRetry}
            style={{
              padding: '10px 28px',
              background: 'var(--primary-color)',
              color: 'var(--white)',
              border: 'none',
              borderRadius: 6,
              fontSize: 14,
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
