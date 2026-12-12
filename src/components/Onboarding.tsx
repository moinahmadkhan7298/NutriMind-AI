import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Check, Activity, Weight, Ruler, User, Moon } from 'lucide-react';
import { useAuth, UserProfile } from '../hooks/useAuth';

const steps = [
  { id: 'basics', title: 'Identity', icon: <User size={22} /> },
  { id: 'biometrics', title: 'Biometrics', icon: <Activity size={22} /> },
  { id: 'lifestyle', title: 'Lifestyle & Diet', icon: <Moon size={22} /> },
  { id: 'goals', title: 'Primary Goal', icon: <Check size={22} /> },
];

const Onboarding: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Partial<UserProfile>>(user || {});

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      updateProfile({ ...formData, onboardingComplete: true });
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep((prev) => prev - 1);
  };

  const updateField = (field: keyof UserProfile, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    switch (steps[currentStep].id) {
      case 'basics':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <InputGroup label="First Name" value={formData.firstName || ''} onChange={(v: string) => updateField('firstName', v)} placeholder="Aarav" />
              <InputGroup label="Last Name" value={formData.lastName || ''} onChange={(v: string) => updateField('lastName', v)} placeholder="Mehta" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <InputGroup label="Date of Birth" value={formData.dob || ''} onChange={(v: string) => updateField('dob', v)} type="date" />
              <SelectGroup
                label="Gender"
                value={formData.gender || ''}
                onChange={(v: string) => updateField('gender', v)}
                options={['Male', 'Female', 'Other']}
              />
            </div>
          </div>
        );
      case 'biometrics':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <InputGroup label="Height (cm)" value={formData.height || ''} onChange={(v: string) => updateField('height', v)} type="number" placeholder="175" icon={<Ruler size={16} />} />
              <InputGroup label="Weight (kg)" value={formData.weight || ''} onChange={(v: string) => updateField('weight', v)} type="number" placeholder="72" icon={<Weight size={16} />} />
            </div>
            <SelectGroup
              label="Activity Level"
              value={formData.activityLevel || ''}
              onChange={(v: string) => updateField('activityLevel', v)}
              options={['Sedentary', 'Light', 'Moderate', 'Active', 'Very Active']}
            />
          </div>
        );
      case 'lifestyle':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <InputGroup label="Sleep (Avg. Hours)" value={formData.sleepDuration || ''} onChange={(v: string) => updateField('sleepDuration', v)} type="number" placeholder="7.5" icon={<Moon size={16} />} />
              <SelectGroup
                label="Stress Level"
                value={formData.stressLevel || ''}
                onChange={(v: string) => updateField('stressLevel', v)}
                options={['Low', 'Medium', 'High']}
              />
            </div>
            <SelectGroup
              label="Dietary Preference"
              value={formData.dietPreference || ''}
              onChange={(v: string) => updateField('dietPreference', v)}
              options={['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian']}
            />
            <InputGroup label="Known Allergies" value={formData.allergies || ''} onChange={(v: string) => updateField('allergies', v)} placeholder="None or e.g. Peanuts, Dairy" />
          </div>
        );
      case 'goals':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <SelectGroup
              label="Primary Health Goal"
              value={formData.goal || ''}
              onChange={(v: string) => updateField('goal', v)}
              options={['Muscle gain', 'Muscle loss', 'Weight gain', 'Weight loss', 'Maintenance', 'General wellness']}
            />
            <InputGroup label="Health Conditions" value={formData.healthConditions || ''} onChange={(v: string) => updateField('healthConditions', v)} placeholder="None or e.g. Hypertension, Diabetes" />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'var(--bg-modal-backdrop)',
        backdropFilter: 'blur(12px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
        style={{
          width: '100%',
          maxWidth: '540px',
          padding: '2.5rem',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div
            style={{
              display: 'inline-flex',
              padding: '0.9rem',
              background: 'var(--bg-tint)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '1rem',
              color: 'var(--accent-primary)',
            }}
          >
            {steps[currentStep].icon}
          </div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>{steps[currentStep].title}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Step {currentStep + 1} of {steps.length}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
          {steps.map((_, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                height: '5px',
                borderRadius: '3px',
                background: idx <= currentStep ? 'var(--cta-bg)' : 'var(--border-subtle)',
                transition: 'all 0.3s ease',
              }}
            />
          ))}
        </div>

        <div style={{ minHeight: '220px' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        <div style={{ display: 'flex', gap: '0.85rem', marginTop: '2.5rem' }}>
          {currentStep > 0 && (
            <button
              type="button"
              onClick={handleBack}
              className="btn-secondary"
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              <ChevronLeft size={18} /> Previous
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className="btn-primary"
            style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
          >
            {currentStep === steps.length - 1 ? 'Complete Setup' : 'Next Step'} <ChevronRight size={18} />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const InputGroup = ({ label, value, onChange, type = 'text', placeholder = '', icon = null }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>{label}</label>
    <div style={{ position: 'relative' }}>
      {icon && (
        <div style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}>
          {icon}
        </div>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: '100%',
          padding: `0.78rem 0.9rem 0.78rem ${icon ? '2.6rem' : '0.9rem'}`,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.92rem',
          outline: 'none',
        }}
      />
    </div>
  </div>
);

const SelectGroup = ({ label, value, onChange, options }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: '100%',
        padding: '0.78rem 0.9rem',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        fontSize: '0.92rem',
        outline: 'none',
        cursor: 'pointer',
      }}
    >
      <option value="">Select option...</option>
      {options.map((opt: string) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

export default Onboarding;
