import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2,
  Download,
  ChevronRight,
  ChevronDown,
  CheckCircle,
  ShoppingBag,
  Sparkles,
  Target,
  ArrowLeftRight,
  Calendar,
  ExternalLink,
  Copy,
  Check,
  TrendingDown,
  X,
  AlertCircle,
  Plus,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth, UserProfile } from '../hooks/useAuth';
import { calculateTargets } from '../utils/calculations';
import { LoadingScreen } from '../components/ProtectedRoute';
import { exportPlanToPDF } from '../utils/pdfGenerator';
import { mealDatabase, MealEntry } from '../data/meal-database';
import { foodDatabase } from '../data/food-database';
import { getInrRateAdjustment } from '../utils/inrPricing';
import {
  getQuickBuyLinks,
  getPlatformPriceComparison,
  lookupMatchedFoodInr,
} from '../utils/quickBuyLinks';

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
  const location = useLocation();
  const {
    user,
    isLoading,
    currentPlan,
    generatePlan,
    setPlanDirectly,
    updateProfile,
    removeFromPlan,
  } = useAuth();

  const [activeGoal, setActiveGoal] = useState<UserProfile['goal']>(() => {
    const g = new URLSearchParams(window.location.search).get('goal');
    if (g && goals.includes(g)) return g as UserProfile['goal'];
    return user?.goal || 'Muscle gain';
  });
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [bannerMessage, setBannerMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedPriceItemId, setExpandedPriceItemId] = useState<string | null>(null);
  const [comparePricesOpen, setComparePricesOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#groceries' || new URLSearchParams(window.location.search).get('compare') === '1';
  });
  const [inrFactor, setInrFactor] = useState<number>(1);
  const [expandedSlots, setExpandedSlots] = useState<string[]>([
    'breakfast',
    'snack',
    'lunch',
    'dinner',
  ]);

  useEffect(() => {
    if (location.hash === '#groceries' || new URLSearchParams(location.search).get('compare') === '1') {
      setComparePricesOpen(true);
    }
  }, [location.hash, location.search]);

  useEffect(() => {
    let active = true;
    getInrRateAdjustment()
      .then((res) => {
        if (active && Number.isFinite(res.factor)) {
          setInrFactor(res.factor);
        }
      })
      .catch(() => {
        /* fallback factor = 1 */
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const paramGoal = new URLSearchParams(location.search).get('goal');
    if (paramGoal && goals.includes(paramGoal)) {
      setActiveGoal(paramGoal as UserProfile['goal']);
      return;
    }
    if (user?.goal) {
      setActiveGoal(user.goal);
    }
  }, [user?.goal, location.search]);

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

  const handleAutoFillSlot = (slot: 'breakfast' | 'snack' | 'lunch' | 'dinner') => {
    if (!currentPlan) {
      generatePlan(activeGoal);
      return;
    }

    const allergies = (user.allergies || '')
      .toLowerCase()
      .split(/[,;/]+/)
      .map((s) => s.trim())
      .filter((s) => s && !['none', 'nil', 'na', 'n/a', 'no'].includes(s));

    let candidates = mealDatabase.filter((m) => {
      if (m.type !== slot) return false;
      if (!isMealCompatible(m.dietType, user.dietPreference)) return false;
      const hay = [...m.allergens, ...m.ingredients, m.name].join(' ').toLowerCase();
      return !allergies.some((a) => hay.includes(a));
    });

    if (candidates.length === 0) {
      candidates = mealDatabase.filter(
        (m) => m.type === slot && isMealCompatible(m.dietType, user.dietPreference)
      );
    }
    if (candidates.length === 0) return;

    candidates.sort((a, b) => {
      const score = (m: MealEntry) => {
        let s = m.protein * 2.5;
        if (activeGoal === 'Muscle gain' || activeGoal === 'Weight gain') {
          s += m.calories * 0.05;
        } else if (activeGoal === 'Weight loss' || activeGoal === 'Muscle loss') {
          s += m.fiber * 3 - m.calories * 0.04;
        }
        return s;
      };
      return score(b) - score(a);
    });

    const chosen = candidates[0];
    const updatedSlot = [{ ...chosen, id: `autofill-${slot}-${Date.now()}` }];
    const updatedMeals = { ...currentPlan.meals, [slot]: updatedSlot };
    const allMeals = [
      ...(updatedMeals.breakfast || []),
      ...(updatedMeals.snack || []),
      ...(updatedMeals.lunch || []),
      ...(updatedMeals.dinner || []),
    ];

    setPlanDirectly({
      ...currentPlan,
      meals: updatedMeals,
      groceryList: Array.from(new Set(allMeals.flatMap((m) => m.ingredients || []))),
    });
    flashBanner(`Added "${chosen.name}" to ${slot}`);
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
              NUTRI-MIND AI · Instant Goal Architecture · {user.dietPreference || 'All Diets'}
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
              onClick={() => setComparePricesOpen(true)}
              className="btn-primary"
              disabled={!currentPlan}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.52rem 1rem', fontSize: '0.82rem' }}
            >
              <ShoppingBag size={15} /> Compare Prices
            </button>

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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h2 style={{ fontSize: '1.3rem' }}>Daily Meal Schedule</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setComparePricesOpen(true)}
                  className="btn-secondary"
                  disabled={!currentPlan}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <ShoppingBag size={15} /> Compare Prices ({currentPlan?.groceryList?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={handleAutoBalance}
                  className="btn-secondary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <Sparkles size={15} /> Auto-Balance Macros
                </button>
              </div>
            </div>

            {currentPlan && (
              <>
                {/* Recommendation Rationale Card */}
                <div className="card" style={{ padding: '1.3rem 1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.75rem' }}>
                    <div>
                      <p style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-primary)' }}>
                        Recommendation Summary
                      </p>
                      <h3 style={{ fontSize: '1.15rem', marginTop: '0.2rem' }}>{recommendationHeadline}</h3>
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

                {/* Compact Macro Totals vs Target */}
                <div className="card tabular-nums" style={{ padding: '1.25rem 1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                  <StatBox label="Calories" value={totals.cal} target={currentPlan.targetCalories} unit="kcal" color="var(--accent-amber)" />
                  <StatBox label="Protein" value={totals.p} target={currentPlan.targetProtein} unit="g" color="var(--accent-primary)" />
                  <StatBox label="Carbs" value={totals.c} target={currentPlan.targetCarbs} unit="g" color="var(--accent-secondary)" />
                  <StatBox label="Fats" value={totals.f} target={currentPlan.targetFats} unit="g" color="var(--accent-coral)" />
                </div>

                {/* Decluttered Meal Slots */}
                <div className="planner-meals-grid">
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
                      onAutoFill={() => handleAutoFillSlot(slot.key)}
                      expandedPriceItemId={expandedPriceItemId}
                      onToggleComparePrice={(itemKey: string) =>
                        setExpandedPriceItemId((prev) => (prev === itemKey ? null : itemKey))
                      }
                      copiedKey={copiedKey}
                      onCopy={handleCopyItem}
                      inrFactor={inrFactor}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* On-Demand Compare Prices Drawer / Modal */}
      {comparePricesOpen && (
        <div
          onClick={() => setComparePricesOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Compare Grocery Prices"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 450,
            background: 'var(--bg-modal-backdrop)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(540px, 100vw)',
              height: '100vh',
              overflowY: 'auto',
              background: 'var(--bg-card-solid)',
              borderLeft: '1px solid var(--border-subtle)',
              boxShadow: 'var(--shadow-lg)',
              padding: '1.6rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShoppingBag size={18} color="var(--accent-primary)" /> Compare Grocery Prices
                </h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  On-demand links &amp; estimated INR prices for your {activeGoal} checklist.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setComparePricesOpen(false)}
                aria-label="Close price comparison"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '999px',
                  background: 'var(--bg-tint)',
                  border: '1px solid var(--border-subtle)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Reference / Staleness Label */}
            <div
              style={{
                padding: '0.68rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-tint)',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.5rem',
                fontSize: '0.76rem',
                color: 'var(--text-muted)',
              }}
            >
              <AlertCircle size={15} color="var(--accent-amber)" style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>
                <strong>Reference estimate</strong> (cached regional baseline; not live store inventory). Final price, availability, and surge fees are determined by each delivery app at checkout.
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {(currentPlan?.groceryList || []).map((item, i) => {
                const links = getQuickBuyLinks(item);
                const key = `grocery-${i}-${item}`;
                const isCopied = copiedKey === key;
                return (
                  <div
                    key={key}
                    style={{
                      padding: '0.85rem 0.95rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-main)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {item}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyItem(item, key)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          padding: '0.24rem 0.58rem',
                          borderRadius: '999px',
                          background: isCopied ? 'var(--accent-primary)' : 'var(--bg-card-solid)',
                          color: isCopied ? '#ffffff' : 'var(--text-muted)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {isCopied ? <Check size={11} /> : <Copy size={11} />}
                        {isCopied ? 'Copied' : 'Copy'}
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.38rem' }}>
                      {links.map((link) => (
                        <a
                          key={link.platform}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.24rem',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '0.24rem 0.55rem',
                            borderRadius: '6px',
                            background: 'var(--bg-card-solid)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-main)',
                          }}
                        >
                          {link.platform} <ExternalLink size={10} color="var(--text-dim)" />
                        </a>
                      ))}
                    </div>

                    <PlatformPriceComparisonStrip
                      itemName={item}
                      inrFactor={inrFactor}
                      compact
                    />
                  </div>
                );
              })}
              {(!currentPlan || currentPlan.groceryList.length === 0) && (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-dim)' }}>No grocery items mapped yet.</p>
              )}
            </div>
          </aside>
        </div>
      )}

      <style>{`
        .planner-meals-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.15rem;
          align-items: start;
        }
        @media (max-width: 1120px) {
          .planner-meals-grid {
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

const PlatformPriceComparisonStrip: React.FC<{
  itemName: string;
  baseInr?: number;
  caloriesHint?: number;
  inrFactor: number;
  compact?: boolean;
}> = ({ itemName, baseInr, caloriesHint, inrFactor, compact = false }) => {
  const [showBreakdown, setShowBreakdown] = useState(!compact);

  const comparison = useMemo(() => {
    const matchedBase = baseInr ?? lookupMatchedFoodInr(itemName, foodDatabase);
    return getPlatformPriceComparison(itemName, matchedBase, inrFactor, caloriesHint);
  }, [itemName, baseInr, inrFactor, caloriesHint]);

  return (
    <div
      className="tabular-nums"
      style={{
        marginTop: compact ? '0.45rem' : '0.15rem',
        padding: compact ? '0.45rem 0.55rem' : '0.55rem 0.7rem',
        borderRadius: 'var(--radius-sm)',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.4rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.4rem',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: compact ? '0.68rem' : '0.73rem',
              fontWeight: 700,
              color: 'var(--accent-primary)',
              background: 'var(--bg-tint)',
              padding: '0.16rem 0.5rem',
              borderRadius: '999px',
            }}
          >
            <TrendingDown size={11} />
            Best Price: {comparison.bestQuote.platform} · ₹{comparison.bestQuote.totalPrice}
          </span>
          <span style={{ fontSize: compact ? '0.68rem' : '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            (Save ₹{comparison.savingsVsAvg} vs avg ₹{comparison.averageTotal})
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowBreakdown((v) => !v)}
          style={{
            fontSize: '0.68rem',
            fontWeight: 600,
            color: 'var(--text-dim)',
            textDecoration: 'underline',
            textUnderlineOffset: '2px',
          }}
        >
          {showBreakdown ? 'Hide 4-app breakdown' : 'Compare all 4'}
        </button>
      </div>

      {showBreakdown && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: compact ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '0.35rem',
          }}
        >
          {comparison.quotes.map((quote) => {
            const isBest = quote.platform === comparison.bestQuote.platform;
            return (
              <a
                key={quote.platform}
                href={quote.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Item ₹${quote.itemPrice} + Delivery ₹${quote.deliveryFee} + Pack ₹${quote.packFee}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.3rem',
                  padding: '0.28rem 0.48rem',
                  borderRadius: '6px',
                  fontSize: '0.7rem',
                  background: isBest ? 'var(--bg-tint)' : 'var(--bg-surface)',
                  border: isBest ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                  color: isBest ? 'var(--accent-primary)' : 'var(--text-muted)',
                  fontWeight: isBest ? 700 : 500,
                }}
              >
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {compact ? quote.shortLabel : quote.platform}
                </span>
                <span style={{ color: isBest ? 'var(--accent-primary)' : 'var(--text-main)', fontWeight: 700 }}>
                  ₹{quote.totalPrice}
                </span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};

const InventorySlot = ({
  slotKey,
  label,
  items,
  isExpanded,
  onToggle,
  onSwap,
  onRemove,
  onAutoFill,
  expandedPriceItemId,
  onToggleComparePrice,
  copiedKey,
  onCopy,
  inrFactor,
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
      <div style={{ padding: '1rem 1.4rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {!items || items.length === 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              padding: '0.85rem 1rem',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--border-subtle)',
              background: 'var(--bg-main)',
            }}
          >
            <p style={{ color: 'var(--text-dim)', fontSize: '0.84rem' }}>
              No meals assigned to {label}.
            </p>
            <button
              type="button"
              onClick={onAutoFill}
              className="btn-secondary"
              style={{
                padding: '0.38rem 0.85rem',
                fontSize: '0.76rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}
            >
              <Plus size={13} /> Add / Auto-fill
            </button>
          </div>
        ) : (
          items.map((item: any) => {
            const itemPriceKey = `${slotKey}-${item.id}`;
            const isPriceOpen = expandedPriceItemId === itemPriceKey;
            const links = isPriceOpen ? getQuickBuyLinks(item.name || '') : [];
            const copyId = `meal-${itemPriceKey}`;
            const isCopied = copiedKey === copyId;

            return (
              <div
                key={item.id}
                style={{
                  padding: '0.88rem 1rem',
                  background: 'var(--bg-main)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <h4
                        title={item.name}
                        style={{
                          fontSize: '0.95rem',
                          fontWeight: 700,
                          maxWidth: '100%',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => onToggleComparePrice(itemPriceKey)}
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          color: isPriceOpen ? 'var(--accent-primary)' : 'var(--text-muted)',
                          textDecoration: 'underline',
                          textUnderlineOffset: '2px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {isPriceOpen ? '(Hide prices)' : '(Compare prices)'}
                      </button>
                      {(item.tags?.includes('high-protein') || item.isHighProtein) && (
                        <span
                          className="editorial-badge"
                          style={{ background: 'var(--bg-tint)', color: 'var(--accent-primary)', fontSize: '0.6rem' }}
                        >
                          High Protein
                        </span>
                      )}
                    </div>
                    <p className="tabular-nums" style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {Math.round(item.calories || 0)} kcal · {Math.round(item.protein || 0)}g P · {Math.round(item.carbs || 0)}g C · {Math.round(item.fats || 0)}g F
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => onSwap(item.id)}
                      className="btn-secondary"
                      style={{ padding: '0.34rem 0.65rem', fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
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
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* On-Demand Per-Meal Details & Platform Price Comparison */}
                {isPriceOpen && (
                  <div
                    style={{
                      paddingTop: '0.6rem',
                      borderTop: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      <span>
                        {item.servingSize ? `Serving: ${item.servingSize}` : '1 serving'}
                        {Array.isArray(item.ingredients) && item.ingredients.length > 0
                          ? ` · ${item.ingredients.join(', ')}`
                          : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => onCopy(item.name, copyId)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          padding: '0.2rem 0.55rem',
                          borderRadius: '999px',
                          background: isCopied ? 'var(--accent-primary)' : 'var(--bg-card-solid)',
                          border: '1px solid var(--border-subtle)',
                          color: isCopied ? '#ffffff' : 'var(--text-muted)',
                        }}
                      >
                        {isCopied ? <Check size={11} /> : <Copy size={11} />}
                        {isCopied ? 'Copied' : 'Copy item'}
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.38rem' }}>
                      {links.map((link) => (
                        <a
                          key={link.platform}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.24rem',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            padding: '0.22rem 0.56rem',
                            borderRadius: '999px',
                            background: 'var(--bg-card-solid)',
                            border: '1px solid var(--border-subtle)',
                            color: 'var(--text-main)',
                          }}
                        >
                          {link.platform} <ExternalLink size={10} color="var(--text-dim)" />
                        </a>
                      ))}
                    </div>

                    <PlatformPriceComparisonStrip
                      itemName={item.name || ''}
                      baseInr={item.priceInrPer100g}
                      caloriesHint={item.calories}
                      inrFactor={inrFactor}
                      compact
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    )}
  </div>
);

export default DietPlanner;
