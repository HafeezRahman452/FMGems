import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Heart,
  HelpCircle,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GemstoneItem } from '../data/catalog';
import {
  getSettingsByKind,
  SETTING_METAL_MAP,
  SETTING_METALS,
  type JewelrySettingItem,
  type JewelrySettingStyle,
  type SettingKind,
  type SettingMetalKey,
} from '../data/settingsCatalog';
import { BuilderProgressBar } from './BuilderProgressBar';
import { MountedJewelryVisual } from './MountedJewelryVisual';
import type { ActivePage } from './Navbar';

interface JewelrySettingsPageProps {
  gem: GemstoneItem;
  settingKind: SettingKind;
  showGuideOnMount?: boolean;
  onGuideDismissed?: () => void;
  onChangeKind: (kind: SettingKind) => void;
  onSelectSetting: (setting: JewelrySettingItem, metal: SettingMetalKey) => void;
  onChangeGem: () => void;
  onNavigate: (page: ActivePage) => void;
}

/** GemsNY-style "How to Create Your Own Ring / Pendant / Bracelet" onboarding modal */
function HowToCreateModal({
  kind,
  onClose,
}: {
  kind: SettingKind;
  onClose: () => void;
}) {
  const kindLabel = kind === 'pendant' ? 'Pendant' : kind === 'bracelet' ? 'Bracelet' : 'Ring';
  const kindLower = kindLabel.toLowerCase();

  return (
    <div
      className="fixed inset-0 z-50 bg-[#040A08]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`How to Create Your Own ${kindLabel}`}
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#DEDCE2] max-w-2xl w-full shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EFEDF1] flex items-center justify-between gap-4">
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#00271E]">
            How to Create Your Own {kindLabel}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="w-8 h-8 rounded-full bg-[#F3F2F6] hover:bg-[#E5E3EA] flex items-center justify-center text-[#2F3033] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Step Visual Journey */}
        <div className="px-6 sm:px-10 pt-8 pb-6 space-y-7">
          <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-6 items-stretch">
            {/* Horizontal Dotted Connector (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute top-[82px] left-[18%] right-[18%] border-t-2 border-dashed border-[#D6D3DC] pointer-events-none"
            />

            {/* Step 1: Choose Your Gem */}
            <div className="relative flex flex-col items-center text-center px-3 py-4">
              <svg
                viewBox="0 0 64 52"
                fill="none"
                stroke="#2F3033"
                strokeWidth="1.4"
                className="w-14 h-12 mb-3"
                aria-hidden="true"
              >
                <polygon points="14,6 50,6 60,18 32,48 4,18" />
                <line x1="4" y1="18" x2="60" y2="18" />
                <polyline points="14,6 22,18 32,48 42,18 50,6" />
              </svg>
              <span className="relative z-10 w-6 h-6 rounded-full bg-[#F3F2F6] border border-[#DEDCE2] text-[11px] font-mono font-bold text-[#717975] flex items-center justify-center">
                1
              </span>
              <h3 className="mt-3 text-sm font-semibold text-[#00271E]">Choose Your Gem</h3>
              <p className="mt-1 text-xs text-[#717975] leading-relaxed">
                Choose from certified natural gemstones and diamonds.
              </p>
            </div>

            {/* Step 2: Choose Your Setting */}
            <div className="relative flex flex-col items-center text-center px-3 py-4">
              {kind === 'pendant' ? (
                <svg
                  viewBox="0 0 64 52"
                  fill="none"
                  stroke="#2F3033"
                  strokeWidth="1.4"
                  className="w-14 h-12 mb-3"
                  aria-hidden="true"
                >
                  <path d="M12,4 Q24,18 32,22 Q40,18 52,4" />
                  <ellipse cx="32" cy="24" rx="4" ry="6" />
                  <circle cx="32" cy="38" r="9" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 64 52"
                  fill="none"
                  stroke="#2F3033"
                  strokeWidth="1.4"
                  className="w-14 h-12 mb-3"
                  aria-hidden="true"
                >
                  <circle cx="32" cy="31" r="15" />
                  <polyline points="23,8 32,16 41,8" />
                </svg>
              )}
              <span className="relative z-10 w-6 h-6 rounded-full bg-[#F3F2F6] border border-[#DEDCE2] text-[11px] font-mono font-bold text-[#717975] flex items-center justify-center">
                2
              </span>
              <h3 className="mt-3 text-sm font-semibold text-[#00271E]">Choose Your Setting</h3>
              <p className="mt-1 text-xs text-[#717975] leading-relaxed">
                Select your {kindLower} mounting to pair with your selected gem.
              </p>
            </div>

            {/* Step 3: Elevated Active Card */}
            <div className="relative flex flex-col items-center text-center px-4 py-4 bg-white border border-[#E6E4EC] shadow-[0_10px_28px_rgba(0,39,30,0.08)]">
              {kind === 'pendant' ? (
                <svg
                  viewBox="0 0 64 52"
                  fill="none"
                  stroke="#00271E"
                  strokeWidth="1.4"
                  className="w-14 h-12 mb-3"
                  aria-hidden="true"
                >
                  <path d="M12,4 Q24,18 32,21 Q40,18 52,4" />
                  <polygon points="24,25 40,25 44,33 32,47 20,33" fill="#00271E" fillOpacity="0.08" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 64 52"
                  fill="none"
                  stroke="#00271E"
                  strokeWidth="1.4"
                  className="w-14 h-12 mb-3"
                  aria-hidden="true"
                >
                  <circle cx="32" cy="32" r="15" />
                  <polygon points="23,8 41,8 45,14 32,20 19,14" fill="#00271E" fillOpacity="0.08" />
                </svg>
              )}
              <span className="relative z-10 w-6 h-6 rounded-full bg-[#00271E] text-[11px] font-mono font-bold text-white flex items-center justify-center">
                3
              </span>
              <h3 className="mt-3 text-sm font-semibold text-[#00271E]">
                Confirm the details and add to the Cart
              </h3>
              <p className="mt-1 text-xs text-[#717975] leading-relaxed">
                Review metal, prongs &amp; sizing before checkout.
              </p>
            </div>
          </div>

          {/* Get Started Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-3 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>

        {/* Bottom Green Assurance Strip (Exact match to screenshot) */}
        <div className="bg-[#F0FDF4] border-t border-[#DCFCE7] border-l-4 border-l-[#16A34A] px-6 py-3 flex items-center gap-2.5 text-xs text-[#14532D] font-medium">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-4 h-4 shrink-0 text-[#15803D]"
            aria-hidden="true"
          >
            <circle cx="12" cy="14" r="6" />
            <polygon points="9,4 15,4 17,7 12,9 7,7" />
          </svg>
          <span>Gemstone will arrive professionally set in the selected {kindLower}</span>
        </div>
      </div>
    </div>
  );
}

export function JewelrySettingsPage({
  gem,
  settingKind,
  showGuideOnMount = false,
  onGuideDismissed,
  onChangeKind,
  onSelectSetting,
  onChangeGem,
  onNavigate,
}: JewelrySettingsPageProps) {
  const { formatPrice, isWishlisted, toggleWishlistSetting } = useStore();

  const [guideOpen, setGuideOpen] = useState<boolean>(showGuideOnMount);
  const [selectedStyle, setSelectedStyle] = useState<'All' | JewelrySettingStyle>('All');
  const [globalMetal, setGlobalMetal] = useState<SettingMetalKey>('14k-white');
  const [cardMetals, setCardMetals] = useState<Record<string, SettingMetalKey>>({});
  const [showAdditionalFilters, setShowAdditionalFilters] = useState<boolean>(false);
  const [maxSettingPrice, setMaxSettingPrice] = useState<number>(3500);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  useEffect(() => {
    setSelectedStyle('All');
  }, [settingKind]);

  useEffect(() => {
    if (showGuideOnMount) {
      setGuideOpen(true);
    }
  }, [showGuideOnMount]);

  const closeGuide = () => {
    setGuideOpen(false);
    onGuideDismissed?.();
  };

  const catalog = useMemo(() => getSettingsByKind(settingKind), [settingKind]);

  const availableStyles = useMemo(() => {
    const styles = Array.from(new Set(catalog.map((s) => s.style)));
    return ['All' as const, ...styles];
  }, [catalog]);

  const filteredSettings = useMemo(() => {
    const list = catalog.filter((s) => {
      if (selectedStyle !== 'All' && s.style !== selectedStyle) return false;
      const metalDelta = SETTING_METAL_MAP[globalMetal]?.priceDelta ?? 0;
      if (s.basePrice + metalDelta > maxSettingPrice) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.basePrice - b.basePrice);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.basePrice - a.basePrice);
    else sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return sorted;
  }, [catalog, selectedStyle, globalMetal, maxSettingPrice, sortBy]);

  const kindLabel =
    settingKind === 'pendant' ? 'Pendant' : settingKind === 'bracelet' ? 'Bracelet' : 'Ring';

  const quickMetalSwatches: SettingMetalKey[] = ['14k-white', '14k-yellow', '14k-rose', 'platinum'];

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-20">
      {/* Top 3-Step Interactive Progress Header */}
      <BuilderProgressBar
        activeStep={2}
        settingKind={settingKind}
        selectedGem={gem}
        selectedMetal={globalMetal}
        onStepGemClick={onChangeGem}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Breadcrumb + Kind Switcher + How It Works */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#717975]">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#00271E] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <button
              type="button"
              onClick={onChangeGem}
              className="hover:text-[#00271E] cursor-pointer"
            >
              {gem.carat.toFixed(2)} ct {gem.shape} {gem.type}
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-[#00271E] font-medium">{kindLabel} Settings</span>
          </nav>

          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#765A2B] hover:text-[#00271E] cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>How to Create Your Own {kindLabel}</span>
          </button>
        </div>

        {/* Hero Heading + Ring / Pendant / Bracelet Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
              Live Preview · Your Selected {gem.carat.toFixed(2)} ct {gem.shape} {gem.type} (#{gem.sku})
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E] mt-1">
              Choose Your {kindLabel} Setting
            </h1>
            <p className="text-sm text-[#717975] mt-1 max-w-2xl">
              Every {kindLabel.toLowerCase()} below previews your exact selected{' '}
              <span className="text-[#00271E] font-medium">
                {gem.shape} {gem.type}
              </span>{' '}
              mounted in precious metal. Click any setting to customize prongs, metal purity, and sizing.
            </p>
          </div>

          {/* Switch between Ring / Pendant / Bracelet Settings effortlessly */}
          <div className="inline-flex self-start lg:self-auto border border-[#DEDCE2] bg-white p-1">
            {(
              [
                ['ring', 'Rings'],
                ['pendant', 'Pendants'],
                ['bracelet', 'Bracelets'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => onChangeKind(k)}
                className={`px-4 py-2 text-xs font-bold tracking-[0.08em] uppercase transition-colors cursor-pointer ${
                  settingKind === k
                    ? 'bg-[#00271E] text-white'
                    : 'text-[#2F3033] hover:text-[#00271E]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Style Filter Strip + Show Additional Filters Button */}
        <section className="bg-white border border-[#DEDCE2] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {availableStyles.map((style) => {
                const active = selectedStyle === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setSelectedStyle(style)}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#00271E] text-white border-[#00271E]'
                        : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                    }`}
                  >
                    {style === 'All' ? `All ${kindLabel} Styles` : style}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAdditionalFilters((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#00271E] text-white text-xs font-semibold tracking-[0.06em] uppercase hover:bg-[#143D33] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Show Additional Filters</span>
              {showAdditionalFilters ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Expandable Additional Filters (Metal, Setting Price, Sort) */}
          {showAdditionalFilters && (
            <div className="pt-4 border-t border-[#EFEDF1] grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E] mb-2">
                  Preview Metal Across All Settings
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SETTING_METALS.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => {
                        setGlobalMetal(m.key);
                        setCardMetals({});
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-medium border cursor-pointer ${
                        globalMetal === m.key
                          ? 'bg-[#00271E] text-white border-[#00271E]'
                          : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                      }`}
                    >
                      <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 shrink-0" aria-hidden="true">
                        <circle cx="6" cy="6" r="5" fill={m.swatchHex} stroke={m.strokeHex} strokeWidth="1" />
                      </svg>
                      <span>{m.shortLabel}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E]">
                    Max Setting Price
                  </label>
                  <span className="font-mono text-xs tabular-nums text-[#765A2B]">
                    Up to {formatPrice(maxSettingPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={3500}
                  step={100}
                  value={maxSettingPrice}
                  onChange={(e) => setMaxSettingPrice(Number(e.target.value))}
                  className="w-full accent-[#00271E] cursor-pointer"
                />
              </div>

              <div>
                <label
                  htmlFor="setting-sort-select"
                  className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E] mb-2"
                >
                  Sort Settings
                </label>
                <select
                  id="setting-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-full px-3 py-2 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-medium text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                >
                  <option value="featured">Featured Mountings</option>
                  <option value="price-asc">Setting Price: Low to High</option>
                  <option value="price-desc">Setting Price: High to Low</option>
                </select>
              </div>
            </div>
          )}
        </section>

        {/* Results Count Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#717975]">
          <p className="font-medium text-[#00271E]">
            Showing <span className="font-mono tabular-nums">{filteredSettings.length}</span>{' '}
            {kindLabel} Settings fitted for your{' '}
            <span className="text-[#765A2B]">
              {gem.carat.toFixed(2)} ct {gem.shape} {gem.type}
            </span>
          </p>
          <p className="font-mono text-[11px]">
            Active Metal Preview: {SETTING_METAL_MAP[globalMetal].label}
          </p>
        </div>

        {/* Live Gem-Mounted Settings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSettings.map((setting) => {
            const activeMetal = cardMetals[setting.id] ?? globalMetal;
            const metalInfo = SETTING_METAL_MAP[activeMetal];
            const settingPrice = setting.basePrice + metalInfo.priceDelta;
            const combinedTotal = gem.price + settingPrice;

            return (
              <article
                key={setting.id}
                className="group bg-white border border-[#DEDCE2] hover:border-[#00271E] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,39,30,0.08)] transition-all duration-200 flex flex-col"
              >
                {/* Live Mounted Preview with the User's Selected Gemstone */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onSelectSetting(setting, activeMetal)}
                    className="relative block w-full text-left cursor-pointer focus-visible:outline-none"
                  >
                    <MountedJewelryVisual
                      gem={gem}
                      setting={setting}
                      metal={activeMetal}
                      size="card"
                    />
                    <span className="absolute top-3 left-3 bg-white/95 border border-[#DEDCE2] px-2 py-0.5 text-[10px] font-mono text-[#2F3033]">
                      {setting.sku}
                    </span>
                    <span className="absolute bottom-3 left-3 bg-[#00271E]/90 text-white px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.06em]">
                      {setting.style}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void toggleWishlistSetting({
                        id: setting.id,
                        title: setting.title,
                        subtitle: `${kindLabel} Setting · ${metalInfo.label} · ${setting.style}`,
                        price: settingPrice,
                        imageUrl: gem.imageUrl || '',
                      })
                    }
                    aria-label={
                      isWishlisted(setting.id)
                        ? `Remove ${setting.title} from wishlist`
                        : `Save ${setting.title} to wishlist`
                    }
                    className="absolute top-3 right-3 w-8 h-8 bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isWishlisted(setting.id) ? 'fill-[#00271E] text-[#00271E]' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  {/* Live Metal Swatch Switcher */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      {quickMetalSwatches.map((mk) => {
                        const info = SETTING_METAL_MAP[mk];
                        const isPicked = activeMetal === mk;
                        return (
                          <button
                            key={mk}
                            type="button"
                            title={info.label}
                            aria-label={`Preview in ${info.label}`}
                            onClick={() =>
                              setCardMetals((prev) => ({ ...prev, [setting.id]: mk }))
                            }
                            className={`w-6 h-6 rounded-full flex items-center justify-center border transition-transform cursor-pointer ${
                              isPicked
                                ? 'border-[#00271E] ring-1 ring-[#00271E] scale-110'
                                : 'border-[#DEDCE2] hover:scale-105'
                            }`}
                          >
                            <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
                              <circle
                                cx="8"
                                cy="8"
                                r="7"
                                fill={info.swatchHex}
                                stroke={info.strokeHex}
                                strokeWidth="1"
                              />
                            </svg>
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-[11px] font-mono text-[#717975]">
                      {metalInfo.shortLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectSetting(setting, activeMetal)}
                    className="text-left cursor-pointer group/name"
                  >
                    <h3 className="font-serif text-lg font-medium text-[#00271E] group-hover/name:underline underline-offset-4 leading-snug">
                      {setting.title}
                    </h3>
                  </button>

                  <p className="text-xs text-[#717975] mt-1.5 line-clamp-2 leading-relaxed">
                    {setting.description}
                  </p>

                  {setting.sideCaratWeight > 0 && (
                    <p className="text-[11px] font-mono text-[#765A2B] mt-2">
                      Accent Diamonds: {setting.sideCaratWeight.toFixed(2)} ct ({setting.diamondQuality})
                    </p>
                  )}

                  {/* Pricing Baseline */}
                  <div className="mt-auto pt-4 border-t border-[#EFEDF1] space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-mono uppercase text-[#717975]">
                          Setting Price
                        </p>
                        <p className="font-mono text-base font-semibold tabular-nums text-[#00271E]">
                          {formatPrice(settingPrice)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-mono uppercase text-[#765A2B]">
                          Complete with Your Gem
                        </p>
                        <p className="font-mono text-sm font-semibold tabular-nums text-[#2F3033]">
                          {formatPrice(combinedTotal)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectSetting(setting, activeMetal)}
                      className="w-full py-2.5 px-4 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors cursor-pointer"
                    >
                      View {kindLabel} Setting
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Onboarding Guide Modal (matches user screenshot) */}
      {guideOpen && <HowToCreateModal kind={settingKind} onClose={closeGuide} />}
    </div>
  );
}
