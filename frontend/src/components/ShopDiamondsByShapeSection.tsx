import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { GemstoneType } from '../data/catalog';

interface ShopDiamondsByShapeSectionProps {
  onFilterDiamondShape: (type: GemstoneType | 'All', shape?: string) => void;
}

interface DiamondShapeItem {
  id: string;
  label: string;
  solitaireCaption: string;
  shapeImage: string;
  ringImage: string;
  vaultShapeFilter: string;
}

const DIAMOND_SHAPES: DiamondShapeItem[] = [
  {
    id: 'oval',
    label: 'Oval',
    solitaireCaption: 'OVAL SOLITAIRE',
    shapeImage: '/assets/gems/shape-oval.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-oval.png',
    vaultShapeFilter: 'Oval',
  },
  {
    id: 'round',
    label: 'Round',
    solitaireCaption: 'ROUND SOLITAIRE',
    shapeImage: '/assets/gems/shape-round.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-round.png',
    vaultShapeFilter: 'Round',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    solitaireCaption: 'EMERALD SOLITAIRE',
    shapeImage: '/assets/gems/shape-emerald-white.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-emerald.png',
    vaultShapeFilter: 'Emerald Cut',
  },
  {
    id: 'marquise',
    label: 'Marquise',
    solitaireCaption: 'MARQUISE SOLITAIRE',
    shapeImage: '/assets/gems/shape-marquise.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-marquise.png',
    vaultShapeFilter: 'Marquise',
  },
  {
    id: 'radiant',
    label: 'Radiant',
    solitaireCaption: 'RADIANT SOLITAIRE',
    shapeImage: '/assets/gems/shape-radiant.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-radiant.png',
    vaultShapeFilter: 'Radiant',
  },
  {
    id: 'pear',
    label: 'Pear',
    solitaireCaption: 'PEAR SOLITAIRE',
    shapeImage: '/assets/gems/shape-pear.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-pear.png',
    vaultShapeFilter: 'Pear',
  },
  {
    id: 'elongated-cushion',
    label: 'Elongated Cushion',
    solitaireCaption: 'ELONGATED CUSHION SOLITAIRE',
    shapeImage: '/assets/gems/shape-elongated-cushion.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-elongated-cushion.png',
    vaultShapeFilter: 'Cushion',
  },
  {
    id: 'cushion',
    label: 'Cushion',
    solitaireCaption: 'CUSHION SOLITAIRE',
    shapeImage: '/assets/gems/shape-cushion.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-cushion.png',
    vaultShapeFilter: 'Cushion',
  },
  {
    id: 'princess',
    label: 'Princess',
    solitaireCaption: 'PRINCESS SOLITAIRE',
    shapeImage: '/assets/gems/shape-princess.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-princess.png',
    vaultShapeFilter: 'Princess',
  },
  {
    id: 'asscher',
    label: 'Asscher',
    solitaireCaption: 'ASSCHER SOLITAIRE',
    shapeImage: '/assets/gems/shape-asscher.png?v=hd2',
    ringImage: '/assets/diamond-rings/ring-asscher.png',
    vaultShapeFilter: 'Asscher',
  },
];

