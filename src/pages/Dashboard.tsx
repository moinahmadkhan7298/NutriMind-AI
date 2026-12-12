import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Flame,
  Droplets,
  TrendingUp,
  Moon,
  Plus,
  RotateCcw,
  Trash2,
  ArrowRight,
  HeartHandshake,
  Utensils,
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
  Cell,
} from 'recharts';
import Sidebar from '../components/Sidebar';
import Onboarding from '../components/Onboarding';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth, UserProfile } from '../hooks/useAuth';
import { calculateTargets, calculateSeniorTargets } from '../utils/calculations';
import { LoadingScreen } from '../components/ProtectedRoute';

type DashboardGoalMode = 'Muscle gain' | 'Weight loss' | 'Maintenance' | 'Senior Care';

const QUICK_LOGS = [
  { label: 'Whey Protein Scoop', calories: 120, protein: 25, carbs: 3, fats: 1 },
  { label: '2 Boiled Eggs', calories: 155, protein: 13, carbs: 1, fats: 11 },
  { label: 'Greek Yogurt (150g)', calories: 110, protein: 15, carbs: 6, fats: 3 },
  { label: 'Balanced Meal Bowl', calories: 450, protein: 32, carbs: 48, fats: 13 },
];

const Dashboard = () => {
  const navigate = useNavigate();
  const {
    user,
    isLoading,
    dailyLog,
    updateProfile,
    generatePlan,
    logQuickEntry,
    removeDailyLogEntry,
    resetDailyLog,
  } = useAuth();

  const [goalMode, setGoalMode] = useState<DashboardGoalMode>(() => {
    if (user?.goal === 'Muscle gain' || user?.goal === 'Weight gain') return 'Muscle gain';
    if (user?.goal === 'Weight loss' || user?.goal === 'Muscle loss') return 'Weight loss';
    return 'Maintenance';
  });

  const [customLabel, setCustomLabel] = useState('');
  const [customCal, setCustomCal] = useState('');
  const [customPro, setCustomPro] = useState('');

  const targets = useMemo(() => {
    if (!user) return null;
    if (goalMode === 'Senior Care') {
      const weight = parseFloat(user.weight || '66') || 66;
      const age = user.dob
        ? Math.max(60, new Date().getFullYear() - new Date(user.dob).getFullYear())
        : 68;
      return calculateSeniorTargets({
        age,
        weight,
        gender: (user.gender as any) || 'Female',
        mobility: 'Light Mobility',
        dietPreference: (user.dietPreference as any) || 'Vegetarian',
        allergies: user.allergies,
        focuses: ['Bone Health', 'Easy Digestion', 'Muscle Preservation'],
      });
    }
    return calculateTargets({ ...user, goal: goalMode as UserProfile['goal'] });
  }, [user, goalMode]);

  const wellnessScore = useMemo(() => {
    if (!user) return 80;
    let score = 84;
    if (Number(user.sleepDuration) < 7) score -= 8;
    if (user.stressLevel === 'High') score -= 12;
    if (user.stressLevel === 'Medium') score -= 4;
    if (targets && dailyLog.protein >= targets.protein * 0.7) score += 6;
    if (targets && dailyLog.waterLiters >= targets.water * 0.6) score += 4;
    return Math.min(100, Math.max(40, score));
  }, [user, targets, dailyLog]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;
  if (!user.onboardingComplete) return <Onboarding />;

  const targetCal = targets?.calories || 2000;
  const targetPro = targets?.protein || 140;
  const targetWater = targets?.water || 2.5;

  const remainingCal = Math.max(0, targetCal - dailyLog.calories);
  const remainingPro = Math.max(0, targetPro - dailyLog.protein);

  const calPct = Math.min(100, Math.round((dailyLog.calories / Math.max(1, targetCal)) * 100));
  const proPct = Math.min(100, Math.round((dailyLog.protein / Math.max(1, targetPro)) * 100));
  const waterPct = Math.min(100, Math.round((dailyLog.waterLiters / Math.max(0.5, targetWater)) * 100));

  const macroData = [
    { name: 'Protein', value: targets?.protein || 0, color: 'var(--accent-primary)' },
    { name: 'Carbs', value: targets?.carbs || 0, color: 'var(--accent-secondary)' },
    { name: 'Fats', value: targets?.fats || 0, color: 'var(--accent-amber)' },
  ];

  const activityData = [
    { day: 'Mon', cal: Math.round(targetCal * 0.94) },
    { day: 'Tue', cal: Math.round(targetCal * 1.02) },
    { day: 'Wed', cal: Math.round(targetCal * 0.91) },
    { day: 'Thu', cal: Math.round(targetCal * 1.04) },
    { day: 'Fri', cal: Math.round(targetCal * 0.98) },
    { day: 'Sat', cal: Math.round(targetCal * 1.01) },
    { day: 'Today', cal: dailyLog.calories || Math.round(targetCal * 0.96) },
  ];

  const handleGoalSwitch = (mode: DashboardGoalMode) => {
    setGoalMode(mode);
    if (mode !== 'Senior Care') {
      updateProfile({ goal: mode });
      generatePlan(mode);
    }
  };

  const handleCustomLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLabel.trim()) return;
    logQuickEntry({
      label: customLabel.trim(),
      calories: Math.max(0, Number(customCal) || 0),
      protein: Math.max(0, Number(customPro) || 0),
      carbs: 0,
      fats: 0,
    });
    setCustomLabel('');
    setCustomCal('');
    setCustomPro('');
  };

  return (
    <div className="app-shell">
      <Sidebar active="dashboard" />

      <main className="app-main">
        {/* Top Header */}
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1.25rem',
            marginBottom: '2rem',
          }}
        >
          <div>
            <p
              style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--accent-primary)',
                marginBottom: '0.35rem',
              }}
            >
              Daily Nutrition Telemetry · {user.dietPreference || 'Balanced'}
            </p>
            <h1 style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)', fontWeight: 700 }}>
              Welcome back, {user.firstName || 'Friend'}.
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', marginTop: '0.25rem' }}>
              Active mode: <strong>{goalMode}</strong> · Remaining today:{' '}
              <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                {remainingCal} kcal
              </span>{' '}
              and{' '}
              <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                {remainingPro}g protein
              </span>
              .
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div
              className="card"
              style={{
                padding: '0.75rem 1.1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.9rem',
              }}
            >
              <div>
                <p style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>
                  Wellness Score
                </p>
                <p className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
                  {wellnessScore}
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>/100</span>
                </p>
              </div>
              <div style={{ width: '42px', height: '42px' }}>
                <svg viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="var(--border-subtle)"
                    strokeWidth="3.2"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="3.2"
                    strokeDasharray={`${wellnessScore}, 100`}
                  />
                </svg>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Goal Mode Switcher */}
        <section
          className="card"
          style={{
            padding: '1.15rem 1.4rem',
            marginBottom: '1.75rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)' }}>
              Goal Mode Switcher
            </span>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Recalculates calorie, protein, and hydration targets instantly.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            {(['Muscle gain', 'Weight loss', 'Maintenance', 'Senior Care'] as DashboardGoalMode[]).map((mode) => {
              const active = goalMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleGoalSwitch(mode)}
                  style={{
                    padding: '0.52rem 1rem',
                    borderRadius: '999px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    background: active ? 'var(--cta-bg)' : 'var(--bg-surface)',
                    color: active ? 'var(--cta-text)' : 'var(--text-muted)',
                    border: '1px solid',
                    borderColor: active ? 'var(--cta-bg)' : 'var(--border-subtle)',
                  }}
                >
                  {mode === 'Muscle gain' ? 'Muscle Gain' : mode === 'Weight loss' ? 'Weight Loss' : mode}
                </button>
              );
            })}
            {goalMode === 'Senior Care' && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate('/senior-nutrition')}
                style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <HeartHandshake size={14} /> Open Senior Planner
              </button>
            )}
          </div>
        </section>

        {/* KPI Cards */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.75rem',
          }}
        >
          <StatCard
            icon={<Flame size={18} />}
            title="Daily Calories"
            value={`${dailyLog.calories}`}
            target={`/ ${targetCal} kcal`}
            sub={`${remainingCal} kcal remaining`}
            color="var(--accent-amber)"
            progress={calPct}
          />
          <StatCard
            icon={<Activity size={18} />}
            title="Protein Intake"
            value={`${dailyLog.protein}g`}
            target={`/ ${targetPro}g`}
            sub={`${remainingPro}g remaining`}
            color="var(--accent-primary)"
            progress={proPct}
          />
          <StatCard
            icon={<Droplets size={18} />}
            title="Hydration"
            value={`${dailyLog.waterLiters}L`}
            target={`/ ${targetWater}L`}
            sub={`Target ${targetWater}L daily`}
            color="var(--accent-secondary)"
            progress={waterPct}
          />
          <StatCard
            icon={<Moon size={18} />}
            title="Sleep & Recovery"
            value={`${user.sleepDuration || '7.5'}`}
            target="hrs"
            sub={`Stress: ${user.stressLevel || 'Low'}`}
            color="var(--accent-coral)"
            progress={Math.min(100, Number(user.sleepDuration || 7.5) * 12)}
          />
        </section>

        {/* Quick Daily Logging + Recent Entries */}
        <section
          className="card"
          style={{
            padding: '1.5rem 1.75rem',
            marginBottom: '1.75rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Utensils size={17} color="var(--accent-primary)" /> Quick Daily Logging
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Log protein, water, or a custom meal to update remaining targets in real time.
              </p>
            </div>
            {dailyLog.entries.length > 0 && (
              <button
                type="button"
                onClick={resetDailyLog}
                className="btn-secondary"
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <RotateCcw size={13} /> Reset Today
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.15rem' }}>
            {QUICK_LOGS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => logQuickEntry(item)}
                className="btn-secondary"
                style={{
                  padding: '0.52rem 0.95rem',
                  fontSize: '0.82rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <Plus size={14} color="var(--accent-primary)" />
                <span>{item.label}</span>
                <span className="tabular-nums" style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>
                  ({item.protein}g P · {item.calories} kcal)
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() =>
                logQuickEntry({
                  label: '500ml Water',
                  calories: 0,
                  protein: 0,
                  carbs: 0,
                  fats: 0,
                  waterLiters: 0.5,
                })
              }
              className="btn-secondary"
              style={{
                padding: '0.52rem 0.95rem',
                fontSize: '0.82rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Droplets size={14} color="var(--accent-secondary)" /> +500ml Water
            </button>
          </div>

          <form
            onSubmit={handleCustomLog}
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr auto',
              gap: '0.65rem',
              marginBottom: dailyLog.entries.length > 0 ? '1.1rem' : 0,
            }}
          >
            <input
              type="text"
              placeholder="Custom food or meal (e.g. Paneer Bhurji)"
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              style={logInputStyle}
            />
            <input
              type="number"
              min={0}
              placeholder="Calories (kcal)"
              value={customCal}
              onChange={(e) => setCustomCal(e.target.value)}
              style={logInputStyle}
            />
            <input
              type="number"
              min={0}
              placeholder="Protein (g)"
              value={customPro}
              onChange={(e) => setCustomPro(e.target.value)}
              style={logInputStyle}
            />
            <button type="submit" className="btn-primary" style={{ padding: '0 1.25rem' }}>
              Log
            </button>
          </form>

          {dailyLog.entries.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {dailyLog.entries.slice(0, 6).map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.4rem 0.75rem',
                    borderRadius: '999px',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.78rem',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{entry.label}</span>
                  <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {entry.waterLiters ? `${entry.waterLiters}L` : `${entry.calories} kcal · ${entry.protein}g P`}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${entry.label}`}
                    onClick={() => removeDailyLogEntry(entry.id)}
                    style={{ color: 'var(--text-dim)', display: 'inline-flex' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Charts */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '1.5rem',
          }}
        >
          <div className="card" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Calorie Consistency</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  7-day intake trajectory vs {targetCal} kcal target
                </p>
              </div>
              <span
                className="editorial-badge"
                style={{ background: 'var(--bg-tint)', color: 'var(--accent-primary)' }}
              >
                <TrendingUp size={13} /> On Track
              </span>
            </div>

            <div style={{ width: '100%', height: '260px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="nutriCalGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis dataKey="day" stroke="var(--text-dim)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '12px',
                      color: 'var(--text-main)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cal"
                    stroke="var(--accent-primary)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#nutriCalGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Macro Split</h3>
              <button
                type="button"
                onClick={() => navigate('/diet-planner')}
                style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                Open Planner <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ height: '210px', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroData}
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={86}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {macroData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                }}
              >
                <span className="tabular-nums" style={{ fontSize: '1.65rem', fontWeight: 700 }}>
                  {targetCal}
                </span>
                <br />
                <span style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>
                  KCAL / DAY
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginTop: '0.75rem' }}>
              {macroData.map((item) => (
                <div
                  key={item.name}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.55rem 0.85rem',
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ width: '9px', height: '9px', borderRadius: '2px', background: item.color }} />
                    <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>{item.name}</span>
                  </div>
                  <span className="tabular-nums" style={{ fontSize: '0.92rem', fontWeight: 700 }}>
                    {item.value}g
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

const StatCard = ({ icon, title, value, target, sub, color, progress }: any) => (
  <div className="card" style={{ padding: '1.4rem' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
      <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {title}
      </span>
      <span style={{ color }}>{icon}</span>
    </div>
    <div className="tabular-nums" style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', marginBottom: '0.25rem' }}>
      <span style={{ fontSize: '1.75rem', fontWeight: 700 }}>{value}</span>
      <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}>{target}</span>
    </div>
    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>{sub}</p>
    <div style={{ width: '100%', height: '5px', background: 'var(--bg-tint-strong)', borderRadius: '999px', overflow: 'hidden' }}>
      <div
        style={{
          width: `${Math.min(100, Math.max(0, progress))}%`,
          height: '100%',
          background: color,
          borderRadius: '999px',
          transition: 'width 0.4s ease',
        }}
      />
    </div>
  </div>
);

const logInputStyle: React.CSSProperties = {
  padding: '0.68rem 0.9rem',
  background: 'var(--bg-surface)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-md)',
  fontSize: '0.86rem',
  outline: 'none',
};

export default Dashboard;
