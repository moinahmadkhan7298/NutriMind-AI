import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  ChevronRight,
  Info,
  Plus,
  Activity,
  Zap,
  Flame,
  Grid,
  List,
  ShieldCheck,
  Scale,
  ArrowUpDown,
  Dumbbell,
  IndianRupee,
  ClipboardCheck,
  Download,
  BookmarkCheck,
  Trash2,
  ChevronUp,
  ChevronDown,
  Check,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { ThemeToggle } from '../components/ThemeToggle';
import { foodDatabase, FoodItem } from '../data/food-database';
import { useAuth } from '../hooks/useAuth';
import { LoadingScreen } from '../components/ProtectedRoute';
import { exportSelectedDietToPDF } from '../utils/pdfGenerator';
import {
  formatInrPer100,
  getInrRateAdjustment,
  InrRateStatus,
} from '../utils/inrPricing';
import { handleFoodPhotoError } from '../utils/foodPhotos';

const slots = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Mid-Day / Snack' },
];

type SortOption = 'default' | 'protein-desc' | 'calories-asc' | 'fiber-desc' | 'calcium-desc' | 'price-asc';
type GoalFilter = 'All' | 'High Protein' | 'Muscle Gain' | 'Fat Loss' | 'Senior Friendly';
type DietFilter = 'All' | 'Vegetarian' | 'Non-Vegetarian' | 'Eggetarian';

const formatValue = (value: any, unit: string = '') => {
  if (value === undefined || value === null || isNaN(Number(value))) return 'N/A';
  const num = Number(value);
  const formatted = num % 1 === 0 ? num : num.toFixed(1);
  return `${formatted}${unit}`;
};

