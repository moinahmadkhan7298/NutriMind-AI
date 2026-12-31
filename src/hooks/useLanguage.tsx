import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_TRANSLATIONS,
  EXTRA_LANGUAGE_CODES,
  LanguageCode,
  LanguageMeta,
  PRIMARY_LANGUAGES,
  PrimaryLanguageCode,
  RTL_LANGUAGE_CODES,
  TRANSLATIONS,
  TranslationKey,
} from '@/i18n/translations';

const LANGUAGE_STORAGE_KEY = 'nutri_language_v1';
const REGION_STORAGE_KEY = 'nutri_region_v1';

interface LanguageContextType {
  language: LanguageCode;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  region: string;
  currentMeta: LanguageMeta;
  primaryLanguages: LanguageMeta[];
  extraLanguages: LanguageMeta[];
  setLanguage: (code: LanguageCode) => void;
  setRegion: (city: string) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function buildExtraLanguages(): LanguageMeta[] {
  let enDisplay: Intl.DisplayNames | null = null;
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      enDisplay = new Intl.DisplayNames(['en'], { type: 'language' });
    }
  } catch {
    enDisplay = null;
  }

  return EXTRA_LANGUAGE_CODES.map((code) => {
    let englishName = code.toUpperCase();
    let nativeLabel = code.toUpperCase();
    try {
      englishName = enDisplay?.of(code) || englishName;
      if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
        const nativeDisplay = new Intl.DisplayNames([code], { type: 'language' });
        nativeLabel = nativeDisplay.of(code) || englishName;
      }
    } catch {
      nativeLabel = englishName;
    }

    const isRtl = RTL_LANGUAGE_CODES.has(code.split('-')[0].toLowerCase());
    return {
      code,
      englishName,
      nativeLabel,
      script: isRtl ? 'RTL Script' : 'Standard',
      dir: isRtl ? 'rtl' : 'ltr',
      bcp47: code,
    };
  });
}

function resolveLanguageMeta(code: string, extraList: LanguageMeta[]): LanguageMeta {
  const primary = PRIMARY_LANGUAGES.find((l) => l.code === code);
  if (primary) return primary;

  const extra = extraList.find((l) => l.code === code);
  if (extra) return extra;

  const base = code.split('-')[0].toLowerCase();
  const isRtl = RTL_LANGUAGE_CODES.has(base);
  let display = code.toUpperCase();
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      display = new Intl.DisplayNames(['en'], { type: 'language' }).of(code) || display;
    }
  } catch {
    // Fallback cleanly
  }

  return {
    code,
    englishName: display,
    nativeLabel: display,
    script: isRtl ? 'RTL Script' : 'Latin / Native',
    dir: isRtl ? 'rtl' : 'ltr',
    bcp47: code,
  };
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const extraLanguages = useMemo(() => buildExtraLanguages(), []);

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      return localStorage.getItem(LANGUAGE_STORAGE_KEY) || 'en';
    } catch {
      return 'en';
    }
  });

  const [region, setRegionState] = useState<string>(() => {
    try {
      return localStorage.getItem(REGION_STORAGE_KEY) || 'Bengaluru';
    } catch {
      return 'Bengaluru';
    }
  });

  const currentMeta = useMemo(
    () => resolveLanguageMeta(language, extraLanguages),
    [language, extraLanguages]
  );

  useEffect(() => {
    document.documentElement.lang = currentMeta.bcp47 || language;
    // Keep global app shell, navbar, and dashboard grid locked to LTR;
    // expose currentMeta.dir via context + data-text-dir for localized text blocks.
    document.documentElement.dir = 'ltr';
    document.documentElement.dataset.lang = language;
    document.documentElement.dataset.textDir = currentMeta.dir;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage errors
    }
  }, [language, currentMeta]);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code || 'en');
  }, []);

  const setRegion = useCallback((city: string) => {
    const clean = city.trim() || 'Bengaluru';
    setRegionState(clean);
    try {
      localStorage.setItem(REGION_STORAGE_KEY, clean);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      const baseCode = language.split('-')[0].toLowerCase() as PrimaryLanguageCode;
      const dict = TRANSLATIONS[baseCode];
      return dict?.[key] || DEFAULT_TRANSLATIONS[key];
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        dir: currentMeta.dir,
        isRtl: currentMeta.dir === 'rtl',
        region,
        currentMeta,
        primaryLanguages: PRIMARY_LANGUAGES,
        extraLanguages,
        setLanguage,
        setRegion,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