export function ShopDiamondsByShapeSection({
  onFilterDiamondShape,
}: ShopDiamondsByShapeSectionProps) {
  const [selectedId, setSelectedId] = useState<string>('oval');

  const activeShape =
    DIAMOND_SHAPES.find((shape) => shape.id === selectedId) ?? DIAMOND_SHAPES[0];

  const handleShapeClick = (shape: DiamondShapeItem) => {
    setSelectedId(shape.id);
    const isDesktopHover =
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px) and (hover: hover)').matches;
    if (isDesktopHover) {
      onFilterDiamondShape('Diamond', shape.vaultShapeFilter);
    }
  };

  return (
    <section className="bg-white border-b border-[#DEDCE2] py-14 sm:py-16 lg:py-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Heading + Live Solitaire Diamond Ring Preview */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <h2 className="font-serif text-3xl sm:text-[38px] font-normal text-[#00271E] tracking-[-0.01em] text-center mb-2">
              Shop Diamonds by Shape
            </h2>

            {/* Synchronized 10-Ring Studio Showcase (Instant Zero-Flicker Crossfade) */}
            <button
              type="button"
              onClick={() => onFilterDiamondShape('Diamond', activeShape.vaultShapeFilter)}
              aria-label={`Explore ${activeShape.label} Solitaire Diamond Rings`}
              className="group relative w-full max-w-[270px] sm:max-w-[310px] aspect-square bg-white overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00271E]"
            >
              {DIAMOND_SHAPES.map((item) => {
                const isCurrent = item.id === activeShape.id;
                return (
                  <img
                    key={item.id}
                    src={item.ringImage}
                    alt={`${item.label} diamond platinum solitaire engagement ring`}
                    aria-hidden={!isCurrent}
                    referrerPolicy="no-referrer"
                    decoding="sync"
                    className={`absolute inset-0 w-full h-full object-contain p-2 contrast-[1.03] transition-all duration-300 ease-out ${
                      isCurrent
                        ? 'opacity-100 scale-100 z-[1] group-hover:scale-[1.03]'
                        : 'opacity-0 scale-[0.97] z-0 pointer-events-none'
                    }`}
                  />
                );
              })}
            </button>

            <p className="text-[11px] font-mono font-medium tracking-[0.16em] uppercase text-[#765A2B] mt-1">
              {activeShape.solitaireCaption}
            </p>

            <button
              type="button"
              onClick={() => onFilterDiamondShape('Diamond', activeShape.vaultShapeFilter)}
              className="mt-4 inline-flex items-center justify-center gap-2 bg-[#00271E] hover:bg-[#143D33] active:bg-[#001D16] text-white px-6 py-3 rounded-sm text-[11px] font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer min-h-[44px] shadow-xs"
            >
              <span>Shop {activeShape.label} Diamonds</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right Column: 5x2 Grid of 10 Crystal-Clear Loose Diamond Cuts */}
          <div className="lg:col-span-8">
            <p className="lg:hidden text-[11px] font-mono tracking-[0.12em] uppercase text-[#717975] text-center mb-5">
              Tap any shape to preview on the ring
            </p>
            <div
              role="list"
              aria-label="Shop diamonds by shape"
              className="grid grid-cols-2 sm:grid-cols-5 gap-x-4 gap-y-6 sm:gap-y-10"
            >
              {DIAMOND_SHAPES.map((shape) => {
                const isSelected = shape.id === activeShape.id;
                return (
                  <button
                    key={shape.id}
                    type="button"
                    onMouseEnter={() => setSelectedId(shape.id)}
                    onFocus={() => setSelectedId(shape.id)}
                    onClick={() => handleShapeClick(shape)}
                    aria-pressed={isSelected}
                    aria-label={`Preview ${shape.label} diamond ring`}
                    className={`group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00271E] py-2 px-1.5 rounded-sm transition-colors ${
                      isSelected ? 'bg-[#F4F6F5] lg:bg-transparent' : 'hover:bg-[#FAF9FD] lg:hover:bg-transparent'
                    }`}
                  >
                    <div className="h-[68px] sm:h-[74px] flex items-center justify-center">
                      <img
                        src={shape.shapeImage}
                        alt={`${shape.label} cut loose diamond`}
                        referrerPolicy="no-referrer"
                        decoding="sync"
                        className={`h-[56px] sm:h-[62px] w-auto max-w-[78px] object-contain contrast-[1.06] drop-shadow-[0_6px_12px_rgba(0,39,30,0.16)] transition-transform duration-200 ${
                          isSelected
                            ? '-translate-y-1 scale-110'
                            : 'group-hover:-translate-y-1 group-hover:scale-105'
                        }`}
                      />
                    </div>
                    <span
                      className={`mt-3 text-[13px] sm:text-sm leading-snug pb-1 border-b-2 transition-colors ${
                        isSelected
                          ? 'text-[#00271E] font-bold border-[#765A2B]'
                          : 'text-[#4B524E] font-normal border-transparent group-hover:text-[#00271E]'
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
