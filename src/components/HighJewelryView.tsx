import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, Heart, RotateCcw, Search, SlidersHorizontal, Tag } from 'lucide-react';
import type { GemstoneShape, JewelryCategory, JewelryPiece } from '../data/catalog';
import type { SettingKind } from '../data/settingsCatalog';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './GemVisual';
import type { ActivePage } from './Navbar';

interface HighJewelryViewProps {
  mode?: 'jewelry' | 'gifts';
  initialCategory: JewelryCategory | 'All';
  onInspectJewelry: (piece: JewelryPiece) => void;
  onCustomizeJewelry: (piece: JewelryPiece, kind: SettingKind) => void;
  onNavigate: (page: ActivePage) => void;
}

const ITEMS_PER_PAGE = 36;

const METAL_FILTERS = [
  { key: 'All', label: 'All Metals' },
  { key: 'Platinum 950', label: 'Platinum 950' },
  { key: '18K Yellow Gold', label: '18K Yellow Gold' },
  { key: '18K White Gold', label: '18K White Gold' },
  { key: 'Two-Tone', label: 'Two-Tone Gold' },
  { key: '14K', label: '14K Gold' },
  { key: 'Silver', label: 'Silver' },
];

const SHAPE_FILTERS: ('All' | GemstoneShape)[] = [
  'All',
  'Emerald Cut',
  'Oval',
  'Round',
  'Cushion',
  'Asscher',
  'Pear',
  'Heart',
  'Radiant',
  'Marquise',
  'Princess',
];

function matchesMetalFilter(metalLabel: string, filterKey: string): boolean {
  if (filterKey === 'All') return true;
  if (filterKey === 'Two-Tone') {
    return metalLabel.includes('&');
  }
  if (filterKey === '14K') {
    return metalLabel.includes('14K');
  }
  return metalLabel.toLowerCase() === filterKey.toLowerCase();
}

