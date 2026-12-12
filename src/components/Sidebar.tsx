import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Library,
  ClipboardList,
  ShieldAlert,
  User,
  Settings,
  LogOut,
  Activity,
  HeartHandshake,
  Home,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { ThemeToggle } from './ThemeToggle';

interface SidebarProps {
  active: string;
}

const Sidebar: React.FC<SidebarProps> = ({ active }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard', path: '/dashboard' },
    { id: 'library', icon: <Library size={18} />, label: 'Food Library', path: '/food-library' },
    { id: 'planner', icon: <ClipboardList size={18} />, label: 'Diet Planner', path: '/diet-planner' },
    { id: 'seniors', icon: <HeartHandshake size={18} />, label: 'Senior Nutrition', path: '/senior-nutrition' },
    { id: 'risks', icon: <ShieldAlert size={18} />, label: 'Risk Analysis', path: '/risk-analysis' },
    { id: 'profile', icon: <User size={18} />, label: 'Profile', path: '/profile' },
    { id: 'settings', icon: <Settings size={18} />, label: 'Settings', path: '/settings' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="nutri-sidebar">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.6rem',
            marginBottom: '2rem',
          }}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              textAlign: 'left',
            }}
          >
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: 'var(--cta-bg)',
                color: 'var(--cta-text)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Activity size={17} />
            </span>
            <span
              style={{
                fontSize: '1.05rem',
                fontWeight: 700,
                fontFamily: 'var(--font-heading)',
                letterSpacing: '-0.02em',
                color: 'var(--text-main)',
              }}
            >
              Nutri Mind AI
            </span>
          </button>

          <ThemeToggle compact />
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {menuItems.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.8rem',
                  padding: '0.72rem 0.95rem',
                  borderRadius: 'var(--radius-md)',
                  color: isActive ? 'var(--cta-text)' : 'var(--text-muted)',
                  background: isActive ? 'var(--cta-bg)' : 'transparent',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.9rem',
                  textAlign: 'left',
                }}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div
          style={{
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.35rem',
          }}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.8rem',
              padding: '0.7rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-muted)',
              fontSize: '0.88rem',
              fontWeight: 500,
              textAlign: 'left',
            }}
          >
            <Home size={18} /> Editorial Home
          </button>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.8rem',
              padding: '0.7rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              color: 'var(--error)',
              fontSize: '0.88rem',
              fontWeight: 600,
              textAlign: 'left',
            }}
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="nutri-mobile-nav">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <button
            type="button"
            onClick={() => navigate('/')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}
          >
            <Activity size={18} color="var(--accent-primary)" />
            <span>Nutri Mind AI</span>
          </button>
          <ThemeToggle />
        </div>
        <div style={{ display: 'flex', gap: '0.45rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.path)}
              style={{
                padding: '0.45rem 0.85rem',
                borderRadius: '999px',
                whiteSpace: 'nowrap',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: active === item.id ? 'var(--cta-bg)' : 'var(--bg-card)',
                color: active === item.id ? 'var(--cta-text)' : 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <style>{`
        .nutri-sidebar {
          width: 260px;
          height: 100vh;
          border-right: 1px solid var(--border-subtle);
          padding: 1.75rem 1.25rem;
          display: flex;
          flex-direction: column;
          background: var(--bg-surface);
          position: sticky;
          top: 0;
          flex-shrink: 0;
        }
        .nutri-mobile-nav {
          display: none;
        }
        @media (max-width: 960px) {
          .nutri-sidebar {
            display: none;
          }
          .nutri-mobile-nav {
            display: block;
            padding: 0.9rem 1.25rem;
            background: var(--bg-surface);
            border-bottom: 1px solid var(--border-subtle);
            position: sticky;
            top: 0;
            z-index: 80;
          }
        }
      `}</style>
    </>
  );
};

export default Sidebar;
