import React from 'react';

export interface SparklePoint {
  id: string;
  posClass: string;
  sizeClass: string;
  timingClass: string;
  tint?: 'white' | 'champagne' | 'emerald' | 'ice';
}

interface BannerSparkleOverlayProps {
  points: SparklePoint[];
  paused?: boolean;
  tone?: 'dark' | 'light';
  showSweep?: boolean;
}

const TINT_GLOW: Record<NonNullable<SparklePoint['tint']>, string> = {
  white: 'drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]',
  champagne: 'drop-shadow-[0_0_9px_rgba(255,226,168,0.9)]',
  emerald: 'drop-shadow-[0_0_9px_rgba(167,243,208,0.92)]',
  ice: 'drop-shadow-[0_0_9px_rgba(191,219,254,0.95)]',
};

const TINT_CORE: Record<NonNullable<SparklePoint['tint']>, string> = {
  white: '#FFFFFF',
  champagne: '#FFF4DA',
  emerald: '#E6FFF4',
  ice: '#EFF7FF',
};

/**
 * Pure GPU-composited optical facet glint & studio spotlight sheen overlay.
 * Always pointer-events-none so it never disturbs layout, links, or text contrast.
 */
export function BannerSparkleOverlay({
  points,
  paused = false,
  tone = 'dark',
  showSweep = true,
}: BannerSparkleOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-[2]"
    >
      {/* Subtle diagonal studio light sheen sweeping softly across the jewelry subject */}
      {showSweep && (
        <div
          className={`absolute inset-y-[-10%] left-0 w-[42%] animate-studio-sweep ${
            paused ? 'banner-motion-paused' : ''
          } ${
            tone === 'light'
              ? 'bg-gradient-to-r from-transparent via-white/55 to-transparent'
              : 'bg-gradient-to-r from-transparent via-white/25 to-transparent'
          }`}
        />
      )}

      {/* Optical 4-point diamond/gemstone facet sparkles */}
      {points.map((pt) => {
        const tint = pt.tint ?? 'white';
        const coreColor = TINT_CORE[tint];
        return (
          <span
            key={pt.id}
            className={`absolute ${pt.posClass} ${pt.sizeClass} ${pt.timingClass} animate-facet-sparkle ${
              paused ? 'banner-motion-paused' : ''
            } ${TINT_GLOW[tint]}`}
          >
            <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
              <defs>
                <radialGradient id={`glint-core-${pt.id}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={coreColor} stopOpacity="1" />
                  <stop offset="32%" stopColor={coreColor} stopOpacity="0.55" />
                  <stop offset="100%" stopColor={coreColor} stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Soft specular halo */}
              <circle cx="32" cy="32" r="15" fill={`url(#glint-core-${pt.id})`} />
              {/* Primary crisp 4-point optical diffraction rays */}
              <path
                d="M32 2 L34.1 29.9 L62 32 L34.1 34.1 L32 62 L29.9 34.1 L2 32 L29.9 29.9 Z"
                fill={coreColor}
              />
              {/* Fine secondary diagonal micro-rays */}
              <path
                d="M17 17 L32 30.8 L47 17 L33.2 32 L47 47 L32 33.2 L17 47 L30.8 32 Z"
                fill={coreColor}
                fillOpacity="0.65"
              />
            </svg>
          </span>
        );
      })}
    </div>
  );
}
