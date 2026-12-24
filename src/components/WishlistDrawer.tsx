import React from 'react';
import { ArrowRight, ExternalLink, Heart, ShoppingBag, Sparkles, Trash2, X } from 'lucide-react';
import { useStore, type WishlistDoc } from '../context/StoreContext';

interface WishlistDrawerProps {
  onOpenWishlistPage: () => void;
  onInspectWishlistItem: (item: WishlistDoc) => void;
  onOpenCartPage: () => void;
}

export function WishlistDrawer({
  onOpenWishlistPage,
  onInspectWishlistItem,
  onOpenCartPage,
}: WishlistDrawerProps) {
  const {
    wishlist,
    wishlistOpen,
    setWishlistOpen,
    formatPrice,
    removeFromWishlist,
    moveWishlistItemToCart,
    showToast,
  } = useStore();

  if (!wishlistOpen) return null;

  const totalValue = wishlist.reduce((sum, item) => sum + item.price, 0);

  const handleMoveAllToBag = () => {
    wishlist.forEach((item) => moveWishlistItemToCart(item));
    setWishlistOpen(false);
    showToast(`Added ${wishlist.length} saved piece${wishlist.length === 1 ? '' : 's'} to your shopping bag.`);
    onOpenCartPage();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#00271E]/45 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved wishlist"
      onClick={() => setWishlistOpen(false)}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#DEDCE2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#DEDCE2] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 fill-[#00271E] text-[#00271E]" />
              <h2 className="font-serif text-2xl text-[#00271E]">
                Saved Wishlist ({wishlist.length})
              </h2>
            </div>
            <p className="text-xs text-[#717975] mt-0.5">
              Curated gemstones, fine jewelry &amp; bespoke settings saved for later
            </p>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
            className="w-10 h-10 flex items-center justify-center border border-[#DEDCE2] text-[#00271E] hover:bg-[#EFEDF1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {wishlist.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 mx-auto border border-[#DEDCE2] bg-[#FAF9FD] flex items-center justify-center text-[#00271E]">
                <Heart className="w-5 h-5" />
              </div>
              <p className="font-serif text-2xl text-[#00271E]">Your wishlist is empty</p>
              <p className="text-xs text-[#717975] leading-relaxed max-w-xs mx-auto">
                Tap the heart icon on any certified gemstone, high jewelry piece, or ring setting to
                save it here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DEDCE2]">
              {wishlist.map((item) => (
                <div key={item.id} className="py-4 first:pt-0 flex gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWishlistOpen(false);
                      onInspectWishlistItem(item);
                    }}
                    className="w-20 h-20 shrink-0 border border-[#EFEDF1] bg-white p-1.5 overflow-hidden flex items-center justify-center cursor-pointer"
                    aria-label={`Inspect ${item.title}`}
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span
                        className="w-8 h-8 rounded-full border border-[#DEDCE2]"
                        style={{ backgroundColor: item.swatchColor || '#0E5B45' }}
                      />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#765A2B]">
                          {item.itemType === 'gemstone'
                            ? 'Certified Gemstone'
                            : item.itemType === 'setting'
                              ? 'Bespoke Setting'
                              : 'Fine Jewelry'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setWishlistOpen(false);
                            onInspectWishlistItem(item);
                          }}
                          className="block text-left cursor-pointer"
                        >
                          <p className="text-sm font-medium text-[#00271E] hover:underline truncate">
                            {item.title}
                          </p>
                        </button>
                        <p className="text-[11px] text-[#717975] line-clamp-1 mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeFromWishlist(item.id)}
                        aria-label={`Remove ${item.title} from wishlist`}
                        className="text-[#717975] hover:text-[#BA1A1A] p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-[#00271E] tabular-nums">
                        {formatPrice(item.price)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setWishlistOpen(false);
                            onInspectWishlistItem(item);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#717975] hover:text-[#00271E] cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => moveWishlistItemToCart(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#00271E] text-white text-[10px] font-bold uppercase tracking-[0.06em] hover:bg-[#143D33] transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>Add to Bag</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-[#DEDCE2] bg-[#FAF9FD] space-y-3">
          {wishlist.length > 0 && (
            <>
              <div className="flex justify-between text-sm font-semibold text-[#00271E]">
                <span>Estimated Collection Value</span>
                <span className="font-mono tabular-nums">{formatPrice(totalValue)}</span>
              </div>

              <button
                type="button"
                onClick={handleMoveAllToBag}
                className="w-full py-3.5 px-5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
              >
                <Sparkles className="w-4 h-4 text-[#DFBE72]" />
                <span>Move All to Shopping Bag</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              setWishlistOpen(false);
              onOpenWishlistPage();
            }}
            className="w-full py-2.5 px-5 border border-[#00271E] text-[#00271E] text-xs font-semibold uppercase tracking-[0.08em] hover:bg-[#EFEDF1] transition-colors cursor-pointer"
          >
            Open Full Wishlist Page
          </button>
        </div>
      </div>
    </div>
  );
}
