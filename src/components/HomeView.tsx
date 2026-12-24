import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, Heart, Pause, Play } from 'lucide-react';
import {
  type GemstoneItem,
  type GemstoneType,
  type JewelryCategory,
  type JewelryPiece,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { GemCardMedia, ResilientImage } from './GemVisual';
import type { ActivePage } from './Navbar';
import { ShopByGemstoneShapeSection } from './ShopByGemstoneShapeSection';
import { HeirloomShowcaseSection } from './HeirloomShowcaseSection';
import { EmeraldJewelryByShapeSection } from './EmeraldJewelryByShapeSection';
import { BannerSparkleOverlay, type SparklePoint } from './BannerSparkleOverlay';
import ringModelSolitaire from '../assets/images/ring_model_solitaire_sunlit_1798083206683.jpg';
import ringModelHalo from '../assets/images/ring_model_halo_garden_1798083207521.jpg';
import ringModelThreestone from '../assets/images/ring_model_threestone_parisian_1798083208537.jpg';
import heroZambianTravertine from '../assets/images/hero_zambian_sunlit_travertine_1798085695709.jpg';
import heroZambianVelvet from '../assets/images/hero_zambian_velvet_noir_1798085694387.jpg';
import heroZambianMarble from '../assets/images/hero_zambian_marble_vault_1798085697387.jpg';
import heroZambianBotanical from '../assets/images/hero_zambian_botanical_emerald_1798085698577.jpg';
import heroZambianAtelier from '../assets/images/hero_zambian_atelier_walnut_1798085698890.jpg';

interface HomeViewProps {
  onNavigate: (page: ActivePage) => void;
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string) => void;
  onFilterJewelry?: (category: JewelryCategory | 'All', isGifts?: boolean) => void;
  onInspectGem: (gem: GemstoneItem) => void;
  onInspectJewelry?: (piece: JewelryPiece) => void;
  onStartRingWithGem: (gem: GemstoneItem) => void;
}

interface FilmScene {
  id: string;
  kicker: string;
  title: string;
  description: string;
  imageUrl: string;
  gemType: GemstoneType | 'All';
  sceneLabel: string;
  shortLabel: string;
  tone: 'dark' | 'light';
  bgClass: string;
  scrimClass: string;
  bottomScrimClass: string;
  objectPosition: string;
  originClass: string;
  frameShiftClass?: string;
  primaryCtaLabel?: string;
  primaryCtaPage?: ActivePage;
  secondaryCtaLabel?: string;
  secondaryCtaPage?: ActivePage;
  sparkles: SparklePoint[];
}

