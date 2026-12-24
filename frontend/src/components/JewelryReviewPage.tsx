import React from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronRight,
  FileCheck2,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GemstoneItem, MetalKey } from '../data/catalog';
import {
  PRONG_STYLES,
  SETTING_METAL_MAP,
} from '../data/settingsCatalog';
import { BuilderProgressBar, ConciergeActionStrip } from './BuilderProgressBar';
import { GemCardMedia } from './GemVisual';
import { MountedJewelryVisual } from './MountedJewelryVisual';
import type { ActivePage } from './Navbar';
import type { ConfiguredSettingSelection } from './SettingDetailPage';

interface JewelryReviewPageProps {
  gem: GemstoneItem;
  config: ConfiguredSettingSelection;
  onAddCompleteToCart: () => void;
  onChangeGem: () => void;
  onChangeSetting: () => void;
  onEditSettingOptions: () => void;
  onNavigate: (page: ActivePage) => void;
}

export function JewelryReviewPage({
  gem,
  config,
  onAddCompleteToCart,
  onChangeGem,
  onChangeSetting,
  onEditSettingOptions,
  onNavigate,
}: JewelryReviewPageProps) {
  const { formatPrice, saveRingDesign, ringSettings } = useStore();

  const { setting, metal, prong, chainLength, chainWidth, ringSize, engraving, braceletLength, settingTotalPrice } =
    config;
  const metalInfo = SETTING_METAL_MAP[metal] ?? SETTING_METAL_MAP['14k-white'];
  const prongInfo = PRONG_STYLES.find((p) => p.key === prong);
  const grandTotal = gem.price + settingTotalPrice;

  const kindLabel =
    setting.kind === 'pendant' ? 'Pendant' : setting.kind === 'bracelet' ? 'Bracelet' : 'Ring';

  const handleSaveBlueprint = async () => {
    const mappedMetal: MetalKey =
      metal === 'platinum'
        ? 'platinum'
        : metal.includes('rose')
          ? '18k-rose'
          : metal.includes('white')
            ? '18k-white'
            : '18k-yellow';
    await saveRingDesign({
      name: `${gem.carat.toFixed(2)} ct ${gem.shape} ${gem.type} · ${setting.title}`,
      gemstone: gem,
      setting: ringSettings[0],
      metal: mappedMetal,
      ringSize: setting.kind === 'ring' ? ringSize : setting.kind === 'pendant' ? chainLength : braceletLength,
      engraving: engraving || `${setting.sku} · ${prong}`,
    });
  };

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-20">
      {/* Top 3-Step Interactive Progress Header (Step 3 Active) */}
      <BuilderProgressBar
        activeStep={3}
        settingKind={setting.kind}
        selectedGem={gem}
        selectedSetting={setting}
        selectedMetal={metal}
        settingTotalPrice={settingTotalPrice}
        onStepGemClick={onChangeGem}
        onStepSettingClick={onChangeSetting}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Breadcrumb */}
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
              onClick={onChangeSetting}
              className="hover:text-[#00271E] cursor-pointer"
            >
              {kindLabel} Settings
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-[#00271E] font-medium">Review Your Custom {kindLabel}</span>
          </nav>

          <button
            type="button"
            onClick={onEditSettingOptions}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00271E] hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Modify Setting Options</span>
          </button>
        </div>

        {/* Heading */}
        <div className="space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
            Step 3 of 3 · Final Review &amp; Confirmation
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E]">
            Review Your Complete {kindLabel}
          </h1>
          <p className="text-sm text-[#717975]">
            Confirm your selected gemstone, metal purity, prong architecture, and sizing before adding to your shopping cart.
          </p>
        </div>

        {/* 2-Column Review Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Final Assembled Studio Visual */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white border border-[#DEDCE2] overflow-hidden">
              <MountedJewelryVisual
                gem={gem}
                setting={setting}
                metal={metal}
                prong={prong}
                size="hero"
              />
              <div className="bg-[#F0FDF4] border-t border-[#DCFCE7] border-l-4 border-l-[#16A34A] px-5 py-3.5 flex items-center gap-2.5 text-xs text-[#14532D] font-medium">
                <Check className="w-4 h-4 shrink-0 text-[#16A34A]" />
                <span>
                  Your {gem.carat.toFixed(2)} ct {gem.shape} {gem.type} will arrive professionally hand-set inside this {metalInfo.label} {kindLabel.toLowerCase()}.
                </span>
              </div>
            </div>

            {/* Complimentary Atelier Inclusions */}
            <div className="bg-white border border-[#DEDCE2] p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="flex items-start gap-2.5">
                <FileCheck2 className="w-4 h-4 text-[#765A2B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#00271E]">Original Lab Report</p>
                  <p className="text-[#717975] mt-0.5">{gem.certification} #{gem.certificateNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#765A2B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#00271E]">Insured Express</p>
                  <p className="text-[#717975] mt-0.5">Est. {setting.craftDays}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#765A2B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#00271E]">Lifetime Guarantee</p>
                  <p className="text-[#717975] mt-0.5">Free 30-day returns</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Itemized Breakdown & Add to Cart */}
          <div className="lg:col-span-6 bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-6">
            {/* Component 1: Selected Gemstone */}
            <div className="border border-[#EFEDF1] bg-[#FAF9FD] p-4 flex items-start gap-4">
              <div className="w-20 h-20 shrink-0 border border-[#DEDCE2] bg-white overflow-hidden">
                <GemCardMedia gem={gem} className="w-full h-full" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#765A2B]">
                      1. Selected Gemstone · Item #{gem.sku}
                    </p>
                    <h2 className="font-serif text-base font-medium text-[#00271E] mt-0.5">
                      {gem.title}
                    </h2>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#00271E] shrink-0">
                    {formatPrice(gem.price)}
                  </span>
                </div>
                <p className="text-xs text-[#717975] mt-1">
                  {gem.carat.toFixed(2)} ct · {gem.shape} · {gem.origin} · {gem.certification} Certified
                </p>
                <button
                  type="button"
                  onClick={onChangeGem}
                  className="mt-2 text-[11px] font-semibold text-[#00271E] underline underline-offset-4 cursor-pointer"
                >
                  Change Gemstone
                </button>
              </div>
            </div>

            {/* Component 2: Selected Setting & Custom Specs */}
            <div className="border border-[#EFEDF1] bg-[#FAF9FD] p-4 flex items-start gap-4">
              <div className="w-20 h-20 shrink-0 border border-[#DEDCE2] bg-white overflow-hidden">
                <MountedJewelryVisual
                  gem={gem}
                  setting={setting}
                  metal={metal}
                  prong={prong}
                  size="thumb"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#765A2B]">
                      2. Selected {kindLabel} Setting · SKU {setting.sku}
                    </p>
                    <h2 className="font-serif text-base font-medium text-[#00271E] mt-0.5">
                      {setting.title}
                    </h2>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#00271E] shrink-0">
                    {formatPrice(settingTotalPrice)}
                  </span>
                </div>

                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                  <div>
                    <dt className="text-[#717975] inline">Metal: </dt>
                    <dd className="text-[#00271E] font-medium inline">{metalInfo.label}</dd>
                  </div>
                  <div>
                    <dt className="text-[#717975] inline">Prong: </dt>
                    <dd className="text-[#00271E] font-medium inline">{prongInfo?.label ?? prong}</dd>
                  </div>
                  {setting.kind === 'pendant' && (
                    <>
                      <div>
                        <dt className="text-[#717975] inline">Chain Length: </dt>
                        <dd className="text-[#00271E] font-medium inline">{chainLength}</dd>
                      </div>
                      <div>
                        <dt className="text-[#717975] inline">Chain Width: </dt>
                        <dd className="text-[#00271E] font-medium inline">{chainWidth}</dd>
                      </div>
                    </>
                  )}
                  {setting.kind === 'ring' && (
                    <>
                      <div>
                        <dt className="text-[#717975] inline">Ring Size: </dt>
                        <dd className="text-[#00271E] font-medium inline">US {ringSize}</dd>
                      </div>
                      <div>
                        <dt className="text-[#717975] inline">Engraving: </dt>
                        <dd className="text-[#00271E] font-medium inline">
                          {engraving || 'None'}
                        </dd>
                      </div>
                    </>
                  )}
                  {setting.kind === 'bracelet' && (
                    <div>
                      <dt className="text-[#717975] inline">Length: </dt>
                      <dd className="text-[#00271E] font-medium inline">{braceletLength}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-2.5 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={onEditSettingOptions}
                    className="text-[11px] font-semibold text-[#00271E] underline underline-offset-4 cursor-pointer"
                  >
                    Edit Options
                  </button>
                  <button
                    type="button"
                    onClick={onChangeSetting}
                    className="text-[11px] font-medium text-[#717975] hover:text-[#00271E] underline underline-offset-4 cursor-pointer"
                  >
                    Choose Different Setting
                  </button>
                </div>
              </div>
            </div>

            {/* Grand Total Breakdown */}
            <div className="border-t border-[#DEDCE2] pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#717975]">
                <span>Master Jeweler Stone Mounting</span>
                <span className="font-medium text-[#15803D]">Complimentary</span>
              </div>
              <div className="flex justify-between text-[#717975]">
                <span>Insured Worldwide Priority Shipping</span>
                <span className="font-medium text-[#15803D]">Complimentary</span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#EFEDF1]">
                <span className="text-sm font-semibold uppercase tracking-[0.06em] text-[#00271E]">
                  Complete {kindLabel} Total
                </span>
                <span className="font-mono text-2xl font-bold tabular-nums text-[#00271E]">
                  {formatPrice(grandTotal)}
                </span>
              </div>
            </div>

            {/* Primary CTA: Add to Cart -> Goes Straight to Dedicated Shopping Cart Page */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={onAddCompleteToCart}
                className="w-full py-4 px-6 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-[#FFD799]" />
                <span>Add to Cart · {formatPrice(grandTotal)}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleSaveBlueprint()}
                className="w-full py-3 px-4 border border-[#DEDCE2] bg-white text-[#00271E] text-xs font-semibold uppercase tracking-[0.08em] hover:border-[#00271E] transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Bookmark className="w-3.5 h-3.5 text-[#765A2B]" />
                <span>Save Design to Account</span>
              </button>

              <ConciergeActionStrip
                referenceLabel={`Custom ${kindLabel}: ${gem.title} (#${gem.sku}) + ${setting.title} (${setting.sku}, ${metalInfo.label})`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
