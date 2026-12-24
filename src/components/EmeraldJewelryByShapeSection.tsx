import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  type GemstoneType,
  type JewelryCategory,
  type JewelryPiece,
} from '../data/catalog';

type JewelryShowcaseCategoryId = 'rings' | 'necklaces' | 'earrings' | 'hand-jewelry';

interface EmeraldShapeOption {
  id: string;
  label: string;
  shortUpper: string;
  shapeFilter: string;
  image: string;
  cutout: string;
  /** Subtle per-cut scale multiplier so elongated vs square cuts fit prongs naturally */
  ringScale?: number;
  necklaceScale?: number;
  earringScale?: number;
  handScale?: number;
}

interface JewelryCategoryOption {
  id: JewelryShowcaseCategoryId;
  label: string;
  subtitle: string;
  cardImage: string;
  settingBaseImage: string;
  catalogCategory: JewelryCategory;
  ctaSuffix: string;
  captionSuffix: string;
}

const EMERALD_SHAPE_OPTIONS: EmeraldShapeOption[] = [
  {
    id: 'oval',
    label: 'Oval',
    shortUpper: 'OVAL',
    shapeFilter: 'Oval',
    image: '/assets/studio-emeralds/oval-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/oval-cut.png',
    ringScale: 1.14,
    necklaceScale: 1.05,
    earringScale: 0.96,
    handScale: 1.06,
  },
  {
    id: 'round',
    label: 'Round',
    shortUpper: 'ROUND',
    shapeFilter: 'Round',
    image: '/assets/studio-emeralds/round-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/round-cut.png',
    ringScale: 1.04,
    necklaceScale: 0.96,
    earringScale: 0.88,
    handScale: 0.98,
  },
  {
    id: 'emerald',
    label: 'Emerald',
    shortUpper: 'EMERALD CUT',
    shapeFilter: 'Emerald Cut',
    image: '/assets/studio-emeralds/emerald-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/emerald-cut.png',
    ringScale: 1.06,
    necklaceScale: 1.04,
    earringScale: 0.94,
    handScale: 1.02,
  },
  {
    id: 'marquise',
    label: 'Marquise',
    shortUpper: 'MARQUISE',
    shapeFilter: 'Marquise',
    image: '/assets/studio-emeralds/marquise-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/marquise-cut.png',
    ringScale: 1.26,
    necklaceScale: 1.12,
    earringScale: 1.06,
    handScale: 1.14,
  },
  {
    id: 'radiant',
    label: 'Radiant',
    shortUpper: 'RADIANT',
    shapeFilter: 'Radiant',
    image: '/assets/studio-emeralds/radiant-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/radiant-cut.png',
    ringScale: 1.04,
    necklaceScale: 0.98,
    earringScale: 0.88,
    handScale: 1.0,
  },
  {
    id: 'pear',
    label: 'Pear',
    shortUpper: 'PEAR',
    shapeFilter: 'Pear',
    image: '/assets/studio-emeralds/pear-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/pear-cut.png',
    ringScale: 1.18,
    necklaceScale: 1.06,
    earringScale: 1.0,
    handScale: 1.08,
  },
  {
    id: 'elongated-cushion',
    label: 'Elongated Cushion',
    shortUpper: 'ELONGATED CUSHION',
    shapeFilter: 'Cushion',
    image: '/assets/studio-emeralds/cushion-vivid.jpg',
    cutout: '/assets/studio-emeralds/cutouts/cushion-vivid.png',
    ringScale: 1.06,
    necklaceScale: 1.03,
    earringScale: 0.94,
    handScale: 1.02,
  },
  {
    id: 'cushion',
    label: 'Cushion',
    shortUpper: 'CUSHION',
    shapeFilter: 'Cushion',
    image: '/assets/studio-emeralds/cushion-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/cushion-cut.png',
    ringScale: 1.02,
    necklaceScale: 0.96,
    earringScale: 0.88,
    handScale: 0.98,
  },
  {
    id: 'princess',
    label: 'Princess',
    shortUpper: 'PRINCESS',
    shapeFilter: 'Princess',
    image: '/assets/studio-emeralds/princess-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/princess-cut.png',
    ringScale: 0.98,
    necklaceScale: 0.95,
    earringScale: 0.86,
    handScale: 0.96,
  },
  {
    id: 'asscher',
    label: 'Asscher',
    shortUpper: 'ASSCHER',
    shapeFilter: 'Asscher',
    image: '/assets/studio-emeralds/asscher-cut.jpg',
    cutout: '/assets/studio-emeralds/cutouts/asscher-cut.png',
    ringScale: 1.0,
    necklaceScale: 0.98,
    earringScale: 0.88,
    handScale: 0.98,
  },
];