const ATELIER_FILM_SCENES: FilmScene[] = [
  {
    id: 'radiant-travertine',
    kicker: 'HIGH JEWELRY · SUNLIT TRAVERTINE EDITION',
    title: 'Radiant Zambian Emeralds',
    description:
      'Hand-matched Zambian emerald drop earrings, halo pendants, and solitaire rings—cut for extraordinary brilliance in natural daylight.',
    imageUrl: heroZambianTravertine,
    gemType: 'Emerald',
    sceneLabel: '01 · Radiant Emeralds',
    shortLabel: '01',
    tone: 'light',
    bgClass: 'bg-[#EDE6DA]',
    scrimClass: 'bg-gradient-to-r from-[#EDE6DA]/92 via-[#EDE6DA]/55 to-transparent',
    bottomScrimClass: 'from-[#EDE6DA]/70 via-transparent to-transparent',
    objectPosition: 'object-[76%_20%] lg:object-right',
    originClass: 'origin-[74%_44%]',
    primaryCtaLabel: 'Explore Emerald Suite',
    secondaryCtaLabel: 'Book Private Viewing',
    secondaryCtaPage: 'bespoke',
    sparkles: [
      { id: 'em-1', posClass: 'left-[81%] top-[36%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:3.1s] [animation-delay:0.2s]', tint: 'white' },
      { id: 'em-2', posClass: 'left-[75%] top-[73%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:3.7s] [animation-delay:1.1s]', tint: 'champagne' },
      { id: 'em-3', posClass: 'left-[83%] top-[67%]', sizeClass: 'w-5 h-5 sm:w-6 sm:h-6', timingClass: '[animation-duration:2.9s] [animation-delay:1.8s]', tint: 'emerald' },
    ],
  },
  {
    id: 'velvet-noir-suite',
    kicker: 'NOIR VELVET · HAUTE JOAILLERIE',
    title: 'Zambian Emerald Majesty',
    description:
      'Architectural step-cut Zambian emerald rings and pear-drop pendants set in Platinum 950—prized for vivid bluish-green crystal clarity.',
    imageUrl: heroZambianVelvet,
    gemType: 'Emerald',
    sceneLabel: '02 · Noir Velvet Suite',
    shortLabel: '02',
    tone: 'dark',
    bgClass: 'bg-[#070909]',
    scrimClass: 'bg-gradient-to-r from-[#070909]/85 via-[#070909]/35 to-transparent',
    bottomScrimClass: 'from-[#070909]/65 via-transparent to-transparent',
    objectPosition: 'object-[68%_center] lg:object-right',
    originClass: 'origin-[66%_52%]',
    primaryCtaLabel: 'Shop Emerald Rings',
    primaryCtaPage: 'jewelry',
    secondaryCtaLabel: 'Design Bespoke Ring',
    secondaryCtaPage: 'builder',
    sparkles: [
      { id: 'vn-1', posClass: 'left-[64%] top-[41%]', sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', timingClass: '[animation-duration:3.0s] [animation-delay:0.3s]', tint: 'white' },
      { id: 'vn-2', posClass: 'left-[76%] top-[72%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:3.5s] [animation-delay:1.3s]', tint: 'emerald' },
      { id: 'vn-3', posClass: 'left-[59%] top-[45%]', sizeClass: 'w-4 h-4 sm:w-6 sm:h-6', timingClass: '[animation-duration:2.8s] [animation-delay:2.0s]', tint: 'white' },
    ],
  },
  {
    id: 'calacatta-marble-vault',
    kicker: 'CARRARA MARBLE · CERTIFIED LOOSE VAULT',
    title: 'Loose Zambian Emeralds',
    description:
      'Over 2,300 certified loose Zambian emeralds in Emerald, Cushion, Oval, Pear, Round, and Asscher cuts—hand-selected directly from Zambia.',
    imageUrl: heroZambianMarble,
    gemType: 'Emerald',
    sceneLabel: '03 · Loose Stone Vault',
    shortLabel: '03',
    tone: 'light',
    bgClass: 'bg-[#F4F5F6]',
    scrimClass: 'bg-gradient-to-r from-[#F4F5F6]/90 via-[#F4F5F6]/45 to-transparent',
    bottomScrimClass: 'from-[#F4F5F6]/65 via-transparent to-transparent',
    objectPosition: 'object-[70%_center] lg:object-right',
    originClass: 'origin-[68%_50%]',
    primaryCtaLabel: 'Search Loose Emeralds',
    secondaryCtaLabel: 'Begin Bespoke Ring',
    secondaryCtaPage: 'builder',
    sparkles: [
      { id: 'cm-1', posClass: 'left-[63%] top-[19%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:3.2s] [animation-delay:0.2s]', tint: 'emerald' },
      { id: 'cm-2', posClass: 'left-[73%] top-[33%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:3.6s] [animation-delay:1.2s]', tint: 'white' },
      { id: 'cm-3', posClass: 'left-[73%] top-[68%]', sizeClass: 'w-5 h-5 sm:w-6 sm:h-6', timingClass: '[animation-duration:2.9s] [animation-delay:1.9s]', tint: 'emerald' },
    ],
  },
  {
    id: 'emerald-slate-rings',
    kicker: 'BOTANICAL SLATE · 18K GOLD & PLATINUM',
    title: 'Zambian Emerald Rings',
    description:
      'Explore 2,691 ready-to-wear and custom-contoured Zambian emerald solitaire, halo, and three-stone rings crafted in 18K gold and Platinum 950.',
    imageUrl: heroZambianBotanical,
    gemType: 'Emerald',
    sceneLabel: '04 · Sculpted Halo Ring',
    shortLabel: '04',
    tone: 'dark',
    bgClass: 'bg-[#061D15]',
    scrimClass: 'bg-gradient-to-r from-[#061D15]/88 via-[#061D15]/40 to-transparent',
    bottomScrimClass: 'from-[#061D15]/65 via-transparent to-transparent',
    objectPosition: 'object-[72%_center] lg:object-right',
    originClass: 'origin-[70%_48%]',
    primaryCtaLabel: 'Browse All 2,691 Rings',
    primaryCtaPage: 'jewelry',
    secondaryCtaLabel: 'Customize Your Ring',
    secondaryCtaPage: 'builder',
    sparkles: [
      { id: 'bs-1', posClass: 'left-[68%] top-[36%]', sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', timingClass: '[animation-duration:3.3s] [animation-delay:0.4s]', tint: 'white' },
      { id: 'bs-2', posClass: 'left-[74%] top-[24%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:2.8s] [animation-delay:1.4s]', tint: 'champagne' },
      { id: 'bs-3', posClass: 'left-[63%] top-[48%]', sizeClass: 'w-5 h-5 sm:w-6 sm:h-6', timingClass: '[animation-duration:3.8s] [animation-delay:0.9s]', tint: 'emerald' },
    ],
  },
  {
    id: 'paris-atelier-silk',
    kicker: 'CHAMPAGNE SILK · PRIVATE EMERALD ATELIER',
    title: 'Heirloom Emerald Craft',
    description:
      'One-of-a-kind Zambian emerald rings, tennis bracelets, and diamond-framed studs finished by master goldsmiths with insured global delivery.',
    imageUrl: heroZambianAtelier,
    gemType: 'Emerald',
    sceneLabel: '05 · Atelier Craft',
    shortLabel: '05',
    tone: 'light',
    bgClass: 'bg-[#F5EFE4]',
    scrimClass: 'bg-gradient-to-r from-[#F5EFE4]/88 via-[#F5EFE4]/40 to-transparent',
    bottomScrimClass: 'from-[#F5EFE4]/60 via-transparent to-transparent',
    objectPosition: 'object-[74%_center] lg:object-right',
    originClass: 'origin-[70%_50%]',
    primaryCtaLabel: 'Explore Emerald Vault',
    secondaryCtaLabel: 'Book Private Viewing',
    secondaryCtaPage: 'bespoke',
    sparkles: [
      { id: 'pa-1', posClass: 'left-[62%] top-[51%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:3.4s] [animation-delay:0.3s]', tint: 'white' },
      { id: 'pa-2', posClass: 'left-[84%] top-[49%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:3.0s] [animation-delay:1.4s]', tint: 'emerald' },
      { id: 'pa-3', posClass: 'left-[89%] top-[53%]', sizeClass: 'w-5 h-5 sm:w-6 sm:h-6', timingClass: '[animation-duration:3.9s] [animation-delay:2.1s]', tint: 'champagne' },
    ],
  },
];

const ATELIER_SPLIT_SPARKLES: SparklePoint[] = [
  { id: 'split-1', posClass: 'left-[38%] top-[42%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:3.4s] [animation-delay:0.4s]', tint: 'white' },
  { id: 'split-2', posClass: 'left-[64%] top-[56%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:4.1s] [animation-delay:1.6s]', tint: 'champagne' },
  { id: 'split-3', posClass: 'left-[52%] top-[30%]', sizeClass: 'w-4 h-4 sm:w-6 sm:h-6', timingClass: '[animation-duration:3.1s] [animation-delay:2.4s]', tint: 'white' },
];

const RING_MODEL_LOOKBOOK = [
  {
    id: 'solitaire-style',
    styleName: 'Emerald-Cut Solitaire',
    meta: 'Platinum 950 · Baguette Sides',
    shapeMatch: 'Emerald',
    imageUrl: ringModelSolitaire,
    alt: 'Smiling model wearing an emerald-cut Zambian emerald solitaire ring with tapered diamond baguettes in platinum',
  },
  {
    id: 'halo-style',
    styleName: 'Oval Diamond Halo',
    meta: '18K Yellow Gold · Brilliant Halo',
    shapeMatch: 'Oval',
    imageUrl: ringModelHalo,
    alt: 'Laughing model on a sunlit terrace wearing an oval Zambian emerald diamond halo ring in 18K yellow gold',
  },
  {
    id: 'threestone-style',
    styleName: 'Cushion Three-Stone',
    meta: '18K White Gold · Side Diamonds',
    shapeMatch: 'Cushion',
    imageUrl: ringModelThreestone,
    alt: 'Smiling model at a sunlit cafe wearing a cushion-cut Zambian emerald three-stone ring in 18K white gold',
  },
] as const;

export function HomeView({
  onNavigate,
  onFilterGemstone,
  onFilterJewelry,
  onInspectGem,
  onInspectJewelry,
  onStartRingWithGem,
}: HomeViewProps) {
  const {
    gemstones,
    jewelryCollections,
    isWishlisted,
    toggleWishlistGemstone,
    toggleWishlistJewelry,
    formatPrice,
  } = useStore();
  const [visibleEmeraldsCount, setVisibleEmeraldsCount] = useState(8);
  const [visibleRingsCount, setVisibleRingsCount] = useState(8);

  const featuredGems = gemstones.slice(0, visibleEmeraldsCount);
  const featuredRings = jewelryCollections.slice(0, visibleRingsCount);
  const hasMoreEmeralds = visibleEmeraldsCount < gemstones.length;
  const hasMoreRings = visibleRingsCount < jewelryCollections.length;

  const handleOpenRingStyle = (shapeMatch: string) => {
    const matchedRing =
      jewelryCollections.find((r) =>
        `${r.shape ?? ''} ${r.title}`.toLowerCase().includes(shapeMatch.toLowerCase()),
      ) ?? jewelryCollections[0];
    if (matchedRing && onInspectJewelry) {
      onInspectJewelry(matchedRing);
    } else {
      onNavigate('jewelry');
    }
  };

  const [sceneIndex, setSceneIndex] = useState(0);
  const [prevSceneIndex, setPrevSceneIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSceneIndex((prev) => {
        setPrevSceneIndex(prev);
        return (prev + 1) % ATELIER_FILM_SCENES.length;
      });
    }, 5800);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeScene = ATELIER_FILM_SCENES[sceneIndex];
  const isLightScene = activeScene.tone === 'light';

  const handleSelectScene = (targetIdx: number) => {
    if (targetIdx === sceneIndex) return;
    setPrevSceneIndex(sceneIndex);
    setSceneIndex(targetIdx);
  };

  return (
    <div className="bg-[#FAF9FD]">
      {/* Section 1: Cinematic Multi-Scene Atelier Film Hero Banner */}
      <section
        className={`relative overflow-hidden flex flex-col lg:block lg:min-h-[640px] transition-colors duration-700 ${activeScene.bgClass} ${
          isLightScene ? 'text-[#00271E]' : 'text-white'
        }`}
      >
        {/* Top Unobstructed Image Stage on Mobile/Tablet (< lg), Full-Bleed Background on Desktop (lg+) */}
        <div
          className={`relative w-full aspect-[16/9] sm:h-[380px] md:h-[440px] lg:aspect-auto lg:h-auto lg:static overflow-hidden shrink-0 ${activeScene.bgClass}`}
        >
          {/* Crystal-Clear Crossfading Ultra-HD Studio Frames */}
          {ATELIER_FILM_SCENES.map((scene, idx) => {
            const isCurrent = idx === sceneIndex;
            const isExiting = idx === prevSceneIndex;
            return (
              <div
                key={scene.id}
                aria-hidden={!isCurrent}
                className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out ${scene.bgClass} ${
                  isCurrent ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <div className={`absolute inset-0 ${scene.frameShiftClass ?? ''}`}>
                  <img
                    src={scene.imageUrl}
                    alt={scene.title}
                    referrerPolicy="no-referrer"
                    decoding="sync"
                    className={`w-full h-full object-cover ${scene.objectPosition} ${scene.originClass} ${
                      isCurrent || isExiting ? 'animate-banner-approach' : ''
                    } ${!isPlaying ? 'banner-motion-paused' : ''}`}
                  />

                  {/* Subtle Optical Emerald Facet Sparkles (zero hazy sweep) */}
                  {isCurrent && (
                    <BannerSparkleOverlay
                      points={scene.sparkles}
                      paused={!isPlaying}
                      tone={scene.tone}
                      showSweep={false}
                    />
                  )}
                </div>

                {/* Desktop-only feather-soft left scrim strictly behind text — right 58% gemstone showcase stays 100% crisp & unobstructed */}
                <div
                  className={`hidden lg:block absolute inset-y-0 left-0 z-[3] w-[46%] ${scene.scrimClass}`}
                />
                <div
                  className={`hidden lg:block absolute inset-x-0 bottom-0 z-[3] h-20 bg-gradient-to-t ${scene.bottomScrimClass}`}
                />
              </div>
            );
          })}
        </div>

        {/* Hero Foreground Content — Below Image on Mobile/Tablet (< lg), Overlaid Left on Desktop (lg+) */}
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-24 lg:min-h-[640px] lg:flex lg:flex-col lg:justify-center">
          <div className="max-w-lg">
            <p
              className={`text-[11px] sm:text-xs font-mono tracking-[0.18em] uppercase mb-3 sm:mb-4 transition-colors duration-500 ${
                isLightScene ? 'text-[#765A2B]' : 'text-[#A5CFC1]'
              }`}
            >
              {activeScene.kicker}
            </p>
            <h1
              className={`font-serif text-[34px] sm:text-[44px] lg:text-[clamp(3rem,5vw,4.5rem)] leading-[1.06] lg:leading-[1.04] font-normal mb-4 lg:mb-5 transition-colors duration-500 ${
                isLightScene ? 'text-[#00271E]' : 'text-white'
              }`}
            >
              {activeScene.title}
            </h1>
            <p
              className={`text-[14px] sm:text-[15px] lg:text-base leading-[1.68] lg:leading-[1.7] max-w-[44ch] mb-7 lg:mb-9 transition-colors duration-500 ${
                isLightScene ? 'text-[#2F3033]' : 'text-white/90'
              }`}
            >
              {activeScene.description}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() =>
                  activeScene.primaryCtaPage
                    ? onNavigate(activeScene.primaryCtaPage)
                    : onFilterGemstone(activeScene.gemType)
                }
                className={`px-6 lg:px-7 py-3.5 text-white text-[11px] font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap min-h-[46px] text-center ${
                  isLightScene
                    ? 'bg-[#00271E] hover:bg-[#143D33]'
                    : 'bg-[#765A2B] hover:bg-[#9B7846]'
                }`}
              >
                {activeScene.primaryCtaLabel ?? 'Search Loose Gemstones'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate(activeScene.secondaryCtaPage ?? 'builder')}
                className={`px-6 lg:px-7 py-3.5 border text-[11px] font-bold tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap min-h-[46px] text-center ${
                  isLightScene
                    ? 'border-[#00271E] bg-white/85 text-[#00271E] hover:bg-[#00271E] hover:text-white'
                    : 'border-white/70 hover:border-white hover:bg-white/10 text-white'
                }`}
              >
                {activeScene.secondaryCtaLabel ?? 'Begin Bespoke Ring'}
              </button>
            </div>
          </div>

          {/* Banner Slide Switcher & Play/Pause Control */}
          <div
            className={`mt-8 sm:mt-10 lg:mt-16 pt-5 lg:pt-6 border-t flex flex-wrap items-center justify-between gap-4 transition-colors duration-500 ${
              isLightScene ? 'border-[#00271E]/15' : 'border-white/15'
            }`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
              {ATELIER_FILM_SCENES.map((scene, idx) => {
                const isCurrent = idx === sceneIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleSelectScene(idx)}
                    aria-label={`View banner ${scene.sceneLabel}`}
                    className={`px-3 py-1.5 text-[11px] font-mono tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                      isCurrent
                        ? isLightScene
                          ? 'bg-[#00271E] border-[#00271E] text-white'
                          : 'bg-white border-white text-[#00271E] font-bold'
                        : isLightScene
                          ? 'bg-white/75 border-[#00271E]/20 text-[#00271E] hover:border-[#00271E]'
                          : 'bg-black/35 border-white/25 text-white/85 hover:border-white'
                    }`}
                  >
                    <span className="hidden md:inline">{scene.sceneLabel}</span>
                    <span className="md:hidden">{scene.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Pause Atelier Film' : 'Play Atelier Film'}
              className={`inline-flex items-center gap-2 px-3.5 py-2 border text-[11px] font-mono tracking-[0.12em] uppercase transition-colors cursor-pointer shrink-0 ${
                isLightScene
                  ? 'bg-[#00271E] border-[#00271E] text-white hover:bg-[#143D33]'
                  : 'bg-[#00271E]/85 border-[#A5CFC1]/35 text-white hover:bg-[#143D33]'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Provenance Strip */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-[#DEDCE2]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div>
            <p className="font-serif text-xl font-medium text-[#00271E]">GIA, AGL &amp; Gübelin</p>
            <p className="text-xs text-[#717975] mt-1 leading-relaxed">
              Independent laboratory origin and treatment dossier included with every stone.
            </p>
          </div>
          <div>
            <p className="font-serif text-xl font-medium text-[#00271E]">Direct Zambian Sourcing</p>
            <p className="text-xs text-[#717975] mt-1 leading-relaxed">
              Curated directly from Kagem, Kafubu, Kamakanga, and Chantete emerald mines in Zambia.
            </p>
          </div>
          <div>
            <p className="font-serif text-xl font-medium text-[#00271E]">Hand-Forged Settings</p>
            <p className="text-xs text-[#717975] mt-1 leading-relaxed">
              Custom contoured to the exact millimeter dimensions of your chosen gemstone.
            </p>
          </div>
          <div>
            <p className="font-serif text-xl font-medium text-[#00271E]">Insured Global Delivery</p>
            <p className="text-xs text-[#717975] mt-1 leading-relaxed">
              Complimentary armored courier shipping and 30-day evaluation window.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Interactive Shop by Gemstone & Shop by Shape Showcase */}
      <ShopByGemstoneShapeSection
        onFilterGemstone={(type, shape) => onFilterGemstone(type, shape)}
        onBrowseAllShapes={() => onNavigate('gemstones')}
        onBrowseRings={() => onNavigate('jewelry')}
        onInspectGem={onInspectGem}
        onInspectJewelry={onInspectJewelry}
      />

      {/* Section 3: Featured Certified Zambian Emeralds Grid */}
      <section className="bg-white border-b border-[#DEDCE2] py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-mono tracking-[0.14em] uppercase text-[#765A2B] mb-2">
                Natural Zambian Emeralds · Direct Vault Selection
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E]">
                Featured Certified Zambian Emeralds
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gemstones')}
              className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.08em] uppercase text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>View All Emeralds ({gemstones.length.toLocaleString()})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredGems.map((gem) => {
              const saved = isWishlisted(gem.id);
              return (
                <article
                  key={gem.id}
                  className="group bg-white border border-[#DEDCE2] hover:border-[#00271E]/60 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,39,30,0.06)]"
                >
                  <div className="relative border-b border-[#EFEDF1]">
                    <button
                      type="button"
                      onClick={() => onInspectGem(gem)}
                      className="block w-full text-left cursor-pointer"
                    >
                      <GemCardMedia gem={gem} className="aspect-square" />
                    </button>
                    <span className="absolute top-3 left-3 bg-white/95 border border-[#DEDCE2] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#00271E] tracking-[0.06em]">
                      ID {gem.sku}
                    </span>
                    <button
                      type="button"
                      onClick={() => void toggleWishlistGemstone(gem)}
                      aria-label={saved ? `Remove ${gem.title} from wishlist` : `Save ${gem.title} to wishlist`}
                      className="absolute top-3 right-3 w-9 h-9 bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between bg-white">
                    <div>
                      <p className="text-[11px] font-mono text-[#9B7846] mb-1">
                        <span>Zambia</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{gem.carat.toFixed(2)} ct</span>
                        <span aria-hidden="true"> · </span>
                        <span>{gem.shape}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => onInspectGem(gem)}
                        className="text-left font-serif text-[17px] leading-snug font-medium text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer line-clamp-2"
                      >
                        {gem.title}
                      </button>
                      <p className="text-[11px] text-[#717975] mt-1 truncate">
                        {gem.clarity} · {gem.treatment}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#EFEDF1] flex items-center justify-between gap-2">
                      <span className="font-mono text-[15px] font-semibold text-[#00271E] tabular-nums">
                        {formatPrice(gem.price)}
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onInspectGem(gem)}
                          className="text-[11px] font-medium text-[#717975] hover:text-[#00271E] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartRingWithGem(gem)}
                          className="text-[11px] font-bold text-[#00271E] hover:text-[#765A2B] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Set in Ring
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="mt-10 flex flex-col items-center gap-3">
            <p className="text-xs font-mono text-[#717975] tabular-nums">
              Showing {featuredGems.length.toLocaleString()} of {gemstones.length.toLocaleString()} Certified Zambian Emeralds
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {hasMoreEmeralds && (
                <button
                  type="button"
                  onClick={() =>
                    setVisibleEmeraldsCount((prev) => Math.min(prev + 8, gemstones.length))
                  }
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#00271E] text-white text-xs font-bold tracking-[0.1em] uppercase hover:bg-[#143D33] transition-colors cursor-pointer whitespace-nowrap min-h-[46px]"
                >
                  <span>View More</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              )}
              {visibleEmeraldsCount > 8 && (
                <button
                  type="button"
                  onClick={() => setVisibleEmeraldsCount(8)}
                  className="px-5 py-3.5 border border-[#DEDCE2] bg-white text-[#2F3033] text-xs font-semibold tracking-[0.08em] uppercase hover:border-[#00271E] hover:text-[#00271E] transition-colors cursor-pointer whitespace-nowrap min-h-[46px]"
                >
                  Show Less
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3B: Featured Zambian Emerald Rings Grid */}
      {featuredRings.length > 0 && (
        <section className="bg-[#FAF9FD] border-b border-[#DEDCE2] py-16 lg:py-20">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-mono tracking-[0.14em] uppercase text-[#765A2B] mb-2">
                  Ready-to-Wear &amp; Custom-Set · Natural Zambia
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E]">
                  Featured Zambian Emerald Rings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('jewelry')}
                className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.08em] uppercase text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer self-start sm:self-auto"
              >
                <span>View All Rings ({jewelryCollections.length.toLocaleString()})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Editorial Model Lookbook Trio — Different Ring Styles Worn by Models */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-10">
              {RING_MODEL_LOOKBOOK.map((look) => (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => handleOpenRingStyle(look.shapeMatch)}
                  className="group relative aspect-[4/3] overflow-hidden bg-[#EFECE6] border border-[#DEDCE2] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00271E]"
                >
                  <img
                    src={look.imageUrl}
                    alt={look.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#041812]/80 via-[#041812]/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-mono text-[#E8D5B0] tracking-[0.06em]">
                        {look.meta}
                      </p>
                      <p className="font-serif text-xl font-medium text-white leading-snug mt-0.5">
                        {look.styleName}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/95 group-hover:text-[#E8D5B0] transition-colors whitespace-nowrap shrink-0">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredRings.map((piece) => {
                const saved = isWishlisted(piece.id);
                const handleOpenRing = () => {
                  if (onInspectJewelry) {
                    onInspectJewelry(piece);
                  } else {
                    onNavigate('jewelry');
                  }
                };
                return (
                  <article
                    key={piece.id}
                    className="group bg-white border border-[#DEDCE2] hover:border-[#00271E]/60 flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,39,30,0.06)]"
                  >
                    <div className="relative aspect-square bg-white border-b border-[#EFEDF1] overflow-hidden p-3 sm:p-4 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={handleOpenRing}
                        className="w-full h-full flex items-center justify-center cursor-pointer"
                        aria-label={`Inspect ${piece.title}`}
                      >
                        <img
                          src={piece.imageUrl}
                          alt={piece.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                        />
                      </button>

                      <span className="absolute top-3 left-3 bg-white/95 border border-[#DEDCE2] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#00271E] tracking-[0.06em]">
                        ID {piece.sku}
                      </span>

                      {piece.discountPct && piece.discountPct > 0 ? (
                        <span className="absolute bottom-3 left-3 bg-[#765A2B] text-white px-2 py-0.5 text-[10px] font-mono font-bold tracking-[0.06em] uppercase">
                          Save {piece.discountPct}%
                        </span>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => void toggleWishlistJewelry(piece)}
                        aria-label={saved ? `Remove ${piece.title} from wishlist` : `Save ${piece.title} to wishlist`}
                        className="absolute top-3 right-3 w-9 h-9 bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`}
                        />
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between bg-white">
                      <div>
                        <p className="text-[11px] font-mono text-[#9B7846] mb-1 truncate">
                          <span>{piece.metalLabel}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">{piece.caratTotal.toFixed(2)} ct</span>
                        </p>
                        <button
                          type="button"
                          onClick={handleOpenRing}
                          className="text-left font-serif text-[17px] leading-snug font-medium text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer line-clamp-2"
                        >
                          {piece.title}
                        </button>
                        <p className="text-[11px] text-[#717975] mt-1 truncate">
                          {piece.shape ? `${piece.shape} · ` : ''}Zambia
                          {piece.ringSize ? ` · Size ${piece.ringSize}` : ''}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#EFEDF1] flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-1.5 min-w-0">
                          <span className="font-mono text-[15px] font-semibold text-[#00271E] tabular-nums">
                            {formatPrice(piece.price)}
                          </span>
                          {piece.originalPrice && piece.originalPrice > piece.price ? (
                            <span className="font-mono text-[11px] text-[#8E9591] line-through tabular-nums">
                              {formatPrice(piece.originalPrice)}
                            </span>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={handleOpenRing}
                          className="text-[11px] font-bold text-[#00271E] hover:text-[#765A2B] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          View Ring
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-10 flex flex-col items-center gap-3">
              <p className="text-xs font-mono text-[#717975] tabular-nums">
                Showing {featuredRings.length.toLocaleString()} of {jewelryCollections.length.toLocaleString()} Zambian Emerald Rings
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {hasMoreRings && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleRingsCount((prev) => Math.min(prev + 8, jewelryCollections.length))
                    }
                    className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#00271E] text-white text-xs font-bold tracking-[0.1em] uppercase hover:bg-[#143D33] transition-colors cursor-pointer whitespace-nowrap min-h-[46px]"
                  >
                    <span>View More</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                )}
                {visibleRingsCount > 8 && (
                  <button
                    type="button"
                    onClick={() => setVisibleRingsCount(8)}
                    className="px-5 py-3.5 border border-[#DEDCE2] bg-white text-[#2F3033] text-xs font-semibold tracking-[0.08em] uppercase hover:border-[#00271E] hover:text-[#00271E] transition-colors cursor-pointer whitespace-nowrap min-h-[46px]"
                  >
                    Show Less
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Create Your Own Heirloom Piece (Interactive Zambian Emerald Model Showcase) */}
      <HeirloomShowcaseSection
        onNavigate={onNavigate}
        onFilterGemstone={(type, shape) => onFilterGemstone(type, shape)}
        onInspectGem={onInspectGem}
      />

      {/* Section 5: Shop Zambian Emeralds by Shape (Rings, Necklaces, Earrings & Hand Jewelry) */}
      <EmeraldJewelryByShapeSection
        onFilterGemstone={(type, shape) => onFilterGemstone(type, shape)}
        onFilterJewelry={(category, isGifts) =>
          onFilterJewelry ? onFilterJewelry(category, isGifts) : onNavigate('jewelry')
        }
        onInspectJewelry={onInspectJewelry}
      />


      {/* Section 6: Bespoke Atelier Craftsmanship Split */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] sm:min-h-[400px] overflow-hidden bg-[#070909] border border-[#DEDCE2]">
              <ResilientImage
                src={heroZambianVelvet}
                alt="Hand-crafted step-cut Zambian emerald and baguette diamond ring with pear emerald pendant on black silk velvet"
                fallbackTitle="Bespoke Zambian Emerald Craftsmanship"
                className="w-full h-full object-cover object-right origin-center animate-banner-breath"
              />
              <BannerSparkleOverlay
                points={ATELIER_SPLIT_SPARKLES}
                tone="dark"
                showSweep={false}
              />
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-mono tracking-[0.14em] uppercase text-[#765A2B] mb-3">
              Bespoke Emerald Atelier &amp; Direct Sourcing
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E] leading-tight mb-5">
              Zambian Green, Composed for Eternity.
            </h2>
            <p className="text-[15px] leading-[1.7] text-[#717975] mb-8">
              Unlike mass-cast mountings built to approximate sizes, every Zambian Emerald ring is
              milled and hand-set around the exact millimeter profile of your chosen stone. Save
              multiple custom ring drafts to your private account or book a one-on-one session with
              our emerald specialists.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-[#DEDCE2] py-6 mb-8">
              <div>
                <p className="text-xs font-mono text-[#9B7846] mb-1">01</p>
                <p className="text-sm font-bold text-[#00271E]">Select Stone</p>
                <p className="text-xs text-[#717975] mt-1">
                  Compare origin, clarity, and lab certificates.
                </p>
              </div>
              <div>
                <p className="text-xs font-mono text-[#9B7846] mb-1">02</p>
                <p className="text-sm font-bold text-[#00271E]">Choose Mounting</p>
                <p className="text-xs text-[#717975] mt-1">
                  Solitaire, pavé, halo, or three-stone in 18K or Platinum.
                </p>
              </div>
              <div>
                <p className="text-xs font-mono text-[#9B7846] mb-1">03</p>
                <p className="text-sm font-bold text-[#00271E]">Save or Commission</p>
                <p className="text-xs text-[#717975] mt-1">
                  Store designs in your account or order directly.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('builder')}
                className="px-6 py-3.5 bg-[#00271E] text-white text-xs font-bold tracking-[0.08em] uppercase hover:bg-[#143D33] transition-colors cursor-pointer min-h-[44px]"
              >
                Begin Bespoke Ring
              </button>
              <button
                type="button"
                onClick={() => onNavigate('bespoke')}
                className="px-6 py-3.5 border border-[#00271E] bg-white text-[#00271E] text-xs font-bold tracking-[0.08em] uppercase hover:bg-[#00271E] hover:text-white transition-colors cursor-pointer min-h-[44px]"
              >
                Private Consultation
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
