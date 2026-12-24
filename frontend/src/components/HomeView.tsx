import React, { useEffect, useState } from 'react';
import { ArrowRight, Heart, Pause, Play } from 'lucide-react';
import {
  ATELIER_IMAGE,
  HERO_EMERALD_VAULT,
  HERO_IMAGE,
  type GemstoneItem,
  type GemstoneType,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { GemCardMedia, ResilientImage } from './GemVisual';
import type { ActivePage } from './Navbar';
import { ShopByGemstoneShapeSection } from './ShopByGemstoneShapeSection';
import { HeirloomShowcaseSection } from './HeirloomShowcaseSection';
import { BannerSparkleOverlay, type SparklePoint } from './BannerSparkleOverlay';

interface HomeViewProps {
  onNavigate: (page: ActivePage) => void;
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string) => void;
  onInspectGem: (gem: GemstoneItem) => void;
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
  tone: 'dark' | 'light';
  objectPosition: string;
  originClass: string;
  frameShiftClass?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  secondaryCtaPage?: ActivePage;
  sparkles: SparklePoint[];
}

const ATELIER_FILM_SCENES: FilmScene[] = [
  {
    id: 'emeralds',
    kicker: 'HIGH JEWELRY · LIVE SHIMMER FILM',
    title: 'Radiant Zambian Emeralds',
    description:
      'Hand-matched Zambian emerald drop earrings, halo pendants, and solitaire rings—cut for extraordinary brilliance in natural daylight.',
    imageUrl: '/images/hero_radiant_emerald_clean.jpg',
    gemType: 'Emerald',
    sceneLabel: '01 · Radiant Zambian Emeralds',
    tone: 'light',
    objectPosition: 'object-[70%_center] lg:object-right',
    originClass: 'origin-[72%_46%]',
    primaryCtaLabel: 'Explore Emerald Suite',
    secondaryCtaLabel: 'Book Private Viewing',
    secondaryCtaPage: 'bespoke',
    sparkles: [
      { id: 'em-1', posClass: 'left-[78%] top-[46%]', sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', timingClass: '[animation-duration:3.1s] [animation-delay:0.2s]', tint: 'white' },
      { id: 'em-2', posClass: 'left-[82%] top-[55%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:3.7s] [animation-delay:1.1s]', tint: 'champagne' },
      { id: 'em-3', posClass: 'left-[74%] top-[76%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:2.9s] [animation-delay:1.9s]', tint: 'white' },
      { id: 'em-4', posClass: 'left-[77%] top-[41%]', sizeClass: 'w-4 h-4 sm:w-6 sm:h-6', timingClass: '[animation-duration:4.1s] [animation-delay:0.7s]', tint: 'emerald' },
    ],
  },
  {
    id: 'glamour',
    kicker: 'HIGH JEWELRY ATELIER',
    title: 'Zambian Emerald Glamour',
    description:
      'Statement Zambian emerald rings, necklaces, and drop earrings crafted in 18K gold and platinum—certified for vivid bluish-green saturation and timeless brilliance.',
    imageUrl: '/images/hero_emerald_model_glamour.jpg',
    gemType: 'Emerald',
    sceneLabel: '02 · Zambian Emerald Glamour',
    tone: 'dark',
    objectPosition: 'object-center',
    originClass: 'origin-[66%_50%]',
    primaryCtaLabel: 'Explore High Jewelry',
    secondaryCtaLabel: 'Design Bespoke Ring',
    sparkles: [
      { id: 'sp-1', posClass: 'left-[62%] top-[36%]', sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', timingClass: '[animation-duration:3.2s] [animation-delay:0.3s]', tint: 'emerald' },
      { id: 'sp-2', posClass: 'left-[73%] top-[48%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:2.8s] [animation-delay:1.4s]', tint: 'white' },
      { id: 'sp-3', posClass: 'left-[66%] top-[60%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:3.9s] [animation-delay:0.8s]', tint: 'emerald' },
      { id: 'sp-4', posClass: 'left-[79%] top-[33%]', sizeClass: 'w-4 h-4 sm:w-5 sm:h-5', timingClass: '[animation-duration:3.5s] [animation-delay:2.1s]', tint: 'white' },
    ],
  },
  {
    id: 'kagem-vault',
    kicker: 'KAGEM & KAFUBU DIRECT PROVENANCE',
    title: 'Loose Zambian Emeralds',
    description:
      'Rare GIA, AGL, and Gübelin certified loose Zambian emeralds—from no-oil collector octagons to matched pear pairs—sourced directly from Kagem and Kafubu mines.',
    imageUrl: HERO_EMERALD_VAULT,
    gemType: 'Emerald',
    sceneLabel: '03 · Loose Zambian Vault',
    tone: 'dark',
    objectPosition: 'object-center',
    originClass: 'origin-[68%_54%]',
    primaryCtaLabel: 'Search Loose Emeralds',
    secondaryCtaLabel: 'Begin Bespoke Ring',
    sparkles: [
      { id: 'rb-1', posClass: 'left-[60%] top-[52%]', sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', timingClass: '[animation-duration:3.0s] [animation-delay:0.2s]', tint: 'emerald' },
      { id: 'rb-2', posClass: 'left-[74%] top-[44%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:3.6s] [animation-delay:1.3s]', tint: 'white' },
      { id: 'rb-3', posClass: 'left-[84%] top-[54%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:2.9s] [animation-delay:2.0s]', tint: 'white' },
      { id: 'rb-4', posClass: 'left-[48%] top-[46%]', sizeClass: 'w-4 h-4 sm:w-6 sm:h-6', timingClass: '[animation-duration:4.0s] [animation-delay:0.9s]', tint: 'emerald' },
    ],
  },
  {
    id: 'bespoke-rings',
    kicker: 'HAND-FORGED HAUTE JOAILLERIE',
    title: 'Bespoke Emerald Rings',
    description:
      'Pair any loose certified Zambian emerald with our Essential, Majestic, or Nature mountings—crafted to measure with complimentary inside engraving.',
    imageUrl: HERO_IMAGE,
    gemType: 'Emerald',
    sceneLabel: '04 · Bespoke Emerald Rings',
    tone: 'light',
    objectPosition: 'object-[68%_center] lg:object-right',
    originClass: 'origin-[66%_50%]',
    primaryCtaLabel: 'Explore Loose Emeralds',
    secondaryCtaLabel: 'Begin Bespoke Ring',
    sparkles: [
      { id: 'br-1', posClass: 'left-[64%] top-[42%]', sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', timingClass: '[animation-duration:3.3s] [animation-delay:0.4s]', tint: 'emerald' },
      { id: 'br-2', posClass: 'left-[72%] top-[52%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:2.8s] [animation-delay:1.5s]', tint: 'white' },
      { id: 'br-3', posClass: 'left-[60%] top-[58%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:3.8s] [animation-delay:0.9s]', tint: 'white' },
    ],
  },
  {
    id: 'atelier-craft',
    kicker: 'PRIVATE EMERALD ATELIER',
    title: 'Zambian High Jewelry',
    description:
      'One-of-a-kind Zambian emerald necklaces, drop earrings, and bridal suites created in small editions by master goldsmiths with insured global delivery.',
    imageUrl: ATELIER_IMAGE,
    gemType: 'Emerald',
    sceneLabel: '05 · Atelier Craft',
    tone: 'light',
    objectPosition: 'object-[62%_60%] lg:object-[58%_58%]',
    originClass: 'origin-[66%_55%]',
    primaryCtaLabel: 'Explore Emerald Vault',
    secondaryCtaLabel: 'Book Private Viewing',
    secondaryCtaPage: 'bespoke',
    sparkles: [
      { id: 'ac-1', posClass: 'left-[64%] top-[44%]', sizeClass: 'w-7 h-7 sm:w-9 sm:h-9', timingClass: '[animation-duration:3.4s] [animation-delay:0.3s]', tint: 'white' },
      { id: 'ac-2', posClass: 'left-[75%] top-[56%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:3.0s] [animation-delay:1.4s]', tint: 'champagne' },
      { id: 'ac-3', posClass: 'left-[58%] top-[64%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:3.9s] [animation-delay:2.1s]', tint: 'white' },
    ],
  },
];

const ATELIER_SPLIT_SPARKLES: SparklePoint[] = [
  { id: 'split-1', posClass: 'left-[38%] top-[42%]', sizeClass: 'w-6 h-6 sm:w-8 sm:h-8', timingClass: '[animation-duration:3.4s] [animation-delay:0.4s]', tint: 'white' },
  { id: 'split-2', posClass: 'left-[64%] top-[56%]', sizeClass: 'w-5 h-5 sm:w-7 sm:h-7', timingClass: '[animation-duration:4.1s] [animation-delay:1.6s]', tint: 'champagne' },
  { id: 'split-3', posClass: 'left-[52%] top-[30%]', sizeClass: 'w-4 h-4 sm:w-6 sm:h-6', timingClass: '[animation-duration:3.1s] [animation-delay:2.4s]', tint: 'white' },
];

export function HomeView({
  onNavigate,
  onFilterGemstone,
  onInspectGem,
  onStartRingWithGem,
}: HomeViewProps) {
  const { gemstones, isWishlisted, toggleWishlistGemstone, formatPrice } = useStore();
  const featuredList = gemstones.filter((g) => g.featured);
  const featuredGems = (featuredList.length > 0 ? featuredList : gemstones).slice(0, 6);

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

  return (
    <div className="bg-[#FAF9FD]">
      {/* Section 1: Cinematic Multi-Scene Atelier Film Hero Banner */}
      <section
        className={`relative overflow-hidden flex flex-col lg:block lg:min-h-[620px] transition-colors duration-700 ${
          isLightScene
            ? 'bg-[#EFECE6] text-[#00271E]'
            : 'bg-[#06291E] lg:bg-[#040A08] text-white'
        }`}
      >
        {/* Top Unobstructed Image Stage on Mobile/Tablet (< lg), Full-Bleed Background on Desktop (lg+) */}
        <div
          className={`relative w-full h-[270px] sm:h-[360px] md:h-[420px] lg:h-auto lg:static overflow-hidden shrink-0 ${
            isLightScene ? 'bg-[#EFECE6]' : 'bg-[#040A08]'
          }`}
        >
          {/* Crystal-Clear Crossfading Studio Frames with Smooth Dolly-In Approach & Facet Sparkles */}
          {ATELIER_FILM_SCENES.map((scene, idx) => {
            const isCurrent = idx === sceneIndex;
            const isExiting = idx === prevSceneIndex;
            const sceneLight = scene.tone === 'light';
            return (
              <div
                key={scene.id}
                aria-hidden={!isCurrent}
                className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-out ${
                  sceneLight ? 'bg-[#EFECE6]' : 'bg-[#040A08]'
                } ${
                  isCurrent ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <div className={`absolute inset-0 ${scene.frameShiftClass ?? ''}`}>
                  <img
                    src={scene.imageUrl}
                    alt={scene.title}
                    referrerPolicy="no-referrer"
                    decoding="sync"
                    className={`w-full h-full object-cover ${scene.objectPosition} ${scene.originClass} contrast-[1.03] saturate-[1.05] ${
                      isCurrent || isExiting ? 'animate-banner-approach' : ''
                    } ${!isPlaying ? 'banner-motion-paused' : ''}`}
                  />

                  {/* Optical Diamond/Gemstone Sparkle Glints & Soft Studio Spotlight Sweep */}
                  {isCurrent && (
                    <BannerSparkleOverlay
                      points={scene.sparkles}
                      paused={!isPlaying}
                      tone={scene.tone}
                      showSweep
                    />
                  )}
                </div>

                {/* Desktop-only left-side text scrim—blends seamlessly over shifted light frames while keeping gemstone subject crystal-clear */}
                {sceneLight ? (
                  <div className="hidden lg:block absolute inset-y-0 left-0 z-[3] w-[56%] bg-gradient-to-r from-[#EFECE6] from-[38%] via-[#EFECE6]/85 via-[62%] to-transparent" />
                ) : (
                  <div className="hidden lg:block absolute inset-y-0 left-0 z-[3] w-[46%] bg-gradient-to-r from-[#040A08]/65 via-[#040A08]/25 via-60% to-transparent" />
                )}
                {/* Desktop-only minimal bottom edge gradient strictly behind the Atelier Film control */}
                <div
                  className={`hidden lg:block absolute inset-x-0 bottom-0 z-[3] h-24 bg-gradient-to-t ${
                    sceneLight ? 'from-[#EFECE6]/85 via-[#EFECE6]/35 to-transparent' : 'from-[#040A08]/65 to-transparent'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Hero Foreground Content — Below Image on Mobile/Tablet (< lg), Overlaid Left on Desktop (lg+) */}
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-24 lg:min-h-[620px] lg:flex lg:flex-col lg:justify-center">
          <div className="max-w-xl">
            <p
              className={`text-[11px] sm:text-xs font-mono tracking-[0.18em] uppercase mb-3 sm:mb-4 transition-colors duration-500 ${
                isLightScene ? 'text-[#765A2B]' : 'text-[#A5CFC1]'
              }`}
            >
              {activeScene.kicker}
            </p>
            <h1
              className={`font-serif text-[34px] sm:text-[44px] lg:text-[clamp(3rem,5.5vw,4.75rem)] leading-[1.06] lg:leading-[1.04] font-normal mb-4 lg:mb-5 transition-colors duration-500 ${
                isLightScene ? 'text-[#00271E]' : 'text-white'
              }`}
            >
              {activeScene.title}
            </h1>
            <p
              className={`text-[14px] sm:text-[15px] lg:text-base leading-[1.68] lg:leading-[1.7] max-w-[46ch] mb-7 lg:mb-9 transition-colors duration-500 ${
                isLightScene ? 'text-[#2F3033]' : 'text-white/90'
              }`}
            >
              {activeScene.description}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onFilterGemstone(activeScene.gemType)}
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

          {/* Atelier Film Play/Pause Control */}
          <div
            className={`mt-8 sm:mt-10 lg:mt-16 pt-5 lg:pt-6 border-t flex items-center justify-end transition-colors duration-500 ${
              isLightScene ? 'border-[#00271E]/15' : 'border-white/15'
            }`}
          >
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
              <span>Atelier Film</span>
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
      />

      {/* Section 3: Featured Certified Emeralds Grid */}
      <section className="bg-white border-b border-[#DEDCE2] py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-mono tracking-[0.14em] uppercase text-[#765A2B] mb-2">
                Curated Vault Selection
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E]">
                Featured Certified Emeralds
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gemstones')}
              className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.08em] uppercase text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <span>View Full Vault ({gemstones.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredGems.map((gem) => {
              const saved = isWishlisted(gem.id);
              return (
                <article
                  key={gem.id}
                  className="group bg-[#FAF9FD] border border-[#DEDCE2] flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => onInspectGem(gem)}
                      className="block w-full text-left cursor-pointer"
                    >
                      <GemCardMedia gem={gem} />
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleWishlistGemstone(gem)}
                      aria-label={saved ? `Remove ${gem.title} from wishlist` : `Save ${gem.title} to wishlist`}
                      className="absolute top-3 right-3 w-10 h-10 bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`}
                      />
                    </button>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                    <div>
                      <p className="text-xs font-mono text-[#9B7846] mb-1.5">
                        <span>{gem.origin.split('(')[0].trim()}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{gem.carat.toFixed(2)} ct</span>
                        <span aria-hidden="true"> · </span>
                        <span>{gem.certification}</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => onInspectGem(gem)}
                        className="text-left font-serif text-xl font-medium text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer"
                      >
                        {gem.title}
                      </button>
                      <p className="text-xs text-[#717975] mt-1">
                        {gem.shape} · {gem.treatment}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#EFEDF1] flex items-center justify-between gap-3">
                      <span className="font-mono text-[15px] font-medium text-[#00271E] tabular-nums">
                        {formatPrice(gem.price)}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onInspectGem(gem)}
                          className="text-xs font-medium text-[#717975] hover:text-[#00271E] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => onStartRingWithGem(gem)}
                          className="text-xs font-bold text-[#00271E] hover:text-[#765A2B] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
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
        </div>
      </section>

      {/* Section 4: Create Your Own Heirloom Piece (Interactive Sapphire / Ruby / Emerald Model Showcase) */}
      <HeirloomShowcaseSection
        onNavigate={onNavigate}
        onFilterGemstone={(type, shape) => onFilterGemstone(type, shape)}
        onInspectGem={onInspectGem}
      />


      {/* Section 6: Bespoke Atelier Craftsmanship Split */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] sm:min-h-[400px] overflow-hidden bg-[#EFEDF1] border border-[#DEDCE2]">
              <ResilientImage
                src={HERO_IMAGE}
                alt="Hand-crafted step-cut Zambian emerald and baguette diamond ring on sunlit travertine"
                fallbackTitle="Bespoke Zambian Emerald Craftsmanship"
                className="w-full h-full object-cover object-right origin-center animate-banner-breath"
              />
              <BannerSparkleOverlay
                points={ATELIER_SPLIT_SPARKLES}
                tone="light"
                showSweep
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
