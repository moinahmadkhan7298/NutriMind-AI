import React, { useState } from 'react';
import { 
  User, Settings, Bell, Shield, Key, ChevronRight, Activity, 
  Target, Weight, Ruler, Edit2, Save, X, Check, Moon, Zap, 
  Utensils, AlertTriangle, Info
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ImageUpload from '../components/ImageUpload';
import { useAuth, UserProfile } from '../hooks/useAuth';
import { LoadingScreen } from '../components/ProtectedRoute';
import { motion, AnimatePresence } from 'framer-motion';

const Profile = () => {
  const { user, isLoading, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>(user || {});
  const [showSuccess, setShowSuccess] = useState(false);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const handleSave = () => {
    updateProfile(formData);
    setIsEditing(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleCancel = () => {
    setFormData(user);
    setIsEditing(false);
  };

  const updateField = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageChange = (base64: string) => {
    updateProfile({ profilePicture: base64 });
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-main)' }}>
      <Sidebar active="profile" />
      
      <main style={{ flex: 1, padding: '3rem', overflowY: 'auto' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4rem' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>User Settings</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Configure your metabolic profile and platform preferences.</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <AnimatePresence>
              {showSuccess && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontSize: '0.9rem', fontWeight: 700, background: 'rgba(16, 185, 129, 0.1)', padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--success)' }}
                >
                  <Check size={18} /> CHANGES PERSISTED
                </motion.div>
              )}
            </AnimatePresence>
            {!isEditing ? (
              <button onClick={() => setIsEditing(true)} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1.5rem' }}>
                <Edit2 size={18} /> EDIT ARCHITECTURE
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={handleCancel} style={{ padding: '0.875rem 1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  <X size={18} /> DISCARD
                </button>
                <button onClick={handleSave} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1.5rem' }}>
                  <Save size={18} /> COMMIT CHANGES
                </button>
              </div>
            )}
          </div>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '3rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
              <ImageUpload currentImage={user.profilePicture} onImageChange={handleImageChange} />
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>{user.firstName} {user.lastName}</h2>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', marginBottom: '2rem' }}>{user.email}</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>System ID</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-primary)' }}>NMX-{Math.floor(Math.random()*9000)+1000}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 700 }}>Account Tier</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)' }}>PREMIUM</span>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={18} color="var(--accent-primary)" /> METABOLIC SNAPSHOT
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <QuickInfoRow label="BMI" value="23.4" trend="Normal" />
                <QuickInfoRow label="BMR" value="1,840 kcal" trend="Baseline" />
                <QuickInfoRow label="TDEE" value="2,450 kcal" trend="Active" />
                <QuickInfoRow label="Sleep" value={`${user.sleepDuration || '0'} hrs`} trend={Number(user.sleepDuration) > 7 ? 'Optimal' : 'Low'} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="card" style={{ padding: '2.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <User size={20} color="var(--accent-primary)" /> IDENTITY & BIOMETRICS
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <EditableInput label="First Name" value={formData.firstName || ''} onChange={v => updateField('firstName', v)} isEditing={isEditing} />
                <EditableInput label="Last Name" value={formData.lastName || ''} onChange={v => updateField('lastName', v)} isEditing={isEditing} />
                <EditableInput label="Height (cm)" value={formData.height || ''} onChange={v => updateField('height', v)} isEditing={isEditing} type="number" />
                <EditableInput label="Weight (kg)" value={formData.weight || ''} onChange={v => updateField('weight', v)} isEditing={isEditing} type="number" />
                <EditableSelect 
                  label="Activity Level" 
                  value={formData.activityLevel || ''} 
                  onChange={v => updateField('activityLevel', v)} 
                  isEditing={isEditing} 
                  options={['Sedentary', 'Light', 'Moderate', 'Active', 'Very Active']} 
                />
                <EditableSelect 
                  label="Primary Goal" 
                  value={formData.goal || ''} 
                  onChange={v => updateField('goal', v)} 
                  isEditing={isEditing} 
                  options={['Muscle gain', 'Muscle loss', 'Weight gain', 'Weight loss', 'Maintenance', 'General wellness']} 
                />
              </div>
            </div>

            <div className="card" style={{ padding: '2.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Utensils size={20} color="var(--accent-primary)" /> LIFESTYLE & NUTRITION
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <EditableSelect 
                  label="Dietary Preference" 
                  value={formData.dietPreference || ''} 
                  onChange={v => updateField('dietPreference', v)} 
                  isEditing={isEditing} 
                  options={['Vegetarian', 'Vegan', 'Non-Vegetarian']} 
                />
                <EditableInput label="Sleep Duration (Hrs)" value={formData.sleepDuration || ''} onChange={v => updateField('sleepDuration', v)} isEditing={isEditing} type="number" />
                <EditableSelect 
                  label="Stress Level" 
                  value={formData.stressLevel || ''} 
                  onChange={v => updateField('stressLevel', v)} 
                  isEditing={isEditing} 
                  options={['Low', 'Medium', 'High']} 
                />
                <EditableInput label="Known Allergies" value={formData.allergies || ''} onChange={v => updateField('allergies', v)} isEditing={isEditing} />
              </div>
            </div>
            
            <div className="card" style={{ padding: '2rem', borderLeft: '4px solid var(--accent-primary)', background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.05) 0%, transparent 100%)' }}>
              <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: 'var(--radius-lg)', color: 'var(--accent-primary)' }}>
                  <Info size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Security Protocol</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                    Your biometric data is encrypted locally. Any changes made to your metabolism settings will immediately recalibrate your dashboard targets and AI meal architectural plans.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const QuickInfoRow = ({ label, value, trend }: any) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>{label}</span>
      <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>{value}</span>
    </div>
    <span style={{ 
      fontSize: '0.7rem', 
      fontWeight: 800, 
      padding: '0.25rem 0.6rem', 
      background: trend === 'Optimal' || trend === 'Active' || trend === 'Normal' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.05)',
      color: trend === 'Optimal' || trend === 'Active' || trend === 'Normal' ? 'var(--success)' : 'var(--text-dim)',
      borderRadius: '4px',
      textTransform: 'uppercase'
    }}>
      {trend}
    </span>
  </div>
);

const EditableInput = ({ label, value, onChange, isEditing, type = 'text', placeholder = '' }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
    <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
    {isEditing ? (
      <input 
        type={type} 
        value={value} 
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ 
          padding: '1rem', 
          background: 'var(--bg-main)', 
          border: '1px solid var(--accent-primary)', 
          borderRadius: 'var(--radius-md)', 
          color: 'white',
          fontSize: '1rem',
          outline: 'none',
          boxShadow: '0 0 10px var(--accent-glow)'
        }} 
      />
    ) : (
      <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', color: 'white', fontSize: '1rem', fontWeight: 500 }}>
        {value || <span style={{ color: 'var(--text-dim)' }}>Not specified</span>}
      </div>
    )}
  </div>
);

const EditableSelect = ({ label, value, onChange, isEditing, options }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
    <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
    {isEditing ? (
      <select 
        value={value} 
        onChange={e => onChange(e.target.value)}
        style={{ 
          padding: '1rem', 
          background: 'var(--bg-main)', 
          border: '1px solid var(--accent-primary)', 
          borderRadius: 'var(--radius-md)', 
          color: 'white',
          fontSize: '1rem',
          outline: 'none',
          cursor: 'pointer',
          boxShadow: '0 0 10px var(--accent-glow)'
        }} 
      >
        <option value="">Select...</option>
        {options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    ) : (
      <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', color: 'white', fontSize: '1rem', fontWeight: 500 }}>
        {value || <span style={{ color: 'var(--text-dim)' }}>Not specified</span>}
      </div>
    )}
  </div>
);

export default Profile;
