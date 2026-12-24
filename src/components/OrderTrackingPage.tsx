import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Hammer,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  TRACKING_STAGE_SEQUENCE,
  useStore,
  type OrderDoc,
  type OrderStatus,
} from '../context/StoreContext';
import type { ActivePage } from './Navbar';

interface OrderTrackingPageProps {
  initialOrderId?: string | null;
  onNavigate: (page: ActivePage) => void;
  onBackToOrders: () => void;
}

const STAGE_DETAILS: Record<
  Exclude<OrderStatus, 'cancelled'>,
  {
    label: string;
    shortDesc: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  confirmed: {
    label: 'Order Confirmed',
    shortDesc: 'Payment & client verification completed',
    icon: CheckCircle2,
  },
  certified: {
    label: 'Lab Certified',
    shortDesc: 'GIA / AGL certificate dossier sealed',
    icon: Award,
  },
  crafting: {
    label: 'Crafted & Set',
    shortDesc: 'Master goldsmith mounting & quality polish',
    icon: Hammer,
  },
  shipped: {
    label: 'Insured Shipped',
    shortDesc: 'Dispatched via Armored FedEx Priority',
    icon: Truck,
  },
  delivered: {
    label: 'Delivered',
    shortDesc: 'Received & signed by recipient',
    icon: Package,
  },
};

function formatFriendlyTime(iso?: string): string {
  if (!iso) return 'Just now';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Today';
  }
}

