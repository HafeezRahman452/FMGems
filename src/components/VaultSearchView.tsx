import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Crown,
  Diamond,
  Gem,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GemstoneItem, GemstoneShape, JewelryPiece } from '../data/catalog';
import { GemCardMedia } from './GemVisual';
import type { ActivePage } from './Navbar';

interface VaultSearchViewProps {
  initialQuery?: string;
  onClose: () => void;
  onInspectGem: (gem: GemstoneItem) => void;
  onInspectJewelry: (piece: JewelryPiece) => void;
  onNavigate: (page: ActivePage) => void;
}

type SearchCategory = 'all' | 'gemstones' | 'diamonds' | 'rings' | 'jewelry';
type BudgetRangeKey = 'any' | 'under-5k' | '5k-12k' | '12k-25k' | '25k-plus';
type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'carat-desc';

interface UnifiedSearchItem {
  id: string;
  kind: 'gemstone' | 'jewelry';
  categoryBucket: Exclude<SearchCategory, 'all'>;
  categoryLabel: string;
  sku: string;
  title: string;
  specLine: string;
  compactSpec: string;
  shape: GemstoneShape | null;
  carat: number;
  price: number;
  certification?: string;
  origin?: string;
  featuredRank: number;
  searchHaystack: string;
  gem?: GemstoneItem;
  piece?: JewelryPiece;
}

const CATEGORY_TABS: {
  key: SearchCategory;
  label: string;
  mobileLabel: string;
  Icon?: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'all', label: 'All', mobileLabel: 'All' },
  { key: 'gemstones', label: 'Loose Emeralds', mobileLabel: 'Emeralds', Icon: Gem },
  { key: 'rings', label: 'Engagement & Rings', mobileLabel: 'Rings', Icon: Sparkles },
  { key: 'jewelry', label: 'Emerald Jewelry', mobileLabel: 'Jewelry', Icon: Crown },
];

const POPULAR_SEARCHES = [
  'E4841',
  'J12732',
  'Emerald Cut',
  'Oval',
  'Platinum 950',
  '18K Yellow Gold',
];

const SHAPE_FILTERS: { value: GemstoneShape; label: string; icon: string }[] = [
  { value: 'Emerald Cut', label: 'Emerald', icon: '/assets/emeralds/emerald-emerald.png' },
  { value: 'Oval', label: 'Oval', icon: '/assets/emeralds/emerald-oval.png' },
  { value: 'Cushion', label: 'Cushion', icon: '/assets/emeralds/emerald-cushion.png' },
  { value: 'Round', label: 'Round', icon: '/assets/emeralds/emerald-round.png' },
  { value: 'Pear', label: 'Pear', icon: '/assets/emeralds/emerald-pear.png' },
  { value: 'Asscher', label: 'Asscher', icon: '/assets/emeralds/emerald-asscher.png' },
];

const BUDGET_OPTIONS: { key: BudgetRangeKey; label: string; min: number; max: number }[] = [
  { key: 'under-5k', label: 'Under $5,000', min: 0, max: 4999 },
  { key: '5k-12k', label: '$5,000 – $12,000', min: 5000, max: 12000 },
  { key: '12k-25k', label: '$12,000 – $25,000', min: 12001, max: 25000 },
  { key: '25k-plus', label: '$25,000+', min: 25001, max: Number.POSITIVE_INFINITY },
];

function inferShapeFromText(text: string): GemstoneShape | null {
  const lower = text.toLowerCase();
  if (lower.includes('emerald cut') || lower.includes('emerald-cut')) return 'Emerald Cut';
  if (lower.includes('asscher')) return 'Asscher';
  if (lower.includes('cushion')) return 'Cushion';
  if (lower.includes('oval')) return 'Oval';
  if (lower.includes('pear')) return 'Pear';
  if (lower.includes('round')) return 'Round';
  if (lower.includes('radiant')) return 'Radiant';
  if (lower.includes('marquise')) return 'Marquise';
  if (lower.includes('princess')) return 'Princess';
  if (lower.includes('heart')) return 'Heart';
  return null;
}

