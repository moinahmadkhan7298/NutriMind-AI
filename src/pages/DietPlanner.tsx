import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2,
  Download,
  ChevronRight,
  ChevronDown,
  CheckCircle,
  ShoppingBag,
  Activity,
  Info,
  Sparkles,
  Target,
  ArrowLeftRight,
  Calendar,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth, UserProfile } from '../hooks/useAuth';
import { calculateTargets } from '../utils/calculations';
import { LoadingScreen } from '../components/ProtectedRoute';
import { exportPlanToPDF } from '../utils/pdfGenerator';
import { mealDatabase, MealEntry } from '../data/meal-database';
import { getQuickBuyLinks } from '../utils/quickBuyLinks';

const goals = [
  'Muscle gain',
  'Muscle loss',
  'Weight gain',
  'Weight loss',
  'Maintenance',
  'General wellness',
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const isMealCompatible = (mealDiet: string, userDiet?: string): boolean => {
  if (!userDiet || userDiet === 'Non-Vegetarian') return true;
  if (userDiet === 'Vegan') return mealDiet === 'Vegan';
  if (userDiet === 'Vegetarian') return mealDiet === 'Vegan' || mealDiet === 'Vegetarian';
  if (userDiet === 'Eggetarian') {
    return mealDiet === 'Vegan' || mealDiet === 'Vegetarian' || mealDiet === 'Eggetarian';
  }
  return true;
};

const DietPlanner = () => {
  const {
    user,
    isLoading,
    currentPlan,
    generatePlan,
    setPlanDirectly,
    updateProfile,
    removeFromPlan,
  } = useAuth();

  const [activeGoal, setActiveGoal] = useState<UserProfile['goal']>(user?.goal || 'Muscle gain');
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [bannerMessage, setBannerMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedSlots, setExpandedSlots] = useState<string[]>([
    'breakfast',
    'snack',
    'lunch',
    'dinner',
  ]);

  useEffect(() => {
    if (user?.goal) {
      setActiveGoal(user.goal);
    }
  }, [user?.goal]);

  // Ensure an active plan is always present on first visit
  useEffect(() => {
    if (!isLoading && user && !currentPlan) {
      generatePlan(user.goal || 'Muscle gain');
    }
  }, [isLoading, user, currentPlan, generatePlan]);

  const targets = useMemo(() => {
    if (!user) return null;
    return calculateTargets({ ...user, goal: activeGoal as any });
  }, [user, activeGoal]);

  const totals = useMemo(() => {
    if (!currentPlan) return { cal: 0, p: 0, c: 0, f: 0 };
    let cal = 0;
    let p = 0;
    let c = 0;
    let f = 0;

    Object.values(currentPlan.meals || {}).forEach((slotItems: any) => {
      if (Array.isArray(slotItems)) {
        slotItems.forEach((item) => {
          if (item) {
            cal += item.calories || 0;
            p += item.protein || 0;
            c += item.carbs || 0;
            f += item.fats || 0;
          }
        });
      }
    });

    return {
      cal: Math.round(cal),
      p: Math.round(p),
      c: Math.round(c),
      f: Math.round(f),
    };
  }, [currentPlan]);

  // Deterministic 7-day rotation aligned with user diet preference
  const weeklyRotation = useMemo(() => {
    if (!user) return [];
    const compatible = mealDatabase.filter((m) => isMealCompatible(m.dietType, user.dietPreference));
    const bySlot = {
      breakfast: compatible.filter((m) => m.type === 'breakfast'),
      snack: compatible.filter((m) => m.type === 'snack'),
      lunch: compatible.filter((m) => m.type === 'lunch'),
      dinner: compatible.filter((m) => m.type === 'dinner'),
    };
    return WEEKDAYS.map((day, idx) => {
      const b = bySlot.breakfast[idx % Math.max(1, bySlot.breakfast.length)];
      const s = bySlot.snack[idx % Math.max(1, bySlot.snack.length)];
      const l = bySlot.lunch[idx % Math.max(1, bySlot.lunch.length)];
      const d = bySlot.dinner[idx % Math.max(1, bySlot.dinner.length)];
      const items = [b, s, l, d].filter(Boolean);
      return {
        day,
        breakfast: b,
        snack: s,
        lunch: l,
        dinner: d,
        calories: Math.round(items.reduce((acc, m) => acc + m.calories, 0)),
        protein: Math.round(items.reduce((acc, m) => acc + m.protein, 0)),
      };
    });
  }, [user]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const flashBanner = (msg: string) => {
    setBannerMessage(msg);
    setTimeout(() => setBannerMessage(''), 2600);
  };

  // Instant deterministic goal switching — updates profile + plan immediately on pill click
  const handleSelectGoal = (goal: UserProfile['goal']) => {
    setActiveGoal(goal);
    updateProfile({ goal });
    generatePlan(goal);
    flashBanner(`Switched to ${goal} plan`);
  };

  const handleCopyItem = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback copy
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      el.remove();
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const handleSwapMeal = (slot: 'breakfast' | 'snack' | 'lunch' | 'dinner', mealId: string) => {
    if (!currentPlan) return;
    const pool = mealDatabase.filter(
      (m) =>
        m.type === slot &&
        isMealCompatible(m.dietType, user.dietPreference) &&
        m.id !== mealId
    );
    if (pool.length === 0) return;

    const currentItems = currentPlan.meals[slot] || [];
    const currentItem = currentItems.find((m) => m.id === mealId);
    const preferred = pool.filter(
      (m) => !currentItems.some((existing) => existing.id === m.id)
    );
    const candidates = preferred.length > 0 ? preferred : pool;
    candidates.sort((a, b) => b.protein - a.protein);
    const currentIdx = candidates.findIndex((m) => m.id === mealId);
    const replacement: MealEntry = candidates[(currentIdx + 1) % candidates.length];

    const updatedSlot = currentItems.map((m) =>
      m.id === mealId ? { ...replacement } : m
    );
    const updatedMeals = { ...currentPlan.meals, [slot]: updatedSlot };
    const allMeals = [
      ...(updatedMeals.breakfast || []),
      ...(updatedMeals.snack || []),
      ...(updatedMeals.lunch || []),
      ...(updatedMeals.dinner || []),
    ];
    const groceryList = Array.from(new Set(allMeals.flatMap((m) => m.ingredients || [])));

    setPlanDirectly({ ...currentPlan, meals: updatedMeals, groceryList });
    flashBanner(`Swapped "${currentItem?.name || slot}" → "${replacement.name}"`);
  };

  const handleAutoBalance = () => {
    if (!currentPlan) {
      generatePlan(activeGoal);
      flashBanner(`Generated balanced plan for ${activeGoal}`);
      return;
    }

    const calGap = currentPlan.targetCalories - totals.cal;
    const proGap = currentPlan.targetProtein - totals.p;
    const snacksPool = mealDatabase.filter(
      (m) => m.type === 'snack' && isMealCompatible(m.dietType, user.dietPreference)
    );

    if (proGap > 12 || calGap > 150) {
      const sorted = [...snacksPool].sort((a, b) => {
        const scoreA = b.protein * 4 - Math.abs(b.calories - Math.max(150, calGap));
        const scoreB = a.protein * 4 - Math.abs(a.calories - Math.max(150, calGap));
        return scoreB - scoreA;
      });
      const pick = sorted[0];
      if (pick) {
        const updatedSnacks = [
          ...(currentPlan.meals.snack || []),
          { ...pick, id: `balanced-${Date.now()}` },
        ];
        const updatedMeals = { ...currentPlan.meals, snack: updatedSnacks };
        const allMeals = [
          ...(updatedMeals.breakfast || []),
          ...updatedSnacks,
          ...(updatedMeals.lunch || []),
          ...(updatedMeals.dinner || []),
        ];
        setPlanDirectly({
          ...currentPlan,
          meals: updatedMeals,
          groceryList: Array.from(new Set(allMeals.flatMap((m) => m.ingredients || []))),
        });
        flashBanner(`Auto-balanced: added "${pick.name}" (+${pick.protein}g protein, +${pick.calories} kcal)`);
        return;
      }
    }

    if (calGap < -200 && (currentPlan.meals.snack || []).length > 1) {
      const trimmed = currentPlan.meals.snack.slice(0, -1);
      const updatedMeals = { ...currentPlan.meals, snack: trimmed };
      setPlanDirectly({ ...currentPlan, meals: updatedMeals });
      flashBanner('Auto-balanced: trimmed extra snack to fit calorie target');
      return;
    }

    flashBanner('Your plan is already balanced close to daily targets.');
  };

  const handleExport = () => {
    if (currentPlan && user) {
      const summary = currentPlan.recommendationSummary ? `${currentPlan.recommendationSummary}. ` : '';
      const insight = `${summary}Planned intake: ${totals.cal} / ${currentPlan.targetCalories} kcal and ${totals.p} / ${currentPlan.targetProtein}g protein.`;
      exportPlanToPDF(user, currentPlan, insight);
    }
  };

  const toggleSlot = (slot: string) => {
    setExpandedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const targetCal = currentPlan?.targetCalories || targets?.calories || 2000;
  const targetPro = currentPlan?.targetProtein || targets?.protein || 140;
  const calDelta = totals.cal - targetCal;
  const proDelta = totals.p - targetPro;
  const calAccuracy = Math.max(0, Math.min(100, Math.round(100 - (Math.abs(calDelta) / Math.max(1, targetCal)) * 100)));
  const proAccuracy = Math.max(0, Math.min(100, Math.round(100 - (Math.abs(proDelta) / Math.max(1, targetPro)) * 100)));

  const recommendationHeadline =
    currentPlan?.recommendationSummary ||
    `${
      activeGoal === 'Weight loss' || activeGoal === 'Muscle loss'
        ? 'Calorie Deficit'
        : activeGoal === 'Weight gain' || activeGoal === 'Muscle gain'
        ? 'Calorie Surplus'
        : 'Balanced TDEE'
    } • High Protein • ${user.dietPreference || 'Balanced'}`;

  const rationaleTags =
    currentPlan?.rationaleTags && currentPlan.rationaleTags.length > 0
      ? currentPlan.rationaleTags
      : [activeGoal || 'General wellness', 'High Protein Priority', user.dietPreference || 'Balanced'];

  return (
    <div className="app-shell">
      <Sidebar active="planner" />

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
              }}
            >
              Instant Goal Architecture · {user.dietPreference || 'All Diets'}
            </p>
            <h1 style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)', fontWeight: 700 }}>
              Diet Planner
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', marginTop: '0.2rem' }}>
              Click any goal pill below to switch your entire meal plan and quick-buy grocery links instantly.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                display: 'inline-flex',
                padding: '0.25rem',
                background: 'var(--bg-card)',
                borderRadius: '999px',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('daily')}
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  background: viewMode === 'daily' ? 'var(--cta-bg)' : 'transparent',
                  color: viewMode === 'daily' ? 'var(--cta-text)' : 'var(--text-muted)',
                }}
              >
                Daily Plan
              </button>
              <button
                type="button"
                onClick={() => setViewMode('weekly')}
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  background: viewMode === 'weekly' ? 'var(--cta-bg)' : 'transparent',
                  color: viewMode === 'weekly' ? 'var(--cta-text)' : 'var(--text-muted)',
                }}
              >
                Weekly View
              </button>
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="btn-secondary"
              disabled={!currentPlan}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
            >
              <Download size={15} /> Export PDF
            </button>

            <ThemeToggle />
          </div>
        </header>

        {/* Instant Goal Selector Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginBottom: '1.5rem' }}>
          {goals.map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() => handleSelectGoal(goal as UserProfile['goal'])}
              style={{
                padding: '0.55rem 1.1rem',
                borderRadius: '999px',
                background: activeGoal === goal ? 'var(--cta-bg)' : 'var(--bg-card)',
                border: '1px solid',
                borderColor: activeGoal === goal ? 'var(--cta-bg)' : 'var(--border-subtle)',
                color: activeGoal === goal ? 'var(--cta-text)' : 'var(--text-muted)',
                fontWeight: 600,
                fontSize: '0.84rem',
              }}
            >
              {goal}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {bannerMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              style={{
                padding: '0.8rem 1.2rem',
                background: 'var(--accent-primary)',
                color: '#ffffff',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                fontWeight: 600,
                fontSize: '0.88rem',
              }}
            >
              <CheckCircle size={17} /> {bannerMessage}
            </motion.div>
          )}
        </AnimatePresence>

        {viewMode === 'weekly' ? (
          <section
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '1.1rem',
            }}
          >
            {weeklyRotation.map((dayPlan) => (
              <div key={dayPlan.day} className="card" style={{ padding: '1.3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
                  <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Calendar size={15} color="var(--accent-primary)" /> {dayPlan.day}
                  </h3>
                  <span className="tabular-nums" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                    {dayPlan.calories} kcal · {dayPlan.protein}g P
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.82rem' }}>
                  <div><strong style={{ color: 'var(--text-dim)' }}>Breakfast:</strong> {dayPlan.breakfast?.name}</div>
                  <div><strong style={{ color: 'var(--text-dim)' }}>Mid-Day:</strong> {dayPlan.snack?.name}</div>
                  <div><strong style={{ color: 'var(--text-dim)' }}>Lunch:</strong> {dayPlan.lunch?.name}</div>
                  <div><strong style={{ color: 'var(--text-dim)' }}>Dinner:</strong> {dayPlan.dinner?.name}</div>
                </div>
              </div>
            ))}
          </section>
        ) : (
          <div className="planner-layout">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h2 style={{ fontSize: '1.3rem' }}>Daily Meal Schedule</h2>
                <button
                  type="button"
                  onClick={handleAutoBalance}
                  className="btn-secondary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Sparkles size={15} /> Auto-Balance Macros
                </button>
              </div>

              {currentPlan && (
                <>
                  {/* Recommendation Rationale Card */}
                  <div className="card" style={{ padding: '1.4rem 1.6rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.85rem' }}>
                      <div>
                        <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-primary)' }}>
                          Recommendation Summary
                        </p>
                        <h3 style={{ fontSize: '1.2rem', marginTop: '0.2rem' }}>{recommendationHeadline}</h3>
                      </div>

                      <div style={{ display: 'flex', gap: '0.65rem' }}>
                        <MatchBadge label="Calorie Match" pct={calAccuracy} delta={calDelta} unit="kcal" />
                        <MatchBadge label="Protein Match" pct={proAccuracy} delta={proDelta} unit="g" />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {rationaleTags.map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            padding: '0.25rem 0.65rem',
                            borderRadius: '999px',
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Live Macro Totals vs Target */}
                  <div className="card tabular-nums" style={{ padding: '1.4rem 1.6rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '1rem' }}>
                    <StatBox label="Calories" value={totals.cal} target={currentPlan.targetCalories} unit="kcal" color="var(--accent-amber)" />
                    <StatBox label="Protein" value={totals.p} target={currentPlan.targetProtein} unit="g" color="var(--accent-primary)" />
                    <StatBox label="Carbs" value={totals.c} target={currentPlan.targetCarbs} unit="g" color="var(--accent-secondary)" />
                    <StatBox label="Fats" value={totals.f} target={currentPlan.targetFats} unit="g" color="var(--accent-coral)" />
                  </div>

                  {/* Meal Slots with Quick-Buy Links */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {(
                      [
                        { key: 'breakfast', label: 'Breakfast' },
                        { key: 'snack', label: 'Mid-Day / Snacks' },
                        { key: 'lunch', label: 'Lunch' },
                        { key: 'dinner', label: 'Dinner' },
                      ] as const
                    ).map((slot) => (
                      <InventorySlot
                        key={slot.key}
                        slotKey={slot.key}
                        label={slot.label}
                        items={currentPlan.meals?.[slot.key] || []}
                        isExpanded={expandedSlots.includes(slot.key)}
                        onToggle={() => toggleSlot(slot.key)}
                        onSwap={(id: string) => handleSwapMeal(slot.key, id)}
                        onRemove={(id: string) => removeFromPlan(slot.key, id)}
                        copiedKey={copiedKey}
                        onCopy={handleCopyItem}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Sidebar Grocery Checklist with Quick-Buy Links */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="card" style={{ padding: '1.4rem' }}>
                <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShoppingBag size={17} color="var(--accent-primary)" /> Grocery Checklist & Quick-Buy
                </h3>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                  Order ingredients directly or copy to paste into mobile delivery apps.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {(currentPlan?.groceryList || []).map((item, i) => {
                    const links = getQuickBuyLinks(item);
                    const key = `grocery-${i}-${item}`;
                    const isCopied = copiedKey === key;
                    return (
                      <div
                        key={key}
                        style={{
                          padding: '0.65rem 0.75rem',
                          borderRadius: 'var(--radius-md)',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.45rem' }}>
                          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main)' }}>
                            {item}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyItem(item, key)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              padding: '0.2rem 0.5rem',
                              borderRadius: '999px',
                              background: isCopied ? 'var(--accent-primary)' : 'var(--bg-card)',
                              color: isCopied ? '#ffffff' : 'var(--text-muted)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            {isCopied ? <Check size={11} /> : <Copy size={11} />}
                            {isCopied ? 'Copied' : 'Copy'}
                          </button>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                          {links.map((link) => (
                            <a
                              key={link.platform}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.22rem',
                                fontSize: '0.68rem',
                                fontWeight: 600,
                                padding: '0.2rem 0.5rem',
                                borderRadius: '6px',
                                background: 'var(--bg-card)',
                                border: '1px solid var(--border-subtle)',
                                color: 'var(--text-muted)',
                              }}
                            >
                              {link.shortLabel} <ExternalLink size={10} />
                            </a>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  {(!currentPlan || currentPlan.groceryList.length === 0) && (
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-dim)' }}>No grocery items mapped yet.</p>
                  )}
                </div>
              </div>

              <div className="card" style={{ padding: '1.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--accent-primary)', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                  <Info size={15} /> Target Alignment
                </div>
                <p className="tabular-nums" style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  Current meals deliver <strong>{totals.cal} kcal</strong> ({calDelta >= 0 ? `+${calDelta}` : calDelta} vs {targetCal} kcal) and{' '}
                  <strong>{totals.p}g protein</strong> ({proDelta >= 0 ? `+${proDelta}` : proDelta}g vs {targetPro}g).
                </p>
              </div>
            </aside>
          </div>
        )}
      </main>

      <style>{`
        .planner-layout {
          display: grid;
          grid-template-columns: 1fr 370px;
          gap: 1.75rem;
          align-items: start;
        }
        @media (max-width: 1100px) {
          .planner-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

const MatchBadge = ({ label, pct, delta, unit }: { label: string; pct: number; delta: number; unit: string }) => {
  const color = pct >= 85 ? 'var(--success)' : 'var(--warning)';
  return (
    <div
      className="tabular-nums"
      style={{
        padding: '0.55rem 0.85rem',
        borderRadius: 'var(--radius-md)',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.66rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>
        <Target size={11} color={color} /> {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', marginTop: '0.15rem' }}>
        <span style={{ fontSize: '1.05rem', fontWeight: 700, color }}>{pct}%</span>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          ({delta >= 0 ? `+${delta}` : delta} {unit})
        </span>
      </div>
    </div>
  );
};

const StatBox = ({ label, value, target, unit, color }: any) => (
  <div>
    <p style={{ fontSize: '0.68rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.3rem' }}>
      {label}
    </p>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '0.45rem' }}>
      <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>{value}</span>
      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
        / {target}
        {unit}
      </span>
    </div>
    <div style={{ width: '100%', height: '4px', background: 'var(--bg-tint-strong)', borderRadius: '999px', overflow: 'hidden' }}>
      <div
        style={{
          width: `${Math.min(100, Math.round((value / Math.max(1, target)) * 100))}%`,
          height: '100%',
          background: color,
        }}
      />
    </div>
  </div>
);

const InventorySlot = ({
  slotKey,
  label,
  items,
  isExpanded,
  onToggle,
  onSwap,
  onRemove,
  copiedKey,
  onCopy,
}: any) => (
  <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
    <div
      onClick={onToggle}
      style={{
        padding: '1.05rem 1.4rem',
        background: 'var(--bg-surface)',
        borderBottom: isExpanded ? '1px solid var(--border-subtle)' : 'none',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        cursor: 'pointer',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <h3 style={{ fontSize: '1.05rem' }}>{label}</h3>
        <span
          className="tabular-nums"
          style={{
            fontSize: '0.72rem',
            padding: '0.18rem 0.55rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '999px',
            color: 'var(--text-muted)',
          }}
        >
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </div>
      {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
    </div>

    {isExpanded && (
      <div style={{ padding: '1rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {!items || items.length === 0 ? (
          <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>
            No meals assigned to this slot.
          </p>
        ) : (
          items.map((item: any) => {
            const links = getQuickBuyLinks(item.name || '');
            const copyId = `meal-${slotKey}-${item.id}`;
            const isCopied = copiedKey === copyId;
            return (
              <div
                key={item.id}
                style={{
                  padding: '0.95rem 1rem',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', minWidth: 0 }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'var(--bg-tint)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent-primary)',
                        flexShrink: 0,
                      }}
                    >
                      <Activity size={16} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>{item.name}</h4>
                        {(item.tags?.includes('high-protein') || item.isHighProtein) && (
                          <span
                            className="editorial-badge"
                            style={{ background: 'var(--bg-tint)', color: 'var(--accent-primary)', fontSize: '0.62rem' }}
                          >
                            High Protein
                          </span>
                        )}
                      </div>
                      <p className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {Math.round(item.calories || 0)} kcal · {Math.round(item.protein || 0)}g P · {Math.round(item.carbs || 0)}g C · {Math.round(item.fats || 0)}g F
                        {item.servingSize ? ` · ${item.servingSize}` : ''}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => onSwap(item.id)}
                      className="btn-secondary"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                      title="Swap meal"
                    >
                      <ArrowLeftRight size={13} /> Swap
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name}`}
                      style={{ padding: '0.4rem', color: 'var(--text-dim)' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Quick-Buy Links & Copy Item */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.4rem',
                    paddingTop: '0.5rem',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-dim)', textTransform: 'uppercase', marginRight: '0.2rem' }}>
                    Quick Buy:
                  </span>
                  {links.map((link) => (
                    <a
                      key={link.platform}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        padding: '0.24rem 0.6rem',
                        borderRadius: '999px',
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-main)',
                      }}
                    >
                      {link.platform} <ExternalLink size={10} color="var(--text-dim)" />
                    </a>
                  ))}
                  <button
                    type="button"
                    onClick={() => onCopy(item.name, copyId)}
                    style={{
                      marginLeft: 'auto',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.28rem',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      padding: '0.24rem 0.6rem',
                      borderRadius: '999px',
                      background: isCopied ? 'var(--accent-primary)' : 'var(--bg-card)',
                      border: '1px solid var(--border-subtle)',
                      color: isCopied ? '#ffffff' : 'var(--text-muted)',
                    }}
                  >
                    {isCopied ? <Check size={11} /> : <Copy size={11} />}
                    {isCopied ? 'Copied' : 'Copy item'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    )}
  </div>
);

export default DietPlanner;
