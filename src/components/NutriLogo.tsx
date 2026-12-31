import React from 'react';
import { useTheme } from '@/hooks/useTheme';

interface NutriLogoProps {
  size?: number;
  withFrame?: boolean;
}

export const NutriLogo: React.FC<NutriLogoProps> = ({ size = 32, withFrame = false }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <span
      dir="ltr"
      style={{
        direction: 'ltr',
        unicodeBidi: 'isolate',
        width: withFrame ? `${size + 10}px` : `${size}px`,
        height: withFrame ? `${size + 10}px` : `${size}px`,
        borderRadius: withFrame ? '12px' : '8px',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        background: withFrame
          ? isDark
            ? 'rgba(255, 255, 255, 0.05)'
            : 'rgba(20, 20, 19, 0.04)'
          : 'transparent',
        border: withFrame ? '1px solid var(--border-subtle)' : 'none',
        boxShadow: withFrame ? 'var(--inner-highlight)' : 'none',
      }}
    >
      <img
        src={isDark ? '/nutriai-logo-dark.png' : '/nutriai-logo.png'}
        alt="NUTRI-MIND AI emblem"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </span>
  );
};
