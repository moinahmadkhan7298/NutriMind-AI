import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, ChevronRight, Info, Plus, Activity, Zap, Flame, Grid, List, Tag, ShieldCheck, Database, DollarSign, Scale } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { foodDatabase } from '../data/food-database';
import { useAuth } from '../hooks/useAuth';
import { LoadingScreen } from '../components/ProtectedRoute';

const slots = [
  { id: 'breakfast', label: 'Breakfast Slot' },
  { id: 'lunch', label: 'Lunch Slot' },
  { id: 'dinner', label: 'Dinner Slot' },
  { id: 'snack', label: 'Snack Slot' }
];

// Utility for formatting numeric values with fallbacks
const formatValue = (value: any, unit: string = '') => {
  if (value === undefined || value === null || isNaN(Number(value))) return 'N/A';
  const num = Number(value);
  const formatted = num % 1 === 0 ? num : num.toFixed(1);
  return `${formatted}${unit}`;
};

const FoodLibrary = () => {
  const { user, isLoading, integrateFood } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedFood, setSelectedFood] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showIntegrateModal, setShowIntegrateModal] = useState(false);
  const [integrationSuccess, setIntegrationSuccess] = useState(false);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const handleIntegrate = (slot: string) => {
    integrateFood(selectedFood, slot as any);
    setShowIntegrateModal(false);
    setIntegrationSuccess(true);
    setTimeout(() => setIntegrationSuccess(false), 3000);
  };

  const categories = ['All', ...new Set(foodDatabase.map(f => f.category))];

  const filteredFoods = useMemo(() => {
    return foodDatabase.filter(food => {
      if (!food) return false;
      const searchLower = search.toLowerCase();
      const nameMatches = (food.name || '').toLowerCase().includes(searchLower);
      const tagMatches = Array.isArray(food.tags) && food.tags.some((t: string) => (t || '').toLowerCase().includes(searchLower));
      
      const matchesSearch = nameMatches || tagMatches;
      const matchesCategory = category === 'All' || food.category === category;
      return matchesSearch && matchesCategory;
    }).slice(0, 100); 
  }, [search, category]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <Sidebar active="library" />
      
      <main style={{ flex: 1, padding: '3rem', display: 'flex', gap: '3rem', overflow: 'hidden' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <header style={{ marginBottom: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-primary)', marginBottom: '1rem' }}>
                <Database size={24} />
                <span style={{ fontSize: '0.875rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Metabolic Directory V3.1</span>
              </div>
              <h1 style={{ fontSize: '3rem', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1 }}>Nutritional Matrix</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '0.5rem' }}>Indexing {foodDatabase.length} unique metabolic entries with high-fidelity records.</p>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.4rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
              <button onClick={() => setViewMode('grid')} style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: viewMode === 'grid' ? 'var(--accent-primary)' : 'transparent', color: viewMode === 'grid' ? 'white' : 'var(--text-dim)', cursor: 'pointer' }}><Grid size={18} /></button>
              <button onClick={() => setViewMode('list')} style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: viewMode === 'list' ? 'var(--accent-primary)' : 'transparent', color: viewMode === 'list' ? 'white' : 'var(--text-dim)', cursor: 'pointer' }}><List size={18} /></button>
            </div>
          </header>

          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '2.5rem' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} size={20} />
              <input 
                type="text" 
                placeholder="Search across 1,200+ unique metabolic signatures..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '100%', padding: '1.25rem 1.25rem 1.25rem 4rem', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', color: 'white', fontSize: '1.1rem', outline: 'none', transition: '0.3s' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: 'var(--bg-surface)', padding: '0 1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
              <Filter size={20} color="var(--text-dim)" />
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', outline: 'none', fontSize: '1rem', fontWeight: 600, height: '100%' }}>
                {categories.map(cat => <option key={cat} value={cat} style={{ background: 'var(--bg-surface)', color: 'white' }}>{cat}</option>)}
              </select>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', paddingRight: '1rem' }} className="custom-scrollbar">
            <div style={{ display: viewMode === 'grid' ? 'grid' : 'flex', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', flexDirection: 'column', gap: '1.5rem' }}>
              {filteredFoods.map(food => (
                <FoodCard key={food.id} food={food} isSelected={selectedFood?.id === food.id} onClick={() => setSelectedFood(food)} viewMode={viewMode} />
              ))}
            </div>
          </div>
        </div>

        <div style={{ width: '440px', flexShrink: 0 }}>
          <AnimatePresence mode="wait">
            {selectedFood ? (
              <motion.div 
                key={selectedFood.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="card" 
                style={{ position: 'sticky', top: '0', padding: '2.5rem', minHeight: '700px', display: 'flex', flexDirection: 'column', border: '1px solid var(--accent-primary)', boxShadow: '0 0 40px var(--accent-glow)' }}
              >
                <div style={{ marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 800, textTransform: 'uppercase' }}>{selectedFood.category}</span>
                    {selectedFood.verified && <ShieldCheck size={20} color="var(--success)" />}
                  </div>
                  <h2 style={{ fontSize: '2rem', fontWeight: 900, lineHeight: 1.1, marginBottom: '1rem' }}>{selectedFood.name}</h2>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {selectedFood.tags.map((t: string) => (
                      <span key={t} style={{ fontSize: '0.6rem', padding: '0.2rem 0.6rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent-primary)', borderRadius: '4px', fontWeight: 700, textTransform: 'uppercase' }}>{t}</span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2.5rem' }}>
                  <NutritionStat label="Calories" value={selectedFood.calories} unit="kcal" icon={<Flame size={18} />} color="var(--warning)" />
                  <NutritionStat label="Protein" value={selectedFood.protein} unit="g" icon={<Activity size={18} />} color="var(--accent-primary)" />
                  <NutritionStat label="Carbohydrates" value={selectedFood.carbs} unit="g" icon={<Zap size={18} />} color="var(--accent-secondary)" />
                  <NutritionStat label="Fats" value={selectedFood.fats} unit="g" icon={<Activity size={18} />} color="var(--success)" />
                </div>

                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.05em', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>Micronutrient Analysis</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <MicroDetail label="Dietary Fiber" value={selectedFood.fiber} unit="g" />
                    <MicroDetail label="Sugars" value={selectedFood.sugars} unit="g" />
                    <MicroDetail label="Sodium" value={selectedFood.sodium} unit="mg" />
                    <MicroDetail label="Potassium" value={selectedFood.potassium} unit="mg" />
                    <MicroDetail label="Calcium" value={selectedFood.calcium} unit="mg" />
                    <MicroDetail label="Iron" value={selectedFood.iron} unit="mg" />
                  </div>

                  <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><Scale size={14} /> Serving Size</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>{selectedFood.servingSize || '100g'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><DollarSign size={14} /> Market Price</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--success)' }}>{selectedFood.marketPrice || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setShowIntegrateModal(true)}
                  className="btn-primary" 
                  style={{ width: '100%', marginTop: '2.5rem', padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', fontSize: '1.1rem', fontWeight: 700 }}
                >
                  <Plus size={24} /> INTEGRATE TO METABOLIC PLAN
                </button>

                <AnimatePresence>
                  {integrationSuccess && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--success)', color: 'white', borderRadius: 'var(--radius-md)', textAlign: 'center', fontWeight: 700, fontSize: '0.875rem' }}
                    >
                      Signature Integrated Successfully
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <div className="card" style={{ height: '700px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', borderStyle: 'dashed', background: 'transparent', opacity: 0.6 }}>
                <div style={{ padding: '3rem', background: 'rgba(255,255,255,0.02)', borderRadius: '50%', marginBottom: '2rem' }}>
                  <Info size={80} color="var(--text-dim)" />
                </div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Input Required</h3>
                <p style={{ color: 'var(--text-muted)', maxWidth: '280px', fontSize: '1.1rem', lineHeight: 1.6 }}>Select a food signature to initialize depth-profile analysis.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Integration Modal */}
      <AnimatePresence>
        {showIntegrateModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', backdropFilter: 'blur(10px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="card" 
              style={{ width: '100%', maxWidth: '400px', padding: '2.5rem', border: '1px solid var(--accent-primary)', boxShadow: '0 0 50px var(--accent-glow)', background: '#121212' }}
            >
              <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '0.5rem', color: 'white' }}>Select Metabolic Slot</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Assigning "{selectedFood.name}" to your architecture.</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {slots.map(slot => (
                  <button
                    key={slot.id}
                    onClick={() => handleIntegrate(slot.id)}
                    style={{ padding: '1.25rem', background: '#1a1a1a', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', color: 'white', fontWeight: 700, textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: '0.3s' }}
                    className="hover-primary"
                  >
                    {slot.label}
                    <ChevronRight size={18} />
                  </button>
                ))}
              </div>
              
              <button 
                onClick={() => setShowIntegrateModal(false)}
                style={{ width: '100%', marginTop: '1.5rem', padding: '1rem', background: 'transparent', border: 'none', color: 'var(--text-dim)', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel Initialization
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const FoodCard = ({ food, isSelected, onClick, viewMode }: any) => (
  <motion.div 
    whileHover={{ y: -5, borderColor: 'var(--accent-primary)' }}
    onClick={onClick}
    className="card" 
    style={{ 
      padding: viewMode === 'grid' ? '1.5rem' : '1rem 2rem', 
      cursor: 'pointer',
      border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
      background: isSelected ? 'rgba(59, 130, 246, 0.03)' : 'var(--bg-surface)',
      display: 'flex',
      flexDirection: viewMode === 'grid' ? 'column' : 'row',
      alignItems: viewMode === 'grid' ? 'stretch' : 'center',
      gap: '1.25rem',
      boxShadow: isSelected ? '0 10px 30px -10px var(--accent-glow)' : 'none'
    }}
  >
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '0.65rem', color: 'var(--accent-primary)', fontWeight: 800, textTransform: 'uppercase' }}>{food.category}</span>
        {food.verified && <ShieldCheck size={14} color="var(--success)" />}
      </div>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.5rem' }}>{food.name}</h3>
      <div style={{ display: 'flex', gap: '0.4rem' }}>
        <span style={{ fontSize: '0.6rem', padding: '0.2rem 0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', color: 'var(--text-dim)' }}>{food.servingSize}</span>
      </div>
    </div>
    
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', minWidth: viewMode === 'grid' ? 'none' : '280px' }}>
      <MacroMini label="CAL" value={food.calories} />
      <MacroMini label="PRO" value={food.protein} color="var(--accent-primary)" />
      <MacroMini label="CARB" value={food.carbs} color="var(--accent-secondary)" />
    </div>
    
    {viewMode === 'grid' && (
      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)' }}>{food.marketPrice}</span>
        <ChevronRight size={18} color="var(--text-dim)" />
      </div>
    )}
  </motion.div>
);

const MacroMini = ({ label, value, color }: any) => (
  <div style={{ textAlign: 'center' }}>
    <p style={{ fontSize: '0.6rem', color: 'var(--text-dim)', fontWeight: 800, marginBottom: '0.1rem' }}>{label}</p>
    <p style={{ fontWeight: 800, fontSize: '0.9rem', color: color || 'white' }}>{formatValue(value, label === 'CAL' ? '' : 'g')}</p>
  </div>
);

const NutritionStat = ({ label, value, unit, icon, color }: any) => (
  <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-dim)', marginBottom: '0.4rem' }}>
      <div style={{ color: color }}>{icon}</div>
      <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase' }}>{label}</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}>
      <span style={{ fontSize: '1.4rem', fontWeight: 900 }}>{formatValue(value)}</span>
      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', fontWeight: 600 }}>{unit}</span>
    </div>
  </div>
);

const MicroDetail = ({ label, value, unit }: any) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500 }}>{label}</span>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem' }}>
      <span style={{ fontWeight: 800, fontSize: '0.95rem' }}>{formatValue(value)}</span>
      <span style={{ color: 'var(--text-dim)', fontSize: '0.7rem', fontWeight: 600 }}>{unit}</span>
    </div>
  </div>
);

export default FoodLibrary;
