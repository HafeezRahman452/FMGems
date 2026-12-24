import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  Compass,
  Crown,
  Gem,
  Heart,
  Infinity as InfinityIcon,
  Layers,
  PenTool,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { type GemstoneItem, type GemstoneType, type JewelryCategory } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import heroZambianVelvet from '../assets/images/hero_zambian_velvet_noir_1798085694387.jpg';
import heroZambianBotanical from '../assets/images/hero_zambian_botanical_emerald_1798085698577.jpg';
import heroZambianAtelier from '../assets/images/hero_zambian_atelier_walnut_1798085698890.jpg';
import ringModelSolitaire from '../assets/images/ring_model_solitaire_sunlit_1798083206683.jpg';
import ringModelHalo from '../assets/images/ring_model_halo_garden_1798083207521.jpg';
import ringModelThreestone from '../assets/images/ring_model_threestone_parisian_1798083208537.jpg';
import submenuEternityBands from '../assets/images/submenu_emerald_eternity_bands_1798086764964.jpg';
import submenuDropEarrings from '../assets/images/submenu_emerald_drop_earrings_1798086763674.jpg';
import submenuPendant from '../assets/images/submenu_emerald_pendant_necklace_1798086764851.jpg';
import submenuTennisBracelet from '../assets/images/submenu_emerald_tennis_bracelet_1798086765506.jpg';
import type { SettingKind } from '../data/settingsCatalog';
import type { ActivePage } from './Navbar';
import type { MobileAccordionKey } from './MobileMenuDrawer';

interface MobileCategoryDropdownProps {
  activeCategory: MobileAccordionKey | null;
  onClose: () => void;
  onNavigate: (page: ActivePage) => void;
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string, search?: string) => void;
  onFilterJewelry: (category: JewelryCategory | 'All', isGifts?: boolean) => void;
  onOpenSettingsKind: (kind: SettingKind) => void;
}

type EngagementSubTab = 'engagement-rings' | 'by-cut' | 'wedding-bands';
type EmeraldSubTab = 'mines' | 'shape' | 'clarity';

const HEADER_META: Record<MobileAccordionKey, { kicker: string; title: string }> = {
  engagement: { kicker: 'Engagement & Bridal', title: 'Zambian Emerald Rings' },
  gemstones: { kicker: 'Zambian Emeralds Vault', title: 'Single-Origin Certified Stones' },
  jewelry: { kicker: 'Fine Emerald Jewelry', title: 'Heirloom Collections' },
  bespoke: { kicker: 'New York Atelier', title: 'Bespoke Commissions' },
  gifts: { kicker: 'Curated Gifting', title: 'Zambian Emerald Keepsakes' },
};

function findShapeGemThumb(gemstones: GemstoneItem[], shape: string): string {
  const match = gemstones.find(
    (g) => g.imageUrl && g.shape.toLowerCase() === shape.toLowerCase(),
  );
  return match?.imageUrl || gemstones[0]?.imageUrl || heroZambianBotanical;
}