export function OrderTrackingPage({
  initialOrderId = null,
  onNavigate,
  onBackToOrders,
}: OrderTrackingPageProps) {
  const { orders, formatPrice, advanceOrderTrackingStep, findOrderByQuery } = useStore();

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialOrderId || orders[0]?.id || null
  );
  const [searchInput, setSearchInput] = useState('');
  const [searchError, setSearchError] = useState<string | null>(null);
  const [advancing, setAdvancing] = useState(false);

  useEffect(() => {
    if (initialOrderId) {
      setSelectedOrderId(initialOrderId);
    } else if (!selectedOrderId && orders.length > 0) {
      setSelectedOrderId(orders[0].id);
    }
  }, [initialOrderId, orders, selectedOrderId]);

  const activeOrder: OrderDoc | undefined = useMemo(() => {
    if (selectedOrderId) {
      const match = orders.find((o) => o.id === selectedOrderId);
      if (match) return match;
    }
    return orders[0];
  }, [orders, selectedOrderId]);

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    const match = findOrderByQuery(searchInput);
    if (!match) {
      setSearchError(
        'No order found matching that Order Number or Tracking ID. Place a test order or choose from your orders below.'
      );
      return;
    }
    setSelectedOrderId(match.id);
    setSearchInput('');
  };

  const handleSimulateNextStage = async () => {
    if (!activeOrder) return;
    setAdvancing(true);
    try {
      await advanceOrderTrackingStep(activeOrder.id);
    } finally {
      setAdvancing(false);
    }
  };

  const currentStageIndex = activeOrder
    ? Math.max(0, TRACKING_STAGE_SEQUENCE.indexOf(activeOrder.status))
    : 0;
  const isDelivered = activeOrder?.status === 'delivered';
  const progressPercent = Math.round(
    (currentStageIndex / (TRACKING_STAGE_SEQUENCE.length - 1)) * 100
  );

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-24">
      {/* Header Banner */}
      <div className="bg-white border-b border-[#DEDCE2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
              Insured Courier Concierge · Live Status
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E] mt-0.5">
              Track Your Order
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToOrders}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00271E] hover:underline underline-offset-4 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>My Profile &amp; Orders</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* Quick Lookup Search Bar */}
        <div className="bg-white border border-[#DEDCE2] p-5 sm:p-6 space-y-4">
          <form onSubmit={handleLookupSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#717975] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter Order # (e.g., GEM-2026-4821) or Tracking ID (e.g., FDX-INS-123456)"
                className="w-full pl-10 pr-4 py-3 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] cursor-pointer whitespace-nowrap"
            >
              Find Order
            </button>
          </form>

          {searchError && (
            <p className="text-xs text-[#BA1A1A] font-medium">{searchError}</p>
          )}

          {/* Customer's Recent Orders Selector */}
          {orders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFEDF1]">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#717975] mr-1">
                Your Orders:
              </span>
              {orders.map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => {
                    setSelectedOrderId(ord.id);
                    setSearchError(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                    activeOrder?.id === ord.id
                      ? 'bg-[#00271E] text-white border-[#00271E]'
                      : 'bg-[#FAF9FD] text-[#00271E] border-[#DEDCE2] hover:border-[#00271E]'
                  }`}
                >
                  #{ord.orderNumber} ({ord.status})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Empty State */}
        {!activeOrder ? (
          <div className="bg-white border border-[#DEDCE2] p-12 text-center space-y-4">
            <div className="w-14 h-14 mx-auto bg-[#FAF9FD] border border-[#DEDCE2] flex items-center justify-center text-[#00271E]">
              <Truck className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-3xl text-[#00271E]">No Active Orders to Track Yet</h2>
            <p className="text-sm text-[#717975] max-w-md mx-auto">
              Once you complete our quick test checkout, your order number, courier tracking ID,
              and live 5-stage progress tracker appear right here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('journal')}
              className="px-6 py-3 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] cursor-pointer"
            >
              Browse Certified Gemstones
            </button>
          </div>
        ) : (
          /* LIVE TRACKING DASHBOARD */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Main Tracker Card */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-7">
                {/* Order Top Metadata + Test Stage Advance Button */}
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEDF1] pb-5">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-lg font-bold text-[#00271E]">
                        Order #{activeOrder.orderNumber}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] ${
                          isDelivered
                            ? 'bg-[#F0FDF4] text-[#15803D] border border-[#15803D]/30'
                            : 'bg-[#FEF9C3] text-[#854D0E] border border-[#CA8A04]/30'
                        }`}
                      >
                        {STAGE_DETAILS[activeOrder.status as Exclude<OrderStatus, 'cancelled'>]
                          ?.label || activeOrder.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#717975]">
                      Tracking ID:{' '}
                      <span className="font-mono font-semibold text-[#00271E]">
                        {activeOrder.trackingNumber}
                      </span>{' '}
                      · Placed {formatFriendlyTime(activeOrder.createdAtIso)}
                    </p>
                  </div>

                  {!isDelivered && activeOrder.status !== 'cancelled' && (
                    <button
                      type="button"
                      disabled={advancing}
                      onClick={() => void handleSimulateNextStage()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.07em] hover:bg-[#143D33] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#FFD799]" />
                      <span>Simulate Next Stage (Test)</span>
                    </button>
                  )}
                </div>

                {/* Visual Horizontal 5-Stage Progress Bar */}
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#00271E]">Shipment Progress</span>
                    <span className="font-mono font-bold text-[#15803D]">{progressPercent}%</span>
                  </div>

                  <div className="w-full h-2 bg-[#EFEDF1] overflow-hidden">
                    <div
                      className="h-full bg-[#15803D] transition-all duration-500"
                      style={{ width: `${Math.max(8, progressPercent)}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    {TRACKING_STAGE_SEQUENCE.map((stage, idx) => {
                      const detail = STAGE_DETAILS[stage as Exclude<OrderStatus, 'cancelled'>];
                      const StageIcon = detail.icon;
                      const isDone = idx < currentStageIndex || (idx === currentStageIndex && isDelivered);
                      const isCurrent = idx === currentStageIndex && !isDelivered;

                      return (
                        <div
                          key={stage}
                          className={`p-3.5 border transition-colors ${
                            isDone
                              ? 'bg-[#F0FDF4] border-[#15803D]/35'
                              : isCurrent
                                ? 'bg-[#00271E] text-white border-[#00271E]'
                                : 'bg-[#FAF9FD] border-[#DEDCE2] opacity-70'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span
                              className={`w-7 h-7 flex items-center justify-center ${
                                isDone
                                  ? 'bg-[#15803D] text-white'
                                  : isCurrent
                                    ? 'bg-white text-[#00271E]'
                                    : 'bg-[#EFEDF1] text-[#717975]'
                              }`}
                            >
                              {isDone ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <StageIcon className="w-4 h-4" />
                              )}
                            </span>
                            <span
                              className={`font-mono text-[10px] font-bold ${
                                isCurrent ? 'text-[#FFD799]' : 'text-[#717975]'
                              }`}
                            >
                              0{idx + 1}
                            </span>
                          </div>
                          <p
                            className={`text-xs font-bold ${
                              isCurrent ? 'text-white' : 'text-[#00271E]'
                            }`}
                          >
                            {detail.label}
                          </p>
                          <p
                            className={`text-[11px] mt-0.5 leading-snug ${
                              isCurrent ? 'text-white/80' : 'text-[#717975]'
                            }`}
                          >
                            {detail.shortDesc}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Activity Timeline Log */}
                <div className="border-t border-[#EFEDF1] pt-6 space-y-4">
                  <h2 className="text-xs font-bold uppercase tracking-[0.1em] text-[#765A2B]">
                    Detailed Courier &amp; Atelier Activity
                  </h2>
                  <ol className="space-y-4 border-l-2 border-[#00271E]/20 pl-5 ml-2">
                    {[...(activeOrder.trackingEvents || [])].reverse().map((ev, index) => (
                      <li key={`${ev.status}-${index}`} className="relative">
                        <span
                          className={`w-3 h-3 rounded-full absolute -left-[27px] top-1 ${
                            index === 0 ? 'bg-[#15803D] ring-4 ring-[#F0FDF4]' : 'bg-[#00271E]'
                          }`}
                        />
                        <p className="text-sm font-semibold text-[#00271E]">{ev.title}</p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#717975] mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#765A2B]" />
                            {ev.location}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#765A2B]" />
                            {formatFriendlyTime(ev.timestampIso)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Ordered Items Card */}
              <div className="bg-white border border-[#DEDCE2] p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#00271E]">
                  Items in This Shipment ({activeOrder.items.length})
                </h2>
                <ul className="divide-y divide-[#EFEDF1]">
                  {activeOrder.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="py-3 flex items-baseline justify-between gap-4 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#00271E] text-sm">
                          {item.title} × {item.quantity}
                        </p>
                        <p className="text-[#717975] mt-0.5">{item.subtitle}</p>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#00271E] shrink-0">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Sidebar: Courier, Address & Payment Summary */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="bg-white border border-[#DEDCE2] p-6 space-y-4 text-xs">
                <div className="flex items-center gap-2 border-b border-[#EFEDF1] pb-3">
                  <Truck className="w-4 h-4 text-[#765A2B]" />
                  <h3 className="font-serif text-xl text-[#00271E]">Courier Details</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#717975]">Carrier</span>
                    <span className="font-semibold text-[#00271E] text-right">
                      {activeOrder.deliveryMethod || 'Insured FedEx Priority'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#717975]">Tracking #</span>
                    <span className="font-mono font-bold text-[#765A2B]">
                      {activeOrder.trackingNumber}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#717975]">Insurance</span>
                    <span className="font-semibold text-[#15803D]">100% Covered</span>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#DEDCE2] p-6 space-y-3 text-xs">
                <div className="flex items-center gap-2 border-b border-[#EFEDF1] pb-3">
                  <MapPin className="w-4 h-4 text-[#765A2B]" />
                  <h3 className="font-serif text-xl text-[#00271E]">Delivery Address</h3>
                </div>
                <p className="font-semibold text-sm text-[#00271E]">{activeOrder.customerName}</p>
                <p className="text-[#2F3033] leading-relaxed">{activeOrder.shippingAddress}</p>
                <p className="text-[#717975]">{activeOrder.customerPhone}</p>
                <p className="text-[#717975]">{activeOrder.customerEmail}</p>
              </div>

              <div className="bg-white border border-[#DEDCE2] p-6 space-y-3 text-xs">
                <div className="flex items-center gap-2 border-b border-[#EFEDF1] pb-3">
                  <ShieldCheck className="w-4 h-4 text-[#765A2B]" />
                  <h3 className="font-serif text-xl text-[#00271E]">Payment Summary</h3>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#717975]">Method</span>
                  <span className="font-semibold text-[#00271E] text-right">
                    {activeOrder.paymentDisplayLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#717975]">Reference</span>
                  <span className="font-mono text-[#00271E]">{activeOrder.paymentRef}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#DEDCE2] text-sm font-bold text-[#00271E]">
                  <span>Total Paid</span>
                  <span className="font-mono">{formatPrice(activeOrder.totalAmount)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
