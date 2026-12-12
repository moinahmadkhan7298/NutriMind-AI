import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

export const LoadingScreen = () => (
  <div
    style={{
      height: '100vh',
      width: '100vw',
      background: 'var(--bg-main)',
      color: 'var(--text-main)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '1.25rem',
    }}
  >
    <motion.div
      animate={{ scale: [1, 1.08, 1], opacity: [0.65, 1, 0.65] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      style={{
        padding: '1.1rem',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)',
        color: 'var(--accent-primary)',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <Activity size={34} strokeWidth={2.5} />
    </motion.div>
    <div style={{ textAlign: 'center' }}>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.25rem' }}>
        Nutri Mind AI
      </h2>
      <p style={{ color: 'var(--text-dim)', fontSize: '0.82rem' }}>
        Loading your nutrition workspace...
      </p>
    </div>
  </div>
);

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
