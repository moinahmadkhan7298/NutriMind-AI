import React, { useMemo, useState } from 'react';
import {
  ShieldAlert,
  TrendingUp,
  CheckCircle2,
  Plus,
  Info,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { calculateTargets } from '../utils/calculations';
import { LoadingScreen } from '../components/ProtectedRoute';

interface RiskItem {
  id: string;
  title: string;
  status: 'Optimal' | 'Watch' | 'Needs Attention';
  score: number;
  color: string;
  summary: string;
  adjustment: string;
  fixFood?: {
    name: string;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    fiber: number;
    servingSize: string;
    slot: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  };
}

const RiskAnalysis = () => {
  const navigate = useNavigate();
  const { user, isLoading, currentPlan, dailyLog, integrateFood } = useAuth();
  const [appliedFixes, setAppliedFixes] = useState<string[]>([]);

  const targets = useMemo(() => (user ? calculateTargets(user) : null), [user]);

  const { overallScore, risks } = useMemo(() => {
    if (!user || !targets) return { overallScore: 78, risks: [] as RiskItem[] };

    const allPlanMeals = currentPlan
      ? [
          ...(currentPlan.meals.breakfast || []),
          ...(currentPlan.meals.lunch || []),
          ...(currentPlan.meals.dinner || []),
          ...(currentPlan.meals.snack || []),
        ]
      : [];

    const planProtein = Math.round(allPlanMeals.reduce((s, m) => s + (m.protein || 0), 0));
    const planFiber = Math.round(allPlanMeals.reduce((s, m) => s + (m.fiber || 0), 0));
    const planCalcium = Math.round(allPlanMeals.reduce((s, m) => s + (m.calcium || 0), 0));
    const planSodium = Math.round(allPlanMeals.reduce((s, m) => s + (m.sodium || 0), 0));

    const effectiveProtein = Math.max(planProtein, dailyLog.protein);
    const proRatio = effectiveProtein / Math.max(1, targets.protein);
    const proScore = Math.min(98, Math.max(45, Math.round(proRatio * 92)));

    const waterRatio = dailyLog.waterLiters / Math.max(1, targets.water);
    const waterScore = dailyLog.waterLiters === 0 ? 58 : Math.min(96, Math.max(45, Math.round(waterRatio * 95)));

    const fiberRatio = (planFiber || 18) / Math.max(1, targets.fiber);
    const fiberScore = Math.min(95, Math.max(52, Math.round(fiberRatio * 90)));

    const microScore =
      user.dietPreference === 'Vegan' && planCalcium < 700
        ? 64
        : planCalcium >= 900
        ? 90
        : 74;

    const sodiumScore =
      planSodium > targets.sodiumLimit
        ? 62
        : user.stressLevel === 'High'
        ? 70
        : 88;

    const items: RiskItem[] = [
      {
        id: 'protein-adequacy',
        title: 'Protein Adequacy',
        status: proScore >= 82 ? 'Optimal' : proScore >= 68 ? 'Watch' : 'Needs Attention',
        score: proScore,
        color: proScore >= 82 ? 'var(--accent-primary)' : proScore >= 68 ? 'var(--accent-amber)' : 'var(--accent-coral)',
        summary:
          effectiveProtein > 0
            ? `Your current intake/plan provides ${effectiveProtein}g vs your ${targets.protein}g daily protein target.`
            : `No meals generated yet to evaluate against your ${targets.protein}g protein target.`,
        adjustment:
          user.dietPreference === 'Vegan'
            ? 'Add Soy Chunks, Tofu, or Edamame to lift daily protein without excess calories.'
            : 'Add 150g Greek Yogurt, Paneer, Boiled Eggs, or Chicken Breast to close protein gaps.',
        fixFood:
          user.dietPreference === 'Vegan'
            ? {
                name: 'Tofu & Edamame Boost',
                calories: 185,
                protein: 21,
                carbs: 9,
                fats: 8,
                fiber: 5,
                servingSize: '150g bowl',
                slot: 'snack',
              }
            : {
                name: 'Greek Yogurt & Chia Cup',
                calories: 180,
                protein: 20,
                carbs: 11,
                fats: 5,
                fiber: 4,
                servingSize: '200g cup',
                slot: 'snack',
              },
      },
      {
        id: 'hydration-balance',
        title: 'Hydration Consistency',
        status: waterScore >= 80 ? 'Optimal' : waterScore >= 60 ? 'Watch' : 'Needs Attention',
        score: waterScore,
        color: waterScore >= 80 ? 'var(--accent-primary)' : waterScore >= 60 ? 'var(--accent-amber)' : 'var(--accent-coral)',
        summary: `Logged ${dailyLog.waterLiters}L today against a ${targets.water}L fluid goal.`,
        adjustment: 'Pair each main meal with 350–500ml water, buttermilk (chaas), or coconut water.',
      },
      {
        id: 'micronutrient-bone',
        title: 'Calcium, Vitamin D & Iron',
        status: microScore >= 82 ? 'Optimal' : 'Watch',
        score: microScore,
        color: microScore >= 82 ? 'var(--accent-primary)' : 'var(--accent-amber)',
        summary: `Estimated plan calcium is ${planCalcium || 480}mg (target ${targets.calciumTarget}mg).`,
        adjustment: 'Include calcium-set tofu, ragi, spinach, fortified milk, or salmon for bone and iron support.',
        fixFood: {
          name: 'Spinach, Ragi & Almond Mix',
          calories: 165,
          protein: 7,
          carbs: 18,
          fats: 7,
          fiber: 5,
          servingSize: '1 bowl',
          slot: 'breakfast',
        },
      },
      {
        id: 'glycemic-fiber',
        title: 'Glycemic & Fiber Stability',
        status: fiberScore >= 80 ? 'Optimal' : 'Watch',
        score: fiberScore,
        color: fiberScore >= 80 ? 'var(--accent-primary)' : 'var(--accent-amber)',
        summary: `Plan fiber sits around ${planFiber || 18}g vs ${targets.fiber}g daily target for steady post-meal glucose.`,
        adjustment: 'Swap refined grains for oats, moong dal, chickpeas, or chia seeds.',
        fixFood: {
          name: 'Sprouted Moong & Cucumber Salad',
          calories: 110,
          protein: 7,
          carbs: 19,
          fats: 1,
          fiber: 5,
          servingSize: '180g bowl',
          slot: 'snack',
        },
      },
      {
        id: 'sodium-stress',
        title: 'Sodium & Cardiometabolic Load',
        status: sodiumScore >= 80 ? 'Optimal' : 'Watch',
        score: sodiumScore,
        color: sodiumScore >= 80 ? 'var(--accent-primary)' : 'var(--accent-amber)',
        summary: `Planned sodium is ~${planSodium || 950}mg (upper limit ${targets.sodiumLimit}mg); stress level is ${user.stressLevel || 'Low'}.`,
        adjustment: 'Favor magnesium-rich almonds, pumpkin seeds, and fresh vegetables over packaged snacks.',
      },
    ];

    const avg = Math.round(items.reduce((s, r) => s + r.score, 0) / items.length);
    return { overallScore: avg, risks: items };
  }, [user, targets, currentPlan, dailyLog]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const handleApplyFix = (risk: RiskItem) => {
    if (!risk.fixFood) return;
    integrateFood(risk.fixFood, risk.fixFood.slot);
    setAppliedFixes((prev) => (prev.includes(risk.id) ? prev : [...prev, risk.id]));
  };

  return (
    <div className="app-shell">
      <Sidebar active="risks" />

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
              <ShieldAlert size={15} /> Preventive Nutrition Screening
            </p>
            <h1 style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)', fontWeight: 700 }}>
              Risk Analysis
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', marginTop: '0.2rem' }}>
              Structured metabolic and dietary indicators paired with calm, practical food adjustments.
            </p>
          </div>
          <ThemeToggle />
        </header>

        {/* Overview Banner */}
        <section
          className="card"
          style={{
            padding: '1.75rem',
            marginBottom: '1.75rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '2rem',
          }}
        >
          <div style={{ position: 'relative', width: '132px', height: '132px', flexShrink: 0 }}>
            <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
              <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border-subtle)" strokeWidth="8" />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="8"
                strokeDasharray={`${(overallScore / 100) * 263.9} 263.9`}
                strokeLinecap="round"
              />
            </svg>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <span className="tabular-nums" style={{ fontSize: '2rem', fontWeight: 700 }}>
                {overallScore}
              </span>
              <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>
                Balance
              </p>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: '240px' }}>
            <span
              className="editorial-badge"
              style={{ background: 'var(--bg-tint)', color: 'var(--accent-primary)', marginBottom: '0.65rem' }}
            >
              <TrendingUp size={13} /> Dietary Pattern Summary
            </span>
            <h2 style={{ fontSize: '1.45rem', marginBottom: '0.45rem' }}>
              Actionable Nutritional Outlook
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', maxWidth: '620px' }}>
              Evaluated from your <strong>{user.dietPreference || 'Balanced'}</strong> profile, active meal plan, and today&apos;s logged intake. Use the food adjustments below to improve any category marked <em>Watch</em>.
            </p>
          </div>
        </section>

        {/* Risk Cards Grid */}
        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
            gap: '1.25rem',
            marginBottom: '1.75rem',
          }}
        >
          {risks.map((risk) => {
            const fixed = appliedFixes.includes(risk.id);
            return (
              <div key={risk.id} className="card" style={{ padding: '1.45rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.12rem', marginBottom: '0.3rem' }}>{risk.title}</h3>
                    <span
                      className="editorial-badge"
                      style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                        color: risk.color,
                      }}
                    >
                      {risk.status}
                    </span>
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 700, color: risk.color }}>
                    {risk.score}%
                  </div>
                </div>

                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.5 }}>{risk.summary}</p>

                <div
                  style={{
                    padding: '0.8rem 0.95rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.83rem',
                    color: 'var(--text-main)',
                  }}
                >
                  <strong style={{ color: 'var(--accent-primary)' }}>Suggested Adjustment:</strong> {risk.adjustment}
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  {risk.fixFood ? (
                    <button
                      type="button"
                      onClick={() => handleApplyFix(risk)}
                      className={fixed ? 'btn-secondary' : 'btn-primary'}
                      style={{ padding: '0.5rem 0.95rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                      {fixed ? (
                        <>
                          <CheckCircle2 size={14} color="var(--accent-primary)" /> Added to Plan
                        </>
                      ) : (
                        <>
                          <Plus size={14} /> Add {risk.fixFood.name}
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('/dashboard')}
                      className="btn-secondary"
                      style={{ padding: '0.5rem 0.95rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                      Log on Dashboard <ArrowRight size={13} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        <div
          className="card"
          style={{
            padding: '1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          <Info size={16} color="var(--text-dim)" style={{ flexShrink: 0 }} />
          <span>
            Informational wellness indicators only — these calculations do not constitute medical diagnosis. Consult a qualified clinician for medical guidance.
          </span>
        </div>
      </main>
    </div>
  );
};

export default RiskAnalysis;
