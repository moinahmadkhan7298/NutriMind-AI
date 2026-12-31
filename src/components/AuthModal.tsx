import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { NutriLogo } from '@/components/NutriLogo';
import { LanguageSelector } from '@/components/LanguageSelector';

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  inline?: boolean;
  initialMode?: 'signin' | 'signup';
}

const COUNTRY_CODES = [
  { code: '+91', label: 'IN (+91)' },
  { code: '+1', label: 'US (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'AU (+61)' },
  { code: '+971', label: 'AE (+971)' },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
  inline = false,
  initialMode = 'signin',
}) => {
  const { login, loginWithProvider, loginDemo } = useAuth();
  const { t } = useLanguage();

  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [authTab, setAuthTab] = useState<'mobile' | 'email'>('mobile');

  // Mobile + OTP state
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('482910');
  const [otpInput, setOtpInput] = useState('');
  const [fullName, setFullName] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // Email state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Quick social sheet
  const [socialPending, setSocialPending] = useState<'google' | 'facebook' | 'apple' | null>(null);
  const [socialEmail, setSocialEmail] = useState('');
  const [socialName, setSocialName] = useState('');

  if (!isOpen && !inline) return null;

  const completeAuth = () => {
    onClose?.();
    onSuccess?.();
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 7) {
      setPhoneError('Enter a valid mobile number (at least 7 digits).');
      return;
    }
    setPhoneError('');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpInput(code);
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.trim().length < 4) {
      setPhoneError('Enter the verification OTP.');
      return;
    }
    setPhoneError('');
    loginWithProvider('mobile', {
      phone: `${countryCode} ${phoneInput.trim()}`,
      name: fullName.trim() || undefined,
    });
    completeAuth();
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    login(email.trim());
    completeAuth();
  };

  const handleSocialLaunch = (provider: 'google' | 'facebook' | 'apple') => {
    setSocialPending(provider);
    setSocialEmail(
      provider === 'google'
        ? 'alex.sharma@gmail.com'
        : provider === 'apple'
        ? 'alex.sharma@icloud.com'
        : 'alex.sharma@facebook.com'
    );
    setSocialName('Alex Sharma');
  };

  const handleSocialConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialPending) return;
    loginWithProvider(socialPending, {
      email: socialEmail.trim(),
      name: socialName.trim(),
    });
    setSocialPending(null);
    completeAuth();
  };

  const cardBody = (
    <div
      className="card"
      onClick={(e) => e.stopPropagation()}
      style={{
        width: '100%',
        maxWidth: '460px',
        padding: '2rem',
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
      }}
    >
      {!inline && onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign in"
          style={{
            position: 'absolute',
            top: '1.1rem',
            right: '1.1rem',
            width: '32px',
            height: '32px',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-tint)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          <X size={15} />
        </button>
      )}

      {/* Header */}
      <div style={{ marginBottom: '1.35rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            marginBottom: '0.8rem',
            paddingInlineEnd: !inline && onClose ? '2.25rem' : 0,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.28rem 0.7rem',
              borderRadius: '999px',
              background: 'var(--bg-tint)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: 'var(--accent-primary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            <NutriLogo size={16} />
            <span dir="ltr" style={{ direction: 'ltr', unicodeBidi: 'isolate' }}>
              NUTRI-MIND AI
            </span>{' '}
            · {t('authAccountBadge')}
          </div>
          <LanguageSelector variant="pill" compact />
        </div>

        <h2 style={{ fontSize: '1.65rem', fontWeight: 700, letterSpacing: '-0.03em' }}>
          {mode === 'signin' ? t('authSignInTitle') : t('authSignUpTitle')}
        </h2>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
          {t('authSubtitle')}
        </p>
      </div>

      {/* Mode Switch (Sign In vs Create Account) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.3rem',
          padding: '0.25rem',
          borderRadius: '999px',
          background: 'var(--bg-tint)',
          border: '1px solid var(--border-subtle)',
          marginBottom: '1.25rem',
        }}
      >
        {(['signin', 'signup'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            style={{
              padding: '0.45rem',
              borderRadius: '999px',
              fontSize: '0.82rem',
              fontWeight: 600,
              background: mode === m ? 'var(--cta-bg)' : 'transparent',
              color: mode === m ? 'var(--cta-text)' : 'var(--text-muted)',
            }}
          >
            {m === 'signin' ? t('authSignInTab') : t('authSignUpTab')}
          </button>
        ))}
      </div>

      {socialPending ? (
        <form onSubmit={handleSocialConfirm} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div
            style={{
              padding: '0.8rem 0.95rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-tint)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.84rem',
              fontWeight: 600,
            }}
          >
            Continue with{' '}
            <span style={{ textTransform: 'capitalize', color: 'var(--accent-primary)' }}>
              {socialPending === 'google' ? 'Google / Gmail' : socialPending}
            </span>
          </div>

          <div>
            <label style={labelStyle}>Full Name</label>
            <input
              type="text"
              required
              value={socialName}
              onChange={(e) => setSocialName(e.target.value)}
              placeholder="Your name"
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>
              {socialPending === 'google' ? 'Gmail / Google Email' : 'Account Email'}
            </label>
            <input
              type="email"
              required
              value={socialEmail}
              onChange={(e) => setSocialEmail(e.target.value)}
              placeholder="you@gmail.com"
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.25rem' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSocialPending(null)}
              style={{ flex: 1, padding: '0.72rem' }}
            >
              Back
            </button>
            <button
              type="submit"
              className="btn-primary"
              style={{
                flex: 2,
                padding: '0.72rem',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
              }}
            >
              Authorize & Enter <ArrowRight size={15} />
            </button>
          </div>
        </form>
      ) : (
        <>
          {/* Method Tabs: Mobile OTP vs Email */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <button
              type="button"
              onClick={() => setAuthTab('mobile')}
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.82rem',
                fontWeight: 600,
                background: authTab === 'mobile' ? 'var(--bg-card-solid)' : 'transparent',
                border: `1px solid ${authTab === 'mobile' ? 'var(--border-focus)' : 'var(--border-subtle)'}`,
                color: authTab === 'mobile' ? 'var(--text-main)' : 'var(--text-muted)',
              }}
            >
              <Phone size={14} /> {t('authMobileOtp')}
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('email')}
              style={{
                flex: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.55rem 0.75rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.82rem',
                fontWeight: 600,
                background: authTab === 'email' ? 'var(--bg-card-solid)' : 'transparent',
                border: `1px solid ${authTab === 'email' ? 'var(--border-focus)' : 'var(--border-subtle)'}`,
                color: authTab === 'email' ? 'var(--text-main)' : 'var(--text-muted)',
              }}
            >
              <Mail size={14} /> {t('authEmail')}
            </button>
          </div>

          {authTab === 'mobile' ? (
            !otpSent ? (
              <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {mode === 'signup' && (
                  <div>
                    <label style={labelStyle}>Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aarav Mehta"
                      style={inputStyle}
                    />
                  </div>
                )}

                <div>
                  <label style={labelStyle}>Mobile Number</label>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      aria-label="Country code"
                      style={{
                        ...inputStyle,
                        width: '108px',
                        flexShrink: 0,
                        padding: '0.72rem 0.55rem',
                      }}
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="98765 43210"
                      style={{ ...inputStyle, flex: 1 }}
                    />
                  </div>
                </div>

                {phoneError && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--error)' }}>{phoneError}</p>
                )}

                <button
                  type="submit"
                  className="btn-primary"
                  style={{
                    width: '100%',
                    padding: '0.82rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.45rem',
                  }}
                >
                  Send Verification OTP <ArrowRight size={15} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div
                  style={{
                    padding: '0.7rem 0.85rem',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-tint)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                  }}
                >
                  <span>
                    OTP sent to <strong>{countryCode} {phoneInput}</strong>
                  </span>
                  <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
                    Code: {generatedOtp}
                  </span>
                </div>

                <div>
                  <label style={labelStyle}>Enter 6-Digit OTP</label>
                  <input
                    type="text"
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter OTP"
                    className="tabular-nums"
                    style={{ ...inputStyle, letterSpacing: '0.2em', fontWeight: 700, textAlign: 'center' }}
                  />
                </div>

                {phoneError && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--error)' }}>{phoneError}</p>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setOtpSent(false)}
                    style={{ flex: 1, padding: '0.75rem' }}
                  >
                    Change Number
                  </button>
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{
                      flex: 2,
                      padding: '0.75rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                    }}
                  >
                    <CheckCircle2 size={15} /> Verify & Continue
                  </button>
                </div>
              </form>
            )
          ) : (
            <form onSubmit={handleEmailSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={labelStyle}>Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={15} style={iconLeftStyle} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    style={{ ...inputStyle, paddingLeft: '2.45rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={iconLeftStyle} />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    style={{ ...inputStyle, paddingLeft: '2.45rem' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{
                  width: '100%',
                  padding: '0.82rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.45rem',
                }}
              >
                {mode === 'signin' ? 'Sign In' : 'Create Account'} <ArrowRight size={15} />
              </button>
            </form>
          )}

          {/* Social Providers */}
          <div style={{ margin: '1.15rem 0 0.85rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-dim)', textTransform: 'uppercase' }}>
              or continue with
            </span>
            <span style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <button
              type="button"
              onClick={() => handleSocialLaunch('google')}
              className="btn-secondary"
              style={socialBtnStyle}
            >
              <GoogleGlyph /> Google
            </button>
            <button
              type="button"
              onClick={() => handleSocialLaunch('facebook')}
              className="btn-secondary"
              style={socialBtnStyle}
            >
              <FacebookGlyph /> Facebook
            </button>
            <button
              type="button"
              onClick={() => handleSocialLaunch('apple')}
              className="btn-secondary"
              style={socialBtnStyle}
            >
              <AppleGlyph /> Apple
            </button>
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              loginDemo();
              completeAuth();
            }}
            style={{
              width: '100%',
              padding: '0.72rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.45rem',
              fontSize: '0.84rem',
            }}
          >
            <Sparkles size={14} color="var(--accent-primary)" /> {t('authDemoBtn')}
          </button>

          <p
            style={{
              marginTop: '0.85rem',
              fontSize: '0.72rem',
              color: 'var(--text-dim)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
            }}
          >
            <ShieldCheck size={12} /> Session & nutrition targets persisted locally on this device.
          </p>
        </>
      )}
    </div>
  );

  if (inline) return cardBody;

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to NUTRI-MIND AI"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 400,
        background: 'var(--bg-modal-backdrop)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
      }}
    >
      {cardBody}
    </div>
  );
};

const GoogleGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
    />
  </svg>
);

const FacebookGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#1877F2"
      d="M22 12c0-5.5-4.5-10-10-10S2 6.5 2 12c0 5 3.7 9.1 8.4 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7C18.3 21.1 22 17 22 12z"
    />
  </svg>
);

const AppleGlyph = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.4 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3.1-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.4-.9-2.4-3.3zM14.3 6.3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2z" />
  </svg>
);

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.7rem',
  fontWeight: 700,
  color: 'var(--text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '0.35rem',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.72rem 0.9rem',
  background: 'var(--bg-surface)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-md)',
  fontSize: '0.9rem',
  outline: 'none',
};

const iconLeftStyle: React.CSSProperties = {
  position: 'absolute',
  left: '0.85rem',
  top: '50%',
  transform: 'translateY(-50%)',
  color: 'var(--text-dim)',
};

const socialBtnStyle: React.CSSProperties = {
  padding: '0.62rem 0.5rem',
  fontSize: '0.78rem',
  borderRadius: 'var(--radius-md)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.35rem',
};
