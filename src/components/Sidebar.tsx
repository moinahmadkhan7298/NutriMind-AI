import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  ClipboardList,
  HeartHandshake,
  LayoutDashboard,
  Library,
  LogOut,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { ThemeToggle } from './ThemeToggle';
import { AuthModal } from './AuthModal';
import { NutriLogo } from './NutriLogo';
import { LanguageSelector } from './LanguageSelector';

interface SidebarProps {
  active: string;
}

const Sidebar: React.FC<SidebarProps> = ({ active }) => {
  const navigate = useNavigate();
  const { user, savedCardIds, logout } = useAuth();
  const { t } = useLanguage();
  const [authOpen, setAuthOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={15} />, label: t('navDashboard'), path: '/dashboard' },
    { id: 'library', icon: <Library size={15} />, label: t('navFoodLibrary'), path: '/food-library' },
    { id: 'planner', icon: <ClipboardList size={15} />, label: t('navDietPlanner'), path: '/diet-planner' },
    { id: 'seniors', icon: <HeartHandshake size={15} />, label: t('navSeniorCare'), path: '/senior-nutrition' },
    { id: 'risks', icon: <ShieldAlert size={15} />, label: t('navRiskAnalysis'), path: '/risk-analysis' },
    { id: 'profile', icon: <User size={15} />, label: t('navProfile'), path: '/profile' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <header className="nutri-app-topbar">
        <div className="nutri-app-topbar-inner">
          {/* Left: Identical brand proportions & horizontal nav spacing as Landing Page */}
          <div className="nutri-app-brand-group">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="nutri-app-brand-link"
            >
              <NutriLogo size={28} withFrame />
              <span dir="ltr" style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>
                NUTRI-MIND AI
              </span>
            </button>

            <nav className="nutri-app-nav-links" aria-label="NUTRI-MIND AI Navigation">
              {menuItems.map((item) => {
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`nutri-app-nav-link${isActive ? ' is-active' : ''}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Consistent un-shrunken pills matching Landing top-right */}
          <div className="nutri-app-top-right">
            <button
              type="button"
              onClick={() => navigate('/food-library')}
              className="nutri-app-pill"
              title="Saved Foods"
            >
              <Bookmark size={14} />
              <span className="nutri-hide-sm">{t('navDailyShelf')}</span>
              <span className="nutri-app-count tabular-nums">{savedCardIds.length}</span>
            </button>

            <LanguageSelector variant="pill" />

            <ThemeToggle />

            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="nutri-app-pill nutri-hide-sm"
                  title="Switch account or sign in method"
                >
                  {user.firstName || 'Account'}
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label={t('navSignOut')}
                  title={t('navSignOut')}
                  className="nutri-app-icon-pill"
                >
                  <LogOut size={14} />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="nutri-app-pill"
              >
                {t('navSignIn')}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/diet-planner')}
              className="nutri-app-cta"
            >
              {t('navGetStarted')} <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Mobile / Compact Horizontal Strip */}
        <div className="nutri-app-mobile-strip">
          {menuItems.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className={`nutri-app-mobile-chip${isActive ? ' is-active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => navigate('/dashboard')}
      />

      <style>{`
        .nutri-app-topbar {
          position: sticky;
          top: 0;
          z-index: 120;
          width: 100%;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-subtle);
          box-shadow: var(--inner-highlight);
        }
        .nutri-app-topbar-inner {
          width: 100%;
          padding: 14px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }
        .nutri-app-brand-group {
          display: flex;
          align-items: center;
          gap: 24px;
          min-width: 0;
        }
        .nutri-app-brand-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.05rem;
          letter-spacing: -0.03em;
          color: var(--text-main);
          white-space: nowrap;
          flex-shrink: 0;
        }
        .nutri-app-brand-mark {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background: var(--cta-bg);
          color: var(--cta-text);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .nutri-app-nav-links {
          display: flex;
          align-items: center;
          gap: 20px;
          flex-shrink: 0;
        }
        .nutri-app-nav-link {
          font-size: 0.84rem;
          font-weight: 500;
          color: var(--text-muted);
          white-space: nowrap;
          flex-shrink: 0;
          padding: 6px 2px;
          border-bottom: 1.5px solid transparent;
        }
        .nutri-app-nav-link:hover {
          color: var(--text-main);
        }
        .nutri-app-nav-link.is-active {
          color: var(--text-main);
          font-weight: 600;
          border-bottom-color: var(--text-main);
        }
        .nutri-app-top-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .nutri-app-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          height: 38px;
          padding: 0 14px;
          border-radius: 999px;
          background: var(--glass-bg);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle);
          color: var(--text-main);
          font-size: 0.82rem;
          font-weight: 600;
          white-space: nowrap;
          flex-shrink: 0;
          box-shadow: var(--shadow-sm);
        }
        .nutri-app-pill:hover {
          border-color: var(--border-focus);
          transform: translateY(-1px);
        }
        .nutri-app-icon-pill {
          width: 38px;
          height: 38px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--glass-bg);
          border: 1px solid var(--border-subtle);
          color: var(--text-muted);
          flex-shrink: 0;
          box-shadow: var(--shadow-sm);
        }
        .nutri-app-icon-pill:hover {
          border-color: var(--border-focus);
          color: var(--text-main);
        }
        .nutri-app-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 20px;
          height: 20px;
          padding: 0 6px;
          border-radius: 999px;
          background: var(--cta-bg);
          color: var(--cta-text);
          font-size: 0.72rem;
          font-weight: 700;
        }
        .nutri-app-cta {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 38px;
          padding: 0 16px;
          border-radius: 999px;
          background: var(--cta-bg);
          color: var(--cta-text);
          font-size: 0.82rem;
          font-weight: 600;
          white-space: nowrap;
          flex-shrink: 0;
          box-shadow: var(--shadow-sm);
        }
        .nutri-app-cta:hover {
          opacity: 0.92;
          transform: translateY(-1px);
        }
        .nutri-app-mobile-strip {
          display: none;
        }
        @media (max-width: 1120px) {
          .nutri-app-topbar-inner {
            padding: 14px 18px;
          }
          .nutri-app-nav-links {
            display: none;
          }
          .nutri-app-mobile-strip {
            display: flex;
            gap: 8px;
            overflow-x: auto;
            padding: 0 18px 12px;
          }
          .nutri-app-mobile-chip {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 7px 13px;
            border-radius: 999px;
            white-space: nowrap;
            font-size: 0.8rem;
            font-weight: 600;
            background: var(--bg-card);
            color: var(--text-muted);
            border: 1px solid var(--border-subtle);
            flex-shrink: 0;
          }
          .nutri-app-mobile-chip.is-active {
            background: var(--cta-bg);
            color: var(--cta-text);
            border-color: var(--cta-bg);
          }
        }
        @media (max-width: 640px) {
          .nutri-hide-sm {
            display: none;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
