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
  type GemstoneItem,
  type GemstoneType,
  type JewelryCategory,
  type JewelryPiece,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import heroZambianTravertine from '../assets/images/hero_zambian_sunlit_travertine_1798085695709.jpg';
import heroZambianVelvet from '../assets/images/hero_zambian_velvet_noir_1798085694387.jpg';
import heroZambianMarble from '../assets/images/hero_zambian_marble_vault_1798085697387.jpg';
import heroZambianBotanical from '../assets/images/hero_zambian_botanical_emerald_1798085698577.jpg';
import heroZambianAtelier from '../assets/images/hero_zambian_atelier_walnut_1798085698890.jpg';
import ringModelSolitaire from '../assets/images/ring_model_solitaire_sunlit_1798083206683.jpg';
import ringModelHalo from '../assets/images/ring_model_halo_garden_1798083207521.jpg';
import ringModelThreestone from '../assets/images/ring_model_threestone_parisian_1798083208537.jpg';
import submenuEternityBands from '../assets/images/submenu_emerald_eternity_bands_1798086764964.jpg';
import submenuDropEarrings from '../assets/images/submenu_emerald_drop_earrings_1798086763674.jpg';
import submenuPendant from '../assets/images/submenu_emerald_pendant_necklace_1798086764851.jpg';
import submenuTennisBracelet from '../assets/images/submenu_emerald_tennis_bracelet_1798086765506.jpg';
import apptVirtualCallImg from '../assets/images/appt_hero_virtual_call_1797421270508.jpg';
import apptSalonDisplayImg from '../assets/images/appt_salon_display_1797421271767.jpg';
import type { ActivePage } from './Navbar';
import type { SettingKind } from '../data/settingsCatalog';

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
  previewImage?: string;
  portraitFocus?: boolean;
}

const PORTRAIT_IMAGES = new Set<string>([
  ringModelSolitaire,
  ringModelHalo,
  ringModelThreestone,
  heroZambianTravertine,
]);

const ALL_MEGA_MENU_IMAGES: string[] = Array.from(
  new Set([
    heroZambianTravertine,
    heroZambianVelvet,
    heroZambianMarble,
    heroZambianBotanical,
    heroZambianAtelier,
    ringModelSolitaire,
    ringModelHalo,
    ringModelThreestone,
    submenuEternityBands,
    submenuDropEarrings,
    submenuPendant,
    submenuTennisBracelet,
    apptVirtualCallImg,
    apptSalonDisplayImg,
  ]),
);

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

function isWhiteStudioProductImage(src: string): boolean {
  return (
    src.includes('thenaturalsapphirecompany.com') ||
    src.includes('emeralds.com') ||
    src.includes('/assets/studio-emeralds/')
  );
}

function findGemImageByShape(gemstones: GemstoneItem[], shape: string, offset = 0): string {
  const target = shape.toLowerCase();
  const matches = gemstones.filter(
    (g) => g.imageUrl && g.shape.toLowerCase() === target,
  );
  if (matches.length > 0) {
    return matches[offset % matches.length].imageUrl;
  }
  return gemstones[offset % Math.max(1, gemstones.length)]?.imageUrl || heroZambianMarble;
}

function findRingImageByShape(rings: JewelryPiece[], shape: string, offset = 0): string {
  const target = shape.toLowerCase();
  const matches = rings.filter(
    (r) => r.imageUrl && (r.shape ?? '').toLowerCase() === target,
  );
  if (matches.length > 0) {
    return matches[offset % matches.length].imageUrl;
  }
  return rings[offset % Math.max(1, rings.length)]?.imageUrl || heroZambianBotanical;
}

