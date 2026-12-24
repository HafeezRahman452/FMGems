import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  Circle,
  Compass,
  Crown,
  Droplet,
  Gem,
  Gift,
  Heart,
  Hexagon,
  Layers,
  Link2,
  Palette,
  RectangleVertical,
  ShieldCheck,
  Sparkles,
  Square,
  Star,
  Sun,
  Tag,
  Triangle,
  type LucideIcon,
} from 'lucide-react';
import {
  ATELIER_IMAGE,
  BRIDAL_EMERALD_HALO_IMAGE,
  BRIDAL_EMERALD_RING_IMAGE,
  BRIDAL_GEMSTONE_BANDS_IMAGE,
  BRIDAL_WEDDING_BANDS_IMAGE,
  DIFF_BESPOKE_COMMISSION_IMAGE,
  DIFF_BRIDAL_GUIDES_IMAGE,
  DIFF_CRAFTSMANSHIP_IMAGE,
  DIFF_ENGAGEMENT_COUPLE_IMAGE,
  DIFF_THREE_STAR_IMAGE,
  HERO_EMERALD_VAULT,
  HERO_IMAGE,
  JEWEL_EMERALD_BRACELET,
  JEWEL_EMERALD_EARRINGS,
  JEWEL_EMERALD_PENDANT,
  type GemstoneType,
  type JewelryCategory,
} from '../data/catalog';
import heirloomEmeraldImg from '../assets/images/heirloom_modest_emerald_1797328440671.jpg';
import apptVirtualCallImg from '../assets/images/appt_hero_virtual_call_1797421270508.jpg';
import apptSalonDisplayImg from '../assets/images/appt_salon_display_1797421271767.jpg';
import type { ActivePage } from './Navbar';
import type { SettingKind } from '../data/settingsCatalog';

const EMERALD_CUT_ROUND = '/assets/emeralds/emerald-round.png';
const EMERALD_CUT_OVAL = '/assets/emeralds/emerald-oval.png';
const EMERALD_CUT_CUSHION = '/assets/emeralds/emerald-cushion.png';
const EMERALD_CUT_EMERALD = '/assets/emeralds/emerald-emerald.png';
const EMERALD_CUT_PEAR = '/assets/emeralds/emerald-pear.png';
const EMERALD_CUT_MARQUISE = '/assets/emeralds/emerald-marquise.png';
const EMERALD_CUT_ASSCHER = '/assets/emeralds/emerald-asscher.png';
const EMERALD_CUT_RADIANT = '/assets/emeralds/emerald-radiant.png';

const HEIRLOOM_PENDANT_MODEL = '/images/heirloom_zambian_pendant_model.jpg';
const HEIRLOOM_EARRINGS_MODEL = '/images/heirloom_zambian_earrings_model.jpg';

export interface MegaMenuActions {
  onNavigate: (page: ActivePage) => void;
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string, search?: string) => void;
  onFilterJewelry: (category: JewelryCategory | 'All') => void;
  onFilterGifts: (category: JewelryCategory | 'All') => void;
  onOpenSettingsKind: (kind: SettingKind) => void;
  onOpenJournal: () => void;
}

interface MenuLinkItem {
  label: string;
  icon: LucideIcon;
  goldIcon?: boolean;
  onClick: () => void;
  previewTitle?: string;
  previewSubtitle?: string;
  previewImage?: string | { src: string };
}

const ALL_MEGA_MENU_IMAGES: string[] = Array.from(
  new Set(
    [
      HERO_IMAGE,
      HERO_EMERALD_VAULT,
      ATELIER_IMAGE,
      BRIDAL_EMERALD_HALO_IMAGE,
      BRIDAL_EMERALD_RING_IMAGE,
      BRIDAL_WEDDING_BANDS_IMAGE,
      BRIDAL_GEMSTONE_BANDS_IMAGE,
      DIFF_ENGAGEMENT_COUPLE_IMAGE,
      DIFF_BRIDAL_GUIDES_IMAGE,
      DIFF_CRAFTSMANSHIP_IMAGE,
      DIFF_THREE_STAR_IMAGE,
      DIFF_BESPOKE_COMMISSION_IMAGE,
      JEWEL_EMERALD_PENDANT,
      JEWEL_EMERALD_EARRINGS,
      JEWEL_EMERALD_BRACELET,
      HEIRLOOM_PENDANT_MODEL,
      HEIRLOOM_EARRINGS_MODEL,
      heirloomEmeraldImg,
      apptVirtualCallImg,
      apptSalonDisplayImg,
      EMERALD_CUT_ROUND,
      EMERALD_CUT_OVAL,
      EMERALD_CUT_CUSHION,
      EMERALD_CUT_EMERALD,
      EMERALD_CUT_PEAR,
      EMERALD_CUT_MARQUISE,
      EMERALD_CUT_ASSCHER,
      EMERALD_CUT_RADIANT,
    ].map((img: string | { src: string }) => (typeof img === 'string' ? img : img.src)),
  ),
);

