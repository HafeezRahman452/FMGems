import React, { useState } from 'react';
import {
  METAL_META,
  type GemstoneItem,
  type GemstoneShape,
  type MetalKey,
  type RingSetting,
} from '../data/catalog';

export function ShapeWireframeIcon({
  shape,
  className = 'w-9 h-9',
}: {
  shape: GemstoneShape;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shape === 'Oval' && (
        <g>
          <ellipse cx="24" cy="24" rx="12.5" ry="17.5" strokeWidth="1.45" />
          <ellipse cx="24" cy="24" rx="6.8" ry="10.2" strokeWidth="1.05" />
          <line x1="24" y1="6.5" x2="24" y2="13.8" strokeWidth="0.9" />
          <line x1="24" y1="34.2" x2="24" y2="41.5" strokeWidth="0.9" />
          <line x1="11.5" y1="24" x2="17.2" y2="24" strokeWidth="0.9" />
          <line x1="30.8" y1="24" x2="36.5" y2="24" strokeWidth="0.9" />
          <line x1="15.2" y1="11.8" x2="19.2" y2="16.8" strokeWidth="0.9" />
          <line x1="32.8" y1="11.8" x2="28.8" y2="16.8" strokeWidth="0.9" />
          <line x1="15.2" y1="36.2" x2="19.2" y2="31.2" strokeWidth="0.9" />
          <line x1="32.8" y1="36.2" x2="28.8" y2="31.2" strokeWidth="0.9" />
          <polyline points="17.2,24 19.2,16.8 24,13.8 28.8,16.8 30.8,24 28.8,31.2 24,34.2 19.2,31.2 17.2,24" strokeWidth="0.85" />
        </g>
      )}

      {shape === 'Round' && (
        <g>
          <circle cx="24" cy="24" r="16.5" strokeWidth="1.45" />
          <polygon
            points="24,14.5 30.7,17.3 33.5,24 30.7,30.7 24,33.5 17.3,30.7 14.5,24 17.3,17.3"
            strokeWidth="1.05"
          />
          <polyline points="24,7.5 30.7,17.3 40.5,24 30.7,30.7 24,40.5 17.3,30.7 7.5,24 17.3,17.3 24,7.5" strokeWidth="0.85" />
          <line x1="24" y1="7.5" x2="24" y2="14.5" strokeWidth="0.85" />
          <line x1="24" y1="33.5" x2="24" y2="40.5" strokeWidth="0.85" />
          <line x1="7.5" y1="24" x2="14.5" y2="24" strokeWidth="0.85" />
          <line x1="33.5" y1="24" x2="40.5" y2="24" strokeWidth="0.85" />
          <line x1="12.3" y1="12.3" x2="17.3" y2="17.3" strokeWidth="0.85" />
          <line x1="35.7" y1="12.3" x2="30.7" y2="17.3" strokeWidth="0.85" />
          <line x1="12.3" y1="35.7" x2="17.3" y2="30.7" strokeWidth="0.85" />
          <line x1="35.7" y1="35.7" x2="30.7" y2="30.7" strokeWidth="0.85" />
        </g>
      )}

      {shape === 'Cushion' && (
        <g>
          <rect x="8.5" y="8.5" width="31" height="31" rx="8.5" strokeWidth="1.45" />
          <rect x="15.5" y="15.5" width="17" height="17" rx="3.2" strokeWidth="1.05" />
          <line x1="24" y1="8.5" x2="24" y2="15.5" strokeWidth="0.85" />
          <line x1="24" y1="32.5" x2="24" y2="39.5" strokeWidth="0.85" />
          <line x1="8.5" y1="24" x2="15.5" y2="24" strokeWidth="0.85" />
          <line x1="32.5" y1="24" x2="39.5" y2="24" strokeWidth="0.85" />
          <line x1="11.2" y1="11.2" x2="16.8" y2="16.8" strokeWidth="0.9" />
          <line x1="36.8" y1="11.2" x2="31.2" y2="16.8" strokeWidth="0.9" />
          <line x1="11.2" y1="36.8" x2="16.8" y2="31.2" strokeWidth="0.9" />
          <line x1="36.8" y1="36.8" x2="31.2" y2="31.2" strokeWidth="0.9" />
          <polyline points="24,8.5 31.8,16.2 39.5,24 31.8,31.8 24,39.5 16.2,31.8 8.5,24 16.2,16.2 24,8.5" strokeWidth="0.8" />
        </g>
      )}

      {shape === 'Emerald Cut' && (
        <g>
          <polygon points="16.5,7 31.5,7 36,11.5 36,36.5 31.5,41 16.5,41 12,36.5 12,11.5" strokeWidth="1.45" />
          <polygon points="18.2,11 29.8,11 32.5,13.7 32.5,34.3 29.8,37 18.2,37 15.5,34.3 15.5,13.7" strokeWidth="0.95" />
          <rect x="19" y="15" width="10" height="18" strokeWidth="1.05" />
          <line x1="16.5" y1="7" x2="19" y2="15" strokeWidth="0.85" />
          <line x1="31.5" y1="7" x2="29" y2="15" strokeWidth="0.85" />
          <line x1="12" y1="11.5" x2="19" y2="15" strokeWidth="0.85" />
          <line x1="36" y1="11.5" x2="29" y2="15" strokeWidth="0.85" />
          <line x1="16.5" y1="41" x2="19" y2="33" strokeWidth="0.85" />
          <line x1="31.5" y1="41" x2="29" y2="33" strokeWidth="0.85" />
          <line x1="12" y1="36.5" x2="19" y2="33" strokeWidth="0.85" />
          <line x1="36" y1="36.5" x2="29" y2="33" strokeWidth="0.85" />
        </g>
      )}

      {shape === 'Pear' && (
        <g>
          <path
            d="M24 6.5 C29.5 15.5 36.5 22.8 36.5 30.2 C36.5 36.9 31 41.5 24 41.5 C17 41.5 11.5 36.9 11.5 30.2 C11.5 22.8 18.5 15.5 24 6.5 Z"
            strokeWidth="1.45"
          />
          <path
            d="M24 14.5 C27.4 20.5 31 24.8 31 29.5 C31 33.4 27.9 36 24 36 C20.1 36 17 33.4 17 29.5 C17 24.8 20.6 20.5 24 14.5 Z"
            strokeWidth="1.05"
          />
          <line x1="24" y1="6.5" x2="24" y2="14.5" strokeWidth="0.9" />
          <line x1="24" y1="36" x2="24" y2="41.5" strokeWidth="0.9" />
          <line x1="11.5" y1="30.2" x2="17" y2="29.5" strokeWidth="0.9" />
          <line x1="36.5" y1="30.2" x2="31" y2="29.5" strokeWidth="0.9" />
          <line x1="15.5" y1="38.2" x2="19.5" y2="34.2" strokeWidth="0.9" />
          <line x1="32.5" y1="38.2" x2="28.5" y2="34.2" strokeWidth="0.9" />
          <line x1="16.5" y1="19.5" x2="19.8" y2="22.8" strokeWidth="0.9" />
          <line x1="31.5" y1="19.5" x2="28.2" y2="22.8" strokeWidth="0.9" />
        </g>
      )}

      {shape === 'Heart' && (
        <g>
          <path
            d="M24 15.2 C20.5 9.2 10 10.2 9 19 C8.2 26.2 16 32.8 24 40 C32 32.8 39.8 26.2 39 19 C38 10.2 27.5 9.2 24 15.2 Z"
            strokeWidth="1.45"
          />
          <path
            d="M24 20.2 C21.8 16.5 15.4 17 15 22 C14.6 26.2 19.2 29.8 24 33.8 C28.8 29.8 33.4 26.2 33 22 C32.6 17 26.2 16.5 24 20.2 Z"
            strokeWidth="1.05"
          />
          <line x1="24" y1="15.2" x2="24" y2="20.2" strokeWidth="0.9" />
          <line x1="24" y1="33.8" x2="24" y2="40" strokeWidth="0.9" />
          <line x1="11.5" y1="14.5" x2="16.5" y2="19" strokeWidth="0.85" />
          <line x1="36.5" y1="14.5" x2="31.5" y2="19" strokeWidth="0.85" />
          <line x1="9.2" y1="22.5" x2="15.2" y2="23.5" strokeWidth="0.85" />
          <line x1="38.8" y1="22.5" x2="32.8" y2="23.5" strokeWidth="0.85" />
          <line x1="14.8" y1="31.8" x2="19.2" y2="29.5" strokeWidth="0.85" />
          <line x1="33.2" y1="31.8" x2="28.8" y2="29.5" strokeWidth="0.85" />
        </g>
      )}

      {shape === 'Marquise' && (
        <g>
          <path
            d="M24 5.5 C32 13 35.5 18.8 35.5 24 C35.5 29.2 32 35 24 42.5 C16 35 12.5 29.2 12.5 24 C12.5 18.8 16 13 24 5.5 Z"
            strokeWidth="1.45"
          />
          <path
            d="M24 12.5 C28.6 17.2 30.2 20.8 30.2 24 C30.2 27.2 28.6 30.8 24 35.5 C19.4 30.8 17.8 27.2 17.8 24 C17.8 20.8 19.4 17.2 24 12.5 Z"
            strokeWidth="1.05"
          />
          <line x1="24" y1="5.5" x2="24" y2="12.5" strokeWidth="0.9" />
          <line x1="24" y1="35.5" x2="24" y2="42.5" strokeWidth="0.9" />
          <line x1="12.5" y1="24" x2="17.8" y2="24" strokeWidth="0.9" />
          <line x1="30.2" y1="24" x2="35.5" y2="24" strokeWidth="0.9" />
          <line x1="15.8" y1="15.5" x2="19.8" y2="18.2" strokeWidth="0.85" />
          <line x1="32.2" y1="15.5" x2="28.2" y2="18.2" strokeWidth="0.85" />
          <line x1="15.8" y1="32.5" x2="19.8" y2="29.8" strokeWidth="0.85" />
          <line x1="32.2" y1="32.5" x2="28.2" y2="29.8" strokeWidth="0.85" />
        </g>
      )}

      {shape === 'Asscher' && (
        <g>
          <polygon points="15.5,7.5 32.5,7.5 40.5,15.5 40.5,32.5 32.5,40.5 15.5,40.5 7.5,32.5 7.5,15.5" strokeWidth="1.45" />
          <polygon points="17.8,11.5 30.2,11.5 36.5,17.8 36.5,30.2 30.2,36.5 17.8,36.5 11.5,30.2 11.5,17.8" strokeWidth="0.95" />
          <polygon points="20,16 28,16 32,20 32,28 28,32 20,32 16,28 16,20" strokeWidth="1.05" />
          <line x1="15.5" y1="7.5" x2="20" y2="16" strokeWidth="0.85" />
          <line x1="32.5" y1="7.5" x2="28" y2="16" strokeWidth="0.85" />
          <line x1="40.5" y1="15.5" x2="32" y2="20" strokeWidth="0.85" />
          <line x1="40.5" y1="32.5" x2="32" y2="28" strokeWidth="0.85" />
          <line x1="32.5" y1="40.5" x2="28" y2="32" strokeWidth="0.85" />
          <line x1="15.5" y1="40.5" x2="20" y2="32" strokeWidth="0.85" />
          <line x1="7.5" y1="32.5" x2="16" y2="28" strokeWidth="0.85" />
          <line x1="7.5" y1="15.5" x2="16" y2="20" strokeWidth="0.85" />
        </g>
      )}

      {shape === 'Radiant' && (
        <g>
          <polygon points="15,7.5 33,7.5 38.5,13 38.5,35 33,40.5 15,40.5 9.5,35 9.5,13" strokeWidth="1.45" />
          <polygon points="18.5,14 29.5,14 33,17.5 33,30.5 29.5,34 18.5,34 15,30.5 15,17.5" strokeWidth="1.05" />
          <line x1="15" y1="7.5" x2="18.5" y2="14" strokeWidth="0.85" />
          <line x1="33" y1="7.5" x2="29.5" y2="14" strokeWidth="0.85" />
          <line x1="9.5" y1="13" x2="15" y2="17.5" strokeWidth="0.85" />
          <line x1="38.5" y1="13" x2="33" y2="17.5" strokeWidth="0.85" />
          <line x1="15" y1="40.5" x2="18.5" y2="34" strokeWidth="0.85" />
          <line x1="33" y1="40.5" x2="29.5" y2="34" strokeWidth="0.85" />
          <line x1="9.5" y1="35" x2="15" y2="30.5" strokeWidth="0.85" />
          <line x1="38.5" y1="35" x2="33" y2="30.5" strokeWidth="0.85" />
          <polyline points="24,7.5 29.5,14 38.5,24 29.5,34 24,40.5 18.5,34 9.5,24 18.5,14 24,7.5" strokeWidth="0.8" />
        </g>
      )}

      {shape === 'Princess' && (
        <g>
          <rect x="8.5" y="8.5" width="31" height="31" strokeWidth="1.45" />
          <rect x="15.5" y="15.5" width="17" height="17" strokeWidth="1.05" />
          <line x1="8.5" y1="8.5" x2="15.5" y2="15.5" strokeWidth="0.9" />
          <line x1="39.5" y1="8.5" x2="32.5" y2="15.5" strokeWidth="0.9" />
          <line x1="8.5" y1="39.5" x2="15.5" y2="32.5" strokeWidth="0.9" />
          <line x1="39.5" y1="39.5" x2="32.5" y2="32.5" strokeWidth="0.9" />
          <polyline points="24,8.5 32.5,15.5 39.5,24 32.5,32.5 24,39.5 15.5,32.5 8.5,24 15.5,15.5 24,8.5" strokeWidth="0.85" />
          <line x1="24" y1="8.5" x2="24" y2="15.5" strokeWidth="0.8" />
          <line x1="24" y1="32.5" x2="24" y2="39.5" strokeWidth="0.8" />
          <line x1="8.5" y1="24" x2="15.5" y2="24" strokeWidth="0.8" />
          <line x1="32.5" y1="24" x2="39.5" y2="24" strokeWidth="0.8" />
        </g>
      )}
    </svg>
  );
}

