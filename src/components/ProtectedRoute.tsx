import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'framer-motion';
import { NutriLogo } from './NutriLogo';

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
      >
        <NutriLogo size={42} withFrame />
      </motion.div>
      <div style={{ textAlign: 'center' }}>
        <h2
          dir="ltr"
          style={{
            fontSize: '1.2rem',
            fontWeight: 700,
            marginBottom: '0.25rem',
            direction: 'ltr',
            unicodeBidi: 'isolate',
          }}
        >
          NUTRI-MIND AI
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
    const returnTo = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?returnTo=${returnTo}`} state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
