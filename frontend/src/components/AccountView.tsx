import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  LogOut,
  Package,
  ShieldAlert,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  METAL_META,
  type GemstoneItem,
  type JewelryPiece,
  type MetalKey,
} from '../data/catalog';
import {
  useStore,
  type ConsultationStatus,
  type OrderStatus,
  type SavedDesignDoc,
} from '../context/StoreContext';
import { AuthPage } from './AuthPage';

export type AccountTab = 'orders' | 'profile' | 'designs' | 'wishlist' | 'appointments' | 'admin';

interface AccountViewProps {
  initialTab?: AccountTab;
  onLoadSavedDesign: (design: SavedDesignDoc) => void;
  onInspectGem: (gem: GemstoneItem) => void;
  onInspectJewelry: (piece: JewelryPiece) => void;
  onTrackOrder: (orderId: string) => void;
  onOpenVerifyOtp: () => void;
}

export function AccountView({
  initialTab = 'orders',
  onLoadSavedDesign,
  onInspectGem,
  onInspectJewelry,
  onTrackOrder,
  onOpenVerifyOtp,
}: AccountViewProps) {
  const {
    activeAccount,
    authReady,
    isAdmin,
    wishlist,
    savedDesigns,
    orders,
    consultations,
    adminOrders,
    adminConsultations,
    gemstones,
    jewelryCollections,
    formatPrice,
    signOutUser,
    updateProfileDetails,
    toggleWishlistGemstone,
    toggleWishlistJewelry,
    removeFromWishlist,
    moveWishlistItemToCart,
    deleteSavedDesign,
    addToCart,
    cancelConsultation,
    updateOrderStatusAsAdmin,
    updateConsultationStatusAsAdmin,
  } = useStore();

  const [tab, setTab] = useState<AccountTab>(initialTab);
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [ringSize, setRingSize] = useState('6');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (activeAccount) {
      setDisplayName(activeAccount.displayName || '');
      setPhone(activeAccount.phone || '');
      setShippingAddress(activeAccount.shippingAddress || '');
      setRingSize(activeAccount.ringSize || '6');
    }
  }, [activeAccount]);

  if (!authReady) {
    return (
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <p className="text-sm text-[#717975]">Connecting to your Gemstone vault...</p>
      </section>
    );
  }

  // Signed-out state: Full Login / Sign Up / Mobile Verify experience
  if (!activeAccount) {
    return (
      <AuthPage
        initialMode="login"
        returnLabel="Open My Profile & Orders"
        onComplete={() => setTab('orders')}
      />
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfileDetails({
        displayName,
        phone,
        shippingAddress,
        ringSize,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const tabs: { key: AccountTab; label: string }[] = [
    { key: 'orders', label: `My Orders (${orders.length})` },
    { key: 'profile', label: 'My Profile' },
    { key: 'designs', label: `Saved Designs (${savedDesigns.length})` },
    { key: 'wishlist', label: `Wishlist (${wishlist.length})` },
    { key: 'appointments', label: `Consultations (${consultations.length})` },
    ...(isAdmin ? [{ key: 'admin' as const, label: 'Atelier Admin' }] : []),
  ];

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#DEDCE2]">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.14em] uppercase text-[#765A2B] font-mono">
            Client Profile &amp; Order Hub
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#00271E]">
            {activeAccount.displayName || 'Gemstone Client'}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#717975]">
            <span>{activeAccount.email}</span>
            {activeAccount.phone && <span>· {activeAccount.phone}</span>}
            {activeAccount.mobileVerified ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#F0FDF4] border border-[#15803D]/30 text-[#15803D] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mobile Verified</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={onOpenVerifyOtp}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#FEF9C3] border border-[#CA8A04]/40 text-[#854D0E] font-semibold hover:underline cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Verify Mobile OTP</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {orders.length > 0 && (
            <button
              type="button"
              onClick={() => onTrackOrder(orders[0].id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.07em] hover:bg-[#143D33] transition-colors cursor-pointer min-h-[40px]"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Track Latest Order</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#DEDCE2] bg-white text-xs font-medium text-[#00271E] hover:border-[#00271E] transition-colors cursor-pointer min-h-[40px]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Account Tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto py-5 border-b border-[#DEDCE2]">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px] ${
              tab === t.key
                ? 'bg-[#00271E] text-white'
                : 'bg-[#EFEDF1] text-[#00271E] hover:bg-[#DEDCE2]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="pt-8">
        {/* ORDER HISTORY WITH LIVE TRACKING BUTTONS */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white border border-[#DEDCE2] p-12 text-center space-y-3">
                <div className="w-12 h-12 mx-auto bg-[#FAF9FD] border border-[#DEDCE2] flex items-center justify-center text-[#00271E]">
                  <Package className="w-5 h-5" />
                </div>
                <p className="font-serif text-2xl text-[#00271E]">No orders placed yet</p>
                <p className="text-sm text-[#717975]">
                  Your confirmed gemstone and custom jewelry receipts and live tracking links will
                  appear right here.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="bg-white border border-[#DEDCE2] p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DEDCE2] pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <p className="font-mono text-base font-bold text-[#00271E] tabular-nums">
                          Order #{order.orderNumber}
                        </p>
                        <span
                          className={`px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] ${
                            order.status === 'delivered'
                              ? 'bg-[#F0FDF4] text-[#15803D] border border-[#15803D]/30'
                              : 'bg-[#FEF9C3] text-[#854D0E] border border-[#CA8A04]/30'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#717975]">
                        Tracking ID:{' '}
                        <span className="font-mono font-semibold text-[#765A2B]">
                          {order.trackingNumber}
                        </span>{' '}
                        · {order.paymentDisplayLabel || order.paymentMethod.toUpperCase()}
                      </p>
                      <p className="text-xs text-[#717975]">Ship to: {order.shippingAddress}</p>
                    </div>

                    <div className="flex flex-col sm:items-end gap-2">
                      <p className="font-mono text-lg font-bold text-[#00271E] tabular-nums">
                        {formatPrice(order.totalAmount)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onTrackOrder(order.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors cursor-pointer"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Track Order Live</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <ul className="divide-y divide-[#EFEDF1]">
                    {order.items.map((item, idx) => (
                      <li
                        key={idx}
                        className="py-2.5 flex items-baseline justify-between gap-4 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#00271E]">
                            {item.title} × {item.quantity}
                          </p>
                          <p className="text-[#717975] mt-0.5">{item.subtitle}</p>
                        </div>
                        <span className="font-mono text-[#00271E] tabular-nums">
                          {formatPrice(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        )}

        {/* Saved Ring Designs */}
        {tab === 'designs' && (
          <div className="space-y-4">
            {savedDesigns.length === 0 ? (
              <div className="bg-white border border-[#DEDCE2] p-12 text-center">
                <p className="font-serif text-2xl text-[#00271E] mb-2">No saved ring designs yet</p>
                <p className="text-sm text-[#717975]">
                  Pair a loose stone with a setting in the Ring Builder and save your custom draft
                  here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {savedDesigns.map((design) => (
                  <div
                    key={design.id}
                    className="bg-white border border-[#DEDCE2] p-6 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs text-[#717975]">
                            {METAL_META[design.metal as MetalKey]?.label || design.metal} · US Size{' '}
                            {design.ringSize}
                          </p>
                          <h2 className="font-serif text-2xl text-[#00271E] mt-1">{design.name}</h2>
                        </div>
                        <span className="font-mono text-base font-medium text-[#00271E] tabular-nums">
                          {formatPrice(design.totalPrice)}
                        </span>
                      </div>

                      <dl className="mt-4 pt-4 border-t border-[#EFEDF1] space-y-1.5 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#717975]">Center Stone</dt>
                          <dd className="text-[#00271E] font-medium text-right">
                            {design.gemstoneTitle}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#717975]">Setting</dt>
                          <dd className="text-[#00271E] font-medium text-right">
                            {design.settingTitle}
                          </dd>
                        </div>
                        {design.engraving && (
                          <div className="flex justify-between gap-2">
                            <dt className="text-[#717975]">Engraving</dt>
                            <dd className="text-[#00271E] italic font-serif text-sm">
                              “{design.engraving}”
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#DEDCE2]">
                      <button
                        type="button"
                        onClick={() => onLoadSavedDesign(design)}
                        className="px-4 py-2 bg-[#00271E] text-white text-xs font-medium hover:bg-[#143D33] transition-colors cursor-pointer min-h-[40px]"
                      >
                        Edit in Ring Builder
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            cartKey: `saved_${design.id}`,
                            itemType: 'custom-ring',
                            title: design.name,
                            subtitle: `${design.gemstoneTitle} · ${design.settingTitle} · Size ${design.ringSize}`,
                            price: design.totalPrice,
                            quantity: 1,
                            meta: {
                              gemstoneId: design.gemstoneId,
                              settingId: design.settingId,
                              metal: design.metal,
                              ringSize: design.ringSize,
                              engraving: design.engraving,
                            },
                          })
                        }
                        className="px-4 py-2 border border-[#DEDCE2] text-[#00271E] text-xs font-medium hover:border-[#00271E] transition-colors cursor-pointer min-h-[40px]"
                      >
                        Add to Bag
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteSavedDesign(design.id)}
                        aria-label={`Delete saved design ${design.name}`}
                        className="ml-auto p-2 text-[#717975] hover:text-[#BA1A1A] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Saved Wishlist */}
        {tab === 'wishlist' && (
          <div>
            {wishlist.length === 0 ? (
              <div className="bg-white border border-[#DEDCE2] p-12 text-center">
                <p className="font-serif text-2xl text-[#00271E] mb-2">Your wishlist is empty</p>
                <p className="text-sm text-[#717975]">
                  Tap the heart icon on any certified gemstone or fine jewelry piece to save it
                  here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.map((item) => {
                  const gemMatch =
                    item.itemType === 'gemstone'
                      ? gemstones.find((g) => g.id === item.itemId)
                      : undefined;
                  const jwlMatch =
                    item.itemType === 'jewelry'
                      ? jewelryCollections.find((j) => j.id === item.itemId)
                      : undefined;

                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-[#DEDCE2] overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[4/3] bg-[#FAF9FD] border-b border-[#EFEDF1] flex items-center justify-center overflow-hidden">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span
                              className="w-12 h-12 rounded-full border border-[#DEDCE2]"
                              style={{ backgroundColor: item.swatchColor || '#0E5B45' }}
                            />
                          )}
                        </div>
                        <div className="p-5">
                          <p className="text-xs text-[#717975] mb-1 line-clamp-1">{item.subtitle}</p>
                          <p className="text-sm font-medium text-[#00271E]">{item.title}</p>
                          <p className="font-mono text-sm font-medium text-[#00271E] mt-2 tabular-nums">
                            {formatPrice(item.price)}
                          </p>
                        </div>
                      </div>
                      <div className="px-5 pb-5 pt-3 border-t border-[#EFEDF1] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => moveWishlistItemToCart(item)}
                          className="px-3 py-1.5 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#143D33] cursor-pointer"
                        >
                          Add to Bag
                        </button>
                        <div className="flex items-center gap-3">
                          {(gemMatch || jwlMatch) && (
                            <button
                              type="button"
                              onClick={() => {
                                if (gemMatch) onInspectGem(gemMatch);
                                if (jwlMatch) onInspectJewelry(jwlMatch);
                              }}
                              className="text-xs font-medium text-[#00271E] hover:underline cursor-pointer"
                            >
                              Inspect
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (gemMatch) {
                                void toggleWishlistGemstone(gemMatch);
                              } else if (jwlMatch) {
                                void toggleWishlistJewelry(jwlMatch);
                              } else {
                                void removeFromWishlist(item.id);
                              }
                            }}
                            className="text-xs text-[#717975] hover:text-[#BA1A1A] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Consultations */}
        {tab === 'appointments' && (
          <div className="space-y-4">
            {consultations.length === 0 ? (
              <div className="bg-white border border-[#DEDCE2] p-12 text-center">
                <p className="font-serif text-2xl text-[#00271E] mb-2">No scheduled consultations</p>
                <p className="text-sm text-[#717975]">
                  Visit the Bespoke tab to request a private session with our graduate gemologists.
                </p>
              </div>
            ) : (
              consultations.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-[#DEDCE2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#717975]">
                      {c.preferredDate} · {c.budgetRange}
                    </p>
                    <h3 className="font-serif text-2xl text-[#00271E] mt-1">
                      {c.jewelryType} — {c.gemstonePreference}
                    </h3>
                    {c.notes && <p className="text-xs text-[#717975] mt-1.5">{c.notes}</p>}
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#00271E]">
                      {c.status}
                    </span>
                    {c.status === 'requested' && (
                      <button
                        type="button"
                        onClick={() => void cancelConsultation(c.id)}
                        className="px-3.5 py-2 border border-[#DEDCE2] text-xs text-[#717975] hover:text-[#00271E] cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Profile Form */}
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-2xl bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl text-[#00271E]">Client Profile &amp; Defaults</h2>
                <p className="text-xs text-[#717975] mt-1">
                  Used to prefill insured delivery and bespoke appointments.
                </p>
              </div>
              {!activeAccount.mobileVerified && (
                <button
                  type="button"
                  onClick={onOpenVerifyOtp}
                  className="px-3.5 py-2 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.06em] cursor-pointer"
                >
                  Verify Mobile Now
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-medium text-[#00271E] mb-1.5">
                  Display Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  maxLength={100}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E] min-h-[44px]"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs font-medium text-[#00271E] mb-1.5">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (212) 555-0194"
                  className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E] min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-address" className="block text-xs font-medium text-[#00271E] mb-1.5">
                Default Insured Shipping Address
              </label>
              <input
                id="prof-address"
                type="text"
                maxLength={300}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Street, Suite, City, Postal Code, Country"
                className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E] min-h-[44px]"
              />
            </div>

            <div className="max-w-[200px]">
              <label htmlFor="prof-size" className="block text-xs font-medium text-[#00271E] mb-1.5">
                Preferred US Ring Size
              </label>
              <input
                id="prof-size"
                type="text"
                maxLength={10}
                value={ringSize}
                onChange={(e) => setRingSize(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E] min-h-[44px]"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-3 bg-[#00271E] text-white text-xs font-medium uppercase tracking-[0.06em] hover:bg-[#143D33] transition-colors cursor-pointer min-h-[44px] disabled:opacity-50"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        )}

        {/* Atelier Admin Panel (Verified Admin Only) */}
        {tab === 'admin' && isAdmin && (
          <div className="space-y-8">
            <div className="bg-white border border-[#DEDCE2] p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#00271E]">
                All Client Orders ({adminOrders.length})
              </h2>
              {adminOrders.length === 0 ? (
                <p className="text-xs text-[#717975]">No client orders yet.</p>
              ) : (
                <div className="divide-y divide-[#DEDCE2]">
                  {adminOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-mono text-sm font-medium text-[#00271E] tabular-nums">
                          #{ord.orderNumber} · {formatPrice(ord.totalAmount)}
                        </p>
                        <p className="text-xs text-[#717975]">
                          {ord.customerName} ({ord.customerEmail}) · {ord.items.length} item(s)
                        </p>
                      </div>
                      <select
                        aria-label={`Update status for order ${ord.orderNumber}`}
                        value={ord.status}
                        onChange={(e) =>
                          void updateOrderStatusAsAdmin(ord.id, e.target.value as OrderStatus)
                        }
                        className="px-3 py-2 bg-[#FAF9FD] border border-[#DEDCE2] text-xs font-medium text-[#00271E]"
                      >
                        {(
                          [
                            'confirmed',
                            'certified',
                            'crafting',
                            'shipped',
                            'delivered',
                            'cancelled',
                          ] as OrderStatus[]
                        ).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#DEDCE2] p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#00271E]">
                All Bespoke Consultations ({adminConsultations.length})
              </h2>
              {adminConsultations.length === 0 ? (
                <p className="text-xs text-[#717975]">No bespoke consultations yet.</p>
              ) : (
                <div className="divide-y divide-[#DEDCE2]">
                  {adminConsultations.map((c) => (
                    <div
                      key={c.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#00271E]">
                          {c.clientName} — {c.jewelryType} ({c.gemstonePreference})
                        </p>
                        <p className="text-xs text-[#717975]">
                          {c.clientEmail} · {c.preferredDate} · {c.budgetRange}
                        </p>
                      </div>
                      <select
                        aria-label={`Update status for consultation ${c.id}`}
                        value={c.status}
                        onChange={(e) =>
                          void updateConsultationStatusAsAdmin(
                            c.id,
                            e.target.value as ConsultationStatus
                          )
                        }
                        className="px-3 py-2 bg-[#FAF9FD] border border-[#DEDCE2] text-xs font-medium text-[#00271E]"
                      >
                        {(
                          ['requested', 'scheduled', 'completed', 'cancelled'] as ConsultationStatus[]
                        ).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
