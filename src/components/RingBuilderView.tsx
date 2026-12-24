import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, ShoppingBag } from 'lucide-react';
import {
  METAL_META,
  type GemstoneItem,
  type MetalKey,
  type RingSetting,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { GemCardMedia, RingBuilderPreview } from './GemVisual';

interface RingBuilderViewProps {
  selectedGemId: string;
  selectedSettingId: string;
  initialMetal?: MetalKey;
  initialSize?: string;
  initialEngraving?: string;
  onSelectGemId: (id: string) => void;
  onSelectSettingId: (id: string) => void;
}

const RING_SIZES = ['4', '4.5', '5', '5.5', '6', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'];

export function RingBuilderView({
  selectedGemId,
  selectedSettingId,
  initialMetal = '18k-yellow',
  initialSize = '6',
  initialEngraving = '',
  onSelectGemId,
  onSelectSettingId,
}: RingBuilderViewProps) {
  const { gemstones, ringSettings, saveRingDesign, addToCart } = useStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [gemTypeFilter, setGemTypeFilter] = useState<string>('All');
  const [metal, setMetal] = useState<MetalKey>(initialMetal);
  const [ringSize, setRingSize] = useState<string>(initialSize);
  const [engraving, setEngraving] = useState<string>(initialEngraving);
  const [designName, setDesignName] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [quote, setQuote] = useState<{
    gemstonePrice: number;
    settingPrice: number;
    totalPrice: number;
    estimatedCraftDays: number;
  } | null>(null);

  useEffect(() => {
    setMetal(initialMetal);
  }, [initialMetal]);

  useEffect(() => {
    setRingSize(initialSize);
  }, [initialSize]);

  useEffect(() => {
    setEngraving(initialEngraving);
  }, [initialEngraving]);

  const activeGem: GemstoneItem = useMemo(
    () => gemstones.find((g) => g.id === selectedGemId) ?? gemstones[0],
    [gemstones, selectedGemId]
  );

  const activeSetting: RingSetting = useMemo(
    () => ringSettings.find((s) => s.id === selectedSettingId) ?? ringSettings[0],
    [ringSettings, selectedSettingId]
  );

  const filteredGems = useMemo(() => {
    if (gemTypeFilter === 'All') return gemstones;
    return gemstones.filter((g) => g.shape === gemTypeFilter);
  }, [gemstones, gemTypeFilter]);

  useEffect(() => {
    const controller = new AbortController();
    async function computeQuote() {
      try {
        const res = await fetch('/api/ring-quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            gemstoneId: activeGem.id,
            settingId: activeSetting.id,
            metal,
            engraving,
          }),
        });
        if (!res.ok) throw new Error('Quote failed');
        const data = (await res.json()) as {
          gemstonePrice: number;
          settingPrice: number;
          totalPrice: number;
          estimatedCraftDays: number;
        };
        setQuote(data);
      } catch {
        const settingPrice = activeSetting.basePrice + METAL_META[metal].priceDelta;
        setQuote({
          gemstonePrice: activeGem.price,
          settingPrice,
          totalPrice: activeGem.price + settingPrice,
          estimatedCraftDays: 10,
        });
      }
    }
    void computeQuote();
    return () => controller.abort();
  }, [activeGem.id, activeGem.price, activeSetting.id, activeSetting.basePrice, metal, engraving]);

  const settingPrice = quote?.settingPrice ?? activeSetting.basePrice + METAL_META[metal].priceDelta;
  const totalPrice = quote?.totalPrice ?? activeGem.price + settingPrice;

  const handleSaveDesign = async () => {
    setSaving(true);
    try {
      await saveRingDesign({
        name: designName || `${activeGem.type} ${activeSetting.style}`,
        gemstone: activeGem,
        setting: activeSetting,
        metal,
        ringSize,
        engraving,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddCustomRing = () => {
    addToCart({
      cartKey: `custom_${activeGem.id}_${activeSetting.id}_${metal}_${ringSize}_${engraving.trim()}`,
      itemType: 'custom-ring',
      title: `Custom ${activeGem.carat.toFixed(2)} ct ${activeGem.type} Ring`,
      subtitle: `${activeSetting.title} · ${METAL_META[metal].label} · Size ${ringSize}${
        engraving.trim() ? ` · Engraved “${engraving.trim()}”` : ''
      }`,
      price: totalPrice,
      quantity: 1,
      imageUrl: activeGem.imageUrl,
      swatchColor: activeGem.swatchColor,
      meta: {
        gemstoneId: activeGem.id,
        settingId: activeSetting.id,
        metal,
        ringSize,
        engraving: engraving.trim(),
      },
    });
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="pb-8 border-b border-[#DEDCE2]">
        <p className="text-xs font-mono tracking-[0.14em] uppercase text-[#765A2B] mb-2">
          Make Your Own Ring Studio
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E]">
          Bespoke Zambian Emerald Ring Builder
        </h1>
      </div>

      {/* 3-Step Interactive Progress Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-b border-[#DEDCE2] bg-white mt-6">
        {[
          {
            num: 1 as const,
            label: '01. Choose Gemstone',
            sub: `${activeGem.carat.toFixed(2)} ct ${activeGem.type} · $${activeGem.price.toLocaleString()}`,
          },
          {
            num: 2 as const,
            label: '02. Select Setting & Metal',
            sub: `${activeSetting.title} · ${METAL_META[metal].shortLabel}`,
          },
          {
            num: 3 as const,
            label: '03. Size, Engrave & Save',
            sub: `Size ${ringSize} · Total $${totalPrice.toLocaleString()}`,
          },
        ].map((tab) => (
          <button
            key={tab.num}
            type="button"
            onClick={() => setStep(tab.num)}
            className={`p-5 text-left border-b-2 transition-colors cursor-pointer ${
              step === tab.num
                ? 'border-[#00271E] bg-[#FAF9FD]'
                : 'border-transparent hover:bg-[#FAF9FD]/60'
            }`}
          >
            <p className="text-xs font-semibold text-[#00271E] tracking-[0.04em]">{tab.label}</p>
            <p className="text-xs text-[#717975] mt-1 truncate font-mono tabular-nums">
              {tab.sub}
            </p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 items-start">
        {/* Left Interactive Step Workspace */}
        <div className="lg:col-span-7 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#00271E]">Select Your Center Stone</h2>
                <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
                  {['All', 'Emerald Cut', 'Oval', 'Cushion', 'Round', 'Pear', 'Asscher'].map(
                    (shape) => (
                      <button
                        key={shape}
                        type="button"
                        onClick={() => setGemTypeFilter(shape)}
                        className={`px-3.5 py-1.5 rounded-full border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          gemTypeFilter === shape
                            ? 'bg-[#00271E] text-white border-[#00271E]'
                            : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                        }`}
                      >
                        {shape}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredGems.map((gem) => {
                  const selected = gem.id === activeGem.id;
                  return (
                    <button
                      key={gem.id}
                      type="button"
                      onClick={() => onSelectGemId(gem.id)}
                      className={`text-left bg-white border transition-colors cursor-pointer flex flex-col ${
                        selected
                          ? 'border-[#00271E] ring-1 ring-[#00271E]'
                          : 'border-[#DEDCE2] hover:border-[#00271E]/40'
                      }`}
                    >
                      <GemCardMedia gem={gem} className="aspect-[16/10]" />
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[11px] text-[#717975]">
                              {gem.origin.split('(')[0].trim()} · {gem.certification}
                            </span>
                            {selected && <Check className="w-4 h-4 text-[#00271E]" />}
                          </div>
                          <p className="text-sm font-medium text-[#00271E]">{gem.title}</p>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-[#EFEDF1] flex items-center justify-between text-xs">
                          <span className="text-[#717975]">
                            {gem.shape} · {gem.treatment}
                          </span>
                          <span className="font-mono font-medium text-[#00271E] tabular-nums">
                            ${gem.price.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-[#00271E] text-white text-xs font-medium uppercase tracking-[0.06em] hover:bg-[#143D33] transition-colors cursor-pointer min-h-[44px]"
                >
                  Continue to Setting &amp; Metal
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif text-2xl text-[#00271E] mb-3">Precious Metal Alloy</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(Object.keys(METAL_META) as MetalKey[]).map((mKey) => {
                    const info = METAL_META[mKey];
                    const selected = metal === mKey;
                    return (
                      <button
                        key={mKey}
                        type="button"
                        onClick={() => setMetal(mKey)}
                        className={`p-3.5 bg-white border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#00271E] ring-1 ring-[#00271E]'
                            : 'border-[#DEDCE2] hover:border-[#00271E]/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 mb-2">
                          <span
                            className="w-5 h-5 rounded-full border shrink-0"
                            style={{
                              backgroundColor: info.swatchHex,
                              borderColor: info.strokeHex,
                            }}
                          />
                          <span className="text-xs font-medium text-[#00271E]">
                            {info.shortLabel}
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#717975] tabular-nums">
                          {info.priceDelta === 0 ? 'Included' : `+$${info.priceDelta}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="font-serif text-2xl text-[#00271E] mb-3">Ring Mounting Style</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {ringSettings.map((setting) => {
                    const selected = setting.id === activeSetting.id;
                    const priceWithMetal = setting.basePrice + METAL_META[metal].priceDelta;
                    return (
                      <button
                        key={setting.id}
                        type="button"
                        onClick={() => onSelectSettingId(setting.id)}
                        className={`p-5 bg-white border text-left transition-colors cursor-pointer flex flex-col justify-between ${
                          selected
                            ? 'border-[#00271E] ring-1 ring-[#00271E]'
                            : 'border-[#DEDCE2] hover:border-[#00271E]/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[11px] text-[#717975]">
                              {setting.collection} · {setting.style}
                            </span>
                            {selected && <Check className="w-4 h-4 text-[#00271E]" />}
                          </div>
                          <p className="text-sm font-medium text-[#00271E] mb-2">{setting.title}</p>
                          <p className="text-xs text-[#717975] leading-relaxed">
                            {setting.description}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-[#EFEDF1] flex items-center justify-between text-xs">
                          <span className="text-[#717975]">
                            {setting.sideCaratWeight > 0
                              ? `${setting.sideCaratWeight.toFixed(2)} ctw side diamonds`
                              : `${setting.bandWidthMm.toFixed(1)}mm sculpted shank`}
                          </span>
                          <span className="font-mono font-medium text-[#00271E] tabular-nums">
                            ${priceWithMetal.toLocaleString()}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-3 border border-[#DEDCE2] bg-white text-[#00271E] text-xs font-medium uppercase tracking-[0.06em] hover:border-[#00271E] transition-colors cursor-pointer min-h-[44px]"
                >
                  Back to Gemstones
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 bg-[#00271E] text-white text-xs font-medium uppercase tracking-[0.06em] hover:bg-[#143D33] transition-colors cursor-pointer min-h-[44px]"
                >
                  Continue to Finalize
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-serif text-2xl text-[#00271E] mb-1">
                  Sizing, Engraving &amp; Vault Save
                </h2>
                <p className="text-xs text-[#717975]">
                  Every bespoke mounting includes complimentary inside-band laser engraving and one
                  free resize within 30 days.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="builder-ring-size"
                    className="block text-xs font-medium text-[#00271E] mb-2"
                  >
                    US Ring Size
                  </label>
                  <select
                    id="builder-ring-size"
                    value={ringSize}
                    onChange={(e) => setRingSize(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm text-[#00271E] focus:outline-none focus:border-[#00271E] min-h-[44px]"
                  >
                    {RING_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        US Size {sz}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="builder-engraving"
                    className="block text-xs font-medium text-[#00271E] mb-2"
                  >
                    Inside Engraving (Optional · Max 24 chars)
                  </label>
                  <input
                    id="builder-engraving"
                    type="text"
                    maxLength={24}
                    value={engraving}
                    onChange={(e) => setEngraving(e.target.value)}
                    placeholder="e.g. Forever · 12.13.26"
                    className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm text-[#00271E] focus:outline-none focus:border-[#00271E] min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="builder-design-name"
                  className="block text-xs font-medium text-[#00271E] mb-2"
                >
                  Design Title (For Saving to Your Account)
                </label>
                <input
                  id="builder-design-name"
                  type="text"
                  maxLength={100}
                  value={designName}
                  onChange={(e) => setDesignName(e.target.value)}
                  placeholder={`${activeGem.type} ${activeSetting.style} Ring`}
                  className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm text-[#00271E] focus:outline-none focus:border-[#00271E] min-h-[44px]"
                />
              </div>

              <div className="pt-4 border-t border-[#DEDCE2] flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-3 border border-[#DEDCE2] text-[#00271E] text-xs font-medium uppercase tracking-[0.06em] hover:border-[#00271E] transition-colors cursor-pointer min-h-[44px]"
                >
                  Back to Setting
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveDesign()}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-[#00271E] text-[#00271E] text-xs font-medium uppercase tracking-[0.06em] hover:bg-[#00271E]/5 transition-colors cursor-pointer min-h-[44px] disabled:opacity-50"
                >
                  <Bookmark className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Design to Account'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Live Ring Preview & Price Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <RingBuilderPreview
            gemstone={activeGem}
            setting={activeSetting}
            metal={metal}
            engraving={engraving}
          />

          <div className="bg-white border border-[#DEDCE2] p-6 space-y-4">
            <div className="flex items-baseline justify-between border-b border-[#DEDCE2] pb-4">
              <div>
                <p className="font-serif text-2xl text-[#00271E]">Your Custom Ring</p>
                <p className="text-xs text-[#717975] mt-0.5">
                  Handcrafted in {quote?.estimatedCraftDays ?? 10} business days
                </p>
              </div>
              <p className="font-mono text-xl font-medium text-[#00271E] tabular-nums">
                ${totalPrice.toLocaleString()}
              </p>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-4">
                <dt className="text-[#717975]">Center Stone ({activeGem.certification})</dt>
                <dd className="text-[#00271E] font-medium text-right">
                  {activeGem.title}{' '}
                  <span className="font-mono tabular-nums">
                    (${activeGem.price.toLocaleString()})
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#717975]">Setting ({METAL_META[metal].shortLabel})</dt>
                <dd className="text-[#00271E] font-medium text-right">
                  {activeSetting.title}{' '}
                  <span className="font-mono tabular-nums">
                    (${settingPrice.toLocaleString()})
                  </span>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#717975]">Ring Size &amp; Engraving</dt>
                <dd className="text-[#00271E] text-right">
                  US {ringSize} · {engraving.trim() ? `“${engraving.trim()}”` : 'None'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#717975]">Insured Courier Delivery</dt>
                <dd className="text-[#00271E] font-medium">Complimentary</dd>
              </div>
            </dl>

            <div className="pt-3 space-y-2.5">
              <button
                type="button"
                onClick={handleAddCustomRing}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#00271E] text-white text-xs font-medium uppercase tracking-[0.06em] hover:bg-[#143D33] transition-colors cursor-pointer min-h-[44px]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add Custom Ring to Bag</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveDesign()}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 border border-[#DEDCE2] text-[#00271E] text-xs font-medium uppercase tracking-[0.06em] hover:border-[#00271E] transition-colors cursor-pointer min-h-[44px] disabled:opacity-50"
              >
                <Bookmark className="w-4 h-4" />
                <span>{saving ? 'Saving to Vault...' : 'Save Custom Design'}</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
