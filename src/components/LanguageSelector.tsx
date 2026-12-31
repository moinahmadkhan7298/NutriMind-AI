import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Check, Globe, MapPin, Search, X } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import { LanguageMeta } from '@/i18n/translations';

interface LanguageSelectorProps {
  variant?: 'pill' | 'panel';
  compact?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'pill',
  compact = false,
}) => {
  const {
    language,
    dir,
    region,
    currentMeta,
    primaryLanguages,
    extraLanguages,
    setLanguage,
    setRegion,
    t,
  } = useLanguage();

  const [open, setOpen] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [search, setSearch] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant !== 'pill' || !open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [variant, open]);

  const filteredExtra = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return extraLanguages;
    return extraLanguages.filter(
      (item) =>
        item.englishName.toLowerCase().includes(q) ||
        item.nativeLabel.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [search, extraLanguages]);

  const filteredPrimary = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return primaryLanguages;
    return primaryLanguages.filter(
      (item) =>
        item.englishName.toLowerCase().includes(q) ||
        item.nativeLabel.toLowerCase().includes(q) ||
        item.script.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [search, primaryLanguages]);

  const renderLangPill = (item: LanguageMeta) => {
    const active = language === item.code;
    return (
      <button
        key={item.code}
        type="button"
        onClick={() => {
          setLanguage(item.code);
          if (variant === 'pill') setOpen(false);
        }}
        dir={item.dir}
        style={{
          padding: '0.62rem 0.82rem',
          borderRadius: '14px',
          border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
          background: active ? 'var(--bg-tint-strong)' : 'var(--bg-main)',
          color: 'var(--text-main)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          textAlign: item.dir === 'rtl' ? 'right' : 'left',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 700, lineHeight: 1.35 }}>
            {item.nativeLabel}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {item.englishName} · {item.script} {item.dir === 'rtl' ? '· RTL' : ''}
          </div>
        </div>
        {active && (
          <span
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '999px',
              background: 'var(--accent-primary)',
              color: '#ffffff',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Check size={12} />
          </span>
        )}
      </button>
    );
  };

  const panelBody = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div dir={dir} style={{ unicodeBidi: 'plaintext', textAlign: dir === 'rtl' ? 'right' : 'left' }}>
          <h3 style={{ fontSize: variant === 'panel' ? '1.15rem' : '0.98rem', fontWeight: 700 }}>
            {t('langTitle')}
          </h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
            {t('langSubtitle')}
          </p>
        </div>
        {variant === 'pill' && (
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close language picker"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '999px',
              background: 'var(--bg-tint)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              flexShrink: 0,
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Active Script + Region Hint */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          padding: '0.55rem 0.75rem',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-tint)',
          border: '1px solid var(--border-subtle)',
          fontSize: '0.75rem',
        }}
      >
        <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>
          {currentMeta.nativeLabel} ({currentMeta.code.toUpperCase()}) · {currentMeta.dir.toUpperCase()}
        </span>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
          <MapPin size={12} color="var(--accent-primary)" />
          <span>{t('langRegionLabel')}:</span>
          <input
            type="text"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            aria-label={t('langRegionLabel')}
            style={{
              width: '108px',
              padding: '0.18rem 0.45rem',
              borderRadius: '6px',
              background: 'var(--bg-card-solid)',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.74rem',
              fontWeight: 600,
              outline: 'none',
            }}
          />
        </label>
      </div>

      {/* Search */}
      <div style={{ position: 'relative' }}>
        <Search
          size={14}
          style={{
            position: 'absolute',
            left: '0.78rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-dim)',
          }}
        />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (e.target.value.trim()) setShowMore(true);
          }}
          placeholder={t('langSearchPlaceholder')}
          style={{
            width: '100%',
            padding: '0.52rem 0.85rem 0.52rem 2.2rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-main)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.82rem',
            outline: 'none',
          }}
        />
      </div>

      {/* Primary Indian & Core Languages */}
      <div>
        <div
          style={{
            fontSize: '0.68rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--text-dim)',
            marginBottom: '0.45rem',
          }}
        >
          {t('langPrimaryHeading')}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: variant === 'panel' ? 'repeat(auto-fill, minmax(210px, 1fr))' : 'repeat(2, minmax(0, 1fr))',
            gap: '0.45rem',
          }}
        >
          {filteredPrimary.map(renderLangPill)}
        </div>
      </div>

      {/* Other / More Languages via Intl.DisplayNames */}
      <div>
        <button
          type="button"
          onClick={() => setShowMore((prev) => !prev)}
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            color: 'var(--accent-primary)',
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          }}
        >
          {showMore ? `− Hide ${t('langMoreHeading')}` : `+ Other / ${t('langMoreHeading')} (${extraLanguages.length})`}
        </button>

        {showMore && (
          <div
            style={{
              marginTop: '0.55rem',
              display: 'grid',
              gridTemplateColumns: variant === 'panel' ? 'repeat(auto-fill, minmax(185px, 1fr))' : 'repeat(2, minmax(0, 1fr))',
              gap: '0.42rem',
              maxHeight: variant === 'pill' ? '150px' : 'none',
              overflowY: 'auto',
            }}
          >
            {filteredExtra.map(renderLangPill)}
          </div>
        )}
      </div>
    </div>
  );

  if (variant === 'panel') {
    return (
      <div className="card" style={{ padding: '1.75rem' }}>
        {panelBody}
      </div>
    );
  }

  return (
    <div ref={wrapRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('navLanguage')}
        aria-expanded={open}
        className="nutri-lang-pill"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          height: compact ? '34px' : '38px',
          padding: compact ? '0 10px' : '0 13px',
          borderRadius: '999px',
          background: 'var(--glass-bg)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          border: '1px solid var(--border-subtle)',
          color: 'var(--text-main)',
          fontSize: '0.8rem',
          fontWeight: 600,
          whiteSpace: 'nowrap',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <Globe size={14} color="var(--accent-primary)" />
        <span>{compact ? currentMeta.code.toUpperCase() : currentMeta.nativeLabel}</span>
      </button>

      {open && (
        <div
          className="card"
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            right: 0,
            width: 'min(430px, calc(100vw - 24px))',
            maxHeight: '78vh',
            overflowY: 'auto',
            padding: '1.15rem',
            zIndex: 350,
            background: 'var(--bg-card-solid)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {panelBody}
        </div>
      )}
    </div>
  );
};
