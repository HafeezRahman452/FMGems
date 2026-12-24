import React, { useState } from 'react';
import { Check, Mail, MessageSquare, Phone, Send, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GemstoneItem } from '../data/catalog';
import {
  SETTING_METAL_MAP,
  type JewelrySettingItem,
  type SettingKind,
  type SettingMetalKey,
} from '../data/settingsCatalog';
import { MountedJewelryVisual } from './MountedJewelryVisual';

interface BuilderProgressBarProps {
  activeStep: 1 | 2 | 3;
  settingKind: SettingKind;
  selectedGem: GemstoneItem | null;
  selectedSetting?: JewelrySettingItem | null;
  selectedMetal?: SettingMetalKey;
  settingTotalPrice?: number;
  onStepGemClick: () => void;
  onStepSettingClick?: () => void;
  onStepReviewClick?: () => void;
}

export function BuilderProgressBar({
  activeStep,
  settingKind,
  selectedGem,
  selectedSetting,
  selectedMetal = '14k-white',
  settingTotalPrice,
  onStepGemClick,
  onStepSettingClick,
  onStepReviewClick,
}: BuilderProgressBarProps) {
  const { formatPrice } = useStore();

  const kindTitle =
    settingKind === 'pendant' ? 'Pendant' : settingKind === 'bracelet' ? 'Bracelet' : 'Ring';

  const effectiveSettingPrice =
    settingTotalPrice ??
    (selectedSetting
      ? selectedSetting.basePrice + (SETTING_METAL_MAP[selectedMetal]?.priceDelta ?? 0)
      : 0);

  const combinedTotal = (selectedGem?.price ?? 0) + effectiveSettingPrice;

  return (
    <div className="bg-white border-b border-[#DEDCE2]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="grid grid-cols-1 md:grid-cols-3 border border-[#DEDCE2] bg-[#FAF9FD]">
          {/* STEP 1: Choose / Selected Gemstone */}
          <button
            type="button"
            onClick={onStepGemClick}
            className={`flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
              activeStep === 1
                ? 'bg-[#00271E] text-white'
                : 'bg-white text-[#2F3033] hover:bg-[#FAF9FD]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`w-7 h-7 shrink-0 flex items-center justify-center font-mono text-xs font-bold border ${
                  activeStep === 1
                    ? 'border-[#FFD799] text-[#FFD799]'
                    : 'bg-[#00271E] text-white border-[#00271E]'
                }`}
              >
                {activeStep > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
              </span>
              <div className="min-w-0">
                <p
                  className={`text-[10px] font-mono uppercase tracking-[0.12em] ${
                    activeStep === 1 ? 'text-[#FFD799]' : 'text-[#765A2B]'
                  }`}
                >
                  {selectedGem ? '1. Selected Gemstone' : '1. Choose a Gem'}
                </p>
                <p className="text-xs font-semibold truncate">
                  {selectedGem
                    ? `${selectedGem.carat.toFixed(2)} ct ${selectedGem.shape} ${selectedGem.type}`
                    : 'Browse Certified Stones'}
                </p>
              </div>
            </div>
            {selectedGem && (
              <div className="text-right shrink-0">
                <p
                  className={`font-mono text-xs font-semibold tabular-nums ${
                    activeStep === 1 ? 'text-white' : 'text-[#00271E]'
                  }`}
                >
                  {formatPrice(selectedGem.price)}
                </p>
                <span
                  className={`text-[10px] underline underline-offset-2 ${
                    activeStep === 1 ? 'text-white/80' : 'text-[#717975]'
                  }`}
                >
                  {activeStep === 1 ? 'Viewing' : 'Change'}
                </span>
              </div>
            )}
          </button>

          {/* STEP 2: Choose Setting */}
          <button
            type="button"
            disabled={!onStepSettingClick}
            onClick={onStepSettingClick}
            className={`flex items-center justify-between gap-3 px-4 py-3 text-left border-t md:border-t-0 md:border-l border-[#DEDCE2] transition-colors ${
              onStepSettingClick ? 'cursor-pointer' : 'cursor-default'
            } ${
              activeStep === 2
                ? 'bg-[#00271E] text-white'
                : activeStep > 2
                  ? 'bg-white text-[#2F3033] hover:bg-[#FAF9FD]'
                  : 'bg-[#FAF9FD] text-[#717975]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`w-7 h-7 shrink-0 flex items-center justify-center font-mono text-xs font-bold border ${
                  activeStep === 2
                    ? 'border-[#FFD799] text-[#FFD799]'
                    : activeStep > 2
                      ? 'bg-[#00271E] text-white border-[#00271E]'
                      : 'border-[#DEDCE2] bg-white text-[#717975]'
                }`}
              >
                {activeStep > 2 ? <Check className="w-3.5 h-3.5" /> : '2'}
              </span>
              <div className="min-w-0">
                <p
                  className={`text-[10px] font-mono uppercase tracking-[0.12em] ${
                    activeStep === 2
                      ? 'text-[#FFD799]'
                      : activeStep > 2
                        ? 'text-[#765A2B]'
                        : 'text-[#717975]'
                  }`}
                >
                  2. Choose {kindTitle} Setting
                </p>
                <p className="text-xs font-semibold truncate">
                  {selectedSetting ? selectedSetting.title : `Select ${kindTitle} Mounting`}
                </p>
              </div>
            </div>

            {selectedSetting && selectedGem && (
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-9 h-9 border border-[#DEDCE2] bg-white overflow-hidden hidden sm:block">
                  <MountedJewelryVisual
                    gem={selectedGem}
                    setting={selectedSetting}
                    metal={selectedMetal}
                    size="thumb"
                  />
                </div>
                <div className="text-right">
                  <p
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      activeStep === 2 ? 'text-white' : 'text-[#00271E]'
                    }`}
                  >
                    {formatPrice(effectiveSettingPrice)}
                  </p>
                  {activeStep > 2 && (
                    <span className="text-[10px] underline underline-offset-2 text-[#717975]">
                      Change
                    </span>
                  )}
                </div>
              </div>
            )}
          </button>

          {/* STEP 3: Review & Complete */}
          <button
            type="button"
            disabled={!onStepReviewClick || !selectedSetting}
            onClick={onStepReviewClick}
            className={`flex items-center justify-between gap-3 px-4 py-3 text-left border-t md:border-t-0 md:border-l border-[#DEDCE2] transition-colors ${
              onStepReviewClick && selectedSetting ? 'cursor-pointer' : 'cursor-default'
            } ${
              activeStep === 3
                ? 'bg-[#00271E] text-white'
                : 'bg-[#FAF9FD] text-[#717975]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`w-7 h-7 shrink-0 flex items-center justify-center font-mono text-xs font-bold border ${
                  activeStep === 3
                    ? 'border-[#FFD799] text-[#FFD799]'
                    : 'border-[#DEDCE2] bg-white text-[#717975]'
                }`}
              >
                3
              </span>
              <div className="min-w-0">
                <p
                  className={`text-[10px] font-mono uppercase tracking-[0.12em] ${
                    activeStep === 3 ? 'text-[#FFD799]' : 'text-[#717975]'
                  }`}
                >
                  3. Review &amp; Complete
                </p>
                <p className="text-xs font-semibold truncate">
                  {selectedSetting ? `Complete Your ${kindTitle}` : 'Confirm & Add to Cart'}
                </p>
              </div>
            </div>
            {selectedGem && selectedSetting && (
              <div className="text-right shrink-0">
                <p
                  className={`font-mono text-xs font-bold tabular-nums ${
                    activeStep === 3 ? 'text-[#FFD799]' : 'text-[#00271E]'
                  }`}
                >
                  {formatPrice(combinedTotal)}
                </p>
                <span
                  className={`text-[10px] ${
                    activeStep === 3 ? 'text-white/80' : 'text-[#717975]'
                  }`}
                >
                  Total
                </span>
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ConciergeActionStripProps {
  referenceLabel: string;
}

export function ConciergeActionStrip({ referenceLabel }: ConciergeActionStripProps) {
  const { user, profile, showToast } = useStore();
  const [activePanel, setActivePanel] = useState<'phone' | 'email' | 'message' | null>(null);
  const [name, setName] = useState(profile?.displayName || user?.displayName || '');
  const [email, setEmail] = useState(profile?.email || user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [messageText, setMessageText] = useState(`I would like expert advice regarding ${referenceLabel}.`);
  const [sentNotice, setSentNotice] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const channel = activePanel === 'phone' ? 'Callback request' : activePanel === 'email' ? 'Email inquiry' : 'Atelier message';
    setSentNotice(`${channel} received for ${referenceLabel}. Our GIA gemologist will respond shortly.`);
    showToast(`${channel} sent to our Gemologist Atelier.`);
  };

  return (
    <div className="space-y-3">
      {/* 3-Button Contact Row: Phone · Email · Message */}
      <div className="grid grid-cols-3 border border-[#DEDCE2] bg-white">
        <button
          type="button"
          onClick={() => {
            setSentNotice(null);
            setActivePanel((p) => (p === 'phone' ? null : 'phone'));
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-2 text-xs font-medium border-r border-[#DEDCE2] transition-colors cursor-pointer ${
            activePanel === 'phone'
              ? 'bg-[#00271E] text-white'
              : 'text-[#2F3033] hover:bg-[#FAF9FD] hover:text-[#00271E]'
          }`}
        >
          <Phone className="w-3.5 h-3.5 shrink-0" />
          <span>Phone</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSentNotice(null);
            setActivePanel((p) => (p === 'email' ? null : 'email'));
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-2 text-xs font-medium border-r border-[#DEDCE2] transition-colors cursor-pointer ${
            activePanel === 'email'
              ? 'bg-[#00271E] text-white'
              : 'text-[#2F3033] hover:bg-[#FAF9FD] hover:text-[#00271E]'
          }`}
        >
          <Mail className="w-3.5 h-3.5 shrink-0" />
          <span>Email</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSentNotice(null);
            setActivePanel((p) => (p === 'message' ? null : 'message'));
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-2 text-xs font-medium transition-colors cursor-pointer ${
            activePanel === 'message'
              ? 'bg-[#00271E] text-white'
              : 'text-[#2F3033] hover:bg-[#FAF9FD] hover:text-[#00271E]'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 shrink-0" />
          <span>Message</span>
        </button>
      </div>

      {/* Expandable Inline Contact Form */}
      {activePanel && (
        <div className="bg-[#FAF9FD] border border-[#DEDCE2] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#765A2B]">
                {activePanel === 'phone'
                  ? 'Speak Directly with a Gemologist'
                  : activePanel === 'email'
                    ? 'Email a Graduate Gemologist'
                    : 'Direct Concierge Message'}
              </p>
              {activePanel === 'phone' && (
                <p className="text-sm font-mono font-semibold text-[#00271E] mt-0.5">
                  +1 (212) 575-1672 · Mon–Sat 9AM–7PM EST
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActivePanel(null)}
              aria-label="Close inquiry panel"
              className="p-1 text-[#717975] hover:text-[#00271E] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {sentNotice ? (
            <div className="p-3 bg-[#F0FDF4] border-l-4 border-[#16A34A] text-xs text-[#14532D] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0 text-[#16A34A]" />
              <span>{sentNotice}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="px-3 py-2 bg-white border border-[#DEDCE2] text-xs focus:outline-none focus:border-[#00271E]"
                />
                {activePanel === 'phone' ? (
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number for Callback"
                    className="px-3 py-2 bg-white border border-[#DEDCE2] text-xs focus:outline-none focus:border-[#00271E]"
                  />
                ) : (
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your Email Address"
                    className="px-3 py-2 bg-white border border-[#DEDCE2] text-xs focus:outline-none focus:border-[#00271E]"
                  />
                )}
              </div>
              <textarea
                rows={2}
                required
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#DEDCE2] text-xs focus:outline-none focus:border-[#00271E]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>
                  {activePanel === 'phone'
                    ? 'Request Callback'
                    : activePanel === 'email'
                      ? 'Send Email Inquiry'
                      : 'Send Message'}
                </span>
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
