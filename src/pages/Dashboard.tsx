import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  HeartHandshake,
  Moon,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Sidebar from '../components/Sidebar';
import Onboarding from '../components/Onboarding';
import ImageUpload from '../components/ImageUpload';
import { NutriLogo } from '../components/NutriLogo';
import { DailyLogEntry, useAuth, UserProfile } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { calculateSeniorTargets, calculateTargets } from '../utils/calculations';
import { LoadingScreen } from '../components/ProtectedRoute';
import { foodDatabase, FoodItem } from '../data/food-database';
import { Meal } from '../utils/dietGenerator';
import { handleFoodPhotoError } from '../utils/foodPhotos';

type DashboardGoalMode = 'Muscle gain' | 'Weight loss' | 'Maintenance' | 'Senior Care';
type PlanSlotKey = 'breakfast' | 'snack' | 'lunch' | 'dinner';
type ChartMetric = 'calories' | 'protein';
type PortionUnit = 'grams' | 'katori' | 'roti' | 'glass' | 'plate';

interface UndoState {
  message: string;
  kind: 'logged' | 'removed';
  entry: DailyLogEntry;
}

const PORTION_OPTIONS: {
  id: PortionUnit;
  label: string;
  grams: number;
  hint: string;
}[] = [
  { id: 'grams', label: '100g / 100ml', grams: 100, hint: 'Base 100g' },
  { id: 'katori', label: '1 Katori (150g)', grams: 150, hint: 'Standard bowl' },
  { id: 'roti', label: '1 Roti / Piece (40g)', grams: 40, hint: 'Per piece' },
  { id: 'glass', label: '1 Glass (250ml)', grams: 250, hint: 'Beverage / dairy' },
  { id: 'plate', label: '1 Plate (300g)', grams: 300, hint: 'Full meal plate' },
];

const SLOT_META: { key: PlanSlotKey; label: string; timeWindow: string }[] = [
  { key: 'breakfast', label: 'Breakfast', timeWindow: '7:30 – 9:30 AM' },
  { key: 'snack', label: 'Snack', timeWindow: '11:00 AM / 4:30 PM' },
  { key: 'lunch', label: 'Lunch', timeWindow: '1:00 – 2:30 PM' },
  { key: 'dinner', label: 'Dinner', timeWindow: '7:30 – 9:00 PM' },
];

const QUICK_MEAL_PRESETS = [
  { label: 'Boiled Eggs (2)', calories: 155, protein: 13, carbs: 1, fats: 11, portionLabel: '2 eggs' },
  { label: 'Whey Protein Shake', calories: 120, protein: 25, carbs: 3, fats: 1, portionLabel: '1 scoop' },
  { label: 'Greek Yogurt Bowl', calories: 150, protein: 16, carbs: 10, fats: 3, portionLabel: '1 katori' },
  { label: 'Paneer Bhurji & 2 Roti', calories: 420, protein: 24, carbs: 42, fats: 16, portionLabel: '1 plate' },
];

