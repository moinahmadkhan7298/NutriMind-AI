import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  ChevronRight,
  ChevronLeft,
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
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { ThemeToggle } from '../components/ThemeToggle';
import { foodDatabase, FoodItem } from '../data/food-database';
import { useAuth } from '../hooks/useAuth';
import { LoadingScreen } from '../components/ProtectedRoute';
import {
  formatInrPer100,
  getInrRateAdjustment,
  InrRateStatus,
} from '../utils/inrPricing';

const slots = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Mid-Day / Snack' },
];

const PAGE_SIZE = 48;

type SortOption = 'default' | 'protein-desc' | 'calories-asc' | 'fiber-desc' | 'calcium-desc' | 'price-asc';
type GoalFilter = 'All' | 'High Protein' | 'Muscle Gain' | 'Fat Loss' | 'Senior Friendly';

const formatValue = (value: any, unit: string = '') => {
  if (value === undefined || value === null || isNaN(Number(value))) return 'N/A';
  const num = Number(value);
  const formatted = num % 1 === 0 ? num : num.toFixed(1);
  return `${formatted}${unit}`;
};

const getFallbackImage = (name: string, category: string): string => {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  const shortCat = category.split('&')[0].trim().slice(0, 16);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180">
    <rect width="240" height="180" rx="14" fill="#1F6F54" fill-opacity="0.1"/>
    <circle cx="120" cy="74" r="32" fill="#1F6F54" fill-opacity="0.18"/>
    <text x="120" y="82" text-anchor="middle" fill="#1F6F54" font-family="Inter, sans-serif" font-size="21" font-weight="700">${initials}</text>
    <text x="120" y="136" text-anchor="middle" fill="#5C5A55" font-family="Inter, sans-serif" font-size="11" font-weight="600">${shortCat}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const FoodImage = ({
  src,
  alt,
  category,
  style,
}: {
  src: string;
  alt: string;
  category: string;
  style?: React.CSSProperties;
}) => {
  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const imgEl = e.currentTarget;
    imgEl.onerror = null;
    imgEl.src = getFallbackImage(alt, category);
  };

  return (
    <img
      src={src || getFallbackImage(alt, category)}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={handleError}
      style={{
        objectFit: 'contain',
        ...style,
      }}
    />
  );
};

