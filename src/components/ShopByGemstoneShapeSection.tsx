import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, ShoppingCart, X } from 'lucide-react';
import {
  type GemstoneItem,
  type GemstoneType,
  type JewelryPiece,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';

interface ShopByGemstoneShapeSectionProps {
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string) => void;
  onBrowseAllShapes: () => void;
  onBrowseRings?: () => void;
  onInspectGem?: (gem: GemstoneItem) => void;
  onInspectJewelry?: (piece: JewelryPiece) => void;
}

interface CutDefinition {
  id: string;
  label: string;
  shapeFilter: string;
  iconImage: string;
}

const EMERALD_CUTS: CutDefinition[] = [
  { id: 'round', label: 'Round', shapeFilter: 'Round', iconImage: '/assets/emeralds/emerald-round.png' },
  { id: 'oval', label: 'Oval', shapeFilter: 'Oval', iconImage: '/assets/emeralds/emerald-oval.png' },
  { id: 'cushion', label: 'Cushion', shapeFilter: 'Cushion', iconImage: '/assets/emeralds/emerald-cushion.png' },
  { id: 'emerald', label: 'Emerald', shapeFilter: 'Emerald Cut', iconImage: '/assets/emeralds/emerald-emerald.png' },
  { id: 'pear', label: 'Pear', shapeFilter: 'Pear', iconImage: '/assets/emeralds/emerald-pear.png' },
  { id: 'marquise', label: 'Marquise', shapeFilter: 'Marquise', iconImage: '/assets/emeralds/emerald-marquise.png' },
  { id: 'asscher', label: 'Asscher', shapeFilter: 'Asscher', iconImage: '/assets/emeralds/emerald-asscher.png' },
  { id: 'radiant', label: 'Radiant', shapeFilter: 'Radiant', iconImage: '/assets/emeralds/emerald-radiant.png' },
];

type TrayCardItem =
  | { kind: 'gemstone'; gem: GemstoneItem }
  | { kind: 'ring'; piece: JewelryPiece };

/* ============================================================================
 * REUSABLE CRISP REAL-CATALOG PRODUCT CAROUSEL TRAY (4 Cards + < > Pagination)
 * ============================================================================ */
