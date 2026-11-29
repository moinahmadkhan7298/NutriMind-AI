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
  Activity
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

interface SidebarProps {
  active: string;
}

const Sidebar: React.FC<SidebarProps> = ({ active }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/dashboard' },
    { id: 'library', icon: <Library size={20} />, label: 'Food Library', path: '/library' },
    { id: 'planner', icon: <ClipboardList size={20} />, label: 'Diet Planner', path: '/planner' },
    { id: 'risks', icon: <ShieldAlert size={20} />, label: 'Risk Analysis', path: '/risks' },
    { id: 'profile', icon: <User size={20} />, label: 'Profile', path: '/profile' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside style={{ 
      width: '280px', 
      height: '100vh', 
      borderRight: '1px solid var(--border-subtle)', 
      padding: '2rem 1.5rem', 
      display: 'flex', 
      flexDirection: 'column',
      background: 'rgba(22, 22, 26, 0.5)',
      backdropFilter: 'blur(10px)',
      position: 'sticky',
      top: 0
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem', padding: '0 0.5rem' }}>
        <Activity color="var(--accent-primary)" size={24} />
        <span style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-heading)', letterSpacing: '0.05em' }}>NUTRI MIND</span>
      </div>

      <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '0.875rem 1rem',
              borderRadius: 'var(--radius-md)',
              color: active === item.id ? 'white' : 'var(--text-dim)',
              background: active === item.id ? 'var(--bg-surface-elevated)' : 'transparent',
              fontWeight: active === item.id ? 600 : 400,
              border: active === item.id ? '1px solid var(--border-subtle)' : '1px solid transparent',
              textAlign: 'left'
            }}
            onMouseEnter={(e) => {
              if (active !== item.id) {
                e.currentTarget.style.color = 'var(--text-muted)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
              }
            }}
            onMouseLeave={(e) => {
              if (active !== item.id) {
                e.currentTarget.style.color = 'var(--text-dim)';
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            <span style={{ color: active === item.id ? 'var(--accent-primary)' : 'inherit' }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ paddingTop: '2rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <button
          onClick={() => navigate('/profile')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '0.875rem 1rem',
            borderRadius: 'var(--radius-md)',
            color: 'var(--text-dim)',
            textAlign: 'left'
          }}
        >
          <Settings size={20} /> Settings
        </button>
        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '0.875rem 1rem',
            borderRadius: 'var(--radius-md)',
            color: 'var(--error)',
            opacity: 0.8,
            textAlign: 'left'
          }}
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