const FoodLibrary = () => {
  const { user, isLoading, integrateFood, logQuickEntry } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [goalFilter, setGoalFilter] = useState<GoalFilter>('All');
  const [highProteinOnly, setHighProteinOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [page, setPage] = useState(1);
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showIntegrateModal, setShowIntegrateModal] = useState(false);
  const [actionFeedback, setActionFeedback] = useState('');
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
  }, [search, category, highProteinOnly, goalFilter, sortBy]);

  // Reset to page 1 when filters/search change
  useEffect(() => {
    setPage(1);
  }, [search, category, highProteinOnly, goalFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredFoods.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedFoods = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredFoods.slice(start, start + PAGE_SIZE);
  }, [filteredFoods, safePage]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const notify = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => setActionFeedback(''), 2600);
  };

  const handleIntegrate = (slot: string) => {
    if (!selectedFood) return;
    integrateFood(selectedFood, slot as any);
    setShowIntegrateModal(false);
    notify(`Added "${selectedFood.name}" to ${slot}`);
  };

  const handleQuickAdd = (food: FoodItem, e: React.MouseEvent) => {
    e.stopPropagation();
    integrateFood(food, 'lunch');
    notify(`Added "${food.name}" to Diet Plan`);
  };

  return (
    <div className="app-shell">
      <Sidebar active="library" />

      <main className="app-main" style={{ display: 'flex', flexDirection: 'column' }}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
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
              USDA & IFCT Reference Foods · Prices in INR (₹)
            </p>
            <h1 style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)', fontWeight: 700 }}>
              Food Library
            </h1>
            <p className="tabular-nums" style={{ color: 'var(--text-muted)', fontSize: '0.94rem', marginTop: '0.2rem' }}>
              {filteredFoods.length.toLocaleString('en-IN')} matching items (of {foodDatabase.length.toLocaleString('en-IN')} daily foods) · Per 100g / 100ml · Market index:{' '}
              {inrRate.source === 'live' ? 'Live FX' : inrRate.source === 'cached' ? 'Cached FX' : 'INR Baseline'}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                display: 'inline-flex',
                gap: '0.25rem',
                background: 'var(--bg-card)',
                padding: '0.25rem',
                borderRadius: '999px',
                border: '1px solid var(--border-subtle)',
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

        {/* Search & Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.9rem' }}>
          <div style={{ flex: '1 1 250px', position: 'relative' }}>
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
              placeholder="Search 5,900 everyday foods (e.g. Grilled Chicken Breast, Moong Dal, Paneer, Roti)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '0.78rem 1rem 0.78rem 2.75rem',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.92rem',
                outline: 'none',
              }}
            />
          </div>

          <div style={selectBoxStyle}>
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

          <div style={selectBoxStyle}>
            <ArrowUpDown size={15} color="var(--text-dim)" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort foods"
              style={nativeSelectStyle}
            >
              <option value="default">Sort: Default</option>
              <option value="protein-desc">Sort by Highest Protein</option>
              <option value="calories-asc">Sort by Lowest Calories</option>
              <option value="fiber-desc">Sort by Highest Fiber</option>
              <option value="calcium-desc">Sort by Highest Calcium</option>
              <option value="price-asc">Sort by Lowest ₹/100g</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setHighProteinOnly((prev) => !prev)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0 1rem',
              minHeight: '44px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid',
              borderColor: highProteinOnly ? 'var(--cta-bg)' : 'var(--border-subtle)',
              background: highProteinOnly ? 'var(--cta-bg)' : 'var(--bg-card)',
              color: highProteinOnly ? 'var(--cta-text)' : 'var(--text-main)',
              fontWeight: 600,
              fontSize: '0.85rem',
            }}
          >
            <Dumbbell size={15} />
            High Protein
          </button>
        </div>

        {/* Goal Fit Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {(['All', 'High Protein', 'Muscle Gain', 'Fat Loss', 'Senior Friendly'] as GoalFilter[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGoalFilter(g)}
              style={{
                padding: '0.4rem 0.9rem',
                borderRadius: '999px',
                fontSize: '0.78rem',
                fontWeight: 600,
                background: goalFilter === g ? 'var(--cta-bg)' : 'var(--bg-card)',
                color: goalFilter === g ? 'var(--cta-text)' : 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {g}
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
            {pagedFoods.length === 0 ? (
              <div className="card" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No foods match your current filters.
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: viewMode === 'grid' ? 'grid' : 'flex',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(245px, 1fr))',
                    flexDirection: 'column',
                    gap: '1rem',
                  }}
                >
                  {pagedFoods.map((food) => (
                    <FoodCard
                      key={food.id}
                      food={food}
                      inrFactor={inrRate.factor}
                      isSelected={selectedFood?.id === food.id}
                      onClick={() => setSelectedFood(food)}
                      onQuickAdd={(e) => handleQuickAdd(food, e)}
                      viewMode={viewMode}
                    />
                  ))}
                </div>

                {/* Pagination Bar */}
                {totalPages > 1 && (
                  <div
                    className="card tabular-nums"
                    style={{
                      marginTop: '1.35rem',
                      padding: '0.85rem 1.2rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> · Showing{' '}
                      {((safePage - 1) * PAGE_SIZE + 1).toLocaleString('en-IN')}–
                      {Math.min(safePage * PAGE_SIZE, filteredFoods.length).toLocaleString('en-IN')} of{' '}
                      {filteredFoods.length.toLocaleString('en-IN')} items
                    </span>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={safePage <= 1}
                        onClick={() => {
                          setPage((p) => Math.max(1, p - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', opacity: safePage <= 1 ? 0.45 : 1 }}
                      >
                        <ChevronLeft size={14} /> Previous
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={safePage >= totalPages}
                        onClick={() => {
                          setPage((p) => Math.min(totalPages, p + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', opacity: safePage >= totalPages ? 0.45 : 1 }}
                      >
                        Next <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </>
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
                    padding: '1.75rem',
                    borderColor: 'var(--border-focus)',
                    boxShadow: 'var(--shadow-md)',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '165px',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      marginBottom: '1.25rem',
                      position: 'relative',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FoodImage
                      src={selectedFood.imageUrl}
                      alt={selectedFood.name}
                      category={selectedFood.category}
                      style={{ width: '85%', height: '85%' }}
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
                        <IndianRupee size={13} /> Est. Cost (INR)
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
  onClick,
  onQuickAdd,
  viewMode,
}: {
  food: FoodItem;
  inrFactor: number;
  isSelected: boolean;
  onClick: () => void;
  onQuickAdd: (e: React.MouseEvent) => void;
  viewMode: 'grid' | 'list';
}) => (
  <div
    onClick={onClick}
    className="card"
    style={{
      padding: viewMode === 'grid' ? '1.1rem' : '0.85rem 1.2rem',
      cursor: 'pointer',
      borderColor: isSelected ? 'var(--border-focus)' : 'var(--border-subtle)',
      display: 'flex',
      flexDirection: viewMode === 'grid' ? 'column' : 'row',
      alignItems: viewMode === 'grid' ? 'stretch' : 'center',
      gap: '0.85rem',
    }}
  >
    <div
      style={{
        width: viewMode === 'grid' ? '100%' : '56px',
        height: viewMode === 'grid' ? '118px' : '56px',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <FoodImage
        src={food.imageUrl}
        alt={food.name}
        category={food.category}
        style={{ width: '80%', height: '80%' }}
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
    </div>

    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
        <span style={{ fontSize: '0.66rem', color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
          {food.category}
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
      }}
    >
      <Plus size={13} /> Add to Diet Plan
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
  background: 'var(--bg-card)',
  padding: '0 0.85rem',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border-subtle)',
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