export function FacetedGemSvg({
  shape,
  primary,
  secondary,
  size = 128,
}: {
  shape: GemstoneShape;
  primary: string;
  secondary: string;
  size?: number;
}) {
  const gradId = `gem-${shape.replace(/\s+/g, '')}-${primary.replace('#', '')}-${size}`;
  const isDiamond = primary.toLowerCase() === '#e8eef5';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="drop-shadow-[0_12px_18px_rgba(20,20,19,0.14)]"
    >
      <defs>
        <linearGradient id={gradId} x1="18" y1="12" x2="102" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="48%" stopColor={primary} />
          <stop offset="100%" stopColor={isDiamond ? '#BCC8D8' : '#0B1320'} />
        </linearGradient>
      </defs>

      {shape === 'Oval' && (
        <g>
          <ellipse cx="60" cy="60" rx="44" ry="34" fill={`url(#${gradId})`} />
          <ellipse cx="60" cy="60" rx="28" ry="20" fill={secondary} fillOpacity="0.28" />
          <polygon points="60,26 78,42 78,78 60,94 42,78 42,42" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" fill="none" />
          <line x1="16" y1="60" x2="42" y2="60" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="78" y1="60" x2="104" y2="60" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
          <ellipse cx="60" cy="60" rx="44" ry="34" stroke={isDiamond ? '#9AA8BA' : '#FFFFFF'} strokeOpacity="0.4" strokeWidth="1.2" />
        </g>
      )}

      {shape === 'Cushion' && (
        <g>
          <rect x="20" y="22" width="80" height="76" rx="22" fill={`url(#${gradId})`} />
          <rect x="34" y="36" width="52" height="48" rx="10" fill={secondary} fillOpacity="0.3" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="25" y1="27" x2="38" y2="40" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
          <line x1="95" y1="27" x2="82" y2="40" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
          <line x1="25" y1="93" x2="38" y2="80" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
          <line x1="95" y1="93" x2="82" y2="80" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
        </g>
      )}

      {shape === 'Emerald Cut' && (
        <g>
          <polygon points="34,18 86,18 100,32 100,88 86,102 34,102 20,88 20,32" fill={`url(#${gradId})`} />
          <polygon points="40,28 80,28 90,38 90,82 80,92 40,92 30,82 30,38" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1" fill={secondary} fillOpacity="0.22" />
          <rect x="44" y="38" width="32" height="44" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1" fill="#FFFFFF" fillOpacity="0.14" />
          <line x1="34" y1="18" x2="44" y2="38" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
          <line x1="86" y1="18" x2="76" y2="38" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
          <line x1="34" y1="102" x2="44" y2="82" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
          <line x1="86" y1="102" x2="76" y2="82" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="1" />
        </g>
      )}

      {shape === 'Round' && (
        <g>
          <circle cx="60" cy="60" r="40" fill={`url(#${gradId})`} />
          <polygon points="60,28 83,37 92,60 83,83 60,92 37,83 28,60 37,37" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1" fill={secondary} fillOpacity="0.25" />
          <polygon points="60,38 75,45 82,60 75,75 60,82 45,75 38,60 45,45" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" fill="#FFFFFF" fillOpacity="0.12" />
          <circle cx="60" cy="60" r="40" stroke={isDiamond ? '#9AA8BA' : '#FFFFFF'} strokeOpacity="0.4" strokeWidth="1.2" />
        </g>
      )}

      {shape === 'Pear' && (
        <g>
          <path d="M60 14 C78 40 94 56 94 74 C94 94 79 106 60 106 C41 106 26 94 26 74 C26 56 42 40 60 14 Z" fill={`url(#${gradId})`} />
          <path d="M60 30 C72 48 82 60 82 74 C82 86 72 94 60 94 C48 94 38 86 38 74 C38 60 48 48 60 30 Z" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1" fill={secondary} fillOpacity="0.25" />
          <line x1="60" y1="14" x2="60" y2="94" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1" />
        </g>
      )}

      {shape === 'Radiant' && (
        <g>
          <polygon points="32,20 88,20 98,30 98,90 88,100 32,100 22,90 22,30" fill={`url(#${gradId})`} />
          <polygon points="60,26 88,60 60,94 32,60" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" fill={secondary} fillOpacity="0.28" />
          <rect x="42" y="38" width="36" height="44" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1" fill="#FFFFFF" fillOpacity="0.14" />
        </g>
      )}
    </svg>
  );
}

