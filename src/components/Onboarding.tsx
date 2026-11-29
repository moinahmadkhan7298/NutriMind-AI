import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Check, Activity, Target, Weight, Ruler, User, Moon, Zap } from 'lucide-react';
import { useAuth, UserProfile } from '../hooks/useAuth';

const steps = [
  { id: 'basics', title: 'Identity', icon: <User size={24} /> },
  { id: 'biometrics', title: 'Biometrics', icon: <Activity size={24} /> },
  { id: 'lifestyle', title: 'Lifestyle & Sleep', icon: <Moon size={24} /> },
  { id: 'goals', title: 'Ambition', icon: <Check size={24} /> },
];

const Onboarding: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Partial<UserProfile>>(user || {});

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      updateProfile({ ...formData, onboardingComplete: true });
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const updateField = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    switch (steps[currentStep].id) {
      case 'basics':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <InputGroup label="First Name" value={formData.firstName || ''} onChange={v => updateField('firstName', v)} placeholder="Alex" />
              <InputGroup label="Last Name" value={formData.lastName || ''} onChange={v => updateField('lastName', v)} placeholder="Johnson" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <InputGroup label="Date of Birth" value={formData.dob || ''} onChange={v => updateField('dob', v)} type="date" />
              <SelectGroup 
                label="Gender" 
                value={formData.gender || ''} 
                onChange={v => updateField('gender', v)} 
                options={['Male', 'Female', 'Other']} 
              />
            </div>
          </div>
        );
      case 'biometrics':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <InputGroup label="Height (cm)" value={formData.height || ''} onChange={v => updateField('height', v)} type="number" placeholder="182" icon={<Ruler size={18} />} />
              <InputGroup label="Weight (kg)" value={formData.weight || ''} onChange={v => updateField('weight', v)} type="number" placeholder="78" icon={<Weight size={18} />} />
            </div>
            <SelectGroup 
              label="Activity Level" 
              value={formData.activityLevel || ''} 
              onChange={v => updateField('activityLevel', v)} 
              options={['Sedentary', 'Light', 'Moderate', 'Active', 'Very Active']} 
            />
          </div>
        );
      case 'lifestyle':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <InputGroup label="Sleep (Avg. Hours)" value={formData.sleepDuration || ''} onChange={v => updateField('sleepDuration', v)} type="number" placeholder="7.5" icon={<Moon size={18} />} />
              <SelectGroup 
                label="Stress Level" 
                value={formData.stressLevel || ''} 
                onChange={v => updateField('stressLevel', v)} 
                options={['Low', 'Medium', 'High']} 
              />
            </div>
            <SelectGroup 
              label="Dietary Preference" 
              value={formData.dietPreference || ''} 
              onChange={v => updateField('dietPreference', v)} 
              options={['Vegetarian', 'Vegan', 'Non-Vegetarian']} 
            />
            <InputGroup label="Known Allergies" value={formData.allergies || ''} onChange={v => updateField('allergies', v)} placeholder="None or e.g. Peanuts, Dairy" />
          </div>
        );
      case 'goals':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <SelectGroup 
              label="Primary Health Goal" 
              value={formData.goal || ''} 
              onChange={v => updateField('goal', v)} 
              options={['Muscle gain', 'Muscle loss', 'Weight gain', 'Weight loss', 'Maintenance', 'General wellness']} 
            />
            <InputGroup label="Health Conditions" value={formData.healthConditions || ''} onChange={v => updateField('healthConditions', v)} placeholder="e.g. Hypertension, PCOS" />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(5, 5, 5, 0.95)', backdropFilter: 'blur(20px)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass"
        style={{ width: '100%', maxWidth: '540px', padding: '3.5rem', borderRadius: 'var(--radius-xl)', boxShadow: '0 40px 100px -20px rgba(0, 0, 0, 0.8)' }}
      >
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ display: 'inline-flex', padding: '1.25rem', background: 'rgba(59, 130, 246, 0.15)', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', color: 'var(--accent-primary)', boxShadow: '0 0 20px var(--accent-glow)' }}>
            {steps[currentStep].icon}
          </div>
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>{steps[currentStep].title}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>Calibration Step {currentStep + 1} / {steps.length}</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '3rem' }}>
          {steps.map((_, idx) => (
            <div key={idx} style={{ flex: 1, height: '6px', borderRadius: '3px', background: idx <= currentStep ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)', transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }} />
          ))}
        </div>

        <div style={{ minHeight: '280px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.4 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '4rem' }}>
          {currentStep > 0 && (
            <button 
              onClick={handleBack}
              style={{ flex: 1, padding: '1.1rem', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}
            >
              <ChevronLeft size={20} /> Previous
            </button>
          )}
          <button 
            onClick={handleNext}
            className="btn-primary"
            style={{ flex: 2, padding: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', fontSize: '1.1rem' }}
          >
            {currentStep === steps.length - 1 ? 'Start Analysis' : 'Next Step'} <ChevronRight size={20} />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const InputGroup = ({ label, value, onChange, type = 'text', placeholder = '', icon = null }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
    <label style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>{label}</label>
    <div style={{ position: 'relative' }}>
      {icon && <div style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}>{icon}</div>}
      <input 
        type={type} 
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ 
          width: '100%', 
          padding: `1rem 1rem 1rem ${icon ? '3.5rem' : '1.25rem'}`, 
          background: 'var(--bg-main)', 
          border: '1px solid var(--border-subtle)', 
          borderRadius: 'var(--radius-md)',
          color: 'white',
          fontSize: '1rem',
          outline: 'none',
          transition: 'border-color 0.3s'
        }}
        onFocus={e => e.target.style.borderColor = 'var(--accent-primary)'}
        onBlur={e => e.target.style.borderColor = 'var(--border-subtle)'}
      />
    </div>
  </div>
);

const SelectGroup = ({ label, value, onChange, options }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
    <label style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>{label}</label>
    <select 
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{ 
        width: '100%', 
        padding: '1rem 1.25rem', 
        background: 'var(--bg-main)', 
        border: '1px solid var(--border-subtle)', 
        borderRadius: 'var(--radius-md)',
        color: 'white',
        fontSize: '1rem',
        outline: 'none',
        cursor: 'pointer'
      }}
    >
      <option value="">Select option...</option>
      {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  </div>
);

export default Onboarding;
