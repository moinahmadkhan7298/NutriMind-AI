import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            height: '100vh',
            width: '100vw',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-main)',
            color: 'var(--text-main)',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.75rem' }}>
            Something went wrong
          </h1>
          <p
            style={{
              color: 'var(--text-muted)',
              maxWidth: '420px',
              lineHeight: 1.6,
              marginBottom: '1.5rem',
            }}
          >
            The planner encountered an unexpected data issue. Resetting the active plan will restore your workspace safely.
          </p>
          <button
            onClick={() => {
              localStorage.removeItem('nutri_active_plan_v3');
              window.location.reload();
            }}
            className="btn-primary"
          >
            Reset Active Plan & Reload
          </button>
          <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-dim)' }}>
            Error: {this.state.error?.message}
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
