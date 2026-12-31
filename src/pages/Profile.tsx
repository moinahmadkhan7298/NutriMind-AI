import React, { useEffect, useMemo, useState } from 'react';
import {
  User,
  Activity,
  Edit2,
  Save,
  X,
  Check,
  Utensils,
  Sun,
  Moon,
  RotateCcw,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import ImageUpload from '../components/ImageUpload';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageSelector } from '../components/LanguageSelector';
import { useAuth, UserProfile } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useLanguage } from '../hooks/useLanguage';
import { calculateTargets } from '../utils/calculations';
import { LoadingScreen } from '../components/ProtectedRoute';

interface ProfileProps {
  initialTab?: 'profile' | 'settings' | 'language';
}

const Profile: React.FC<ProfileProps> = ({ initialTab = 'profile' }) => {
  const { user, isLoading, updateProfile, generatePlan, resetDailyLog } = useAuth();
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'profile' | 'settings' | 'language'>(initialTab);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>(user || {});
  const [showSuccess, setShowSuccess] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (user) setFormData(user);
  }, [user]);

  const metrics = useMemo(() => {
    if (!user) return { bmi: '—', bmiLabel: 'Pending', bmr: '—', tdee: '—', protein: '—' };
    const w = parseFloat(user.weight);
    const h = parseFloat(user.height);
    const targets = calculateTargets(user);

    let bmi = '—';
    let bmiLabel = 'Set height & weight';
    let bmr = '—';

    if (!isNaN(w) && !isNaN(h) && h > 0) {
      const hm = h / 100;
      const bmiVal = w / (hm * hm);
      bmi = bmiVal.toFixed(1);
      bmiLabel = bmiVal < 18.5 ? 'Underweight' : bmiVal < 25 ? 'Normal' : bmiVal < 30 ? 'Overweight' : 'Elevated';

      const age = user.dob
        ? Math.max(15, new Date().getFullYear() - new Date(user.dob).getFullYear())
        : 28;
      const bmrVal = 10 * w + 6.25 * h - 5 * age + (user.gender === 'Male' ? 5 : -161);
      bmr = `${Math.round(bmrVal)} kcal`;
    }

    return {
      bmi,
      bmiLabel,
      bmr,
      tdee: `${targets.calories} kcal`,
      protein: `${targets.protein}g`,
    };
  }, [user]);

  if (isLoading) return <LoadingScreen />;
  if (!user) return <LoadingScreen />;

  const handleSave = () => {
    updateProfile(formData);
    setIsEditing(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2600);
  };

  const handleCancel = () => {
    setFormData(user);
    setIsEditing(false);
  };

  const updateField = (field: keyof UserProfile, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageChange = (base64: string) => {
    updateProfile({ profilePicture: base64 });
  };

  return (
    <div className="app-shell">
      <Sidebar active={activeTab} />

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
              NUTRI-MIND AI · Account & Preferences
            </p>
            <h1 style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.5rem)', fontWeight: 700 }}>
              {activeTab === 'language'
                ? t('langTitle')
                : activeTab === 'settings'
                ? 'Settings & Appearance'
                : 'Profile & Biometrics'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.96rem', marginTop: '0.2rem' }}>
              Changes to your body metrics, dietary restrictions, and goal targets update calculations immediately.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {showSuccess && (
              <span
                className="editorial-badge"
                style={{ background: 'var(--accent-primary)', color: '#ffffff', padding: '0.45rem 0.9rem' }}
              >
                <Check size={14} /> Saved
              </span>
            )}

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
                onClick={() => setActiveTab('profile')}
                style={{
                  padding: '0.42rem 0.9rem',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  background: activeTab === 'profile' ? 'var(--cta-bg)' : 'transparent',
                  color: activeTab === 'profile' ? 'var(--cta-text)' : 'var(--text-muted)',
                }}
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                style={{
                  padding: '0.42rem 0.9rem',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  background: activeTab === 'settings' ? 'var(--cta-bg)' : 'transparent',
                  color: activeTab === 'settings' ? 'var(--cta-text)' : 'var(--text-muted)',
                }}
              >
                Settings
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('language')}
                style={{
                  padding: '0.42rem 0.9rem',
                  borderRadius: '999px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  background: activeTab === 'language' ? 'var(--cta-bg)' : 'transparent',
                  color: activeTab === 'language' ? 'var(--cta-text)' : 'var(--text-muted)',
                }}
              >
                {t('navLanguage')}
              </button>
            </div>

            <ThemeToggle />
          </div>
        </header>

        <div className="profile-layout">
          {/* Left Identity & Snapshot */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <ImageUpload currentImage={user.profilePicture} onImageChange={handleImageChange} />
              <h2 style={{ fontSize: '1.4rem', marginBottom: '0.2rem' }}>
                {user.firstName} {user.lastName}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
                {user.email}
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="editorial-badge" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', color: 'var(--accent-primary)' }}>
                  {user.goal || 'General wellness'}
                </span>
                <span className="editorial-badge" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  {user.dietPreference || 'Balanced'}
                </span>
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '0.96rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Activity size={16} color="var(--accent-primary)" /> Computed Snapshot
              </h3>
              <div className="tabular-nums" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <QuickInfoRow label="BMI" value={metrics.bmi} trend={metrics.bmiLabel} />
                <QuickInfoRow label="BMR (Resting)" value={metrics.bmr} trend="Mifflin-St Jeor" />
                <QuickInfoRow label="Daily Target" value={metrics.tdee} trend={user.goal || 'Goal'} />
                <QuickInfoRow label="Protein Target" value={metrics.protein} trend="Daily" />
              </div>
            </div>
          </div>

          {/* Right Form / Settings */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {(activeTab === 'language' || activeTab === 'settings') && (
              <LanguageSelector variant="panel" />
            )}

            {activeTab === 'settings' && (
              <div className="card" style={{ padding: '1.75rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>Theme & Appearance</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                  Switch cleanly between the warm cream editorial Light Mode and matte charcoal Dark Mode. Persisted locally across all pages.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '1.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      border: '2px solid',
                      borderColor: theme === 'light' ? 'var(--cta-bg)' : 'var(--border-subtle)',
                      background: '#F4F1EA',
                      color: '#141413',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <Sun size={20} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Light Editorial</div>
                      <div style={{ fontSize: '0.76rem', color: '#5C5A55' }}>Warm cream & charcoal ink</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      border: '2px solid',
                      borderColor: theme === 'dark' ? 'var(--cta-bg)' : 'var(--border-subtle)',
                      background: '#0E0F12',
                      color: '#F5F5F2',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <Moon size={20} />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Dark Matte</div>
                      <div style={{ fontSize: '0.76rem', color: '#A1A6B3' }}>Deep slate & crisp off-white</div>
                    </div>
                  </button>
                </div>

                <div style={{ paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>Workspace Actions</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Recalculate your meal plan or reset today&apos;s quick logs.
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        generatePlan();
                        setStatusNote('Regenerated active diet plan from current profile.');
                      }}
                    >
                      Recalculate Plan
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        resetDailyLog();
                        setStatusNote('Cleared today’s quick log entries.');
                      }}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                      <RotateCcw size={14} /> Reset Daily Log
                    </button>
                  </div>
                </div>
                {statusNote && (
                  <p style={{ marginTop: '0.85rem', fontSize: '0.82rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                    {statusNote}
                  </p>
                )}
              </div>
            )}

            <div className="card" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <User size={18} color="var(--accent-primary)" /> Identity & Body Metrics
                </h3>

                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.55rem 1.1rem', fontSize: '0.82rem' }}
                  >
                    <Edit2 size={14} /> Edit Metrics
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" onClick={handleCancel} className="btn-secondary" style={{ padding: '0.55rem 1rem', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <X size={14} /> Cancel
                    </button>
                    <button type="button" onClick={handleSave} className="btn-primary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Save size={14} /> Save Changes
                    </button>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.1rem' }}>
                <EditableInput label="First Name" value={formData.firstName || ''} onChange={(v: string) => updateField('firstName', v)} isEditing={isEditing} />
                <EditableInput label="Last Name" value={formData.lastName || ''} onChange={(v: string) => updateField('lastName', v)} isEditing={isEditing} />
                <EditableInput label="Height (cm)" value={formData.height || ''} onChange={(v: string) => updateField('height', v)} isEditing={isEditing} type="number" />
                <EditableInput label="Weight (kg)" value={formData.weight || ''} onChange={(v: string) => updateField('weight', v)} isEditing={isEditing} type="number" />
                <EditableSelect
                  label="Activity Level"
                  value={formData.activityLevel || ''}
                  onChange={(v: string) => updateField('activityLevel', v)}
                  isEditing={isEditing}
                  options={['Sedentary', 'Light', 'Moderate', 'Active', 'Very Active']}
                />
                <EditableSelect
                  label="Primary Goal"
                  value={formData.goal || ''}
                  onChange={(v: string) => updateField('goal', v)}
                  isEditing={isEditing}
                  options={['Muscle gain', 'Muscle loss', 'Weight gain', 'Weight loss', 'Maintenance', 'General wellness']}
                />
              </div>
            </div>

            <div className="card" style={{ padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '1.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Utensils size={18} color="var(--accent-primary)" /> Dietary Preferences & Lifestyle
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.1rem' }}>
                <EditableSelect
                  label="Dietary Preference"
                  value={formData.dietPreference || ''}
                  onChange={(v: string) => updateField('dietPreference', v)}
                  isEditing={isEditing}
                  options={['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian']}
                />
                <EditableInput label="Sleep Duration (Hrs)" value={formData.sleepDuration || ''} onChange={(v: string) => updateField('sleepDuration', v)} isEditing={isEditing} type="number" />
                <EditableSelect
                  label="Stress Level"
                  value={formData.stressLevel || ''}
                  onChange={(v: string) => updateField('stressLevel', v)}
                  isEditing={isEditing}
                  options={['Low', 'Medium', 'High']}
                />
                <EditableInput label="Known Allergies" value={formData.allergies || ''} onChange={(v: string) => updateField('allergies', v)} isEditing={isEditing} />
              </div>
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .profile-layout {
          display: grid;
          grid-template-columns: minmax(320px, 390px) minmax(0, 1fr);
          gap: 1.75rem;
          align-items: start;
        }
        @media (max-width: 1020px) {
          .profile-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

const QuickInfoRow = ({ label, value, trend }: any) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div>
      <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 700, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{value}</div>
    </div>
    <span
      style={{
        fontSize: '0.72rem',
        fontWeight: 600,
        padding: '0.2rem 0.55rem',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        color: 'var(--text-muted)',
        borderRadius: '999px',
      }}
    >
      {trend}
    </span>
  </div>
);

const EditableInput = ({ label, value, onChange, isEditing, type = 'text', placeholder = '' }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
    <label style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {label}
    </label>
    {isEditing ? (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          padding: '0.75rem 0.9rem',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-focus)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.92rem',
          outline: 'none',
        }}
      />
    ) : (
      <div
        style={{
          padding: '0.75rem 0.9rem',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.92rem',
          fontWeight: 500,
        }}
      >
        {value || <span style={{ color: 'var(--text-dim)' }}>Not specified</span>}
      </div>
    )}
  </div>
);

const EditableSelect = ({ label, value, onChange, isEditing, options }: any) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
    <label style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {label}
    </label>
    {isEditing ? (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          padding: '0.75rem 0.9rem',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-focus)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.92rem',
          outline: 'none',
          cursor: 'pointer',
        }}
      >
        <option value="">Select...</option>
        {options.map((opt: string) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    ) : (
      <div
        style={{
          padding: '0.75rem 0.9rem',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.92rem',
          fontWeight: 500,
        }}
      >
        {value || <span style={{ color: 'var(--text-dim)' }}>Not specified</span>}
      </div>
    )}
  </div>
);

export default Profile;
