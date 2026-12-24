import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  LayoutGrid,
  List,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type {
  GemColorIntensity,
  GemQualityTier,
  GemstoneItem,
  GemstoneShape,
  GemstoneType,
  LabCertification,
} from '../data/catalog';
import { GemCardMedia, ShapeWireframeIcon } from './GemVisual';
import type { ActivePage } from './Navbar';

interface EmeraldJournalSearchViewProps {
  onInspectGem: (gem: GemstoneItem) => void;
  onStartRingWithGem: (gem: GemstoneItem) => void;
  onNavigate: (page: ActivePage) => void;
}

const ZAMBIAN_MINES: { key: string; label: string; dot: string }[] = [
  { key: 'All', label: 'All Zambian Emeralds', dot: '#0E7B48' },
  { key: 'Kagem', label: 'Kagem Mine', dot: '#047857' },
  { key: 'Kafubu', label: 'Kafubu Belt', dot: '#065F46' },
  { key: 'Kamakanga', label: 'Kamakanga', dot: '#059669' },
  { key: 'Chantete', label: 'Chantete', dot: '#10B981' },
  { key: 'Grizzly', label: 'Grizzly Mine', dot: '#064E3B' },
  { key: 'Ndola', label: 'Ndola Rural', dot: '#16A34A' },
];

const ALL_SHAPES: GemstoneShape[] = [
  'Cushion',
  'Emerald Cut',
  'Oval',
  'Round',
  'Pear',
  'Heart',
  'Marquise',
  'Asscher',
  'Radiant',
  'Princess',
];

const QUALITY_TIERS: {
  tier: GemQualityTier;
  code: string;
  label: string;
  shortDesc: string;
}[] = [
  { tier: 0, code: 'A', label: 'Good', shortDesc: 'Natural garden & entry brilliance' },
  { tier: 1, code: 'AA', label: 'Better', shortDesc: 'Bright medium tone & eye-clean' },
  { tier: 2, code: 'AAA', label: 'Fine', shortDesc: 'Rich intense hue & high clarity' },
  { tier: 3, code: 'AAAA', label: 'Heirloom', shortDesc: 'Vivid collector saturation' },
  { tier: 4, code: 'AAAAA', label: 'Museum', shortDesc: 'Top 1% sovereign investment grade' },
];

const COLOR_INTENSITIES: {
  key: GemColorIntensity;
  label: string;
  swatch: string;
}[] = [
  { key: 'Soft', label: 'Soft', swatch: '#6EE7B7' },
  { key: 'Medium', label: 'Medium', swatch: '#10B981' },
  { key: 'Intense', label: 'Intense', swatch: '#059669' },
  { key: 'Vivid', label: 'Vivid', swatch: '#047857' },
  { key: 'Deep', label: 'Deep', swatch: '#064E3B' },
];

const LAB_OPTIONS: ('All' | LabCertification)[] = ['All', 'GIA', 'AGL', 'Gübelin', 'IGI'];

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'carat-desc' | 'carat-asc' | 'quality-desc';

/** Derive consistent 0–4 GemsNY quality tier for every vault stone even if optional field isn't set */
function getQualityTier(gem: GemstoneItem): GemQualityTier {
  if (gem.qualityTier !== undefined) return gem.qualityTier;
  if (gem.price >= 20000 || gem.certification === 'Gübelin') return 4;
  if (gem.price >= 9500 || gem.cutGrade === 'Ideal') return 3;
  if (gem.price >= 4500 || gem.clarity.includes('VVS')) return 2;
  if (gem.price >= 2000) return 1;
  return 0;
}

/** Derive consistent color intensity for every vault stone */
function getColorIntensity(gem: GemstoneItem): GemColorIntensity {
  if (gem.colorIntensity) return gem.colorIntensity;
  const g = gem.colorGrade.toLowerCase();
  if (g.includes('deep') || g.includes('forest') || g.includes('imperial')) return 'Deep';
  if (g.includes('vivid') || g.includes('pigeon') || g.includes('royal') || g.includes('muzo')) return 'Vivid';
  if (g.includes('intense') || g.includes('rich') || g.includes('neon')) return 'Intense';
  if (g.includes('soft') || g.includes('pastel') || g.includes('light') || g.includes('spring')) return 'Soft';
  return 'Medium';
}

function getQualityMeta(tier: GemQualityTier) {
  return QUALITY_TIERS[tier] ?? QUALITY_TIERS[2];
}

