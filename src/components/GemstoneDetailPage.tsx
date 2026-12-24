import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  ChevronRight,
  FileCheck2,
  Gem,
  Heart,
  Play,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { GemstoneItem } from '../data/catalog';
import {
  PENDANT_SETTING_CATALOG,
  RING_SETTING_CATALOG,
  type SettingKind,
} from '../data/settingsCatalog';
import { BuilderProgressBar, ConciergeActionStrip } from './BuilderProgressBar';
import { GemCardMedia } from './GemVisual';
import { GemstoneVideoPlayer } from './GemstoneVideoPlayer';
import { MountedJewelryVisual } from './MountedJewelryVisual';
import type { ActivePage } from './Navbar';

interface GemstoneDetailPageProps {
  gem: GemstoneItem;
  onAddToSetting: (gem: GemstoneItem, kind: SettingKind) => void;
  onAddLooseToCartAndGo: (gem: GemstoneItem) => void;
  onSelectAnotherGem: (gem: GemstoneItem) => void;
  onBackToSearch: () => void;
  onNavigate: (page: ActivePage) => void;
}

const QUALITY_LABELS = ['A · Good', 'AA · Better', 'AAA · Fine', 'AAAA · Heirloom', 'AAAAA · Museum'];

function resolveQualityLabel(gem: GemstoneItem): string {
  if (gem.qualityTier !== undefined) return QUALITY_LABELS[gem.qualityTier];
  if (gem.price >= 20000 || gem.certification === 'Gübelin') return QUALITY_LABELS[4];
  if (gem.price >= 9500 || gem.cutGrade === 'Ideal') return QUALITY_LABELS[3];
  if (gem.price >= 4500) return QUALITY_LABELS[2];
  if (gem.price >= 2000) return QUALITY_LABELS[1];
  return QUALITY_LABELS[0];
}

