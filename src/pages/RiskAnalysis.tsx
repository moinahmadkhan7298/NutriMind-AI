import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldAlert, 
  Info, 
  TrendingDown, 
  TrendingUp, 
  Activity, 
  Zap, 
  AlertTriangle,
  CheckCircle2,
  BrainCircuit
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../hooks/useAuth';
import { LoadingScreen } from '../components/ProtectedRoute';

const RiskAnalysis = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;
  const risks = [
    { id: 1, title: 'Protein Efficiency', status: 'Optimal', score: 92, color: 'var(--success)', desc: 'Your protein intake is perfectly aligned with your muscle mass goals.' },
    { id: 2, title: 'Micronutrient Balance', status: 'Moderate Risk', score: 64, color: 'var(--warning)', desc: 'Potential deficiency in Magnesium and Vitamin D detected based on meal patterns.' },
    { id: 3, title: 'Glycemic Variability', status: 'Low Risk', score: 81, color: 'var(--accent-primary)', desc: 'Blood sugar stability is within professional ranges despite complex carb intake.' },
    { id: 4, title: 'Hydration Consistency', status: 'High Risk', score: 38, color: 'var(--error)', desc: 'Frequent dehydration patterns detected. Increases risk of metabolic slowing.' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <Sidebar active="risks" />
      
      <main style={{ flex: 1, padding: '2rem 3rem' }}>
        <header style={{ marginBottom: '3rem' }}>
          <h1 style={{ fontSize: '2rem' }}>Risk Intelligence Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Advanced algorithmic screening for nutritional and lifestyle health factors.</p>
        </header>

        <div className="card" style={{ marginBottom: '2.5rem', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(99, 102, 241, 0.05) 100%)', border: '1px solid var(--accent-glow)' }}>
          <div style={{ display: 'flex', gap: '3rem', alignItems: 'center' }}>
            <div style={{ position: 'relative', width: '180px', height: '180px' }}>
              <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="var(--accent-primary)" strokeWidth="8" strokeDasharray="282.7" strokeDashoffset="70" strokeLinecap="round" />
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800 }}>74</span>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Wellness Score</p>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '100px', marginBottom: '1.5rem' }}>
                <BrainCircuit size={16} color="var(--accent-primary)" />
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-primary)' }}>AI Horizon Insight</span>
              </div>
              <h2 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Predictive Health Outlook</h2>
              <p style={{ color: 'var(--text-muted)', maxWidth: '600px' }}>Based on your current trajectory, your metabolic efficiency is projected to increase by <span style={{ color: 'white', fontWeight: 600 }}>14%</span> over the next 30 days if nutritional adherence remains above 85%.</p>
              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingUp size={20} color="var(--success)" />
                  <span style={{ fontSize: '0.875rem' }}>Muscle Recovery: +8%</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <TrendingDown size={20} color="var(--error)" />
                  <span style={{ fontSize: '0.875rem' }}>Stress Indicator: -12%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.5rem' }}>
          {risks.map(risk => (
            <motion.div 
              key={risk.id}
              whileHover={{ scale: 1.01 }}
              className="card" 
              style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{risk.title}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: risk.color }} />
                    <span style={{ fontSize: '0.875rem', color: risk.color, fontWeight: 600 }}>{risk.status}</span>
                  </div>
                </div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: risk.color }}>{risk.score}%</div>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{risk.desc}</p>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', fontSize: '0.875rem', fontWeight: 600 }}>Detailed Report</button>
                <button style={{ padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.03)', fontSize: '0.875rem' }}>Recommendation</button>
              </div>
            </motion.div>
          ))}
        </div>

        <div style={{ marginTop: '3rem', padding: '1.5rem', borderRadius: 'var(--radius-lg)', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontStyle: 'italic' }}>
            Disclaimer: The health-risk indicators provided are for informational wellness insights and do not constitute a medical diagnosis. Please consult a healthcare professional for clinical advice.
          </p>
        </div>
      </main>
    </div>
  );
};

export default RiskAnalysis;
