import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GemstoneItem } from '../data/catalog';
import {
  BRACELET_LENGTHS,
  CHAIN_LENGTHS,
  CHAIN_WIDTHS,
  getSettingsByKind,
  PRONG_STYLES,
  SETTING_METAL_MAP,
  SETTING_METALS,
  type BraceletLengthOption,
  type ChainLengthOption,
  type ChainWidthOption,
  type JewelrySettingItem,
  type ProngStyleKey,
  type SettingMetalKey,
} from '../data/settingsCatalog';
import { BuilderProgressBar, ConciergeActionStrip } from './BuilderProgressBar';
import { GemCardMedia } from './GemVisual';
import { GemstoneVideoPlayer } from './GemstoneVideoPlayer';
import { MountedJewelryVisual } from './MountedJewelryVisual';
import type { ActivePage } from './Navbar';

export interface ConfiguredSettingSelection {
  setting: JewelrySettingItem;
  metal: SettingMetalKey;
  prong: ProngStyleKey;
  chainLength: ChainLengthOption;
  chainWidth: ChainWidthOption;
  ringSize: string;
  engraving: string;
  braceletLength: BraceletLengthOption;
  settingTotalPrice: number;
}

interface SettingDetailPageProps {
  gem: GemstoneItem;
  setting: JewelrySettingItem;
  initialMetal: SettingMetalKey;
  initialProng?: ProngStyleKey;
  initialChainLength?: ChainLengthOption;
  initialChainWidth?: ChainWidthOption;
  initialRingSize?: string;
  initialEngraving?: string;
  initialBraceletLength?: BraceletLengthOption;
  onConfirmSetting: (config: ConfiguredSettingSelection) => void;
  onSwitchSetting: (nextSetting: JewelrySettingItem, metal: SettingMetalKey) => void;
  onBackToSettingsList: () => void;
  onChangeGem: () => void;
  onNavigate: (page: ActivePage) => void;
}

const RING_SIZES = ['3.5', '4', '4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11'];