function getShortOrigin(origin: string): string {
  return origin.split('(')[0].trim();
}

export function VaultSearchView({
  initialQuery = '',
  onClose,
  onInspectGem,
  onInspectJewelry,
  onNavigate,
}: VaultSearchViewProps) {
  const {
    gemstones,
    jewelryCollections,
    formatPrice,
    isWishlisted,
    toggleWishlistGemstone,
    toggleWishlistJewelry,
  } = useStore();

  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<SearchCategory>('all');
  const [selectedShape, setSelectedShape] = useState<GemstoneShape | 'All'>('All');
  const [budgetRange, setBudgetRange] = useState<BudgetRangeKey>('any');
  const [sortBy, setSortBy] = useState<SortOption>('recommended');
  const [visibleCount, setVisibleCount] = useState(12);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const desktopInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (window.innerWidth >= 768) {
      desktopInputRef.current?.focus();
    }
  }, []);

  // Build unified, interleaved curated search catalog from live gemstones, diamonds, and fine jewelry
  const unifiedCatalog = useMemo<UnifiedSearchItem[]>(() => {
    const gemItems: UnifiedSearchItem[] = gemstones.map((gem, index) => {
      const isDiamond = gem.type === 'Diamond';
      const shortOrigin = getShortOrigin(gem.origin);
      const specParts = isDiamond
        ? [
            `${gem.carat.toFixed(2)} ct`,
            gem.shape,
            gem.colorLetter ? `${gem.colorLetter} Color` : gem.colorGrade,
            gem.clarityCode ?? gem.clarity,
            `${gem.certification} Certified`,
          ]
        : [
            `${gem.carat.toFixed(2)} ct`,
            gem.shape,
            shortOrigin,
            gem.treatment,
            `${gem.certification}`,
          ];

      const compactParts = isDiamond
        ? [`${gem.carat.toFixed(2)} ct`, gem.shape, gem.clarityCode ?? gem.clarity, gem.certification]
        : [`${gem.carat.toFixed(2)} ct`, gem.shape, shortOrigin, gem.certification];

      // Prioritize featured, photo-backed iconic stones first in default Recommended view
      let featuredRank = 100 + index;
      if (gem.featured && gem.imageUrl) {
        featuredRank = index * 2;
      } else if (gem.featured) {
        featuredRank = 30 + index;
      } else if (gem.imageUrl) {
        featuredRank = 60 + index;
      }

      const haystack = [
        gem.title,
        gem.sku,
        gem.type,
        gem.variety,
        gem.shape,
        gem.origin,
        gem.colorGrade,
        gem.clarity,
        gem.treatment,
        gem.certification,
        gem.certificateNumber,
        gem.description,
        isDiamond ? 'diamond engagement solitaire' : 'gemstone loose stone colored',
        gem.origin.toLowerCase().includes('zambia') ? 'zambian emerald' : '',
        gem.origin.toLowerCase().includes('ceylon') ? 'ceylon sapphire' : '',
        gem.treatment === 'Unheated' ? 'unheated untreated' : '',
      ]
        .join(' ')
        .toLowerCase();

      return {
        id: `gem-${gem.id}`,
        kind: 'gemstone',
        categoryBucket: isDiamond ? 'diamonds' : 'gemstones',
        categoryLabel: isDiamond ? 'Diamond' : 'Gemstone',
        sku: gem.sku,
        title: gem.title,
        specLine: specParts.filter(Boolean).join(' · '),
        compactSpec: compactParts.filter(Boolean).join(' · '),
        shape: gem.shape,
        carat: gem.carat,
        price: gem.price,
        certification: gem.certification,
        origin: shortOrigin,
        featuredRank,
        searchHaystack: haystack,
        gem,
      };
    });

    const jewelryItems: UnifiedSearchItem[] = jewelryCollections.map((piece, index) => {
      const isRing =
        piece.category === 'Engagement Rings' || piece.category === 'Wedding Bands';
      const inferredShape = inferShapeFromText(
        `${piece.title} ${piece.primaryGem} ${piece.description}`,
      );
      const specParts = [
        `${piece.caratTotal.toFixed(2)} ctw`,
        piece.metalLabel,
        piece.primaryGem,
        piece.readyToShip ? 'Ready to Ship' : 'Made to Order',
      ];
      const compactParts = [
        `${piece.caratTotal.toFixed(2)} ctw`,
        piece.metalLabel,
        piece.category === 'Engagement Rings' ? 'Ring' : piece.category,
      ];

      const haystack = [
        piece.title,
        piece.sku,
        piece.category,
        piece.collection,
        piece.primaryGem,
        piece.metalLabel,
        piece.description,
        piece.details.join(' '),
        inferredShape ?? '',
        isRing ? 'ring engagement bridal solitaire halo' : 'fine jewelry gift',
      ]
        .join(' ')
        .toLowerCase();

      return {
        id: `jwl-${piece.id}`,
        kind: 'jewelry',
        categoryBucket: isRing ? 'rings' : 'jewelry',
        categoryLabel: isRing ? 'Ring' : 'Fine Jewelry',
        sku: piece.sku,
        title: piece.title,
        specLine: specParts.filter(Boolean).join(' · '),
        compactSpec: compactParts.filter(Boolean).join(' · '),
        shape: inferredShape,
        carat: piece.caratTotal,
        price: piece.price,
        featuredRank: index * 2 + 1, // Interleave rings & jewelry cleanly with featured gemstones
        searchHaystack: haystack,
        piece,
      };
    });

    return [...gemItems, ...jewelryItems].sort((a, b) => a.featuredRank - b.featuredRank);
  }, [gemstones, jewelryCollections]);

  const filteredItems = useMemo(() => {
    const tokens = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const budgetObj = BUDGET_OPTIONS.find((b) => b.key === budgetRange);

    const results = unifiedCatalog.filter((item) => {
      if (activeCategory !== 'all' && item.categoryBucket !== activeCategory) {
        return false;
      }

      if (selectedShape !== 'All') {
        const matchesShape =
          item.shape === selectedShape ||
          item.searchHaystack.includes(selectedShape.toLowerCase());
        if (!matchesShape) return false;
      }

      if (budgetObj) {
        if (item.price < budgetObj.min || item.price > budgetObj.max) {
          return false;
        }
      }

      if (tokens.length > 0) {
        for (const token of tokens) {
          const cleanToken = token.replace(/^#/, '');
          if (cleanToken === 'cut' || cleanToken === 'certified') {
            continue;
          }
          if (!item.searchHaystack.includes(cleanToken)) {
            return false;
          }
        }
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...results].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...results].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'carat-desc') {
      return [...results].sort((a, b) => b.carat - a.carat);
    }
    return results;
  }, [unifiedCatalog, query, activeCategory, selectedShape, budgetRange, sortBy]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(12);
  }, [query, activeCategory, selectedShape, budgetRange, sortBy]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredItems.length - visibleCount);

  const hasActiveFilters =
    query.trim().length > 0 ||
    activeCategory !== 'all' ||
    selectedShape !== 'All' ||
    budgetRange !== 'any';

  const activeFilterCount =
    (selectedShape !== 'All' ? 1 : 0) + (budgetRange !== 'any' ? 1 : 0);

  const handleResetAll = () => {
    setQuery('');
    setActiveCategory('all');
    setSelectedShape('All');
    setBudgetRange('any');
    setSortBy('recommended');
  };

  const handleSelectItem = (item: UnifiedSearchItem) => {
    if (item.kind === 'gemstone' && item.gem) {
      onInspectGem(item.gem);
    } else if (item.kind === 'jewelry' && item.piece) {
      onInspectJewelry(item.piece);
    }
  };

  const handleToggleWishlist = (e: React.MouseEvent, item: UnifiedSearchItem) => {
    e.stopPropagation();
    if (item.kind === 'gemstone' && item.gem) {
      void toggleWishlistGemstone(item.gem);
    } else if (item.kind === 'jewelry' && item.piece) {
      void toggleWishlistJewelry(item.piece);
    }
  };

  const handlePopularClick = (term: string) => {
    setQuery((prev) => (prev.trim().toLowerCase() === term.toLowerCase() ? '' : term));
  };

  const renderShapeFilterCard = () => (
    <div className="bg-white border border-[#E4E1E8] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
          Filter by Shape
        </h3>
        <button
          type="button"
          onClick={() => setSelectedShape('All')}
          className={`text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
            selectedShape === 'All'
              ? 'text-[#765A2B] font-semibold'
              : 'text-[#6A726E] hover:text-[#00271E] underline underline-offset-2'
          }`}
        >
          All Shapes
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {SHAPE_FILTERS.map((shape) => {
          const isSelected = selectedShape === shape.value;
          return (
            <button
              key={shape.value}
              type="button"
              onClick={() =>
                setSelectedShape((prev) => (prev === shape.value ? 'All' : shape.value))
              }
              className={`flex flex-col items-center justify-center py-3 px-2 border transition-all duration-150 cursor-pointer min-h-[76px] ${
                isSelected
                  ? 'border-[#00271E] bg-[#00271E]/[0.05] text-[#00271E] shadow-[inset_0_0_0_1px_#00271E]'
                  : 'border-[#E6E3EA] bg-[#FCFBFE] text-[#4C5450] hover:border-[#00271E]/50 hover:bg-white'
              }`}
            >
              <img
                src={shape.icon}
                alt={shape.label}
                referrerPolicy="no-referrer"
                className="w-7 h-7 object-contain mb-1.5"
              />
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {shape.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderBudgetFilterCard = () => (
    <div className="bg-white border border-[#E4E1E8] p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
          Budget Range
        </h3>
        <button
          type="button"
          onClick={() => setBudgetRange('any')}
          className={`text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
            budgetRange === 'any'
              ? 'text-[#765A2B] font-semibold'
              : 'text-[#6A726E] hover:text-[#00271E] underline underline-offset-2'
          }`}
        >
          Any Price
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {BUDGET_OPTIONS.map((opt) => {
          const isSelected = budgetRange === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setBudgetRange((prev) => (prev === opt.key ? 'any' : opt.key))}
              className={`px-2.5 py-2.5 text-[11.5px] font-medium border text-center transition-all duration-150 cursor-pointer min-h-[40px] tabular-nums whitespace-nowrap ${
                isSelected
                  ? 'bg-[#00271E] text-white border-[#00271E]'
                  : 'bg-[#FCFBFE] text-[#2F3033] border-[#E6E3EA] hover:border-[#00271E]/50 hover:bg-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderPrivateSourcingCard = () => (
    <div className="bg-[#06291E] text-white p-6 border border-[#144334]">
      <div className="flex items-center gap-2 text-[#DFBE72] text-[10.5px] font-semibold tracking-[0.14em] uppercase">
        <Gem className="w-3.5 h-3.5 shrink-0" />
        <span>Private Sourcing</span>
      </div>
      <h3 className="font-serif text-[21px] font-medium leading-snug text-white mt-2.5">
        Can&apos;t find an exact carat or origin?
      </h3>
      <p className="text-[13px] leading-relaxed text-[#D5E1DC] mt-2.5">
        Our New York gemologists can source off-catalog Zambian emeralds, unheated sapphires, and
        matched pairs within 48 hours.
      </p>
      <button
        type="button"
        onClick={() => onNavigate('bespoke')}
        className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-[#A38148] hover:bg-[#B89457] text-white py-3 px-4 text-[11px] font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer min-h-[44px]"
      >
        <span>Consult a Gemologist</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  return (
    <section
      aria-label="Instant Vault and Collection Search"
      className="min-h-[85vh] bg-[#F7F6FA] pb-16"
    >
      {/* Top Instant Search Header Band */}
      <div className="bg-white border-b border-[#E4E1E8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-6 sm:pt-7 sm:pb-7">
          {/* Header Row: Kicker + Title + Close Button */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Return to previous page"
                  className="md:hidden inline-flex items-center justify-center w-9 h-9 -ml-1 text-[#00271E] hover:bg-[#EFEDF1] transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <p className="text-[10.5px] sm:text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8B6D38]">
                  <span className="sm:hidden">Instant Vault Search</span>
                  <span className="hidden sm:inline">Instant Vault &amp; Collection Search</span>
                </p>
              </div>
              <h1 className="font-serif text-[26px] sm:text-[34px] font-medium text-[#00271E] leading-tight mt-1">
                <span className="sm:hidden">Find Your Stone or Ring</span>
                <span className="hidden sm:inline">Find Your Stone, Ring, or Certificate</span>
              </h1>
            </div>

            <div className="flex items-center gap-3 shrink-0 pt-1">
              <span className="sm:hidden font-mono text-[11px] font-medium text-[#5A635E] tabular-nums">
                {filteredItems.length} {filteredItems.length === 1 ? 'ITEM' : 'ITEMS'}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 border border-[#DEDCE2] bg-white hover:border-[#00271E] text-[#2F3033] hover:text-[#00271E] text-[11px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer min-h-[40px]"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>
          </div>

          {/* Instant Search Input */}
          <div className="mt-4 sm:mt-5 relative flex items-center bg-[#FAF9FD] border border-[#D4D0DC] focus-within:border-[#00271E] focus-within:bg-white transition-colors">
            <Search
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#5C6460] ml-3.5 sm:ml-4 shrink-0"
              strokeWidth={1.8}
            />
            <input
              ref={desktopInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID (E4841, J12732), shape, carat, Platinum, or 18K Gold..."
              aria-label="Search Zambian emeralds, rings, product IDs, shapes, or metals"
              className="flex-1 bg-transparent px-3 sm:px-3.5 py-3.5 sm:py-4 text-[14px] sm:text-[15px] text-[#00271E] placeholder:text-[#78807C] focus:outline-none min-w-0"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="p-2 text-[#6B736F] hover:text-[#00271E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="hidden sm:flex items-center pr-4 pl-2 border-l border-[#E4E1E8] shrink-0">
              <span className="font-mono text-[11px] font-semibold tracking-[0.06em] uppercase text-[#5C6460] tabular-nums whitespace-nowrap">
                {filteredItems.length} {filteredItems.length === 1 ? 'Match' : 'Items'}
              </span>
            </div>
          </div>

          {/* Interactive Category Filter Buttons (Horizontally Scrollable on Mobile) */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {CATEGORY_TABS.map(({ key, label, mobileLabel, Icon }) => {
              const isActive = activeCategory === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveCategory(key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-[12px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[38px] ${
                    isActive
                      ? 'bg-[#00271E] text-white border-[#00271E]'
                      : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E] hover:text-[#00271E]'
                  }`}
                >
                  {Icon && (
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-[#DFBE72]' : 'text-[#765A2B]'
                      }`}
                    />
                  )}
                  <span className="sm:hidden">{mobileLabel}</span>
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Popular Quick-Search Terms */}
          <div className="mt-3.5 flex items-center gap-2 flex-wrap">
            <span className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#6E7672] mr-1">
              Popular:
            </span>
            {POPULAR_SEARCHES.map((term) => {
              const isSelected = query.trim().toLowerCase() === term.toLowerCase();
              return (
                <button
                  key={term}
                  type="button"
                  onClick={() => handlePopularClick(term)}
                  className={`px-2.5 py-1 text-[11.5px] border transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#00271E] text-white border-[#00271E]'
                      : 'bg-[#FAF9FD] text-[#3B423F] border-[#E4E1E8] hover:border-[#00271E] hover:text-[#00271E]'
                  }`}
                >
                  {term}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area: Sidebar Filters + Crystal-Clear Product Grid */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8">
        {/* Mobile Collapsible Filter Trigger Bar */}
        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-4 py-3 bg-white border border-[#DEDCE2] text-[#00271E] text-xs font-semibold tracking-[0.08em] uppercase cursor-pointer min-h-[44px]"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#765A2B]" />
              <span>
                Filter by Shape &amp; Budget
                {activeFilterCount > 0 ? ` (${activeFilterCount} Active)` : ''}
              </span>
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${
                mobileFiltersOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {mobileFiltersOpen && (
            <div className="mt-3 space-y-3">
              {renderShapeFilterCard()}
              {renderBudgetFilterCard()}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Desktop Left Rail: Shape, Budget & Private Sourcing */}
          <aside className="hidden lg:block lg:col-span-3 space-y-5 sticky top-[138px]">
            {renderShapeFilterCard()}
            {renderBudgetFilterCard()}
            {renderPrivateSourcingCard()}
          </aside>

          {/* Right Results Column */}
          <div className="lg:col-span-9 min-w-0">
            {/* Results Count + Active Reset + Sort Control */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-[#E4E1E8]">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-[13.5px] font-medium text-[#2F3033] tabular-nums">
                  Showing{' '}
                  <span className="font-semibold text-[#00271E]">
                    {filteredItems.length} Curated {filteredItems.length === 1 ? 'Match' : 'Matches'}
                  </span>
                </p>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#765A2B] hover:text-[#00271E] underline underline-offset-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Filters</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="vault-search-sort"
                  className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#666E6A]"
                >
                  Sort:
                </label>
                <select
                  id="vault-search-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-white border border-[#DEDCE2] px-3 py-2 text-[12.5px] font-medium text-[#00271E] focus:outline-none focus:border-[#00271E] cursor-pointer min-h-[38px]"
                >
                  <option value="recommended">Recommended</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="carat-desc">Carat: Largest First</option>
                </select>
              </div>
            </div>

            {/* Empty State */}
            {visibleItems.length === 0 ? (
              <div className="bg-white border border-[#E4E1E8] px-6 py-14 text-center">
                <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#8B6D38]">
                  No Exact Vault Match
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#00271E] mt-2">
                  We couldn&apos;t find a piece matching those filters
                </h2>
                <p className="text-sm text-[#5C6460] max-w-md mx-auto mt-2.5 leading-relaxed">
                  Try clearing your shape or budget filter, or let our New York gemologists source
                  your exact carat and origin directly from the vault.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="px-5 py-2.5 bg-[#00271E] hover:bg-[#143D33] text-white text-xs font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer min-h-[42px]"
                  >
                    Reset All Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('bespoke')}
                    className="px-5 py-2.5 border border-[#00271E] text-[#00271E] hover:bg-[#00271E] hover:text-white text-xs font-bold tracking-[0.1em] uppercase transition-colors cursor-pointer min-h-[42px]"
                  >
                    Request Private Sourcing
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* DESKTOP & TABLET PRODUCT GRID (Uniform Crisp Square E-Commerce Cards) */}
                <div className="hidden sm:grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {visibleItems.map((item) => {
                    const saved =
                      item.kind === 'gemstone' && item.gem
                        ? isWishlisted(item.gem.id)
                        : item.piece
                          ? isWishlisted(item.piece.id)
                          : false;

                    return (
                      <article
                        key={item.id}
                        onClick={() => handleSelectItem(item)}
                        className="group bg-white border border-[#E4E1E8] hover:border-[#00271E] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(0,39,30,0.08)] flex flex-col cursor-pointer"
                      >
                        {/* Clean Uniform Square Studio E-Commerce Media Stage */}
                        <div className="relative overflow-hidden bg-white border-b border-[#EFEDF1]">
                          {item.kind === 'gemstone' && item.gem ? (
                            <GemCardMedia gem={item.gem} className="aspect-square" />
                          ) : item.piece ? (
                            <div className="aspect-square w-full overflow-hidden bg-white p-3 sm:p-4 flex items-center justify-center">
                              <img
                                src={item.piece.imageUrl}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            </div>
                          ) : null}

                          {/* Subtle Wishlist Action Button */}
                          <button
                            type="button"
                            onClick={(e) => handleToggleWishlist(e, item)}
                            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                            className="absolute top-3 right-3 w-9 h-9 bg-white/95 hover:bg-white border border-[#E4E1E8] flex items-center justify-center text-[#00271E] transition-colors cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`}
                              strokeWidth={1.75}
                            />
                          </button>
                        </div>

                        {/* Crystal-Clear Structured Product Info */}
                        <div className="p-5 flex-1 flex flex-col">
                          {/* Quiet Unboxed Metadata Line: Category · SKU */}
                          <div className="flex items-center justify-between gap-3 text-[11px] font-semibold tracking-[0.11em] uppercase">
                            <span className="text-[#8B6D38]">{item.categoryLabel}</span>
                            <span className="font-mono text-[#68706C] font-medium">
                              #{item.sku}
                            </span>
                          </div>

                          {/* Clear Serif Product Title */}
                          <h2 className="font-serif text-[20px] font-medium text-[#00271E] leading-snug mt-1.5 group-hover:text-[#143D33] transition-colors">
                            {item.title}
                          </h2>

                          {/* High-Contrast Spec Summary */}
                          <p className="text-[12.5px] text-[#555E59] leading-relaxed mt-2 mb-4">
                            {item.specLine}
                          </p>

                          {/* Aligned Price & Primary Inspect Action */}
                          <div className="mt-auto pt-4 border-t border-[#EFEDF1] flex items-center justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-semibold tracking-[0.1em] uppercase text-[#7A827E]">
                                Vault Price
                              </p>
                              <p className="text-[18px] font-semibold text-[#00271E] tabular-nums leading-tight mt-0.5">
                                {formatPrice(item.price)}
                              </p>
                            </div>

                            <span className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#00271E] text-white group-hover:bg-[#143D33] text-[11px] font-bold tracking-[0.1em] uppercase transition-colors whitespace-nowrap">
                              <span>Inspect</span>
                              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* MOBILE COMPACT HORIZONTAL LIST CARDS (Matching Reference Mobile Mockup) */}
                <div className="sm:hidden space-y-3">
                  {visibleItems.map((item) => (
                    <article
                      key={item.id}
                      onClick={() => handleSelectItem(item)}
                      className="flex items-stretch gap-3.5 bg-white border border-[#E4E1E8] active:border-[#00271E] p-3 transition-colors cursor-pointer"
                    >
                      {/* Left Square Studio Thumbnail */}
                      <div className="w-[92px] h-[92px] shrink-0 overflow-hidden bg-white border border-[#EFEDF1] p-1.5 flex items-center justify-center">
                        {item.kind === 'gemstone' && item.gem ? (
                          <GemCardMedia gem={item.gem} className="w-full h-full aspect-square" />
                        ) : item.piece ? (
                          <img
                            src={item.piece.imageUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-contain"
                          />
                        ) : null}
                      </div>

                      {/* Right Crystal-Clear Details */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.1em] uppercase">
                            <span className="text-[#8B6D38] truncate">{item.categoryLabel}</span>
                            <span className="font-mono text-[#6E7672] shrink-0">#{item.sku}</span>
                          </div>
                          <h2 className="font-serif text-[16px] font-medium text-[#00271E] leading-snug mt-0.5 line-clamp-2">
                            {item.title}
                          </h2>
                          <p className="text-[11.5px] text-[#5C6460] truncate mt-1">
                            {item.compactSpec}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 mt-2 border-t border-[#F0EEF3]">
                          <span className="text-[15px] font-semibold text-[#00271E] tabular-nums">
                            {formatPrice(item.price)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-bold tracking-[0.1em] uppercase text-[#00271E] whitespace-nowrap">
                            <span>Inspect</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Load More Matches */}
                {remainingCount > 0 && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + 12)}
                      className="px-7 py-3 bg-white border border-[#00271E] text-[#00271E] hover:bg-[#00271E] hover:text-white text-[11.5px] font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer min-h-[44px]"
                    >
                      Show More Matches ({remainingCount} Remaining)
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Mobile Private Sourcing Concierge Card at Bottom (Matches Reference Mobile Layout) */}
            <div className="lg:hidden mt-8">{renderPrivateSourcingCard()}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