export function EmeraldJournalSearchView({
  onInspectGem,
  onStartRingWithGem,
  onNavigate,
}: EmeraldJournalSearchViewProps) {
  const { gemstones, formatPrice, addToCart, toggleWishlistGemstone, isWishlisted } = useStore();

  const selectedType: GemstoneType = 'Emerald';
  const [selectedMine, setSelectedMine] = useState<string>('All');
  const [searchMode, setSearchMode] = useState<'basic' | 'advanced'>('basic');
  const [stoneMode, setStoneMode] = useState<'single' | 'pair'>('single');
  const [selectedShapes, setSelectedShapes] = useState<GemstoneShape[]>([]);

  const [minCarat, setMinCarat] = useState<number>(0.11);
  const [maxCarat, setMaxCarat] = useState<number>(36);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(350000);
  const [selectedQualities, setSelectedQualities] = useState<GemQualityTier[]>([0, 1, 2, 3, 4]);
  const [selectedIntensity, setSelectedIntensity] = useState<'All' | GemColorIntensity>('All');

  // Advanced Search filters
  const [selectedOrigin, setSelectedOrigin] = useState<string>('All');
  const [selectedTreatment, setSelectedTreatment] = useState<string>('All');
  const [selectedLab, setSelectedLab] = useState<'All' | LabCertification>('All');
  const [selectedClarity, setSelectedClarity] = useState<'All' | 'Loupe Clean' | 'Eye Clean'>('All');
  const [skuQuery, setSkuQuery] = useState<string>('');

  // Display controls
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState<boolean>(false);

  // All Zambian Emeralds filtered by optional Zambian mine pill
  const familyStones = useMemo(() => {
    const emeralds = gemstones.filter((g) => g.type === 'Emerald');
    if (selectedMine === 'All') return emeralds;
    return emeralds.filter((g) => g.origin.toLowerCase().includes(selectedMine.toLowerCase()));
  }, [gemstones, selectedMine]);

  // Counts per Zambian mine for quick-switch bar
  const mineCounts = useMemo(() => {
    const emeralds = gemstones.filter((g) => g.type === 'Emerald');
    const map: Record<string, number> = { All: emeralds.length };
    for (const m of ZAMBIAN_MINES) {
      if (m.key === 'All') continue;
      map[m.key] = emeralds.filter((g) => g.origin.toLowerCase().includes(m.key.toLowerCase())).length;
    }
    return map;
  }, [gemstones]);

  // Shape counts within current mine selection
  const shapeCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const g of familyStones) {
      map[g.shape] = (map[g.shape] ?? 0) + 1;
    }
    return map;
  }, [familyStones]);

  // Distinct origins within Zambian Emeralds
  const availableOrigins = useMemo(() => {
    const set = new Set<string>();
    for (const g of gemstones) {
      if (g.type === 'Emerald') set.add(g.origin);
    }
    return ['All', ...Array.from(set).sort()];
  }, [gemstones]);

  const handleSelectMine = (mineKey: string) => {
    setSelectedMine(mineKey);
    setSelectedOrigin('All');
    setSelectedShapes([]);
  };

  const toggleShape = (shape: GemstoneShape) => {
    setSelectedShapes((prev) =>
      prev.includes(shape) ? prev.filter((s) => s !== shape) : [...prev, shape],
    );
  };

  const toggleQualityTier = (tier: GemQualityTier) => {
    setSelectedQualities((prev) => {
      // If all 5 are currently selected, clicking one narrows directly to that tier (intuitive GemsNY feel)
      if (prev.length === 5) {
        return [tier];
      }
      if (prev.includes(tier)) {
        const next = prev.filter((t) => t !== tier);
        return next.length === 0 ? [0, 1, 2, 3, 4] : next;
      }
      return [...prev, tier].sort((a, b) => a - b);
    });
  };

  const resetAllFilters = () => {
    setSelectedMine('All');
    setSelectedShapes([]);
    setMinCarat(0.11);
    setMaxCarat(36);
    setMinPrice(0);
    setMaxPrice(350000);
    setSelectedQualities([0, 1, 2, 3, 4]);
    setSelectedIntensity('All');
    setSelectedOrigin('All');
    setSelectedTreatment('All');
    setSelectedLab('All');
    setSelectedClarity('All');
    setSkuQuery('');
    setStoneMode('single');
    setCurrentPage(1);
  };

  const showAllShapes = () => {
    setSelectedShapes([]);
  };

  // Filtered + sorted results
  const filteredGems = useMemo(() => {
    const q = skuQuery.trim().toLowerCase();
    const list = familyStones.filter((gem) => {
      if (selectedShapes.length > 0 && !selectedShapes.includes(gem.shape)) {
        return false;
      }
      const effectiveCarat = stoneMode === 'pair' ? Number((gem.carat * 2).toFixed(2)) : gem.carat;
      const effectivePrice = stoneMode === 'pair' ? Math.round(gem.price * 1.92) : gem.price;

      if (stoneMode === 'pair' && !gem.pairAvailable && gem.carat > 2.5) {
        return false;
      }
      if (effectiveCarat < minCarat || effectiveCarat > maxCarat) {
        return false;
      }
      if (effectivePrice < minPrice || effectivePrice > maxPrice) {
        return false;
      }
      const tier = getQualityTier(gem);
      if (!selectedQualities.includes(tier)) {
        return false;
      }
      const intensity = getColorIntensity(gem);
      if (selectedIntensity !== 'All' && intensity !== selectedIntensity) {
        return false;
      }
      if (selectedOrigin !== 'All' && gem.origin !== selectedOrigin) {
        return false;
      }
      if (selectedTreatment !== 'All') {
        if (selectedTreatment === 'Unheated / No Oil') {
          if (gem.treatment !== 'Unheated' && gem.treatment !== 'None') return false;
        } else if (gem.treatment !== selectedTreatment) {
          return false;
        }
      }
      if (selectedLab !== 'All' && gem.certification !== selectedLab) {
        return false;
      }
      if (selectedClarity !== 'All') {
        const cl = gem.clarity.toLowerCase();
        if (selectedClarity === 'Loupe Clean' && !cl.includes('loupe') && !cl.includes('if') && !cl.includes('fl')) {
          return false;
        }
        if (selectedClarity === 'Eye Clean' && !cl.includes('eye') && !cl.includes('loupe') && !cl.includes('vvs') && !cl.includes('vs')) {
          return false;
        }
      }
      if (q) {
        const hay = `${gem.sku} ${gem.title} ${gem.origin} ${gem.colorGrade} ${gem.certificateNumber} ${gem.shape}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'carat-desc':
        sorted.sort((a, b) => b.carat - a.carat);
        break;
      case 'carat-asc':
        sorted.sort((a, b) => a.carat - b.carat);
        break;
      case 'quality-desc':
        sorted.sort((a, b) => getQualityTier(b) - getQualityTier(a) || b.price - a.price);
        break;
      case 'featured':
      default:
        break;
    }
    return sorted;
  }, [
    familyStones,
    selectedShapes,
    stoneMode,
    minCarat,
    maxCarat,
    minPrice,
    maxPrice,
    selectedQualities,
    selectedIntensity,
    selectedOrigin,
    selectedTreatment,
    selectedLab,
    selectedClarity,
    skuQuery,
    sortBy,
  ]);

  const PAGE_SIZE = 36;
  const totalPages = Math.max(1, Math.ceil(filteredGems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedMine,
    selectedShapes,
    stoneMode,
    minCarat,
    maxCarat,
    minPrice,
    maxPrice,
    selectedQualities,
    selectedIntensity,
    selectedOrigin,
    selectedTreatment,
    selectedLab,
    selectedClarity,
    skuQuery,
    sortBy,
  ]);

  const paginatedGems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredGems.slice(start, start + PAGE_SIZE);
  }, [filteredGems, safePage]);

  const compareGems = useMemo(
    () => gemstones.filter((g) => compareIds.includes(g.id)),
    [gemstones, compareIds],
  );

  const toggleCompare = (gemId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(gemId)) return prev.filter((id) => id !== gemId);
      if (prev.length >= 3) return [...prev.slice(1), gemId];
      return [...prev, gemId];
    });
  };

  const handleBuyLoose = (gem: GemstoneItem) => {
    const isPair = stoneMode === 'pair';
    const displayPrice = isPair ? Math.round(gem.price * 1.92) : gem.price;
    const totalCarat = isPair ? (gem.carat * 2).toFixed(2) : gem.carat.toFixed(2);
    addToCart({
      cartKey: `${isPair ? 'pair' : 'loose'}-${gem.id}`,
      itemType: 'gemstone',
      title: isPair ? `Matched Pair · ${totalCarat} ct ${gem.shape} ${gem.type}` : gem.title,
      subtitle: `${gem.origin} · ${gem.certification} ${gem.certificateNumber} · ${getQualityMeta(getQualityTier(gem)).code}`,
      price: displayPrice,
      quantity: 1,
      swatchColor: gem.swatchColor,
      imageUrl: gem.imageUrl,
      meta: {
        gemstoneId: gem.id,
      },
    });
  };

  const activeShapeHeading =
    selectedShapes.length === 1
      ? selectedShapes[0]
      : selectedShapes.length > 1
        ? `${selectedShapes.length} Shapes`
        : 'All Shapes';

  const activeQualityLabel =
    selectedQualities.length === 5
      ? 'A – AAAAA (0–4)'
      : selectedQualities.map((t) => QUALITY_TIERS[t].code).join(', ');

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-24">
      {/* Top Breadcrumb + 3-Step GemsNY Builder Bar */}
      <div className="bg-white border-b border-[#DEDCE2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#717975]">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#00271E] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-[#765A2B] font-medium">The Journal</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span>Natural {selectedType}s</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-[#00271E] font-medium">{activeShapeHeading}</span>
          </nav>

          {/* 3-Step GemsNY Jewelry Progress Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#DEDCE2] bg-[#FAF9FD]">
            <div className="flex items-center justify-between px-4 py-3 bg-[#00271E] text-white">
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 border border-white/40 flex items-center justify-center font-mono text-[11px] font-bold">
                  1
                </span>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#FFD799]">
                    Step One · Active
                  </p>
                  <p className="text-xs font-semibold tracking-[0.04em] uppercase">
                    Select Loose {selectedType}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs tabular-nums text-white/80">
                {filteredGems.length} Ready
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('builder')}
              className="flex items-center justify-between px-4 py-3 text-left border-t md:border-t-0 md:border-l border-[#DEDCE2] hover:bg-[#EFEDF1] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 border border-[#DEDCE2] bg-white flex items-center justify-center font-mono text-[11px] font-bold text-[#717975]">
                  2
                </span>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#717975]">
                    Step Two
                  </p>
                  <p className="text-xs font-medium tracking-[0.04em] uppercase text-[#2F3033]">
                    Choose a Ring Setting
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#765A2B]" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('builder')}
              className="flex items-center justify-between px-4 py-3 text-left border-t md:border-t-0 md:border-l border-[#DEDCE2] hover:bg-[#EFEDF1] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 border border-[#DEDCE2] bg-white flex items-center justify-center font-mono text-[11px] font-bold text-[#717975]">
                  3
                </span>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#717975]">
                    Step Three
                  </p>
                  <p className="text-xs font-medium tracking-[0.04em] uppercase text-[#2F3033]">
                    Complete Your Ring
                  </p>
                </div>
              </div>
              <ShieldCheck className="w-4 h-4 text-[#717975]" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Title & Gemstone Family Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
              The Journal · Direct Vault Search
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E] tracking-[-0.01em] mt-1">
              Natural Loose {selectedType}s{' '}
              {selectedShapes.length === 1 && (
                <span className="text-[#765A2B]">· {selectedShapes[0]}</span>
              )}
            </h1>
            <p className="text-sm text-[#717975] mt-1.5 max-w-2xl">
              Search ethically sourced, laboratory-certified loose gemstones by shape, carat weight,
              quality grade, and color saturation. Purchase loose or mount into a bespoke ring.
            </p>
          </div>

          {/* Single Stone vs Matched Pair Switcher */}
          <div className="inline-flex self-start lg:self-auto border border-[#DEDCE2] bg-white p-1">
            <button
              type="button"
              onClick={() => setStoneMode('single')}
              className={`px-4 py-2 text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                stoneMode === 'single'
                  ? 'bg-[#00271E] text-white'
                  : 'text-[#2F3033] hover:text-[#00271E]'
              }`}
            >
              Single Stones
            </button>
            <button
              type="button"
              onClick={() => setStoneMode('pair')}
              className={`px-4 py-2 text-xs font-semibold tracking-[0.06em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                stoneMode === 'pair'
                  ? 'bg-[#00271E] text-white'
                  : 'text-[#2F3033] hover:text-[#00271E]'
              }`}
            >
              Matched Pairs
            </button>
          </div>
        </div>

        {/* Zambian Mine Quick-Switch Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {ZAMBIAN_MINES.map((mine) => {
            const active = selectedMine === mine.key;
            const count = mineCounts[mine.key] ?? 0;
            return (
              <button
                key={mine.key}
                type="button"
                onClick={() => handleSelectMine(mine.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#00271E] text-white border-[#00271E]'
                    : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                }`}
              >
                <svg viewBox="0 0 12 12" aria-hidden="true" className="w-2.5 h-2.5 shrink-0">
                  <circle cx="6" cy="6" r="5" fill={mine.dot} stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
                </svg>
                <span>{mine.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-[#FFD799]' : 'text-[#717975]'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* GemsNY Basic & Advanced Search Filter Console */}
        <section
          aria-label="Gemstone search filters"
          className="bg-white border border-[#DEDCE2] shadow-[0_6px_24px_rgba(0,39,30,0.04)]"
        >
          {/* Console Header Tabs: Basic Search vs Advanced Search */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#DEDCE2] bg-[#FAF9FD]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSearchMode('basic')}
                className={`px-4 py-2 text-xs font-bold tracking-[0.08em] uppercase border-b-2 transition-colors cursor-pointer ${
                  searchMode === 'basic'
                    ? 'border-[#00271E] text-[#00271E]'
                    : 'border-transparent text-[#717975] hover:text-[#00271E]'
                }`}
              >
                Basic Search
              </button>
              <button
                type="button"
                onClick={() => setSearchMode('advanced')}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold tracking-[0.08em] uppercase border-b-2 transition-colors cursor-pointer ${
                  searchMode === 'advanced'
                    ? 'border-[#00271E] text-[#00271E]'
                    : 'border-transparent text-[#717975] hover:text-[#00271E]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Advanced Search</span>
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="hidden sm:inline font-mono text-[#717975]">
                Carat {minCarat.toFixed(2)}–{maxCarat.toFixed(0)} ct · Quality {activeQualityLabel}
              </span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#DEDCE2] bg-white text-[#2F3033] hover:border-[#00271E] hover:text-[#00271E] transition-colors cursor-pointer text-[11px] font-semibold uppercase tracking-[0.06em]"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-6">
            {/* Filter 1: Shape Selector (Rounded Line-Art Wireframe Cards, Cushion Pre-Selected) */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
                  Shape ·{' '}
                  <span className="text-[#765A2B] font-mono font-semibold">
                    {selectedShapes.length === 0 ? 'All Shapes' : selectedShapes.join(', ')}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={showAllShapes}
                  className={`text-xs font-medium underline underline-offset-4 cursor-pointer transition-colors ${
                    selectedShapes.length === 0
                      ? 'text-[#00271E] font-semibold'
                      : 'text-[#717975] hover:text-[#00271E]'
                  }`}
                >
                  View All Shapes ({familyStones.length})
                </button>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-5 md:grid-cols-10 gap-2.5">
                {ALL_SHAPES.map((shape) => {
                  const active = selectedShapes.includes(shape);
                  const count = shapeCounts[shape] ?? 0;
                  const shortLabel = shape === 'Emerald Cut' ? 'Emerald' : shape;
                  return (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => toggleShape(shape)}
                      className={`group flex flex-col items-center justify-center rounded-xl py-2.5 px-1.5 border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#00271E]/[0.04] border-[#00271E] text-[#00271E] ring-1 ring-[#00271E]'
                          : 'bg-white border-[#E5E3EA] text-[#2F3033] hover:border-[#00271E]/60 hover:bg-[#FAF9FD]'
                      } ${count === 0 && !active ? 'opacity-55' : ''}`}
                    >
                      <ShapeWireframeIcon
                        shape={shape}
                        className={`w-8 h-8 transition-transform duration-150 ${
                          active ? 'text-[#00271E] scale-105' : 'text-[#2F3033] group-hover:scale-105'
                        }`}
                      />
                      <span className="mt-1.5 text-[11px] font-medium leading-tight truncate max-w-full">
                        {shortLabel}
                      </span>
                      <span className="text-[10px] font-mono tabular-nums text-[#717975]">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter 2: Carat Weight, Price Range, and Quality Grade (0–4 Scale) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 border-t border-[#EFEDF1]">
              {/* Carat Weight (0.11 – 36.00 ct) */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
                    Carat Weight (ct)
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#765A2B]">
                    {minCarat.toFixed(2)} – {maxCarat.toFixed(2)} ct
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono uppercase text-[#717975]">
                      Min
                    </span>
                    <input
                      type="number"
                      min={0.11}
                      max={36}
                      step={0.1}
                      value={minCarat}
                      onChange={(e) => {
                        const v = Math.max(0.11, Math.min(Number(e.target.value) || 0.11, maxCarat));
                        setMinCarat(v);
                      }}
                      className="w-full pl-11 pr-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-mono tabular-nums text-[#00271E] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono uppercase text-[#717975]">
                      Max
                    </span>
                    <input
                      type="number"
                      min={0.11}
                      max={36}
                      step={0.5}
                      value={maxCarat}
                      onChange={(e) => {
                        const v = Math.min(36, Math.max(Number(e.target.value) || 36, minCarat));
                        setMaxCarat(v);
                      }}
                      className="w-full pl-11 pr-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-mono tabular-nums text-[#00271E] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min={0.11}
                  max={36}
                  step={0.1}
                  value={maxCarat}
                  aria-label="Maximum carat weight"
                  onChange={(e) => setMaxCarat(Math.max(minCarat, Number(e.target.value)))}
                  className="w-full accent-[#00271E] cursor-pointer"
                />

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'All (0.11–36)', min: 0.11, max: 36 },
                    { label: '0.5–1.5 ct', min: 0.5, max: 1.5 },
                    { label: '1.5–3 ct', min: 1.5, max: 3 },
                    { label: '3–6 ct', min: 3, max: 6 },
                    { label: '6+ ct', min: 6, max: 36 },
                  ].map((preset) => {
                    const active = minCarat === preset.min && maxCarat === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setMinCarat(preset.min);
                          setMaxCarat(preset.max);
                        }}
                        className={`px-2 py-1 text-[11px] font-mono border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#00271E] text-white border-[#00271E]'
                            : 'bg-white text-[#717975] border-[#DEDCE2] hover:border-[#00271E] hover:text-[#00271E]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
                    Price Range
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#765A2B]">
                    {formatPrice(minPrice)} – {formatPrice(maxPrice)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono uppercase text-[#717975]">
                      Min $
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={350000}
                      step={250}
                      value={minPrice}
                      onChange={(e) => {
                        const v = Math.max(0, Math.min(Number(e.target.value) || 0, maxPrice));
                        setMinPrice(v);
                      }}
                      className="w-full pl-12 pr-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-mono tabular-nums text-[#00271E] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono uppercase text-[#717975]">
                      Max $
                    </span>
                    <input
                      type="number"
                      min={500}
                      max={350000}
                      step={500}
                      value={maxPrice}
                      onChange={(e) => {
                        const v = Math.min(350000, Math.max(Number(e.target.value) || 350000, minPrice));
                        setMaxPrice(v);
                      }}
                      className="w-full pl-12 pr-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-mono tabular-nums text-[#00271E] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                </div>

                <input
                  type="range"
                  min={1000}
                  max={350000}
                  step={500}
                  value={maxPrice}
                  aria-label="Maximum price"
                  onChange={(e) => setMaxPrice(Math.max(minPrice, Number(e.target.value)))}
                  className="w-full accent-[#00271E] cursor-pointer"
                />

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'All Prices', min: 0, max: 350000 },
                    { label: 'Under $4k', min: 0, max: 4000 },
                    { label: '$4k–$15k', min: 4000, max: 15000 },
                    { label: '$15k+', min: 15000, max: 350000 },
                  ].map((preset) => {
                    const active = minPrice === preset.min && maxPrice === preset.max;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setMinPrice(preset.min);
                          setMaxPrice(preset.max);
                        }}
                        className={`px-2 py-1 text-[11px] font-mono border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#00271E] text-white border-[#00271E]'
                            : 'bg-white text-[#717975] border-[#DEDCE2] hover:border-[#00271E] hover:text-[#00271E]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quality Grade (GemsNY 0–4 Scale: A through AAAAA) */}
              <div className="lg:col-span-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
                    Quality Grade (0–4)
                  </label>
                  <button
                    type="button"
                    onClick={() => setSelectedQualities([0, 1, 2, 3, 4])}
                    className="font-mono text-[11px] text-[#765A2B] hover:text-[#00271E] underline underline-offset-4 cursor-pointer"
                  >
                    {selectedQualities.length === 5 ? 'All 0–4 Active' : 'Select All'}
                  </button>
                </div>

                <div className="grid grid-cols-5 border border-[#DEDCE2]">
                  {QUALITY_TIERS.map((q) => {
                    const active = selectedQualities.includes(q.tier);
                    return (
                      <button
                        key={q.tier}
                        type="button"
                        onClick={() => toggleQualityTier(q.tier)}
                        title={`${q.code} (${q.label}) — ${q.shortDesc}`}
                        className={`py-2.5 px-1 text-center border-r last:border-r-0 border-[#DEDCE2] transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#00271E] text-white'
                            : 'bg-white text-[#2F3033] hover:bg-[#FAF9FD]'
                        }`}
                      >
                        <span className="block font-mono text-xs font-bold tracking-tight">
                          {q.code}
                        </span>
                        <span
                          className={`block text-[10px] mt-0.5 ${
                            active ? 'text-[#FFD799]' : 'text-[#717975]'
                          }`}
                        >
                          {q.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Color Intensity Selector */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
                      Color Intensity
                    </span>
                    <span className="text-[11px] font-mono text-[#765A2B]">
                      {selectedIntensity === 'All' ? 'All Hues' : `${selectedIntensity} Green`}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedIntensity('All')}
                      className={`px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                        selectedIntensity === 'All'
                          ? 'bg-[#00271E] text-white border-[#00271E]'
                          : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                      }`}
                    >
                      All
                    </button>
                    {COLOR_INTENSITIES.map((ci) => {
                      const active = selectedIntensity === ci.key;
                      return (
                        <button
                          key={ci.key}
                          type="button"
                          onClick={() => setSelectedIntensity(active ? 'All' : ci.key)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#00271E] text-white border-[#00271E]'
                              : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                          }`}
                        >
                          <svg viewBox="0 0 12 12" aria-hidden="true" className="w-2.5 h-2.5 shrink-0">
                            <circle cx="6" cy="6" r="5" fill={ci.swatch} stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
                          </svg>
                          <span>{ci.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Advanced Search Panel (Origin, Enhancement, Certification, Clarity, Item #) */}
            {searchMode === 'advanced' && (
              <div className="pt-5 border-t border-[#DEDCE2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-1.5">
                    Origin / Mine
                  </label>
                  <select
                    value={selectedOrigin}
                    onChange={(e) => setSelectedOrigin(e.target.value)}
                    className="w-full px-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                  >
                    {availableOrigins.map((origin) => (
                      <option key={origin} value={origin}>
                        {origin}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-1.5">
                    Enhancement
                  </label>
                  <select
                    value={selectedTreatment}
                    onChange={(e) => setSelectedTreatment(e.target.value)}
                    className="w-full px-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                  >
                    <option value="All">All Enhancements</option>
                    <option value="Unheated / No Oil">No Oil / Unheated</option>
                    <option value="Minor Oil">Minor Cedar Oil</option>
                    <option value="Heated">Heated</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-1.5">
                    Lab Report
                  </label>
                  <div className="flex flex-wrap gap-1">
                    {LAB_OPTIONS.map((lab) => (
                      <button
                        key={lab}
                        type="button"
                        onClick={() => setSelectedLab(lab)}
                        className={`px-2 py-1.5 text-[11px] font-mono border cursor-pointer transition-colors ${
                          selectedLab === lab
                            ? 'bg-[#00271E] text-white border-[#00271E]'
                            : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                        }`}
                      >
                        {lab}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-1.5">
                    Clarity
                  </label>
                  <select
                    value={selectedClarity}
                    onChange={(e) =>
                      setSelectedClarity(e.target.value as 'All' | 'Loupe Clean' | 'Eye Clean')
                    }
                    className="w-full px-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                  >
                    <option value="All">All Clarities</option>
                    <option value="Loupe Clean">Loupe Clean (IF / VVS)</option>
                    <option value="Eye Clean">Eye Clean (VVS / VS)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-1.5">
                    Item # / Certificate
                  </label>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#717975] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={skuQuery}
                      onChange={(e) => setSkuQuery(e.target.value)}
                      placeholder="e.g. ZEM-101 or Kagem"
                      className="w-full pl-8 pr-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs text-[#2F3033] placeholder:text-[#717975] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Results Toolbar: Count, Active Criteria, Sort, Compare & View Toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-3 border-b border-[#DEDCE2]">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-sm sm:text-base font-semibold text-[#00271E] tabular-nums">
              {filteredGems.length}{' '}
              {stoneMode === 'pair' ? 'Matched Pair' : 'Natural'}{' '}
              {selectedShapes.length === 1 ? `${selectedShapes[0]} ` : ''}
              {selectedType}
              {filteredGems.length === 1 ? '' : 's'} Found
            </h2>

            {/* Active Filter Summary Chips (interactive dismissible filters) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {selectedShapes.map((shape) => (
                <button
                  key={shape}
                  type="button"
                  onClick={() => toggleShape(shape)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EFEDF1] text-[#00271E] text-[11px] font-medium hover:bg-[#DEDCE2] cursor-pointer"
                >
                  <span>{shape}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
              {selectedIntensity !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedIntensity('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EFEDF1] text-[#00271E] text-[11px] font-medium hover:bg-[#DEDCE2] cursor-pointer"
                >
                  <span>Color: {selectedIntensity}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedOrigin !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedOrigin('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EFEDF1] text-[#00271E] text-[11px] font-medium hover:bg-[#DEDCE2] cursor-pointer"
                >
                  <span>{selectedOrigin}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {selectedLab !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedLab('All')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#EFEDF1] text-[#00271E] text-[11px] font-medium hover:bg-[#DEDCE2] cursor-pointer"
                >
                  <span>Lab: {selectedLab}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#765A2B] text-white text-xs font-semibold tracking-[0.04em] uppercase hover:bg-[#9B7846] transition-colors cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Compare ({compareIds.length}/3)</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <label htmlFor="emerald-sort" className="text-xs text-[#717975] whitespace-nowrap">
                Sort by:
              </label>
              <select
                id="emerald-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="px-3 py-1.5 border border-[#DEDCE2] bg-white text-xs font-medium text-[#2F3033] focus:outline-none focus:border-[#00271E]"
              >
                <option value="featured">Featured Gems</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="carat-desc">Carat: High to Low</option>
                <option value="carat-asc">Carat: Low to High</option>
                <option value="quality-desc">Quality: Highest First</option>
              </select>
            </div>

            <div className="inline-flex border border-[#DEDCE2] bg-white">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-2 cursor-pointer transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#00271E] text-white'
                    : 'text-[#717975] hover:text-[#00271E]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="Table list view"
                className={`p-2 cursor-pointer transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#00271E] text-white'
                    : 'text-[#717975] hover:text-[#00271E]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredGems.length === 0 ? (
          <div className="bg-white border border-[#DEDCE2] p-12 text-center space-y-4">
            <p className="font-serif text-2xl text-[#00271E]">
              No matching {selectedType.toLowerCase()}s for this exact combination
            </p>
            <p className="text-sm text-[#717975] max-w-md mx-auto">
              Expand your carat range, quality grade, or view all shapes to browse every certified
              specimen currently in our vault.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={showAllShapes}
                className="px-5 py-2.5 bg-[#00271E] text-white text-xs font-bold tracking-[0.08em] uppercase hover:bg-[#143D33] cursor-pointer"
              >
                Show All {selectedType} Shapes
              </button>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-5 py-2.5 border border-[#00271E] text-[#00271E] text-xs font-bold tracking-[0.08em] uppercase hover:bg-[#EFEDF1] cursor-pointer"
              >
                Reset Search Criteria
              </button>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          /* High-Clarity Square Studio Product Card Grid (Paginated 36/page) */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {paginatedGems.map((gem) => {
              const tier = getQualityTier(gem);
              const qMeta = getQualityMeta(tier);
              const intensity = getColorIntensity(gem);
              const isPair = stoneMode === 'pair';
              const displayCarat = isPair ? Number((gem.carat * 2).toFixed(2)) : gem.carat;
              const displayPrice = isPair ? Math.round(gem.price * 1.92) : gem.price;
              const pricePerCarat = Math.round(displayPrice / Math.max(displayCarat, 0.1));
              const saved = isWishlisted(gem.id);
              const comparing = compareIds.includes(gem.id);

              return (
                <article
                  key={gem.id}
                  className="group bg-white border border-[#DEDCE2] hover:border-[#00271E] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,39,30,0.08)] transition-all duration-200 flex flex-col"
                >
                  {/* Visual Stage */}
                  <div className="relative border-b border-[#EFEDF1]">
                    <button
                      type="button"
                      onClick={() => onInspectGem(gem)}
                      className="block w-full text-left cursor-pointer focus-visible:outline-none"
                    >
                      <GemCardMedia gem={gem} className="aspect-square" />
                    </button>

                    {/* Subtle Top-Left Item # */}
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2 py-0.5 text-[10px] font-mono tracking-[0.08em] text-[#2F3033] border border-[#DEDCE2]">
                      {gem.sku}
                    </span>

                    {/* Subtle Top-Right Actions: Wishlist & Compare */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleCompare(gem.id)}
                        aria-label={`Compare ${gem.title}`}
                        title="Compare stone"
                        className={`w-8 h-8 flex items-center justify-center border transition-colors cursor-pointer ${
                          comparing
                            ? 'bg-[#00271E] text-white border-[#00271E]'
                            : 'bg-white/90 text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                        }`}
                      >
                        <Scale className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleWishlistGemstone(gem)}
                        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                        className="w-8 h-8 flex items-center justify-center bg-white/90 border border-[#DEDCE2] text-[#2F3033] hover:border-[#00271E] transition-colors cursor-pointer"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`}
                        />
                      </button>
                    </div>

                    {/* Subtle Bottom-Left Certification Label */}
                    <span className="absolute bottom-3 left-3 bg-[#00271E]/90 text-white px-2 py-0.5 text-[10px] font-mono tracking-[0.08em] uppercase">
                      {gem.certification} Certified
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.08em] text-[#765A2B]">
                      <span>
                        {gem.shape} · {displayCarat.toFixed(2)} ct {isPair ? '(Pair)' : ''}
                      </span>
                      <span>
                        {qMeta.code} · {qMeta.label}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspectGem(gem)}
                      className="text-left mt-1.5 cursor-pointer group/title"
                    >
                      <h3 className="font-serif text-lg font-medium text-[#00271E] group-hover/title:underline underline-offset-4 leading-snug">
                        {isPair ? `Matched Pair · ${displayCarat.toFixed(2)} ct ` : ''}
                        {isPair ? `${gem.shape} ${gem.type}` : gem.title}
                      </h3>
                    </button>

                    {/* GemsNY Compact Spec Grid */}
                    <dl className="mt-4 pt-3 border-t border-[#EFEDF1] grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                      <div>
                        <dt className="text-[10px] uppercase tracking-[0.08em] text-[#717975]">
                          Origin
                        </dt>
                        <dd className="font-medium text-[#2F3033] truncate">{gem.origin}</dd>
                      </div>
                      <div>
                        <dt className="text-[10px] uppercase tracking-[0.08em] text-[#717975]">
                          Color
                        </dt>
                        <dd className="font-medium text-[#2F3033] flex items-center gap-1.5 truncate">
                          <svg viewBox="0 0 10 10" aria-hidden="true" className="w-2 h-2 shrink-0">
                            <circle cx="5" cy="5" r="4.5" fill={gem.swatchColor} />
                          </svg>
                          <span className="truncate">{intensity}</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] uppercase tracking-[0.08em] text-[#717975]">
                          Dimensions
                        </dt>
                        <dd className="font-mono text-[11px] tabular-nums text-[#2F3033] truncate">
                          {gem.dimensionsMm.split('×').slice(0, 2).join('×').trim()} mm
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] uppercase tracking-[0.08em] text-[#717975]">
                          Enhancement
                        </dt>
                        <dd className="font-medium text-[#2F3033] truncate">
                          {gem.treatment === 'Unheated' ? 'No Oil / Unheated' : gem.treatment}
                        </dd>
                      </div>
                    </dl>

                    {/* Price Baseline & CTAs */}
                    <div className="mt-auto pt-4 border-t border-[#EFEDF1]">
                      <div className="flex items-baseline justify-between gap-2 mb-3.5">
                        <span className="font-mono text-lg font-semibold tabular-nums text-[#00271E]">
                          {formatPrice(displayPrice)}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-[#717975]">
                          {formatPrice(pricePerCarat)} / ct
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onStartRingWithGem(gem)}
                          className="px-3 py-2.5 bg-[#00271E] text-white text-[11px] font-bold tracking-[0.07em] uppercase hover:bg-[#143D33] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Select for Ring
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBuyLoose(gem)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#00271E] text-[#00271E] text-[11px] font-bold tracking-[0.07em] uppercase hover:bg-[#EFEDF1] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Buy Loose</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspectGem(gem)}
                        className="mt-2 w-full py-1.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#717975] hover:text-[#00271E] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Full Specs &amp; {gem.certification} Report</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* GemsNY-Style Compact Tabular List View */
          <div className="bg-white border border-[#DEDCE2] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="bg-[#FAF9FD] border-b border-[#DEDCE2] text-[10px] font-mono uppercase tracking-[0.1em] text-[#717975]">
                  <th className="py-3 px-4">Stone &amp; Item #</th>
                  <th className="py-3 px-3">Shape</th>
                  <th className="py-3 px-3">Carat</th>
                  <th className="py-3 px-3">Quality</th>
                  <th className="py-3 px-3">Color</th>
                  <th className="py-3 px-3">Origin</th>
                  <th className="py-3 px-3">Dimensions</th>
                  <th className="py-3 px-3">Lab</th>
                  <th className="py-3 px-3 text-right">Price</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEDF1] text-xs">
                {paginatedGems.map((gem) => {
                  const tier = getQualityTier(gem);
                  const qMeta = getQualityMeta(tier);
                  const intensity = getColorIntensity(gem);
                  const isPair = stoneMode === 'pair';
                  const displayCarat = isPair ? Number((gem.carat * 2).toFixed(2)) : gem.carat;
                  const displayPrice = isPair ? Math.round(gem.price * 1.92) : gem.price;
                  const comparing = compareIds.includes(gem.id);

                  return (
                    <tr key={gem.id} className="hover:bg-[#FAF9FD] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onInspectGem(gem)}
                            className="w-12 h-12 shrink-0 border border-[#DEDCE2] overflow-hidden bg-[#EFEDF1] cursor-pointer"
                          >
                            <GemCardMedia gem={gem} className="w-full h-full" />
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onInspectGem(gem)}
                              className="font-medium text-[#00271E] hover:underline text-left cursor-pointer line-clamp-1"
                            >
                              {gem.title}
                            </button>
                            <p className="font-mono text-[11px] text-[#717975]">{gem.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#2F3033] whitespace-nowrap">{gem.shape}</td>
                      <td className="py-3 px-3 font-mono tabular-nums font-medium text-[#00271E] whitespace-nowrap">
                        {displayCarat.toFixed(2)} ct
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="font-mono font-bold text-[#00271E]">{qMeta.code}</span>{' '}
                        <span className="text-[#717975]">{qMeta.label}</span>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <svg viewBox="0 0 12 12" aria-hidden="true" className="w-2.5 h-2.5 shrink-0">
                            <circle cx="6" cy="6" r="5" fill={gem.swatchColor} />
                          </svg>
                          <span>{intensity}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#2F3033] whitespace-nowrap">{gem.origin}</td>
                      <td className="py-3 px-3 font-mono text-[11px] tabular-nums text-[#717975] whitespace-nowrap">
                        {gem.dimensionsMm.split('×').slice(0, 2).join('×').trim()} mm
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-[#765A2B] whitespace-nowrap">
                        {gem.certification}
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold tabular-nums text-[#00271E] text-right whitespace-nowrap">
                        {formatPrice(displayPrice)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCompare(gem.id)}
                            aria-label="Compare"
                            className={`p-1.5 border cursor-pointer ${
                              comparing
                                ? 'bg-[#00271E] text-white border-[#00271E]'
                                : 'bg-white text-[#717975] border-[#DEDCE2] hover:border-[#00271E]'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onStartRingWithGem(gem)}
                            className="px-2.5 py-1.5 bg-[#00271E] text-white text-[10px] font-bold uppercase tracking-[0.06em] hover:bg-[#143D33] cursor-pointer"
                          >
                            Set in Ring
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBuyLoose(gem)}
                            className="px-2.5 py-1.5 border border-[#00271E] text-[#00271E] text-[10px] font-bold uppercase tracking-[0.06em] hover:bg-[#EFEDF1] cursor-pointer"
                          >
                            Buy
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {filteredGems.length > PAGE_SIZE && (
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#DEDCE2] pt-6">
            <p className="text-xs font-mono text-[#717975] tabular-nums">
              Showing {((safePage - 1) * PAGE_SIZE + 1).toLocaleString()}–
              {Math.min(safePage * PAGE_SIZE, filteredGems.length).toLocaleString()} of{' '}
              {filteredGems.length.toLocaleString()} Zambian Emeralds (Page {safePage} of {totalPages})
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#DEDCE2] bg-white text-xs font-bold uppercase tracking-[0.08em] text-[#00271E] hover:border-[#00271E] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#00271E] bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* GemsNY-Style Gemological Confidence Strip */}
        <section className="mt-10 bg-white border border-[#DEDCE2] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#765A2B]">
              <Award className="w-4 h-4" />
              <p className="text-[11px] font-bold tracking-[0.12em] uppercase">
                A – AAAAA Quality Scale
              </p>
            </div>
            <h3 className="font-serif text-xl font-medium text-[#00271E]">
              Transparent Grading Standards
            </h3>
            <p className="text-xs text-[#717975] leading-relaxed">
              Every natural emerald is graded on color saturation, tone, crystal transparency, and
              cut symmetry—from fine everyday AA specimens to top-1% AAAAA museum heirlooms.
            </p>
          </div>

          <div className="space-y-2 border-t md:border-t-0 md:border-l border-[#EFEDF1] pt-5 md:pt-0 md:pl-6">
            <div className="flex items-center gap-2 text-[#765A2B]">
              <ShieldCheck className="w-4 h-4" />
              <p className="text-[11px] font-bold tracking-[0.12em] uppercase">
                Verified Mine Provenance
              </p>
            </div>
            <h3 className="font-serif text-xl font-medium text-[#00271E]">
              GIA, AGL &amp; Gübelin Reports
            </h3>
            <p className="text-xs text-[#717975] leading-relaxed">
              Independent gemological certificates document exact Zambian origin—Kagem, Kafubu,
              Kamakanga, or Chantete—and disclose whether clarity is zero-oil untreated or minor cedarwood oil.
            </p>
          </div>

          <div className="space-y-2 border-t md:border-t-0 md:border-l border-[#EFEDF1] pt-5 md:pt-0 md:pl-6">
            <div className="flex items-center gap-2 text-[#765A2B]">
              <Sparkles className="w-4 h-4" />
              <p className="text-[11px] font-bold tracking-[0.12em] uppercase">
                Bespoke Millimeter Mounting
              </p>
            </div>
            <h3 className="font-serif text-xl font-medium text-[#00271E]">
              Custom-Fit to Your Stone
            </h3>
            <p className="text-xs text-[#717975] leading-relaxed">
              Click “Select for Ring” on any cushion emerald to mount it in recycled 18K gold or
              platinum 950, milled to the exact millimeter girdle profile of your chosen stone.
            </p>
          </div>
        </section>
      </div>

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && compareGems.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-[#040A08]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setCompareModalOpen(false)}
        >
          <div
            className="bg-white border border-[#DEDCE2] max-w-4xl w-full p-6 sm:p-8 max-h-[88vh] overflow-y-auto space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#DEDCE2] pb-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                  Side-by-Side Gem Comparison
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#00271E] mt-0.5">
                  Comparing {compareGems.length} Certified Stones
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                aria-label="Close comparison"
                className="w-9 h-9 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:bg-[#EFEDF1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#DEDCE2]">
                    <th className="py-3 pr-4 text-[11px] font-mono uppercase text-[#717975] w-36">
                      Attribute
                    </th>
                    {compareGems.map((g) => (
                      <th key={g.id} className="py-3 px-3 min-w-[200px]">
                        <div className="space-y-2">
                          <div className="h-28 border border-[#DEDCE2] overflow-hidden bg-[#EFEDF1]">
                            <GemCardMedia gem={g} className="w-full h-full" />
                          </div>
                          <p className="font-serif text-sm font-medium text-[#00271E] leading-snug">
                            {g.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => toggleCompare(g.id)}
                            className="text-[11px] text-[#717975] hover:text-[#00271E] underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEDF1]">
                  {[
                    { label: 'Item #', render: (g: GemstoneItem) => g.sku },
                    {
                      label: 'Price',
                      render: (g: GemstoneItem) => (
                        <span className="font-mono font-bold text-[#00271E]">
                          {formatPrice(g.price)}
                        </span>
                      ),
                    },
                    {
                      label: 'Carat Weight',
                      render: (g: GemstoneItem) => `${g.carat.toFixed(2)} ct`,
                    },
                    {
                      label: 'Quality Grade',
                      render: (g: GemstoneItem) => {
                        const q = getQualityMeta(getQualityTier(g));
                        return `${q.code} (${q.label})`;
                      },
                    },
                    { label: 'Shape', render: (g: GemstoneItem) => g.shape },
                    { label: 'Origin', render: (g: GemstoneItem) => g.origin },
                    { label: 'Color', render: (g: GemstoneItem) => g.colorGrade },
                    { label: 'Clarity', render: (g: GemstoneItem) => g.clarity },
                    { label: 'Dimensions', render: (g: GemstoneItem) => g.dimensionsMm },
                    {
                      label: 'Enhancement',
                      render: (g: GemstoneItem) =>
                        g.treatment === 'Unheated' ? 'No Oil / Unheated' : g.treatment,
                    },
                    {
                      label: 'Certification',
                      render: (g: GemstoneItem) => `${g.certification} · ${g.certificateNumber}`,
                    },
                  ].map((row) => (
                    <tr key={row.label}>
                      <td className="py-2.5 pr-4 font-mono text-[11px] uppercase text-[#717975]">
                        {row.label}
                      </td>
                      {compareGems.map((g) => (
                        <td key={g.id} className="py-2.5 px-3 text-[#2F3033]">
                          {row.render(g)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="py-4 pr-4 font-mono text-[11px] uppercase text-[#717975]">
                      Action
                    </td>
                    {compareGems.map((g) => (
                      <td key={g.id} className="py-4 px-3">
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCompareModalOpen(false);
                              onStartRingWithGem(g);
                            }}
                            className="w-full py-2 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#143D33] cursor-pointer"
                          >
                            Select for Ring
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              handleBuyLoose(g);
                              setCompareModalOpen(false);
                            }}
                            className="w-full py-2 border border-[#00271E] text-[#00271E] text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#EFEDF1] cursor-pointer"
                          >
                            Add Loose to Bag
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
