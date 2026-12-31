import React from 'react';
import { cn } from '@/lib/utils';

export interface AnimatedTextProps {
  text?: string;
  fontSize?: string;
  className?: string;
  as?: 'h1' | 'h2' | 'span' | 'div';
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text = 'NUTRI-MIND AI',
  fontSize = 'clamp(2.4rem, 5.8vw, 5.4rem)',
  className,
  as: Tag = 'span',
}) => {
  const letters = Array.from(text);

  return (
    <>
      <style>{`
        @keyframes nutri-wght-breathe {
          0%, 100% {
            font-variation-settings: "wght" 430;
            font-weight: 500;
            transform: translateY(0px);
          }
          50% {
            font-variation-settings: "wght" 780;
            font-weight: 700;
            transform: translateY(-2px);
          }
        }
        .nutri-animated-word {
          font-family: "Inter Tight", "Inter", system-ui, sans-serif;
          line-height: 0.96;
          letter-spacing: -0.048em;
          direction: ltr;
          unicode-bidi: isolate;
          display: inline-flex;
          align-items: baseline;
          justify-content: center;
          color: var(--text-main);
          user-select: none;
        }
        .nutri-animated-char {
          display: inline-block;
          unicode-bidi: isolate;
          animation: nutri-wght-breathe 3.8s ease-in-out infinite;
          will-change: transform, font-variation-settings;
        }
        @media (prefers-reduced-motion: reduce) {
          .nutri-animated-char {
            animation: none;
          }
        }
      `}</style>
      <Tag
        dir="ltr"
        className={cn('nutri-animated-word', className)}
        style={{ fontSize, direction: 'ltr', unicodeBidi: 'isolate' }}
        aria-label={text}
      >
        {letters.map((char, idx) => (
          <span
            key={`${char}-${idx}`}
            className="nutri-animated-char"
            style={{
              animationDelay: `${idx * 0.14}s`,
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </Tag>
    </>
  );
};
