import React, { useState, useMemo, useEffect } from 'react';
import {
  HeartHandshake,
  Download,
  RefreshCw,
  Droplets,
  Bone,
  HeartPulse,
  Sparkles,
  CheckCircle2,
  Sun,
  ShoppingBag,
  Utensils,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { LoadingScreen } from '../components/ProtectedRoute';
import {
  calculateSeniorTargets,
  SeniorHealthFocus,
  SeniorMobilityLevel,
  SeniorProfileInput,
} from '../utils/calculations';
import { DietPlan, generateSeniorPlan } from '../utils/dietGenerator';
import { exportPlanToPDF } from '../utils/pdfGenerator';

const HEALTH_FOCUSES: { id: SeniorHealthFocus; subtitle: string }[] = [
  { id: 'Bone Health', subtitle: 'Calcium & Vitamin D' },
  { id: 'Heart-Friendly', subtitle: 'Low Sodium (≤1500mg)' },
  { id: 'Easy Digestion', subtitle: 'Soft & Gentle Textures' },
  { id: 'Blood Sugar Balance', subtitle: 'High-Fiber Steady Energy' },
  { id: 'Muscle Preservation', subtitle: '1.2–1.5g/kg Protein' },
];

const MOBILITY_LEVELS: SeniorMobilityLevel[] = [
  'Minimal / Chair-Bound',
  'Light Mobility',
  'Moderate Walks',
  'Active Senior',
];

const DIET_OPTIONS: Array<'Vegetarian' | 'Vegan' | 'Eggetarian' | 'Non-Vegetarian'> = [
  'Vegetarian',
  'Vegan',
  'Eggetarian',
  'Non-Vegetarian',
];

const SeniorCare: React.FC = () => {
  const { user, isLoading } = useAuth();

  const initialAge = useMemo(() => {
    if (user?.dob) {
      const birthYear = new Date(user.dob).getFullYear();
      const computed = new Date().getFullYear() - birthYear;
      if (!isNaN(computed) && computed >= 60) return computed;
    }
    return 68;
  }, [user?.dob]);

  const [age, setAge] = useState<number>(initialAge);
  const [weight, setWeight] = useState<number>(() => {
    const w = parseFloat(user?.weight || '');
    return !isNaN(w) && w >= 35 ? w : 66;
  });
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>(
    (user?.gender as 'Male' | 'Female' | 'Other') || 'Female'
  );
  const [mobility, setMobility] = useState<SeniorMobilityLevel>('Light Mobility');
  const [dietPreference, setDietPreference] = useState<
    'Vegetarian' | 'Vegan' | 'Eggetarian' | 'Non-Vegetarian'
  >((user?.dietPreference as any) || 'Vegetarian');
  const [allergies, setAllergies] = useState<string>(user?.allergies || '');
  const [focuses, setFocuses] = useState<SeniorHealthFocus[]>([
    'Bone Health',
    'Easy Digestion',
    'Muscle Preservation',
  ]);
  const [seniorPlan, setSeniorPlan] = useState<DietPlan | null>(null);

  const seniorInput: SeniorProfileInput = useMemo(
    () => ({
      age,
      weight,
      gender,
      mobility,
      dietPreference,
      allergies,
      focuses,
    }),
    [age, weight, gender, mobility, dietPreference, allergies, focuses]
  );

  const targets = useMemo(() => calculateSeniorTargets(seniorInput), [seniorInput]);

  useEffect(() => {
    setSeniorPlan(null);
  }, [seniorInput]);

  const activePlan = useMemo(() => {
    if (seniorPlan) return seniorPlan;
    return generateSeniorPlan(seniorInput);
  }, [seniorPlan, seniorInput]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const toggleFocus = (focus: SeniorHealthFocus) => {
    setFocuses((prev) =>
      prev.includes(focus) ? prev.filter((f) => f !== focus) : [...prev, focus]
    );
  };

  const handleGenerate = () => {
    setSeniorPlan(generateSeniorPlan(seniorInput));
  };

  const handleExportPDF = () => {
    const insight = `${activePlan.recommendationSummary}. Hydration target: ${targets.water}L/day. Calcium: ${targets.calciumTarget}mg, Vitamin D: ${targets.vitaminDTarget}mcg, Sodium limit: <= ${targets.sodiumLimit}mg.`;
    exportPlanToPDF(user, activePlan, insight);
  };

  const slotTotals = [
    {
      label: 'Breakfast',
      protein: Math.round((activePlan.meals.breakfast || []).reduce((s, m) => s + (m.protein || 0), 0)),
      calories: Math.round((activePlan.meals.breakfast || []).reduce((s, m) => s + (m.calories || 0), 0)),
    },
    {
      label: 'Lunch',
      protein: Math.round((activePlan.meals.lunch || []).reduce((s, m) => s + (m.protein || 0), 0)),
      calories: Math.round((activePlan.meals.lunch || []).reduce((s, m) => s + (m.calories || 0), 0)),
    },
    {
      label: 'Dinner',
      protein: Math.round((activePlan.meals.dinner || []).reduce((s, m) => s + (m.protein || 0), 0)),
      calories: Math.round((activePlan.meals.dinner || []).reduce((s, m) => s + (m.calories || 0), 0)),
    },
    {
      label: 'Snacks',
      protein: Math.round((activePlan.meals.snack || []).reduce((s, m) => s + (m.protein || 0), 0)),
      calories: Math.round((activePlan.meals.snack || []).reduce((s, m) => s + (m.calories || 0), 0)),
    },
  ];

  const plannedCalories = slotTotals.reduce((s, x) => s + x.calories, 0);
  const plannedProtein = slotTotals.reduce((s, x) => s + x.protein, 0);

  return (
    <div className="app-shell">
      <Sidebar active="seniors" />

      <main className="app-main">
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.75rem',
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
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <HeartHandshake size={15} /> NUTRI-MIND AI · Older Adults 60+ Care
            </p>
            <h1 style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)', fontWeight: 700 }}>
              Senior Nutrition
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', marginTop: '0.2rem' }}>
              Easy-to-chew, nutrient-dense meal planning with balanced per-meal protein, bone support, and hydration guidance.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem' }}>
            <button
              type="button"
              onClick={handleGenerate}
              className="btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <RefreshCw size={15} /> Generate Senior Plan
            </button>
            <button
              type="button"
              onClick={handleExportPDF}
              className="btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <Download size={15} /> Export PDF
            </button>
            <ThemeToggle />
          </div>
        </header>

        {/* Controls Card */}
        <section className="card" style={{ padding: '1.5rem 1.75rem', marginBottom: '1.5rem' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
              gap: '1rem',
              marginBottom: '1.35rem',
            }}
          >
            <div>
              <label style={labelStyle}>Age (60+)</label>
              <input
                type="number"
                min={60}
                max={105}
                value={age}
                onChange={(e) => setAge(Math.max(60, Number(e.target.value) || 60))}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Weight (kg)</label>
              <input
                type="number"
                min={35}
                max={160}
                value={weight}
                onChange={(e) => setWeight(Math.max(35, Number(e.target.value) || 60))}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value as any)} style={inputStyle}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Mobility Level</label>
              <select
                value={mobility}
                onChange={(e) => setMobility(e.target.value as SeniorMobilityLevel)}
                style={inputStyle}
              >
                {MOBILITY_LEVELS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Diet Preference</label>
              <select
                value={dietPreference}
                onChange={(e) => setDietPreference(e.target.value as any)}
                style={inputStyle}
              >
                {DIET_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Allergies / Avoid</label>
              <input
                type="text"
                placeholder="e.g. Dairy, Peanuts"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <p style={{ ...labelStyle, marginBottom: '0.6rem' }}>Senior Health Focuses</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              {HEALTH_FOCUSES.map((f) => {
                const active = focuses.includes(f.id);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleFocus(f.id)}
                    style={{
                      padding: '0.6rem 0.95rem',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid',
                      borderColor: active ? 'var(--cta-bg)' : 'var(--border-subtle)',
                      background: active ? 'var(--cta-bg)' : 'var(--bg-surface)',
                      color: active ? 'var(--cta-text)' : 'var(--text-main)',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    <CheckCircle2 size={15} />
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{f.id}</div>
                      <div style={{ fontSize: '0.68rem', opacity: 0.78 }}>{f.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Daily Targets Strip */}
        <section
          className="tabular-nums"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <TargetTile
            icon={<Sparkles size={17} color="var(--accent-amber)" />}
            label="Daily Energy"
            value={`${targets.calories} kcal`}
            sub={`Plan supplies ${plannedCalories} kcal`}
          />
          <TargetTile
            icon={<HeartPulse size={17} color="var(--accent-primary)" />}
            label="Senior Protein"
            value={`${targets.protein}g`}
            sub={`1.2–1.5 g/kg · Plan: ${plannedProtein}g`}
          />
          <TargetTile
            icon={<Bone size={17} color="var(--accent-secondary)" />}
            label="Calcium & Vit D"
            value={`${targets.calciumTarget} mg`}
            sub={`Plus ${targets.vitaminDTarget} mcg Vitamin D`}
          />
          <TargetTile
            icon={<Droplets size={17} color="var(--accent-primary)" />}
            label="Hydration & Sodium"
            value={`${targets.water} L / day`}
            sub={`Fiber: ${targets.fiber}g · Na ≤ ${targets.sodiumLimit}mg`}
          />
        </section>

        {/* Protein Distribution Across Meals */}
        <section className="card" style={{ padding: '1.35rem 1.6rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
            <div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Even Protein Distribution Across Meals</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Spreading 20–30g protein across breakfast, lunch, and dinner optimizes muscle preservation after 60.
              </p>
            </div>
            <span className="tabular-nums" style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
              Total: {plannedProtein}g / {targets.protein}g
            </span>
          </div>

          <div
            className="tabular-nums"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}
          >
            {slotTotals.map((s) => (
              <div
                key={s.label}
                style={{
                  padding: '0.75rem 0.9rem',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
                  {s.label}
                </div>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--accent-primary)', margin: '0.15rem 0' }}>
                  {s.protein}g protein
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{s.calories} kcal</div>
              </div>
            ))}
          </div>
        </section>

        {/* Meals + Care Reminders */}
        <div className="senior-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(
              [
                { key: 'breakfast', title: 'Breakfast (Gentle Start)' },
                { key: 'lunch', title: 'Lunch (Main Nourishment)' },
                { key: 'dinner', title: 'Dinner (Light & Easy to Digest)' },
                { key: 'snack', title: 'Nourishing Snacks' },
              ] as const
            ).map((slot) => {
              const items = activePlan.meals[slot.key] || [];
              return (
                <div key={slot.key} className="card" style={{ padding: '1.35rem 1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <h3 style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Utensils size={16} color="var(--accent-primary)" /> {slot.title}
                    </h3>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                      {items.length} {items.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {items.map((meal) => (
                      <div
                        key={meal.id}
                        style={{
                          padding: '0.9rem 1rem',
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                            <h4 style={{ fontSize: '0.96rem', fontWeight: 700 }}>{meal.name}</h4>
                            {meal.tags?.includes('easy-digest') && (
                              <span
                                className="editorial-badge"
                                style={{ background: 'var(--bg-tint)', color: 'var(--accent-primary)', fontSize: '0.62rem' }}
                              >
                                Easy-to-Chew & Digest
                              </span>
                            )}
                          </div>
                          <span className="tabular-nums" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-amber)' }}>
                            {meal.calories} kcal
                          </span>
                        </div>
                        <p className="tabular-nums" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                          {meal.protein}g Protein · {meal.carbs}g Carbs · {meal.fats}g Fats · {meal.servingSize}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.02rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sun size={17} color="var(--accent-amber)" /> Hydration & Bone-Health Notes
              </h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {(activePlan.seniorReminders || []).map((tip, idx) => (
                  <li key={idx} style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.5, display: 'flex', gap: '0.5rem' }}>
                    <CheckCircle2 size={15} color="var(--accent-primary)" style={{ flexShrink: 0, marginTop: '0.18rem' }} />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.02rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingBag size={17} color="var(--accent-primary)" /> Senior Grocery Checklist
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {activePlan.groceryList.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span style={{ width: '14px', height: '14px', borderRadius: '4px', border: '1px solid var(--border-subtle)', flexShrink: 0 }} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <style>{`
        .senior-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.45fr) minmax(360px, 1fr);
          gap: 1.75rem;
          align-items: start;
        }
        @media (max-width: 1020px) {
          .senior-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

const TargetTile = ({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
}) => (
  <div className="card" style={{ padding: '1.25rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.45rem' }}>
      {icon}
      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
        {label}
      </span>
    </div>
    <div style={{ fontSize: '1.45rem', fontWeight: 700, marginBottom: '0.15rem' }}>{value}</div>
    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{sub}</div>
  </div>
);

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.72rem',
  fontWeight: 700,
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
  marginBottom: '0.38rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.68rem 0.85rem',
  background: 'var(--bg-surface)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-md)',
  fontSize: '0.88rem',
  outline: 'none',
};

export default SeniorCare;