export function MobileCategoryDropdown({
  activeCategory,
  onClose,
  onNavigate,
  onFilterGemstone,
  onFilterJewelry,
  onOpenSettingsKind,
}: MobileCategoryDropdownProps) {
  const { gemstones } = useStore();
  const [engagementTab, setEngagementTab] = useState<EngagementSubTab>('engagement-rings');
  const [emeraldTab, setEmeraldTab] = useState<EmeraldSubTab>('mines');

  const shapeThumbs = useMemo(
    () => ({
      emeraldCut: findShapeGemThumb(gemstones, 'Emerald Cut'),
      oval: findShapeGemThumb(gemstones, 'Oval'),
      cushion: findShapeGemThumb(gemstones, 'Cushion'),
      round: findShapeGemThumb(gemstones, 'Round'),
      pear: findShapeGemThumb(gemstones, 'Pear'),
      marquise: findShapeGemThumb(gemstones, 'Marquise'),
      asscher: findShapeGemThumb(gemstones, 'Asscher'),
      radiant: findShapeGemThumb(gemstones, 'Radiant'),
    }),
    [gemstones],
  );

  useEffect(() => {
    if (!activeCategory) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeCategory, onClose]);

  if (!activeCategory) return null;

  const meta = HEADER_META[activeCategory];

  const goNav = (page: ActivePage) => {
    onClose();
    onNavigate(page);
  };

  const goGem = (type: GemstoneType | 'All', shape?: string, search?: string) => {
    onClose();
    onFilterGemstone(type, shape, search);
  };

  const goJewelry = (category: JewelryCategory | 'All', isGifts = false) => {
    onClose();
    onFilterJewelry(category, isGifts);
  };

  const goSettings = (kind: SettingKind) => {
    onClose();
    onOpenSettingsKind(kind);
  };

  return (
    <div className="lg:hidden relative z-40">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-x-0 bottom-0 top-[112px] bg-[#001A14]/45 backdrop-blur-[1.5px] z-30"
      />

      <div
        role="region"
        aria-label={`${meta.kicker} menu`}
        className="absolute left-0 right-0 top-0 z-40 bg-white border-b border-[#DEDCE2] shadow-[0_24px_48px_rgba(0,39,30,0.18)] max-h-[calc(100vh-120px)] overflow-y-auto overscroll-contain"
      >
        <div className="px-4 pt-4 pb-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[#8B6D38]">
                {meta.kicker}
              </p>
              <h2 className="font-serif text-[21px] font-medium text-[#00271E] leading-tight mt-0.5">
                {meta.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close category menu"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#DEDCE2] bg-white hover:border-[#00271E] text-[#2F3033] text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Close</span>
            </button>
          </div>

          {/* 1. ENGAGEMENT & BRIDAL */}
          {activeCategory === 'engagement' && (
            <>
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5">
                {(
                  [
                    { key: 'engagement-rings', label: 'Emerald Rings' },
                    { key: 'by-cut', label: 'By Emerald Cut' },
                    { key: 'wedding-bands', label: 'Wedding Bands' },
                  ] as { key: EngagementSubTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setEngagementTab(tab.key)}
                    className={`px-3 py-1.5 text-[10.5px] font-bold tracking-[0.07em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      engagementTab === tab.key
                        ? 'bg-[#06291E] text-white border-[#06291E]'
                        : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {engagementTab === 'engagement-rings' && (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        label: 'Kagem Solitaires',
                        image: ringModelSolitaire,
                        portrait: true,
                        onClick: () => goJewelry('Engagement Rings', false),
                      },
                      {
                        label: 'Emerald Halo Rings',
                        image: ringModelHalo,
                        portrait: true,
                        onClick: () => goJewelry('Engagement Rings', false),
                      },
                      {
                        label: 'Three-Stone Baguette',
                        image: ringModelThreestone,
                        portrait: true,
                        onClick: () => goJewelry('Engagement Rings', false),
                      },
                      {
                        label: 'Bespoke Settings',
                        image: heroZambianAtelier,
                        portrait: false,
                        onClick: () => goSettings('ring'),
                      },
                    ].map((card) => (
                      <button
                        key={card.label}
                        type="button"
                        onClick={card.onClick}
                        className="group border border-[#E4E1E8] hover:border-[#00271E] bg-white overflow-hidden text-left transition-colors cursor-pointer"
                      >
                        <div className="aspect-[16/11] w-full overflow-hidden bg-[#0E1E19]">
                          <img
                            src={card.image}
                            alt={card.label}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            className={`w-full h-full object-cover ${
                              card.portrait ? 'object-top' : 'object-center'
                            } group-hover:scale-[1.03] transition-transform duration-200`}
                          />
                        </div>
                        <p className="py-2 px-2 text-center text-[12px] font-medium text-[#00271E]">
                          {card.label}
                        </p>
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#ECEAEF] grid grid-cols-2 gap-y-2.5 gap-x-3">
                    <button
                      type="button"
                      onClick={() => goGem('Emerald', 'Emerald Cut')}
                      className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                    >
                      <Gem className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                      <span>Emerald Cut Stones</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goGem('Emerald', 'Oval')}
                      className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                    >
                      <Gem className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                      <span>Oval Emeralds</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goSettings('ring')}
                      className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                      <span>Custom Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goNav('bespoke')}
                      className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                      <span>Ring Concierge</span>
                    </button>
                  </div>
                </>
              )}

              {engagementTab === 'by-cut' && (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Emerald', shape: 'Emerald Cut', thumb: shapeThumbs.emeraldCut },
                    { label: 'Oval', shape: 'Oval', thumb: shapeThumbs.oval },
                    { label: 'Cushion', shape: 'Cushion', thumb: shapeThumbs.cushion },
                    { label: 'Round', shape: 'Round', thumb: shapeThumbs.round },
                    { label: 'Pear', shape: 'Pear', thumb: shapeThumbs.pear },
                    { label: 'Marquise', shape: 'Marquise', thumb: shapeThumbs.marquise },
                    { label: 'Asscher', shape: 'Asscher', thumb: shapeThumbs.asscher },
                    { label: 'Radiant', shape: 'Radiant', thumb: shapeThumbs.radiant },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => goGem('Emerald', s.shape)}
                      className="flex flex-col items-center justify-center py-2 px-1.5 border border-[#E4E1E8] hover:border-[#00271E] bg-white cursor-pointer"
                    >
                      <img
                        src={s.thumb}
                        alt={s.label}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 object-contain mb-1"
                      />
                      <span className="text-[11px] font-medium text-[#00271E]">{s.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {engagementTab === 'wedding-bands' && (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      {
                        label: 'Emerald Eternity Bands',
                        image: submenuEternityBands,
                        onClick: () => goJewelry('Wedding Bands', false),
                      },
                      {
                        label: 'Alternating Emerald Bands',
                        image: heroZambianVelvet,
                        onClick: () => goJewelry('Wedding Bands', false),
                      },
                    ].map((card) => (
                      <button
                        key={card.label}
                        type="button"
                        onClick={card.onClick}
                        className="group border border-[#E4E1E8] hover:border-[#00271E] bg-white overflow-hidden text-left transition-colors cursor-pointer"
                      >
                        <div className="aspect-[16/11] w-full overflow-hidden bg-[#0E1E19]">
                          <img
                            src={card.image}
                            alt={card.label}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="py-2 px-2 text-center text-[12px] font-medium text-[#00271E]">
                          {card.label}
                        </p>
                      </button>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#ECEAEF] grid grid-cols-2 gap-y-2.5 gap-x-3">
                    <button
                      type="button"
                      onClick={() => goJewelry('Wedding Bands', false)}
                      className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                    >
                      <InfinityIcon className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                      <span>Eternity Rings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goJewelry('Engagement Rings', false)}
                      className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                      <span>Bridal Suites</span>
                    </button>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => goSettings('ring')}
                className="w-full py-3 px-4 bg-[#06291E] hover:bg-[#0D3A2C] text-white text-[11px] font-bold tracking-[0.11em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[42px]"
              >
                <span>Explore Emerald Bridal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* 2. ZAMBIAN EMERALDS */}
          {activeCategory === 'gemstones' && (
            <>
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5">
                {(
                  [
                    { key: 'mines', label: 'Vault Lots (G-1–G-18)' },
                    { key: 'shape', label: 'By Cut' },
                    { key: 'clarity', label: 'Hue & Oil Grade' },
                  ] as { key: EmeraldSubTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setEmeraldTab(tab.key)}
                    className={`px-3 py-1.5 text-[10.5px] font-bold tracking-[0.07em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      emeraldTab === tab.key
                        ? 'bg-[#06291E] text-white border-[#06291E]'
                        : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {emeraldTab === 'mines' && (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'All Vault Lots', sub: 'G-1 – G-18 · 621 Stones', img: '/assets/studio-emeralds/oval-cut.jpg', shape: 'All', q: 'Lot G-' },
                    { name: 'Lot G-12 · Step Cut', sub: 'Hero Emerald Cuts', img: '/assets/studio-emeralds/emerald-cut.jpg', shape: 'Emerald Cut', q: 'Lot G-12' },
                    { name: 'Lot G-17 · Pear Vault', sub: 'Collector Pear Drops', img: '/assets/studio-emeralds/pear-cut.jpg', shape: 'Pear', q: 'Lot G-17' },
                    { name: 'Lot G-4 · Cushion', sub: 'Collector Cushions', img: '/assets/studio-emeralds/cushion-cut.jpg', shape: 'Cushion', q: 'Lot G-4' },
                    { name: 'Lot G-11 · Solitaires', sub: 'Mixed Hero Cuts', img: '/assets/studio-emeralds/asscher-cut.jpg', shape: 'All', q: 'Lot G-11' },
                    { name: 'Lot G-18 · Fine Cuts', sub: '22 Graded Stones', img: '/assets/studio-emeralds/round-cut.jpg', shape: 'All', q: 'Lot G-18' },
                  ].map((mine) => (
                    <button
                      key={mine.name}
                      type="button"
                      onClick={() => goGem('Emerald', mine.shape, mine.q)}
                      className="flex items-center gap-2.5 p-2.5 border border-[#E4E1E8] hover:border-[#00271E] bg-white text-left transition-colors cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-sm bg-white border border-[#EFEDF1] flex items-center justify-center p-0.5 shrink-0">
                        <img
                          src={mine.img}
                          alt={mine.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-[#00271E] leading-tight truncate">
                          {mine.name}
                        </p>
                        <p className="text-[10.5px] text-[#6B736F] leading-tight mt-0.5 truncate">
                          {mine.sub}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {emeraldTab === 'shape' && (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Round', shape: 'Round', thumb: shapeThumbs.round },
                    { label: 'Oval', shape: 'Oval', thumb: shapeThumbs.oval },
                    { label: 'Cushion', shape: 'Cushion', thumb: shapeThumbs.cushion },
                    { label: 'Emerald', shape: 'Emerald Cut', thumb: shapeThumbs.emeraldCut },
                    { label: 'Pear', shape: 'Pear', thumb: shapeThumbs.pear },
                    { label: 'Marquise', shape: 'Marquise', thumb: shapeThumbs.marquise },
                    { label: 'Asscher', shape: 'Asscher', thumb: shapeThumbs.asscher },
                    { label: 'Radiant', shape: 'Radiant', thumb: shapeThumbs.radiant },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => goGem('Emerald', s.shape)}
                      className="flex flex-col items-center justify-center py-2 px-1.5 border border-[#E4E1E8] hover:border-[#00271E] bg-white cursor-pointer"
                    >
                      <img
                        src={s.thumb}
                        alt={s.label}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 object-contain mb-1"
                      />
                      <span className="text-[11px] font-medium text-[#00271E]">{s.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {emeraldTab === 'clarity' && (
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'No-Oil Untreated', sub: 'Top 1% Natural', swatchClass: 'bg-[#047857]', q: 'No Oil' },
                    { name: 'Minor Cedar Oil', sub: 'Lab Disclosed', swatchClass: 'bg-[#059669]', q: 'Minor' },
                    { name: 'Vivid Bluish-Green', sub: 'Signature Kagem', swatchClass: 'bg-[#065F46]', q: 'Vivid' },
                    { name: 'Deep Forest Green', sub: 'Velvet Saturation', swatchClass: 'bg-[#064E3B]', q: 'Green' },
                    { name: 'GIA Certified', sub: 'Origin Dossiers', swatchClass: 'bg-[#10B981]', q: 'GIA' },
                    { name: 'Gübelin Swiss', sub: 'Museum Grade', swatchClass: 'bg-[#00271E]', q: 'Gübelin' },
                  ].map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => goGem('Emerald', 'All', c.q)}
                      className="flex items-center gap-2.5 p-2.5 border border-[#E4E1E8] hover:border-[#00271E] bg-white text-left cursor-pointer"
                    >
                      <span
                        className={`w-7 h-7 rounded-full shrink-0 border border-black/10 ${c.swatchClass}`}
                      />
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[#00271E] truncate">{c.name}</p>
                        <p className="text-[10.5px] text-[#6B736F] truncate">{c.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => goGem('Emerald')}
                className="w-full py-3 px-4 bg-[#06291E] hover:bg-[#0D3A2C] text-white text-[11px] font-bold tracking-[0.11em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[42px]"
              >
                <span>Explore All {gemstones.length.toLocaleString()} Zambian Emeralds</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* 3. FINE EMERALD JEWELRY */}
          {activeCategory === 'jewelry' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    label: 'Emerald Rings',
                    image: heroZambianBotanical,
                    onClick: () => goJewelry('Engagement Rings', false),
                  },
                  {
                    label: 'Emerald Earrings',
                    image: submenuDropEarrings,
                    onClick: () => goJewelry('Earrings', false),
                  },
                  {
                    label: 'Emerald Pendants',
                    image: submenuPendant,
                    onClick: () => goJewelry('Necklaces', false),
                  },
                  {
                    label: 'Emerald Bracelets',
                    image: submenuTennisBracelet,
                    onClick: () => goJewelry('Bracelets', false),
                  },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={card.onClick}
                    className="group border border-[#E4E1E8] hover:border-[#00271E] bg-white overflow-hidden text-left transition-colors cursor-pointer"
                  >
                    <div className="aspect-[16/11] w-full overflow-hidden bg-[#0E1E19]">
                      <img
                        src={card.image}
                        alt={card.label}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    </div>
                    <p className="py-2 px-2 text-center text-[12px] font-medium text-[#00271E]">
                      {card.label}
                    </p>
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[#ECEAEF] grid grid-cols-2 gap-y-2.5 gap-x-3">
                <button
                  type="button"
                  onClick={() => goGem('Emerald', 'All', 'Kagem')}
                  className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                >
                  <Gem className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                  <span>Kagem Vault</span>
                </button>
                <button
                  type="button"
                  onClick={() => goGem('Emerald', 'All', 'No Oil')}
                  className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                  <span>No-Oil Creations</span>
                </button>
                <button
                  type="button"
                  onClick={() => goJewelry('Wedding Bands', false)}
                  className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                >
                  <InfinityIcon className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                  <span>Emerald Bands</span>
                </button>
                <button
                  type="button"
                  onClick={() => goJewelry('All', false)}
                  className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                  <span>High Jewelry</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => goJewelry('All', false)}
                className="w-full py-3 px-4 bg-[#06291E] hover:bg-[#0D3A2C] text-white text-[11px] font-bold tracking-[0.11em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[42px]"
              >
                <span>Explore All Emerald Jewelry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* 4. BESPOKE COMMISSIONS */}
          {activeCategory === 'bespoke' && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    label: 'Bespoke Emerald Rings',
                    image: heroZambianBotanical,
                    onClick: () => goSettings('ring'),
                  },
                  {
                    label: 'Heirloom Atelier',
                    image: heroZambianAtelier,
                    onClick: () => goNav('bespoke'),
                  },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={card.onClick}
                    className="group border border-[#E4E1E8] hover:border-[#00271E] bg-white overflow-hidden text-left transition-colors cursor-pointer"
                  >
                    <div className="aspect-[16/11] w-full overflow-hidden bg-[#0E1E19]">
                      <img
                        src={card.image}
                        alt={card.label}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="py-2 px-2 text-center text-[12px] font-medium text-[#00271E]">
                      {card.label}
                    </p>
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[#ECEAEF] grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#8B6D38] mb-2">
                    The Process
                  </p>
                  <ul className="space-y-2">
                    <li>
                      <button
                        type="button"
                        onClick={() => goGem('Emerald')}
                        className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                      >
                        <Gem className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                        <span>1. Emerald Curation</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => goNav('bespoke')}
                        className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                      >
                        <PenTool className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                        <span>2. 3D CAD Sketch</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => goSettings('ring')}
                        className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                        <span>3. Master Setting</span>
                      </button>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#8B6D38] mb-2">
                    Alloys &amp; Craft
                  </p>
                  <ul className="space-y-2">
                    <li>
                      <button
                        type="button"
                        onClick={() => goSettings('ring')}
                        className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                        <span>Platinum 950</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => goSettings('ring')}
                        className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                      >
                        <Crown className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                        <span>18K Yellow Gold</span>
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => goNav('bespoke')}
                        className="inline-flex items-center gap-2 text-[12.5px] text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                        <span>Consult Atelier</span>
                      </button>
                    </li>
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => goNav('bespoke')}
                className="w-full py-3 px-4 bg-[#06291E] hover:bg-[#0D3A2C] text-white text-[11px] font-bold tracking-[0.11em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[42px]"
              >
                <span>Start Bespoke Commission</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* 5. CURATED GIFTING */}
          {activeCategory === 'gifts' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => goJewelry('All', true)}
                  className="flex items-center gap-2 px-3 py-2.5 border border-[#E4E1E8] hover:border-[#00271E] bg-white text-[12.5px] font-medium text-[#00271E] cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                  <span>Anniversaries</span>
                </button>
                <button
                  type="button"
                  onClick={() => goJewelry('Engagement Rings', true)}
                  className="flex items-center gap-2 px-3 py-2.5 border border-[#E4E1E8] hover:border-[#00271E] bg-white text-[12.5px] font-medium text-[#00271E] cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                  <span>Milestones</span>
                </button>
                <button
                  type="button"
                  onClick={() => goJewelry('Earrings', true)}
                  className="flex items-center gap-2 px-3 py-2.5 border border-[#E4E1E8] hover:border-[#00271E] bg-white text-[12.5px] font-medium text-[#00271E] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                  <span>Emerald Drops</span>
                </button>
                <button
                  type="button"
                  onClick={() => goJewelry('Necklaces', true)}
                  className="flex items-center gap-2 px-3 py-2.5 border border-[#E4E1E8] hover:border-[#00271E] bg-white text-[12.5px] font-medium text-[#00271E] cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-[#5C6661] shrink-0" />
                  <span>Emerald Pendants</span>
                </button>
              </div>

              <div className="pt-1">
                <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#8B6D38] mb-2">
                  Signature Zambian Emerald Cuts
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'May · Emerald Cut', img: shapeThumbs.emeraldCut, shape: 'Emerald Cut' },
                    { label: 'Oval Emeralds', img: shapeThumbs.oval, shape: 'Oval' },
                    { label: 'Cushion Emeralds', img: shapeThumbs.cushion, shape: 'Cushion' },
                    { label: 'Pear Drops', img: shapeThumbs.pear, shape: 'Pear' },
                  ].map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => goGem('Emerald', b.shape)}
                      className="flex items-center gap-2 px-2.5 py-2 border border-[#E4E1E8] hover:border-[#00271E] bg-white text-left cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-sm bg-white border border-[#EFEDF1] flex items-center justify-center p-0.5 shrink-0">
                        <img
                          src={b.img}
                          alt={b.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <span className="text-[12px] font-medium text-[#00271E] truncate">
                        {b.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => goJewelry('All', true)}
                className="w-full py-3 px-4 bg-[#06291E] hover:bg-[#0D3A2C] text-white text-[11px] font-bold tracking-[0.11em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[42px]"
              >
                <span>Explore All Emerald Gifts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
