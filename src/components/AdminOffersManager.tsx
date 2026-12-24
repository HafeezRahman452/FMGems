import React, { useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Megaphone,
  Percent,
  Plus,
  RotateCcw,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import { useStore, type OfferScope } from '../context/StoreContext';

interface AdminOffersManagerProps {
  onLogAction: (action: string, target: string) => void;
}

const SCOPE_OPTIONS: { value: OfferScope; label: string }[] = [
  { value: 'all', label: 'Entire Website (All Products)' },
  { value: 'emeralds', label: 'Loose Zambian Emeralds' },
  { value: 'rings', label: 'Emerald Rings' },
  { value: 'necklaces', label: 'Necklaces & Pendants' },
  { value: 'earrings', label: 'Earrings' },
  { value: 'bracelets', label: 'Hand Jewelry (Bangles & Bracelets)' },
];

export function AdminOffersManager({ onLogAction }: AdminOffersManagerProps) {
  const {
    offers,
    createOffer,
    updateOffer,
    deleteOffer,
    bulkPriceAdjustments,
    applyBulkPriceAdjustment,
    resetBulkPriceAdjustments,
    showToast,
  } = useStore();

  // New Offer Form State
  const [offerTitle, setOfferTitle] = useState('');
  const [offerCode, setOfferCode] = useState('');
  const [offerDiscount, setOfferDiscount] = useState(15);
  const [offerScope, setOfferScope] = useState<OfferScope>('all');
  const [offerValidUntil, setOfferValidUntil] = useState('2027-03-31');
  const [showInBanner, setShowInBanner] = useState(true);

  // Bulk Price Up / Down State
  const [bulkScope, setBulkScope] = useState<OfferScope>('all');
  const [bulkDirection, setBulkDirection] = useState<'up' | 'down'>('up');
  const [bulkPercent, setBulkPercent] = useState<number>(5);

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = offerCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!offerTitle.trim() || !cleanCode) {
      showToast('Please enter both an Offer Title and a Promo Code.');
      return;
    }
    const created = createOffer({
      title: offerTitle.trim(),
      code: cleanCode,
      discountPct: offerDiscount,
      scope: offerScope,
      badgeText: `${offerTitle.trim()} — ${offerDiscount}% OFF · Use Code: ${cleanCode}`,
      validUntil: offerValidUntil,
      active: true,
      showInBanner,
    });
    onLogAction('Created store offer', `${created.title} (${created.code} · ${created.discountPct}% OFF)`);
    setOfferTitle('');
    setOfferCode('');
  };

  const handleApplyBulk = () => {
    const signedDelta = bulkDirection === 'up' ? Math.abs(bulkPercent) : -Math.abs(bulkPercent);
    if (!signedDelta) return;
    applyBulkPriceAdjustment(bulkScope, signedDelta);
    onLogAction(
      `Bulk price ${bulkDirection === 'up' ? 'increase' : 'decrease'}`,
      `${SCOPE_OPTIONS.find((s) => s.value === bulkScope)?.label ?? bulkScope}: ${
        signedDelta > 0 ? `+${signedDelta}%` : `${signedDelta}%`
      }`
    );
  };

  const sampleBefore = 5000;
  const sampleAfter = Math.max(
    50,
    Math.round(sampleBefore * (1 + (bulkDirection === 'up' ? bulkPercent : -bulkPercent) / 100))
  );
  const hasAnyBulk = Object.values(bulkPriceAdjustments).some((v) => v !== 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* LEFT (7 cols): Create & Manage Storefront Offers / Promo Codes */}
      <div className="xl:col-span-7 space-y-5">
        <form
          onSubmit={handleCreateOffer}
          className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden shadow-sm"
        >
          <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Tag className="w-4 h-4 text-[#DFBE72]" />
              <h2 className="font-serif text-lg">Create New Offer &amp; Promo Code</h2>
            </div>
            <span className="text-[11px] text-[#DFBE72]">Works live in Cart &amp; Top Banner</span>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Offer Title *
                </label>
                <input
                  type="text"
                  required
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  placeholder="e.g. Festive Zambian Emerald Sale"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] text-sm focus:outline-none focus:border-[#06291E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Promo Code *
                </label>
                <input
                  type="text"
                  required
                  value={offerCode}
                  onChange={(e) => setOfferCode(e.target.value.toUpperCase())}
                  placeholder="e.g. FMGEMS15"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] text-sm font-mono uppercase tracking-[0.08em] focus:outline-none focus:border-[#06291E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Discount %
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={70}
                    value={offerDiscount}
                    onChange={(e) => setOfferDiscount(Math.max(1, Math.min(70, Number(e.target.value) || 5)))}
                    className="w-20 px-3 py-2 rounded-lg border border-[#D8CFC0] text-sm font-mono font-bold text-[#06291E]"
                  />
                  <span className="text-sm font-semibold text-[#4A5450]">% OFF</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {[5, 10, 15, 20, 25].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setOfferDiscount(pct)}
                      className={`px-2 py-0.5 rounded text-[11px] font-mono cursor-pointer ${
                        offerDiscount === pct
                          ? 'bg-[#06291E] text-white'
                          : 'bg-[#F3EDE0] text-[#3C4641] hover:bg-[#E7DEC9]'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Applies To
                </label>
                <select
                  value={offerScope}
                  onChange={(e) => setOfferScope(e.target.value as OfferScope)}
                  className="w-full px-3 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-xs"
                >
                  {SCOPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Valid Until
                </label>
                <input
                  type="date"
                  value={offerValidUntil}
                  onChange={(e) => setOfferValidUntil(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D8CFC0] bg-white text-xs font-mono"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FBF9F4] border border-[#E5DDD0] cursor-pointer">
              <input
                type="checkbox"
                checked={showInBanner}
                onChange={(e) => setShowInBanner(e.target.checked)}
                className="w-4 h-4 accent-[#06291E]"
              />
              <Megaphone className="w-4 h-4 text-[#765A2B] shrink-0" />
              <span className="text-xs font-medium text-[#152820]">
                Highlight this offer in the top announcement banner across the whole website
              </span>
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#06291E] text-[#FBF9F4] hover:bg-[#0F4935] text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#DFBE72]" />
                Launch Offer Now
              </button>
            </div>
          </div>
        </form>

        {/* Active & Saved Offers List */}
        <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-2xl overflow-hidden">
          <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center justify-between">
            <span className="font-serif text-[16px]">Store Offers &amp; Promo Codes ({offers.length})</span>
            <span className="text-[11px] text-[#C8D4CE]">Customers can apply active codes in Cart</span>
          </div>
          <div className="divide-y divide-[#ECE5D8]">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="p-4 bg-white flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded bg-[#06291E] text-[#E6C87E] font-mono text-xs font-bold tracking-[0.08em]">
                      {offer.code}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FEECEB] text-[#9B1C1C] font-mono text-[11px] font-bold">
                      {offer.discountPct}% OFF
                    </span>
                    {offer.showInBanner && offer.active && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FDF1E0] text-[#9A500D] text-[10px] font-semibold inline-flex items-center gap-1">
                        <Megaphone className="w-3 h-3" />
                        Live in Top Banner
                      </span>
                    )}
                  </div>
                  <div className="font-serif font-semibold text-sm text-[#0D281E] mt-1">
                    {offer.title}
                  </div>
                  <div className="text-[11px] text-[#646B67]">
                    Applies to: {SCOPE_OPTIONS.find((s) => s.value === offer.scope)?.label} · Valid until{' '}
                    {offer.validUntil || 'Open'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      updateOffer(offer.id, { showInBanner: !offer.showInBanner, active: true });
                      showToast(
                        !offer.showInBanner
                          ? `"${offer.code}" is now displayed in the top website banner.`
                          : `Removed "${offer.code}" from the top banner.`
                      );
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      offer.showInBanner && offer.active
                        ? 'bg-[#FDF1E0] border-[#DFBE72] text-[#8C4A0E]'
                        : 'bg-[#FBF9F4] border-[#D8CFC0] text-[#4C5550] hover:border-[#06291E]'
                    }`}
                  >
                    {offer.showInBanner && offer.active ? 'Banner On' : 'Show in Banner'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateOffer(offer.id, { active: !offer.active });
                      onLogAction(offer.active ? 'Paused offer' : 'Activated offer', offer.code);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      offer.active
                        ? 'bg-[#E4F4E9] text-[#146C3E] border border-[#BDE5C9]'
                        : 'bg-[#ECEEEB] text-[#5B6360] border border-[#D4D9D5]'
                    }`}
                  >
                    {offer.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteOffer(offer.id);
                      onLogAction('Deleted offer', offer.code);
                    }}
                    aria-label={`Delete ${offer.code}`}
                    className="p-1.5 rounded-lg border border-[#F5C2BE] text-[#B42318] hover:bg-[#FEECEB] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT (5 cols): Bulk Price Up & Down Controller */}
      <div className="xl:col-span-5 space-y-5">
        <div className="bg-white border border-[#E5DDD0] rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-4 flex items-center gap-2.5">
            <Percent className="w-4 h-4 text-[#DFBE72]" />
            <div>
              <h2 className="font-serif text-lg leading-tight">Bulk Price Up / Down</h2>
              <p className="text-[11px] text-[#C8D4CE]">
                Adjust market prices across any category in 1 click
              </p>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1.5">
                1. Choose Category
              </label>
              <select
                value={bulkScope}
                onChange={(e) => setBulkScope(e.target.value as OfferScope)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm"
              >
                {SCOPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1.5">
                2. Increase or Decrease Price?
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBulkDirection('up')}
                  className={`py-3 px-3 rounded-xl border-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    bulkDirection === 'up'
                      ? 'bg-[#0F7346] text-white border-[#0F7346]'
                      : 'bg-[#FBF9F4] text-[#2F3B36] border-[#D8CFC0]'
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Price Up (+)
                </button>
                <button
                  type="button"
                  onClick={() => setBulkDirection('down')}
                  className={`py-3 px-3 rounded-xl border-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    bulkDirection === 'down'
                      ? 'bg-[#B42318] text-white border-[#B42318]'
                      : 'bg-[#FBF9F4] text-[#2F3B36] border-[#D8CFC0]'
                  }`}
                >
                  <ArrowDownRight className="w-4 h-4" />
                  Price Down (−)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1.5">
                3. Percentage Change
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {[2, 5, 10, 15, 20].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setBulkPercent(pct)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
                      bulkPercent === pct
                        ? 'bg-[#06291E] text-[#E6C87E] border-[#06291E]'
                        : 'bg-[#FBF9F4] text-[#3C4641] border-[#D8CFC0]'
                    }`}
                  >
                    {bulkDirection === 'up' ? `+${pct}%` : `-${pct}%`}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={bulkPercent}
                  onChange={(e) => setBulkPercent(Math.max(1, Math.min(60, Number(e.target.value) || 1)))}
                  className="w-24 px-3 py-2 rounded-lg border border-[#D8CFC0] text-sm font-mono font-bold text-[#06291E]"
                />
                <span className="text-xs text-[#5E6662]">% custom adjustment</span>
              </div>
            </div>

            {/* Live Price Preview Box */}
            <div className="rounded-xl bg-[#FBF9F4] border border-[#E5DDD0] p-3.5 flex items-center justify-between">
              <div className="text-xs text-[#5E6662]">Example ($5,000 item):</div>
              <div className="font-mono text-sm font-bold text-[#06291E]">
                $5,000 →{' '}
                <span className={bulkDirection === 'up' ? 'text-[#146C3E]' : 'text-[#B42318]'}>
                  ${sampleAfter.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleApplyBulk}
              className="w-full py-3 rounded-xl bg-[#06291E] text-[#FBF9F4] hover:bg-[#0F4935] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#DFBE72]" />
              Apply {bulkDirection === 'up' ? `+${bulkPercent}%` : `-${bulkPercent}%`} Price Update Live
            </button>
          </div>
        </div>

        {/* Active Bulk Adjustments Tracker */}
        <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-semibold text-[#06291E]">
              Current Market Price Adjustments
            </h3>
            {hasAnyBulk && (
              <button
                type="button"
                onClick={() => {
                  resetBulkPriceAdjustments();
                  onLogAction('Reset all bulk price adjustments', 'All Categories → 0%');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B42318] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SCOPE_OPTIONS.map((opt) => {
              const val = bulkPriceAdjustments[opt.value] || 0;
              return (
                <div
                  key={opt.value}
                  className="bg-white border border-[#E5DDD0] rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                >
                  <span className="text-[11px] text-[#4C5550] truncate">
                    {opt.label.split(' (')[0]}
                  </span>
                  <span
                    className={`font-mono text-xs font-bold ${
                      val > 0 ? 'text-[#146C3E]' : val < 0 ? 'text-[#B42318]' : 'text-[#8C9490]'
                    }`}
                  >
                    {val > 0 ? `+${val}%` : `${val}%`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