const HAND_BANGLE_STATIONS = [
  { id: 's1', left: 40.3, top: 26.8, width: 9.8, height: 11.8, rotate: 36 },
  { id: 's2', left: 33.3, top: 41.2, width: 9.5, height: 12.0, rotate: 23 },
  { id: 's3', left: 28.8, top: 57.2, width: 9.2, height: 11.8, rotate: 10 },
  { id: 's4', left: 28.3, top: 72.5, width: 9.0, height: 10.8, rotate: -14 },
] as const;

const JEWELRY_CATEGORIES: JewelryCategoryOption[] = [
  {
    id: 'rings',
    label: 'Rings',
    subtitle: 'Solitaire & Halo Rings',
    cardImage: '/assets/studio-emeralds/jewelry-ring.jpg',
    settingBaseImage: '/assets/studio-emeralds/setting-ring.jpg',
    catalogCategory: 'Engagement Rings',
    ctaSuffix: 'RINGS',
    captionSuffix: 'EMERALD SOLITAIRE RING',
  },
  {
    id: 'necklaces',
    label: 'Necklaces',
    subtitle: 'Pendants & Chains',
    cardImage: '/assets/studio-emeralds/jewelry-necklace.jpg',
    settingBaseImage: '/assets/studio-emeralds/setting-necklace.jpg',
    catalogCategory: 'Necklaces',
    ctaSuffix: 'NECKLACES',
    captionSuffix: 'EMERALD PENDANT NECKLACE',
  },
  {
    id: 'earrings',
    label: 'Earrings',
    subtitle: 'Drops & Studs',
    cardImage: '/assets/studio-emeralds/jewelry-earrings.jpg',
    settingBaseImage: '/assets/studio-emeralds/setting-earrings.jpg',
    catalogCategory: 'Earrings',
    ctaSuffix: 'EARRINGS',
    captionSuffix: 'EMERALD DROP EARRINGS',
  },
  {
    id: 'hand-jewelry',
    label: 'Hand Jewelry',
    subtitle: 'Tennis Bracelets & Bangles',
    cardImage: '/assets/studio-emeralds/jewelry-hand.jpg',
    settingBaseImage: '/assets/studio-emeralds/setting-hand.jpg',
    catalogCategory: 'Bracelets',
    ctaSuffix: 'HAND JEWELRY',
    captionSuffix: 'EMERALD BANGLE',
  },
];

interface EmeraldJewelryByShapeSectionProps {
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string) => void;
  onFilterJewelry: (category: JewelryCategory | 'All', isGifts?: boolean) => void;
  onInspectJewelry?: (piece: JewelryPiece) => void;
}

/**
 * Renders the steady platinum jewelry setting while dynamically swapping ONLY
 * the mounted Zambian Emerald stone(s) inside the setting on shape hover/select.
 */