function toImgUrl(img: string | { src: string }): string {
  return typeof img === 'string' ? img : img.src;
}

const preloadedImageCache = new Map<string, HTMLImageElement>();

export function preloadMegaMenuImages(): void {
  if (typeof window === 'undefined') return;
  for (const src of ALL_MEGA_MENU_IMAGES) {
    if (!src || preloadedImageCache.has(src)) continue;
    const img = new window.Image();
    img.decoding = 'async';
    img.src = src;
    preloadedImageCache.set(src, img);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  }
}

function isCutoutAsset(src: string | { src: string }): boolean {
  const s = typeof src === 'string' ? src : src?.src ?? '';
  return s.includes('/assets/emeralds/') || s.includes('/assets/gems/');
}

function InstantPreviewStage({
  images,
  activeSrc,
  alt,
  imgClassName = 'w-full h-full object-cover object-center',
  darkBackdrop = true,
}: {
  images: string[];
  activeSrc: string;
  alt: string;
  imgClassName?: string;
  darkBackdrop?: boolean;
}) {
  const normalizedActive =
    typeof activeSrc === 'string' ? activeSrc : (activeSrc as { src?: string })?.src ?? '';
  const uniqueImages = useMemo(() => {
    const set = new Set<string>(
      images.map((img) => (typeof img === 'string' ? img : (img as { src?: string })?.src ?? '')),
    );
    if (normalizedActive) set.add(normalizedActive);
    return Array.from(set).filter(Boolean);
  }, [images, normalizedActive]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {uniqueImages.map((src) => {
        const isActive = src === normalizedActive;
        const cutout = isCutoutAsset(src);
        return (
          <div
            key={src}
            aria-hidden={!isActive}
            className={`absolute inset-0 flex items-center justify-center ${
              cutout
                ? darkBackdrop
                  ? 'bg-[radial-gradient(circle_at_center,#103528_0%,#04140E_100%)] p-8'
                  : 'bg-[radial-gradient(circle_at_center,#FFFFFF_0%,#F1EEE7_100%)] p-6'
                : ''
            } ${isActive ? 'opacity-100 z-[2] visible' : 'opacity-0 z-0 invisible pointer-events-none'}`}
          >
            <img
              src={src}
              alt={isActive ? alt : ''}
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              className={
                cutout
                  ? 'w-full h-full object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.35)]'
                  : imgClassName
              }
            />
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 1. ZAMBIAN EMERALDS MEGA-MENU (4-Column Layout + Instant Stone Previews)
 * ============================================================================ */
export function GemstonesMegaMenu({ actions }: { actions: MegaMenuActions }) {
  const { onFilterGemstone, onOpenSettingsKind, onOpenJournal } = actions;

  const defaultPreview = {
    title: 'Certified Zambian Emeralds Vault',
    subtitle: 'Direct from Kagem, Kafubu, Kamakanga & Chantete mines with GIA, AGL & Gübelin reports.',
    image: HERO_EMERALD_VAULT,
    onAction: () => onFilterGemstone('Emerald'),
  };
  const [hovered, setHovered] = useState(defaultPreview);

  const zambianMines: MenuLinkItem[] = [
    {
      label: 'Kagem Mine (Lufwanyama)',
      icon: Crown,
      goldIcon: true,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Kagem'),
      previewTitle: 'Kagem Mine · Vivid Bluish-Green',
      previewSubtitle: 'World-renowned single-origin Zambian emeralds prized for extraordinary crystal clarity.',
      previewImage: EMERALD_CUT_EMERALD,
    },
    {
      label: 'Kafubu Emerald Belt',
      icon: Gem,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Kafubu'),
      previewTitle: 'Kafubu Belt · Sovereign Green',
      previewSubtitle: 'Deep saturated forest-green stones ethically mined along the Kafubu river basin.',
      previewImage: EMERALD_CUT_CUSHION,
    },
    {
      label: 'Kamakanga Mine',
      icon: Gem,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Kamakanga'),
      previewTitle: 'Kamakanga · No-Oil Collector Lots',
      previewSubtitle: 'Rare untreated Zambian crystals exhibiting velvet-rich depth and high transparency.',
      previewImage: EMERALD_CUT_OVAL,
    },
    {
      label: 'Chantete Mine',
      icon: Gem,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Chantete'),
      previewTitle: 'Chantete · Architectural Step Cuts',
      previewSubtitle: 'Precision-cut emerald and Asscher stones with exceptional daylight brilliance.',
      previewImage: EMERALD_CUT_ASSCHER,
    },
    {
      label: 'Grizzly Mine',
      icon: Gem,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Grizzly'),
      previewTitle: 'Grizzly Mine · Matched Pairs & Suites',
      previewSubtitle: 'Color-calibrated Zambian emeralds ideal for bespoke drops and three-stone rings.',
      previewImage: EMERALD_CUT_PEAR,
    },
    {
      label: 'Ndola Rural Deposits',
      icon: Gem,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Ndola'),
      previewTitle: 'Ndola Rural · Radiant & Marquise',
      previewSubtitle: 'Luminous vivid green Zambian emeralds cut for maximum scintillation.',
      previewImage: EMERALD_CUT_RADIANT,
    },
  ];

  const byShape: MenuLinkItem[] = [
    { label: 'Emerald Cut', icon: RectangleVertical, onClick: () => onFilterGemstone('Emerald', 'Emerald Cut'), previewTitle: 'Emerald Cut Zambian Emeralds', previewSubtitle: 'Architectural hall-of-mirrors step facets crafted for clarity.', previewImage: EMERALD_CUT_EMERALD },
    { label: 'Oval Cut', icon: Circle, onClick: () => onFilterGemstone('Emerald', 'Oval'), previewTitle: 'Oval Cut Zambian Emeralds', previewSubtitle: 'Elongated silhouette that maximizes face-up vivid green brilliance.', previewImage: EMERALD_CUT_OVAL },
    { label: 'Cushion Cut', icon: Square, onClick: () => onFilterGemstone('Emerald', 'Cushion'), previewTitle: 'Cushion Cut Zambian Emeralds', previewSubtitle: 'Pillow-soft corners revealing velvety Kagem saturation.', previewImage: EMERALD_CUT_CUSHION },
    { label: 'Round Cut', icon: Hexagon, onClick: () => onFilterGemstone('Emerald', 'Round'), previewTitle: 'Round Cut Zambian Emeralds', previewSubtitle: 'Rare precision-faceted round Zambian emeralds with lively fire.', previewImage: EMERALD_CUT_ROUND },
    { label: 'Pear Cut', icon: Droplet, onClick: () => onFilterGemstone('Emerald', 'Pear'), previewTitle: 'Pear Cut Zambian Emeralds', previewSubtitle: 'Graceful teardrop proportions suited for pendants and drop earrings.', previewImage: EMERALD_CUT_PEAR },
    { label: 'Marquise Cut', icon: Sparkles, onClick: () => onFilterGemstone('Emerald', 'Marquise'), previewTitle: 'Marquise Cut Zambian Emeralds', previewSubtitle: 'Regal navette form with commanding finger presence.', previewImage: EMERALD_CUT_MARQUISE },
    { label: 'Asscher Cut', icon: Layers, onClick: () => onFilterGemstone('Emerald', 'Asscher'), previewTitle: 'Asscher Cut Zambian Emeralds', previewSubtitle: 'Art Deco square step-cut showcasing loupe-clean crystal depth.', previewImage: EMERALD_CUT_ASSCHER },
    { label: 'Radiant Cut', icon: Sun, onClick: () => onFilterGemstone('Emerald', 'Radiant'), previewTitle: 'Radiant Cut Zambian Emeralds', previewSubtitle: 'Crisp cropped corners paired with 70-facet brilliant scintillation.', previewImage: EMERALD_CUT_RADIANT },
  ];

  const byClarityAndHue: MenuLinkItem[] = [
    { label: 'No-Oil Untreated Emeralds', icon: ShieldCheck, goldIcon: true, onClick: () => onFilterGemstone('Emerald', 'All', 'No Oil'), previewTitle: 'Untreated No-Oil Zambian Emeralds', previewSubtitle: 'Top 1% investment-grade crystals with zero clarity enhancement.', previewImage: HERO_EMERALD_VAULT },
    { label: 'Minor Cedar Oil Certified', icon: Droplet, onClick: () => onFilterGemstone('Emerald', 'All', 'Minor Oil'), previewTitle: 'Minor Oil Certified Emeralds', previewSubtitle: 'Traditional, lab-disclosed minor cedar oil for timeless durability.', previewImage: BRIDAL_EMERALD_RING_IMAGE },
    { label: 'Vivid Bluish-Green', icon: Palette, onClick: () => onFilterGemstone('Emerald', 'All', 'Vivid'), previewTitle: 'Signature Zambian Bluish-Green', previewSubtitle: 'The unmistakable iron-rich bluish-green tone exclusive to Zambia.', previewImage: EMERALD_CUT_EMERALD },
    { label: 'Deep Forest Green', icon: Palette, onClick: () => onFilterGemstone('Emerald', 'All', 'Forest'), previewTitle: 'Deep Forest Green Lots', previewSubtitle: 'Rich velvet-deep saturation with high natural transparency.', previewImage: EMERALD_CUT_CUSHION },
    { label: 'Matched Emerald Pairs', icon: Star, onClick: () => onFilterGemstone('Emerald', 'All', 'Pair'), previewTitle: 'Matched Zambian Emerald Pairs', previewSubtitle: 'Precision-calibrated pairs for bespoke earrings and side stones.', previewImage: JEWEL_EMERALD_EARRINGS },
  ];

  const byLabAndCarat: MenuLinkItem[] = [
    { label: 'GIA Origin Reports', icon: Award, onClick: () => onFilterGemstone('Emerald', 'All', 'GIA'), previewTitle: 'GIA Certified Zambian Emeralds', previewSubtitle: 'Full Gemological Institute of America origin and clarity reports.', previewImage: HERO_EMERALD_VAULT },
    { label: 'AGL Prestige Reports', icon: Award, onClick: () => onFilterGemstone('Emerald', 'All', 'AGL'), previewTitle: 'AGL Certified Zambian Emeralds', previewSubtitle: 'American Gemological Laboratories origin & enhancement certification.', previewImage: EMERALD_CUT_OVAL },
    { label: 'Gübelin Swiss Dossiers', icon: Crown, goldIcon: true, onClick: () => onFilterGemstone('Emerald', 'All', 'Gübelin'), previewTitle: 'Gübelin Certified Collector Stones', previewSubtitle: 'Swiss laboratory provenance reserved for museum-grade Zambian emeralds.', previewImage: EMERALD_CUT_ASSCHER },
    { label: 'Collector 3.00+ ct Vault', icon: Gem, goldIcon: true, onClick: () => onFilterGemstone('Emerald'), previewTitle: 'Heirloom 3.00+ ct Zambian Emeralds', previewSubtitle: 'Important collector stones ready for bespoke ring or pendant mounting.', previewImage: HERO_IMAGE },
    { label: 'Mount Into a Ring Setting', icon: Compass, onClick: () => onOpenSettingsKind('ring'), previewTitle: 'Bespoke Emerald Ring Atelier', previewSubtitle: 'Pair any loose Zambian emerald with platinum or 18K gold architecture.', previewImage: BRIDAL_EMERALD_HALO_IMAGE },
    { label: 'Zambian Emerald Journal', icon: Sparkles, onClick: onOpenJournal, previewTitle: 'Zambian Emerald Search Journal', previewSubtitle: 'Filter by carat, clarity, enhancement, and mine origin.', previewImage: ATELIER_IMAGE },
  ];

  const previewImages = useMemo(
    () =>
      [
        defaultPreview.image,
        ...zambianMines.map((i) => i.previewImage),
        ...byShape.map((i) => i.previewImage),
        ...byClarityAndHue.map((i) => i.previewImage),
        ...byLabAndCarat.map((i) => i.previewImage),
      ]
        .filter((img): img is string | { src: string } => Boolean(img))
        .map(toImgUrl),
    [],
  );

  const renderList = (items: MenuLinkItem[]) => (
    <ul className="space-y-2">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.label}>
            <button
              type="button"
              onMouseEnter={() =>
                setHovered({
                  title: item.previewTitle ?? item.label,
                  subtitle: item.previewSubtitle ?? defaultPreview.subtitle,
                  image: toImgUrl(item.previewImage ?? defaultPreview.image),
                  onAction: item.onClick,
                })
              }
              onClick={item.onClick}
              className="group flex items-center gap-2.5 text-[13px] text-[#2F3033] hover:text-[#00271E] transition-colors cursor-pointer text-left w-full"
            >
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  item.goldIcon ? 'text-[#8E6D3B]' : 'text-[#5C6661] group-hover:text-[#00271E]'
                }`}
                strokeWidth={1.65}
              />
              <span className="truncate">{item.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-8 py-7 grid grid-cols-12 gap-6">
      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Zambian Mine Provenance
        </p>
        {renderList(zambianMines)}
        <button
          type="button"
          onClick={() => onFilterGemstone('Emerald')}
          className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] hover:text-[#765A2B] cursor-pointer"
        >
          <span>View All 24 Zambian Emeralds</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="col-span-2 border-r border-[#EFEDF1] pr-4">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Shop by Cut
        </p>
        {renderList(byShape)}
      </div>

      <div className="col-span-2 border-r border-[#EFEDF1] pr-4">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Hue &amp; Treatment
        </p>
        {renderList(byClarityAndHue)}
      </div>

      <div className="col-span-2 border-r border-[#EFEDF1] pr-4">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Certification &amp; Vault
        </p>
        {renderList(byLabAndCarat)}
      </div>

      <div className="col-span-3 flex flex-col justify-between bg-[#081F17] text-white overflow-hidden">
        <div className="relative h-48 w-full">
          <InstantPreviewStage
            images={previewImages}
            activeSrc={hovered.image}
            alt={hovered.title}
            darkBackdrop
          />
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#DFBE72]">
              100% Natural Zambian Emeralds
            </p>
            <p className="font-serif text-lg font-medium text-white mt-1 leading-snug">
              {hovered.title}
            </p>
            <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{hovered.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={hovered.onAction}
            className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] uppercase text-[#DFBE72] hover:text-white cursor-pointer"
          >
            <span>Explore Selection</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. ENGAGEMENT & BRIDAL MEGA-MENU (100% Zambian Emerald Bridal)
 * ============================================================================ */
export function EngagementBridalMegaMenu({ actions }: { actions: MegaMenuActions }) {
  const { onNavigate, onFilterGemstone, onFilterJewelry, onOpenSettingsKind } = actions;

  const defaultPreview = {
    title: 'Zambian Emerald Engagement Rings',
    subtitle: 'Hand-forged in Platinum 950 and 18K Yellow Gold around single-origin Kagem emeralds.',
    image: HERO_IMAGE,
    onAction: () => onFilterJewelry('Engagement Rings'),
  };
  const [hovered, setHovered] = useState(defaultPreview);

  const ringStyles: MenuLinkItem[] = [
    { label: 'Kagem Solitaire Rings', icon: Circle, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Kagem Solitaire Emerald Rings', previewSubtitle: 'Architectural four-prong solitaires showcasing vivid Zambian green.', previewImage: BRIDAL_EMERALD_RING_IMAGE },
    { label: 'Emerald & Diamond Halo Rings', icon: Sparkles, goldIcon: true, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Zambian Emerald Halo Rings', previewSubtitle: 'Micro-pavé diamond halos framing rich cushion and oval emeralds.', previewImage: BRIDAL_EMERALD_HALO_IMAGE },
    { label: 'Three-Stone Baguette Rings', icon: Crown, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Three-Stone Baguette Suites', previewSubtitle: 'Step-cut Zambian emeralds flanked by tapered diamond baguettes.', previewImage: HERO_IMAGE },
    { label: 'Build Your Own Emerald Ring', icon: Compass, goldIcon: true, onClick: () => onOpenSettingsKind('ring'), previewTitle: '3-Step Custom Emerald Ring', previewSubtitle: 'Select your loose Zambian emerald and custom-forged setting.', previewImage: DIFF_BESPOKE_COMMISSION_IMAGE },
  ];

  const byCut: MenuLinkItem[] = [
    { label: 'Emerald Cut Rings', icon: RectangleVertical, onClick: () => onFilterGemstone('Emerald', 'Emerald Cut'), previewTitle: 'Emerald Cut Zambian Rings', previewSubtitle: 'Classic step-cut geometry with timeless elegance.', previewImage: EMERALD_CUT_EMERALD },
    { label: 'Oval Emerald Rings', icon: Circle, onClick: () => onFilterGemstone('Emerald', 'Oval'), previewTitle: 'Oval Zambian Emerald Rings', previewSubtitle: 'Graceful elongated brilliance for modern bridal silhouettes.', previewImage: EMERALD_CUT_OVAL },
    { label: 'Cushion Emerald Rings', icon: Square, onClick: () => onFilterGemstone('Emerald', 'Cushion'), previewTitle: 'Cushion Zambian Emerald Rings', previewSubtitle: 'Romantic pillow-cut facets rich with Kafubu depth.', previewImage: EMERALD_CUT_CUSHION },
    { label: 'Pear & Asscher Rings', icon: Droplet, onClick: () => onFilterGemstone('Emerald', 'Pear'), previewTitle: 'Pear & Asscher Bridal Emeralds', previewSubtitle: 'Distinctive silhouettes crafted for discerning collectors.', previewImage: EMERALD_CUT_PEAR },
  ];

  const weddingBands: MenuLinkItem[] = [
    { label: 'Emerald Eternity Bands', icon: Heart, onClick: () => onFilterJewelry('Wedding Bands'), previewTitle: 'Zambian Emerald Eternity Bands', previewSubtitle: 'Seamless channel and French-cut Zambian emerald eternity rings.', previewImage: BRIDAL_GEMSTONE_BANDS_IMAGE },
    { label: 'Alternating Emerald & Diamond Bands', icon: Sparkles, onClick: () => onFilterJewelry('Wedding Bands'), previewTitle: 'Alternating Emerald Wedding Bands', previewSubtitle: 'Calibrated Kafubu emeralds paired with F-G VVS diamonds.', previewImage: BRIDAL_WEDDING_BANDS_IMAGE },
    { label: 'Matched Bridal Suites', icon: Crown, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Matched Emerald Bridal Suites', previewSubtitle: 'Coordinated engagement rings and stackable emerald bands.', previewImage: DIFF_ENGAGEMENT_COUPLE_IMAGE },
    { label: 'Book a Bridal Viewing', icon: Calendar, onClick: () => onNavigate('bespoke'), previewTitle: 'Private Bridal Salon Appointment', previewSubtitle: 'Inspect loose Zambian emeralds in person or via live HD video.', previewImage: apptSalonDisplayImg },
  ];

  const previewImages = useMemo(
    () =>
      [
        defaultPreview.image,
        ...ringStyles.map((i) => i.previewImage),
        ...byCut.map((i) => i.previewImage),
        ...weddingBands.map((i) => i.previewImage),
      ]
        .filter((img): img is string | { src: string } => Boolean(img))
        .map(toImgUrl),
    [],
  );

  const renderList = (items: MenuLinkItem[]) => (
    <ul className="space-y-2.5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.label}>
            <button
              type="button"
              onMouseEnter={() =>
                setHovered({
                  title: item.previewTitle ?? item.label,
                  subtitle: item.previewSubtitle ?? defaultPreview.subtitle,
                  image: toImgUrl(item.previewImage ?? defaultPreview.image),
                  onAction: item.onClick,
                })
              }
              onClick={item.onClick}
              className="group flex items-center gap-2.5 text-[13px] text-[#2F3033] hover:text-[#00271E] transition-colors cursor-pointer text-left w-full"
            >
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  item.goldIcon ? 'text-[#8E6D3B]' : 'text-[#5C6661] group-hover:text-[#00271E]'
                }`}
                strokeWidth={1.65}
              />
              <span>{item.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-8 py-7 grid grid-cols-12 gap-6">
      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Emerald Engagement Rings
        </p>
        {renderList(ringStyles)}
      </div>

      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Shop by Zambian Cut
        </p>
        {renderList(byCut)}
      </div>

      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Wedding Bands &amp; Salon
        </p>
        {renderList(weddingBands)}
      </div>

      <div className="col-span-3 flex flex-col justify-between bg-[#081F17] text-white overflow-hidden">
        <div className="relative h-48 w-full">
          <InstantPreviewStage
            images={previewImages}
            activeSrc={hovered.image}
            alt={hovered.title}
            darkBackdrop
          />
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#DFBE72]">
              Zambian Emerald Bridal
            </p>
            <p className="font-serif text-lg font-medium text-white mt-1 leading-snug">
              {hovered.title}
            </p>
            <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{hovered.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={hovered.onAction}
            className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] uppercase text-[#DFBE72] hover:text-white cursor-pointer"
          >
            <span>Explore Bridal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. FINE JEWELRY MEGA-MENU (100% Zambian Emerald High Jewelry)
 * ============================================================================ */
export function JewelryMegaMenu({ actions }: { actions: MegaMenuActions }) {
  const { onFilterJewelry, onFilterGemstone, onOpenSettingsKind, onNavigate } = actions;

  const defaultPreview = {
    title: 'Zambian Emerald High Jewelry',
    subtitle: 'Architectural rings, matched drop earrings, halo pendants, and platinum tennis bracelets.',
    image: JEWEL_EMERALD_EARRINGS,
    onAction: () => onFilterJewelry('All'),
  };
  const [hovered, setHovered] = useState(defaultPreview);

  const categories: MenuLinkItem[] = [
    { label: 'Emerald Engagement & Cocktail Rings', icon: Circle, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Zambian Emerald Rings', previewSubtitle: 'Step-cut and cushion Zambian emeralds mounted in Platinum 950 & 18K gold.', previewImage: HERO_IMAGE },
    { label: 'Emerald Drop & Stud Earrings', icon: Sparkles, onClick: () => onFilterJewelry('Earrings'), previewTitle: 'Matched Zambian Emerald Earrings', previewSubtitle: 'Color-calibrated pear and octagon drops hand-set by master bench jewelers.', previewImage: JEWEL_EMERALD_EARRINGS },
    { label: 'Emerald Pendants & Necklaces', icon: Award, onClick: () => onFilterJewelry('Necklaces'), previewTitle: 'Zambian Emerald Pendants', previewSubtitle: 'Luminous Kafubu and Kagem emeralds suspended in sculpted bezels and halos.', previewImage: JEWEL_EMERALD_PENDANT },
    { label: 'Emerald Tennis Bracelets', icon: Link2, onClick: () => onFilterJewelry('Bracelets'), previewTitle: 'Zambian Emerald Bracelets', previewSubtitle: 'Precision-calibrated octagon emerald lines crafted in solid platinum.', previewImage: JEWEL_EMERALD_BRACELET },
    { label: 'Emerald Wedding & Eternity Bands', icon: Heart, onClick: () => onFilterJewelry('Wedding Bands'), previewTitle: 'Zambian Emerald Eternity Bands', previewSubtitle: 'Seamless channel-set and pavé bands forged for daily heirloom wear.', previewImage: BRIDAL_GEMSTONE_BANDS_IMAGE },
  ];

  const customSettings: MenuLinkItem[] = [
    { label: 'Custom Ring Settings', icon: Compass, onClick: () => onOpenSettingsKind('ring'), previewTitle: 'Custom Emerald Ring Settings', previewSubtitle: 'Start with a handcrafted ring architecture and choose your Zambian emerald.', previewImage: BRIDAL_EMERALD_HALO_IMAGE },
    { label: 'Custom Pendant Settings', icon: Triangle, onClick: () => onOpenSettingsKind('pendant'), previewTitle: 'Custom Emerald Pendant Settings', previewSubtitle: 'Pair a loose Kagem or Kafubu emerald with a solitaire or halo pendant.', previewImage: HEIRLOOM_PENDANT_MODEL },
    { label: 'Custom Bracelet Settings', icon: Link2, onClick: () => onOpenSettingsKind('bracelet'), previewTitle: 'Custom Emerald Bracelet Settings', previewSubtitle: 'Bespoke line and solitaire bracelets calibrated to your wrist.', previewImage: JEWEL_EMERALD_BRACELET },
    { label: 'Private Atelier Commissions', icon: Crown, goldIcon: true, onClick: () => onNavigate('bespoke'), previewTitle: 'Bespoke High Jewelry Atelier', previewSubtitle: 'Commission one-of-one parures directly with our master gemologists.', previewImage: DIFF_CRAFTSMANSHIP_IMAGE },
  ];

  const collections: MenuLinkItem[] = [
    { label: 'Kagem Royal Vault', icon: Crown, goldIcon: true, onClick: () => onFilterGemstone('Emerald', 'All', 'Kagem'), previewTitle: 'Kagem Royal Vault', previewSubtitle: 'Top-tier single-origin Zambian emeralds with GIA & Gübelin dossiers.', previewImage: heirloomEmeraldImg },
    { label: 'No-Oil Collector Jewelry', icon: ShieldCheck, onClick: () => onFilterGemstone('Emerald', 'All', 'No Oil'), previewTitle: 'No-Oil Zambian Creations', previewSubtitle: 'Untreated Zambian emeralds reserved for museum-grade acquisitions.', previewImage: HERO_EMERALD_VAULT },
    { label: 'Editorial Drop Parures', icon: Sparkles, onClick: () => onFilterJewelry('Earrings'), previewTitle: 'Editorial Emerald Drops', previewSubtitle: 'Matched Zambian pear drops cut for extraordinary daylight fire.', previewImage: HEIRLOOM_EARRINGS_MODEL },
    { label: 'View All Fine Jewelry (12)', icon: Tag, onClick: () => onFilterJewelry('All'), previewTitle: 'Complete Zambian Emerald Collection', previewSubtitle: 'Explore all 12 ready-to-ship and made-to-order creations.', previewImage: DIFF_THREE_STAR_IMAGE },
  ];

  const previewImages = useMemo(
    () =>
      [
        defaultPreview.image,
        ...categories.map((i) => i.previewImage),
        ...customSettings.map((i) => i.previewImage),
        ...collections.map((i) => i.previewImage),
      ]
        .filter((img): img is string | { src: string } => Boolean(img))
        .map(toImgUrl),
    [],
  );

  const renderList = (items: MenuLinkItem[]) => (
    <ul className="space-y-2.5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.label}>
            <button
              type="button"
              onMouseEnter={() =>
                setHovered({
                  title: item.previewTitle ?? item.label,
                  subtitle: item.previewSubtitle ?? defaultPreview.subtitle,
                  image: toImgUrl(item.previewImage ?? defaultPreview.image),
                  onAction: item.onClick,
                })
              }
              onClick={item.onClick}
              className="group flex items-center gap-2.5 text-[13px] text-[#2F3033] hover:text-[#00271E] transition-colors cursor-pointer text-left w-full"
            >
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  item.goldIcon ? 'text-[#8E6D3B]' : 'text-[#5C6661] group-hover:text-[#00271E]'
                }`}
                strokeWidth={1.65}
              />
              <span>{item.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-8 py-7 grid grid-cols-12 gap-6">
      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Emerald Jewelry Categories
        </p>
        {renderList(categories)}
      </div>

      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Create Your Own
        </p>
        {renderList(customSettings)}
      </div>

      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Curated Suites
        </p>
        {renderList(collections)}
      </div>

      <div className="col-span-3 flex flex-col justify-between bg-[#081F17] text-white overflow-hidden">
        <div className="relative h-48 w-full">
          <InstantPreviewStage
            images={previewImages}
            activeSrc={hovered.image}
            alt={hovered.title}
            darkBackdrop
          />
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#DFBE72]">
              High Jewelry Atelier
            </p>
            <p className="font-serif text-lg font-medium text-white mt-1 leading-snug">
              {hovered.title}
            </p>
            <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{hovered.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={hovered.onAction}
            className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] uppercase text-[#DFBE72] hover:text-white cursor-pointer"
          >
            <span>Shop Collection</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. GIFTS MEGA-MENU (100% Zambian Emerald Keepsakes & May Birthstone)
 * ============================================================================ */
export function GiftsMegaMenu({ actions }: { actions: MegaMenuActions }) {
  const { onFilterGifts, onFilterGemstone, onNavigate } = actions;

  const defaultPreview = {
    title: 'Zambian Emerald Heirloom Gifts',
    subtitle: 'Signature presentation boxes, GIA dossiers, and complimentary insured courier delivery.',
    image: HEIRLOOM_PENDANT_MODEL,
    onAction: () => onFilterGifts('All'),
  };
  const [hovered, setHovered] = useState(defaultPreview);

  const byOccasion: MenuLinkItem[] = [
    { label: 'May Birthstone · Zambian Emerald', icon: Gift, goldIcon: true, onClick: () => onFilterGemstone('Emerald'), previewTitle: 'May Birthstone · Zambian Emerald', previewSubtitle: 'Celebrate May birthdays with certified Kagem and Kafubu emeralds.', previewImage: EMERALD_CUT_EMERALD },
    { label: '20th & 35th Emerald Anniversaries', icon: Heart, onClick: () => onFilterGifts('Wedding Bands'), previewTitle: 'Emerald Anniversary Keepsakes', previewSubtitle: 'Timeless emerald eternity bands and matched anniversary suites.', previewImage: BRIDAL_GEMSTONE_BANDS_IMAGE },
    { label: 'Milestone & Push Presents', icon: Crown, onClick: () => onFilterGifts('Necklaces'), previewTitle: 'Milestone Emerald Pendants', previewSubtitle: 'Luminous Zambian emerald pendants crafted to be passed down.', previewImage: HEIRLOOM_PENDANT_MODEL },
    { label: 'Private Collector Presentations', icon: ShieldCheck, onClick: () => onFilterGemstone('Emerald', 'All', 'No Oil'), previewTitle: 'No-Oil Collector Stones', previewSubtitle: 'Investment-grade loose Zambian emeralds in leather vault cases.', previewImage: HERO_EMERALD_VAULT },
  ];

  const byCategory: MenuLinkItem[] = [
    { label: 'Emerald Pendants & Necklaces', icon: Award, onClick: () => onFilterGifts('Necklaces'), previewTitle: 'Zambian Emerald Necklaces', previewSubtitle: 'Effortless daily luxury in 18K yellow gold and platinum.', previewImage: JEWEL_EMERALD_PENDANT },
    { label: 'Emerald Earrings & Drops', icon: Sparkles, onClick: () => onFilterGifts('Earrings'), previewTitle: 'Zambian Emerald Earrings', previewSubtitle: 'Matched pear drops and solitaire studs cut for brilliance.', previewImage: JEWEL_EMERALD_EARRINGS },
    { label: 'Emerald Bracelets', icon: Link2, onClick: () => onFilterGifts('Bracelets'), previewTitle: 'Zambian Emerald Tennis Bracelets', previewSubtitle: 'Calibrated octagon emeralds paired with F-G VVS diamonds.', previewImage: JEWEL_EMERALD_BRACELET },
    { label: 'Emerald Rings', icon: Circle, onClick: () => onFilterGifts('Engagement Rings'), previewTitle: 'Zambian Emerald Rings', previewSubtitle: 'Ready-to-ship solitaire and halo emerald rings.', previewImage: HERO_IMAGE },
  ];

  const concierge: MenuLinkItem[] = [
    { label: 'Speak with a Gift Concierge', icon: Calendar, onClick: () => onNavigate('bespoke'), previewTitle: 'Personal Gift Concierge', previewSubtitle: 'Let our New York gemologists curate options within your budget.', previewImage: apptVirtualCallImg },
    { label: 'Explore All Emerald Gifts', icon: ArrowRight, goldIcon: true, onClick: () => onFilterGifts('All'), previewTitle: 'All Zambian Emerald Gifts', previewSubtitle: 'Browse our complete curated Zambian emerald gifting gallery.', previewImage: DIFF_BRIDAL_GUIDES_IMAGE },
  ];

  const previewImages = useMemo(
    () =>
      [
        defaultPreview.image,
        ...byOccasion.map((i) => i.previewImage),
        ...byCategory.map((i) => i.previewImage),
        ...concierge.map((i) => i.previewImage),
      ]
        .filter((img): img is string | { src: string } => Boolean(img))
        .map(toImgUrl),
    [],
  );

  const renderList = (items: MenuLinkItem[]) => (
    <ul className="space-y-2.5">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.label}>
            <button
              type="button"
              onMouseEnter={() =>
                setHovered({
                  title: item.previewTitle ?? item.label,
                  subtitle: item.previewSubtitle ?? defaultPreview.subtitle,
                  image: toImgUrl(item.previewImage ?? defaultPreview.image),
                  onAction: item.onClick,
                })
              }
              onClick={item.onClick}
              className="group flex items-center gap-2.5 text-[13px] text-[#2F3033] hover:text-[#00271E] transition-colors cursor-pointer text-left w-full"
            >
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  item.goldIcon ? 'text-[#8E6D3B]' : 'text-[#5C6661] group-hover:text-[#00271E]'
                }`}
                strokeWidth={1.65}
              />
              <span>{item.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-8 py-7 grid grid-cols-12 gap-6">
      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          By Occasion &amp; Milestone
        </p>
        {renderList(byOccasion)}
      </div>

      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          Emerald Gift Categories
        </p>
        {renderList(byCategory)}
      </div>

      <div className="col-span-3 border-r border-[#EFEDF1] pr-5">
        <p className="text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#765A2B] mb-3.5">
          White-Glove Gifting
        </p>
        {renderList(concierge)}
      </div>

      <div className="col-span-3 flex flex-col justify-between bg-[#081F17] text-white overflow-hidden">
        <div className="relative h-48 w-full">
          <InstantPreviewStage
            images={previewImages}
            activeSrc={hovered.image}
            alt={hovered.title}
            darkBackdrop
          />
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#DFBE72]">
              Curated Emerald Gifting
            </p>
            <p className="font-serif text-lg font-medium text-white mt-1 leading-snug">
              {hovered.title}
            </p>
            <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{hovered.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={hovered.onAction}
            className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] uppercase text-[#DFBE72] hover:text-white cursor-pointer"
          >
            <span>Explore Gifts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
