import React from 'react';
import { CheckCircle2, Heart, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import type { GemstoneItem, JewelryPiece } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { GemCardMedia, ResilientImage } from './GemVisual';

interface ProductDetailModalProps {
  gemstone: GemstoneItem | null;
  jewelry: JewelryPiece | null;
  onClose: () => void;
  onStartRingWithGem: (gem: GemstoneItem) => void;
}

export function ProductDetailModal({
  gemstone,
  jewelry,
  onClose,
  onStartRingWithGem,
}: ProductDetailModalProps) {
  const {
    isWishlisted,
    toggleWishlistGemstone,
    toggleWishlistJewelry,
    addToCart,
    formatPrice,
    setCartOpen,
  } = useStore();

  if (!gemstone && !jewelry) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#00271E]/50 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#DEDCE2] max-w-4xl w-full max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close detail view"
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-white border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:bg-[#EFEDF1] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {gemstone && (
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Media & Certificate Summary */}
            <div className="md:col-span-5 bg-[#FAF9FD] border-b md:border-b-0 md:border-r border-[#DEDCE2] flex flex-col justify-between p-6">
              <div>
                <GemCardMedia gem={gemstone} className="aspect-square border border-[#EFEDF1]" />

                <div className="mt-4 bg-white border border-[#DEDCE2] p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-[#00271E]">
                    <ShieldCheck className="w-4 h-4 text-[#765A2B]" />
                    <span>{gemstone.certification} Certified Dossier</span>
                  </div>
                  <p className="text-xs font-mono text-[#717975] tabular-nums">
                    Report #{gemstone.certificateNumber}
                  </p>
                  <div className="pt-2 border-t border-[#EFEDF1] space-y-1.5 text-[11px] text-[#555B58]">
                    <p className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00271E]" />
                      <span>Conflict-free verified provenance</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00271E]" />
                      <span>Complimentary insured armored shipping</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00271E]" />
                      <span>30-day inspection &amp; lifetime care</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Full Gemological Specifications & Selection Actions */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B] mb-1.5">
                  {gemstone.diamondOrigin
                    ? `${gemstone.diamondOrigin} Diamond · ${gemstone.certification}`
                    : `${gemstone.variety} · ${gemstone.origin}`}
                </p>
                <h2 className="font-serif text-3xl text-[#00271E] leading-snug">
                  {gemstone.title}
                </h2>
                <p className="font-mono text-2xl font-semibold text-[#00271E] mt-2.5 tabular-nums">
                  {formatPrice(gemstone.price)}
                </p>
                <p className="text-sm text-[#555B58] leading-relaxed mt-3.5">
                  {gemstone.description}
                </p>

                {/* Complete Two-Column Gemological Spec Grid */}
                <dl className="mt-5 border-t border-[#DEDCE2] pt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 text-xs">
                  {[
                    ['SKU', gemstone.sku],
                    ['Carat Weight', `${gemstone.carat.toFixed(2)} ct`],
                    ['Shape', gemstone.shape],
                    ['Cut Grade', gemstone.cutGrade],
                    ['Color Grade', gemstone.colorGrade],
                    ['Clarity', gemstone.clarity],
                    ['Dimensions', gemstone.dimensionsMm],
                    ['L:W Ratio', gemstone.lwRatio ? gemstone.lwRatio.toFixed(2) : 'Balanced'],
                    ['Depth / Table', gemstone.depthPct && gemstone.tablePct ? `${gemstone.depthPct}% / ${gemstone.tablePct}%` : 'Ideal Proportions'],
                    ['Polish / Symmetry', gemstone.polish && gemstone.symmetry ? `${gemstone.polish} / ${gemstone.symmetry}` : 'Excellent'],
                    ['Fluorescence', gemstone.fluorescence ?? 'None'],
                    ['Treatment', gemstone.treatment],
                    ['Origin', gemstone.origin],
                    ['Lab Report', `${gemstone.certification} #${gemstone.certificateNumber}`],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="py-2 border-b border-[#EFEDF1] flex items-center justify-between gap-3"
                    >
                      <dt className="text-[#717975]">{k}</dt>
                      <dd className="text-[#00271E] font-medium font-mono tabular-nums text-right">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartRingWithGem(gemstone);
                  }}
                  className="w-full py-3.5 px-5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors cursor-pointer min-h-[46px]"
                >
                  Select This Stone for Ring Builder
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart({
                        cartKey: `gem_${gemstone.id}`,
                        itemType: 'gemstone',
                        title: gemstone.title,
                        subtitle: `${gemstone.origin} · ${gemstone.shape} · ${gemstone.certification}`,
                        price: gemstone.price,
                        quantity: 1,
                        imageUrl: gemstone.imageUrl,
                        swatchColor: gemstone.swatchColor,
                        meta: { gemstoneId: gemstone.id },
                      });
                      onClose();
                      setCartOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#00271E] text-[#00271E] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#00271E] hover:text-white transition-colors cursor-pointer min-h-[44px]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Buy Loose</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleWishlistGemstone(gemstone)}
                    className="inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#DEDCE2] text-[#00271E] text-xs font-bold uppercase tracking-[0.06em] hover:border-[#00271E] transition-colors cursor-pointer min-h-[44px]"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isWishlisted(gemstone.id) ? 'fill-[#00271E] text-[#00271E]' : ''
                      }`}
                    />
                    <span>{isWishlisted(gemstone.id) ? 'Saved' : 'Wishlist'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {jewelry && (
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-6 bg-[#EFEDF1]">
              <ResilientImage
                src={jewelry.imageUrl}
                alt={jewelry.title}
                fallbackTitle={jewelry.title}
                className="w-full h-full min-h-[300px] object-cover"
              />
            </div>

            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-xs text-[#717975] mb-1.5">
                  {jewelry.collection} · {jewelry.category} · {jewelry.metalLabel}
                </p>
                <h2 className="font-serif text-3xl text-[#00271E] leading-snug">{jewelry.title}</h2>
                <p className="font-mono text-xl font-medium text-[#00271E] mt-3 tabular-nums">
                  {formatPrice(jewelry.price)}
                </p>
                <p className="text-sm text-[#717975] leading-relaxed mt-4">{jewelry.description}</p>

                <ul className="mt-6 border-t border-[#DEDCE2] pt-4 space-y-2 text-xs text-[#00271E]">
                  {jewelry.details.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="text-[#9B7846]">·</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    addToCart({
                      cartKey: `jwl_${jewelry.id}`,
                      itemType: 'jewelry',
                      title: jewelry.title,
                      subtitle: `${jewelry.metalLabel} · ${jewelry.primaryGem}`,
                      price: jewelry.price,
                      quantity: 1,
                      imageUrl: jewelry.imageUrl,
                      meta: { jewelryId: jewelry.id },
                    });
                    onClose();
                    setCartOpen(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-[#00271E] text-white text-xs font-medium uppercase tracking-[0.06em] hover:bg-[#143D33] transition-colors cursor-pointer min-h-[44px]"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Shopping Bag</span>
                </button>
                <button
                  type="button"
                  onClick={() => void toggleWishlistJewelry(jewelry)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 border border-[#DEDCE2] text-[#00271E] text-xs font-medium uppercase tracking-[0.05em] hover:border-[#00271E] transition-colors cursor-pointer min-h-[44px]"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isWishlisted(jewelry.id) ? 'fill-[#00271E] text-[#00271E]' : ''
                    }`}
                  />
                  <span>{isWishlisted(jewelry.id) ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
