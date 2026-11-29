import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Mail, Lock, ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { login, user } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email);
  };

  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-main)', position: 'relative', overflow: 'hidden' }}>
      {/* Decorative Elements */}
      <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '60vw', height: '60vw', background: 'radial-gradient(circle, rgba(59, 130, 246, 0.05) 0%, transparent 70%)', borderRadius: '50%', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '40vw', height: '40vw', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.03) 0%, transparent 70%)', borderRadius: '50%', zIndex: 0 }} />

      {/* Left Side: Branding/Visual */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '4rem', justifyContent: 'space-between', zIndex: 1, position: 'relative', borderRight: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', background: 'var(--accent-primary)', borderRadius: 'var(--radius-md)', color: 'white', boxShadow: '0 0 20px var(--accent-glow)' }}>
            <Activity size={24} strokeWidth={3} />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'white' }}>NUTRI MIND <span style={{ color: 'var(--accent-primary)' }}>AI</span></span>
        </div>

        <div style={{ maxWidth: '480px' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 style={{ fontSize: '4.5rem', lineHeight: 0.95, fontWeight: 900, marginBottom: '2rem', letterSpacing: '-0.04em', background: 'linear-gradient(to bottom, #fff, #666)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              PRECISION <br /> NUTRITION <br /> MATRIX.
            </h1>
            <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '3rem' }}>
              Professional-grade metabolic analysis and intelligent meal architecture for high-performance individuals.
            </p>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ color: 'var(--accent-primary)', background: 'rgba(59, 130, 246, 0.1)', width: 'fit-content', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
                <ShieldCheck size={20} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Data Encryption</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>AES-256 military-grade protection for biometric data.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ color: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)', width: 'fit-content', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}>
                <Zap size={20} />
              </div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700 }}>Neural Processing</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>Instant metabolic calculations and macro optimization.</p>
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>
          © 2026 NUTRI MIND AI. SYSTEM STATUS: <span style={{ color: 'var(--success)', fontWeight: 700 }}>OPTIMAL</span>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div style={{ width: '560px', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, padding: '4rem' }}>
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          style={{ width: '100%', maxWidth: '400px' }}
        >
          <div style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>Access Portal</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Enter credentials to initialize session.</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Biometric ID (Email)</label>
              <div style={{ position: 'relative' }}>
                <Mail style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} size={20} />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@nutrimind.ai"
                  style={{ 
                    width: '100%', 
                    padding: '1.1rem 1.25rem 1.1rem 3.5rem', 
                    background: 'rgba(255, 255, 255, 0.02)', 
                    border: '1px solid var(--border-subtle)', 
                    borderRadius: 'var(--radius-md)',
                    color: 'white',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border-subtle)'}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Security Key</label>
              <div style={{ position: 'relative' }}>
                <Lock style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} size={20} />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  style={{ 
                    width: '100%', 
                    padding: '1.1rem 1.25rem 1.1rem 3.5rem', 
                    background: 'rgba(255, 255, 255, 0.02)', 
                    border: '1px solid var(--border-subtle)', 
                    borderRadius: 'var(--radius-md)',
                    color: 'white',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'all 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
                  onBlur={(e) => e.target.style.borderColor = 'var(--border-subtle)'}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: '1.25rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.75rem', fontSize: '1.1rem', fontWeight: 700, marginTop: '1rem' }}>
              Initialize Session <ArrowRight size={20} />
            </button>

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <a href="#" style={{ fontSize: '0.875rem', color: 'var(--text-dim)', textDecoration: 'none', borderBottom: '1px solid transparent', transition: '0.3s' }} onMouseEnter={e => e.currentTarget.style.color = 'white'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}>
                Lost security key? Contact system administrator.
              </a>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