const safeNum = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t, dir } = useLanguage();
  const {
    user,
    isLoading,
    currentPlan,
    dailyLog,
    updateProfile,
    generatePlan,
    logMealEntry,
    removeMealEntry,
    restoreDailyLogEntry,
    togglePlanSlotLogged,
    swapPlanMeal,
  } = useAuth();

  const [goalMode, setGoalMode] = useState<DashboardGoalMode>(() => {
    if (user?.goal === 'Muscle gain' || user?.goal === 'Weight gain') return 'Muscle gain';
    if (user?.goal === 'Weight loss' || user?.goal === 'Muscle loss') return 'Weight loss';
    return 'Maintenance';
  });

  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logModeTab, setLogModeTab] = useState<'search' | 'custom' | 'scan'>('search');
  const [foodSearch, setFoodSearch] = useState('');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(foodDatabase[0] || null);
  const [portionUnit, setPortionUnit] = useState<PortionUnit>('katori');
  const [portionQty, setPortionQty] = useState<number>(1);
  const [logTargetSlot, setLogTargetSlot] = useState<PlanSlotKey>('snack');

  const [customLabel, setCustomLabel] = useState('');
  const [customUnit, setCustomUnit] = useState<PortionUnit>('katori');
  const [customQty, setCustomQty] = useState<number>(1);
  const [customCal, setCustomCal] = useState('');
  const [customPro, setCustomPro] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFats, setCustomFats] = useState('');

  const [chartMetric, setChartMetric] = useState<ChartMetric>('calories');
  const [chartOpen, setChartOpen] = useState(true);
  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isLoading && user && user.onboardingComplete && !currentPlan) {
      generatePlan(user.goal || 'Muscle gain');
    }
  }, [isLoading, user, currentPlan, generatePlan]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  const triggerUndoToast = (next: UndoState) => {
    setUndoState(next);
    if (undoTimerRef.current !== null) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoState(null), 5000);
  };

  const targets = useMemo(() => {
    if (!user) {
      return {
        calories: 2000,
        protein: 140,
        carbs: 220,
        fats: 60,
        water: 2.5,
      };
    }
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

  const targetCal = Math.max(1000, safeNum(targets?.calories, 2000));
  const targetPro = Math.max(40, safeNum(targets?.protein, 140));
  const targetCarbs = Math.max(50, safeNum(targets?.carbs, 220));
  const targetFats = Math.max(25, safeNum(targets?.fats, 60));
  const targetWater = Math.max(1.5, safeNum(targets?.water, 2.5));

  const actualCal = safeNum(dailyLog?.calories, 0);
  const actualPro = safeNum(dailyLog?.protein, 0);
  const actualCarbs = safeNum(dailyLog?.carbs, 0);
  const actualFats = safeNum(dailyLog?.fats, 0);
  const actualWater = safeNum(dailyLog?.waterLiters, 0);

  const sleepHours = Math.min(12, Math.max(3, safeNum(user?.sleepDuration, 7.5) || 7.5));
  const targetSleep = 8;

  const remainingCal = Math.max(0, targetCal - actualCal);
  const surplusCal = Math.max(0, actualCal - targetCal);
  const remainingPro = Math.max(0, targetPro - actualPro);
  const glassesLogged = Math.round(actualWater / 0.25);
  const glassesTarget = Math.max(6, Math.round(targetWater / 0.25));

  const calPct = Math.min(100, Math.round((actualCal / targetCal) * 100));
  const proPct = Math.min(100, Math.round((actualPro / targetPro) * 100));
  const waterPct = Math.min(100, Math.round((actualWater / targetWater) * 100));
  const sleepPct = Math.min(100, Math.round((sleepHours / targetSleep) * 100));

  const mealEntries = useMemo(
    () => (dailyLog?.entries || []).filter((e) => !e.waterLiters || e.calories > 0),
    [dailyLog?.entries]
  );

  // Build actionable 1-line status message respecting dietPreference
  const statusGuidance = useMemo(() => {
    const pref = user?.dietPreference || 'Vegetarian';
    const proSuggestion =
      pref === 'Vegan'
        ? '100g Tofu or 1 cup Moong Dal'
        : pref === 'Vegetarian'
        ? '100g Paneer or Greek Yogurt'
        : pref === 'Eggetarian'
        ? '2 Boiled Eggs or 100g Paneer'
        : '2 Boiled Eggs or 100g Chicken Breast';

    if (remainingPro > 0 && remainingCal > 0) {
      return `${remainingPro}g protein & ${remainingCal} kcal left today — add ${proSuggestion} to stay on track.`;
    }
    if (remainingPro > 0) {
      return `${remainingPro}g protein left today — add a lean option like ${proSuggestion}.`;
    }
    if (remainingCal > 150) {
      return `Protein target met (${actualPro}g)! ${remainingCal} kcal left for clean complex carbs or healthy fats.`;
    }
    if (surplusCal > 200) {
      return `Targets filled for today (+${surplusCal} kcal above target) — focus on hydration (${glassesLogged}/${glassesTarget} glasses).`;
    }
    return `On target today: ${actualPro}g protein and ${actualCal} kcal logged.`;
  }, [remainingPro, remainingCal, surplusCal, actualPro, actualCal, glassesLogged, glassesTarget, user?.dietPreference]);

  const isMealLogged = (slot: PlanSlotKey, meal: Meal): boolean =>
    mealEntries.some(
      (e) =>
        (e.planMealId && e.planMealId === meal.id && e.slot === slot) ||
        (e.slot === slot && e.label === meal.name)
    );

  // Missing Groceries: ingredients from plan meals NOT yet marked eaten
  const missingGroceries = useMemo(() => {
    if (!currentPlan?.meals) return [];
    const seen = new Set<string>();
    const missing: string[] = [];

    SLOT_META.forEach(({ key }) => {
      const slotMeals = currentPlan.meals?.[key] || [];
      slotMeals.forEach((meal) => {
        if (!isMealLogged(key, meal)) {
          (meal.ingredients || []).forEach((ing) => {
            const clean = ing.trim();
            if (clean && !seen.has(clean.toLowerCase())) {
              seen.add(clean.toLowerCase());
              missing.push(clean);
            }
          });
        }
      });
    });

    if (missing.length === 0 && Array.isArray(currentPlan.groceryList)) {
      return currentPlan.groceryList.slice(0, 8);
    }
    return missing;
  }, [currentPlan, mealEntries]);

  // Interactive 7-day chart data: Actual vs Target + mealCount + variance
  const chartData = useMemo(() => {
    const historyRatios = [
      { day: 'Mon', calRatio: 0.92, proRatio: 0.89, meals: 4 },
      { day: 'Tue', calRatio: 1.03, proRatio: 0.97, meals: 4 },
      { day: 'Wed', calRatio: 0.88, proRatio: 0.91, meals: 3 },
      { day: 'Thu', calRatio: 1.05, proRatio: 1.02, meals: 4 },
      { day: 'Fri', calRatio: 0.96, proRatio: 0.95, meals: 4 },
      { day: 'Sat', calRatio: 1.01, proRatio: 0.93, meals: 3 },
    ];

    const rows = historyRatios.map((item) => {
      const actual =
        chartMetric === 'calories'
          ? Math.round(targetCal * item.calRatio)
          : Math.round(targetPro * item.proRatio);
      const target = chartMetric === 'calories' ? targetCal : targetPro;
      return {
        day: item.day,
        actual,
        target,
        variance: actual - target,
        mealsCount: item.meals,
      };
    });

    const todayActual = chartMetric === 'calories' ? actualCal : actualPro;
    const todayTarget = chartMetric === 'calories' ? targetCal : targetPro;
    rows.push({
      day: 'Today',
      actual: todayActual,
      target: todayTarget,
      variance: todayActual - todayTarget,
      mealsCount: mealEntries.length,
    });

    return rows;
  }, [chartMetric, targetCal, targetPro, actualCal, actualPro, mealEntries.length]);

  const filteredFoodSearch = useMemo(() => {
    const q = foodSearch.trim().toLowerCase();
    const pool = !q
      ? foodDatabase.slice(0, 18)
      : foodDatabase.filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            f.category.toLowerCase().includes(q) ||
            f.tags.some((t) => t.toLowerCase().includes(q))
        );
    return pool.slice(0, 24);
  }, [foodSearch]);

  const portionPreview = useMemo(() => {
    if (!selectedFood) return { calories: 0, protein: 0, carbs: 0, fats: 0, grams: 100 };
    const unit = PORTION_OPTIONS.find((p) => p.id === portionUnit) || PORTION_OPTIONS[0];
    const totalGrams = Math.max(10, Math.round(unit.grams * Math.max(0.25, portionQty)));
    const mult = totalGrams / 100;
    return {
      grams: totalGrams,
      calories: Math.round(selectedFood.calories * mult),
      protein: Math.round(selectedFood.protein * mult),
      carbs: Math.round(selectedFood.carbs * mult),
      fats: Math.round(selectedFood.fats * mult),
    };
  }, [selectedFood, portionUnit, portionQty]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;
  if (!user.onboardingComplete) return <Onboarding />;

  const handleGoalSwitch = (mode: DashboardGoalMode) => {
    setGoalMode(mode);
    if (mode === 'Senior Care') {
      updateProfile({ goal: 'Maintenance' });
      generatePlan('Maintenance');
    } else {
      updateProfile({ goal: mode });
      generatePlan(mode);
    }
  };

  const handleToggleMealEaten = (slot: PlanSlotKey, meal: Meal) => {
    const res = togglePlanSlotLogged(slot, meal);
    if (res.entry) {
      triggerUndoToast({
        message: res.logged
          ? `Logged ${meal.name} (+${meal.calories} kcal, ${meal.protein}g P)`
          : `Removed ${meal.name} from today's log`,
        kind: res.logged ? 'logged' : 'removed',
        entry: res.entry,
      });
    }
  };

  const handleSwapSlotMeal = (slot: PlanSlotKey, meal: Meal) => {
    const swapped = swapPlanMeal(slot, meal.id, goalMode);
    if (swapped) {
      if (isMealLogged(slot, meal)) {
        const entry = mealEntries.find(
          (e) =>
            (e.planMealId && e.planMealId === meal.id && e.slot === slot) ||
            (e.slot === slot && e.label === meal.name)
        );
        if (entry) removeMealEntry(entry.id);
      }
    }
  };

  const handleLogSelectedFood = () => {
    if (!selectedFood) return;
    const unitMeta = PORTION_OPTIONS.find((u) => u.id === portionUnit);
    const labelSuffix =
      portionUnit === 'grams'
        ? `${portionPreview.grams}g`
        : `${portionQty} ${portionUnit} (${portionPreview.grams}g)`;
    const created = logMealEntry({
      label: `${selectedFood.name} · ${labelSuffix}`,
      calories: portionPreview.calories,
      protein: portionPreview.protein,
      carbs: portionPreview.carbs,
      fats: portionPreview.fats,
      slot: logTargetSlot,
      portionLabel: unitMeta?.label,
    });
    setLogModalOpen(false);
    triggerUndoToast({
      message: `Logged ${selectedFood.name} (+${portionPreview.calories} kcal, ${portionPreview.protein}g P)`,
      kind: 'logged',
      entry: created,
    });
  };

  const handleCustomLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLabel.trim()) return;
    const mult = Math.max(0.25, customQty);
    const cal = Math.round(safeNum(customCal, 0) * mult);
    const pro = Math.round(safeNum(customPro, 0) * mult);
    const carbs = Math.round(safeNum(customCarbs, 0) * mult);
    const fats = Math.round(safeNum(customFats, 0) * mult);

    const created = logMealEntry({
      label: `${customLabel.trim()} · ${mult} ${customUnit}`,
      calories: cal,
      protein: pro,
      carbs,
      fats,
      slot: logTargetSlot,
      portionLabel: `${mult} ${customUnit}`,
    });
    setCustomLabel('');
    setCustomCal('');
    setCustomPro('');
    setCustomCarbs('');
    setCustomFats('');
    setCustomQty(1);
    setLogModalOpen(false);
    triggerUndoToast({
      message: `Logged ${created.label} (+${cal} kcal, ${pro}g P)`,
      kind: 'logged',
      entry: created,
    });
  };

  const handlePresetLog = (preset: (typeof QUICK_MEAL_PRESETS)[number]) => {
    const created = logMealEntry({
      label: preset.label,
      calories: preset.calories,
      protein: preset.protein,
      carbs: preset.carbs,
      fats: preset.fats,
      slot: logTargetSlot,
      portionLabel: preset.portionLabel,
    });
    setLogModalOpen(false);
    triggerUndoToast({
      message: `Logged ${preset.label} (+${preset.calories} kcal, ${preset.protein}g P)`,
      kind: 'logged',
      entry: created,
    });
  };

  const handleRemoveEntry = (id: string) => {
    const removed = removeMealEntry(id);
    if (removed) {
      triggerUndoToast({
        message: `Removed "${removed.label}"`,
        kind: 'removed',
        entry: removed,
      });
    }
  };

  const handleUndo = () => {
    if (!undoState) return;
    if (undoState.kind === 'logged') {
      removeMealEntry(undoState.entry.id);
    } else {
      restoreDailyLogEntry(undoState.entry);
    }
    setUndoState(null);
  };

  const handleAdjustSleep = (delta: number) => {
    const next = Math.min(12, Math.max(3, Number((sleepHours + delta).toFixed(1))));
    updateProfile({ sleepDuration: String(next) });
  };

  const plannerGoalQuery = goalMode === 'Senior Care' ? 'Maintenance' : goalMode;

  return (
    <div className="app-shell">
      <Sidebar active="dashboard" />

      <main className="app-main">
        {/* ZONE A — Goal & Readiness Strip */}
        <section
          className="card"
          aria-label="Goal and Readiness Strip"
          style={{ padding: '1.35rem 1.6rem', marginBottom: '1.4rem' }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.1rem',
            }}
          >
            <div>
              <p
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--accent-primary)',
                  marginBottom: '0.28rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <NutriLogo size={17} />{' '}
                <span dir="ltr" style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>
                  NUTRI-MIND AI
                </span>{' '}
                · <span dir={dir}>{t('dashControlRoom')}</span>
              </p>
              <h1 dir={dir} style={{ fontSize: 'clamp(1.55rem, 2.5vw, 2.15rem)', fontWeight: 700, lineHeight: 1.15 }}>
                {t('dashHello')}, {user.firstName || 'there'}.
              </h1>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
              {(['Muscle gain', 'Weight loss', 'Maintenance', 'Senior Care'] as DashboardGoalMode[]).map((mode) => {
                const active = goalMode === mode;
                const modeLabel =
                  mode === 'Muscle gain'
                    ? t('goalMuscleGain')
                    : mode === 'Weight loss'
                      ? t('goalWeightLoss')
                      : mode === 'Senior Care'
                        ? t('goalSeniorCare')
                        : t('goalMaintenance');
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleGoalSwitch(mode)}
                    style={{
                      padding: '0.45rem 0.92rem',
                      borderRadius: '999px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: active ? 'var(--cta-bg)' : 'var(--bg-surface-elevated)',
                      color: active ? 'var(--cta-text)' : 'var(--text-muted)',
                      border: `1px solid ${active ? 'var(--cta-bg)' : 'var(--border-subtle)'}`,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {modeLabel}
                  </button>
                );
              })}

              {goalMode === 'Senior Care' && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => navigate('/senior-nutrition')}
                  style={{ padding: '0.44rem 0.85rem', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                >
                  <HeartHandshake size={14} /> Senior Planner
                </button>
              )}
            </div>
          </div>

          {/* Live Macros Readiness Strip */}
          <div
            className="tabular-nums"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '0.9rem',
              marginBottom: '0.95rem',
            }}
          >
            <MacroMeter
              icon={<Flame size={15} />}
              label={t('macroCalories')}
              actual={`${actualCal}`}
              target={`${targetCal} kcal`}
              delta={remainingCal > 0 ? `${remainingCal} kcal left` : `+${surplusCal} kcal`}
              pct={calPct}
              color="var(--accent-amber)"
            />
            <MacroMeter
              icon={<Activity size={15} />}
              label={t('macroProtein')}
              actual={`${actualPro}g`}
              target={`${targetPro}g`}
              delta={remainingPro > 0 ? `${remainingPro}g left` : 'Goal met ✓'}
              pct={proPct}
              color="var(--accent-primary)"
            />
            <MacroMeter
              icon={<Utensils size={15} />}
              label={t('macroCarbs')}
              actual={`${actualCarbs}g`}
              target={`${targetCarbs}g`}
              delta={`${Math.max(0, targetCarbs - actualCarbs)}g left`}
              pct={Math.min(100, Math.round((actualCarbs / targetCarbs) * 100))}
              color="var(--accent-secondary)"
            />
            <MacroMeter
              icon={<Sparkles size={15} />}
              label={t('macroFats')}
              actual={`${actualFats}g`}
              target={`${targetFats}g`}
              delta={`${Math.max(0, targetFats - actualFats)}g left`}
              pct={Math.min(100, Math.round((actualFats / targetFats) * 100))}
              color="var(--accent-coral)"
            />
          </div>

          {/* 1-Line Actionable Status Banner */}
          <div
            className="tabular-nums"
            style={{
              padding: '0.68rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-tint)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.65rem',
              fontSize: '0.84rem',
            }}
          >
            <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>
              {statusGuidance}
            </span>
            <span style={{ color: 'var(--text-dim)', fontSize: '0.76rem', fontWeight: 600 }}>
              {mealEntries.length} {mealEntries.length === 1 ? 'meal' : 'meals'} logged today
            </span>
          </div>
        </section>

        {/* ZONE B & ZONE C — 2-Column Live Control Room */}
        <div className="dashboard-control-grid">
          {/* ZONE B — Today's Meal Slots & Live Logger */}
          <section className="card" aria-label="Today's Meal Slots and Live Logger" style={{ padding: '1.45rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                marginBottom: '1.15rem',
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Utensils size={16} color="var(--accent-primary)" /> {t('dashMealSlotsTitle')}
                </h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {t('dashMealSlotsSub')}
                </p>
              </div>

              <button
                type="button"
                className="btn-primary"
                onClick={() => setLogModalOpen(true)}
                style={{
                  padding: '0.52rem 1.05rem',
                  fontSize: '0.82rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <Plus size={15} /> {t('dashLogMealBtn')}
              </button>
            </div>

            {/* 4 Planned Meal Slots (Breakfast, Snack, Lunch, Dinner) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.35rem' }}>
              {SLOT_META.map(({ key, label, timeWindow }) => {
                const slotMeals = currentPlan?.meals?.[key] || [];
                const primaryMeal = slotMeals[0];

                return (
                  <div
                    key={key}
                    style={{
                      padding: '0.95rem 1.05rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-main)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.65rem',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            color: 'var(--accent-primary)',
                          }}
                        >
                          {label}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{timeWindow}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setLogTargetSlot(key);
                          setLogModalOpen(true);
                        }}
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          color: 'var(--text-muted)',
                        }}
                      >
                        + Add to {label}
                      </button>
                    </div>

                    {!primaryMeal ? (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.75rem',
                          fontSize: '0.84rem',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <span>No meal planned for {label} yet.</span>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => generatePlan(plannerGoalQuery as UserProfile['goal'])}
                          style={{ padding: '0.32rem 0.72rem', fontSize: '0.74rem' }}
                        >
                          Fill Plan
                        </button>
                      </div>
                    ) : (
                      slotMeals.map((meal) => {
                        const eaten = isMealLogged(key, meal);
                        return (
                          <div
                            key={meal.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '0.75rem',
                              paddingTop: '0.2rem',
                            }}
                          >
                            <div style={{ minWidth: '180px', flex: 1 }}>
                              <div
                                style={{
                                  fontSize: '0.95rem',
                                  fontWeight: 700,
                                  color: eaten ? 'var(--accent-primary)' : 'var(--text-main)',
                                  textDecoration: eaten ? 'none' : 'none',
                                }}
                              >
                                {meal.name}
                              </div>
                              <div className="tabular-nums" style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.12rem' }}>
                                {meal.calories} kcal · {meal.protein}g P · {meal.carbs}g C · {meal.fats}g F
                                {meal.servingSize ? ` · ${meal.servingSize}` : ''}
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                              <button
                                type="button"
                                onClick={() => handleToggleMealEaten(key, meal)}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.35rem',
                                  padding: '0.38rem 0.78rem',
                                  borderRadius: '999px',
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                  background: eaten ? 'var(--accent-primary)' : 'var(--bg-card-solid)',
                                  color: eaten ? '#ffffff' : 'var(--text-main)',
                                  border: `1px solid ${eaten ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                                }}
                              >
                                <Check size={13} />
                                {eaten ? t('dashEaten') : t('dashMarkEaten')}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleSwapSlotMeal(key, meal)}
                                className="btn-secondary"
                                title={`Swap ${meal.name} with goal-safe alternative`}
                                style={{
                                  padding: '0.36rem 0.68rem',
                                  fontSize: '0.74rem',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.3rem',
                                }}
                              >
                                <ArrowLeftRight size={12} /> {t('dashSwap')}
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>

            {/* Today's Logged Entries History */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700 }}>
                  Logged Intake ({mealEntries.length})
                </h3>
                <span className="tabular-nums" style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                  Synced locally for {dailyLog.date}
                </span>
              </div>

              {mealEntries.length === 0 ? (
                <div
                  style={{
                    padding: '1.1rem',
                    textAlign: 'center',
                    borderRadius: 'var(--radius-md)',
                    border: '1px dashed var(--border-subtle)',
                    color: 'var(--text-muted)',
                    fontSize: '0.82rem',
                  }}
                >
                  Tap <strong>Mark Eaten</strong> on any meal above or click <strong>+ Log Meal</strong> to log food.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: '220px', overflowY: 'auto' }}>
                  {mealEntries.map((entry) => (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.65rem',
                        padding: '0.58rem 0.85rem',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-main)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                          {entry.label}
                          {entry.slot && (
                            <span
                              style={{
                                marginLeft: '0.45rem',
                                fontSize: '0.66rem',
                                textTransform: 'uppercase',
                                color: 'var(--accent-primary)',
                                fontWeight: 700,
                              }}
                            >
                              {entry.slot}
                            </span>
                          )}
                        </div>
                        <div className="tabular-nums" style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                          {entry.calories} kcal · {entry.protein}g P · {entry.carbs}g C · {entry.fats}g F · {entry.time}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${entry.label}`}
                        onClick={() => handleRemoveEntry(entry.id)}
                        style={{ color: 'var(--text-dim)', padding: '0.28rem' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* ZONE C — Action Rail + Collapsible 7-Day Trend Chart */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }} aria-label="Action Rail">
            {/* Water & Sleep Steppers */}
            <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 700 }}>
                    <Droplets size={15} color="var(--accent-secondary)" /> {t('dashWaterIntake')}
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    {glassesLogged} / {glassesTarget} glasses ({actualWater}L of {targetWater}L)
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() =>
                    logMealEntry({
                      label: '1 Glass Water (250ml)',
                      calories: 0,
                      protein: 0,
                      carbs: 0,
                      fats: 0,
                      waterLiters: 0.25,
                    })
                  }
                  style={{ padding: '0.38rem 0.78rem', fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                >
                  <Plus size={12} /> 1 Glass
                </button>
              </div>
              <div style={{ width: '100%', height: '5px', background: 'var(--bg-tint-strong)', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: `${waterPct}%`, height: '100%', background: 'var(--accent-secondary)', borderRadius: '999px' }} />
              </div>

              <div style={{ height: '1px', background: 'var(--border-subtle)' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', fontWeight: 700 }}>
                    <Moon size={15} color="var(--accent-coral)" /> {t('dashSleepLogged')}
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    {sleepHours} / {targetSleep} hrs ({sleepHours >= 7 ? 'On target' : 'Aim 7–8h'})
                  </div>
                </div>
                <div style={{ display: 'inline-flex', gap: '0.3rem' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleAdjustSleep(-0.5)}
                    style={{ padding: '0.32rem 0.62rem', fontSize: '0.74rem' }}
                  >
                    -0.5h
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleAdjustSleep(0.5)}
                    style={{ padding: '0.32rem 0.62rem', fontSize: '0.74rem' }}
                  >
                    +0.5h
                  </button>
                </div>
              </div>
              <div style={{ width: '100%', height: '5px', background: 'var(--bg-tint-strong)', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: `${sleepPct}%`, height: '100%', background: 'var(--accent-coral)', borderRadius: '999px' }} />
              </div>
            </div>

            {/* Collapsible 7-Day Target vs Actual Chart */}
            <div className="card" style={{ padding: '1.25rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: chartOpen ? '0.85rem' : 0,
                }}
              >
                <div>
                  <h2 style={{ fontSize: '1.05rem' }}>{t('dashChartTitle')}</h2>
                  <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Bars = actual intake · Line = daily target
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setChartOpen((prev) => !prev)}
                  className="btn-secondary"
                  style={{
                    padding: '0.3rem 0.62rem',
                    fontSize: '0.72rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                  }}
                >
                  {chartOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  {chartOpen ? 'Hide' : 'Show'}
                </button>
              </div>

              {chartOpen && (
                <>
                  <div
                    role="group"
                    aria-label="Chart metric switch"
                    style={{
                      display: 'inline-flex',
                      gap: '0.25rem',
                      padding: '0.22rem',
                      borderRadius: '999px',
                      background: 'var(--bg-tint)',
                      border: '1px solid var(--border-subtle)',
                      marginBottom: '0.85rem',
                    }}
                  >
                    {(['calories', 'protein'] as ChartMetric[]).map((metric) => {
                      const active = chartMetric === metric;
                      return (
                        <button
                          key={metric}
                          type="button"
                          onClick={() => setChartMetric(metric)}
                          style={{
                            padding: '0.28rem 0.78rem',
                            borderRadius: '999px',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            background: active ? 'var(--cta-bg)' : 'transparent',
                            color: active ? 'var(--cta-text)' : 'var(--text-muted)',
                            textTransform: 'capitalize',
                          }}
                        >
                          {metric}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ width: '100%', minWidth: 0, height: '215px' }}>
                    <ResponsiveContainer width="100%" height={215} minWidth={0}>
                      <ComposedChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                        <XAxis dataKey="day" stroke="var(--text-dim)" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis hide />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (!active || !payload || payload.length === 0) return null;
                            const row = payload[0]?.payload as (typeof chartData)[number];
                            if (!row) return null;
                            const unit = chartMetric === 'calories' ? 'kcal' : 'g';
                            const diffPrefix = row.variance >= 0 ? `+${row.variance}` : `${row.variance}`;
                            return (
                              <div
                                className="tabular-nums"
                                style={{
                                  padding: '0.65rem 0.85rem',
                                  borderRadius: '10px',
                                  background: 'var(--bg-card-solid)',
                                  border: '1px solid var(--border-subtle)',
                                  boxShadow: 'var(--shadow-md)',
                                  fontSize: '0.76rem',
                                  color: 'var(--text-main)',
                                }}
                              >
                                <div style={{ fontWeight: 700, marginBottom: '0.3rem' }}>{label}</div>
                                <div>Actual: <strong>{row.actual} {unit}</strong></div>
                                <div>Target: <strong>{row.target} {unit}</strong></div>
                                <div>
                                  Variance:{' '}
                                  <strong style={{ color: row.variance >= 0 ? 'var(--accent-primary)' : 'var(--accent-amber)' }}>
                                    {diffPrefix} {unit}
                                  </strong>
                                </div>
                                <div style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                                  Meals logged: <strong>{row.mealsCount}</strong>
                                </div>
                              </div>
                            );
                          }}
                        />
                        <Bar
                          dataKey="actual"
                          name={chartMetric === 'calories' ? 'Actual (kcal)' : 'Actual (g)'}
                          fill={chartMetric === 'calories' ? 'var(--accent-amber)' : 'var(--accent-primary)'}
                          radius={[6, 6, 0, 0]}
                          barSize={24}
                          fillOpacity={0.86}
                        />
                        <Line
                          type="monotone"
                          dataKey="target"
                          name="Target"
                          stroke="var(--text-main)"
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          dot={false}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </>
              )}
            </div>

            {/* Missing Groceries Card -> Closes Next Action Loop to /diet-planner#groceries */}
            <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.92rem', fontWeight: 700 }}>
                  <ShoppingBag size={16} color="var(--accent-primary)" /> {t('dashMissingGroceries')}
                </div>
                <span className="tabular-nums" style={{ fontSize: '0.74rem', color: 'var(--text-dim)', fontWeight: 600 }}>
                  {missingGroceries.length} items
                </span>
              </div>

              {missingGroceries.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  All planned ingredients are covered by today&apos;s logged meals.
                </p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {missingGroceries.slice(0, 7).map((item) => (
                    <span
                      key={item}
                      style={{
                        fontSize: '0.73rem',
                        fontWeight: 600,
                        padding: '0.24rem 0.6rem',
                        borderRadius: '999px',
                        background: 'var(--bg-main)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {item}
                    </span>
                  ))}
                  {missingGroceries.length > 7 && (
                    <span style={{ fontSize: '0.73rem', color: 'var(--text-dim)', padding: '0.24rem 0.35rem' }}>
                      +{missingGroceries.length - 7} more
                    </span>
                  )}
                </div>
              )}

              <button
                type="button"
                className="btn-primary"
                onClick={() =>
                  navigate(`/diet-planner?goal=${encodeURIComponent(plannerGoalQuery)}#groceries`)
                }
                style={{
                  width: '100%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                  fontSize: '0.84rem',
                }}
              >
                {t('dashBuyMissing')} <ArrowRight size={15} />
              </button>
            </div>
          </aside>
        </div>
      </main>

      {/* Quick-Add + Log Meal Modal (Food Library Search & Indian Portion Units) */}
      {logModalOpen && (
        <div
          onClick={() => setLogModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Log Meal"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 450,
            background: 'var(--bg-modal-backdrop)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
          }}
        >
          <div
            className="card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '640px',
              maxHeight: '88vh',
              overflowY: 'auto',
              padding: '1.65rem',
              background: 'var(--glass-bg)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Log Meal to Today</h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Search Food Library or log custom meals using Indian portions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                aria-label="Close logger"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '999px',
                  background: 'var(--bg-tint)',
                  border: '1px solid var(--border-subtle)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={15} />
              </button>
            </div>

            {/* Slot Selector + Mode Switch */}
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {SLOT_META.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => setLogTargetSlot(s.key)}
                    style={{
                      padding: '0.32rem 0.72rem',
                      borderRadius: '999px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      background: logTargetSlot === s.key ? 'var(--cta-bg)' : 'var(--bg-tint)',
                      color: logTargetSlot === s.key ? 'var(--cta-text)' : 'var(--text-muted)',
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div style={{ display: 'inline-flex', gap: '0.3rem', background: 'var(--bg-tint)', padding: '0.2rem', borderRadius: '999px' }}>
                <button
                  type="button"
                  onClick={() => setLogModeTab('search')}
                  style={{
                    padding: '0.28rem 0.72rem',
                    borderRadius: '999px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    background: logModeTab === 'search' ? 'var(--cta-bg)' : 'transparent',
                    color: logModeTab === 'search' ? 'var(--cta-text)' : 'var(--text-muted)',
                  }}
                >
                  Food Search
                </button>
                <button
                  type="button"
                  onClick={() => setLogModeTab('custom')}
                  style={{
                    padding: '0.28rem 0.72rem',
                    borderRadius: '999px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    background: logModeTab === 'custom' ? 'var(--cta-bg)' : 'transparent',
                    color: logModeTab === 'custom' ? 'var(--cta-text)' : 'var(--text-muted)',
                  }}
                >
                  Custom Entry
                </button>
                <button
                  type="button"
                  onClick={() => setLogModeTab('scan')}
                  style={{
                    padding: '0.28rem 0.72rem',
                    borderRadius: '999px',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    background: logModeTab === 'scan' ? 'var(--cta-bg)' : 'transparent',
                    color: logModeTab === 'scan' ? 'var(--cta-text)' : 'var(--text-muted)',
                  }}
                >
                  <Camera size={12} /> Scan Photo
                </button>
              </div>
            </div>

            {/* 1-Tap Presets */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
              {QUICK_MEAL_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="btn-secondary"
                  onClick={() => handlePresetLog(preset)}
                  style={{ padding: '0.34rem 0.68rem', fontSize: '0.74rem' }}
                >
                  + {preset.label} ({preset.protein}g P)
                </button>
              ))}
            </div>

            {logModeTab === 'scan' ? (
              <ImageUpload
                mode="scanner"
                slot={logTargetSlot}
                onLogged={() => {
                  setLogModalOpen(false);
                }}
              />
            ) : logModeTab === 'search' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={15}
                    style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}
                  />
                  <input
                    type="text"
                    value={foodSearch}
                    onChange={(e) => setFoodSearch(e.target.value)}
                    placeholder="Search foods (e.g. Paneer, Moong Dal, Boiled Eggs, Roti, Oats)..."
                    style={{ ...inputStyle, width: '100%', paddingLeft: '2.35rem' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: '0.5rem', maxHeight: '190px', overflowY: 'auto' }}>
                  {filteredFoodSearch.map((food) => {
                    const active = selectedFood?.id === food.id;
                    return (
                      <button
                        key={food.id}
                        type="button"
                        onClick={() => setSelectedFood(food)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.55rem',
                          padding: '0.48rem 0.6rem',
                          borderRadius: 'var(--radius-md)',
                          background: active ? 'var(--bg-tint-strong)' : 'var(--bg-card-solid)',
                          border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                          textAlign: 'left',
                        }}
                      >
                        <img
                          src={food.imageUrl}
                          alt={food.name}
                          onError={(e) => handleFoodPhotoError(e, food.name, food.category)}
                          style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {food.name}
                          </div>
                          <div className="tabular-nums" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                            {food.calories} kcal · {food.protein}g P
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedFood && (
                  <div
                    className="tabular-nums"
                    style={{
                      padding: '0.9rem',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-card-solid)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.7rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{selectedFood.name}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--accent-primary)', fontWeight: 700 }}>
                        {portionPreview.calories} kcal · {portionPreview.protein}g P · {portionPreview.carbs}g C · {portionPreview.fats}g F
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                      <select
                        value={portionUnit}
                        onChange={(e) => setPortionUnit(e.target.value as PortionUnit)}
                        style={{ ...inputStyle, flex: '1 1 160px' }}
                      >
                        {PORTION_OPTIONS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>

                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                        {[0.5, 1, 1.5, 2].map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => setPortionQty(q)}
                            style={{
                              padding: '0.4rem 0.65rem',
                              borderRadius: 'var(--radius-sm)',
                              fontSize: '0.76rem',
                              fontWeight: 600,
                              background: portionQty === q ? 'var(--cta-bg)' : 'var(--bg-tint)',
                              color: portionQty === q ? 'var(--cta-text)' : 'var(--text-main)',
                            }}
                          >
                            {q}×
                          </button>
                        ))}
                      </div>
                    </div>

                    <button type="button" className="btn-primary" onClick={handleLogSelectedFood}>
                      Log {portionPreview.grams}g to {SLOT_META.find((s) => s.key === logTargetSlot)?.label}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleCustomLogSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <input
                  type="text"
                  required
                  placeholder="Meal name (e.g. Dal Khichdi)"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  style={inputStyle}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  <select
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value as PortionUnit)}
                    style={inputStyle}
                  >
                    {PORTION_OPTIONS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0.25}
                    step={0.25}
                    value={customQty}
                    onChange={(e) => setCustomQty(Number(e.target.value) || 1)}
                    placeholder="Quantity"
                    style={inputStyle}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                  <input type="number" min={0} required placeholder="kcal / unit" value={customCal} onChange={(e) => setCustomCal(e.target.value)} style={inputStyle} />
                  <input type="number" min={0} required placeholder="Protein g" value={customPro} onChange={(e) => setCustomPro(e.target.value)} style={inputStyle} />
                  <input type="number" min={0} placeholder="Carbs g" value={customCarbs} onChange={(e) => setCustomCarbs(e.target.value)} style={inputStyle} />
                  <input type="number" min={0} placeholder="Fats g" value={customFats} onChange={(e) => setCustomFats(e.target.value)} style={inputStyle} />
                </div>

                <button type="submit" className="btn-primary">
                  Add Custom Meal
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Undo Toast Banner */}
      {undoState && (
        <div
          role="status"
          className="glass tabular-nums"
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            left: '28px',
            zIndex: 400,
            padding: '0.68rem 0.95rem',
            borderRadius: '999px',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            maxWidth: 'calc(100vw - 110px)',
          }}
        >
          <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{undoState.message}</span>
          <button
            type="button"
            onClick={handleUndo}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.3rem 0.72rem',
              borderRadius: '999px',
              background: 'var(--cta-bg)',
              color: 'var(--cta-text)',
              fontSize: '0.75rem',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            <RotateCcw size={12} /> Undo
          </button>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setUndoState(null)}
            style={{ color: 'var(--text-dim)', padding: '0.15rem' }}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <style>{`
        .dashboard-control-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.55fr) minmax(330px, 1fr);
          gap: 1.35rem;
          align-items: start;
        }
        @media (max-width: 1080px) {
          .dashboard-control-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

const MacroMeter = ({
  icon,
  label,
  actual,
  target,
  delta,
  pct,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  actual: string;
  target: string;
  delta: string;
  pct: number;
  color: string;
}) => (
  <div
    style={{
      padding: '0.85rem 1rem',
      borderRadius: 'var(--radius-md)',
      background: 'var(--bg-main)',
      border: '1px solid var(--border-subtle)',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.45rem',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, color: 'var(--text-muted)' }}>
        <span style={{ color }}>{icon}</span> {label}
      </span>
      <span style={{ fontWeight: 700, color }}>{delta}</span>
    </div>

    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
      <span style={{ fontSize: '1.35rem', fontWeight: 700 }}>{actual}</span>
      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>/ {target}</span>
    </div>

    <div style={{ width: '100%', height: '5px', background: 'var(--bg-tint-strong)', borderRadius: '999px', overflow: 'hidden' }}>
      <div
        style={{
          width: `${Math.min(100, Math.max(0, pct))}%`,
          height: '100%',
          background: color,
          borderRadius: '999px',
          transition: 'width 0.3s ease',
        }}
      />
    </div>
  </div>
);

const inputStyle: React.CSSProperties = {
  padding: '0.58rem 0.78rem',
  background: 'var(--bg-card-solid)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-sm)',
  fontSize: '0.84rem',
  outline: 'none',
  minWidth: 0,
};

export default Dashboard;
