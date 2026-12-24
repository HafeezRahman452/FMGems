import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  Gem,
  Gift,
  Globe,
  Heart,
  Infinity as InfinityIcon,
  Link2,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useStore, type CurrencyCode } from '../context/StoreContext';
import { type GemstoneType, type JewelryCategory } from '../data/catalog';
import heroZambianTravertine from '../assets/images/hero_zambian_sunlit_travertine_1798085695709.jpg';
import heroZambianMarble from '../assets/images/hero_zambian_marble_vault_1798085697387.jpg';
import heroZambianBotanical from '../assets/images/hero_zambian_botanical_emerald_1798085698577.jpg';
import heroZambianAtelier from '../assets/images/hero_zambian_atelier_walnut_1798085698890.jpg';
import ringModelSolitaire from '../assets/images/ring_model_solitaire_sunlit_1798083206683.jpg';
import ringModelHalo from '../assets/images/ring_model_halo_garden_1798083207521.jpg';
import ringModelThreestone from '../assets/images/ring_model_threestone_parisian_1798083208537.jpg';
import submenuDropEarrings from '../assets/images/submenu_emerald_drop_earrings_1798086763674.jpg';
import submenuPendant from '../assets/images/submenu_emerald_pendant_necklace_1798086764851.jpg';
import submenuTennisBracelet from '../assets/images/submenu_emerald_tennis_bracelet_1798086765506.jpg';
import apptVirtualCallImg from '../assets/images/appt_hero_virtual_call_1797421270508.jpg';
import apptSalonDisplayImg from '../assets/images/appt_salon_display_1797421271767.jpg';
import type { SettingKind } from '../data/settingsCatalog';
import { BrandEmblem, type ActivePage } from './Navbar';

export type MobileAccordionKey =
  | 'engagement'
  | 'gemstones'
  | 'jewelry'
  | 'bespoke'
  | 'gifts';

interface MobileMenuDrawerProps {
  open: boolean;
  initialSection: MobileAccordionKey;
  bagCount: number;
  onClose: () => void;
  onNavigate: (page: ActivePage) => void;
  onOpenSearch: (query?: string) => void;
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string, search?: string) => void;
  onFilterJewelry: (category: JewelryCategory | 'All', isGifts?: boolean) => void;
  onOpenSettingsKind: (kind: SettingKind) => void;
}

const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'AED', 'PKR'];

interface VisualTile {
  label: string;
  image: string;
  isStudio?: boolean;
  portrait?: boolean;
  onClick: () => void;
}

interface ColumnLink {
  label: string;
  icon: 'gem' | 'circle' | 'infinity' | 'link' | 'sparkle';
  onClick: () => void;
}

function renderSubIcon(icon: ColumnLink['icon']) {
  const cls = 'w-3.5 h-3.5 text-[#5C6661] shrink-0';
  switch (icon) {
    case 'gem':
      return <Gem className={cls} strokeWidth={1.65} />;
    case 'circle':
      return <Circle className={cls} strokeWidth={1.65} />;
    case 'infinity':
      return <InfinityIcon className={cls} strokeWidth={1.65} />;
    case 'link':
      return <Link2 className={cls} strokeWidth={1.65} />;
    case 'sparkle':
      return <Sparkles className={cls} strokeWidth={1.65} />;
  }
}