export function SettingDetailPage({
  gem,
  setting,
  initialMetal,
  initialProng,
  initialChainLength = '16 inches',
  initialChainWidth = '1.0 mm',
  initialRingSize = '6',
  initialEngraving = '',
  initialBraceletLength = '7.0 inches',
  onConfirmSetting,
  onSwitchSetting,
  onBackToSettingsList,
  onChangeGem,
  onNavigate,
}: SettingDetailPageProps) {
  const { formatPrice, isWishlisted, toggleWishlistSetting } = useStore();
  const settingSaved = isWishlisted(setting.id);

  const [metal, setMetal] = useState<SettingMetalKey>(initialMetal);
  const [prong, setProng] = useState<ProngStyleKey>(initialProng ?? setting.defaultProng);
  const [chainLength, setChainLength] = useState<ChainLengthOption>(initialChainLength);
  const [chainWidth, setChainWidth] = useState<ChainWidthOption>(initialChainWidth);
  const [ringSize, setRingSize] = useState<string>(initialRingSize);
  const [engraving, setEngraving] = useState<string>(initialEngraving);
  const [braceletLength, setBraceletLength] = useState<BraceletLengthOption>(initialBraceletLength);
  const [previewTab, setPreviewTab] = useState<'front' | 'profile' | 'video' | 'stone'>('front');

  const metalInfo = SETTING_METAL_MAP[metal] ?? SETTING_METAL_MAP['14k-white'];

  const extraOptionDelta = useMemo(() => {
    if (setting.kind === 'pendant') {
      const lenDelta = CHAIN_LENGTHS.find((c) => c.value === chainLength)?.priceDelta ?? 0;
      const widDelta = CHAIN_WIDTHS.find((w) => w.value === chainWidth)?.priceDelta ?? 0;
      return lenDelta + widDelta;
    }
    if (setting.kind === 'bracelet') {
      return BRACELET_LENGTHS.find((b) => b.value === braceletLength)?.priceDelta ?? 0;
    }
    return 0;
  }, [setting.kind, chainLength, chainWidth, braceletLength]);

  const settingTotalPrice = setting.basePrice + metalInfo.priceDelta + extraOptionDelta;
  const combinedTotal = gem.price + settingTotalPrice;

  const kindLabel =
    setting.kind === 'pendant' ? 'Pendant' : setting.kind === 'bracelet' ? 'Bracelet' : 'Ring';

  const relatedSettings = useMemo(
    () => getSettingsByKind(setting.kind).filter((s) => s.id !== setting.id).slice(0, 4),
    [setting],
  );

  const handleSelectThisSetting = () => {
    onConfirmSetting({
      setting,
      metal,
      prong,
      chainLength,
      chainWidth,
      ringSize,
      engraving: engraving.trim(),
      braceletLength,
      settingTotalPrice,
    });
  };

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-20">
      {/* Top 3-Step Interactive Progress Header */}
      <BuilderProgressBar
        activeStep={2}
        settingKind={setting.kind}
        selectedGem={gem}
        selectedSetting={setting}
        selectedMetal={metal}
        settingTotalPrice={settingTotalPrice}
        onStepGemClick={onChangeGem}
        onStepSettingClick={onBackToSettingsList}
        onStepReviewClick={handleSelectThisSetting}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        {/* Breadcrumb + Back */}
        <div className="flex flex-wrap items-center justify-between gap-3">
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
              onClick={onBackToSettingsList}
              className="hover:text-[#00271E] cursor-pointer"
            >
              {kindLabel} Settings
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-[#00271E] font-medium">
              {setting.title} ({setting.sku})
            </span>
          </nav>

          <button
            type="button"
            onClick={onBackToSettingsList}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00271E] hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All {kindLabel} Settings</span>
          </button>
        </div>

        {/* Main 2-Column GemsNY Setting Detail View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: High-Clarity Live Mounted Preview */}
          <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-28">
            <div className="bg-white border border-[#DEDCE2] overflow-hidden">
              <div className="relative">
                {previewTab === 'stone' ? (
                  <GemCardMedia gem={gem} className="aspect-[4/3]" />
                ) : previewTab === 'video' ? (
                  <GemstoneVideoPlayer gem={gem} autoPlay className="aspect-[4/3]" />
                ) : (
                  <MountedJewelryVisual
                    gem={gem}
                    setting={setting}
                    metal={metal}
                    prong={prong}
                    size="hero"
                    viewAngle={previewTab === 'profile' ? 'profile' : 'front'}
                  />
                )}

                {previewTab !== 'video' && (
                  <>
                    <span className="absolute top-4 left-4 bg-[#00271E] text-white px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.1em]">
                      Setting #{setting.sku}
                    </span>
                    <span className="absolute top-4 right-4 bg-white/95 border border-[#DEDCE2] px-2.5 py-1 text-[10px] font-mono text-[#2F3033]">
                      {metalInfo.label}
                    </span>
                  </>
                )}
              </div>

              {/* View Angle & 360° Stone Video Tabs */}
              <div className="grid grid-cols-4 border-t border-[#DEDCE2] bg-[#FAF9FD]">
                {[
                  { key: 'front', label: `Mounted ${kindLabel}` },
                  {
                    key: 'profile',
                    label: setting.kind === 'ring' ? 'Tilted Angle' : 'Alt Angle',
                  },
                  { key: 'video', label: '360° Video' },
                  { key: 'stone', label: `${gem.type}` },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setPreviewTab(t.key as typeof previewTab)}
                    className={`py-3 px-1.5 text-[11px] font-semibold border-r last:border-r-0 border-[#DEDCE2] transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
                      previewTab === t.key
                        ? 'bg-white text-[#00271E] border-t-2 border-t-[#00271E]'
                        : 'text-[#717975] hover:text-[#00271E]'
                    }`}
                  >
                    {t.key === 'video' && <Play className="w-3 h-3 shrink-0 fill-current" />}
                    <span className="truncate">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Gemstone Mini Confirmation Strip */}
            <div className="bg-[#F0FDF4] border border-[#DCFCE7] border-l-4 border-l-[#16A34A] p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-[#14532D] truncate">
                    Mounted with your {gem.carat.toFixed(2)} ct {gem.shape} {gem.type} (#{gem.sku})
                  </p>
                  <p className="text-[#166534] mt-0.5">
                    Hand-set to exact {gem.dimensionsMm} millimeter dimensions before shipment.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onChangeGem}
                className="text-xs font-semibold text-[#00271E] underline underline-offset-4 shrink-0 cursor-pointer"
              >
                Change
              </button>
            </div>

            {/* Trust Row */}
            <div className="grid grid-cols-3 gap-2.5 text-center">
              {[
                { icon: Truck, label: 'Free Insured Delivery' },
                { icon: RefreshCw, label: '30-Day Free Returns' },
                { icon: ShieldCheck, label: 'Lifetime Warranty' },
              ].map((b) => (
                <div
                  key={b.label}
                  className="bg-white border border-[#DEDCE2] py-2.5 px-2 flex flex-col items-center gap-1"
                >
                  <b.icon className="w-4 h-4 text-[#765A2B]" />
                  <span className="text-[11px] font-medium text-[#2F3033]">{b.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Customization Options, Select This Setting, Phone · Email · Message */}
          <div className="lg:col-span-6 bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-6">
            {/* Title & Price */}
            <div className="border-b border-[#EFEDF1] pb-5 space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                {setting.style} {kindLabel} Setting · {metalInfo.label} · {gem.shape}
              </p>
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#00271E] leading-snug">
                {setting.title} — {metalInfo.label} ({gem.shape})
              </h1>
              <p className="text-xs text-[#717975] leading-relaxed">{setting.description}</p>

              <div className="pt-2 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#717975]">
                    Setting Price Only
                  </p>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#00271E]">
                    {formatPrice(settingTotalPrice)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#765A2B]">
                    Total with Your {gem.carat.toFixed(2)} ct {gem.type}
                  </p>
                  <p className="font-mono text-xl font-semibold tabular-nums text-[#2F3033]">
                    {formatPrice(combinedTotal)}
                  </p>
                </div>
              </div>
            </div>

            {/* 1. Metal Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E]">
                  1. Select Precious Metal
                </label>
                <span className="text-xs font-medium text-[#765A2B]">{metalInfo.label}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SETTING_METALS.map((m) => {
                  const active = metal === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setMetal(m.key)}
                      className={`flex items-center gap-2 px-3 py-2.5 border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#00271E] text-white border-[#00271E]'
                          : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                      }`}
                    >
                      <svg viewBox="0 0 14 14" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                        <circle
                          cx="7"
                          cy="7"
                          r="6"
                          fill={m.swatchHex}
                          stroke={m.strokeHex}
                          strokeWidth="1"
                        />
                      </svg>
                      <span className="text-[11px] font-medium leading-tight">{m.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Prong Style Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E]">
                  2. Prong Style
                </label>
                <span className="text-xs font-mono text-[#765A2B]">
                  {PRONG_STYLES.find((p) => p.key === prong)?.label}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRONG_STYLES.map((p) => {
                  const active = prong === p.key;
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => setProng(p.key)}
                      className={`px-3 py-2.5 border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#00271E] text-white border-[#00271E]'
                          : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{p.label}</span>
                      <span
                        className={`block text-[10px] mt-0.5 line-clamp-1 ${
                          active ? 'text-white/75' : 'text-[#717975]'
                        }`}
                      >
                        {p.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Kind-Specific Options: Pendant Chain / Ring Size & Engraving / Bracelet Length */}
            {setting.kind === 'pendant' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label
                    htmlFor="pendant-chain-length"
                    className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E] mb-2"
                  >
                    3. Chain Length
                  </label>
                  <select
                    id="pendant-chain-length"
                    value={chainLength}
                    onChange={(e) => setChainLength(e.target.value as ChainLengthOption)}
                    className="w-full px-3 py-2.5 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-medium text-[#00271E] focus:outline-none focus:border-[#00271E]"
                  >
                    {CHAIN_LENGTHS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value} {opt.priceDelta > 0 ? `(+${formatPrice(opt.priceDelta)})` : '(Included)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="pendant-chain-width"
                    className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E] mb-2"
                  >
                    4. Chain Width
                  </label>
                  <select
                    id="pendant-chain-width"
                    value={chainWidth}
                    onChange={(e) => setChainWidth(e.target.value as ChainWidthOption)}
                    className="w-full px-3 py-2.5 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-medium text-[#00271E] focus:outline-none focus:border-[#00271E]"
                  >
                    {CHAIN_WIDTHS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label} {opt.priceDelta > 0 ? `(+${formatPrice(opt.priceDelta)})` : '(Included)'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {setting.kind === 'ring' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label
                    htmlFor="ring-size-select"
                    className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E] mb-2"
                  >
                    3. Ring Size (US)
                  </label>
                  <select
                    id="ring-size-select"
                    value={ringSize}
                    onChange={(e) => setRingSize(e.target.value)}
                    className="w-full px-3 py-2.5 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-medium text-[#00271E] focus:outline-none focus:border-[#00271E]"
                  >
                    {RING_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        Size {sz} (Free 1st Resizing)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ring-engraving-input"
                    className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E] mb-2"
                  >
                    4. Complimentary Engraving
                  </label>
                  <input
                    id="ring-engraving-input"
                    type="text"
                    maxLength={24}
                    value={engraving}
                    onChange={(e) => setEngraving(e.target.value)}
                    placeholder="Optional (e.g. Forever 2026)"
                    className="w-full px-3 py-2.5 border border-[#DEDCE2] bg-[#FAF9FD] text-xs text-[#00271E] placeholder:text-[#717975] focus:outline-none focus:border-[#00271E]"
                  />
                </div>
              </div>
            )}

            {setting.kind === 'bracelet' && (
              <div>
                <label
                  htmlFor="bracelet-length-select"
                  className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#00271E] mb-2"
                >
                  3. Bracelet Length
                </label>
                <select
                  id="bracelet-length-select"
                  value={braceletLength}
                  onChange={(e) => setBraceletLength(e.target.value as BraceletLengthOption)}
                  className="w-full px-3 py-2.5 border border-[#DEDCE2] bg-[#FAF9FD] text-xs font-medium text-[#00271E] focus:outline-none focus:border-[#00271E]"
                >
                  {BRACELET_LENGTHS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.value} {opt.priceDelta > 0 ? `(+${formatPrice(opt.priceDelta)})` : '(Standard)'}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Primary CTA: Select This Setting */}
            <div className="pt-2 space-y-3">
              <button
                type="button"
                onClick={handleSelectThisSetting}
                className="w-full py-4 px-6 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-[#FFD799]" />
                <span>Select This Setting · Proceed to Review ({formatPrice(combinedTotal)})</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  void toggleWishlistSetting({
                    id: setting.id,
                    title: setting.title,
                    subtitle: `${kindLabel} Setting · ${metalInfo.label} · ${setting.style}`,
                    price: settingTotalPrice,
                    imageUrl: gem.imageUrl || '',
                  })
                }
                className="w-full py-3 px-5 border border-[#DEDCE2] bg-white text-[#00271E] text-xs font-semibold uppercase tracking-[0.08em] hover:border-[#00271E] transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Heart
                  className={`w-4 h-4 ${settingSaved ? 'fill-[#00271E] text-[#00271E]' : ''}`}
                />
                <span>{settingSaved ? 'Saved in Wishlist' : `Save ${kindLabel} Setting to Wishlist`}</span>
              </button>

              {/* Phone · Email · Message Contact Actions */}
              <ConciergeActionStrip
                referenceLabel={`${setting.title} (${setting.sku}, ${metalInfo.label}) with ${gem.title} (#${gem.sku})`}
              />
            </div>
          </div>
        </div>

        {/* Setting Specifications Table */}
        <section className="bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-4">
          <div className="border-b border-[#DEDCE2] pb-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
              Handcrafted Mounting Specifications
            </p>
            <h2 className="font-serif text-2xl font-medium text-[#00271E] mt-0.5">
              Setting Details — {setting.sku}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 text-xs">
            {[
              ['Setting SKU', setting.sku],
              ['Mounting Style', `${setting.style} ${kindLabel}`],
              ['Selected Metal', metalInfo.label],
              ['Prong Architecture', PRONG_STYLES.find((p) => p.key === prong)?.label ?? prong],
              [
                'Center Stone Fit',
                `Custom-milled for ${gem.carat.toFixed(2)} ct ${gem.shape} (${gem.dimensionsMm})`,
              ],
              [
                'Side Accent Diamonds',
                setting.sideCaratWeight > 0
                  ? `${setting.sideCaratWeight.toFixed(2)} ct Natural Diamonds (${setting.diamondQuality})`
                  : 'Pure Solitaire (No Side Stones)',
              ],
              [
                setting.kind === 'pendant'
                  ? 'Selected Chain'
                  : setting.kind === 'bracelet'
                    ? 'Bracelet Length'
                    : 'Band Width & Size',
                setting.kind === 'pendant'
                  ? `${chainLength} · ${chainWidth}`
                  : setting.kind === 'bracelet'
                    ? braceletLength
                    : `${(setting.bandWidthMm ?? 2.0).toFixed(1)} mm · US Size ${ringSize}`,
              ],
              ['Estimated Craft Time', setting.craftDays],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex items-center justify-between gap-4 py-3 border-b border-[#EFEDF1]"
              >
                <span className="text-[#717975] uppercase tracking-[0.06em] text-[11px]">{k}</span>
                <span className="font-medium text-[#00271E] text-right">{v}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Other Settings Previewed With This Exact Stone */}
        <section className="space-y-4">
          <h2 className="font-serif text-2xl font-medium text-[#00271E]">
            More {kindLabel} Settings for Your {gem.shape} {gem.type}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedSettings.map((rel) => {
              const relPrice = rel.basePrice + metalInfo.priceDelta;
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSwitchSetting(rel, metal)}
                  className="group bg-white border border-[#DEDCE2] hover:border-[#00271E] transition-all text-left cursor-pointer flex flex-col"
                >
                  <MountedJewelryVisual gem={gem} setting={rel} metal={metal} size="card" />
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-[10px] font-mono uppercase text-[#765A2B]">
                      {rel.sku} · {rel.style}
                    </p>
                    <p className="font-serif text-base font-medium text-[#00271E] group-hover:underline mt-1">
                      {rel.title}
                    </p>
                    <p className="mt-auto pt-2 font-mono text-sm font-semibold tabular-nums text-[#00271E]">
                      {formatPrice(relPrice)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
