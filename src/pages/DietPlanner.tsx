import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash2, 
  Download, 
  Share2, 
  RefreshCw, 
  ChevronRight, 
  ChevronDown,
  CheckCircle,
  Brain,
  ShoppingBag,
  Flame,
  Activity,
  Zap,
  Info,
  Archive,
  ArrowRight
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth, UserProfile } from '../hooks/useAuth';
import { calculateTargets } from '../utils/calculations';
import { LoadingScreen } from '../components/ProtectedRoute';
import { exportPlanToPDF } from '../utils/pdfGenerator';

const goals = [
  'Muscle gain', 'Muscle loss', 'Weight gain', 'Weight loss', 'Maintenance', 'General wellness'
];

const DietPlanner = () => {
  const { user, isLoading, currentPlan, generatePlan, updateProfile, removeFromPlan } = useAuth();
  const [activeGoal, setActiveGoal] = useState<UserProfile['goal']>(user?.goal || 'Muscle gain');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [expandedSlots, setExpandedSlots] = useState<string[]>(['breakfast', 'lunch', 'dinner', 'snack']);
  
  const inventoryRef = useRef<HTMLDivElement>(null);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const targets = useMemo(() => {
    if (!user) return null;
    return calculateTargets({ ...user, goal: activeGoal as any });
  }, [user, activeGoal]);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      generatePlan();
      setIsGenerating(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 2000);
  };

  const handleExport = () => {
    if (currentPlan && user) {
      const insight = `Your current inventory is ${totals.cal < (currentPlan?.targetCalories || 0) ? 'below' : 'on track'} with your metabolic target. Integrate more complex carbs if energy levels dip.`;
      exportPlanToPDF(user, currentPlan, insight);
    }
  };

  const scrollToInventory = () => {
    inventoryRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleSlot = (slot: string) => {
    setExpandedSlots(prev => 
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
    );
  };

  const totals = useMemo(() => {
    if (!currentPlan) return { cal: 0, p: 0, c: 0, f: 0 };
    
    let cal = 0, p = 0, c = 0, f = 0;

    Object.values(currentPlan.meals || {}).forEach((slotItems: any) => {
      // Robust check: Ensure slotItems is an array (V3.1+) or handle object (V3.0)
      if (Array.isArray(slotItems)) {
        slotItems.forEach(item => {
          if (item) {
            cal += item.calories || 0;
            p += item.protein || 0;
            c += item.carbs || 0;
            f += item.fats || 0;
          }
        });
      } else if (slotItems && typeof slotItems === 'object') {
        // Fallback for legacy single-item slots
        cal += slotItems.calories || 0;
        p += slotItems.protein || 0;
        c += slotItems.carbs || 0;
        f += slotItems.fats || 0;
      }
    });

    return { cal: Math.round(cal), p: Math.round(p), c: Math.round(c), f: Math.round(f) };
  }, [currentPlan]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <Sidebar active="planner" />
      
      <main style={{ flex: 1, padding: '0', display: 'flex', flexDirection: 'column' }}>
        {/* Sticky Header */}
        <header style={{ 
          position: 'sticky', 
          top: 0, 
          zIndex: 100, 
          background: 'rgba(10, 10, 10, 0.8)', 
          backdropFilter: 'blur(20px)', 
          padding: '1.5rem 3rem', 
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div>
              <h1 style={{ fontSize: '1.25rem', fontWeight: 900, letterSpacing: '-0.02em' }}>Metabolic Architect</h1>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Precision V3.1 Signature System</p>
            </div>
            <div style={{ height: '24px', width: '1px', background: 'var(--border-subtle)' }} />
            <button onClick={scrollToInventory} style={{ fontSize: '0.875rem', color: 'var(--accent-primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'transparent', border: 'none', cursor: 'pointer' }}>
              <Archive size={16} /> View Inventory
            </button>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              onClick={handleExport} 
              className="btn-primary" 
              disabled={!currentPlan}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--success)', border: 'none', opacity: !currentPlan ? 0.5 : 1, padding: '0.75rem 1.5rem' }}
            >
              <Download size={18} /> Export PDF
            </button>
          </div>
        </header>

        <div style={{ padding: '3rem' }}>
          <header style={{ marginBottom: '3rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--accent-primary)', marginBottom: '0.75rem' }}>
              <Brain size={20} />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Intelligence Layer</span>
            </div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-0.02em' }}>Dietary Architecture</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Generating and managing your metabolic inventory based on biometrics.</p>
          </header>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem', overflowX: 'auto', paddingBottom: '1rem' }} className="custom-scrollbar">
            {goals.map(goal => (
              <button
                key={goal}
                onClick={() => {
                  setActiveGoal(goal as any);
                  updateProfile({ goal: goal as any });
                }}
                style={{
                  padding: '0.75rem 1.5rem',
                  borderRadius: '100px',
                  whiteSpace: 'nowrap',
                  background: activeGoal === goal ? 'var(--accent-primary)' : 'var(--bg-surface)',
                  border: '1px solid',
                  borderColor: activeGoal === goal ? 'var(--accent-primary)' : 'var(--border-subtle)',
                  color: activeGoal === goal ? 'white' : 'var(--text-muted)',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  transition: '0.3s'
                }}
              >
                {goal}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {showSuccess && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                style={{ padding: '1rem 2rem', background: 'var(--success)', color: 'white', borderRadius: 'var(--radius-md)', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700 }}
              >
                <CheckCircle size={20} /> New Precision Plan Architected Successfully
              </motion.div>
            )}
          </AnimatePresence>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '3rem', alignItems: 'start' }}>
            {/* Main Planner Area */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 900 }}>Operational Plan</h3>
                {!currentPlan && (
                  <button onClick={handleGenerate} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <RefreshCw size={18} /> Initialize Intelligence
                  </button>
                )}
              </div>

              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-subtle)' }}
                  >
                    <div className="ai-loader" />
                    <p style={{ marginTop: '2rem', color: 'var(--accent-primary)', fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.05em' }}>MAPPING BIOMETRICS...</p>
                  </motion.div>
                ) : currentPlan ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <MacroOverview totals={totals} targets={currentPlan} />
                    
                    <div ref={inventoryRef} style={{ marginTop: '2rem' }}>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '2rem' }}>Meal Inventory</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <InventorySlot 
                          label="Breakfast" 
                          items={currentPlan.meals?.breakfast || []} 
                          isExpanded={expandedSlots.includes('breakfast')} 
                          onToggle={() => toggleSlot('breakfast')}
                          onRemove={(id: string) => removeFromPlan('breakfast', id)}
                        />
                        <InventorySlot 
                          label="Lunch" 
                          items={currentPlan.meals?.lunch || []} 
                          isExpanded={expandedSlots.includes('lunch')} 
                          onToggle={() => toggleSlot('lunch')}
                          onRemove={(id: string) => removeFromPlan('lunch', id)}
                        />
                        <InventorySlot 
                          label="Dinner" 
                          items={currentPlan.meals?.dinner || []} 
                          isExpanded={expandedSlots.includes('dinner')} 
                          onToggle={() => toggleSlot('dinner')}
                          onRemove={(id: string) => removeFromPlan('dinner', id)}
                        />
                        <InventorySlot 
                          label="Snack" 
                          items={currentPlan.meals?.snack || []} 
                          isExpanded={expandedSlots.includes('snack')} 
                          onToggle={() => toggleSlot('snack')}
                          onRemove={(id: string) => removeFromPlan('snack', id)}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed var(--border-subtle)', borderRadius: 'var(--radius-xl)', background: 'rgba(255,255,255,0.01)' }}>
                    <Brain size={64} color="var(--text-dim)" style={{ marginBottom: '1.5rem' }} />
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>No Plan Active</h3>
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', maxWidth: '350px' }}>Generate a plan or integrate foods from the library to build your inventory.</p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Sidebar Stats & Insights */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', position: 'sticky', top: '100px' }}>
              <div className="card" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <ShoppingBag size={20} color="var(--success)" /> Grocery Inventory
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {(currentPlan?.groceryList || []).slice(0, 8).map((item, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      <div style={{ width: '16px', height: '16px', border: '1px solid var(--border-subtle)', borderRadius: '4px', flexShrink: 0 }} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item}</span>
                    </div>
                  ))}
                  {(!currentPlan || currentPlan.groceryList.length === 0) && (
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-dim)' }}>No items mapped yet.</p>
                  )}
                </div>
              </div>

              <div className="card" style={{ padding: '2rem', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid var(--accent-glow)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--accent-primary)' }}>
                  <Info size={18} />
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase' }}>AI Insight</span>
                </div>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-muted)' }}>
                  Your current inventory is **{totals.cal < (currentPlan?.targetCalories || 0) ? 'below' : 'on track'}** with your metabolic target. Integrate more complex carbs if energy levels dip.
                </p>
              </div>
              
              {currentPlan && (
                <button onClick={handleGenerate} style={{ width: '100%', padding: '1.25rem', background: 'transparent', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', color: 'white', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                  <RefreshCw size={18} /> Regenerate Plan
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .ai-loader {
          width: 60px; height: 60px;
          border: 4px solid var(--accent-glow);
          border-top: 4px solid var(--accent-primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .custom-scrollbar::-webkit-scrollbar { height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--border-subtle); border-radius: 10px; }
      `}} />
    </div>
  );
};

const MacroOverview = ({ totals, targets }: any) => (
  <div className="card" style={{ padding: '2rem', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
    <StatBox label="Calories" value={totals.cal} target={targets.targetCalories} unit="kcal" color="var(--warning)" />
    <StatBox label="Protein" value={totals.p} target={targets.targetProtein} unit="g" color="var(--accent-primary)" />
    <StatBox label="Carbs" value={totals.c} target={targets.targetCarbs} unit="g" color="var(--accent-secondary)" />
    <StatBox label="Fats" value={totals.f} target={targets.targetFats} unit="g" color="var(--success)" />
  </div>
);

const StatBox = ({ label, value, target, unit, color }: any) => (
  <div>
    <p style={{ fontSize: '0.65rem', color: 'var(--text-dim)', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.5rem' }}>{label}</p>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '0.5rem' }}>
      <span style={{ fontSize: '1.25rem', fontWeight: 900 }}>{value}</span>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>/ {target}{unit}</span>
    </div>
    <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '100px', overflow: 'hidden' }}>
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${Math.min((value/target)*100, 100)}%` }}
        style={{ height: '100%', background: color }} 
      />
    </div>
  </div>
);

const InventorySlot = ({ label, items, isExpanded, onToggle, onRemove }: any) => (
  <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
    <div 
      onClick={onToggle}
      style={{ padding: '1.5rem 2rem', background: 'rgba(255,255,255,0.02)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <h4 style={{ fontSize: '1.1rem', fontWeight: 900 }}>{label}</h4>
        <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', background: 'var(--bg-main)', borderRadius: '100px', color: 'var(--text-dim)' }}>{items.length} Items</span>
      </div>
      {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
    </div>
    
    <AnimatePresence>
      {isExpanded && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: 'auto' }}
          exit={{ height: 0 }}
          style={{ overflow: 'hidden' }}
        >
          <div style={{ padding: '1rem 2rem 2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {!items || (Array.isArray(items) && items.length === 0) ? (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem', textAlign: 'center', padding: '2rem' }}>No meals assigned to this slot.</p>
            ) : (
              (Array.isArray(items) ? items : [items]).map((item: any) => {
                if (!item) return null;
                return (
                  <div key={item.id || Math.random()} style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                        <Activity size={18} />
                      </div>
                      <div>
                        <h5 style={{ fontWeight: 800, fontSize: '1rem' }}>{item.name || 'Metabolic Signature'}</h5>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>{item.calories || 0} kcal • {item.protein || 0}g P • {item.carbs || 0}g C • {item.fats || 0}g F</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <button onClick={() => onRemove(item.id)} style={{ padding: '0.5rem', background: 'transparent', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }} className="hover-danger">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

export default DietPlanner;
