import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSelector } from '@/components/LanguageSelector';
import { AuthModal } from '@/components/AuthModal';
import { NutriLogo } from '@/components/NutriLogo';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const returnTarget = React.useMemo(() => {
    const params = new URLSearchParams(location.search);
    const qReturn = params.get('returnTo');
    if (qReturn && qReturn.startsWith('/')) return qReturn;
    const fromState = (location.state as any)?.from;
    if (fromState?.pathname && String(fromState.pathname).startsWith('/')) {
      return `${fromState.pathname}${fromState.search || ''}`;
    }
    return '/dashboard';
  }, [location.search, location.state]);

  useEffect(() => {
    if (user) {
      navigate(returnTarget, { replace: true });
    }
  }, [user, navigate, returnTarget]);

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'transparent',
        color: 'var(--text-main)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <header
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '1.15rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            fontWeight: 700,
            fontFamily: 'var(--font-heading)',
          }}
        >
          <NutriLogo size={28} withFrame />
          <span dir="ltr" style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>
            NUTRI-MIND AI
          </span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <LanguageSelector variant="pill" compact />
          <ThemeToggle />
        </div>
      </header>

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1.25rem',
        }}
      >
        <AuthModal inline onSuccess={() => navigate(returnTarget, { replace: true })} />
      </div>
    </div>
  );
};

export default LoginPage;
