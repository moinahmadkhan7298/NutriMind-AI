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
    error: null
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
        <div style={{ 
          height: '100vh', 
          width: '100vw', 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          background: '#0a0a0a', 
          color: 'white',
          padding: '2rem',
          textAlign: 'center'
        }}>
          <h1 style={{ fontSize: '2rem', color: '#3b82f6', marginBottom: '1rem' }}>Metabolic Engine Fault</h1>
          <p style={{ color: '#888', maxWidth: '400px', lineHeight: 1.6, marginBottom: '2rem' }}>
            The AI Diet Architect encountered a critical synchronization error. This is usually due to stale biometric data or a schema mismatch.
          </p>
          <button 
            onClick={() => {
              localStorage.removeItem('nutri_active_plan_v3');
              window.location.reload();
            }}
            style={{
              padding: '1rem 2rem',
              background: '#3b82f6',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            RESET ARCHITECTURE & RELOAD
          </button>
          <p style={{ marginTop: '2rem', fontSize: '0.8rem', color: '#444' }}>
            Error: {this.state.error?.message}
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