export function GemstoneDetailPage({
  gem,
  onAddToSetting,
  onAddLooseToCartAndGo,
  onSelectAnotherGem,
  onBackToSearch,
  onNavigate,
}: GemstoneDetailPageProps) {
  const { gemstones, formatPrice, isWishlisted, toggleWishlistGemstone } = useStore();
  const [galleryTab, setGalleryTab] = useState<'studio' | 'video' | 'ring' | 'pendant' | 'certificate'>('studio');

  const saved = isWishlisted(gem.id);
  const pricePerCarat = Math.round(gem.price / Math.max(gem.carat, 0.1));
  const qualityLabel = resolveQualityLabel(gem);

  const previewRingSetting = RING_SETTING_CATALOG[0];
  const previewPendantSetting = PENDANT_SETTING_CATALOG[0];

  const similarStones = useMemo(() => {
    return gemstones
      .filter((g) => g.id !== gem.id && g.type === gem.type)
      .sort((a, b) => {
        const shapeA = a.shape === gem.shape ? 0 : 1;
        const shapeB = b.shape === gem.shape ? 0 : 1;
        return shapeA - shapeB || Math.abs(a.carat - gem.carat) - Math.abs(b.carat - gem.carat);
      })
      .slice(0, 4);
  }, [gemstones, gem]);

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-20">
      {/* Top 3-Step Interactive Progress Bar */}
      <BuilderProgressBar
        activeStep={1}
        settingKind="ring"
        selectedGem={gem}
        onStepGemClick={onBackToSearch}
        onStepSettingClick={() => onAddToSetting(gem, 'ring')}
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-10">
        {/* Breadcrumb + Back Link */}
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
              onClick={onBackToSearch}
              className="hover:text-[#00271E] cursor-pointer"
            >
              Natural {gem.type}s
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span>{gem.shape}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="font-mono text-[#00271E] font-medium">Item #{gem.sku}</span>
          </nav>

          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00271E] hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Search Results</span>
          </button>
        </div>

        {/* Main 2-Column GemsNY Product Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: High-Clarity Studio Gallery + Interactive Preview Switcher */}
          <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-28">
            <div className="bg-white border border-[#DEDCE2] overflow-hidden">
              <div className="relative">
                {galleryTab === 'studio' && (
                  <div className="relative">
                    <GemCardMedia gem={gem} className="aspect-square" />
                    <button
                      type="button"
                      onClick={() => setGalleryTab('video')}
                      className="absolute bottom-4 right-4 inline-flex items-center gap-2 px-3.5 py-2 bg-[#00271E]/95 text-white text-[11px] font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] shadow-md transition-colors cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-[#FFD799] text-[#FFD799]" />
                      <span>Play 360° Video</span>
                    </button>
                  </div>
                )}

                {galleryTab === 'video' && (
                  <GemstoneVideoPlayer gem={gem} autoPlay className="aspect-[4/3]" />
                )}

                {galleryTab === 'ring' && (
                  <MountedJewelryVisual
                    gem={gem}
                    setting={previewRingSetting}
                    metal="14k-white"
                    size="hero"
                  />
                )}

                {galleryTab === 'pendant' && (
                  <MountedJewelryVisual
                    gem={gem}
                    setting={previewPendantSetting}
                    metal="14k-white"
                    size="hero"
                  />
                )}

                {galleryTab === 'certificate' && (
                  <div className="aspect-[4/3] bg-gradient-to-br from-[#FAF9FC] to-[#ECEAEF] p-6 sm:p-8 flex items-center justify-center">
                    <div className="w-full max-w-md bg-white border border-[#DEDCE2] p-6 shadow-sm space-y-4">
                      <div className="flex items-center justify-between border-b border-[#DEDCE2] pb-3">
                        <div>
                          <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
                            Gemological Origin Report
                          </p>
                          <p className="font-serif text-xl font-medium text-[#00271E]">
                            {gem.certification} Certified Dossier
                          </p>
                        </div>
                        <Award className="w-7 h-7 text-[#765A2B]" />
                      </div>
                      <dl className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
                        <div>
                          <dt className="text-[10px] uppercase text-[#717975]">Report Number</dt>
                          <dd className="font-mono font-semibold text-[#00271E]">
                            {gem.certificateNumber}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase text-[#717975]">Species / Variety</dt>
                          <dd className="font-medium text-[#2F3033]">{gem.variety}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase text-[#717975]">Weight &amp; Shape</dt>
                          <dd className="font-mono text-[#2F3033]">
                            {gem.carat.toFixed(2)} ct · {gem.shape}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase text-[#717975]">Measurements</dt>
                          <dd className="font-mono text-[#2F3033]">{gem.dimensionsMm}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase text-[#717975]">Geographic Origin</dt>
                          <dd className="font-medium text-[#00271E]">{gem.origin}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase text-[#717975]">Treatment</dt>
                          <dd className="font-medium text-[#2F3033]">{gem.treatment}</dd>
                        </div>
                      </dl>
                      <p className="text-[11px] text-[#717975] border-t border-[#EFEDF1] pt-3">
                        Original laboratory certificate accompanies your shipment in a sealed folio.
                      </p>
                    </div>
                  </div>
                )}

                {galleryTab !== 'video' && (
                  <>
                    <span className="absolute top-4 left-4 bg-[#00271E] text-white px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.1em]">
                      {gem.certification} Certified
                    </span>
                    <span className="absolute top-4 right-4 bg-white/95 border border-[#DEDCE2] px-2.5 py-1 text-[10px] font-mono text-[#2F3033]">
                      Item #{gem.sku}
                    </span>
                  </>
                )}
              </div>

              {/* 5 Gallery Thumb Switcher Buttons including HD 360° Video */}
              <div className="grid grid-cols-5 border-t border-[#DEDCE2] bg-[#FAF9FD]">
                {[
                  { key: 'studio', label: 'Photo' },
                  { key: 'video', label: '360° Video' },
                  { key: 'ring', label: 'In Ring' },
                  { key: 'pendant', label: 'In Pendant' },
                  { key: 'certificate', label: `${gem.certification} Report` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setGalleryTab(tab.key as typeof galleryTab)}
                    className={`py-3 px-1.5 text-[11px] font-semibold tracking-[0.03em] border-r last:border-r-0 border-[#DEDCE2] transition-colors cursor-pointer inline-flex items-center justify-center gap-1 ${
                      galleryTab === tab.key
                        ? 'bg-white text-[#00271E] border-t-2 border-t-[#00271E]'
                        : 'text-[#717975] hover:text-[#00271E] hover:bg-white/70'
                    }`}
                  >
                    {tab.key === 'video' && (
                      <Play className="w-3 h-3 shrink-0 fill-current" />
                    )}
                    <span className="truncate">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Trust Assurance Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { icon: Truck, title: 'Free Shipping', sub: 'Insured worldwide' },
                { icon: RefreshCw, title: '30-Day Returns', sub: 'Hassle-free refund' },
                { icon: ShieldCheck, title: 'Lifetime Warranty', sub: 'Atelier guaranteed' },
                { icon: FileCheck2, title: `${gem.certification} Certified`, sub: 'Origin verified' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white border border-[#DEDCE2] px-3 py-2.5 flex items-center gap-2.5"
                >
                  <item.icon className="w-4 h-4 text-[#765A2B] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#00271E] truncate">{item.title}</p>
                    <p className="text-[10px] text-[#717975] truncate">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Contiguous GemsNY Purchase & "Add To..." Decision Module */}
          <div className="lg:col-span-6 bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-6">
            {/* Header Block */}
            <div className="space-y-2 border-b border-[#EFEDF1] pb-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                  {gem.certification} Certified · {gem.origin} · Item #{gem.sku}
                </p>
                <button
                  type="button"
                  onClick={() => void toggleWishlistGemstone(gem)}
                  aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`} />
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#00271E] leading-snug">
                {gem.certification} Certified {gem.carat.toFixed(2)} Carat {gem.shape} {gem.type}
              </h1>
              <p className="text-xs text-[#717975] leading-relaxed">{gem.description}</p>

              <div className="pt-2 flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-[#00271E]">
                    {formatPrice(gem.price)}
                  </span>
                  {gem.originalPrice && gem.originalPrice > gem.price && (
                    <span className="font-mono text-base line-through tabular-nums text-[#717975]">
                      {formatPrice(gem.originalPrice)}
                    </span>
                  )}
                  <span className="font-mono text-xs tabular-nums text-[#717975]">
                    ({formatPrice(pricePerCarat)} / ct)
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    gem.availability === 'unavailable'
                      ? 'text-[#B42318]'
                      : gem.availability === 'upcoming'
                        ? 'text-[#B86314]'
                        : 'text-[#15803D]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {gem.availability === 'unavailable'
                      ? 'Currently Not Available'
                      : gem.availability === 'upcoming'
                        ? gem.launchDate
                          ? `Upcoming · Launching ${gem.launchDate}`
                          : 'Upcoming Release · Coming Soon'
                        : 'In Stock · Ready to Mount or Ship Loose'}
                  </span>
                </span>
              </div>
            </div>

            {/* GemsNY Signature "Add To..." Selector: Ring · Pendant · Bracelet · Cart */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
                  Choose How You Would Like This Gemstone
                </p>
                <span className="text-[11px] text-[#717975]">Hand-set by Master Jewelers</span>
              </div>

              {/* Primary Custom Setting Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onAddToSetting(gem, 'ring')}
                  className="group flex items-center justify-between px-5 py-4 bg-[#00271E] text-white hover:bg-[#143D33] transition-colors cursor-pointer text-left"
                >
                  <div>
                    <span className="block text-xs font-bold tracking-[0.09em] uppercase">
                      Add to Ring
                    </span>
                    <span className="block text-[11px] text-white/75 mt-0.5">
                      Preview inside {RING_SETTING_CATALOG.length} ring styles
                    </span>
                  </div>
                  <Sparkles className="w-4 h-4 text-[#FFD799] shrink-0 group-hover:scale-110 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => onAddToSetting(gem, 'pendant')}
                  className="group flex items-center justify-between px-5 py-4 bg-[#00271E] text-white hover:bg-[#143D33] transition-colors cursor-pointer text-left"
                >
                  <div>
                    <span className="block text-xs font-bold tracking-[0.09em] uppercase">
                      Add to Pendant
                    </span>
                    <span className="block text-[11px] text-white/75 mt-0.5">
                      Preview inside {PENDANT_SETTING_CATALOG.length} pendant styles
                    </span>
                  </div>
                  <Gem className="w-4 h-4 text-[#FFD799] shrink-0 group-hover:scale-110 transition-transform" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onAddToSetting(gem, 'bracelet')}
                  className="flex items-center justify-between px-5 py-3.5 border border-[#00271E] bg-white text-[#00271E] hover:bg-[#FAF9FD] transition-colors cursor-pointer text-left"
                >
                  <div>
                    <span className="block text-xs font-bold tracking-[0.08em] uppercase">
                      Add to Bracelet
                    </span>
                    <span className="block text-[11px] text-[#717975] mt-0.5">
                      Custom bracelet mountings
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#765A2B] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onAddLooseToCartAndGo(gem)}
                  className="flex items-center justify-between px-5 py-3.5 border border-[#765A2B] bg-[#FAF9FD] text-[#00271E] hover:bg-[#EFEDF1] transition-colors cursor-pointer text-left"
                >
                  <div>
                    <span className="block text-xs font-bold tracking-[0.08em] uppercase">
                      Add Loose to Cart
                    </span>
                    <span className="block text-[11px] text-[#717975] mt-0.5">
                      Buy unmounted stone directly
                    </span>
                  </div>
                  <ShoppingBag className="w-4 h-4 text-[#765A2B] shrink-0" />
                </button>
              </div>
            </div>

            {/* Quick Highlights Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#EFEDF1]">
              {[
                { label: 'Shape', value: gem.shape },
                { label: 'Carat Weight', value: `${gem.carat.toFixed(2)} ct` },
                { label: 'Quality Grade', value: qualityLabel },
                { label: 'Enhancement', value: gem.treatment === 'Unheated' ? 'No Oil / Unheated' : gem.treatment },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#FAF9FD] border border-[#EFEDF1] p-3">
                  <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#717975]">
                    {stat.label}
                  </p>
                  <p className="text-xs font-semibold text-[#00271E] mt-0.5">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Phone · Email · Message Concierge Bar */}
            <div className="pt-2 border-t border-[#EFEDF1]">
              <ConciergeActionStrip referenceLabel={`${gem.title} (Item #${gem.sku})`} />
            </div>
          </div>
        </div>

        {/* Full Gemstone Specifications Table (GemsNY Style) */}
        <section className="bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-5">
          <div className="border-b border-[#DEDCE2] pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                Laboratory &amp; Gemological Profile
              </p>
              <h2 className="font-serif text-2xl font-medium text-[#00271E] mt-0.5">
                Gemstone Details — Item #{gem.sku}
              </h2>
            </div>
            <span className="font-mono text-xs text-[#717975]">
              Certificate #{gem.certificateNumber}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-0 text-xs">
            {[
              ['Item Number (SKU)', gem.sku],
              ['Gemstone Type', `Natural ${gem.type} (${gem.variety})`],
              ['Carat Weight', `${gem.carat.toFixed(2)} ct`],
              ['Shape & Cut', `${gem.shape} · ${gem.cutGrade}`],
              ['Quality Grade', qualityLabel],
              ['Color Description', gem.colorGrade],
              ['Clarity Grade', gem.clarity],
              ['Exact Dimensions', gem.dimensionsMm],
              ['Geographic Origin', gem.origin],
              ['Enhancement / Treatment', gem.treatment === 'Unheated' ? 'Unheated / Zero Oil' : gem.treatment],
              ['Certification Lab', `${gem.certification} (${gem.certificateNumber})`],
              ['Polish & Symmetry', `${gem.polish ?? 'Excellent'} / ${gem.symmetry ?? 'Excellent'}`],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-4 py-3 border-b border-[#EFEDF1]"
              >
                <span className="text-[#717975] uppercase tracking-[0.06em] text-[11px]">
                  {label}
                </span>
                <span className="font-medium text-[#00271E] text-right">{value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Similar Certified Stones */}
        {similarStones.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                  Compare Alternatives
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#00271E]">
                  Similar Certified {gem.type}s
                </h2>
              </div>
              <button
                type="button"
                onClick={onBackToSearch}
                className="text-xs font-medium text-[#00271E] underline underline-offset-4 cursor-pointer"
              >
                View All {gem.type}s
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similarStones.map((stone) => (
                <button
                  key={stone.id}
                  type="button"
                  onClick={() => onSelectAnotherGem(stone)}
                  className="group bg-white border border-[#DEDCE2] hover:border-[#00271E] transition-all text-left cursor-pointer flex flex-col"
                >
                  <div className="relative border-b border-[#EFEDF1]">
                    <GemCardMedia gem={stone} className="aspect-square" />
                    <span className="absolute top-2.5 left-2.5 bg-white/95 border border-[#DEDCE2] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#00271E]">
                      ID {stone.sku}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5 flex-1 flex flex-col">
                    <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#765A2B]">
                      {stone.shape} · {stone.carat.toFixed(2)} ct · {stone.certification}
                    </p>
                    <p className="font-serif text-base font-medium text-[#00271E] group-hover:underline line-clamp-2">
                      {stone.title}
                    </p>
                    <p className="text-[11px] text-[#717975]">{stone.origin}</p>
                    <p className="pt-2 mt-auto font-mono text-sm font-semibold tabular-nums text-[#00271E]">
                      {formatPrice(stone.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