export function GemCardMedia({
  gem,
  className = 'aspect-square',
}: {
  gem: GemstoneItem;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (gem.imageUrl && !imgError) {
    const isTransparentStudioCutout = gem.imageUrl.startsWith('/assets/gems/');
    const isExternalStudioPhoto =
      gem.imageUrl.includes('thenaturalsapphirecompany.com') ||
      gem.imageUrl.includes('emeralds.com') ||
      gem.imageUrl.startsWith('/assets/studio-emeralds/');
    return (
      <div
        className={`relative w-full overflow-hidden flex items-center justify-center ${
          isExternalStudioPhoto
            ? 'bg-white p-3 sm:p-4'
            : isTransparentStudioCutout
              ? 'bg-gradient-to-b from-[#F8F7FA] to-[#EFEDF1] p-6'
              : 'bg-[#EFEDF1]'
        } ${className}`}
      >
        <img
          src={gem.imageUrl}
          alt={gem.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className={
            isExternalStudioPhoto
              ? 'w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.05]'
              : isTransparentStudioCutout
                ? 'h-[78%] w-auto max-w-[78%] object-contain contrast-[1.05] drop-shadow-[0_14px_22px_rgba(0,39,30,0.18)] transition-transform duration-300 group-hover:scale-[1.06]'
                : 'h-full w-full object-cover contrast-[1.02] transition-transform duration-300 group-hover:scale-[1.03]'
          }
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#EFEDF1] flex flex-col items-center justify-center p-6 ${className}`}
    >
      <div className="transition-transform duration-300 group-hover:scale-[1.05]">
        <FacetedGemSvg
          shape={gem.shape}
          primary={gem.swatchColor}
          secondary={gem.secondaryColor}
          size={112}
        />
      </div>
      <span className="mt-3 text-[11px] font-mono tracking-[0.12em] uppercase text-[#717975]">
        {gem.shape} · {gem.origin.split('(')[0].trim()}
      </span>
    </div>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'FM Gems Atelier',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex items-center justify-center bg-[#EFEDF1] text-[#717975] p-6 text-center ${className}`}
      >
        <div>
          <p className="font-serif text-xl text-[#00271E]">{fallbackTitle}</p>
          <p className="text-xs text-[#717975] mt-1">Certified Fine Jewelry</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function RingBuilderPreview({
  gemstone,
  setting,
  metal,
  engraving,
}: {
  gemstone: GemstoneItem;
  setting: RingSetting;
  metal: MetalKey;
  engraving: string;
}) {
  const metalInfo = METAL_META[metal];
  const scale = Math.min(1.14, Math.max(0.86, 0.8 + gemstone.carat * 0.1));

  return (
    <div className="relative bg-[#EFEDF1] border border-[#DEDCE2] p-6 sm:p-8 flex flex-col items-center justify-center min-h-[340px]">
      <div className="w-full flex items-center justify-between text-xs text-[#717975] mb-4">
        <span className="font-mono text-[#765A2B]">{setting.collection} Collection</span>
        <span className="font-mono tabular-nums">{gemstone.dimensionsMm}</span>
      </div>

      <svg
        viewBox="0 0 360 220"
        className="w-full max-w-[340px] h-auto"
        role="img"
        aria-label={`Live custom ring preview: ${gemstone.title} mounted in ${setting.title} (${metalInfo.label})`}
      >
        <defs>
          <linearGradient id="bandMetalGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={metalInfo.swatchHex} />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor={metalInfo.strokeHex} />
          </linearGradient>
          <linearGradient id="centerGemGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={gemstone.secondaryColor} />
            <stop offset="55%" stopColor={gemstone.swatchColor} />
            <stop offset="100%" stopColor="#0D1626" />
          </linearGradient>
        </defs>

        {/* Subtle plinth shadow */}
        <ellipse cx="180" cy="186" rx="110" ry="12" fill="#00271E" fillOpacity="0.06" />

        {/* Horizontal ring shank */}
        <rect
          x="36"
          y="96"
          width="288"
          height="24"
          rx="12"
          fill="url(#bandMetalGrad)"
          stroke={metalInfo.strokeHex}
          strokeWidth="1.2"
        />

        {/* Pavé diamonds along shank */}
        {(setting.style === 'Pavé' || setting.style === 'Halo') && (
          <g>
            {[64, 80, 96, 112, 248, 264, 280, 296].map((cx) => (
              <circle
                key={cx}
                cx={cx}
                cy={108}
                r={5.2}
                fill="#FFFFFF"
                stroke="#9CA3AF"
                strokeWidth="0.9"
              />
            ))}
          </g>
        )}

        {/* Three-Stone tapered side baguettes */}
        {setting.style === 'Three-Stone' && (
          <g>
            <polygon
              points="102,100 132,96 132,120 102,116"
              fill="#F8FAFC"
              stroke={metalInfo.strokeHex}
              strokeWidth="1.2"
            />
            <polygon
              points="258,100 228,96 228,120 258,116"
              fill="#F8FAFC"
              stroke={metalInfo.strokeHex}
              strokeWidth="1.2"
            />
          </g>
        )}

        {/* Center gallery / Halo / Bezel */}
        <g transform={`translate(180 108) scale(${scale})`}>
          {setting.style === 'Halo' && (
            <g>
              <ellipse
                cx="0"
                cy="0"
                rx="54"
                ry="44"
                fill={metalInfo.swatchHex}
                stroke={metalInfo.strokeHex}
                strokeWidth="1.2"
              />
              {Array.from({ length: 16 }).map((_, idx) => {
                const angle = (idx / 16) * Math.PI * 2;
                const x = Math.cos(angle) * 47;
                const y = Math.sin(angle) * 37;
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={y}
                    r={4.2}
                    fill="#FFFFFF"
                    stroke="#A1A1AA"
                    strokeWidth="0.8"
                  />
                );
              })}
            </g>
          )}

          {setting.style === 'Bezel' && (
            <ellipse
              cx="0"
              cy="0"
              rx="46"
              ry="37"
              fill="url(#bandMetalGrad)"
              stroke={metalInfo.strokeHex}
              strokeWidth="1.6"
            />
          )}

          {/* Center gemstone silhouette */}
          {gemstone.shape === 'Emerald Cut' || gemstone.shape === 'Radiant' ? (
            <g>
              <polygon
                points="-30,-38 30,-38 40,-28 40,28 30,38 -30,38 -40,28 -40,-28"
                fill="url(#centerGemGrad)"
                stroke="#FFFFFF"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x="-22"
                y="-24"
                width="44"
                height="48"
                fill="#FFFFFF"
                fillOpacity="0.16"
                stroke="#FFFFFF"
                strokeOpacity="0.55"
                strokeWidth="1"
              />
            </g>
          ) : gemstone.shape === 'Cushion' ? (
            <g>
              <rect
                x="-38"
                y="-34"
                width="76"
                height="68"
                rx="18"
                fill="url(#centerGemGrad)"
                stroke="#FFFFFF"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x="-22"
                y="-19"
                width="44"
                height="38"
                rx="8"
                fill="#FFFFFF"
                fillOpacity="0.18"
                stroke="#FFFFFF"
                strokeOpacity="0.5"
                strokeWidth="1"
              />
            </g>
          ) : gemstone.shape === 'Round' ? (
            <g>
              <circle
                cx="0"
                cy="0"
                r="36"
                fill="url(#centerGemGrad)"
                stroke="#FFFFFF"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <polygon
                points="0,-24 17,-17 24,0 17,17 0,24 -17,17 -24,0 -17,-17"
                fill="#FFFFFF"
                fillOpacity="0.18"
                stroke="#FFFFFF"
                strokeOpacity="0.5"
                strokeWidth="1"
              />
            </g>
          ) : (
            <g>
              <ellipse
                cx="0"
                cy="0"
                rx="40"
                ry="31"
                fill="url(#centerGemGrad)"
                stroke="#FFFFFF"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <ellipse
                cx="0"
                cy="0"
                rx="22"
                ry="16"
                fill="#FFFFFF"
                fillOpacity="0.18"
                stroke="#FFFFFF"
                strokeOpacity="0.5"
                strokeWidth="1"
              />
            </g>
          )}

          {/* Four hand-forged claw prongs (non-bezel styles) */}
          {setting.style !== 'Bezel' && (
            <g fill={metalInfo.swatchHex} stroke={metalInfo.strokeHex} strokeWidth="1">
              <circle cx="-27" cy="-23" r="4.5" />
              <circle cx="27" cy="-23" r="4.5" />
              <circle cx="-27" cy="23" r="4.5" />
              <circle cx="27" cy="23" r="4.5" />
            </g>
          )}
        </g>
      </svg>

      <div className="mt-4 w-full border-t border-[#DEDCE2] pt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#717975]">
        <span>
          {metalInfo.label} · {setting.bandWidthMm.toFixed(1)}mm Band
        </span>
        <span className="italic font-serif text-sm text-[#00271E]">
          {engraving.trim() ? `“${engraving.trim()}”` : 'Complimentary inside engraving'}
        </span>
      </div>
    </div>
  );
}
