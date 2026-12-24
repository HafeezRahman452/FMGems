import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  Heart,
  LayoutGrid,
  List,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  DiamondClarityCode,
  DiamondColorLetter,
  DiamondOriginType,
  GemstoneItem,
  GemstoneOriginType,
  GemstoneShape,
  GemstoneType,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { GemCardMedia, ShapeWireframeIcon } from './GemVisual';
import type { ActivePage } from './Navbar';

interface GemstoneCatalogViewProps {
  initialType: GemstoneType | 'All';
  initialShape: string;
  initialSearch?: string;
  onInspectGem: (gem: GemstoneItem) => void;
  onStartRingWithGem: (gem: GemstoneItem) => void;
  onNavigate?: (page: ActivePage) => void;
}

type VaultMode = 'diamonds' | 'gemstones';
type DiamondOriginFilter = 'All' | DiamondOriginType;
type GemOriginFilter = 'All' | GemstoneOriginType;
type ViewLayout = 'grid' | 'table';

function resolveGemOriginType(g: GemstoneItem): GemstoneOriginType {
  if (g.gemstoneOriginType) return g.gemstoneOriginType;
  if (g.treatment === 'Unheated') return 'Original Untreated';
  return 'Natural Certified';
}

const SHAPE_OPTIONS: { value: GemstoneShape; label: string }[] = [
  { value: 'Oval', label: 'Oval' },
  { value: 'Round', label: 'Round' },
  { value: 'Cushion', label: 'Cushion' },
  { value: 'Emerald Cut', label: 'Emerald' },
  { value: 'Pear', label: 'Pear' },
  { value: 'Heart', label: 'Heart' },
  { value: 'Marquise', label: 'Marquise' },
  { value: 'Asscher', label: 'Asscher' },
  { value: 'Radiant', label: 'Radiant' },
  { value: 'Princess', label: 'Princess' },
];

const DIAMOND_TYPE_TILES: {
  value: DiamondOriginFilter;
  label: string;
  sublabel: string;
  icon: string;
  iconClass?: string;
}[] = [
  {
    value: 'All',
    label: 'All Zambian',
    sublabel: 'Complete Vault',
    icon: '/assets/emeralds/emerald-round.png',
  },
  {
    value: 'Natural',
    label: 'No-Oil',
    sublabel: 'Untreated',
    icon: '/assets/emeralds/emerald-oval.png',
  },
  {
    value: 'Lab-Grown',
    label: 'Minor Oil',
    sublabel: 'Certified',
    icon: '/assets/emeralds/emerald-emerald.png',
  },
  {
    value: 'Original Type IIa',
    label: 'Kagem Vault',
    sublabel: 'Top 2% Rare',
    icon: '/assets/emeralds/emerald-asscher.png',
  },
  {
    value: 'Fancy Color',
    label: 'Vivid Green',
    sublabel: 'Bluish-Green',
    icon: '/assets/emeralds/emerald-cushion.png',
  },
];

const ZAMBIAN_MINE_TILES: {
  value: string;
  label: string;
  sublabel: string;
  icon: string;
}[] = [
  { value: 'All', label: 'All Zambian', sublabel: 'Complete Vault', icon: '/assets/studio-emeralds/emerald-cut.jpg' },
  { value: 'DirectVault', label: 'Our Vault (G-1–G-18)', sublabel: 'Direct Inventory', icon: '/assets/studio-emeralds/oval-cut.jpg' },
  { value: 'HeroLots', label: 'Hero Lots (G-1–G-6)', sublabel: 'Collector Stones', icon: '/assets/studio-emeralds/cushion-cut.jpg' },
  { value: 'StepLots', label: 'Step-Cut Lots', sublabel: 'G-12, G-15A, G-16A', icon: '/assets/studio-emeralds/asscher-cut.jpg' },
  { value: 'PearLots', label: 'Pear Drop Lots', sublabel: 'G-9A, G-14C, G-17', icon: '/assets/studio-emeralds/pear-cut.jpg' },
  { value: 'OvalLots', label: 'Oval Vault Lots', sublabel: 'G-1, G-6, G-14A', icon: '/assets/studio-emeralds/oval-cut.jpg' },
  { value: 'MixedLots', label: 'Mixed Lots (G-7–G-18)', sublabel: 'Multi-Cut Parcels', icon: '/assets/studio-emeralds/round-cut.jpg' },
];

function matchesVaultTile(g: GemstoneItem, tileValue: string): boolean {
  if (tileValue === 'All') return true;
  const isDirect = /^G\d+/i.test(g.sku);
  if (!isDirect) return false;
  if (tileValue === 'DirectVault') return true;
  const skuUpper = g.sku.toUpperCase();
  if (tileValue === 'HeroLots') {
    return /^(G1|G3|G4|G5|G6|G11|G12|G13|G17)-/.test(skuUpper);
  }
  if (tileValue === 'StepLots') {
    return g.shape === 'Emerald Cut' || g.shape === 'Asscher';
  }
  if (tileValue === 'PearLots') {
    return g.shape === 'Pear';
  }
  if (tileValue === 'OvalLots') {
    return g.shape === 'Oval';
  }
  if (tileValue === 'MixedLots') {
    return /^(G7|G8|G9B|G9C|G10A|G10B|G14D|G14E|G15B|G15C|G16B|G18)-/.test(skuUpper);
  }
  return g.origin.toLowerCase().includes(tileValue.toLowerCase());
}

const GEMSTONE_CATEGORIES: {
  value: Exclude<GemstoneType, 'Diamond'> | 'All';
  label: string;
  shortLabel: string;
  icon?: string;
  iconClass?: string;
}[] = [
  { value: 'All', label: 'Zambian Emeralds', shortLabel: 'All Emeralds', icon: '/assets/emeralds/emerald-emerald.png' },
  { value: 'Emerald', label: 'Zambian Emeralds', shortLabel: 'Emerald', icon: '/assets/emeralds/emerald-emerald.png' },
];

const DIAMOND_CUTS = ['Very Good', 'Excellent', 'Ideal', 'Super Ideal'] as const;
const DIAMOND_COLORS: DiamondColorLetter[] = ['D', 'E', 'F', 'G', 'H', 'I', 'J'];
const DIAMOND_CLARITIES: DiamondClarityCode[] = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1'];
const GEM_ORIGINS = [
  'All',
  'Kagem',
  'Kafubu',
  'Kamakanga',
  'Chantete',
  'Grizzly',
  'Ndola',
];

