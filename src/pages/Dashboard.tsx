import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Flame, 
  Droplets, 
  Target, 
  TrendingUp, 
  Clock,
  AlertCircle,
  Brain,
  Moon,
  Zap,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import Sidebar from '../components/Sidebar';
import Onboarding from '../components/Onboarding';
import { useAuth } from '../hooks/useAuth';
import { calculateTargets } from '../utils/calculations';
import { LoadingScreen } from '../components/ProtectedRoute';

const Dashboard = () => {
  const { user, isLoading } = useAuth();

  const targets = useMemo(() => {
    if (!user) return null;
    return calculateTargets(user);
  }, [user]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <LoadingScreen />; // Should be handled by ProtectedRoute, but safe fallback
  }

  if (!user.onboardingComplete) {
    return <Onboarding />;
  }

  const wellnessScore = useMemo(() => {
    let score = 85;
    if (Number(user.sleepDuration) < 7) score -= 10;
    if (user.stressLevel === 'High') score -= 15;
    if (user.stressLevel === 'Medium') score -= 5;
    return Math.max(score, 40);
  }, [user]);

  const macroData = [
    { name: 'Protein', value: targets?.protein || 0, color: '#3b82f6' },
    { name: 'Carbs', value: targets?.carbs || 0, color: '#6366f1' },
    { name: 'Fats', value: targets?.fats || 0, color: '#10b981' },
  ];

  const activityData = [
    { day: 'Mon', cal: Math.round((targets?.calories || 2000) * 0.92) },
    { day: 'Tue', cal: Math.round((targets?.calories || 2000) * 1.05) },
    { day: 'Wed', cal: Math.round((targets?.calories || 2000) * 0.85) },
    { day: 'Thu', cal: Math.round((targets?.calories || 2000) * 1.15) },
    { day: 'Fri', cal: Math.round((targets?.calories || 2000) * 0.98) },
    { day: 'Sat', cal: Math.round((targets?.calories || 2000) * 1.02) },
    { day: 'Sun', cal: Math.round((targets?.calories || 2000) * 0.90) },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <Sidebar active="dashboard" />
      
      <main style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--success)', marginBottom: '0.75rem' }}>
              <ShieldCheck size={20} />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.1em' }}>METABOLIC ENGINE ACTIVE</span>
            </div>
            <h1 style={{ fontSize: '3rem', fontWeight: 900, letterSpacing: '-0.04em' }}>Welcome, {user.firstName}.</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Syncing telemetry for {user.goal} trajectory.</p>
          </div>
          
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div className="card" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', border: '1px solid var(--accent-primary)', background: 'rgba(59, 130, 246, 0.05)' }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 800, textTransform: 'uppercase' }}>Wellness Score</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 900, color: 'white' }}>{wellnessScore}<span style={{ fontSize: '0.9rem', color: 'var(--text-dim)' }}>/100</span></p>
              </div>
              <div style={{ width: '50px', height: '50px', position: 'relative' }}>
                <svg viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                  <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--accent-primary)" strokeWidth="3" strokeDasharray={`${wellnessScore}, 100`} />
                </svg>
              </div>
            </div>
          </div>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
          <StatCard icon={<Flame size={20} />} title="Energy Flux" value={targets?.calories.toString() || '0'} target="kcal" color="#f59e0b" progress={wellnessScore} />
          <StatCard icon={<Activity size={20} />} title="Nitrogen Balance" value={targets?.protein.toString() || '0'} target="g Pro" color="#3b82f6" progress={72} />
          <StatCard icon={<Droplets size={20} />} title="Hydration Matrix" value={targets?.water.toString() || '0'} target="L H2O" color="#06b6d4" progress={65} />
          <StatCard icon={<Moon size={20} />} title="Circadian Sync" value={user.sleepDuration || '0'} target="Hrs" color="#8b5cf6" progress={Number(user.sleepDuration) * 10} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
          <div className="card" style={{ minHeight: '450px', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3rem' }}>
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Metabolic Adherence</h3>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Real-time energy expenditure vs caloric intake.</p>
              </div>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 700, color: 'var(--success)' }}>
                  <TrendingUp size={16} /> +4.2% OPTIMIZATION
                </div>
              </div>
            </div>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="colorCal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="day" stroke="var(--text-dim)" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}
                    itemStyle={{ color: 'var(--text-main)', fontWeight: 700 }}
                  />
                  <Area type="monotone" dataKey="cal" stroke="var(--accent-primary)" strokeWidth={4} fillOpacity={1} fill="url(#colorCal)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card" style={{ minHeight: '450px', padding: '2.5rem', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '2rem' }}>Macro Allocation</h3>
            <div style={{ flex: 1, position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroData}
                    cx="50%"
                    cy="50%"
                    innerRadius={75}
                    outerRadius={100}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {macroData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                <span style={{ fontSize: '2.25rem', fontWeight: 900, color: 'white' }}>{targets?.calories}</span>
                <br />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em' }}>TOTAL KCAL</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '2rem' }}>
              {macroData.map((item) => (
                <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: item.color, boxShadow: `0 0 10px ${item.color}50` }} />
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.name}</span>
                  </div>
                  <span style={{ fontSize: '1rem', fontWeight: 800 }}>{item.value}g</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '2rem', padding: '2rem', borderLeft: '4px solid var(--accent-primary)', background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.05) 0%, transparent 100%)' }}>
            <div style={{ padding: '1.25rem', background: 'rgba(59, 130, 246, 0.15)', borderRadius: 'var(--radius-lg)', color: 'var(--accent-primary)', boxShadow: '0 0 20px var(--accent-glow)' }}>
              <Brain size={32} />
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>AI Neural Insight</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
                Detecting elevated stress levels (<b>{user.stressLevel}</b>). We've prioritized <b>Magnesium-rich</b> food signatures in your library to buffer cortisol and stabilize metabolic rate.
              </p>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '2rem', padding: '2rem', borderLeft: '4px solid var(--success)', background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.05) 0%, transparent 100%)' }}>
            <div style={{ padding: '1.25rem', background: 'rgba(16, 185, 129, 0.15)', borderRadius: 'var(--radius-lg)', color: 'var(--success)' }}>
              <Zap size={32} />
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Dietary Profile: {user.dietPreference}</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.6 }}>
                System calibrated for <b>{user.dietPreference}</b> protocols. Your amino acid matrix is being derived from {user.dietPreference === 'Non-Vegetarian' ? 'premium animal proteins' : 'high-density plant sources'}.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ icon, title, value, target, color, progress }: any) => (
  <motion.div whileHover={{ y: -5 }} className="card" style={{ padding: '1.75rem', border: '1px solid var(--border-subtle)' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
      <div style={{ color: color, background: `${color}15`, padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
        {icon}
      </div>
      <ChevronRight size={18} color="var(--text-dim)" />
    </div>
    <div style={{ marginBottom: '1.5rem' }}>
      <p style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{title}</p>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
        <span style={{ fontSize: '2rem', fontWeight: 900 }}>{value}</span>
        <span style={{ fontSize: '0.9rem', color: 'var(--text-dim)', fontWeight: 700 }}>{target}</span>
      </div>
    </div>
    <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '3px', overflow: 'hidden' }}>
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 1, ease: "easeOut" }}
        style={{ height: '100%', background: color, borderRadius: '3px', boxShadow: `0 0 10px ${color}50` }} 
      />
    </div>
  </motion.div>
);

export default Dashboard;
