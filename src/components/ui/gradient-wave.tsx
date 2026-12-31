import React, { useEffect, useMemo, useRef } from 'react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export interface GradientWaveProps {
  colors?: string[];
  isPlaying?: boolean;
  darkenTop?: boolean;
  speed?: number;
  amplitude?: number;
  className?: string;
}

const LIGHT_WAVE_COLORS = ['#F4F1EA', '#EAE4D7', '#DFD7C5', '#EFECE4', '#E6DFD1', '#F4F1EA'];
const DARK_WAVE_COLORS = ['#0E0F12', '#161920', '#1D212B', '#121419', '#1A1E27', '#0E0F12'];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpColor(a: [number, number, number], b: [number, number, number], t: number): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

export const GradientWave: React.FC<GradientWaveProps> = ({
  colors,
  isPlaying = true,
  darkenTop,
  speed = 0.00042,
  amplitude = 0.14,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const activeColors = useMemo(
    () => colors || (isDark ? DARK_WAVE_COLORS : LIGHT_WAVE_COLORS),
    [colors, isDark]
  );

  const shouldDarkenTop = darkenTop ?? isDark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = activeColors.map(hexToRgb);
    let rafId = 0;
    let width = 0;
    let height = 0;
    let time = 0;
    let lastTs = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (ts: number) => {
      const dt = Math.min(48, ts - lastTs);
      lastTs = ts;
      if (isPlaying) {
        time += dt * speed;
      }

      // Base warm/matte editorial fill
      const baseRgb = palette[0];
      ctx.fillStyle = `rgb(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]})`;
      ctx.fillRect(0, 0, width, height);

      // Soft sweeping mesh blobs for organic depth
      const blobCount = Math.min(5, palette.length);
      for (let i = 1; i < blobCount; i++) {
        const phase = time * (0.85 + i * 0.22) + i * 1.47;
        const bx = width * (0.5 + 0.34 * Math.sin(phase * 0.9 + i));
        const by = height * (0.48 + 0.26 * Math.cos(phase * 0.72 + i * 0.8));
        const radius = Math.max(width, height) * (0.52 + 0.08 * Math.sin(phase));
        const col = palette[i % palette.length];
        const midCol = lerpColor(col, palette[(i + 1) % palette.length], 0.5);

        const grad = ctx.createRadialGradient(bx, by, 0, bx, by, radius);
        grad.addColorStop(0, `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${isDark ? 0.58 : 0.72})`);
        grad.addColorStop(0.55, midCol.replace('rgb(', 'rgba(').replace(')', `, ${isDark ? 0.26 : 0.38})`));
        grad.addColorStop(1, `rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, 0)`);

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Flowing editorial wave ribbons
      const ribbonCount = 3;
      for (let r = 0; r < ribbonCount; r++) {
        const col = palette[(r + 1) % palette.length];
        const yBase = height * (0.34 + r * 0.21);
        const amp = height * amplitude * (0.45 + r * 0.16);

        ctx.beginPath();
        ctx.moveTo(0, height);
        const steps = 28;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const x = t * width;
          const wave1 = Math.sin(t * Math.PI * 2.1 + time * (1.2 + r * 0.2) + r * 1.1) * amp;
          const wave2 = Math.cos(t * Math.PI * 1.3 - time * 0.8 + r) * (amp * 0.55);
          ctx.lineTo(x, yBase + wave1 + wave2);
        }
        ctx.lineTo(width, height);
        ctx.closePath();

        ctx.fillStyle = `rgba(${col[0]}, ${col[1]}, ${col[2]}, ${isDark ? 0.28 : 0.34})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [activeColors, isPlaying, speed, amplitude, isDark]);

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden', className)}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {shouldDarkenTop && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-44"
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(6, 7, 10, 0.55) 0%, rgba(14, 15, 18, 0) 100%)'
              : 'linear-gradient(180deg, rgba(220, 214, 200, 0.28) 0%, rgba(244, 241, 234, 0) 100%)',
          }}
        />
      )}
    </div>
  );
};