export function GemstoneCatalogView({
  initialType,
  initialShape,
  initialSearch = '',
  onInspectGem,
  onStartRingWithGem,
  onNavigate,
}: GemstoneCatalogViewProps) {
  const {
    gemstones: allVaultGems,
    isWishlisted,
    toggleWishlistGemstone,
    addToCart,
    formatPrice,
    setCartOpen,
  } = useStore();

  // Zambian Emeralds Vault (100% Emeralds)
  const [vaultMode, setVaultMode] = useState<VaultMode>('gemstones');
  const [gemCategory, setGemCategory] = useState<Exclude<GemstoneType, 'Diamond'> | 'All'>('Emerald');
  const [diamondOrigin, setDiamondOrigin] = useState<DiamondOriginFilter>('All');
  const [gemOriginTab, setGemOriginTab] = useState<GemOriginFilter>('All');

  // Shared visual shape multi-select
  const [selectedShapes, setSelectedShapes] = useState<GemstoneShape[]>(() =>
    initialShape && initialShape !== 'All'
      ? [initialShape as GemstoneShape]
      : []
  );

  // Clean Range Filters (Covers full $64–$322,350 & 0.23–32.96 ct Zambian Emerald Vault)
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(350000);
  const [minCarat, setMinCarat] = useState<number>(0.1);
  const [maxCarat, setMaxCarat] = useState<number>(35.0);

  // Diamond 4C Filters
  const [selectedCuts, setSelectedCuts] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<DiamondColorLetter[]>([]);
  const [selectedClarities, setSelectedClarities] = useState<DiamondClarityCode[]>([]);

  // Gemstone Filters
  const [originFilter, setOriginFilter] = useState<string>('All');
  const [treatmentFilter, setTreatmentFilter] = useState<'All' | 'Unheated' | 'Minor Oil' | 'Heated'>('All');
  const [gemClarityFilter, setGemClarityFilter] = useState<'All' | 'Loupe Clean' | 'Eye Clean'>('All');

  // Common Advanced / Toolbar Filters
  const [certFilter, setCertFilter] = useState<string>('All');
  const [quickShipOnly, setQuickShipOnly] = useState<boolean>(false);
  const [minLwRatio, setMinLwRatio] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);
  const [viewLayout, setViewLayout] = useState<ViewLayout>('grid');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 36;

  // Side-by-Side Comparison (up to 3 stones)
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState<boolean>(false);

  // Sync when user clicks a different shape or mine search from Navbar / Mega-Menu / Homepage
  useEffect(() => {
    setVaultMode('gemstones');
    setGemCategory('Emerald');
    setGemOriginTab('All');
    const q = initialSearch.trim();
    if (/^(natural|lab-grown|original|fancy|diamond)$/i.test(q)) {
      setSearchQuery('');
    } else {
      setSearchQuery(initialSearch);
    }
  }, [initialType, initialSearch]);

  useEffect(() => {
    if (initialShape && initialShape !== 'All') {
      const valid = SHAPE_OPTIONS.some((s) => s.value === initialShape);
      setSelectedShapes(valid ? [initialShape as GemstoneShape] : []);
    } else {
      setSelectedShapes([]);
    }
  }, [initialShape]);

  // Base pools for live category counts
  const allDiamonds = useMemo(
    () => allVaultGems.filter((g) => g.type === 'Diamond'),
    [allVaultGems]
  );
  const allColoredGems = useMemo(
    () => allVaultGems.filter((g) => g.type !== 'Diamond'),
    [allVaultGems]
  );
  const activeGemCategoryPool = useMemo(
    () =>
      gemCategory === 'All'
        ? allColoredGems
        : allColoredGems.filter((g) => g.type === gemCategory),
    [allColoredGems, gemCategory]
  );

  // Filtered & sorted live results
  const filteredStones = useMemo(() => {
    let list = vaultMode === 'diamonds' ? [...allDiamonds] : [...allColoredGems];

    if (vaultMode === 'diamonds') {
      if (diamondOrigin !== 'All') {
        list = list.filter((g) => (g.diamondOrigin ?? 'Natural') === diamondOrigin);
      }
      if (selectedCuts.length > 0) {
        list = list.filter((g) => selectedCuts.includes(g.cutGrade));
      }
      if (selectedColors.length > 0) {
        list = list.filter((g) => g.colorLetter && selectedColors.includes(g.colorLetter));
      }
      if (selectedClarities.length > 0) {
        list = list.filter((g) => g.clarityCode && selectedClarities.includes(g.clarityCode));
      }
    } else {
      if (gemCategory !== 'All') {
        list = list.filter((g) => g.type === gemCategory);
      }
      if (gemOriginTab !== 'All') {
        list = list.filter((g) => resolveGemOriginType(g) === gemOriginTab);
      }
      if (originFilter !== 'All') {
        list = list.filter((g) => matchesVaultTile(g, originFilter));
      }
      if (treatmentFilter !== 'All') {
        if (treatmentFilter === 'Unheated') {
          list = list.filter((g) => g.treatment === 'Unheated' || g.treatment === 'None');
        } else {
          list = list.filter((g) => g.treatment === treatmentFilter);
        }
      }
      if (gemClarityFilter !== 'All') {
        list = list.filter((g) =>
          gemClarityFilter === 'Loupe Clean'
            ? g.clarity.toLowerCase().includes('very very') || g.clarity.toLowerCase().includes('loupe')
            : g.clarity.toLowerCase().includes('very') || g.clarity.toLowerCase().includes('eye')
        );
      }
    }

    if (selectedShapes.length > 0) {
      list = list.filter((g) => selectedShapes.includes(g.shape));
    }

    list = list.filter((g) => g.price >= minPrice && g.price <= maxPrice);
    list = list.filter((g) => g.carat >= minCarat && g.carat <= maxCarat);

    if (certFilter !== 'All') {
      list = list.filter((g) => g.certification === certFilter);
    }

    if (quickShipOnly) {
      list = list.filter((g) => g.quickShip !== false);
    }

    if (minLwRatio.trim() && Number.isFinite(Number(minLwRatio))) {
      const ratioMin = Number(minLwRatio);
      list = list.filter((g) => (g.lwRatio ?? 1.0) >= ratioMin);
    }

    if (searchQuery.trim()) {
      const needle = searchQuery.trim().toLowerCase();
      list = list.filter(
        (g) =>
          g.id.toLowerCase().includes(needle) ||
          g.sku.toLowerCase().includes(needle) ||
          g.title.toLowerCase().includes(needle) ||
          g.origin.toLowerCase().includes(needle) ||
          g.shape.toLowerCase().includes(needle) ||
          (g.rawShape && g.rawShape.toLowerCase().includes(needle)) ||
          g.cutGrade.toLowerCase().includes(needle) ||
          g.variety.toLowerCase().includes(needle) ||
          g.colorGrade.toLowerCase().includes(needle) ||
          g.clarity.toLowerCase().includes(needle)
      );
    }

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'carat-desc':
        list.sort((a, b) => b.carat - a.carat);
        break;
      case 'carat-asc':
        list.sort((a, b) => a.carat - b.carat);
        break;
      default:
        // Preserve official emeralds.com featured ordering (E4841, E1885, ...)
        break;
    }

    return list;
  }, [
    vaultMode,
    allDiamonds,
    allColoredGems,
    diamondOrigin,
    selectedCuts,
    selectedColors,
    selectedClarities,
    gemCategory,
    gemOriginTab,
    originFilter,
    treatmentFilter,
    gemClarityFilter,
    selectedShapes,
    minPrice,
    maxPrice,
    minCarat,
    maxCarat,
    certFilter,
    quickShipOnly,
    minLwRatio,
    searchQuery,
    sortBy,
  ]);

  const compareStones = useMemo(
    () => allVaultGems.filter((g) => compareIds.includes(g.id)),
    [allVaultGems, compareIds]
  );

  const toggleShape = (shape: GemstoneShape) => {
    setSelectedShapes((prev) =>
      prev.includes(shape) ? prev.filter((s) => s !== shape) : [...prev, shape]
    );
  };

  const toggleCut = (cut: string) => {
    setSelectedCuts((prev) =>
      prev.includes(cut) ? prev.filter((c) => c !== cut) : [...prev, cut]
    );
  };

  const toggleColor = (c: DiamondColorLetter) => {
    setSelectedColors((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const toggleClarity = (cl: DiamondClarityCode) => {
    setSelectedClarities((prev) =>
      prev.includes(cl) ? prev.filter((x) => x !== cl) : [...prev, cl]
    );
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  // Reset to page 1 when filters or sort change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedShapes,
    gemOriginTab,
    originFilter,
    treatmentFilter,
    gemClarityFilter,
    minPrice,
    maxPrice,
    minCarat,
    maxCarat,
    certFilter,
    quickShipOnly,
    minLwRatio,
    searchQuery,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredStones.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedStones = filteredStones.slice(pageStart, pageStart + ITEMS_PER_PAGE);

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

  const goToPage = (p: number) => {
    setCurrentPage(Math.max(1, Math.min(totalPages, p)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetAllFilters = () => {
    setDiamondOrigin('All');
    setGemOriginTab('All');
    if (vaultMode === 'gemstones') setGemCategory('All');
    setSelectedShapes([]);
    setMinPrice(0);
    setMaxPrice(350000);
    setMinCarat(0.1);
    setMaxCarat(35.0);
    setSelectedCuts([]);
    setSelectedColors([]);
    setSelectedClarities([]);
    setOriginFilter('All');
    setTreatmentFilter('All');
    setGemClarityFilter('All');
    setCertFilter('All');
    setQuickShipOnly(false);
    setMinLwRatio('');
    setSearchQuery('');
    setSortBy('featured');
    setCurrentPage(1);
  };

  // Curated 1-Click Presets
  const applyPreset = (preset: string) => {
    const keepGemCat = gemCategory;
    resetAllFilters();
    if (vaultMode === 'gemstones') setGemCategory(keepGemCat);
    if (preset === 'sparkle') {
      setSelectedCuts(['Ideal', 'Super Ideal']);
    } else if (preset === 'balance') {
      setSelectedColors(['F', 'G']);
      setSelectedClarities(['VS1', 'VVS2']);
    } else if (preset === 'top-quality') {
      setSelectedColors(['D', 'E']);
      setSelectedClarities(['FL', 'IF', 'VVS1']);
    } else if (preset === 'unheated') {
      setGemOriginTab('Original Untreated');
    } else if (preset === 'investment') {
      setMinCarat(2.0);
    } else if (preset === 'quick-ship') {
      setQuickShipOnly(true);
    }
  };

  const activeFilterCount =
    selectedShapes.length +
    selectedCuts.length +
    selectedColors.length +
    selectedClarities.length +
    (diamondOrigin !== 'All' ? 1 : 0) +
    (gemOriginTab !== 'All' ? 1 : 0) +
    (originFilter !== 'All' ? 1 : 0) +
    (treatmentFilter !== 'All' ? 1 : 0) +
    (gemClarityFilter !== 'All' ? 1 : 0) +
    (certFilter !== 'All' ? 1 : 0) +
    (quickShipOnly ? 1 : 0) +
    (minPrice > 0 || maxPrice < 350000 ? 1 : 0) +
    (minCarat > 0.1 || maxCarat < 35.0 ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const activeHeading =
    originFilter === 'All'
      ? 'Shop Certified Zambian Emeralds'
      : `Shop ${originFilter} Zambian Emeralds`;

  const activeSubtitle =
    'Browse independently GIA, AGL, and Gübelin certified loose Zambian emeralds sourced directly from Kagem, Kafubu, Kamakanga, and Chantete mines with transparent treatment disclosure.';

  const handleBuyLoose = (gem: GemstoneItem) => {
    addToCart(
      {
        cartKey: `gem_${gem.id}`,
        itemType: 'gemstone',
        title: gem.title,
        subtitle: `${gem.origin} · ${gem.shape} · ${gem.certification}`,
        price: gem.price,
        quantity: 1,
        imageUrl: gem.imageUrl,
        swatchColor: gem.swatchColor,
        meta: { gemstoneId: gem.id },
      },
      false,
    );
    setCartOpen(false);
    onNavigate?.('cart');
  };

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-20">
      {/* ====================================================================
       * STEP 1 / 2 / 3 GUIDED RING BUILDER PROGRESS STRIP (Unified Flow)
       * ==================================================================== */}
      <div className="bg-white border-b border-[#DEDCE2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 divide-x divide-[#EFEDF1]">
            <div className="py-3.5 pr-4 flex items-center gap-3 border-b-2 border-[#00271E]">
              <span className="w-6 h-6 rounded-full bg-[#00271E] text-white font-mono text-[11px] flex items-center justify-center shrink-0">
                1
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#00271E] truncate">
                  Choose a {vaultMode === 'diamonds' ? 'Diamond' : 'Gemstone'}
                </p>
                <p className="hidden sm:block text-[11px] text-[#717975] truncate">
                  {filteredStones.length} certified stones ready
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const pick = filteredStones[0] ?? allVaultGems[0];
                if (pick) onStartRingWithGem(pick);
              }}
              className="py-3.5 px-4 flex items-center gap-3 text-left hover:bg-[#FAF9FD] transition-colors cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full border border-[#717975]/50 text-[#717975] font-mono text-[11px] flex items-center justify-center shrink-0">
                2
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#2F3033] truncate">
                  Choose a Setting
                </p>
                <p className="hidden sm:block text-[11px] text-[#717975] truncate">
                  Ring, Pendant, or Bracelet
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('cart')}
              className="py-3.5 pl-4 flex items-center gap-3 text-left hover:bg-[#FAF9FD] transition-colors cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full border border-[#717975]/50 text-[#717975] font-mono text-[11px] flex items-center justify-center shrink-0">
                3
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-[0.06em] uppercase text-[#2F3033] truncate">
                  Review &amp; Shopping Cart
                </p>
                <p className="hidden sm:block text-[11px] text-[#717975] truncate">
                  Free engraving &amp; insured delivery
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
       * HEADER + ZAMBIAN EMERALD MINE PROVENANCE SELECTOR
       * ==================================================================== */}
      <div className="bg-white border-b border-[#DEDCE2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#765A2B] mb-2">
                GIA, AGL &amp; Gübelin Certified Zambian Emerald Vault
              </p>
              <h1 className="font-serif text-3xl sm:text-[42px] font-normal text-[#00271E] leading-[1.12]">
                {activeHeading}
              </h1>
              <p className="text-sm text-[#555B58] mt-2.5 leading-relaxed">{activeSubtitle}</p>
            </div>

            <div className="inline-flex items-center gap-2 bg-[#EFEDF1] px-4 py-2.5 border border-[#DEDCE2] self-start lg:self-auto shrink-0">
              <span className="w-2 h-2 rounded-full bg-[#047857]" aria-hidden="true" />
              <span className="text-xs font-bold tracking-[0.06em] uppercase text-[#00271E] whitespace-nowrap">
                Zambian Emeralds ({allColoredGems.length})
              </span>
            </div>
          </div>

          {/* Visual Zambian Emerald Mine Selector */}
          <div className="mt-6 pt-5 border-t border-[#EFEDF1] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E]">
                Zambian Mine Provenance ·{' '}
                {originFilter === 'All' ? 'All Zambian Mines' : `${originFilter} Belt`}
              </span>
              {originFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setOriginFilter('All')}
                  className="text-xs text-[#765A2B] hover:text-[#00271E] cursor-pointer"
                >
                  Show all Zambian mines
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {ZAMBIAN_MINE_TILES.map((tile) => {
                const count =
                  tile.value === 'All'
                    ? allColoredGems.length
                    : allColoredGems.filter((g) => matchesVaultTile(g, tile.value)).length;
                const isActive = originFilter === tile.value;
                return (
                  <button
                    key={tile.value}
                    type="button"
                    onClick={() => setOriginFilter(tile.value)}
                    aria-pressed={isActive}
                    className={`flex flex-col items-center justify-center py-2.5 px-2 border transition-all cursor-pointer ${
                      isActive
                        ? 'border-[#00271E] bg-[#00271E]/[0.04] ring-1 ring-[#00271E]'
                        : 'border-[#EFEDF1] bg-white hover:border-[#717975]/50'
                    }`}
                  >
                    <img
                      src={tile.icon}
                      alt={tile.label}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="h-10 w-10 object-contain"
                    />
                    <span
                      className={`mt-1.5 text-[11px] leading-tight text-center ${
                        isActive ? 'font-bold text-[#00271E]' : 'text-[#555B58]'
                      }`}
                    >
                      {tile.label}
                    </span>
                    <span className="mt-0.5 font-mono text-[10px] text-[#717975] tabular-nums">
                      ({count.toLocaleString()})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Natural Zambian Oil-Grade Tabs & Quick Picks */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    [
                      'All',
                      `All Zambian Emeralds (${activeGemCategoryPool.length})`,
                    ],
                    [
                      'Original Untreated',
                      `No-Oil Untreated (${
                        activeGemCategoryPool.filter(
                          (g) => resolveGemOriginType(g) === 'Original Untreated'
                        ).length
                      })`,
                    ],
                    [
                      'Natural Certified',
                      `Minor-Oil Certified (${
                        activeGemCategoryPool.filter(
                          (g) => resolveGemOriginType(g) === 'Natural Certified'
                        ).length
                      })`,
                    ],
                  ] as [GemOriginFilter, string][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setGemOriginTab(val)}
                    className={`px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer border min-h-[36px] ${
                      gemOriginTab === val
                        ? 'bg-[#00271E] text-white border-[#00271E]'
                        : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Zambian Emerald Quick Presets */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-[#717975] mr-1 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#765A2B]" />
                  Quick Picks:
                </span>
                {[
                  ['unheated', 'No-Oil Untreated'],
                  ['investment', 'Investment 2.00+ ct'],
                  ['quick-ship', 'Quick Ship'],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className="px-3 py-1.5 bg-[#FAF9FD] hover:bg-[#EFEDF1] border border-[#DEDCE2] text-[11px] font-medium text-[#00271E] transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
       * MAIN INTERACTIVE SEARCH & FILTER CONSOLE (Clean, Visual, Zero Clutter)
       * ==================================================================== */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        <div className="bg-white border border-[#DEDCE2] p-5 sm:p-6 space-y-6">
          {/* Row 1: Visual Multi-Select Shape Picker */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E]">
                Shape {selectedShapes.length > 0 ? `(${selectedShapes.length} selected)` : '· All Shapes'}
              </span>
              {selectedShapes.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedShapes([])}
                  className="text-xs text-[#765A2B] hover:text-[#00271E] cursor-pointer"
                >
                  Clear shapes
                </button>
              )}
            </div>

            <div className="bg-[#FAF9F7] border border-[#ECEAEF] rounded-2xl p-3">
              <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
                {SHAPE_OPTIONS.map((shape) => {
                  const isSelected = selectedShapes.includes(shape.value);
                  return (
                    <button
                      key={shape.value}
                      type="button"
                      onClick={() => toggleShape(shape.value)}
                      aria-pressed={isSelected}
                      className={`group flex flex-col items-center justify-center rounded-xl py-3.5 px-2 border transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? 'bg-white border-[#00271E] ring-1 ring-[#00271E] shadow-[0_4px_12px_rgba(0,39,30,0.08)]'
                          : 'bg-white border-[#E7E5EC] shadow-[0_1px_2px_rgba(0,39,30,0.04)] hover:border-[#00271E]/50 hover:shadow-[0_3px_10px_rgba(0,39,30,0.06)]'
                      }`}
                    >
                      <ShapeWireframeIcon
                        shape={shape.value}
                        className={`w-9 h-9 transition-transform duration-150 ${
                          isSelected
                            ? 'text-[#00271E] scale-105'
                            : 'text-[#2B2E2D] group-hover:text-[#00271E] group-hover:scale-105'
                        }`}
                      />
                      <span
                        className={`mt-2 text-[12px] sm:text-[13px] leading-tight whitespace-nowrap ${
                          isSelected ? 'font-bold text-[#00271E]' : 'font-normal text-[#2F3033]'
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

          {/* Row 2: Clean 2-Column Range Sliders (Price + Carat) & 4C / Gemological Selectors */}
          <div className="pt-5 border-t border-[#EFEDF1] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            {/* Price Budget Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="max-price-range"
                  className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E]"
                >
                  Price Budget
                </label>
                <span className="text-xs font-mono text-[#765A2B] tabular-nums">
                  {formatPrice(minPrice)} – {formatPrice(maxPrice)}
                </span>
              </div>
              <input
                id="max-price-range"
                type="range"
                min={500}
                max={350000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#00271E] cursor-pointer"
              />
              <div className="grid grid-cols-2 gap-2.5 mt-2">
                <div className="flex items-center border border-[#DEDCE2] px-2.5 py-1.5 bg-[#FAF9FD]">
                  <span className="text-[10px] font-mono text-[#717975] mr-1.5">MIN</span>
                  <input
                    type="number"
                    min={0}
                    max={maxPrice}
                    step={250}
                    value={minPrice}
                    onChange={(e) => setMinPrice(Math.max(0, Number(e.target.value) || 0))}
                    aria-label="Minimum price USD"
                    className="w-full bg-transparent text-xs font-mono tabular-nums text-[#00271E] focus:outline-none"
                  />
                </div>
                <div className="flex items-center border border-[#DEDCE2] px-2.5 py-1.5 bg-[#FAF9FD]">
                  <span className="text-[10px] font-mono text-[#717975] mr-1.5">MAX</span>
                  <input
                    type="number"
                    min={minPrice}
                    max={500000}
                    step={500}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Math.max(minPrice, Number(e.target.value) || 350000))}
                    aria-label="Maximum price USD"
                    className="w-full bg-transparent text-xs font-mono tabular-nums text-[#00271E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Carat Weight Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="min-carat-range"
                  className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E]"
                >
                  Carat Weight
                </label>
                <span className="text-xs font-mono text-[#765A2B] tabular-nums">
                  {minCarat.toFixed(2)} ct – {maxCarat.toFixed(2)} ct
                </span>
              </div>
              <input
                id="min-carat-range"
                type="range"
                min={0.1}
                max={20}
                step={0.1}
                value={minCarat}
                onChange={(e) => setMinCarat(Number(e.target.value))}
                className="w-full accent-[#00271E] cursor-pointer"
              />
              <div className="grid grid-cols-2 gap-2.5 mt-2">
                <div className="flex items-center border border-[#DEDCE2] px-2.5 py-1.5 bg-[#FAF9FD]">
                  <span className="text-[10px] font-mono text-[#717975] mr-1.5">MIN CT</span>
                  <input
                    type="number"
                    min={0.1}
                    max={maxCarat}
                    step={0.1}
                    value={minCarat}
                    onChange={(e) => setMinCarat(Math.max(0.1, Number(e.target.value) || 0.1))}
                    aria-label="Minimum carat"
                    className="w-full bg-transparent text-xs font-mono tabular-nums text-[#00271E] focus:outline-none"
                  />
                </div>
                <div className="flex items-center border border-[#DEDCE2] px-2.5 py-1.5 bg-[#FAF9FD]">
                  <span className="text-[10px] font-mono text-[#717975] mr-1.5">MAX CT</span>
                  <input
                    type="number"
                    min={minCarat}
                    max={40}
                    step={0.1}
                    value={maxCarat}
                    onChange={(e) => setMaxCarat(Math.max(minCarat, Number(e.target.value) || 35))}
                    aria-label="Maximum carat"
                    className="w-full bg-transparent text-xs font-mono tabular-nums text-[#00271E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Lab Certification Selector */}
            <div>
              <span className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-2">
                Lab Certification
              </span>
              <div className={vaultMode === 'diamonds' ? 'grid grid-cols-3 gap-2' : 'grid grid-cols-5 gap-1.5'}>
                {(vaultMode === 'diamonds' ? ['All', 'GIA', 'IGI'] : ['All', 'GIA', 'AGL', 'Gübelin', 'IGI']).map(
                  (lab) => (
                    <button
                      key={lab}
                      type="button"
                      onClick={() => setCertFilter(lab)}
                      className={`py-2 px-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        certFilter === lab
                          ? 'bg-[#00271E] text-white border-[#00271E]'
                          : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                      }`}
                    >
                      {lab === 'All' ? 'All' : lab}
                    </button>
                  )
                )}
              </div>
              <p className="text-[11px] text-[#717975] mt-2">
                Every stone includes a verifiable independent laboratory dossier.
              </p>
            </div>

            {/* Mode-Specific Precision Filters */}
            {vaultMode === 'diamonds' ? (
              <>
                {/* Cut Selector */}
                <div>
                  <span className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-2">
                    Cut Grade
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {DIAMOND_CUTS.map((cut) => {
                      const active = selectedCuts.includes(cut);
                      return (
                        <button
                          key={cut}
                          type="button"
                          onClick={() => toggleCut(cut)}
                          className={`py-2 px-2 text-[11px] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#00271E] text-white border-[#00271E]'
                              : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                          }`}
                        >
                          {cut}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Scale (D to J) */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E]">
                      Color Grade
                    </span>
                    <span className="text-[10px] font-mono text-[#717975]">D–F Colorless · G–J Near</span>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {DIAMOND_COLORS.map((color) => {
                      const active = selectedColors.includes(color);
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => toggleColor(color)}
                          className={`py-2 text-xs font-mono font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#00271E] text-white border-[#00271E]'
                              : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                          }`}
                        >
                          {color}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Clarity Scale */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E]">
                      Clarity Grade
                    </span>
                    <span className="text-[10px] font-mono text-[#717975]">FL Flawless → SI1</span>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {DIAMOND_CLARITIES.map((cl) => {
                      const active = selectedClarities.includes(cl);
                      return (
                        <button
                          key={cl}
                          type="button"
                          onClick={() => toggleClarity(cl)}
                          className={`py-2 text-[11px] font-mono font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#00271E] text-white border-[#00271E]'
                              : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                          }`}
                        >
                          {cl}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Origin Selector */}
                <div>
                  <label
                    htmlFor="gem-origin-select"
                    className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-2"
                  >
                    Mine Origin
                  </label>
                  <select
                    id="gem-origin-select"
                    value={originFilter}
                    onChange={(e) => setOriginFilter(e.target.value)}
                    className="w-full px-3 py-2.5 bg-white border border-[#DEDCE2] text-xs font-medium text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                  >
                    {GEM_ORIGINS.map((org) => (
                      <option key={org} value={org}>
                        {org === 'All' ? 'All Provenance Origins' : org}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Treatment Selector */}
                <div>
                  <span className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-2">
                    Treatment Disclosure
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['All', 'Unheated', 'Minor Oil', 'Heated'] as const).map((tr) => (
                      <button
                        key={tr}
                        type="button"
                        onClick={() => setTreatmentFilter(tr)}
                        className={`py-2 px-1.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                          treatmentFilter === tr
                            ? 'bg-[#00271E] text-white border-[#00271E]'
                            : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                        }`}
                      >
                        {tr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gemstone Clarity */}
                <div>
                  <span className="block text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] mb-2">
                    Transparency &amp; Clarity
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['All', 'Loupe Clean', 'Eye Clean'] as const).map((cl) => (
                      <button
                        key={cl}
                        type="button"
                        onClick={() => setGemClarityFilter(cl)}
                        className={`py-2 px-2 text-[11px] font-medium border transition-colors cursor-pointer ${
                          gemClarityFilter === cl
                            ? 'bg-[#00271E] text-white border-[#00271E]'
                            : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                        }`}
                      >
                        {cl}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Collapsible More Filters Bar (Search SKU + L:W Ratio + Quick Ship) */}
          <div className="pt-4 border-t border-[#EFEDF1]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setShowAdvanced((prev) => !prev)}
                className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.06em] uppercase text-[#00271E] hover:text-[#765A2B] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>More Filters (Keyword, SKU &amp; L:W Ratio)</span>
                {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              <div className="flex items-center gap-5">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2F3033] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={quickShipOnly}
                    onChange={(e) => setQuickShipOnly(e.target.checked)}
                    className="accent-[#00271E] w-4 h-4"
                  />
                  <span>Quick Ship Ready</span>
                </label>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#765A2B] hover:text-[#00271E] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reset All ({activeFilterCount})</span>
                  </button>
                )}
              </div>
            </div>

            {showAdvanced && (
              <div className="mt-4 pt-4 border-t border-[#EFEDF1] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="vault-sku-search"
                    className="block text-[11px] font-bold tracking-[0.06em] uppercase text-[#2F3033] mb-1.5"
                  >
                    Keyword, Origin, or SKU
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#717975] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="vault-sku-search"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g. Kagem, Kafubu, ZEM-101..."
                      className="w-full pl-9 pr-3 py-2 bg-white border border-[#DEDCE2] text-xs text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="lw-ratio-input"
                    className="block text-[11px] font-bold tracking-[0.06em] uppercase text-[#2F3033] mb-1.5"
                  >
                    Min Length-to-Width Ratio (L:W)
                  </label>
                  <input
                    id="lw-ratio-input"
                    type="number"
                    min="1.0"
                    max="2.2"
                    step="0.05"
                    value={minLwRatio}
                    onChange={(e) => setMinLwRatio(e.target.value)}
                    placeholder="e.g. 1.35 for elongated silhouettes"
                    className="w-full px-3 py-2 bg-white border border-[#DEDCE2] text-xs font-mono text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ====================================================================
         * RESULTS TOOLBAR (Count · Direct ID Search · View Switcher · Sort)
         * ==================================================================== */}
        <div className="mt-7 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-medium text-[#00271E] tabular-nums">
              Showing{' '}
              <span className="font-mono font-bold">
                {filteredStones.length === 0 ? 0 : pageStart + 1}–{Math.min(pageStart + ITEMS_PER_PAGE, filteredStones.length)}
              </span>{' '}
              of{' '}
              <span className="font-mono font-bold">
                {filteredStones.length.toLocaleString()}
              </span>{' '}
              Zambian Emeralds
            </p>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#717975] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID (e.g. E4841)..."
                aria-label="Search emerald by ID or keyword"
                className="pl-8 pr-3 py-1.5 bg-white border border-[#DEDCE2] text-xs text-[#00271E] w-48 focus:outline-none focus:border-[#00271E]"
              />
            </div>
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#00271E] text-white text-xs font-medium hover:bg-[#143D33] transition-colors cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Compare ({compareIds.length}/3)</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Grid vs Table Spec View Toggle */}
            <div className="inline-flex border border-[#DEDCE2] bg-white">
              <button
                type="button"
                onClick={() => setViewLayout('grid')}
                aria-label="Grid view"
                className={`p-2 transition-colors cursor-pointer ${
                  viewLayout === 'grid'
                    ? 'bg-[#00271E] text-white'
                    : 'text-[#717975] hover:text-[#00271E]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('table')}
                aria-label="Specification table view"
                className={`p-2 transition-colors cursor-pointer ${
                  viewLayout === 'table'
                    ? 'bg-[#00271E] text-white'
                    : 'text-[#717975] hover:text-[#00271E]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <select
              aria-label="Sort certified stones"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 bg-white border border-[#DEDCE2] text-xs font-medium text-[#2F3033] focus:outline-none focus:border-[#00271E]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="carat-desc">Carat: Largest First</option>
              <option value="carat-asc">Carat: Smallest First</option>
            </select>
          </div>
        </div>

        {/* ====================================================================
         * RESULTS DISPLAY (EMPTY STATE · GRID VIEW · SPEC TABLE VIEW)
         * ==================================================================== */}
        {filteredStones.length === 0 ? (
          <div className="py-20 text-center bg-white border border-[#DEDCE2] px-6">
            <SlidersHorizontal className="w-6 h-6 text-[#717975] mx-auto mb-3" />
            <h2 className="font-serif text-2xl font-medium text-[#00271E] mb-2">
              No matching certified stones found
            </h2>
            <p className="text-sm text-[#717975] max-w-md mx-auto mb-6">
              Try widening your price budget, carat range, or shape selection to see more stones from
              our certified vault.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="px-6 py-3 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : viewLayout === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {paginatedStones.map((gem) => {
              const saved = isWishlisted(gem.id);
              const compared = compareIds.includes(gem.id);
              return (
                <article
                  key={gem.id}
                  className="group bg-white border border-[#DEDCE2] flex flex-col transition-all duration-200 hover:border-[#00271E]/50 hover:shadow-[0_12px_28px_rgba(0,39,30,0.08)]"
                >
                  {/* Crisp 1:1 White E-Commerce Studio Media Stage */}
                  <div className="relative border-b border-[#EFEDF1]">
                    <button
                      type="button"
                      onClick={() => onInspectGem(gem)}
                      className="block w-full text-left cursor-pointer"
                    >
                      <GemCardMedia gem={gem} className="aspect-square" />
                    </button>

                    {/* Top-left Exact Product ID Badge */}
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-white/95 border border-[#DEDCE2] text-[10px] font-mono font-semibold uppercase tracking-[0.06em] text-[#00271E]">
                      {gem.sku}
                    </span>

                    {/* Top-right Wishlist Heart */}
                    <button
                      type="button"
                      onClick={() => void toggleWishlistGemstone(gem)}
                      aria-label={saved ? `Remove ${gem.title} from wishlist` : `Save ${gem.title} to wishlist`}
                      className="absolute top-3 right-3 w-9 h-9 bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`} />
                    </button>

                    {/* Bottom-left Quick Compare Checkbox */}
                    <button
                      type="button"
                      onClick={() => toggleCompare(gem.id)}
                      className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.06em] border transition-colors cursor-pointer ${
                        compared
                          ? 'bg-[#00271E] text-white border-[#00271E]'
                          : 'bg-white/95 text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                      }`}
                    >
                      {compared ? <Check className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
                      <span>{compared ? 'Comparing' : 'Compare'}</span>
                    </button>

                    {/* Bottom-right Live Offer / Availability Badge */}
                    <div className="absolute bottom-3 right-3 flex flex-wrap justify-end gap-1">
                      {gem.availability === 'upcoming' && (
                        <span className="px-2 py-0.5 bg-[#B86314] text-white text-[10px] font-mono uppercase tracking-[0.06em]">
                          {gem.launchDate ? `UPCOMING · ${gem.launchDate}` : 'UPCOMING'}
                        </span>
                      )}
                      {gem.availability === 'unavailable' && (
                        <span className="px-2 py-0.5 bg-[#4B5551] text-white text-[10px] font-mono uppercase tracking-[0.06em]">
                          NOT AVAILABLE
                        </span>
                      )}
                      {gem.originalPrice && gem.originalPrice > gem.price && gem.availability !== 'unavailable' && (
                        <span className="px-2 py-0.5 bg-[#9B1C1C] text-white text-[10px] font-mono uppercase tracking-[0.06em]">
                          -{gem.discountPct ?? Math.round(((gem.originalPrice - gem.price) / gem.originalPrice) * 100)}% OFF
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Crystal-Clear Customer Specification Block */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <span className="text-[11px] font-mono text-[#765A2B] uppercase tracking-[0.06em]">
                          {gem.shape} · {gem.carat.toFixed(2)} ct
                        </span>
                        <span className="text-[11px] font-mono text-[#717975]">{gem.sku}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onInspectGem(gem)}
                        className="text-left font-serif text-xl font-medium text-[#00271E] hover:text-[#765A2B] transition-colors leading-snug cursor-pointer"
                      >
                        {gem.title}
                      </button>

                      {/* 4-Column Quick Spec Strip (Easy Scannability, Zero Confusion!) */}
                      <div className="mt-3.5 grid grid-cols-4 gap-1.5 bg-[#FAF9FD] border border-[#EFEDF1] p-2 text-center">
                        <div>
                          <span className="block text-[9px] font-mono uppercase text-[#717975]">
                            Cut
                          </span>
                          <span className="block text-[11px] font-medium text-[#00271E] truncate">
                            {gem.cutGrade}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] font-mono uppercase text-[#717975]">
                            Color
                          </span>
                          <span className="block text-[11px] font-medium text-[#00271E] truncate">
                            {gem.colorLetter ?? gem.colorGrade.split(' ')[0]}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] font-mono uppercase text-[#717975]">
                            Clarity
                          </span>
                          <span className="block text-[11px] font-medium text-[#00271E] truncate">
                            {gem.clarityCode ?? gem.clarity.split('(')[0].trim()}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] font-mono uppercase text-[#717975]">
                            {gem.lwRatio ? 'L:W' : 'Report'}
                          </span>
                          <span className="block text-[11px] font-mono font-medium text-[#00271E] tabular-nums">
                            {gem.lwRatio ? gem.lwRatio.toFixed(2) : gem.certification}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-[#EFEDF1] space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono text-lg font-semibold text-[#00271E] tabular-nums">
                              {formatPrice(gem.price)}
                            </span>
                            {gem.originalPrice && gem.originalPrice > gem.price && (
                              <span className="font-mono text-xs line-through text-[#717975] tabular-nums">
                                {formatPrice(gem.originalPrice)}
                              </span>
                            )}
                          </div>
                          <span className="block text-[10px] text-[#717975]">
                            {gem.treatment === 'None' ? 'Untreated · Certified' : gem.treatment}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onInspectGem(gem)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#00271E] hover:text-[#765A2B] underline underline-offset-4 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Full Details</span>
                        </button>
                      </div>

                      {gem.availability === 'unavailable' || gem.availability === 'upcoming' ? (
                        <button
                          type="button"
                          disabled
                          className="w-full py-2.5 px-3 bg-[#E5E7E6] text-[#5B6360] text-[11px] font-bold tracking-[0.06em] uppercase cursor-not-allowed min-h-[40px]"
                        >
                          {gem.availability === 'upcoming'
                            ? gem.launchDate
                              ? `Upcoming · ${gem.launchDate}`
                              : 'Upcoming Release'
                            : 'Currently Not Available'}
                        </button>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => onStartRingWithGem(gem)}
                            className="py-2.5 px-3 bg-[#00271E] text-white text-[11px] font-bold tracking-[0.06em] uppercase hover:bg-[#143D33] transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
                          >
                            Select for Ring
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBuyLoose(gem)}
                            className="py-2.5 px-3 border border-[#00271E] text-[#00271E] text-[11px] font-bold tracking-[0.06em] uppercase hover:bg-[#00271E] hover:text-white transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
                          >
                            Buy Loose
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* ================================================================
           * BRILLIANT EARTH–STYLE GEMOLOGICAL SPECIFICATION TABLE VIEW
           * ================================================================ */
          <div className="bg-white border border-[#DEDCE2] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-[#DEDCE2] bg-[#FAF9FD] text-[10px] font-mono uppercase tracking-[0.1em] text-[#717975]">
                  <th className="py-3.5 px-4">Stone</th>
                  <th className="py-3.5 px-3">Shape</th>
                  <th className="py-3.5 px-3">Carat</th>
                  <th className="py-3.5 px-3">Cut</th>
                  <th className="py-3.5 px-3">Color</th>
                  <th className="py-3.5 px-3">Clarity</th>
                  <th className="py-3.5 px-3">L:W / Report</th>
                  <th className="py-3.5 px-3">Price</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEDF1] text-xs">
                {paginatedStones.map((gem) => {
                  const compared = compareIds.includes(gem.id);
                  return (
                    <tr key={gem.id} className="hover:bg-[#FAF9FD] transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onInspectGem(gem)}
                            className="w-12 h-12 bg-white border border-[#EFEDF1] flex items-center justify-center shrink-0 p-1 cursor-pointer overflow-hidden"
                          >
                            {gem.imageUrl ? (
                              <img
                                src={gem.imageUrl}
                                alt={gem.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <span className="text-[10px] font-mono text-[#717975]">{gem.shape}</span>
                            )}
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onInspectGem(gem)}
                              className="font-serif text-base font-medium text-[#00271E] hover:text-[#765A2B] text-left cursor-pointer block truncate max-w-[220px]"
                            >
                              {gem.title}
                            </button>
                            <span className="text-[11px] font-mono text-[#717975]">
                              {gem.type === 'Diamond'
                                ? gem.diamondOrigin ?? 'Natural'
                                : gem.origin.split('(')[0].trim()}{' '}
                              · {gem.sku}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-medium text-[#2F3033]">{gem.shape}</td>
                      <td className="py-3 px-3 font-mono font-medium text-[#00271E] tabular-nums">
                        {gem.carat.toFixed(2)} ct
                      </td>
                      <td className="py-3 px-3 text-[#2F3033]">{gem.cutGrade}</td>
                      <td className="py-3 px-3 font-medium text-[#2F3033]">
                        {gem.colorLetter ?? gem.colorGrade}
                      </td>
                      <td className="py-3 px-3 text-[#2F3033]">{gem.clarityCode ?? gem.clarity}</td>
                      <td className="py-3 px-3 font-mono text-[#717975] tabular-nums">
                        {gem.lwRatio ? `${gem.lwRatio.toFixed(2)} · ` : ''}
                        {gem.certification}
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-[#00271E] tabular-nums">
                        {formatPrice(gem.price)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleCompare(gem.id)}
                            aria-label={`Compare ${gem.title}`}
                            className={`p-2 border cursor-pointer ${
                              compared
                                ? 'bg-[#00271E] text-white border-[#00271E]'
                                : 'border-[#DEDCE2] text-[#717975] hover:text-[#00271E]'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onInspectGem(gem)}
                            className="px-3 py-2 border border-[#DEDCE2] text-[11px] font-medium text-[#00271E] hover:border-[#00271E] cursor-pointer"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => onStartRingWithGem(gem)}
                            className="px-3 py-2 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.05em] hover:bg-[#143D33] cursor-pointer"
                          >
                            Select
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
        {totalPages > 1 && (
          <nav
            aria-label="Zambian Emeralds pagination"
            className="mt-9 flex flex-wrap items-center justify-center gap-2"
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

        {/* Trust & Gemologist Assurance Footer Strip */}
        <div className="mt-10 bg-white border border-[#DEDCE2] p-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#765A2B] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#00271E]">
                Independent Lab Reports
              </p>
              <p className="text-xs text-[#717975] mt-1">
                Every diamond and gemstone ships with its original GIA, IGI, AGL, or Gübelin
                certificate.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#765A2B] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#00271E]">
                Custom Millimeter Setting
              </p>
              <p className="text-xs text-[#717975] mt-1">
                Select any stone to pair with our hand-forged platinum or 18K gold mountings.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Scale className="w-5 h-5 text-[#765A2B] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#00271E]">
                30-Day Inspection &amp; Free Shipping
              </p>
              <p className="text-xs text-[#717975] mt-1">
                Armored worldwide insured delivery with lifetime ultrasonic care and free resizing.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
       * STICKY COMPARE BAR + SIDE-BY-SIDE COMPARISON MODAL
       * ==================================================================== */}
      {compareStones.length > 0 && !compareModalOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl bg-[#00271E] text-white border border-[#C9A45C]/50 shadow-2xl px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-x-auto">
            <span className="text-xs font-mono uppercase tracking-[0.08em] text-[#A5CFC1] shrink-0">
              Compare ({compareStones.length}/3):
            </span>
            {compareStones.map((stone) => (
              <div
                key={stone.id}
                className="inline-flex items-center gap-2 bg-white/10 px-2.5 py-1 text-xs shrink-0"
              >
                <span className="truncate max-w-[110px]">{stone.carat.toFixed(2)}ct {stone.shape}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(stone.id)}
                  aria-label={`Remove ${stone.title} from comparison`}
                  className="text-white/70 hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="px-4 py-2 bg-[#765A2B] hover:bg-[#9B7846] text-white text-[11px] font-bold uppercase tracking-[0.08em] cursor-pointer whitespace-nowrap"
            >
              Compare Now
            </button>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              aria-label="Clear comparison"
              className="p-1.5 text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {compareModalOpen && compareStones.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-[#00271E]/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setCompareModalOpen(false)}
        >
          <div
            className="bg-white border border-[#DEDCE2] max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#DEDCE2]">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
                  Side-by-Side Gemological Dossier
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#00271E] mt-1">
                  Compare Selected Stones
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

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px] text-xs">
                <thead>
                  <tr>
                    <th className="w-36 py-3 pr-4 text-[10px] font-mono uppercase text-[#717975] align-top">
                      Specification
                    </th>
                    {compareStones.map((stone) => (
                      <th key={stone.id} className="py-3 px-4 align-top border-l border-[#EFEDF1]">
                        <div className="w-full aspect-[4/3] mb-3">
                          <GemCardMedia gem={stone} className="aspect-[4/3]" />
                        </div>
                        <p className="font-serif text-lg font-medium text-[#00271E] leading-snug">
                          {stone.title}
                        </p>
                        <p className="font-mono text-base font-semibold text-[#765A2B] mt-1 tabular-nums">
                          {formatPrice(stone.price)}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEDF1]">
                  {[
                    ['Type / Origin', (g: GemstoneItem) => g.diamondOrigin ? `${g.diamondOrigin} Diamond` : g.origin],
                    ['Shape', (g: GemstoneItem) => g.shape],
                    ['Carat Weight', (g: GemstoneItem) => `${g.carat.toFixed(2)} ct`],
                    ['Cut Grade', (g: GemstoneItem) => g.cutGrade],
                    ['Color', (g: GemstoneItem) => g.colorGrade],
                    ['Clarity', (g: GemstoneItem) => g.clarity],
                    ['Dimensions', (g: GemstoneItem) => g.dimensionsMm],
                    ['L:W Ratio', (g: GemstoneItem) => g.lwRatio ? g.lwRatio.toFixed(2) : 'Balanced'],
                    ['Depth / Table', (g: GemstoneItem) => g.depthPct && g.tablePct ? `${g.depthPct}% / ${g.tablePct}%` : 'Ideal Proportions'],
                    ['Treatment', (g: GemstoneItem) => g.treatment],
                    ['Lab Report', (g: GemstoneItem) => `${g.certification} #${g.certificateNumber}`],
                  ].map(([label, getter]) => (
                    <tr key={label as string}>
                      <td className="py-2.5 pr-4 font-medium text-[#717975]">{label as string}</td>
                      {compareStones.map((stone) => (
                        <td
                          key={stone.id}
                          className="py-2.5 px-4 font-mono text-[#00271E] border-l border-[#EFEDF1] tabular-nums"
                        >
                          {(getter as (g: GemstoneItem) => string)(stone)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td className="py-4 pr-4" />
                    {compareStones.map((stone) => (
                      <td key={stone.id} className="py-4 px-4 border-l border-[#EFEDF1]">
                        <button
                          type="button"
                          onClick={() => {
                            setCompareModalOpen(false);
                            onStartRingWithGem(stone);
                          }}
                          className="w-full py-2.5 px-3 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#143D33] cursor-pointer"
                        >
                          Select for Ring
                        </button>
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