function InstantPreviewStage({
  images,
  activeSrc,
  alt,
}: {
  images: string[];
  activeSrc: string;
  alt: string;
}) {
  const uniqueImages = useMemo(() => {
    const set = new Set<string>(images.filter(Boolean));
    if (activeSrc) set.add(activeSrc);
    return Array.from(set);
  }, [images, activeSrc]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#061A13]">
      {uniqueImages.map((src) => {
        const isActive = src === activeSrc;
        const isStudio = isWhiteStudioProductImage(src);
        const isPortrait = PORTRAIT_IMAGES.has(src);
        return (
          <div
            key={src}
            aria-hidden={!isActive}
            className={`absolute inset-0 flex items-center justify-center transition-opacity duration-150 ${
              isStudio ? 'bg-white p-3' : 'bg-[#061A13]'
            } ${isActive ? 'opacity-100 z-[2] visible' : 'opacity-0 z-0 invisible pointer-events-none'}`}
          >
            <img
              src={src}
              alt={isActive ? alt : ''}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className={
                isStudio
                  ? 'w-full h-full object-contain'
                  : `w-full h-full object-cover ${isPortrait ? 'object-top' : 'object-center'}`
              }
            />
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 1. ZAMBIAN EMERALDS MEGA-MENU (4-Column Layout + Crisp HD Stone Previews)
 * ============================================================================ */
export function GemstonesMegaMenu({ actions }: { actions: MegaMenuActions }) {
  const { gemstones } = useStore();
  const { onFilterGemstone, onOpenSettingsKind, onOpenJournal } = actions;

  const cutImages = useMemo(
    () => ({
      emeraldCut: findGemImageByShape(gemstones, 'Emerald Cut', 0),
      emeraldCutAlt: findGemImageByShape(gemstones, 'Emerald Cut', 1),
      oval: findGemImageByShape(gemstones, 'Oval', 0),
      ovalAlt: findGemImageByShape(gemstones, 'Oval', 1),
      cushion: findGemImageByShape(gemstones, 'Cushion', 0),
      cushionAlt: findGemImageByShape(gemstones, 'Cushion', 1),
      round: findGemImageByShape(gemstones, 'Round', 0),
      pear: findGemImageByShape(gemstones, 'Pear', 0),
      marquise: findGemImageByShape(gemstones, 'Marquise', 0),
      asscher: findGemImageByShape(gemstones, 'Asscher', 0),
      radiant: findGemImageByShape(gemstones, 'Radiant', 0),
    }),
    [gemstones],
  );

  const defaultPreview = {
    title: 'Certified Zambian Emeralds Vault',
    subtitle: `${gemstones.length.toLocaleString()} natural loose Zambian emeralds direct from Kagem, Kafubu & Kamakanga mines.`,
    image: heroZambianMarble,
    onAction: () => onFilterGemstone('Emerald'),
  };
  const [hovered, setHovered] = useState(defaultPreview);

  const zambianMines: MenuLinkItem[] = [
    {
      label: 'Our Direct Vault (Lots G-1 – G-18)',
      icon: Crown,
      goldIcon: true,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Lot G-'),
      previewTitle: 'Our Direct Zambian Vault · 621 Stones',
      previewSubtitle: 'Individually separated, studio-graded natural Zambian emeralds across Lots G-1 through G-18.',
      previewImage: '/assets/studio-emeralds/emerald-cut.jpg',
    },
    {
      label: 'Hero Collector Solitaires (G-1 – G-6)',
      icon: Gem,
      goldIcon: true,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Lot G-1'),
      previewTitle: 'Hero Solitaire Lots · G-1 to G-6',
      previewSubtitle: 'Important 2.40–5.40 ct loose Zambian emeralds in Oval, Cushion, and Step Cuts.',
      previewImage: '/assets/studio-emeralds/cushion-cut.jpg',
    },
    {
      label: 'Emerald Cut Lots (G-12, G-15A, G-16A)',
      icon: RectangleVertical,
      onClick: () => onFilterGemstone('Emerald', 'Emerald Cut', 'Lot G-'),
      previewTitle: 'Architectural Step-Cut Lots · 202 Stones',
      previewSubtitle: 'Crisp octagonal and rectangular Zambian emerald-cut stones ready for bespoke mounting.',
      previewImage: '/assets/studio-emeralds/asscher-cut.jpg',
    },
    {
      label: 'Pear & Teardrop Lots (G-9A, G-14C, G-17)',
      icon: Droplet,
      onClick: () => onFilterGemstone('Emerald', 'Pear', 'Lot G-'),
      previewTitle: 'Pear Cut Zambian Vault · 152 Stones',
      previewSubtitle: 'Graceful pear-cut collector pairs and pendant emeralds from Lots G-9A, G-14C & G-17.',
      previewImage: '/assets/studio-emeralds/pear-cut.jpg',
    },
    {
      label: 'Oval Cut Lots (G-1, G-6, G-14A, G-9C)',
      icon: Circle,
      onClick: () => onFilterGemstone('Emerald', 'Oval', 'Lot G-'),
      previewTitle: 'Oval Zambian Emerald Vault · 171 Stones',
      previewSubtitle: 'Luminous oval Zambian emeralds showcasing rich bluish-green saturation.',
      previewImage: '/assets/studio-emeralds/oval-cut.jpg',
    },
    {
      label: 'Mixed Fine Lots (G-7, G-8, G-11, G-18)',
      icon: Sparkles,
      onClick: () => onFilterGemstone('Emerald', 'All', 'Lot G-18'),
      previewTitle: 'Curated Multi-Cut Vault · Lots G-7 to G-18',
      previewSubtitle: 'Cushion, Asscher, Round, and Marquise Zambian emeralds sorted by cut and clarity.',
      previewImage: '/assets/studio-emeralds/round-cut.jpg',
    },
  ];

  const byShape: MenuLinkItem[] = [
    { label: 'Emerald Cut', icon: RectangleVertical, onClick: () => onFilterGemstone('Emerald', 'Emerald Cut'), previewTitle: 'Emerald Cut Zambian Emeralds', previewSubtitle: 'Architectural hall-of-mirrors step facets crafted for crystal clarity.', previewImage: cutImages.emeraldCut },
    { label: 'Oval Cut', icon: Circle, onClick: () => onFilterGemstone('Emerald', 'Oval'), previewTitle: 'Oval Cut Zambian Emeralds', previewSubtitle: 'Elongated silhouette that maximizes face-up vivid green brilliance.', previewImage: cutImages.oval },
    { label: 'Cushion Cut', icon: Square, onClick: () => onFilterGemstone('Emerald', 'Cushion'), previewTitle: 'Cushion Cut Zambian Emeralds', previewSubtitle: 'Pillow-soft corners revealing velvety Kagem saturation.', previewImage: cutImages.cushion },
    { label: 'Round Cut', icon: Hexagon, onClick: () => onFilterGemstone('Emerald', 'Round'), previewTitle: 'Round Cut Zambian Emeralds', previewSubtitle: 'Precision-faceted round Zambian emeralds with lively fire.', previewImage: cutImages.round },
    { label: 'Pear Cut', icon: Droplet, onClick: () => onFilterGemstone('Emerald', 'Pear'), previewTitle: 'Pear Cut Zambian Emeralds', previewSubtitle: 'Graceful teardrop proportions suited for pendants and drop earrings.', previewImage: cutImages.pear },
    { label: 'Marquise Cut', icon: Sparkles, onClick: () => onFilterGemstone('Emerald', 'Marquise'), previewTitle: 'Marquise Cut Zambian Emeralds', previewSubtitle: 'Regal navette form with commanding finger presence.', previewImage: cutImages.marquise },
    { label: 'Asscher Cut', icon: Layers, onClick: () => onFilterGemstone('Emerald', 'Asscher'), previewTitle: 'Asscher Cut Zambian Emeralds', previewSubtitle: 'Art Deco square step-cut showcasing loupe-clean crystal depth.', previewImage: cutImages.asscher },
    { label: 'Radiant Cut', icon: Sun, onClick: () => onFilterGemstone('Emerald', 'Radiant'), previewTitle: 'Radiant Cut Zambian Emeralds', previewSubtitle: 'Crisp cropped corners paired with brilliant scintillation.', previewImage: cutImages.radiant },
  ];

  const byClarityAndHue: MenuLinkItem[] = [
    { label: 'No-Oil Untreated Emeralds', icon: ShieldCheck, goldIcon: true, onClick: () => onFilterGemstone('Emerald', 'All', 'No Oil'), previewTitle: 'Untreated No-Oil Zambian Emeralds', previewSubtitle: 'Top 1% investment-grade crystals with zero clarity enhancement.', previewImage: heroZambianMarble },
    { label: 'Minor Cedar Oil Certified', icon: Droplet, onClick: () => onFilterGemstone('Emerald', 'All', 'Minor'), previewTitle: 'Minor Oil Certified Emeralds', previewSubtitle: 'Traditional, lab-disclosed minor cedar oil for timeless durability.', previewImage: cutImages.emeraldCutAlt },
    { label: 'Vivid Bluish-Green', icon: Palette, onClick: () => onFilterGemstone('Emerald', 'All', 'Vivid'), previewTitle: 'Signature Zambian Bluish-Green', previewSubtitle: 'The unmistakable iron-rich bluish-green tone exclusive to Zambia.', previewImage: cutImages.ovalAlt },
    { label: 'Deep Forest Green', icon: Palette, onClick: () => onFilterGemstone('Emerald', 'All', 'Green'), previewTitle: 'Deep Forest Green Lots', previewSubtitle: 'Rich velvet-deep saturation with high natural transparency.', previewImage: cutImages.cushionAlt },
    { label: 'Matched Emerald Pairs', icon: Star, onClick: () => onFilterGemstone('Emerald', 'Pear'), previewTitle: 'Matched Zambian Emerald Pairs', previewSubtitle: 'Precision-calibrated pairs for bespoke earrings and side stones.', previewImage: submenuDropEarrings },
  ];

  const byLabAndCarat: MenuLinkItem[] = [
    { label: 'GIA Origin Reports', icon: Award, onClick: () => onFilterGemstone('Emerald', 'All', 'GIA'), previewTitle: 'GIA Certified Zambian Emeralds', previewSubtitle: 'Full Gemological Institute of America origin and clarity reports.', previewImage: heroZambianMarble },
    { label: 'AGL Prestige Reports', icon: Award, onClick: () => onFilterGemstone('Emerald', 'All', 'AGL'), previewTitle: 'AGL Certified Zambian Emeralds', previewSubtitle: 'American Gemological Laboratories origin & enhancement certification.', previewImage: cutImages.oval },
    { label: 'Gübelin Swiss Dossiers', icon: Crown, goldIcon: true, onClick: () => onFilterGemstone('Emerald', 'All', 'Gübelin'), previewTitle: 'Gübelin Certified Collector Stones', previewSubtitle: 'Swiss laboratory provenance reserved for museum-grade Zambian emeralds.', previewImage: cutImages.asscher },
    { label: 'Collector 3.00+ ct Vault', icon: Gem, goldIcon: true, onClick: () => onFilterGemstone('Emerald'), previewTitle: 'Heirloom 3.00+ ct Zambian Emeralds', previewSubtitle: 'Important collector stones ready for bespoke ring or pendant mounting.', previewImage: heroZambianVelvet },
    { label: 'Mount Into a Ring Setting', icon: Compass, onClick: () => onOpenSettingsKind('ring'), previewTitle: 'Bespoke Emerald Ring Atelier', previewSubtitle: 'Pair any loose Zambian emerald with platinum or 18K gold architecture.', previewImage: heroZambianBotanical },
    { label: 'Zambian Emerald Journal', icon: Sparkles, onClick: onOpenJournal, previewTitle: 'Zambian Emerald Search Journal', previewSubtitle: 'Filter by carat, clarity, enhancement, and mine origin.', previewImage: heroZambianAtelier },
  ];

  const previewImages = useMemo(
    () =>
      [
        defaultPreview.image,
        ...zambianMines.map((i) => i.previewImage),
        ...byShape.map((i) => i.previewImage),
        ...byClarityAndHue.map((i) => i.previewImage),
        ...byLabAndCarat.map((i) => i.previewImage),
      ].filter((img): img is string => Boolean(img)),
    [cutImages],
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
                  image: item.previewImage ?? defaultPreview.image,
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
          Direct Vault Inventory (G-1 – G-18)
        </p>
        {renderList(zambianMines)}
        <button
          type="button"
          onClick={() => onFilterGemstone('Emerald')}
          className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] uppercase text-[#00271E] hover:text-[#765A2B] cursor-pointer"
        >
          <span>View All {gemstones.length.toLocaleString()} Zambian Emeralds</span>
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
        <div className="relative h-52 w-full">
          <InstantPreviewStage
            images={previewImages}
            activeSrc={hovered.image}
            alt={hovered.title}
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
  const { jewelryCollections } = useStore();
  const { onNavigate, onFilterGemstone, onFilterJewelry, onOpenSettingsKind } = actions;

  const ringCutImages = useMemo(
    () => ({
      emeraldCut: findRingImageByShape(jewelryCollections, 'Emerald Cut', 0),
      oval: findRingImageByShape(jewelryCollections, 'Oval', 0),
      cushion: findRingImageByShape(jewelryCollections, 'Cushion', 0),
      pear: findRingImageByShape(jewelryCollections, 'Pear', 0),
    }),
    [jewelryCollections],
  );

  const defaultPreview = {
    title: 'Zambian Emerald Engagement Rings',
    subtitle: `${jewelryCollections.length.toLocaleString()} Zambian emerald rings hand-forged in Platinum 950 and 18K Gold.`,
    image: heroZambianBotanical,
    onAction: () => onFilterJewelry('Engagement Rings'),
  };
  const [hovered, setHovered] = useState(defaultPreview);

  const ringStyles: MenuLinkItem[] = [
    { label: 'Kagem Solitaire Rings', icon: Circle, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Kagem Solitaire Emerald Rings', previewSubtitle: 'Architectural four-prong solitaires showcasing vivid Zambian green.', previewImage: ringModelSolitaire },
    { label: 'Emerald & Diamond Halo Rings', icon: Sparkles, goldIcon: true, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Zambian Emerald Halo Rings', previewSubtitle: 'Micro-pavé diamond halos framing rich cushion and oval emeralds.', previewImage: ringModelHalo },
    { label: 'Three-Stone Baguette Rings', icon: Crown, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Three-Stone Baguette Suites', previewSubtitle: 'Step-cut Zambian emeralds flanked by tapered diamond baguettes.', previewImage: ringModelThreestone },
    { label: 'Build Your Own Emerald Ring', icon: Compass, goldIcon: true, onClick: () => onOpenSettingsKind('ring'), previewTitle: '3-Step Custom Emerald Ring', previewSubtitle: 'Select your loose Zambian emerald and custom-forged setting.', previewImage: heroZambianAtelier },
  ];

  const byCut: MenuLinkItem[] = [
    { label: 'Emerald Cut Rings', icon: RectangleVertical, onClick: () => onFilterGemstone('Emerald', 'Emerald Cut'), previewTitle: 'Emerald Cut Zambian Rings', previewSubtitle: 'Classic step-cut geometry with timeless elegance.', previewImage: ringCutImages.emeraldCut },
    { label: 'Oval Emerald Rings', icon: Circle, onClick: () => onFilterGemstone('Emerald', 'Oval'), previewTitle: 'Oval Zambian Emerald Rings', previewSubtitle: 'Graceful elongated brilliance for modern bridal silhouettes.', previewImage: ringCutImages.oval },
    { label: 'Cushion Emerald Rings', icon: Square, onClick: () => onFilterGemstone('Emerald', 'Cushion'), previewTitle: 'Cushion Zambian Emerald Rings', previewSubtitle: 'Romantic pillow-cut facets rich with Kafubu depth.', previewImage: ringCutImages.cushion },
    { label: 'Pear & Asscher Rings', icon: Droplet, onClick: () => onFilterGemstone('Emerald', 'Pear'), previewTitle: 'Pear & Asscher Bridal Emeralds', previewSubtitle: 'Distinctive silhouettes crafted for discerning collectors.', previewImage: ringCutImages.pear },
  ];

  const weddingBands: MenuLinkItem[] = [
    { label: 'Emerald Eternity Bands', icon: Heart, onClick: () => onFilterJewelry('Wedding Bands'), previewTitle: 'Zambian Emerald Eternity Bands', previewSubtitle: 'Seamless channel and French-cut Zambian emerald eternity rings.', previewImage: submenuEternityBands },
    { label: 'Alternating Emerald & Diamond Bands', icon: Sparkles, onClick: () => onFilterJewelry('Wedding Bands'), previewTitle: 'Alternating Emerald Wedding Bands', previewSubtitle: 'Calibrated Kafubu emeralds paired with F-G VVS diamonds.', previewImage: submenuEternityBands },
    { label: 'Matched Bridal Suites', icon: Crown, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Matched Emerald Bridal Suites', previewSubtitle: 'Coordinated engagement rings and stackable emerald bands.', previewImage: heroZambianVelvet },
    { label: 'Book a Bridal Viewing', icon: Calendar, onClick: () => onNavigate('bespoke'), previewTitle: 'Private Bridal Salon Appointment', previewSubtitle: 'Inspect loose Zambian emeralds in person or via live HD video.', previewImage: apptSalonDisplayImg },
  ];

  const previewImages = useMemo(
    () =>
      [
        defaultPreview.image,
        ...ringStyles.map((i) => i.previewImage),
        ...byCut.map((i) => i.previewImage),
        ...weddingBands.map((i) => i.previewImage),
      ].filter((img): img is string => Boolean(img)),
    [ringCutImages],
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
                  image: item.previewImage ?? defaultPreview.image,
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
        <div className="relative h-52 w-full">
          <InstantPreviewStage
            images={previewImages}
            activeSrc={hovered.image}
            alt={hovered.title}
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
  const { jewelryCollections } = useStore();
  const { onFilterJewelry, onFilterGemstone, onOpenSettingsKind, onNavigate } = actions;

  const defaultPreview = {
    title: 'Zambian Emerald High Jewelry',
    subtitle: 'Architectural rings, matched drop earrings, halo pendants, and platinum tennis bracelets.',
    image: submenuDropEarrings,
    onAction: () => onFilterJewelry('All'),
  };
  const [hovered, setHovered] = useState(defaultPreview);

  const categories: MenuLinkItem[] = [
    { label: 'Emerald Engagement & Cocktail Rings', icon: Circle, onClick: () => onFilterJewelry('Engagement Rings'), previewTitle: 'Zambian Emerald Rings', previewSubtitle: 'Step-cut and cushion Zambian emeralds mounted in Platinum 950 & 18K gold.', previewImage: heroZambianBotanical },
    { label: 'Emerald Drop & Stud Earrings', icon: Sparkles, onClick: () => onFilterJewelry('Earrings'), previewTitle: 'Matched Zambian Emerald Earrings', previewSubtitle: 'Color-calibrated pear and octagon drops hand-set by master bench jewelers.', previewImage: submenuDropEarrings },
    { label: 'Emerald Pendants & Necklaces', icon: Award, onClick: () => onFilterJewelry('Necklaces'), previewTitle: 'Zambian Emerald Pendants', previewSubtitle: 'Luminous Kafubu and Kagem emeralds suspended in sculpted bezels and halos.', previewImage: submenuPendant },
    { label: 'Emerald Tennis Bracelets', icon: Link2, onClick: () => onFilterJewelry('Bracelets'), previewTitle: 'Zambian Emerald Bracelets', previewSubtitle: 'Precision-calibrated octagon emerald lines crafted in solid platinum.', previewImage: submenuTennisBracelet },
    { label: 'Emerald Wedding & Eternity Bands', icon: Heart, onClick: () => onFilterJewelry('Wedding Bands'), previewTitle: 'Zambian Emerald Eternity Bands', previewSubtitle: 'Seamless channel-set and pavé bands forged for daily heirloom wear.', previewImage: submenuEternityBands },
  ];

  const customSettings: MenuLinkItem[] = [
    { label: 'Custom Ring Settings', icon: Compass, onClick: () => onOpenSettingsKind('ring'), previewTitle: 'Custom Emerald Ring Settings', previewSubtitle: 'Start with a handcrafted ring architecture and choose your Zambian emerald.', previewImage: ringModelHalo },
    { label: 'Custom Pendant Settings', icon: Triangle, onClick: () => onOpenSettingsKind('pendant'), previewTitle: 'Custom Emerald Pendant Settings', previewSubtitle: 'Pair a loose Kagem or Kafubu emerald with a solitaire or halo pendant.', previewImage: submenuPendant },
    { label: 'Custom Bracelet Settings', icon: Link2, onClick: () => onOpenSettingsKind('bracelet'), previewTitle: 'Custom Emerald Bracelet Settings', previewSubtitle: 'Bespoke line and solitaire bracelets calibrated to your wrist.', previewImage: submenuTennisBracelet },
    { label: 'Private Atelier Commissions', icon: Crown, goldIcon: true, onClick: () => onNavigate('bespoke'), previewTitle: 'Bespoke High Jewelry Atelier', previewSubtitle: 'Commission one-of-one parures directly with our master gemologists.', previewImage: heroZambianAtelier },
  ];

  const collections: MenuLinkItem[] = [
    { label: 'Kagem Royal Vault', icon: Crown, goldIcon: true, onClick: () => onFilterGemstone('Emerald', 'All', 'Kagem'), previewTitle: 'Kagem Royal Vault', previewSubtitle: 'Top-tier single-origin Zambian emeralds with GIA & Gübelin dossiers.', previewImage: heroZambianVelvet },
    { label: 'No-Oil Collector Jewelry', icon: ShieldCheck, onClick: () => onFilterGemstone('Emerald', 'All', 'No Oil'), previewTitle: 'No-Oil Zambian Creations', previewSubtitle: 'Untreated Zambian emeralds reserved for museum-grade acquisitions.', previewImage: heroZambianMarble },
    { label: 'Editorial Drop Parures', icon: Sparkles, onClick: () => onFilterJewelry('Earrings'), previewTitle: 'Editorial Emerald Drops', previewSubtitle: 'Matched Zambian pear drops cut for extraordinary daylight fire.', previewImage: heroZambianTravertine },
    { label: `View All Rings & Jewelry (${jewelryCollections.length.toLocaleString()})`, icon: Tag, onClick: () => onFilterJewelry('All'), previewTitle: 'Complete Zambian Emerald Collection', previewSubtitle: `Explore all ${jewelryCollections.length.toLocaleString()} ready-to-ship and bespoke Zambian emerald creations.`, previewImage: ringModelSolitaire },
  ];

  const previewImages = useMemo(
    () =>
      [
        defaultPreview.image,
        ...categories.map((i) => i.previewImage),
        ...customSettings.map((i) => i.previewImage),
        ...collections.map((i) => i.previewImage),
      ].filter((img): img is string => Boolean(img)),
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
                  image: item.previewImage ?? defaultPreview.image,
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
        <div className="relative h-52 w-full">
          <InstantPreviewStage
            images={previewImages}
            activeSrc={hovered.image}
            alt={hovered.title}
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
  const { gemstones } = useStore();
  const { onFilterGifts, onFilterGemstone, onNavigate } = actions;

  const mayEmeraldImg = useMemo(
    () => findGemImageByShape(gemstones, 'Emerald Cut', 0),
    [gemstones],
  );

  const defaultPreview = {
    title: 'Zambian Emerald Heirloom Gifts',
    subtitle: 'Signature presentation boxes, GIA dossiers, and complimentary insured courier delivery.',
    image: submenuPendant,
    onAction: () => onFilterGifts('All'),
  };
  const [hovered, setHovered] = useState(defaultPreview);

  const byOccasion: MenuLinkItem[] = [
    { label: 'May Birthstone · Zambian Emerald', icon: Gift, goldIcon: true, onClick: () => onFilterGemstone('Emerald'), previewTitle: 'May Birthstone · Zambian Emerald', previewSubtitle: 'Celebrate May birthdays with certified Kagem and Kafubu emeralds.', previewImage: mayEmeraldImg },
    { label: '20th & 35th Emerald Anniversaries', icon: Heart, onClick: () => onFilterGifts('Wedding Bands'), previewTitle: 'Emerald Anniversary Keepsakes', previewSubtitle: 'Timeless emerald eternity bands and matched anniversary suites.', previewImage: submenuEternityBands },
    { label: 'Milestone & Push Presents', icon: Crown, onClick: () => onFilterGifts('Necklaces'), previewTitle: 'Milestone Emerald Pendants', previewSubtitle: 'Luminous Zambian emerald pendants crafted to be passed down.', previewImage: heroZambianTravertine },
    { label: 'Private Collector Presentations', icon: ShieldCheck, onClick: () => onFilterGemstone('Emerald', 'All', 'No Oil'), previewTitle: 'No-Oil Collector Stones', previewSubtitle: 'Investment-grade loose Zambian emeralds in leather vault cases.', previewImage: heroZambianMarble },
  ];

  const byCategory: MenuLinkItem[] = [
    { label: 'Emerald Pendants & Necklaces', icon: Award, onClick: () => onFilterGifts('Necklaces'), previewTitle: 'Zambian Emerald Necklaces', previewSubtitle: 'Effortless daily luxury in 18K yellow gold and platinum.', previewImage: submenuPendant },
    { label: 'Emerald Earrings & Drops', icon: Sparkles, onClick: () => onFilterGifts('Earrings'), previewTitle: 'Zambian Emerald Earrings', previewSubtitle: 'Matched pear drops and solitaire studs cut for brilliance.', previewImage: submenuDropEarrings },
    { label: 'Emerald Bracelets', icon: Link2, onClick: () => onFilterGifts('Bracelets'), previewTitle: 'Zambian Emerald Tennis Bracelets', previewSubtitle: 'Calibrated octagon emeralds paired with F-G VVS diamonds.', previewImage: submenuTennisBracelet },
    { label: 'Emerald Rings', icon: Circle, onClick: () => onFilterGifts('Engagement Rings'), previewTitle: 'Zambian Emerald Rings', previewSubtitle: 'Ready-to-ship solitaire and halo emerald rings.', previewImage: heroZambianBotanical },
  ];

  const concierge: MenuLinkItem[] = [
    { label: 'Speak with a Gift Concierge', icon: Calendar, onClick: () => onNavigate('bespoke'), previewTitle: 'Personal Gift Concierge', previewSubtitle: 'Let our New York gemologists curate options within your budget.', previewImage: apptVirtualCallImg },
    { label: 'Explore All Emerald Gifts', icon: ArrowRight, goldIcon: true, onClick: () => onFilterGifts('All'), previewTitle: 'All Zambian Emerald Gifts', previewSubtitle: 'Browse our complete curated Zambian emerald gifting gallery.', previewImage: heroZambianAtelier },
  ];

  const previewImages = useMemo(
    () =>
      [
        defaultPreview.image,
        ...byOccasion.map((i) => i.previewImage),
        ...byCategory.map((i) => i.previewImage),
        ...concierge.map((i) => i.previewImage),
      ].filter((img): img is string => Boolean(img)),
    [mayEmeraldImg],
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
                  image: item.previewImage ?? defaultPreview.image,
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
        <div className="relative h-52 w-full">
          <InstantPreviewStage
            images={previewImages}
            activeSrc={hovered.image}
            alt={hovered.title}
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