function ExpandableCatalogTray({
  heading,
  subtitle,
  totalCount,
  isPinned,
  items,
  viewAllLabel,
  onViewAll,
  onUnpin,
  onInspectGem,
  onInspectJewelry,
  onFallbackFilter,
}: {
  heading: string;
  subtitle: string;
  totalCount: number;
  isPinned: boolean;
  items: TrayCardItem[];
  viewAllLabel: string;
  onViewAll: () => void;
  onUnpin: () => void;
  onInspectGem?: (gem: GemstoneItem) => void;
  onInspectJewelry?: (piece: JewelryPiece) => void;
  onFallbackFilter: () => void;
}) {
  const {
    addToCart,
    formatPrice,
    isWishlisted,
    toggleWishlistGemstone,
    toggleWishlistJewelry,
    setCartOpen,
  } = useStore();
  const [startIndex, setStartIndex] = useState(0);

  if (items.length === 0) return null;

  const safeStart = startIndex >= items.length ? 0 : startIndex;
  const visibleCount = Math.min(4, items.length);
  const visibleItems: TrayCardItem[] = [];
  for (let i = 0; i < visibleCount; i += 1) {
    visibleItems.push(items[(safeStart + i) % items.length]);
  }

  const canPaginate = items.length > 4;

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 4 + items.length) % items.length);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 4) % items.length);
  };

  const handleAddItemToCart = (entry: TrayCardItem) => {
    if (entry.kind === 'gemstone') {
      const g = entry.gem;
      addToCart({
        cartKey: `gem-${g.id}`,
        itemType: 'gemstone',
        title: g.title,
        subtitle: `${g.carat.toFixed(2)} ct ${g.shape} · ${g.origin}`,
        price: g.price,
        quantity: 1,
        imageUrl: g.imageUrl,
        meta: {
          gemstoneId: g.id,
        },
      });
    } else {
      const p = entry.piece;
      addToCart({
        cartKey: `jewelry-${p.id}`,
        itemType: 'jewelry',
        title: p.title,
        subtitle: `${p.caratTotal.toFixed(2)} ct · ${p.metalLabel}`,
        price: p.price,
        quantity: 1,
        imageUrl: p.imageUrl,
        meta: {
          jewelryId: p.id,
        },
      });
    }
    setCartOpen(true);
  };

  return (
    <div className="mt-8 pt-4 border-t border-[#C9A45C]/25">
      {/* Sub-heading with live match count + View All */}
      <div className="flex flex-col items-center text-center mb-7 relative">
        <div className="flex items-center justify-center gap-4">
          <span className="w-12 sm:w-20 h-px bg-[#C9A45C]/55" aria-hidden="true" />
          <h3 className="font-serif text-2xl sm:text-[26px] font-normal text-white tracking-[0.02em]">
            {heading}
          </h3>
          <span className="w-12 sm:w-20 h-px bg-[#C9A45C]/55" aria-hidden="true" />
        </div>
        <p className="text-[11px] font-mono tracking-[0.12em] uppercase text-[#A5CFC1] mt-1.5">
          {subtitle} · {totalCount.toLocaleString()} Available
        </p>

        {isPinned && (
          <button
            type="button"
            onClick={onUnpin}
            aria-label={`Close ${heading} showcase`}
            className="absolute right-0 top-0 w-8 h-8 rounded-full border border-[#C9A45C]/50 text-[#F3D999] hover:bg-[#C9A45C]/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Carousel Row with Left & Right Circular Arrows */}
      <div className="relative flex items-center gap-3 sm:gap-4">
        {canPaginate && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label={`Previous ${heading}`}
            className="hidden sm:flex w-10 h-10 shrink-0 rounded-full border border-[#C9A45C]/65 bg-[#03140F]/80 text-[#F3D999] hover:bg-[#765A2B] hover:text-white items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleItems.map((entry) => {
            const isGem = entry.kind === 'gemstone';
            const id = isGem ? entry.gem.id : entry.piece.id;
            const sku = isGem ? entry.gem.sku : entry.piece.sku;
            const title = isGem ? entry.gem.title : entry.piece.title;
            const imageUrl = isGem ? entry.gem.imageUrl : entry.piece.imageUrl;
            const price = isGem ? entry.gem.price : entry.piece.price;
            const originalPrice = !isGem ? entry.piece.originalPrice : undefined;
            const specLine = isGem
              ? `${entry.gem.carat.toFixed(2)} ct · ${entry.gem.shape} · ${entry.gem.certification}`
              : `${entry.piece.caratTotal.toFixed(2)} ct · ${entry.piece.shape ?? 'Emerald'} · ${entry.piece.metalLabel}`;
            const saved = isWishlisted(id);

            const handleInspect = () => {
              if (isGem && onInspectGem) {
                onInspectGem(entry.gem);
              } else if (!isGem && onInspectJewelry) {
                onInspectJewelry(entry.piece);
              } else {
                onFallbackFilter();
              }
            };

            const handleWishlist = () => {
              if (isGem) {
                void toggleWishlistGemstone(entry.gem);
              } else {
                void toggleWishlistJewelry(entry.piece);
              }
            };

            return (
              <article
                key={id}
                className="group relative bg-[#04110D]/95 border border-[#C9A45C]/45 rounded-md overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#F3D999]/85 hover:-translate-y-0.5 shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
              >
                {/* Top-left SKU tag & Top-right Wishlist Heart */}
                <span className="absolute top-3 left-3 z-10 bg-white/95 border border-[#DEDCE2] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#00271E] tracking-[0.06em]">
                  ID {sku}
                </span>
                <button
                  type="button"
                  onClick={handleWishlist}
                  aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer"
                >
                  <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#8E6D3B] text-[#8E6D3B]' : ''}`} />
                </button>

                {/* Crisp Studio Product Image on Pure White (Zero Blur / Zero Cropping) */}
                <button
                  type="button"
                  onClick={handleInspect}
                  className="block w-full aspect-square overflow-hidden bg-white p-4 cursor-pointer"
                >
                  <img
                    src={imageUrl}
                    alt={title}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </button>

                {/* Centered Luxury Typography + Add to Cart */}
                <div className="px-4 pt-4 pb-5 flex-1 flex flex-col items-center text-center justify-between border-t border-[#C9A45C]/25">
                  <div className="w-full">
                    <button
                      type="button"
                      onClick={handleInspect}
                      className="font-serif text-[15.5px] font-normal text-white hover:text-[#FFD799] transition-colors leading-snug cursor-pointer line-clamp-2"
                    >
                      {title}
                    </button>
                    <p className="text-[11px] font-mono text-[#A5CFC1]/95 mt-1.5 tabular-nums truncate">
                      {specLine}
                    </p>
                  </div>

                  <div className="mt-3.5 w-full flex flex-col items-center gap-3">
                    <div className="flex items-baseline gap-2">
                      <p className="font-mono text-base font-bold text-white tabular-nums">
                        {formatPrice(price)}
                      </p>
                      {originalPrice && originalPrice > price && (
                        <span className="font-mono text-xs text-white/50 line-through tabular-nums">
                          {formatPrice(originalPrice)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddItemToCart(entry)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full border border-[#C9A45C]/80 text-[#F3D999] hover:bg-[#765A2B] hover:border-[#765A2B] hover:text-white text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {canPaginate && (
          <button
            type="button"
            onClick={handleNext}
            aria-label={`Next ${heading}`}
            className="hidden sm:flex w-10 h-10 shrink-0 rounded-full border border-[#C9A45C]/65 bg-[#03140F]/80 text-[#F3D999] hover:bg-[#765A2B] hover:text-white items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Mobile Pagination + View All Matching Link */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {canPaginate && (
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous ${heading}`}
              className="w-9 h-9 rounded-full border border-[#C9A45C]/65 bg-[#03140F]/80 text-[#F3D999] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next ${heading}`}
              className="w-9 h-9 rounded-full border border-[#C9A45C]/65 bg-[#03140F]/80 text-[#F3D999] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-2 px-5 py-2 border border-[#C9A45C]/70 bg-[#031610]/80 text-[#F3D999] hover:bg-[#765A2B] hover:border-[#765A2B] hover:text-white text-[11px] font-mono tracking-[0.12em] uppercase transition-colors cursor-pointer"
        >
          <span>{viewAllLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * MAIN SECTION: SHOP BY EMERALDS (LOOSE STONES) + SHOP EMERALDS BY SHAPE (RINGS)
 * ============================================================================ */
export function ShopByGemstoneShapeSection({
  onFilterGemstone,
  onBrowseAllShapes,
  onBrowseRings,
  onInspectGem,
  onInspectJewelry,
}: ShopByGemstoneShapeSectionProps) {
  const { gemstones, jewelryCollections } = useStore();

  const [hoveredGemId, setHoveredGemId] = useState<string | null>(null);
  const [pinnedGemId, setPinnedGemId] = useState<string | null>(null);

  const [hoveredShapeId, setHoveredShapeId] = useState<string | null>(null);
  const [pinnedShapeId, setPinnedShapeId] = useState<string | null>(null);

  // Pre-group real catalog loose Zambian Emeralds by exact shape
  const looseByCut = useMemo(() => {
    const map = new Map<string, GemstoneItem[]>();
    for (const cut of EMERALD_CUTS) {
      const target = cut.shapeFilter.toLowerCase();
      const matched = gemstones.filter(
        (g) => g.imageUrl && g.shape.toLowerCase() === target,
      );
      map.set(cut.id, matched);
    }
    return map;
  }, [gemstones]);

  // Pre-group real catalog Zambian Emerald Rings by exact shape
  const ringsByShape = useMemo(() => {
    const map = new Map<string, JewelryPiece[]>();
    for (const cut of EMERALD_CUTS) {
      const target = cut.shapeFilter.toLowerCase();
      const matched = jewelryCollections.filter(
        (r) => r.imageUrl && (r.shape ?? '').toLowerCase() === target,
      );
      map.set(cut.id, matched);
    }
    return map;
  }, [jewelryCollections]);

  const activeGemId = hoveredGemId ?? pinnedGemId;
  const activeGemCut = EMERALD_CUTS.find((c) => c.id === activeGemId) ?? null;
  const activeLooseMatches = activeGemCut ? looseByCut.get(activeGemCut.id) ?? [] : [];
  const activeLooseTrayItems: TrayCardItem[] = useMemo(
    () => activeLooseMatches.slice(0, 12).map((gem) => ({ kind: 'gemstone', gem })),
    [activeLooseMatches],
  );

  const activeShapeId = hoveredShapeId ?? pinnedShapeId;
  const activeShapeCut = EMERALD_CUTS.find((c) => c.id === activeShapeId) ?? null;
  const activeRingMatches = activeShapeCut ? ringsByShape.get(activeShapeCut.id) ?? [] : [];
  const activeRingTrayItems: TrayCardItem[] = useMemo(
    () => activeRingMatches.slice(0, 12).map((piece) => ({ kind: 'ring', piece })),
    [activeRingMatches],
  );

  const handleGemClick = (id: string) => {
    setPinnedGemId((prev) => (prev === id ? null : id));
  };

  const handleShapeClick = (id: string) => {
    setPinnedShapeId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="relative overflow-hidden bg-[#001D15] text-white border-b border-[#0B3529]">
      {/* Crisp Architectural Deep Emerald Silk-Sheen Backdrop (Zero Blurry Stretched JPG) */}
      <div
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_90%_60%_at_50%_0%,#0B3F30_0%,#03241B_48%,#001610_100%)]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-35 bg-[radial-gradient(circle_at_20%_75%,rgba(201,164,92,0.18),transparent_48%),radial-gradient(circle_at_82%_28%,rgba(16,120,88,0.28),transparent_45%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-14">
        {/* ================================================================
         * PART 1: SHOP BY EMERALDS (Real Loose Zambian Emeralds by Cut)
         * ================================================================ */}
        <div onMouseLeave={() => setHoveredGemId(null)}>
          <div className="flex flex-col items-center text-center mb-9">
            <div className="flex items-center justify-center gap-4">
              <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/70" aria-hidden="true" />
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-[0.02em]">
                Shop by Emeralds
              </h2>
              <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/70" aria-hidden="true" />
            </div>
            <p className="text-[11px] font-mono tracking-[0.14em] uppercase text-[#A5CFC1]/90 mt-2">
              Hover or Select a Cut to Explore Certified Loose Zambian Emeralds
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-y-7 gap-x-4">
            {EMERALD_CUTS.map((cut) => {
              const isActive = activeGemId === cut.id;
              const isPinned = pinnedGemId === cut.id;
              return (
                <button
                  key={cut.id}
                  type="button"
                  onMouseEnter={() => setHoveredGemId(cut.id)}
                  onClick={() => handleGemClick(cut.id)}
                  aria-expanded={isActive}
                  className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD799] py-1"
                >
                  {/* Crisp Native-Resolution Zambian Emerald Cutout (Never Upscaled) */}
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`h-[68px] sm:h-[72px] flex items-center justify-center transition-transform duration-200 ${
                        isActive ? '-translate-y-1.5 scale-105' : 'group-hover:-translate-y-1 group-hover:scale-105'
                      }`}
                    >
                      <img
                        src={cut.iconImage}
                        alt={`${cut.label} Cut Zambian Emerald`}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        className="h-[54px] sm:h-[60px] w-auto max-w-[68px] object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.72)]"
                      />
                    </div>
                    <div
                      aria-hidden="true"
                      className="relative h-4 w-14 -mt-1 flex items-start justify-center overflow-hidden pointer-events-none"
                    >
                      <img
                        src={cut.iconImage}
                        alt=""
                        className="h-8 w-auto max-w-[56px] object-contain -scale-y-100 opacity-20 blur-[0.8px] [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.75),transparent_85%)]"
                      />
                    </div>
                  </div>

                  <span
                    className={`mt-2 text-[11px] font-mono tracking-[0.12em] uppercase transition-colors pb-1 border-b ${
                      isActive || isPinned
                        ? 'text-[#FFD799] border-[#C9A45C]'
                        : 'text-white/95 border-transparent group-hover:text-[#FFD799]'
                    }`}
                  >
                    {cut.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Expandable Loose Zambian Emeralds Tray */}
          {activeGemCut && activeLooseTrayItems.length > 0 && (
            <ExpandableCatalogTray
              key={`loose-${activeGemCut.id}`}
              heading={`${activeGemCut.label} Cut Zambian Emeralds`}
              subtitle="Certified Loose Natural Zambian Emeralds"
              totalCount={activeLooseMatches.length}
              isPinned={pinnedGemId === activeGemCut.id}
              items={activeLooseTrayItems}
              viewAllLabel={`View All ${activeLooseMatches.length.toLocaleString()} ${activeGemCut.label} Emeralds`}
              onViewAll={() => onFilterGemstone('Emerald', activeGemCut.shapeFilter)}
              onUnpin={() => {
                setPinnedGemId(null);
                setHoveredGemId(null);
              }}
              onInspectGem={onInspectGem}
              onInspectJewelry={onInspectJewelry}
              onFallbackFilter={() => onFilterGemstone('Emerald', activeGemCut.shapeFilter)}
            />
          )}
        </div>

        {/* ================================================================
         * PART 2: SHOP EMERALDS BY SHAPE (Real Zambian Emerald Rings by Shape)
         * ================================================================ */}
        <div onMouseLeave={() => setHoveredShapeId(null)}>
          <div className="flex flex-col items-center text-center mb-9">
            <div className="flex items-center justify-center gap-4">
              <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/70" aria-hidden="true" />
              <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-[0.02em]">
                Shop Emeralds by Shape
              </h2>
              <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/70" aria-hidden="true" />
            </div>
            <p className="text-[11px] font-mono tracking-[0.14em] uppercase text-[#A5CFC1]/90 mt-2">
              Hover or Select a Shape to Explore Matching Zambian Emerald Rings
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-y-7 gap-x-4">
            {EMERALD_CUTS.map((shape) => {
              const isActive = activeShapeId === shape.id;
              const isPinned = pinnedShapeId === shape.id;
              return (
                <button
                  key={shape.id}
                  type="button"
                  onMouseEnter={() => setHoveredShapeId(shape.id)}
                  onClick={() => handleShapeClick(shape.id)}
                  aria-expanded={isActive}
                  className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD799] py-1"
                >
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`h-[70px] sm:h-[76px] flex items-center justify-center transition-transform duration-200 ${
                        isActive ? '-translate-y-1.5 scale-110' : 'group-hover:-translate-y-1 group-hover:scale-105'
                      }`}
                    >
                      <svg
                        viewBox="0 0 48 48"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        className={`w-11 h-11 sm:w-12 sm:h-12 transition-colors ${
                          isActive || isPinned ? 'text-[#FFD799]' : 'text-[#A5CFC1] group-hover:text-[#FFD799]'
                        }`}
                        aria-label={`${shape.label} cut`}
                      >
                        {shape.id === 'round' && (
                          <>
                            <circle cx="24" cy="24" r="16" />
                            <circle cx="24" cy="24" r="9.5" />
                          </>
                        )}
                        {shape.id === 'oval' && (
                          <>
                            <ellipse cx="24" cy="24" rx="12" ry="17" />
                            <ellipse cx="24" cy="24" rx="7" ry="10.5" />
                          </>
                        )}
                        {shape.id === 'cushion' && (
                          <>
                            <rect x="9" y="9" width="30" height="30" rx="8" />
                            <rect x="14.5" y="14.5" width="19" height="19" rx="5" />
                          </>
                        )}
                        {shape.id === 'emerald' && (
                          <>
                            <polygon points="14,7 34,7 39,12 39,36 34,41 14,41 9,36 9,12" />
                            <polygon points="17,13 31,13 34,16 34,32 31,35 17,35 14,32 14,16" />
                          </>
                        )}
                        {shape.id === 'pear' && (
                          <>
                            <path d="M24 6C24 6 37 22 37 30a13 13 0 1 1-26 0C11 22 24 6 24 6z" />
                            <path d="M24 14C24 14 31.5 23.5 31.5 29a7.5 7.5 0 1 1-15 0C16.5 23.5 24 14 24 14z" />
                          </>
                        )}
                        {shape.id === 'marquise' && (
                          <>
                            <path d="M24 6C32 14 32 34 24 42C16 34 16 14 24 6z" />
                            <path d="M24 13C28.5 18 28.5 30 24 35C19.5 30 19.5 18 24 13z" />
                          </>
                        )}
                        {shape.id === 'asscher' && (
                          <>
                            <polygon points="15,8 33,8 40,15 40,33 33,40 15,40 8,33 8,15" />
                            <polygon points="18,14 30,14 34,18 34,30 30,34 18,34 14,30 14,18" />
                          </>
                        )}
                        {shape.id === 'radiant' && (
                          <>
                            <polygon points="13,9 35,9 39,13 39,35 35,39 13,39 9,35 9,13" />
                            <rect x="14.5" y="14.5" width="19" height="19" />
                          </>
                        )}
                      </svg>
                    </div>
                    <div
                      aria-hidden="true"
                      className="h-3 w-12 -mt-1.5 rounded-full bg-white/15 blur-md opacity-55 group-hover:opacity-90 transition-opacity"
                    />
                  </div>

                  <span
                    className={`mt-2 text-[11px] font-mono tracking-[0.12em] uppercase transition-colors pb-1 border-b ${
                      isActive || isPinned
                        ? 'text-[#FFD799] border-[#C9A45C]'
                        : 'text-white/95 border-transparent group-hover:text-[#FFD799]'
                    }`}
                  >
                    {shape.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Centered Browse All Shapes CTA */}
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={onBrowseAllShapes}
              className="inline-flex items-center gap-2 px-6 py-2.5 border border-[#C9A45C]/70 bg-[#031610]/70 text-[#F3D999] hover:bg-[#765A2B] hover:border-[#765A2B] hover:text-white text-[11px] font-mono tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <span>Browse All Shapes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Expandable Shape-Matched Zambian Emerald Rings Tray */}
          {activeShapeCut && activeRingTrayItems.length > 0 && (
            <ExpandableCatalogTray
              key={`rings-${activeShapeCut.id}`}
              heading={`${activeShapeCut.label} Cut Zambian Emerald Rings`}
              subtitle="Handcrafted Zambian Emerald Rings"
              totalCount={activeRingMatches.length}
              isPinned={pinnedShapeId === activeShapeCut.id}
              items={activeRingTrayItems}
              viewAllLabel={`View All ${activeRingMatches.length.toLocaleString()} ${activeShapeCut.label} Rings`}
              onViewAll={() =>
                onBrowseRings
                  ? onBrowseRings()
                  : onFilterGemstone('Emerald', activeShapeCut.shapeFilter)
              }
              onUnpin={() => {
                setPinnedShapeId(null);
                setHoveredShapeId(null);
              }}
              onInspectGem={onInspectGem}
              onInspectJewelry={onInspectJewelry}
              onFallbackFilter={() => onFilterGemstone('Emerald', activeShapeCut.shapeFilter)}
            />
          )}
        </div>
      </div>
    </section>
  );
}