function LiveMountedJewelryPreview({
  category,
  shape,
}: {
  category: JewelryCategoryOption;
  shape: EmeraldShapeOption;
}) {
  return (
    <div className="relative w-full h-full bg-white select-none">
      {/* Steady Platinum Jewelry Setting Base (never changes while hovering emerald cuts) */}
      <img
        src={category.settingBaseImage}
        alt={`Platinum ${category.label} setting`}
        referrerPolicy="no-referrer"
        decoding="async"
        className="w-full h-full object-contain pointer-events-none"
      />

      {/* Dynamic Mounted Zambian Emerald Stone(s) — swaps cleanly on hover */}
      {category.id === 'rings' && (
        <>
          <div
            style={{
              left: '45%',
              top: '23.6%',
              width: `${25.5 * (shape.ringScale ?? 1)}%`,
              height: `${25.5 * (shape.ringScale ?? 1)}%`,
              transform: 'translate(-50%, -50%) scaleY(0.63) rotate(-45deg)',
            }}
            className="absolute flex items-center justify-center pointer-events-none transition-transform duration-200 ease-out"
          >
            <img
              key={`ring-${shape.id}`}
              src={shape.cutout}
              alt={`${shape.label} Cut Zambian Emerald mounted in platinum cathedral solitaire ring`}
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-full object-contain drop-shadow-[0_4px_7px_rgba(0,39,30,0.3)]"
            />
          </div>
          {/* Foreground platinum front & side claw tips so the stone sits locked inside the prongs */}
          <img
            src="/assets/studio-emeralds/setting-ring-prongs-front.png"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            decoding="async"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />
        </>
      )}

      {category.id === 'necklaces' && (
        <div
          style={{
            left: '50%',
            top: '67.6%',
            width: `${17.6 * (shape.necklaceScale ?? 1)}%`,
            height: `${17.6 * (shape.necklaceScale ?? 1)}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none transition-transform duration-200 ease-out"
        >
          <img
            key={`necklace-${shape.id}`}
            src={shape.cutout}
            alt={`${shape.label} Cut Zambian Emerald mounted in platinum pendant necklace`}
            referrerPolicy="no-referrer"
            decoding="async"
            className="w-full h-full object-contain drop-shadow-[0_4px_7px_rgba(0,39,30,0.24)]"
          />
        </div>
      )}

      {category.id === 'earrings' && (
        <>
          {/* Left Earring Drop */}
          <div
            style={{
              left: '32.6%',
              top: '47.6%',
              width: `${24.5 * (shape.earringScale ?? 1)}%`,
              height: `${27.5 * (shape.earringScale ?? 1)}%`,
            }}
            className="absolute -translate-x-1/2 flex items-start justify-center pointer-events-none transition-transform duration-200 ease-out"
          >
            <img
              key={`earring-l-${shape.id}`}
              src={shape.cutout}
              alt={`${shape.label} Cut Zambian Emerald left drop earring`}
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-full object-contain object-top drop-shadow-[0_4px_7px_rgba(0,39,30,0.22)]"
            />
          </div>
          {/* Right Earring Drop */}
          <div
            style={{
              left: '67.4%',
              top: '47.6%',
              width: `${24.5 * (shape.earringScale ?? 1)}%`,
              height: `${27.5 * (shape.earringScale ?? 1)}%`,
            }}
            className="absolute -translate-x-1/2 flex items-start justify-center pointer-events-none transition-transform duration-200 ease-out"
          >
            <img
              key={`earring-r-${shape.id}`}
              src={shape.cutout}
              alt={`${shape.label} Cut Zambian Emerald right drop earring`}
              referrerPolicy="no-referrer"
              decoding="async"
              className="w-full h-full object-contain object-top drop-shadow-[0_4px_7px_rgba(0,39,30,0.22)]"
            />
          </div>
        </>
      )}

      {category.id === 'hand-jewelry' && (
        <>
          {HAND_BANGLE_STATIONS.map((station) => (
            <div
              key={station.id}
              style={{
                left: `${station.left}%`,
                top: `${station.top}%`,
                width: `${station.width * (shape.handScale ?? 1)}%`,
                height: `${station.height * (shape.handScale ?? 1)}%`,
                transform: `translate(-50%, -50%) rotate(${station.rotate}deg)`,
              }}
              className="absolute flex items-center justify-center pointer-events-none transition-transform duration-200 ease-out"
            >
              <img
                key={`hand-${station.id}-${shape.id}`}
                src={shape.cutout}
                alt={`${shape.label} Cut Zambian Emerald set in stacked platinum bangle`}
                referrerPolicy="no-referrer"
                decoding="async"
                className="w-full h-full object-contain drop-shadow-[0_2px_4px_rgba(0,39,30,0.26)]"
              />
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export function EmeraldJewelryByShapeSection({
  onFilterGemstone,
  onFilterJewelry,
}: EmeraldJewelryByShapeSectionProps) {
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<JewelryShowcaseCategoryId>('rings');
  const [selectedShapeId, setSelectedShapeId] = useState<string>('asscher');

  const activeCategory =
    JEWELRY_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? JEWELRY_CATEGORIES[0];
  const activeShape =
    EMERALD_SHAPE_OPTIONS.find((s) => s.id === selectedShapeId) ??
    EMERALD_SHAPE_OPTIONS[EMERALD_SHAPE_OPTIONS.length - 1];

  const handlePrimaryCta = () => {
    onFilterJewelry(activeCategory.catalogCategory, false);
  };

  return (
    <section
      aria-labelledby="shop-zambian-emeralds-by-shape-heading"
      className="bg-white border-b border-[#DEDCE2] py-16 lg:py-24"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Row: Editorial Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2
              id="shop-zambian-emeralds-by-shape-heading"
              className="font-serif text-3xl sm:text-[42px] font-normal text-[#00271E] leading-[1.12] tracking-[-0.01em] text-balance"
            >
              Shop Zambian Emeralds by Shape
            </h2>
            <p className="text-xs sm:text-sm text-[#68716D] mt-2">
              Select a jewelry category below, then hover any Zambian emerald cut to preview it live in the setting.
            </p>
          </div>
        </div>

        {/* TOP 4-Category Visual Selector: Rings, Necklaces, Earrings, Hand Jewelry */}
        <div
          role="tablist"
          aria-label="Select Zambian emerald jewelry category"
          className="mt-7 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {JEWELRY_CATEGORIES.map((category) => {
            const isActive = category.id === selectedCategoryId;
            return (
              <div
                key={category.id}
                className={`group flex flex-col bg-white border transition-colors ${
                  isActive
                    ? 'border-[#00271E] shadow-[0_8px_24px_rgba(0,39,30,0.06)]'
                    : 'border-[#E6E4EA] hover:border-[#765A2B]'
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategoryId(category.id)}
                  className="flex flex-col items-center text-center p-4 sm:p-5 flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00271E]"
                >
                  <div className="w-full h-24 sm:h-32 bg-white flex items-center justify-center overflow-hidden p-1">
                    <img
                      src={category.cardImage}
                      alt={`Zambian Emerald ${category.label}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                  <span
                    className={`font-serif text-lg sm:text-[20px] font-medium mt-3 leading-tight pb-1 border-b-2 transition-colors ${
                      isActive
                        ? 'text-[#00271E] border-[#765A2B]'
                        : 'text-[#00271E] border-transparent'
                    }`}
                  >
                    {category.label}
                  </span>
                  <span className="text-xs text-[#68716D] mt-1">
                    {category.subtitle}
                  </span>
                </button>

                <div className="border-t border-[#F0EEF3] px-4 py-2.5 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => onFilterJewelry(category.catalogCategory, false)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] uppercase text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer py-1 whitespace-nowrap"
                  >
                    <span>Explore {category.label}</span>
                    <ArrowRight className="w-3 h-3 shrink-0" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* BOTTOM Main 2-Column Interactive Preview: Steady Jewelry Setting (Left) + 5x2 Zambian Emerald Cut Selector (Right) */}
        <div className="mt-12 lg:mt-14 pt-10 border-t border-[#ECEAEF] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Rock-Steady Jewelry Setting where ONLY the mounted Emerald changes on hover */}
          <div className="lg:col-span-4 flex flex-col items-center text-center">
            <button
              type="button"
              onClick={handlePrimaryCta}
              aria-label={`View ${activeShape.label} ${activeCategory.label}`}
              className="group relative w-[260px] h-[260px] sm:w-[310px] sm:h-[310px] bg-white flex items-center justify-center overflow-hidden p-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00271E]"
            >
              <LiveMountedJewelryPreview
                category={activeCategory}
                shape={activeShape}
              />
            </button>

            <p className="mt-3 text-[11px] font-mono tracking-[0.2em] uppercase text-[#765A2B]">
              {activeShape.shortUpper} {activeCategory.captionSuffix}
            </p>

            <button
              type="button"
              onClick={handlePrimaryCta}
              className="mt-4 inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#00271E] hover:bg-[#143D33] text-white text-[11px] font-semibold tracking-[0.14em] uppercase rounded-[3px] transition-colors cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              <span>
                Shop {activeShape.shortUpper} {activeCategory.ctaSuffix}
              </span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => onFilterGemstone('Emerald', activeShape.shapeFilter)}
              className="mt-3 text-xs text-[#555B58] hover:text-[#00271E] underline underline-offset-4 transition-colors cursor-pointer py-1"
            >
              Explore loose {activeShape.label} Zambian Emeralds
            </button>
          </div>

          {/* Right Column: Clean 5x2 Grid of 10 Pure-White Studio Zambian Emerald Shapes */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-10">
              {EMERALD_SHAPE_OPTIONS.map((shape) => {
                const isActive = shape.id === selectedShapeId;
                return (
                  <button
                    key={shape.id}
                    type="button"
                    onMouseEnter={() => setSelectedShapeId(shape.id)}
                    onFocus={() => setSelectedShapeId(shape.id)}
                    onClick={() => setSelectedShapeId(shape.id)}
                    aria-pressed={isActive}
                    className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00271E] py-1"
                  >
                    <div className="w-[78px] h-[78px] sm:w-[88px] sm:h-[88px] bg-white flex items-center justify-center overflow-hidden p-1.5">
                      <img
                        src={shape.image}
                        alt={`${shape.label} Cut Zambian Emerald`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full object-contain transition-transform duration-200 ease-out ${
                          isActive
                            ? 'scale-[1.07]'
                            : 'group-hover:scale-[1.06]'
                        }`}
                      />
                    </div>
                    <span
                      className={`mt-2.5 text-[13px] leading-snug pb-1.5 border-b-2 transition-colors ${
                        isActive
                          ? 'text-[#00271E] font-semibold border-[#765A2B]'
                          : 'text-[#3C4240] font-normal border-transparent group-hover:text-[#00271E]'
                      }`}
                    >
                      {shape.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
