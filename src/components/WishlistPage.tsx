import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Heart,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useStore, type WishlistDoc } from '../context/StoreContext';
import type { ActivePage } from './Navbar';

interface WishlistPageProps {
  onNavigate: (page: ActivePage) => void;
  onInspectWishlistItem: (item: WishlistDoc) => void;
}

type WishlistFilter = 'all' | 'gemstone' | 'jewelry' | 'setting';

export function WishlistPage({
  onNavigate,
  onInspectWishlistItem,
}: WishlistPageProps) {
  const {
    wishlist,
    formatPrice,
    removeFromWishlist,
    clearWishlist,
    moveWishlistItemToCart,
    showToast,
  } = useStore();

  const [filter, setFilter] = useState<WishlistFilter>('all');

  const counts = useMemo(
    () => ({
      all: wishlist.length,
      gemstone: wishlist.filter((w) => w.itemType === 'gemstone').length,
      jewelry: wishlist.filter((w) => w.itemType === 'jewelry').length,
      setting: wishlist.filter((w) => w.itemType === 'setting').length,
    }),
    [wishlist]
  );

  const filtered = useMemo(
    () => (filter === 'all' ? wishlist : wishlist.filter((w) => w.itemType === filter)),
    [wishlist, filter]
  );

  const totalValue = useMemo(
    () => filtered.reduce((sum, item) => sum + item.price, 0),
    [filtered]
  );

  const handleMoveAllToBag = () => {
    filtered.forEach((item) => moveWishlistItemToCart(item));
    showToast(
      `Added ${filtered.length} saved piece${filtered.length === 1 ? '' : 's'} to your shopping bag.`
    );
    onNavigate('cart');
  };

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-24">
      {/* Header Banner */}
      <div className="bg-white border-b border-[#DEDCE2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
              Personal Vault · Saved Products
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E] mt-1 flex items-center gap-3">
              <span>Your Wishlist ({wishlist.length})</span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('gemstones')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00271E] hover:underline underline-offset-4 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Exploring Vault</span>
            </button>
            {wishlist.length > 0 && (
              <button
                type="button"
                onClick={handleMoveAllToBag}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#DFBE72]" />
                <span>Move All to Bag</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {wishlist.length === 0 ? (
          <div className="max-w-xl mx-auto bg-white border border-[#DEDCE2] p-12 text-center space-y-5">
            <div className="w-14 h-14 mx-auto bg-[#FAF9FD] border border-[#DEDCE2] flex items-center justify-center text-[#00271E]">
              <Heart className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-serif text-3xl font-medium text-[#00271E]">
                Your Wishlist is Empty
              </h2>
              <p className="text-sm text-[#717975] leading-relaxed">
                Save your favorite certified emeralds, sapphires, rubies, fine jewelry pieces, and
                custom settings to compare and revisit anytime.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('gemstones')}
                className="px-6 py-3 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] cursor-pointer"
              >
                Explore Certified Gemstones
              </button>
              <button
                type="button"
                onClick={() => onNavigate('jewelry')}
                className="px-6 py-3 border border-[#00271E] text-[#00271E] text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#EFEDF1] cursor-pointer"
              >
                Browse High Jewelry
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Filter Tabs + Summary Bar */}
            <div className="bg-white border border-[#DEDCE2] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: 'all', label: `All Saved (${counts.all})` },
                    { key: 'gemstone', label: `Gemstones (${counts.gemstone})` },
                    { key: 'jewelry', label: `Fine Jewelry (${counts.jewelry})` },
                    { key: 'setting', label: `Settings (${counts.setting})` },
                  ] as { key: WishlistFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`px-3.5 py-2 text-xs font-semibold tracking-[0.04em] border transition-colors cursor-pointer ${
                      filter === tab.key
                        ? 'bg-[#00271E] text-white border-[#00271E]'
                        : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-5 text-xs">
                <div className="text-right">
                  <span className="text-[#717975] mr-2">Showing Value:</span>
                  <span className="font-mono font-semibold text-[#00271E] tabular-nums">
                    {formatPrice(totalValue)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => void clearWishlist()}
                  className="text-xs font-medium text-[#717975] hover:text-[#BA1A1A] underline underline-offset-4 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Product Grid */}
            {filtered.length === 0 ? (
              <div className="bg-white border border-[#DEDCE2] p-10 text-center">
                <p className="font-serif text-xl text-[#00271E]">
                  No saved items in this category yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((item) => (
                  <article
                    key={item.id}
                    className="group bg-white border border-[#DEDCE2] hover:border-[#00271E]/60 transition-colors flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="relative aspect-square bg-white border-b border-[#EFEDF1] overflow-hidden p-3 sm:p-4 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => onInspectWishlistItem(item)}
                          className="w-full h-full flex items-center justify-center cursor-pointer"
                          aria-label={`Inspect ${item.title}`}
                        >
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <span
                              className="w-16 h-16 rounded-full border border-[#DEDCE2] shadow-inner"
                              style={{ backgroundColor: item.swatchColor || '#0E5B45' }}
                            />
                          )}
                        </button>

                        <span className="absolute top-3 left-3 bg-[#00271E]/90 text-white px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.1em]">
                          {item.itemType === 'gemstone'
                            ? 'Gemstone'
                            : item.itemType === 'setting'
                              ? 'Setting'
                              : 'Fine Jewelry'}
                        </span>

                        <button
                          type="button"
                          onClick={() => void removeFromWishlist(item.id)}
                          aria-label={`Remove ${item.title} from wishlist`}
                          className="absolute top-3 right-3 w-9 h-9 bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:text-[#BA1A1A] hover:border-[#BA1A1A] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-5 space-y-1.5">
                        <p className="text-xs text-[#717975] line-clamp-1">{item.subtitle}</p>
                        <button
                          type="button"
                          onClick={() => onInspectWishlistItem(item)}
                          className="block text-left cursor-pointer"
                        >
                          <h2 className="font-serif text-xl font-medium text-[#00271E] hover:underline underline-offset-4 leading-snug">
                            {item.title}
                          </h2>
                        </button>
                        <p className="font-mono text-base font-semibold text-[#00271E] pt-1 tabular-nums">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-3 border-t border-[#EFEDF1] flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => moveWishlistItemToCart(item)}
                        className="flex-1 py-2.5 px-4 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Bag</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onInspectWishlistItem(item)}
                        className="py-2.5 px-3.5 border border-[#DEDCE2] text-[#00271E] text-[11px] font-semibold uppercase tracking-[0.06em] hover:border-[#00271E] transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Inspect</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Bottom Continue Banner */}
            <div className="bg-[#00271E] text-white p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-serif text-2xl">Ready to bring your favorites home?</p>
                <p className="text-xs text-white/75 mt-1">
                  Every order includes complimentary insured worldwide FedEx Priority delivery and
                  sealed laboratory certification.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('cart')}
                className="px-5 py-3 bg-[#DFBE72] text-[#00271E] text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#ECD08B] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>View Shopping Bag</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