const FoodLibrary = () => {
  const {
    user,
    isLoading,
    integrateFood,
    logQuickEntry,
    dietTray,
    savedDiets,
    addToDietTray,
    removeFromDietTray,
    clearDietTray,
    saveDietTray,
  } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [dietFilter, setDietFilter] = useState<DietFilter>('All');
  const [goalFilter, setGoalFilter] = useState<GoalFilter>('All');
  const [highProteinOnly, setHighProteinOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showIntegrateModal, setShowIntegrateModal] = useState(false);
  const [viewDietExpanded, setViewDietExpanded] = useState(false);
  const [dietSavedConfirm, setDietSavedConfirm] = useState(false);
  const [actionFeedback, setActionFeedback] = useState('');
  const [isScrolledDown, setIsScrolledDown] = useState(false);
  const viewDietBarRef = useRef<HTMLElement | null>(null);
  const [inrRate, setInrRate] = useState<InrRateStatus>({
    factor: 1,
    rate: 84.5,
    source: 'baseline',
  });

  useEffect(() => {
    let active = true;
    getInrRateAdjustment().then((res) => {
      if (active) setInrRate(res);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolledDown(window.scrollY > 240);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const inDietNameSet = useMemo(
    () => new Set(dietTray.map((d) => d.name.toLowerCase())),
    [dietTray]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(foodDatabase.map((f) => f.category)))],
    []
  );

  const filteredFoods = useMemo(() => {
    const searchLower = search.toLowerCase().trim();
    const list = foodDatabase.filter((food) => {
      if (!food) return false;
      const matchesSearch =
        !searchLower ||
        food.name.toLowerCase().includes(searchLower) ||
        food.category.toLowerCase().includes(searchLower) ||
        food.tags.some((t) => t.toLowerCase().includes(searchLower));

      if (!matchesSearch) return false;
      if (category !== 'All' && food.category !== category) return false;
      if (highProteinOnly && !food.isHighProtein) return false;

      if (dietFilter === 'Vegetarian') {
        if (food.dietType !== 'Vegetarian' && food.dietType !== 'Vegan') return false;
      } else if (dietFilter === 'Non-Vegetarian') {
        if (food.dietType !== 'Non-Vegetarian') return false;
      } else if (dietFilter === 'Eggetarian') {
        if (food.dietType !== 'Eggetarian') return false;
      }

      if (goalFilter === 'High Protein') return food.isHighProtein;
      if (goalFilter === 'Muscle Gain') return food.protein >= 10 || food.calories >= 250;
      if (goalFilter === 'Fat Loss') return food.calories <= 170 && (food.isHighProtein || food.fiber >= 2.5);
      if (goalFilter === 'Senior Friendly') return food.isSeniorFriendly;

      return true;
    });

    if (sortBy === 'protein-desc') return [...list].sort((a, b) => b.protein - a.protein);
    if (sortBy === 'calories-asc') return [...list].sort((a, b) => a.calories - b.calories);
    if (sortBy === 'fiber-desc') return [...list].sort((a, b) => b.fiber - a.fiber);
    if (sortBy === 'calcium-desc') return [...list].sort((a, b) => b.calcium - a.calcium);
    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.priceInrPer100g - b.priceInrPer100g);
    return list;
  }, [search, category, dietFilter, highProteinOnly, goalFilter, sortBy]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const notify = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(''), 2600);
  };

  const handleIntegrate = (slot: string) => {
    if (!selectedFood) return;
    integrateFood(selectedFood, slot as any);
    addToDietTray(selectedFood, slot as any);
    setViewDietExpanded(true);
    setDietSavedConfirm(false);
    setShowIntegrateModal(false);
    notify(`Added "${selectedFood.name}" to ${slot}`);
  };

  const handleQuickAdd = (food: FoodItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const existing = dietTray.find((d) => d.name.toLowerCase() === food.name.toLowerCase());
    if (existing) {
      removeFromDietTray(existing.id);
      setDietSavedConfirm(false);
      notify(`Removed "${food.name}" from My Diet`);
      return;
    }
    integrateFood(food, 'lunch');
    addToDietTray(food, 'lunch');
    setViewDietExpanded(true);
    setDietSavedConfirm(false);
    notify(`Added "${food.name}" to My Diet`);
  };

  const jumpToViewDiet = () => {
    setViewDietExpanded(true);
    viewDietBarRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSaveDiet = () => {
    const saved = saveDietTray();
    if (saved) {
      setDietSavedConfirm(true);
      notify(`Saved diet plan (${saved.items.length} items) to your profile & Diet Planner`);
    }
  };

  const handleDownloadPdf = () => {
    if (dietTray.length === 0) return;
    exportSelectedDietToPDF(user, dietTray);
    notify('Downloaded selected diet PDF');
  };

  const trayCalories = Math.round(dietTray.reduce((sum, item) => sum + (item.calories || 0), 0));
  const trayProtein = Number(dietTray.reduce((sum, item) => sum + (item.protein || 0), 0).toFixed(1));
  const trayCarbs = Number(dietTray.reduce((sum, item) => sum + (item.carbs || 0), 0).toFixed(1));
  const trayFats = Number(dietTray.reduce((sum, item) => sum + (item.fats || 0), 0).toFixed(1));

  return (
    <div className="app-shell">
      <Sidebar active="library" />

      <main className="app-main" style={{ display: 'flex', flexDirection: 'column' }}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.35rem',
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
              NUTRI-MIND AI · Everyday Catalog
            </p>
            <h1 style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.4rem)', fontWeight: 700 }}>
              Food Library
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              className="glass"
              style={{
                display: 'inline-flex',
                gap: '0.25rem',
                padding: '0.25rem',
                borderRadius: '999px',
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                style={{
                  padding: '0.45rem 0.7rem',
                  borderRadius: '999px',
                  background: viewMode === 'grid' ? 'var(--cta-bg)' : 'transparent',
                  color: viewMode === 'grid' ? 'var(--cta-text)' : 'var(--text-muted)',
                }}
              >
                <Grid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                style={{
                  padding: '0.45rem 0.7rem',
                  borderRadius: '999px',
                  background: viewMode === 'list' ? 'var(--cta-bg)' : 'transparent',
                  color: viewMode === 'list' ? 'var(--cta-text)' : 'var(--text-muted)',
                }}
              >
                <List size={16} />
              </button>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Always-Visible View Diet / My Diet Top Tray */}
        <section
          ref={viewDietBarRef}
          aria-label="View Diet Tray"
          className="card tabular-nums"
          style={{
            padding: '1rem 1.25rem',
            marginBottom: '1.25rem',
            borderColor: dietTray.length > 0 ? 'var(--accent-primary)' : 'var(--border-subtle)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setViewDietExpanded((prev) => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.45rem 0.95rem',
                  borderRadius: '999px',
                  background: 'var(--cta-bg)',
                  color: 'var(--cta-text)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                }}
              >
                <ClipboardCheck size={15} />
                View Diet ({dietTray.length})
                {dietTray.length > 0 && (viewDietExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
              </button>

              {dietTray.length > 0 ? (
                <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  <span>
                    <strong style={{ color: 'var(--text-main)' }}>{trayCalories}</strong> kcal
                  </span>
                  <span>
                    <strong style={{ color: 'var(--accent-primary)' }}>{trayProtein}g</strong> protein
                  </span>
                  <span>{trayCarbs}g carbs</span>
                  <span>{trayFats}g fats</span>
                </div>
              ) : (
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {savedDiets.length > 0
                    ? `${savedDiets.length} saved ${savedDiets.length === 1 ? 'diet plan' : 'diet plans'} in your account · Click + Add on any food below.`
                    : 'Click "+ Add to Diet Plan" on any food below to build, save, and export your diet.'}
                </span>
              )}
            </div>

            {dietTray.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleSaveDiet}
                  className="btn-primary"
                  style={{
                    padding: '0.48rem 0.95rem',
                    fontSize: '0.8rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    background: dietSavedConfirm ? 'var(--accent-primary)' : 'var(--cta-bg)',
                    color: dietSavedConfirm ? '#ffffff' : 'var(--cta-text)',
                  }}
                >
                  <BookmarkCheck size={14} />
                  {dietSavedConfirm ? 'Diet Saved ✓' : 'Save Diet'}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="btn-secondary"
                  style={{
                    padding: '0.48rem 0.95rem',
                    fontSize: '0.8rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                >
                  <Download size={14} /> Download PDF
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clearDietTray();
                    setViewDietExpanded(false);
                    setDietSavedConfirm(false);
                  }}
                  style={{
                    padding: '0.42rem 0.65rem',
                    fontSize: '0.78rem',
                    color: 'var(--text-dim)',
                  }}
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {viewDietExpanded && dietTray.length > 0 && (
            <div
              style={{
                marginTop: '0.95rem',
                paddingTop: '0.95rem',
                borderTop: '1px solid var(--border-subtle)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '0.65rem',
              }}
            >
              {dietTray.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.65rem',
                    padding: '0.65rem 0.8rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--text-main)' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {item.servingSize} · {Math.round(item.calories)} kcal · {item.protein}g P · {item.carbs}g C · {item.fats}g F
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromDietTray(item.id)}
                    aria-label={`Remove ${item.name} from View Diet`}
                    style={{ color: 'var(--text-dim)', padding: '0.25rem', flexShrink: 0 }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Minimal Search & Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
          <div style={{ flex: '1 1 260px', position: 'relative' }}>
            <Search
              size={17}
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-dim)',
              }}
            />
            <input
              type="text"
              placeholder="Search everyday foods (e.g. Paneer Bhurji, Boiled Eggs, Rolled Oats, Moong Dal)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass"
              style={{
                width: '100%',
                padding: '0.78rem 1rem 0.78rem 2.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.92rem',
                outline: 'none',
              }}
            />
          </div>

          <div className="glass" style={selectBoxStyle}>
            <Filter size={15} color="var(--text-dim)" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={nativeSelectStyle}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="glass" style={selectBoxStyle}>
            <ArrowUpDown size={15} color="var(--text-dim)" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort foods"
              style={nativeSelectStyle}
            >
              <option value="default">Sort: Default</option>
              <option value="protein-desc">Highest Protein</option>
              <option value="calories-asc">Lowest Calories</option>
              <option value="fiber-desc">Highest Fiber</option>
              <option value="calcium-desc">Highest Calcium</option>
              <option value="price-asc">Lowest ₹/100g</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setHighProteinOnly((prev) => !prev)}
            className="glass"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0 1rem',
              minHeight: '44px',
              borderRadius: 'var(--radius-md)',
              borderColor: highProteinOnly ? 'var(--cta-bg)' : 'var(--border-subtle)',
              background: highProteinOnly ? 'var(--cta-bg)' : 'var(--glass-bg)',
              color: highProteinOnly ? 'var(--cta-text)' : 'var(--text-main)',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            <Dumbbell size={15} />
            High Protein
          </button>
        </div>

        {/* Diet Type (All / Vegetarian / Non-Vegetarian / Eggetarian) & Goal Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginBottom: '1.35rem' }}>
          <div
            role="group"
            aria-label="Dietary Preference Filter"
            className="glass"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.24rem',
              borderRadius: '999px',
            }}
          >
            {(['All', 'Vegetarian', 'Non-Vegetarian', 'Eggetarian'] as DietFilter[]).map((df) => {
              const active = dietFilter === df;
              return (
                <button
                  key={df}
                  type="button"
                  onClick={() => setDietFilter(df)}
                  style={{
                    padding: '0.38rem 0.88rem',
                    borderRadius: '999px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    background: active ? 'var(--cta-bg)' : 'transparent',
                    color: active ? 'var(--cta-text)' : 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {df}
                </button>
              );
            })}
          </div>

          <span style={{ width: '1px', height: '22px', background: 'var(--border-subtle)', margin: '0 0.2rem' }} />

          {(['All', 'High Protein', 'Muscle Gain', 'Fat Loss', 'Senior Friendly'] as GoalFilter[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGoalFilter(g)}
              style={{
                padding: '0.42rem 0.92rem',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: goalFilter === g ? 'var(--cta-bg)' : 'var(--glass-bg)',
                color: goalFilter === g ? 'var(--cta-text)' : 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--inner-highlight)',
              }}
            >
              {g === 'All' ? 'All Goals' : g}
            </button>
          ))}
        </div>

        {actionFeedback && (
          <div
            className="card"
            style={{
              padding: '0.75rem 1.15rem',
              marginBottom: '1.15rem',
              background: 'var(--accent-primary)',
              color: '#ffffff',
              border: 'none',
              fontSize: '0.88rem',
              fontWeight: 600,
            }}
          >
            {actionFeedback}
          </div>
        )}

        <div className="food-library-layout">
          <div>
            {filteredFoods.length === 0 ? (
              <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No foods match your search or selected filters.
              </div>
            ) : (
              <div
                style={{
                  display: viewMode === 'grid' ? 'grid' : 'flex',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(245px, 1fr))',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                {filteredFoods.map((food) => (
                  <FoodCard
                    key={food.id}
                    food={food}
                    inrFactor={inrRate.factor}
                    isSelected={selectedFood?.id === food.id}
                    inDiet={inDietNameSet.has(food.name.toLowerCase())}
                    onClick={() => setSelectedFood(food)}
                    onQuickAdd={(e) => handleQuickAdd(food, e)}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Detail Side Panel */}
          <aside>
            <AnimatePresence mode="wait">
              {selectedFood ? (
                <motion.div
                  key={selectedFood.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="card"
                  style={{
                    position: 'sticky',
                    top: '1.5rem',
                    padding: '1.6rem',
                    borderColor: 'var(--border-focus)',
                    boxShadow: 'var(--shadow-md)',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '180px',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      marginBottom: '1.25rem',
                      position: 'relative',
                      background: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <img
                      src={selectedFood.imageUrl}
                      alt={selectedFood.name}
                      onError={(e) => handleFoodPhotoError(e, selectedFood.name, selectedFood.category)}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    {selectedFood.isHighProtein && (
                      <span
                        className="editorial-badge"
                        style={{
                          position: 'absolute',
                          top: '0.65rem',
                          left: '0.65rem',
                          background: 'var(--accent-primary)',
                          color: '#ffffff',
                        }}
                      >
                        High Protein
                      </span>
                    )}
                  </div>

                  <div style={{ marginBottom: '1.1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
                        {selectedFood.category} · {selectedFood.dietType}
                      </span>
                      {selectedFood.verified && <ShieldCheck size={16} color="var(--success)" />}
                    </div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.15 }}>
                      {selectedFood.name}
                    </h2>
                  </div>

                  <div className="tabular-nums" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '1.25rem' }}>
                    <NutritionStat label="Calories" value={selectedFood.calories} unit="kcal" icon={<Flame size={15} />} color="var(--accent-amber)" />
                    <NutritionStat label="Protein" value={selectedFood.protein} unit="g" icon={<Activity size={15} />} color="var(--accent-primary)" />
                    <NutritionStat label="Carbs" value={selectedFood.carbs} unit="g" icon={<Zap size={15} />} color="var(--accent-secondary)" />
                    <NutritionStat label="Fats" value={selectedFood.fats} unit="g" icon={<Activity size={15} />} color="var(--accent-coral)" />
                  </div>

                  <h4
                    style={{
                      fontSize: '0.7rem',
                      color: 'var(--text-dim)',
                      textTransform: 'uppercase',
                      fontWeight: 700,
                      letterSpacing: '0.05em',
                      marginBottom: '0.75rem',
                      paddingBottom: '0.35rem',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    Micronutrients (per 100g / 100ml)
                  </h4>

                  <div className="tabular-nums" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1rem' }}>
                    <MicroDetail label="Dietary Fiber" value={selectedFood.fiber} unit="g" />
                    <MicroDetail label="Sugars" value={selectedFood.sugars} unit="g" />
                    <MicroDetail label="Sodium" value={selectedFood.sodium} unit="mg" />
                    <MicroDetail label="Potassium" value={selectedFood.potassium} unit="mg" />
                    <MicroDetail label="Calcium" value={selectedFood.calcium} unit="mg" />
                    <MicroDetail label="Iron" value={selectedFood.iron} unit="mg" />
                    <MicroDetail label="Vitamin D" value={selectedFood.vitaminD} unit="mcg" />
                  </div>

                  <div
                    className="tabular-nums"
                    style={{
                      padding: '0.75rem 0.9rem',
                      background: 'var(--bg-surface)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-subtle)',
                      marginBottom: '1.1rem',
                      fontSize: '0.82rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Scale size={13} /> Serving
                      </span>
                      <span style={{ fontWeight: 600 }}>{selectedFood.servingSize}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <IndianRupee size={13} /> Est. Cost
                      </span>
                      <span style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {formatInrPer100(selectedFood.priceInrPer100g, inrRate.factor, selectedFood.isLiquid)}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button
                      type="button"
                      onClick={() => setShowIntegrateModal(true)}
                      className="btn-primary"
                      style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                    >
                      <Plus size={16} /> Add to Diet Plan
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        logQuickEntry({
                          label: selectedFood.name,
                          calories: selectedFood.calories,
                          protein: selectedFood.protein,
                          carbs: selectedFood.carbs,
                          fats: selectedFood.fats,
                        });
                        notify(`Logged 100g ${selectedFood.name} to Today`);
                      }}
                    >
                      Log Today
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div
                  className="card"
                  style={{
                    minHeight: '420px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    borderStyle: 'dashed',
                  }}
                >
                  <Info size={40} color="var(--text-dim)" style={{ marginBottom: '1rem' }} />
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>Select a Food</h3>
                  <p style={{ color: 'var(--text-muted)', maxWidth: '260px', fontSize: '0.88rem' }}>
                    Inspect macro and micronutrient metrics, INR cost per 100g, or add items to your diet plan.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </aside>
        </div>
      </main>

      {/* Slot Selection Modal */}
      <AnimatePresence>
        {showIntegrateModal && selectedFood && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              background: 'var(--bg-modal-backdrop)',
              backdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem',
            }}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="card"
              style={{ width: '100%', maxWidth: '390px', padding: '2rem', boxShadow: 'var(--shadow-lg)' }}
            >
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.35rem' }}>Select Meal Slot</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
                Assign &ldquo;{selectedFood.name}&rdquo; to your active plan:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {slots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleIntegrate(slot.id)}
                    className="btn-secondary"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.85rem 1rem',
                    }}
                  >
                    <span>{slot.label}</span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowIntegrateModal(false)}
                style={{ width: '100%', marginTop: '1rem', padding: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}
              >
                Cancel
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating View Diet Status Pill when scrolled */}
      {isScrolledDown && dietTray.length > 0 && (
        <div
          className="glass tabular-nums"
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 85,
            padding: '0.55rem 0.85rem',
            borderRadius: '999px',
            borderColor: 'var(--accent-primary)',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            flexWrap: 'nowrap',
            maxWidth: 'calc(100vw - 24px)',
          }}
        >
          <button
            type="button"
            onClick={jumpToViewDiet}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.38rem 0.85rem',
              borderRadius: '999px',
              background: 'var(--cta-bg)',
              color: 'var(--cta-text)',
              fontSize: '0.78rem',
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            <ClipboardCheck size={14} /> View Diet ({dietTray.length})
          </button>

          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            <strong style={{ color: 'var(--text-main)' }}>{trayCalories}</strong> kcal ·{' '}
            <strong style={{ color: 'var(--accent-primary)' }}>{trayProtein}g</strong> P
          </span>

          <button
            type="button"
            onClick={handleSaveDiet}
            className="btn-secondary"
            style={{
              padding: '0.35rem 0.72rem',
              fontSize: '0.75rem',
              whiteSpace: 'nowrap',
              background: dietSavedConfirm ? 'var(--accent-primary)' : 'var(--glass-bg)',
              color: dietSavedConfirm ? '#ffffff' : 'var(--text-main)',
            }}
          >
            {dietSavedConfirm ? 'Saved ✓' : 'Save Diet'}
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="btn-secondary"
            style={{ padding: '0.35rem 0.72rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
          >
            PDF
          </button>
        </div>
      )}

      <style>{`
        .food-library-layout {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 1.75rem;
          align-items: start;
        }
        @media (max-width: 1120px) {
          .food-library-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

const FoodCard = ({
  food,
  inrFactor,
  isSelected,
  inDiet,
  onClick,
  onQuickAdd,
  viewMode,
}: {
  food: FoodItem;
  inrFactor: number;
  isSelected: boolean;
  inDiet: boolean;
  onClick: () => void;
  onQuickAdd: (e: React.MouseEvent) => void;
  viewMode: 'grid' | 'list';
}) => (
  <div
    onClick={onClick}
    className="card"
    style={{
      padding: viewMode === 'grid' ? '1.05rem' : '0.85rem 1.2rem',
      cursor: 'pointer',
      borderColor: inDiet
        ? 'var(--accent-primary)'
        : isSelected
        ? 'var(--border-focus)'
        : 'var(--border-subtle)',
      display: 'flex',
      flexDirection: viewMode === 'grid' ? 'column' : 'row',
      alignItems: viewMode === 'grid' ? 'stretch' : 'center',
      gap: '0.85rem',
    }}
  >
    <div
      style={{
        width: viewMode === 'grid' ? '100%' : '64px',
        height: viewMode === 'grid' ? '128px' : '64px',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
        background: 'var(--bg-surface-elevated)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <img
        src={food.imageUrl}
        alt={food.name}
        loading="lazy"
        decoding="async"
        onError={(e) => handleFoodPhotoError(e, food.name, food.category)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      {food.isHighProtein && viewMode === 'grid' && (
        <span
          className="editorial-badge"
          style={{
            position: 'absolute',
            top: '0.45rem',
            left: '0.45rem',
            background: 'var(--accent-primary)',
            color: '#ffffff',
            fontSize: '0.62rem',
          }}
        >
          High Protein
        </span>
      )}
      {inDiet && viewMode === 'grid' && (
        <span
          className="editorial-badge"
          style={{
            position: 'absolute',
            top: '0.45rem',
            right: '0.45rem',
            background: 'var(--cta-bg)',
            color: 'var(--cta-text)',
            fontSize: '0.62rem',
          }}
        >
          <Check size={10} /> In My Diet
        </span>
      )}
    </div>

    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
        <span style={{ fontSize: '0.66rem', color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
          {food.category} · {food.dietType}
        </span>
        <span className="tabular-nums" style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-main)' }}>
          {formatInrPer100(food.priceInrPer100g, inrFactor, food.isLiquid)}
        </span>
      </div>
      <h3
        style={{
          fontSize: '1rem',
          fontWeight: 700,
          margin: '0.15rem 0 0.25rem',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {food.name}
      </h3>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{food.servingSize}</span>
        {food.isHighProtein && viewMode === 'list' && (
          <span
            className="editorial-badge"
            style={{ background: 'var(--bg-tint)', color: 'var(--accent-primary)', fontSize: '0.62rem' }}
          >
            High Protein
          </span>
        )}
        {inDiet && viewMode === 'list' && (
          <span
            className="editorial-badge"
            style={{ background: 'var(--cta-bg)', color: 'var(--cta-text)', fontSize: '0.62rem' }}
          >
            <Check size={10} /> In My Diet
          </span>
        )}
      </div>
    </div>

    <div
      className="tabular-nums"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '0.4rem',
        paddingTop: viewMode === 'grid' ? '0.6rem' : 0,
        borderTop: viewMode === 'grid' ? '1px solid var(--border-subtle)' : 'none',
        minWidth: viewMode === 'grid' ? 'auto' : '240px',
      }}
    >
      <MacroMini label="KCAL" value={food.calories} />
      <MacroMini label="PRO" value={food.protein} color="var(--accent-primary)" />
      <MacroMini label="CARB" value={food.carbs} color="var(--accent-secondary)" />
      <MacroMini label="FAT" value={food.fats} color="var(--accent-amber)" />
    </div>

    <button
      type="button"
      onClick={onQuickAdd}
      className="btn-secondary"
      style={{
        padding: '0.42rem 0.75rem',
        fontSize: '0.75rem',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.3rem',
        background: inDiet ? 'var(--accent-primary)' : 'var(--glass-bg)',
        color: inDiet ? '#ffffff' : 'var(--text-main)',
        borderColor: inDiet ? 'var(--accent-primary)' : 'var(--border-subtle)',
      }}
    >
      {inDiet ? (
        <>
          <Check size={13} /> In My Diet · Remove
        </>
      ) : (
        <>
          <Plus size={13} /> Add to Diet Plan
        </>
      )}
    </button>
  </div>
);

const MacroMini = ({ label, value, color }: any) => (
  <div style={{ textAlign: 'center' }}>
    <p style={{ fontSize: '0.58rem', color: 'var(--text-dim)', fontWeight: 700 }}>{label}</p>
    <p style={{ fontWeight: 700, fontSize: '0.82rem', color: color || 'var(--text-main)' }}>
      {formatValue(value, label === 'KCAL' ? '' : 'g')}
    </p>
  </div>
);

const NutritionStat = ({ label, value, unit, icon, color }: any) => (
  <div
    style={{
      padding: '0.7rem 0.85rem',
      background: 'var(--bg-surface)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-subtle)',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-dim)', marginBottom: '0.2rem' }}>
      <span style={{ color }}>{icon}</span>
      <span style={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase' }}>{label}</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}>
      <span style={{ fontSize: '1.15rem', fontWeight: 700 }}>{formatValue(value)}</span>
      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{unit}</span>
    </div>
  </div>
);

const MicroDetail = ({ label, value, unit }: any) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
    <span style={{ color: 'var(--text-muted)' }}>{label}</span>
    <span style={{ fontWeight: 700 }}>
      {formatValue(value)} <span style={{ color: 'var(--text-dim)', fontWeight: 500 }}>{unit}</span>
    </span>
  </div>
);

const selectBoxStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.5rem',
  alignItems: 'center',
  padding: '0 0.85rem',
  borderRadius: 'var(--radius-md)',
  minHeight: '44px',
};

const nativeSelectStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  outline: 'none',
  fontSize: '0.86rem',
  fontWeight: 600,
};

export default FoodLibrary;
