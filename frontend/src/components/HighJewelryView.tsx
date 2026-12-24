import React, { useEffect, useState } from 'react';
import { Eye, Heart } from 'lucide-react';
import type { JewelryCategory, JewelryPiece } from '../data/catalog';
import type { SettingKind } from '../data/settingsCatalog';
import { useStore } from '../context/StoreContext';
import { ResilientImage } from './GemVisual';
import type { ActivePage } from './Navbar';

interface HighJewelryViewProps {
  mode?: 'jewelry' | 'gifts';
  initialCategory: JewelryCategory | 'All';
  onInspectJewelry: (piece: JewelryPiece) => void;
  onCustomizeJewelry: (piece: JewelryPiece, kind: SettingKind) => void;
  onNavigate: (page: ActivePage) => void;
}

const CATEGORIES: (JewelryCategory | 'All')[] = [
  'All',
  'Engagement Rings',
  'Wedding Bands',
  'Necklaces',
  'Earrings',
  'Bracelets',
];

export function HighJewelryView({
  mode = 'jewelry',
  initialCategory,
  onInspectJewelry,
  onCustomizeJewelry,
  onNavigate,
}: HighJewelryViewProps) {
  const {
    jewelryCollections: fallback,
    isWishlisted,
    toggleWishlistJewelry,
    addToCart,
    setCartOpen,
    formatPrice,
  } = useStore();
  const [category, setCategory] = useState<JewelryCategory | 'All'>(initialCategory);
  const [items, setItems] = useState<JewelryPiece[]>(fallback);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category !== 'All') params.set('category', category);
        const res = await fetch(`/api/collections?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Failed');
        const data = (await res.json()) as { items: JewelryPiece[] };
        setItems(data.items);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setItems(
          category === 'All' ? fallback : fallback.filter((p) => p.category === category)
        );
      } finally {
        setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [category, fallback]);

  const isGifts = mode === 'gifts';

  const handleAddReadyPieceToCart = (piece: JewelryPiece) => {
    addToCart(
      {
        cartKey: `jwl_${piece.id}`,
        itemType: 'jewelry',
        title: piece.title,
        subtitle: `${piece.metalLabel} · ${piece.primaryGem}`,
        price: piece.price,
        quantity: 1,
        imageUrl: piece.imageUrl,
        swatchColor: piece.accentHex,
        meta: { jewelryId: piece.id },
      },
      false,
    );
    setCartOpen(false);
    onNavigate('cart');
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#DEDCE2]">
        <div>
          <p className="text-xs font-mono tracking-[0.14em] uppercase text-[#765A2B] mb-2">
            {isGifts
              ? 'Curated Luxury Gifts · Certified Zambian Emeralds'
              : 'Signature & Ready-to-Ship Zambian Emerald Atelier'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E]">
            {isGifts
              ? 'Zambian Emerald Gifts & Heirloom Keepsakes'
              : 'Zambian Emerald High Jewelry & Bridal'}
          </h1>
          <p className="text-xs text-[#717975] mt-2 max-w-2xl">
            Click any piece to open its full product detail page with HD 360° studio video, or
            customize the stone into your preferred Ring, Pendant, or Bracelet setting.
          </p>
        </div>
        <p className="text-xs text-[#717975] font-mono tabular-nums">
          {loading ? 'Loading collection...' : `${items.length} curated pieces`}
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="py-5 border-b border-[#DEDCE2] flex items-center gap-2.5 overflow-x-auto">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] border ${
              category === cat
                ? 'bg-[#00271E] text-white border-[#00271E]'
                : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-8">
        {items.map((piece) => {
          const saved = isWishlisted(piece.id);
          const defaultKind: SettingKind =
            piece.category === 'Necklaces'
              ? 'pendant'
              : piece.category === 'Bracelets'
                ? 'bracelet'
                : 'ring';
          return (
            <article
              key={piece.id}
              className="group bg-white border border-[#DEDCE2] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00271E]/40 hover:shadow-[0_14px_34px_rgba(0,39,30,0.08)]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#EFEDF1]">
                <button
                  type="button"
                  onClick={() => onInspectJewelry(piece)}
                  className="block w-full h-full cursor-pointer"
                >
                  <ResilientImage
                    src={piece.imageUrl}
                    alt={piece.title}
                    fallbackTitle={piece.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>
                <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/95 border border-[#DEDCE2] text-[10px] font-mono uppercase tracking-[0.06em] text-[#00271E]">
                  {piece.category}
                </span>
                <button
                  type="button"
                  onClick={() => void toggleWishlistJewelry(piece)}
                  aria-label={saved ? `Remove ${piece.title} from wishlist` : `Save ${piece.title} to wishlist`}
                  className="absolute top-3 right-3 w-10 h-10 bg-white/95 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer"
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-[#00271E] text-[#00271E]' : ''}`} />
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-[#9B7846] mb-1.5">
                    <span>{piece.collection}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{piece.metalLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{piece.readyToShip ? 'Ready to Ship' : 'Made to Order'}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onInspectJewelry(piece)}
                    className="text-left font-serif text-xl font-medium text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer"
                  >
                    {piece.title}
                  </button>
                  <p className="text-xs text-[#717975] mt-1.5">{piece.primaryGem}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFEDF1] space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-base font-semibold text-[#00271E] tabular-nums">
                      {formatPrice(piece.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onInspectJewelry(piece)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00271E] hover:text-[#765A2B] underline underline-offset-4 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Full Details &amp; 360°</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onCustomizeJewelry(piece, defaultKind)}
                      className="py-2.5 px-3 bg-[#00271E] text-white text-[11px] font-bold tracking-[0.06em] uppercase hover:bg-[#143D33] transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
                    >
                      {defaultKind === 'pendant'
                        ? 'Select Pendant'
                        : defaultKind === 'bracelet'
                          ? 'Select Bracelet'
                          : 'Select Ring'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddReadyPieceToCart(piece)}
                      className="py-2.5 px-3 border border-[#00271E] text-[#00271E] text-[11px] font-bold tracking-[0.06em] uppercase hover:bg-[#00271E] hover:text-white transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
