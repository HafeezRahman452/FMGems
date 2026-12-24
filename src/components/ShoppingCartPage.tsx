import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  FileCheck2,
  Heart,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { useStore, type CartItem } from '../context/StoreContext';
import { findSettingById, type SettingMetalKey } from '../data/settingsCatalog';
import { MountedJewelryVisual } from './MountedJewelryVisual';
import type { ActivePage } from './Navbar';

interface ShoppingCartPageProps {
  onNavigate: (page: ActivePage) => void;
  onProceedToCheckout: (promo: { promoCode: string; discountPct: number }) => void;
  onInspectCartItem: (item: CartItem) => void;
}

export function ShoppingCartPage({
  onNavigate,
  onProceedToCheckout,
  onInspectCartItem,
}: ShoppingCartPageProps) {
  const {
    cart,
    gemstones,
    jewelryCollections,
    formatPrice,
    updateCartQuantity,
    removeFromCart,
    isWishlisted,
    toggleWishlistGemstone,
    toggleWishlistJewelry,
    toggleWishlistSetting,
    showToast,
    offers,
    validatePromoCode,
  } = useStore();

  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscountPct, setAppliedDiscountPct] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = Math.round((subtotal * appliedDiscountPct) / 100);
  const finalTotal = Math.max(0, subtotal - discountAmount);
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = validatePromoCode(promoCode);
    if (matched) {
      setAppliedDiscountPct(matched.discountPct);
      setPromoMessage(`${matched.code} applied — ${matched.discountPct}% off (${matched.title}).`);
      showToast(`Promo code ${matched.code} applied (${matched.discountPct}% off).`);
    } else {
      setAppliedDiscountPct(0);
      const activeCodes = offers.filter((o) => o.active).map((o) => o.code).slice(0, 3);
      setPromoMessage(
        activeCodes.length > 0
          ? `Invalid code. Active codes: ${activeCodes.join(', ')}`
          : 'Promo code is not active.'
      );
    }
  };

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-24">
      {/* Header Banner */}
      <div className="bg-white border-b border-[#DEDCE2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
              Insured Checkout · FM Gems Atelier
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E] mt-0.5">
              Your Shopping Cart ({totalItemsCount})
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('journal')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00271E] hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping Gemstones</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {cart.length === 0 ? (
          /* Empty Cart State */
          <div className="max-w-xl mx-auto bg-white border border-[#DEDCE2] p-12 text-center space-y-5">
            <div className="w-14 h-14 mx-auto bg-[#FAF9FD] border border-[#DEDCE2] flex items-center justify-center text-[#00271E]">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-serif text-3xl font-medium text-[#00271E]">
                Your Shopping Cart is Empty
              </h2>
              <p className="text-sm text-[#717975]">
                Select a certified loose emerald, diamond, or colored gemstone and pair it with a
                bespoke ring, pendant, or bracelet setting.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="px-6 py-3 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] cursor-pointer"
              >
                Search Emeralds &amp; Gems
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
          /* Full 2-Column GemsNY-Style Shopping Cart & Easy Checkout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const linkedGem = item.meta.gemstoneId
                  ? gemstones.find((g) => g.id === item.meta.gemstoneId)
                  : undefined;
                const linkedSetting = item.meta.settingId
                  ? findSettingById(item.meta.settingId)
                  : undefined;

                const previewMetal: SettingMetalKey =
                  item.meta.metal === 'platinum'
                    ? 'platinum'
                    : item.meta.metal === '18k-rose'
                      ? '18k-rose'
                      : item.meta.metal === '18k-yellow'
                        ? '18k-yellow'
                        : '14k-white';

                return (
                  <article
                    key={item.cartKey}
                    className="group bg-white border border-[#DEDCE2] hover:border-[#00271E]/60 transition-colors p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
                  >
                    {/* Clickable Visual Thumbnail -> Opens Product Detail Page */}
                    <button
                      type="button"
                      onClick={() => onInspectCartItem(item)}
                      aria-label={`View details for ${item.title}`}
                      className="w-full sm:w-32 h-32 shrink-0 border border-[#EFEDF1] bg-white overflow-hidden flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00271E]"
                    >
                      {linkedGem && linkedSetting ? (
                        <MountedJewelryVisual
                          gem={linkedGem}
                          setting={linkedSetting}
                          metal={previewMetal}
                          size="thumb"
                        />
                      ) : item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-full h-full object-contain p-2 transition-transform duration-200 group-hover:scale-105"
                        />
                      ) : (
                        <ShoppingBag className="w-8 h-8 text-[#717975]" />
                      )}
                    </button>

                    {/* Item Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#765A2B]">
                            {item.itemType === 'custom-ring'
                              ? 'Custom Mounted Creation'
                              : item.itemType === 'gemstone'
                                ? 'Certified Loose Gemstone'
                                : 'High Jewelry Piece'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onInspectCartItem(item)}
                            className="block text-left cursor-pointer"
                          >
                            <h2 className="font-serif text-xl font-medium text-[#00271E] hover:underline underline-offset-4 leading-snug">
                              {item.title}
                            </h2>
                          </button>
                          <p className="text-xs text-[#717975] leading-relaxed">{item.subtitle}</p>
                          <button
                            type="button"
                            onClick={() => onInspectCartItem(item)}
                            className="inline-flex items-center gap-1 pt-0.5 text-[11px] font-semibold text-[#00271E] hover:text-[#765A2B] underline underline-offset-4 cursor-pointer"
                          >
                            <span>View Product Details &amp; 360° Video</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-mono text-lg font-semibold tabular-nums text-[#00271E]">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                          {item.quantity > 1 && (
                            <p className="font-mono text-[11px] text-[#717975]">
                              {formatPrice(item.price)} each
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Green Set Assurance for Mounted Pieces */}
                      {item.itemType === 'custom-ring' && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#15803D] bg-[#F0FDF4] px-2.5 py-1 self-start">
                          <Check className="w-3.5 h-3.5" />
                          <span>Gemstone arrives professionally set in your chosen mounting</span>
                        </div>
                      )}

                      {/* Quantity Stepper & Remove */}
                      <div className="pt-2 border-t border-[#EFEDF1] flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-[#DEDCE2]">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#EFEDF1] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-9 text-center font-mono text-xs tabular-nums font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#EFEDF1] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() => {
                              if (linkedGem) {
                                void toggleWishlistGemstone(linkedGem);
                              } else if (item.meta.jewelryId) {
                                const jwl = jewelryCollections.find((j) => j.id === item.meta.jewelryId);
                                if (jwl) {
                                  void toggleWishlistJewelry(jwl);
                                } else {
                                  void toggleWishlistSetting({
                                    id: item.meta.jewelryId,
                                    title: item.title,
                                    subtitle: item.subtitle,
                                    price: item.price,
                                    imageUrl: item.imageUrl,
                                  });
                                }
                              } else {
                                void toggleWishlistSetting({
                                  id: item.cartKey,
                                  title: item.title,
                                  subtitle: item.subtitle,
                                  price: item.price,
                                  imageUrl: item.imageUrl,
                                });
                              }
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00271E] hover:text-[#765A2B] transition-colors cursor-pointer"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isWishlisted(
                                  linkedGem?.id || item.meta.jewelryId || item.cartKey
                                )
                                  ? 'fill-[#00271E] text-[#00271E]'
                                  : ''
                              }`}
                            />
                            <span>
                              {isWishlisted(
                                linkedGem?.id || item.meta.jewelryId || item.cartKey
                              )
                                ? 'Saved in Wishlist'
                                : 'Save to Wishlist'}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartKey)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#717975] hover:text-[#BA1A1A] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove Item</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Complimentary Atelier Inclusions Bar */}
              <div className="bg-white border border-[#DEDCE2] p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
                {[
                  { icon: Truck, title: 'Free Insured Delivery', sub: 'Armored worldwide courier' },
                  { icon: RefreshCw, title: '30-Day Free Returns', sub: 'No restocking fee' },
                  { icon: FileCheck2, title: 'Lab Certificates', sub: 'GIA / AGL / Gübelin folio' },
                  { icon: ShieldCheck, title: 'Lifetime Warranty', sub: 'Complimentary care' },
                ].map((inc) => (
                  <div key={inc.title} className="flex items-start gap-2.5">
                    <inc.icon className="w-4 h-4 text-[#765A2B] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#00271E]">{inc.title}</p>
                      <p className="text-[#717975] text-[11px]">{inc.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Sticky Order Summary + Easy Checkout */}
            <aside className="lg:col-span-4 bg-white border border-[#DEDCE2] p-6 space-y-5 lg:sticky lg:top-28">
              <div className="border-b border-[#EFEDF1] pb-3 flex items-center justify-between">
                <h2 className="font-serif text-2xl font-medium text-[#00271E]">Order Summary</h2>
                <Lock className="w-4 h-4 text-[#765A2B]" />
              </div>

              {/* Promo Code Box */}
              <form onSubmit={handleApplyPromo} className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#717975] flex items-center gap-1.5">
                  <Tag className="w-3 h-3 text-[#765A2B]" />
                  <span>Promo Code (Try GEMS5 or ATELIER10)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter code"
                    className="flex-1 px-3 py-2 bg-[#FAF9FD] border border-[#DEDCE2] text-xs font-mono uppercase focus:outline-none focus:border-[#00271E]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 border border-[#00271E] text-[#00271E] text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#EFEDF1] cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {promoMessage && (
                  <p className="text-[11px] text-[#15803D] font-medium">{promoMessage}</p>
                )}
              </form>

              {/* Price Breakdown */}
              <div className="space-y-2.5 text-xs pt-2 border-t border-[#EFEDF1]">
                <div className="flex justify-between text-[#717975]">
                  <span>Subtotal ({totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'})</span>
                  <span className="font-mono tabular-nums text-[#2F3033]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Courtesy Privilege ({appliedDiscountPct}%)</span>
                    <span className="font-mono tabular-nums">−{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#717975]">
                  <span>Insured Priority Delivery</span>
                  <span className="font-semibold text-[#15803D]">FREE</span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-[#DEDCE2]">
                  <span className="text-sm font-bold uppercase tracking-[0.06em] text-[#00271E]">
                    Total
                  </span>
                  <span className="font-mono text-2xl font-bold tabular-nums text-[#00271E]">
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onProceedToCheckout({
                    promoCode: appliedDiscountPct > 0 ? promoCode.trim().toUpperCase() : '',
                    discountPct: appliedDiscountPct,
                  })
                }
                className="w-full py-4 px-5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Secure Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-center text-[#717975] leading-relaxed">
                Next step: Login / Sign Up, Mobile OTP Verification, Shipping &amp; Test Payment.
              </p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
