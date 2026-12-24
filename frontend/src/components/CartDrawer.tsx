import React from 'react';
import { ArrowRight, Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function CartDrawer({
  onProceedToCheckout,
  onOpenCartPage,
}: {
  onProceedToCheckout: () => void;
  onOpenCartPage: () => void;
}) {
  const {
    cart,
    cartOpen,
    setCartOpen,
    formatPrice,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!cartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#00271E]/45 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={() => setCartOpen(false)}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#DEDCE2]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#DEDCE2] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl text-[#00271E]">Shopping Bag</h2>
            <p className="text-xs text-[#717975]">
              Complimentary armored courier delivery &amp; lab certification
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="w-10 h-10 flex items-center justify-center border border-[#DEDCE2] text-[#00271E] hover:bg-[#EFEDF1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-serif text-2xl text-[#00271E]">Your bag is empty</p>
              <p className="text-xs text-[#717975]">
                Explore our certified loose gemstones or design a bespoke ring to begin.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DEDCE2]">
              {cart.map((item) => (
                <div key={item.cartKey} className="py-4 first:pt-0 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-[#00271E]">{item.title}</p>
                      <p className="text-xs text-[#717975] mt-0.5 leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartKey)}
                      aria-label={`Remove ${item.title}`}
                      className="text-[#717975] hover:text-[#BA1A1A] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#DEDCE2]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartKey, -1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#EFEDF1] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-mono tabular-nums">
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
                    <span className="font-mono text-sm font-medium text-[#00271E] tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-[#DEDCE2] bg-[#FAF9FD] space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#717975]">
                <span>Insured Priority Delivery</span>
                <span className="text-[#15803D] font-semibold">Complimentary</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#00271E] pt-1 border-t border-[#DEDCE2]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPrice(subtotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                onProceedToCheckout();
              }}
              className="w-full py-3.5 px-5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
            >
              <span>Proceed to Secure Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                onOpenCartPage();
              }}
              className="w-full py-2.5 px-5 border border-[#00271E] text-[#00271E] text-xs font-semibold uppercase tracking-[0.08em] hover:bg-[#EFEDF1] transition-colors cursor-pointer"
            >
              View Full Shopping Cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