export function MobileMenuDrawer({
  open,
  initialSection,
  bagCount,
  onClose,
  onNavigate,
  onOpenSearch,
  onFilterGemstone,
  onFilterJewelry,
  onOpenSettingsKind,
}: MobileMenuDrawerProps) {
  const { currency, setCurrency, gemstones } = useStore();
  const [expanded, setExpanded] = useState<MobileAccordionKey | null>(initialSection);
  const [quickQuery, setQuickQuery] = useState('');
  const [currencyPickerOpen, setCurrencyPickerOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setExpanded(initialSection);
    }
  }, [open, initialSection]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open, onClose]);

  if (!open) return null;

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

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    onClose();
    onOpenSearch(trimmed);
    setQuickQuery('');
  };

  const toggleSection = (key: MobileAccordionKey) => {
    setExpanded((prev) => (prev === key ? null : key));
  };

  const sections: {
    key: MobileAccordionKey;
    label: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    visualHeading: string;
    visualTiles: VisualTile[];
    leftColumn?: { heading: string; links: ColumnLink[] };
    rightColumn?: { heading: string; links: ColumnLink[] };
    exploreLabel: string;
    onExplore: () => void;
  }[] = [
    {
      key: 'engagement',
      label: 'Engagement & Bridal',
      Icon: Heart,
      visualHeading: 'Emerald Engagement Rings',
      visualTiles: [
        {
          label: 'Kagem Solitaires',
          image: ringModelSolitaire,
          portrait: true,
          onClick: () => goJewelry('Engagement Rings', false),
        },
        {
          label: 'Emerald Halos',
          image: ringModelHalo,
          portrait: true,
          onClick: () => goJewelry('Engagement Rings', false),
        },
        {
          label: 'Three-Stone Rings',
          image: ringModelThreestone,
          portrait: true,
          onClick: () => goJewelry('Engagement Rings', false),
        },
        {
          label: 'Bespoke Settings',
          image: heroZambianAtelier,
          onClick: () => goSettings('ring'),
        },
      ],
      leftColumn: {
        heading: 'By Zambian Cut',
        links: [
          { label: 'Emerald Cut', icon: 'gem', onClick: () => goGem('Emerald', 'Emerald Cut') },
          { label: 'Oval Cut', icon: 'gem', onClick: () => goGem('Emerald', 'Oval') },
          { label: 'Cushion Cut', icon: 'gem', onClick: () => goGem('Emerald', 'Cushion') },
          { label: 'Asscher Cut', icon: 'gem', onClick: () => goGem('Emerald', 'Asscher') },
        ],
      },
      rightColumn: {
        heading: 'Wedding Bands',
        links: [
          {
            label: 'Emerald Eternity',
            icon: 'infinity',
            onClick: () => goJewelry('Wedding Bands', false),
          },
          {
            label: 'Alternating Bands',
            icon: 'circle',
            onClick: () => goJewelry('Wedding Bands', false),
          },
          {
            label: 'Bridal Suites',
            icon: 'link',
            onClick: () => goJewelry('Engagement Rings', false),
          },
          {
            label: 'Custom Ring',
            icon: 'sparkle',
            onClick: () => goSettings('ring'),
          },
        ],
      },
      exploreLabel: 'Explore All Emerald Bridal',
      onExplore: () => goSettings('ring'),
    },
    {
      key: 'gemstones',
      label: 'Zambian Emeralds',
      Icon: Gem,
      visualHeading: 'Direct Vault Lots (G-1 – G-18)',
      visualTiles: [
        {
          label: 'All Vault Lots (621)',
          image: '/assets/studio-emeralds/oval-cut.jpg',
          isStudio: true,
          onClick: () => goGem('Emerald', 'All', 'Lot G-'),
        },
        {
          label: 'Lot G-12 · Emerald',
          image: '/assets/studio-emeralds/emerald-cut.jpg',
          isStudio: true,
          onClick: () => goGem('Emerald', 'Emerald Cut', 'Lot G-12'),
        },
        {
          label: 'Lot G-17 · Pear',
          image: '/assets/studio-emeralds/pear-cut.jpg',
          isStudio: true,
          onClick: () => goGem('Emerald', 'Pear', 'Lot G-17'),
        },
        {
          label: 'Lot G-4 · Cushion',
          image: '/assets/studio-emeralds/cushion-cut.jpg',
          isStudio: true,
          onClick: () => goGem('Emerald', 'Cushion', 'Lot G-4'),
        },
      ],
      leftColumn: {
        heading: 'Clarity & Origin',
        links: [
          { label: 'No-Oil Untreated', icon: 'gem', onClick: () => goGem('Emerald', 'All', 'No Oil') },
          { label: 'Minor Oil Certified', icon: 'gem', onClick: () => goGem('Emerald', 'All', 'Minor') },
          { label: 'GIA Certified', icon: 'sparkle', onClick: () => goGem('Emerald', 'All', 'GIA') },
          { label: 'Gübelin Vault', icon: 'sparkle', onClick: () => goGem('Emerald', 'All', 'Gübelin') },
        ],
      },
      rightColumn: {
        heading: 'Shop by Cut',
        links: [
          { label: 'Emerald Cut', icon: 'sparkle', onClick: () => goGem('Emerald', 'Emerald Cut') },
          { label: 'Oval Cut', icon: 'sparkle', onClick: () => goGem('Emerald', 'Oval') },
          { label: 'Cushion Cut', icon: 'sparkle', onClick: () => goGem('Emerald', 'Cushion') },
          { label: 'Pear Cut', icon: 'sparkle', onClick: () => goGem('Emerald', 'Pear') },
        ],
      },
      exploreLabel: `Explore All ${gemstones.length.toLocaleString()} Zambian Emeralds`,
      onExplore: () => goGem('Emerald'),
    },
    {
      key: 'jewelry',
      label: 'Emerald Jewelry',
      Icon: Sparkles,
      visualHeading: 'Fine Emerald Jewelry',
      visualTiles: [
        {
          label: 'Pendants',
          image: submenuPendant,
          onClick: () => goJewelry('Necklaces', false),
        },
        {
          label: 'Earrings',
          image: submenuDropEarrings,
          onClick: () => goJewelry('Earrings', false),
        },
        {
          label: 'Bracelets',
          image: submenuTennisBracelet,
          onClick: () => goJewelry('Bracelets', false),
        },
        {
          label: 'Emerald Rings',
          image: heroZambianBotanical,
          onClick: () => goJewelry('Engagement Rings', false),
        },
      ],
      leftColumn: {
        heading: 'Custom Settings',
        links: [
          { label: 'Ring Settings', icon: 'circle', onClick: () => goSettings('ring') },
          { label: 'Pendant Settings', icon: 'gem', onClick: () => goSettings('pendant') },
          { label: 'Bracelet Settings', icon: 'link', onClick: () => goSettings('bracelet') },
        ],
      },
      rightColumn: {
        heading: 'Collections',
        links: [
          { label: 'High Jewelry', icon: 'sparkle', onClick: () => goJewelry('All', false) },
          { label: 'Wedding Bands', icon: 'infinity', onClick: () => goJewelry('Wedding Bands', false) },
          { label: 'Ready to Ship', icon: 'gem', onClick: () => goJewelry('All', false) },
        ],
      },
      exploreLabel: 'Explore All Emerald Jewelry',
      onExplore: () => goJewelry('All', false),
    },
    {
      key: 'bespoke',
      label: 'Bespoke',
      Icon: Compass,
      visualHeading: 'Atelier Services',
      visualTiles: [
        {
          label: 'Virtual Viewing',
          image: apptVirtualCallImg,
          onClick: () => goNav('bespoke'),
        },
        {
          label: 'Private Salon',
          image: apptSalonDisplayImg,
          onClick: () => goNav('bespoke'),
        },
        {
          label: 'Custom Ring',
          image: heroZambianBotanical,
          onClick: () => goSettings('ring'),
        },
        {
          label: 'Master Bench',
          image: heroZambianAtelier,
          onClick: () => goNav('bespoke'),
        },
      ],
      exploreLabel: 'Book Private Bespoke Appointment',
      onExplore: () => goNav('bespoke'),
    },
    {
      key: 'gifts',
      label: 'Gifts',
      Icon: Gift,
      visualHeading: 'Curated Emerald Gifts',
      visualTiles: [
        {
          label: 'Emerald Pendants',
          image: submenuPendant,
          onClick: () => goJewelry('Necklaces', true),
        },
        {
          label: 'Emerald Drops',
          image: submenuDropEarrings,
          onClick: () => goJewelry('Earrings', true),
        },
        {
          label: 'No-Oil Vault',
          image: heroZambianMarble,
          onClick: () => goGem('Emerald', 'All', 'No Oil'),
        },
        {
          label: 'Heirloom Classics',
          image: heroZambianTravertine,
          portrait: true,
          onClick: () => goJewelry('All', true),
        },
      ],
      exploreLabel: 'Explore All Emerald Gifts',
      onExplore: () => goJewelry('All', true),
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
      className="lg:hidden fixed inset-0 z-50 bg-white flex flex-col overflow-hidden"
    >
      <div className="bg-[#00271E] text-white text-[10.5px] tracking-[0.07em] shrink-0">
        <div className="px-4 h-9 flex items-center justify-between gap-2">
          <p className="truncate font-semibold uppercase">
            Insured Delivery · GIA &amp; AGL Certified Zambian Emeralds
          </p>
          <button
            type="button"
            onClick={() => goNav('bespoke')}
            className="underline underline-offset-4 text-white hover:text-[#FFD799] font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            Book Viewing
          </button>
        </div>
      </div>

      <div className="px-4 h-[64px] flex items-center justify-between gap-3 bg-white shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#E8ECEA] hover:bg-[#DCE2DF] text-[#00271E] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={() => goNav('home')}
          className="inline-flex items-center gap-2.5 text-left cursor-pointer"
        >
          <BrandEmblem size={26} />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[21px] font-medium tracking-[0.02em] text-[#00271E] whitespace-nowrap">
              FM Gems
            </span>
            <span className="text-[8.5px] tracking-[0.2em] uppercase text-[#9B7846] mt-0.5 whitespace-nowrap">
              Zambian Emeralds
            </span>
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0 text-[#00271E]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSearch('');
            }}
            aria-label="Open vault search"
            className="inline-flex items-center justify-center w-9 h-9 hover:bg-[#F3F2F6] rounded-full transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => goNav('cart')}
            aria-label={`Shopping cart with ${bagCount} items`}
            className="inline-flex items-center gap-1 px-1.5 py-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.8} />
            <span className="font-mono text-xs font-semibold tabular-nums">{bagCount}</span>
          </button>
        </div>
      </div>

      <div className="px-4 pb-3.5 border-b border-[#E6E4EA] bg-white shrink-0">
        <form
          onSubmit={handleQuickSearchSubmit}
          className="flex items-center gap-2.5 bg-[#FAF9FD] border border-[#D8D5DF] focus-within:border-[#00271E] focus-within:bg-white rounded-md px-3.5 h-11 transition-colors"
        >
          <Search className="w-4 h-4 text-[#6B736F] shrink-0" strokeWidth={1.8} />
          <input
            type="text"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Search Kagem, Kafubu, no-oil, cut, or GIA #..."
            aria-label="Search Zambian emerald, mine, cut, or GIA certificate number"
            className="flex-1 bg-transparent text-[13.5px] text-[#00271E] placeholder:text-[#78807C] focus:outline-none min-w-0"
          />
          {quickQuery.trim().length > 0 && (
            <button
              type="submit"
              className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#00271E] px-2 py-1 cursor-pointer"
            >
              Go
            </button>
          )}
        </form>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain bg-[#FAF9FC]">
        <div className="bg-white divide-y divide-[#ECEAEF] border-b border-[#E6E4EA]">
          {sections.map((section) => {
            const isOpen = expanded === section.key;
            const SectionIcon = section.Icon;
            return (
              <div key={section.key}>
                <button
                  type="button"
                  onClick={() => toggleSection(section.key)}
                  aria-expanded={isOpen}
                  className={`w-full px-4 py-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer min-h-[54px] ${
                    isOpen ? 'bg-[#FAF9FC]' : 'bg-white hover:bg-[#FAF9FC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <SectionIcon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        isOpen ? 'text-[#00271E]' : 'text-[#8B6D38]'
                      }`}
                      strokeWidth={1.65}
                    />
                    <span className="font-serif text-[17.5px] font-medium text-[#00271E]">
                      {section.label}
                    </span>
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#00271E] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#6B736F] shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-5 pt-2 bg-white space-y-4">
                    <div>
                      <p className="text-[10.5px] font-bold tracking-[0.12em] uppercase text-[#8B6D38] mb-2.5">
                        {section.visualHeading}
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {section.visualTiles.map((tile) => (
                          <button
                            key={tile.label}
                            type="button"
                            onClick={tile.onClick}
                            className="flex items-center gap-2.5 p-2 bg-white border border-[#E4E1E8] hover:border-[#00271E] active:border-[#00271E] rounded-sm text-left transition-colors cursor-pointer min-h-[58px]"
                          >
                            <div
                              className={`w-12 h-12 rounded-[3px] overflow-hidden shrink-0 flex items-center justify-center ${
                                tile.isStudio
                                  ? 'bg-white border border-[#EFEDF1] p-0.5'
                                  : 'bg-[#0E1E19]'
                              }`}
                            >
                              <img
                                src={tile.image}
                                alt={tile.label}
                                referrerPolicy="no-referrer"
                                decoding="async"
                                className={
                                  tile.isStudio
                                    ? 'w-full h-full object-contain'
                                    : `w-full h-full object-cover ${
                                        tile.portrait ? 'object-top' : 'object-center'
                                      }`
                                }
                              />
                            </div>
                            <span className="text-[12.5px] font-medium text-[#00271E] leading-tight">
                              {tile.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {section.leftColumn && section.rightColumn && (
                      <div className="pt-3 border-t border-[#ECEAEF] grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#8B6D38] mb-2.5">
                            {section.leftColumn.heading}
                          </p>
                          <ul className="space-y-2.5">
                            {section.leftColumn.links.map((link) => (
                              <li key={link.label}>
                                <button
                                  type="button"
                                  onClick={link.onClick}
                                  className="inline-flex items-center gap-2 text-[13px] text-[#2B3330] hover:text-[#00271E] text-left cursor-pointer"
                                >
                                  {renderSubIcon(link.icon)}
                                  <span>{link.label}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#8B6D38] mb-2.5">
                            {section.rightColumn.heading}
                          </p>
                          <ul className="space-y-2.5">
                            {section.rightColumn.links.map((link) => (
                              <li key={link.label}>
                                <button
                                  type="button"
                                  onClick={link.onClick}
                                  className="inline-flex items-center gap-2 text-[13px] text-[#2B3330] hover:text-[#00271E] text-left cursor-pointer"
                                >
                                  {renderSubIcon(link.icon)}
                                  <span>{link.label}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={section.onExplore}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white border border-[#DEDCE2] hover:border-[#00271E] text-[#00271E] text-[12.5px] font-semibold rounded-sm transition-colors cursor-pointer min-h-[42px]"
                    >
                      <span>{section.exploreLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="p-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => goNav('bespoke')}
              className="flex items-center gap-2.5 px-3.5 py-3 bg-white border border-[#DEDCE2] hover:border-[#00271E] text-[#00271E] text-[13px] font-medium rounded-sm cursor-pointer min-h-[44px]"
            >
              <Calendar className="w-4 h-4 text-[#5C6661] shrink-0" strokeWidth={1.7} />
              <span className="truncate">Appointments</span>
            </button>

            <button
              type="button"
              onClick={() => goNav('journal')}
              className="flex items-center gap-2.5 px-3.5 py-3 bg-white border border-[#DEDCE2] hover:border-[#00271E] text-[#00271E] text-[13px] font-medium rounded-sm cursor-pointer min-h-[44px]"
            >
              <BookOpen className="w-4 h-4 text-[#5C6661] shrink-0" strokeWidth={1.7} />
              <span className="truncate">The Journal</span>
            </button>

            <button
              type="button"
              onClick={() => goNav('account')}
              className="flex items-center gap-2.5 px-3.5 py-3 bg-white border border-[#DEDCE2] hover:border-[#00271E] text-[#00271E] text-[13px] font-medium rounded-sm cursor-pointer min-h-[44px]"
            >
              <User className="w-4 h-4 text-[#5C6661] shrink-0" strokeWidth={1.7} />
              <span className="truncate">Account</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrencyPickerOpen((prev) => !prev)}
              className={`flex items-center justify-between gap-2 px-3.5 py-3 bg-white border rounded-sm text-[13px] font-medium cursor-pointer min-h-[44px] ${
                currencyPickerOpen
                  ? 'border-[#00271E] text-[#00271E]'
                  : 'border-[#DEDCE2] text-[#00271E] hover:border-[#00271E]'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Globe className="w-4 h-4 text-[#8B6D38] shrink-0" strokeWidth={1.7} />
                <span className="truncate">{currency} · Region</span>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#6B736F] shrink-0 transition-transform ${
                  currencyPickerOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {currencyPickerOpen && (
            <div className="flex items-center gap-1.5 bg-white border border-[#DEDCE2] p-2 rounded-sm">
              {CURRENCIES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setCurrency(code);
                    setCurrencyPickerOpen(false);
                  }}
                  className={`flex-1 py-2 text-xs font-mono font-semibold border transition-colors cursor-pointer ${
                    currency === code
                      ? 'bg-[#00271E] text-white border-[#00271E]'
                      : 'bg-[#FAF9FD] text-[#2F3033] border-[#E4E1E8] hover:border-[#00271E]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          )}

          <div className="bg-[#06291E] text-white px-4 py-4 rounded-sm flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#DFBE72]">
                Emerald Gemologist Concierge
              </p>
              <a
                href="tel:+12125751672"
                className="block font-mono text-[14px] font-semibold text-white mt-0.5 tabular-nums"
              >
                +1 (212) 575-1672
              </a>
            </div>
            <button
              type="button"
              onClick={() => goNav('bespoke')}
              className="px-4 py-2.5 bg-[#8E6D3B] hover:bg-[#A38148] text-white text-[11px] font-bold tracking-[0.1em] uppercase rounded-[2px] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              Book Call
            </button>
          </div>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => goNav('admin')}
              className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#765A2B] hover:text-[#00271E] underline underline-offset-4 py-1.5 cursor-pointer"
            >
              Admin Panel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
