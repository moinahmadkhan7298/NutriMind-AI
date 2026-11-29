import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';

export const LoadingScreen = () => (
  <div style={{ 
    height: '100vh', 
    width: '100vw', 
    background: 'var(--bg-main)', 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    justifyContent: 'center',
    gap: '2rem'
  }}>
    <motion.div
      animate={{ 
        scale: [1, 1.2, 1],
        opacity: [0.5, 1, 0.5]
      }}
      transition={{ 
        duration: 2, 
        repeat: Infinity,
        ease: "easeInOut"
      }}
      style={{ 
        padding: '1.5rem', 
        background: 'rgba(59, 130, 246, 0.1)', 
        borderRadius: 'var(--radius-lg)',
        color: 'var(--accent-primary)',
        boxShadow: '0 0 30px var(--accent-glow)'
      }}
    >
      <Activity size={48} strokeWidth={3} />
    </motion.div>
    <div style={{ textAlign: 'center' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '0.1em', marginBottom: '0.5rem' }}>NUTRI MIND AI</h2>
      <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Initializing Metabolic Matrix...</p>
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