export function HighJewelryView({
  mode = 'jewelry',
  onInspectJewelry,
  onCustomizeJewelry,
  onNavigate,
}: HighJewelryViewProps) {
  const {
    jewelryCollections: allRings,
    catalogLoaded,
    isWishlisted,
    toggleWishlistJewelry,
    addToCart,
    setCartOpen,
    formatPrice,
  } = useStore();

  const [metalFilter, setMetalFilter] = useState<string>('All');
  const [shapeFilter, setShapeFilter] = useState<'All' | GemstoneShape>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(350000);
  const [onSaleOnly, setOnSaleOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'carat-desc' | 'carat-asc'>('featured');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const filteredRings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = allRings.filter((piece) => {
      if (!matchesMetalFilter(piece.metalLabel, metalFilter)) return false;
      if (shapeFilter !== 'All' && piece.shape !== shapeFilter) return false;
      if (onSaleOnly && !(piece.originalPrice && piece.originalPrice > piece.price)) return false;
      if (piece.price < minPrice || piece.price > maxPrice) return false;
      if (q) {
        const hay = `${piece.id} ${piece.sku} ${piece.title} ${piece.metalLabel} ${piece.rawShape ?? ''} ${piece.primaryGem}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy !== 'featured') {
      list = [...list];
      switch (sortBy) {
        case 'price-asc':
          list.sort((a, b) => a.price - b.price);
          break;
        case 'price-desc':
          list.sort((a, b) => b.price - a.price);
          break;
        case 'carat-desc':
          list.sort((a, b) => b.caratTotal - a.caratTotal);
          break;
        case 'carat-asc':
          list.sort((a, b) => a.caratTotal - b.caratTotal);
          break;
      }
    }
    return list;
  }, [allRings, metalFilter, shapeFilter, searchQuery, minPrice, maxPrice, onSaleOnly, sortBy]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [metalFilter, shapeFilter, searchQuery, minPrice, maxPrice, onSaleOnly, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredRings.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * ITEMS_PER_PAGE;
  const visibleRings = filteredRings.slice(pageStart, pageStart + ITEMS_PER_PAGE);

  const saleCount = useMemo(
    () => allRings.filter((r) => Boolean(r.originalPrice && r.originalPrice > r.price)).length,
    [allRings]
  );

  const hasFilters =
    metalFilter !== 'All' ||
    shapeFilter !== 'All' ||
    searchQuery.trim().length > 0 ||
    minPrice > 0 ||
    maxPrice < 350000 ||
    onSaleOnly;

  const resetFilters = () => {
    setMetalFilter('All');
    setShapeFilter('All');
    setSearchQuery('');
    setMinPrice(0);
    setMaxPrice(350000);
    setOnSaleOnly(false);
    setSortBy('featured');
    setCurrentPage(1);
  };

  const goToPage = (p: number) => {
    const next = Math.max(1, Math.min(totalPages, p));
    setCurrentPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (safePage > 3) pages.push('ellipsis');
    for (let i = Math.max(2, safePage - 1); i <= Math.min(totalPages - 1, safePage + 1); i++) {
      pages.push(i);
    }
    if (safePage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [safePage, totalPages]);

  const isGifts = mode === 'gifts';

  const handleAddReadyPieceToCart = (piece: JewelryPiece) => {
    addToCart(
      {
        cartKey: `jwl_${piece.id}`,
        itemType: 'jewelry',
        title: `${piece.title} (${piece.sku})`,
        subtitle: `${piece.metalLabel} · US ${piece.ringSize ?? 6.5} · ${piece.primaryGem}`,
        price: piece.price,
        quantity: 1,
        imageUrl: piece.imageUrl,
        swatchColor: piece.accentHex,
        meta: { jewelryId: piece.id, ringSize: String(piece.ringSize ?? 6.5) },
      },
      false
    );
    setCartOpen(false);
    onNavigate('cart');
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DEDCE2]">
        <div>
          <p className="text-xs font-mono tracking-[0.14em] uppercase text-[#765A2B] mb-2">
            {isGifts
              ? 'Natural Zambian Emerald Rings · Certified Origin'
              : 'Complete Zambian Emerald Rings Collection'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E]">
            Zambian Emerald Rings
          </h1>
          <p className="text-xs sm:text-sm text-[#717975] mt-2 max-w-2xl">
            Every natural Zambian emerald ring in Platinum 950, 18K Yellow Gold, and 18K White Gold
            with exact product ID, carat weight, ring size, and high-resolution studio photography.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-[#EFEDF1] px-4 py-2.5 border border-[#DEDCE2] self-start md:self-auto shrink-0">
          <span className="w-2 h-2 rounded-full bg-[#047857]" aria-hidden="true" />
          <span className="text-xs font-mono font-semibold text-[#00271E] tabular-nums">
            {catalogLoaded
              ? `${allRings.length.toLocaleString()} Zambian Emerald Rings`
              : `Loading full catalog (${allRings.length} featured)...`}
          </span>
        </div>
      </div>

      {/* Filter Console */}
      <div className="bg-white border border-[#DEDCE2] p-4 sm:p-5 mt-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search by ID / Title / Metal */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#717975] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID (e.g. J12732, JS1331), shape, or metal..."
              aria-label="Search Zambian emerald rings"
              className="w-full pl-9 pr-3 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-xs text-[#00271E] focus:outline-none focus:border-[#00271E]"
            />
          </div>

          {/* Shape Filter */}
          <div className="md:col-span-3">
            <select
              aria-label="Filter by emerald shape"
              value={shapeFilter}
              onChange={(e) => setShapeFilter(e.target.value as 'All' | GemstoneShape)}
              className="w-full px-3 py-2.5 bg-white border border-[#DEDCE2] text-xs font-medium text-[#2F3033] focus:outline-none focus:border-[#00271E]"
            >
              {SHAPE_FILTERS.map((sh) => (
                <option key={sh} value={sh}>
                  {sh === 'All' ? 'All Emerald Shapes' : sh}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <select
              aria-label="Sort Zambian emerald rings"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2.5 bg-white border border-[#DEDCE2] text-xs font-medium text-[#2F3033] focus:outline-none focus:border-[#00271E]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="carat-desc">Carat: Largest First</option>
              <option value="carat-asc">Carat: Smallest First</option>
            </select>
          </div>

          {/* On Sale Toggle */}
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setOnSaleOnly((v) => !v)}
              className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                onSaleOnly
                  ? 'bg-[#9B1C1C] text-white border-[#9B1C1C]'
                  : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>On Sale ({saleCount})</span>
            </button>
          </div>
        </div>

        {/* Metal Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFEDF1]">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {METAL_FILTERS.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setMetalFilter(m.key)}
                className={`px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  metalFilter === m.key
                    ? 'bg-[#00271E] text-white border-[#00271E]'
                    : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#765A2B] hover:text-[#00271E] cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Count + Top Pagination Bar */}
      <div className="mt-6 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-[#2F3033] tabular-nums">
          Showing{' '}
          <span className="font-mono font-semibold text-[#00271E]">
            {filteredRings.length === 0 ? 0 : pageStart + 1}–{Math.min(pageStart + ITEMS_PER_PAGE, filteredRings.length)}
          </span>{' '}
          of{' '}
          <span className="font-mono font-semibold text-[#00271E]">
            {filteredRings.length.toLocaleString()}
          </span>{' '}
          Zambian Emerald Rings
        </p>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-[#717975]">
              Page {safePage} of {totalPages}
            </span>
          </div>
        )}
      </div>

      {/* Product Grid — Standard E-Commerce 1:1 Studio Cards */}
      {visibleRings.length === 0 ? (
        <div className="py-16 text-center bg-white border border-[#DEDCE2] px-6">
          <SlidersHorizontal className="w-6 h-6 text-[#717975] mx-auto mb-3" />
          <h2 className="font-serif text-2xl font-medium text-[#00271E] mb-2">
            No matching Zambian emerald rings found
          </h2>
          <p className="text-sm text-[#717975] max-w-md mx-auto mb-5">
            Try clearing your search ID, metal, or shape filters to browse all {allRings.length.toLocaleString()} rings.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-6 py-2.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleRings.map((piece) => {
            const saved = isWishlisted(piece.id);
            const hasDiscount = Boolean(piece.originalPrice && piece.originalPrice > piece.price);
            const isUnavailable = piece.availability === 'unavailable';
            const isUpcoming = piece.availability === 'upcoming';
            return (
              <article
                key={piece.id}
                className="group bg-white border border-[#DEDCE2] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00271E]/50 hover:shadow-[0_12px_28px_rgba(0,39,30,0.08)]"
              >
                {/* Crisp 1:1 White E-Commerce Studio Image Stage */}
                <div className="relative aspect-square overflow-hidden bg-white border-b border-[#EFEDF1]">
                  <button
                    type="button"
                    onClick={() => onInspectJewelry(piece)}
                    className="block w-full h-full p-3 sm:p-4 cursor-pointer"
                  >
                    <ResilientImage
                      src={piece.imageUrl}
                      alt={piece.title}
                      fallbackTitle={piece.title}
                      className={`w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.06] ${
                        isUnavailable ? 'opacity-60 grayscale-[35%]' : ''
                      }`}
                    />
                  </button>

                  {/* Product ID Badge */}
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-white/95 border border-[#DEDCE2] text-[10px] font-mono font-semibold text-[#00271E]">
                    {piece.sku}
                  </span>

                  {/* Status / Offer Badges */}
                  <div className="absolute bottom-2.5 left-2.5 flex flex-wrap gap-1.5">
                    {isUpcoming && (
                      <span className="px-2 py-0.5 bg-[#B86314] text-white text-[10px] font-mono uppercase tracking-[0.06em]">
                        {piece.launchDate ? `UPCOMING · ${piece.launchDate}` : 'UPCOMING'}
                      </span>
                    )}
                    {isUnavailable && (
                      <span className="px-2 py-0.5 bg-[#4B5551] text-white text-[10px] font-mono uppercase tracking-[0.06em]">
                        NOT AVAILABLE
                      </span>
                    )}
                    {hasDiscount && piece.discountPct && !isUnavailable && (
                      <span className="px-2 py-0.5 bg-[#9B1C1C] text-white text-[10px] font-mono uppercase tracking-[0.06em]">
                        -{piece.discountPct}% OFF
                      </span>
                    )}
                    {piece.offerLabel && !hasDiscount && !isUnavailable && !isUpcoming && (
                      <span className="px-2 py-0.5 bg-[#00271E] text-[#E6C87E] text-[10px] font-mono uppercase tracking-[0.06em]">
                        {piece.offerLabel}
                      </span>
                    )}
                  </div>

                  {/* Wishlist Heart */}
                  <button
                    type="button"
                    onClick={() => void toggleWishlistJewelry(piece)}
                    aria-label={saved ? `Remove ${piece.title} from wishlist` : `Save ${piece.title} to wishlist`}
                    className="absolute top-2.5 right-2.5 w-8 h-8 bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer"
                  >
                    <Heart className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`} />
                  </button>
                </div>

                {/* Product Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono text-[#765A2B] mb-1">
                      <span className="truncate">{piece.metalLabel}</span>
                      <span className="shrink-0 tabular-nums text-[#717975]">
                        Sz {piece.ringSize ?? 6.5}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectJewelry(piece)}
                      className="text-left font-serif text-[17px] font-medium text-[#00271E] hover:text-[#765A2B] transition-colors leading-snug line-clamp-2 cursor-pointer"
                    >
                      {piece.title}
                    </button>

                    <p className="text-[11px] text-[#717975] mt-1 font-mono tabular-nums">
                      {piece.caratTotal.toFixed(2)} ct · {piece.rawShape ?? piece.shape} · Zambia
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EFEDF1] space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-[16px] font-semibold text-[#00271E] tabular-nums">
                          {formatPrice(piece.price)}
                        </span>
                        {hasDiscount && piece.originalPrice && (
                          <span className="font-mono text-xs line-through text-[#717975] tabular-nums">
                            {formatPrice(piece.originalPrice)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onInspectJewelry(piece)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#00271E] hover:text-[#765A2B] underline underline-offset-4 cursor-pointer shrink-0"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Details</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={isUnavailable || isUpcoming}
                        onClick={() => handleAddReadyPieceToCart(piece)}
                        className={`py-2 px-2 text-[10.5px] font-bold tracking-[0.06em] uppercase transition-colors whitespace-nowrap min-h-[36px] ${
                          isUnavailable || isUpcoming
                            ? 'bg-[#E5E7E6] text-[#6B726F] cursor-not-allowed'
                            : 'bg-[#00271E] text-white hover:bg-[#143D33] cursor-pointer'
                        }`}
                      >
                        {isUpcoming ? 'Coming Soon' : isUnavailable ? 'Unavailable' : 'Add to Cart'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onCustomizeJewelry(piece, 'ring')}
                        className="py-2 px-2 border border-[#00271E] text-[#00271E] text-[10.5px] font-bold tracking-[0.06em] uppercase hover:bg-[#00271E] hover:text-white transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                      >
                        Customize
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav
          aria-label="Zambian Emerald Rings pagination"
          className="mt-10 flex flex-wrap items-center justify-center gap-2"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => goToPage(safePage - 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 border border-[#DEDCE2] bg-white text-xs font-medium text-[#00271E] hover:border-[#00271E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>

          {pageNumbers.map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`el-${idx}`} className="px-2 text-xs text-[#717975]">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => goToPage(item)}
                className={`min-w-[36px] h-9 px-2.5 border text-xs font-mono font-medium transition-colors cursor-pointer ${
                  item === safePage
                    ? 'bg-[#00271E] text-white border-[#00271E]'
                    : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                }`}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => goToPage(safePage + 1)}
            className="inline-flex items-center gap-1 px-3.5 py-2 border border-[#DEDCE2] bg-white text-xs font-medium text-[#00271E] hover:border-[#00271E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </nav>
      )}
    </section>
  );
}
