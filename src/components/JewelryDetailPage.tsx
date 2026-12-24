import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  FileCheck2,
  Heart,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { JewelryPiece } from '../data/catalog';
import type { SettingKind } from '../data/settingsCatalog';
import { ResilientImage } from './GemVisual';
import type { ActivePage } from './Navbar';

interface JewelryDetailPageProps {
  piece: JewelryPiece;
  onSelectAnotherPiece: (piece: JewelryPiece) => void;
  onCustomizeJewelry: (piece: JewelryPiece, kind: SettingKind) => void;
  onBackToCatalog: () => void;
  onNavigate: (page: ActivePage) => void;
}

const US_RING_SIZES = ['4', '4.5', '5', '5.5', '6', '6.25', '6.5', '7', '7.5', '8', '8.5', '9', '9.5', '10'];

export function JewelryDetailPage({
  piece,
  onSelectAnotherPiece,
  onCustomizeJewelry,
  onBackToCatalog,
  onNavigate,
}: JewelryDetailPageProps) {
  const {
    jewelryCollections,
    formatPrice,
    isWishlisted,
    toggleWishlistJewelry,
    addToCart,
    setCartOpen,
  } = useStore();

  const gallery = useMemo(() => {
    const imgs = piece.galleryImages && piece.galleryImages.length > 0 ? piece.galleryImages : [piece.imageUrl];
    return Array.from(new Set(imgs.filter(Boolean)));
  }, [piece]);

  const [activeImage, setActiveImage] = useState<string>(gallery[0] ?? piece.imageUrl);
  const [selectedSize, setSelectedSize] = useState<string>(
    piece.ringSize ? String(piece.ringSize) : '6.5'
  );

  const saved = isWishlisted(piece.id);
  const hasDiscount = Boolean(piece.originalPrice && piece.originalPrice > piece.price);

  const similarRings = useMemo(() => {
    return jewelryCollections
      .filter((r) => r.id !== piece.id)
      .sort((a, b) => {
        const shapeA = a.shape === piece.shape ? 0 : 1;
        const shapeB = b.shape === piece.shape ? 0 : 1;
        const metalA = a.metalLabel === piece.metalLabel ? 0 : 1;
        const metalB = b.metalLabel === piece.metalLabel ? 0 : 1;
        return shapeA - shapeB || metalA - metalB || Math.abs(a.price - piece.price) - Math.abs(b.price - piece.price);
      })
      .slice(0, 4);
  }, [jewelryCollections, piece]);

  const handleAddToCart = () => {
    addToCart(
      {
        cartKey: `jwl_${piece.id}_sz_${selectedSize}`,
        itemType: 'jewelry',
        title: `${piece.title} (ID: ${piece.sku})`,
        subtitle: `${piece.metalLabel} · US Size ${selectedSize} · ${piece.primaryGem}`,
        price: piece.price,
        quantity: 1,
        imageUrl: piece.imageUrl,
        swatchColor: piece.accentHex,
        meta: {
          jewelryId: piece.id,
          ringSize: selectedSize,
        },
      },
      false
    );
    setCartOpen(false);
    onNavigate('cart');
  };

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-20">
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
              onClick={onBackToCatalog}
              className="hover:text-[#00271E] cursor-pointer"
            >
              Zambian Emerald Rings
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="font-mono text-[#00271E] font-medium">ID #{piece.sku}</span>
          </nav>

          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00271E] hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Zambian Emerald Rings</span>
          </button>
        </div>

        {/* Main 2-Column E-Commerce Ring Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Crisp 1:1 Studio Gallery */}
          <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-28">
            <div className="bg-white border border-[#DEDCE2] overflow-hidden">
              <div className="relative aspect-square bg-white p-6 sm:p-10 flex items-center justify-center">
                <ResilientImage
                  src={activeImage}
                  alt={piece.title}
                  fallbackTitle={piece.title}
                  className="w-full h-full object-contain"
                />
                <span className="absolute top-4 left-4 bg-[#00271E] text-white px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.1em]">
                  Zambian Emerald
                </span>
                <span className="absolute top-4 right-4 bg-white/95 border border-[#DEDCE2] px-2.5 py-1 text-[10px] font-mono text-[#00271E] font-semibold">
                  ID: {piece.sku}
                </span>
                {hasDiscount && piece.discountPct && (
                  <span className="absolute bottom-4 left-4 bg-[#9B1C1C] text-white px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.08em]">
                    Save {piece.discountPct}%
                  </span>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-2 p-3 border-t border-[#EFEDF1] bg-[#FAF9FD]">
                  {gallery.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={`aspect-square bg-white p-1.5 border transition-colors cursor-pointer ${
                        activeImage === img
                          ? 'border-[#00271E] ring-1 ring-[#00271E]'
                          : 'border-[#DEDCE2] hover:border-[#00271E]/50'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${piece.title} view ${i + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { icon: Truck, title: 'Free Shipping', sub: 'Insured worldwide' },
                { icon: RefreshCw, title: '30-Day Returns', sub: 'Hassle-free refund' },
                { icon: ShieldCheck, title: 'Lifetime Warranty', sub: 'Atelier guaranteed' },
                { icon: FileCheck2, title: 'Zambian Origin', sub: 'Natural certified' },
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

          {/* Right Column: Specifications & Purchase Actions */}
          <div className="lg:col-span-6 bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-6">
            <div className="space-y-2 border-b border-[#EFEDF1] pb-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                  {piece.metalLabel} · Zambia · ID #{piece.sku}
                </p>
                <button
                  type="button"
                  onClick={() => void toggleWishlistJewelry(piece)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F3033] hover:text-[#00271E] cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`} />
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#00271E] leading-snug">
                {piece.title}
              </h1>
              <p className="text-xs text-[#717975] leading-relaxed">{piece.description}</p>

              <div className="pt-2 flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-[#00271E]">
                    {formatPrice(piece.price)}
                  </span>
                  {hasDiscount && piece.originalPrice && (
                    <span className="font-mono text-base line-through text-[#717975] tabular-nums">
                      {formatPrice(piece.originalPrice)}
                    </span>
                  )}
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    piece.availability === 'unavailable'
                      ? 'text-[#B42318]'
                      : piece.availability === 'upcoming'
                        ? 'text-[#B86314]'
                        : 'text-[#15803D]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {piece.availability === 'unavailable'
                      ? 'Currently Not Available'
                      : piece.availability === 'upcoming'
                        ? piece.launchDate
                          ? `Upcoming · Launching ${piece.launchDate}`
                          : 'Upcoming Release · Coming Soon'
                        : piece.readyToShip
                          ? 'In Stock · Ready to Ship'
                          : 'Crafted to Order'}
                  </span>
                </span>
              </div>
            </div>

            {/* Ring Size Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
                  Select US Ring Size
                </span>
                <span className="text-[11px] font-mono text-[#765A2B]">
                  Stock Size: US {piece.ringSize ?? 6.5}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {US_RING_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2 text-xs font-mono border transition-colors cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#00271E] text-white border-[#00271E]'
                        : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Purchase Actions */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={piece.availability === 'unavailable' || piece.availability === 'upcoming'}
                onClick={handleAddToCart}
                className={`w-full inline-flex items-center justify-center gap-2 py-4 px-6 text-xs font-bold tracking-[0.1em] uppercase transition-colors min-h-[48px] ${
                  piece.availability === 'unavailable' || piece.availability === 'upcoming'
                    ? 'bg-[#E5E7E6] text-[#6B726F] cursor-not-allowed'
                    : 'bg-[#00271E] text-white hover:bg-[#143D33] cursor-pointer'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {piece.availability === 'upcoming'
                    ? 'Upcoming Release — Coming Soon'
                    : piece.availability === 'unavailable'
                      ? 'Currently Not Available'
                      : `Add to Shopping Cart — ${formatPrice(piece.price)}`}
                </span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onCustomizeJewelry(piece, 'ring')}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 border border-[#00271E] text-[#00271E] text-xs font-bold tracking-[0.08em] uppercase hover:bg-[#00271E] hover:text-white transition-colors cursor-pointer min-h-[44px]"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Customize Setting</span>
                </button>
                <button
                  type="button"
                  onClick={() => void toggleWishlistJewelry(piece)}
                  className="inline-flex items-center justify-center gap-2 py-3.5 px-4 border border-[#DEDCE2] text-[#00271E] text-xs font-bold tracking-[0.08em] uppercase hover:border-[#00271E] transition-colors cursor-pointer min-h-[44px]"
                >
                  <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`} />
                  <span>{saved ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                </button>
              </div>
            </div>

            {/* Quick Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#EFEDF1]">
              {[
                { label: 'Product ID', value: piece.sku },
                { label: 'Carat Weight', value: `${piece.caratTotal.toFixed(2)} ct` },
                { label: 'Shape', value: piece.rawShape ?? piece.shape ?? 'Emerald Cut' },
                { label: 'Metal', value: piece.metalLabel },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#FAF9FD] border border-[#EFEDF1] p-3">
                  <p className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#717975]">
                    {stat.label}
                  </p>
                  <p className="text-xs font-semibold text-[#00271E] mt-0.5 truncate">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Detailed Ring Specifications */}
            <div className="pt-2 border-t border-[#EFEDF1] space-y-2">
              <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#00271E]">
                Ring Specifications
              </p>
              <div className="divide-y divide-[#EFEDF1] text-xs">
                {[
                  ['Product ID / SKU', piece.sku],
                  ['Center Stone Weight', `${piece.caratTotal.toFixed(2)} ct`],
                  ['Gemstone Origin', piece.origin ?? 'Zambia'],
                  ['Shape', piece.rawShape ?? piece.shape ?? 'Emerald Cut'],
                  ['Precious Metal', piece.metalLabel],
                  ['Ring Size', `US ${selectedSize}`],
                  ['Stone Dimensions', piece.dimensionsMm ?? 'Certified Calibrated'],
                  ['Enhancement', piece.enhancement ?? 'Standard'],
                ].map(([label, val]) => (
                  <div key={label} className="py-2.5 flex items-center justify-between gap-4">
                    <span className="text-[#717975] uppercase text-[10.5px] tracking-[0.06em]">
                      {label}
                    </span>
                    <span className="font-mono font-medium text-[#00271E] text-right">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Similar Zambian Emerald Rings */}
        {similarRings.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                  Compare Similar Pieces
                </p>
                <h2 className="font-serif text-2xl font-medium text-[#00271E]">
                  More Zambian Emerald Rings
                </h2>
              </div>
              <button
                type="button"
                onClick={onBackToCatalog}
                className="text-xs font-medium text-[#00271E] underline underline-offset-4 cursor-pointer"
              >
                View All Rings ({jewelryCollections.length.toLocaleString()})
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {similarRings.map((ring) => (
                <button
                  key={ring.id}
                  type="button"
                  onClick={() => onSelectAnotherPiece(ring)}
                  className="group bg-white border border-[#DEDCE2] hover:border-[#00271E] transition-all text-left cursor-pointer flex flex-col"
                >
                  <div className="aspect-square w-full bg-white p-4 border-b border-[#EFEDF1] flex items-center justify-center overflow-hidden">
                    <ResilientImage
                      src={ring.imageUrl}
                      alt={ring.title}
                      fallbackTitle={ring.title}
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="p-4 space-y-1.5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase text-[#765A2B]">
                      <span>{ring.caratTotal.toFixed(2)} ct · {ring.rawShape ?? ring.shape}</span>
                      <span className="text-[#717975]">{ring.sku}</span>
                    </div>
                    <p className="font-serif text-base font-medium text-[#00271E] group-hover:underline line-clamp-2">
                      {ring.title}
                    </p>
                    <p className="text-[11px] text-[#717975]">{ring.metalLabel}</p>
                    <p className="pt-2 mt-auto font-mono text-sm font-semibold tabular-nums text-[#00271E]">
                      {formatPrice(ring.price)}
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
