import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Target, Activity, Zap, ArrowRight, CheckCircle } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <nav className="glass" style={{ position: 'fixed', top: 0, width: '100%', zIndex: 100, padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Activity color="var(--accent-primary)" size={28} />
          <span style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>NUTRI MIND <span style={{ color: 'var(--accent-primary)' }}>AI</span></span>
        </div>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <a href="#features">Features</a>
          <a href="#science">Science</a>
          <button onClick={() => navigate('/login')} className="btn-primary" style={{ padding: '0.5rem 1.25rem' }}>Get Started</button>
        </div>
      </nav>

      <section style={{ paddingTop: '10rem', paddingBottom: '5rem', textAlign: 'center' }}>
        <div className="container">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-primary)', padding: '0.5rem 1rem', borderRadius: '100px', fontSize: '0.875rem', fontWeight: 600, border: '1px solid var(--accent-glow)' }}>
              Next Generation Nutrition Intelligence
            </span>
            <h1 style={{ fontSize: '5rem', marginTop: '2rem', lineHeight: 1.1 }} className="text-gradient">
              Your Health, <br /> Engineered by AI.
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '600px', margin: '2rem auto' }}>
              Nutri Mind AI combines advanced dietary science with predictive analytics to create the most personalized wellness experience on the planet.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '3rem' }}>
              <button onClick={() => navigate('/login')} className="btn-primary" style={{ fontSize: '1.1rem', padding: '1rem 2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Build Your Plan <ArrowRight size={20} />
              </button>
              <button style={{ border: '1px solid var(--border-subtle)', padding: '1rem 2rem', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
                View Demo
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" style={{ padding: '8rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
            <h2 style={{ fontSize: '2.5rem' }}>Precision Features</h2>
            <p style={{ color: 'var(--text-muted)' }}>Professional tools for serious health optimization.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            <FeatureCard 
              icon={<Shield size={32} color="var(--accent-primary)" />}
              title="Risk Analysis"
              desc="Intelligent screening for nutritional deficiencies and future health indicators."
            />
            <FeatureCard 
              icon={<Target size={32} color="var(--accent-primary)" />}
              title="Goal Architect"
              desc="Dynamic meal plans that adapt to your progress across 6 different health goals."
            />
            <FeatureCard 
              icon={<Zap size={32} color="var(--accent-primary)" />}
              title="Rapid Library"
              desc="Search through 600+ verified food items with complete micro and macro data."
            />
          </div>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border-subtle)', padding: '4rem 0', marginTop: '5rem', color: 'var(--text-dim)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>© 2026 Nutri Mind AI. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '2rem' }}>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
            <a href="#">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc }) => (
  <motion.div 
    whileHover={{ translateY: -10 }}
    className="card"
    style={{ height: '100%' }}
  >
    <div style={{ marginBottom: '1.5rem' }}>{icon}</div>
    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{title}</h3>
    <p style={{ color: 'var(--text-muted)' }}>{desc}</p>
    <ul style={{ marginTop: '1.5rem', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}><CheckCircle size={14} color="var(--success)" /> Verified Data</li>
      <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}><CheckCircle size={14} color="var(--success)" /> AI Optimization</li>
    </ul>
  </motion.div>
);

export default LandingPage;
