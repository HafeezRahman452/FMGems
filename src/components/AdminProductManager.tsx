import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Gem,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type {
  GemstoneShape,
  JewelryCategory,
  LabCertification,
  ProductAvailabilityStatus,
} from '../data/catalog';

interface AdminProductManagerProps {
  onLogAction: (action: string, target: string) => void;
  globalSearch?: string;
}

const STUDIO_PRESET_IMAGES: { label: string; url: string; kind: 'gemstone' | 'jewelry' }[] = [
  { label: 'Emerald Cut', url: '/assets/studio-emeralds/emerald-cut.jpg', kind: 'gemstone' },
  { label: 'Oval Cut', url: '/assets/studio-emeralds/oval-cut.jpg', kind: 'gemstone' },
  { label: 'Round Cut', url: '/assets/studio-emeralds/round-cut.jpg', kind: 'gemstone' },
  { label: 'Asscher Cut', url: '/assets/studio-emeralds/asscher-cut.jpg', kind: 'gemstone' },
  { label: 'Pear Cut', url: '/assets/studio-emeralds/pear-cut.jpg', kind: 'gemstone' },
  { label: 'Cushion Cut', url: '/assets/studio-emeralds/cushion-cut.jpg', kind: 'gemstone' },
  { label: 'Marquise Cut', url: '/assets/studio-emeralds/marquise-cut.jpg', kind: 'gemstone' },
  { label: 'Solitaire Ring', url: '/assets/studio-emeralds/jewelry-ring.jpg', kind: 'jewelry' },
  { label: 'Pendant Necklace', url: '/assets/studio-emeralds/jewelry-necklace.jpg', kind: 'jewelry' },
  { label: 'Drop Earrings', url: '/assets/studio-emeralds/jewelry-earrings.jpg', kind: 'jewelry' },
  { label: 'Stacked Bangle', url: '/assets/studio-emeralds/jewelry-hand.jpg', kind: 'jewelry' },
];

const SHAPES: GemstoneShape[] = [
  'Emerald Cut',
  'Oval',
  'Round',
  'Cushion',
  'Asscher',
  'Pear',
  'Radiant',
  'Marquise',
  'Princess',
];

const JEWELRY_CATEGORIES: { value: JewelryCategory; label: string }[] = [
  { value: 'Engagement Rings', label: 'Rings (Solitaire & Halo)' },
  { value: 'Wedding Bands', label: 'Wedding Bands' },
  { value: 'Necklaces', label: 'Necklaces & Pendants' },
  { value: 'Earrings', label: 'Earrings (Drops & Studs)' },
  { value: 'Bracelets', label: 'Hand Jewelry (Bangles & Bracelets)' },
];

const AVAILABILITY_META: Record<
  ProductAvailabilityStatus,
  { label: string; shortLabel: string; activeClass: string; badgeClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  available: {
    label: 'Available',
    shortLabel: 'Available',
    activeClass: 'bg-[#0F7346] text-white border-[#0F7346]',
    badgeClass: 'bg-[#E4F4E9] text-[#146C3E] border border-[#BDE5C9]',
    Icon: CheckCircle2,
  },
  unavailable: {
    label: 'Not Available',
    shortLabel: 'Not Available',
    activeClass: 'bg-[#B42318] text-white border-[#B42318]',
    badgeClass: 'bg-[#FEECEB] text-[#B42318] border border-[#F5C2BE]',
    Icon: XCircle,
  },
  upcoming: {
    label: 'Upcoming',
    shortLabel: 'Upcoming',
    activeClass: 'bg-[#B86314] text-white border-[#B86314]',
    badgeClass: 'bg-[#FDF1E0] text-[#9A500D] border border-[#F3D5AE]',
    Icon: Clock,
  },
};

type UnifiedAdminProduct = {
  id: string;
  kind: 'gemstone' | 'jewelry';
  sku: string;
  title: string;
  categoryLabel: string;
  specLabel: string;
  price: number;
  originalPrice?: number;
  discountPct?: number;
  offerLabel?: string;
  availability: ProductAvailabilityStatus;
  launchDate?: string;
  imageUrl: string;
  isCustom: boolean;
  isOverridden: boolean;
};

export function AdminProductManager({ onLogAction, globalSearch = '' }: AdminProductManagerProps) {
  const {
    gemstones,
    jewelryCollections,
    customGemstones,
    customJewelry,
    productOverrides,
    addCustomGemstone,
    addCustomJewelry,
    deleteCustomProduct,
    updateProductOverride,
    resetProductOverride,
    showToast,
  } = useStore();

  // Add New Product Drawer/Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [prodKind, setProdKind] = useState<'gemstone' | 'jewelry'>('jewelry');
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [jewelryCategory, setJewelryCategory] = useState<JewelryCategory>('Engagement Rings');
  const [shape, setShape] = useState<GemstoneShape>('Emerald Cut');
  const [carat, setCarat] = useState('2.25');
  const [origin, setOrigin] = useState('Zambia (Kagem Mine)');
  const [metalLabel, setMetalLabel] = useState('Platinum 950');
  const [certification, setCertification] = useState<LabCertification>('GIA');
  const [price, setPrice] = useState('4850');
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [offerLabel, setOfferLabel] = useState('');
  const [availability, setAvailability] = useState<ProductAvailabilityStatus>('available');
  const [launchDate, setLaunchDate] = useState('');
  const [imageUrl, setImageUrl] = useState('/assets/studio-emeralds/jewelry-ring.jpg');
  const [description, setDescription] = useState('');

  // List Filter & Inline Editing State
  const [localSearch, setLocalSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'gemstone' | 'jewelry' | 'custom'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ProductAvailabilityStatus | 'on-offer'>('all');
  const [visibleCount, setVisibleCount] = useState(24);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState('');

  const handleKindSwitch = (next: 'gemstone' | 'jewelry') => {
    setProdKind(next);
    setImageUrl(
      next === 'gemstone'
        ? '/assets/studio-emeralds/emerald-cut.jpg'
        : '/assets/studio-emeralds/jewelry-ring.jpg'
    );
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_800_000) {
      showToast('Please choose an image smaller than 1.8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        showToast('Product image uploaded.');
      }
    };
    reader.readAsDataURL(file);
  };

  const computedOriginalPrice = useMemo(() => {
    const numPrice = Math.max(50, Math.round(Number(price) || 0));
    if (!discountPct || discountPct <= 0) return undefined;
    return Math.round(numPrice / (1 - discountPct / 100));
  }, [price, discountPct]);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter a product name.');
      return;
    }
    const numericPrice = Math.max(50, Math.round(Number(price) || 1500));
    const numericCarat = Math.max(0.1, Number(carat) || 1.8);

    if (prodKind === 'gemstone') {
      const created = addCustomGemstone({
        title: title.trim(),
        sku: sku.trim() || undefined,
        shape,
        carat: numericCarat,
        origin,
        certification,
        price: numericPrice,
        originalPrice: computedOriginalPrice,
        discountPct: discountPct > 0 ? discountPct : undefined,
        offerLabel: offerLabel.trim() || undefined,
        availability,
        launchDate: availability === 'upcoming' ? launchDate : undefined,
        imageUrl,
        description: description.trim() || undefined,
      });
      onLogAction('Added new loose emerald', `${created.title} (${created.sku})`);
    } else {
      const created = addCustomJewelry({
        title: title.trim(),
        sku: sku.trim() || undefined,
        category: jewelryCategory,
        shape,
        metalLabel,
        caratTotal: numericCarat,
        price: numericPrice,
        originalPrice: computedOriginalPrice,
        discountPct: discountPct > 0 ? discountPct : undefined,
        offerLabel: offerLabel.trim() || undefined,
        availability,
        launchDate: availability === 'upcoming' ? launchDate : undefined,
        imageUrl,
        description: description.trim() || undefined,
      });
      onLogAction('Added new jewelry product', `${created.title} (${created.sku})`);
    }

    setTitle('');
    setSku('');
    setOfferLabel('');
    setDescription('');
    setDiscountPct(0);
    setAvailability('available');
    setLaunchDate('');
    setShowAddForm(false);
  };

  const unifiedProducts = useMemo<UnifiedAdminProduct[]>(() => {
    const gemList: UnifiedAdminProduct[] = gemstones.map((g) => ({
      id: g.id,
      kind: 'gemstone',
      sku: g.sku,
      title: g.title,
      categoryLabel: 'Loose Zambian Emerald',
      specLabel: `${g.carat.toFixed(2)} ct · ${g.shape} · ${g.certification}`,
      price: g.price,
      originalPrice: g.originalPrice,
      discountPct: g.discountPct,
      offerLabel: g.offerLabel,
      availability: g.availability ?? (g.inStock ? 'available' : 'unavailable'),
      launchDate: g.launchDate,
      imageUrl: g.imageUrl || '/assets/studio-emeralds/emerald-cut.jpg',
      isCustom: Boolean(g.isCustomProduct),
      isOverridden: Boolean(productOverrides[g.id]),
    }));

    const jwlList: UnifiedAdminProduct[] = jewelryCollections.map((j) => ({
      id: j.id,
      kind: 'jewelry',
      sku: j.sku,
      title: j.title,
      categoryLabel: j.category,
      specLabel: `${j.caratTotal.toFixed(2)} ct · ${j.shape ?? 'Emerald'} · ${j.metalLabel}`,
      price: j.price,
      originalPrice: j.originalPrice,
      discountPct: j.discountPct,
      offerLabel: j.offerLabel,
      availability: j.availability ?? 'available',
      launchDate: j.launchDate,
      imageUrl: j.imageUrl || '/assets/studio-emeralds/jewelry-ring.jpg',
      isCustom: Boolean(j.isCustomProduct),
      isOverridden: Boolean(productOverrides[j.id]),
    }));

    // Put custom added & admin-edited products right at the top for effortless management
    const combined = [...gemList, ...jwlList];
    combined.sort((a, b) => {
      if (a.isCustom !== b.isCustom) return a.isCustom ? -1 : 1;
      if (a.isOverridden !== b.isOverridden) return a.isOverridden ? -1 : 1;
      return 0;
    });
    return combined;
  }, [gemstones, jewelryCollections, productOverrides]);

  const counts = useMemo(() => {
    let unavailable = 0;
    let upcoming = 0;
    let onOffer = 0;
    for (const p of unifiedProducts) {
      if (p.availability === 'unavailable') unavailable++;
      if (p.availability === 'upcoming') upcoming++;
      if (p.originalPrice && p.originalPrice > p.price) onOffer++;
    }
    return {
      total: unifiedProducts.length,
      custom: customGemstones.length + customJewelry.length,
      unavailable,
      upcoming,
      onOffer,
    };
  }, [unifiedProducts, customGemstones.length, customJewelry.length]);

  const filteredProducts = useMemo(() => {
    const q = (localSearch || globalSearch).trim().toLowerCase();
    return unifiedProducts.filter((p) => {
      if (typeFilter === 'gemstone' && p.kind !== 'gemstone') return false;
      if (typeFilter === 'jewelry' && p.kind !== 'jewelry') return false;
      if (typeFilter === 'custom' && !p.isCustom) return false;
      if (statusFilter === 'on-offer' && !(p.originalPrice && p.originalPrice > p.price)) return false;
      if (
        (statusFilter === 'available' || statusFilter === 'unavailable' || statusFilter === 'upcoming') &&
        p.availability !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.specLabel.toLowerCase().includes(q)
      );
    });
  }, [unifiedProducts, localSearch, globalSearch, typeFilter, statusFilter]);

  const handleQuickPriceStep = (item: UnifiedAdminProduct, pctDelta: number) => {
    const nextPrice = Math.max(50, Math.round(item.price * (1 + pctDelta / 100)));
    const nextOriginal =
      pctDelta < 0
        ? Math.max(item.originalPrice ?? item.price, item.price)
        : item.originalPrice && item.originalPrice > nextPrice
          ? item.originalPrice
          : undefined;
    const nextDiscount =
      nextOriginal && nextOriginal > nextPrice
        ? Math.round(((nextOriginal - nextPrice) / nextOriginal) * 100)
        : undefined;

    updateProductOverride(item.id, {
      price: nextPrice,
      originalPrice: nextOriginal,
      discountPct: nextDiscount,
    });
    onLogAction(
      `Adjusted price ${pctDelta > 0 ? `+${pctDelta}%` : `${pctDelta}%`}`,
      `${item.title} ($${item.price.toLocaleString()} → $${nextPrice.toLocaleString()})`
    );
    showToast(`${item.title}: $${nextPrice.toLocaleString()}`);
  };

  const handleApplyItemOffer = (item: UnifiedAdminProduct, pct: number) => {
    const baseMrp = Math.max(item.originalPrice ?? item.price, item.price);
    if (pct === 0) {
      updateProductOverride(item.id, {
        price: baseMrp,
        originalPrice: undefined,
        discountPct: undefined,
        offerLabel: undefined,
      });
      onLogAction('Removed product offer', item.title);
      showToast(`Offer removed from "${item.title}".`);
      return;
    }
    const discountedPrice = Math.max(50, Math.round(baseMrp * (1 - pct / 100)));
    updateProductOverride(item.id, {
      price: discountedPrice,
      originalPrice: baseMrp,
      discountPct: pct,
      offerLabel: `${pct}% OFF`,
    });
    onLogAction(`Applied ${pct}% OFF offer`, item.title);
    showToast(`${pct}% OFF applied to "${item.title}" ($${discountedPrice.toLocaleString()}).`);
  };

  const handleSaveManualPrice = (item: UnifiedAdminProduct) => {
    const parsed = Math.max(50, Math.round(Number(editingPriceValue) || item.price));
    const keepOriginal =
      item.originalPrice && item.originalPrice > parsed ? item.originalPrice : undefined;
    const nextDiscount =
      keepOriginal && keepOriginal > parsed
        ? Math.round(((keepOriginal - parsed) / keepOriginal) * 100)
        : undefined;
    updateProductOverride(item.id, {
      price: parsed,
      originalPrice: keepOriginal,
      discountPct: nextDiscount,
    });
    onLogAction('Updated selling price', `${item.title} → $${parsed.toLocaleString()}`);
    showToast(`Price updated to $${parsed.toLocaleString()}.`);
    setEditingPriceId(null);
  };

  const handleSetAvailability = (item: UnifiedAdminProduct, next: ProductAvailabilityStatus) => {
    updateProductOverride(item.id, {
      availability: next,
      launchDate: next === 'upcoming' ? item.launchDate || '' : undefined,
    });
    onLogAction(`Set status to ${AVAILABILITY_META[next].label}`, item.title);
    showToast(`"${item.title}" marked as ${AVAILABILITY_META[next].label}.`);
  };

  return (
    <div className="space-y-5">
      {/* Quick Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-4">
          <div className="text-[11px] uppercase tracking-[0.08em] text-[#646B67]">Total Live Products</div>
          <div className="font-serif text-2xl font-bold text-[#06291E] mt-1 tabular-nums">
            {counts.total.toLocaleString()}
          </div>
        </div>
        <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-4">
          <div className="text-[11px] uppercase tracking-[0.08em] text-[#646B67]">Added by Admin</div>
          <div className="font-serif text-2xl font-bold text-[#146C3E] mt-1 tabular-nums">
            {counts.custom}
          </div>
        </div>
        <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-4">
          <div className="text-[11px] uppercase tracking-[0.08em] text-[#646B67]">On Offer / Discount</div>
          <div className="font-serif text-2xl font-bold text-[#9B1C1C] mt-1 tabular-nums">
            {counts.onOffer.toLocaleString()}
          </div>
        </div>
        <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-4">
          <div className="text-[11px] uppercase tracking-[0.08em] text-[#646B67]">Not Available</div>
          <div className="font-serif text-2xl font-bold text-[#B42318] mt-1 tabular-nums">
            {counts.unavailable}
          </div>
        </div>
        <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-4 col-span-2 lg:col-span-1">
          <div className="text-[11px] uppercase tracking-[0.08em] text-[#646B67]">Upcoming</div>
          <div className="font-serif text-2xl font-bold text-[#B86314] mt-1 tabular-nums">
            {counts.upcoming}
          </div>
        </div>
      </div>

      {/* Primary Action Header */}
      <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#06291E]">
            Add &amp; Manage Storefront Products
          </h2>
          <p className="text-xs text-[#646B67] mt-0.5">
            Every change (new product, price up/down, offer %, Available / Not Available / Upcoming) updates your live website immediately.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#06291E] text-[#FBF9F4] hover:bg-[#0F4935] text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer shadow-sm"
        >
          {showAddForm ? <X className="w-4 h-4 text-[#DFBE72]" /> : <Plus className="w-4 h-4 text-[#DFBE72]" />}
          <span>{showAddForm ? 'Close Product Form' : '+ Add New Product'}</span>
        </button>
      </div>

      {/* Collapsible Full "Add New Product" Builder */}
      {showAddForm && (
        <form
          onSubmit={handleCreateProduct}
          className="bg-white border-2 border-[#06291E]/20 rounded-2xl shadow-[0_12px_36px_rgba(6,41,30,0.08)] overflow-hidden"
        >
          <div className="bg-[#06291E] text-[#FBF9F4] px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#DFBE72]" />
              <span className="font-serif text-lg">Add New Product to FM Gems</span>
            </div>
            <span className="text-[11px] text-[#DFBE72]">Publishes live immediately</span>
          </div>

          <div className="p-6 space-y-6">
            {/* Step 1: Product Type */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A5450] mb-2">
                1. What are you adding?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleKindSwitch('jewelry')}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center gap-3 ${
                    prodKind === 'jewelry'
                      ? 'border-[#06291E] bg-[#F4F9F6]'
                      : 'border-[#E5DDD0] bg-[#FBF9F4] hover:border-[#06291E]/40'
                  }`}
                >
                  <img
                    src="/assets/studio-emeralds/jewelry-ring.jpg"
                    alt="Jewelry"
                    className="w-12 h-12 rounded-lg object-contain bg-white p-1 border border-[#E5DDD0]"
                  />
                  <div>
                    <div className="font-serif font-semibold text-sm text-[#06291E]">
                      Finished Jewelry (Ring / Necklace / Earrings / Bangle)
                    </div>
                    <div className="text-[11px] text-[#646B67]">
                      Appears in Jewelry &amp; Rings catalog immediately
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleKindSwitch('gemstone')}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center gap-3 ${
                    prodKind === 'gemstone'
                      ? 'border-[#06291E] bg-[#F4F9F6]'
                      : 'border-[#E5DDD0] bg-[#FBF9F4] hover:border-[#06291E]/40'
                  }`}
                >
                  <img
                    src="/assets/studio-emeralds/emerald-cut.jpg"
                    alt="Loose Emerald"
                    className="w-12 h-12 rounded-lg object-contain bg-white p-1 border border-[#E5DDD0]"
                  />
                  <div>
                    <div className="font-serif font-semibold text-sm text-[#06291E]">
                      Loose Zambian Emerald
                    </div>
                    <div className="text-[11px] text-[#646B67]">
                      Appears in Loose Emeralds &amp; Ring Builder
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* Step 2: Basic Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    prodKind === 'gemstone'
                      ? 'e.g. 3.15 ct Royal Kagem Zambian Emerald Cut'
                      : 'e.g. Royal Zambian Emerald Solitaire Platinum Ring'
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm text-[#06291E] focus:outline-none focus:border-[#06291E]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  SKU Code (Optional)
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="Auto-generated if blank"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm font-mono focus:outline-none focus:border-[#06291E]"
                />
              </div>

              {prodKind === 'jewelry' ? (
                <>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                      Jewelry Category
                    </label>
                    <select
                      value={jewelryCategory}
                      onChange={(e) => setJewelryCategory(e.target.value as JewelryCategory)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm"
                    >
                      {JEWELRY_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                      Metal
                    </label>
                    <select
                      value={metalLabel}
                      onChange={(e) => setMetalLabel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm"
                    >
                      <option>Platinum 950</option>
                      <option>18K Yellow Gold</option>
                      <option>18K White Gold</option>
                      <option>18K Rose Gold</option>
                    </select>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                      Mine Origin
                    </label>
                    <input
                      type="text"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                      Certification Lab
                    </label>
                    <select
                      value={certification}
                      onChange={(e) => setCertification(e.target.value as LabCertification)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm"
                    >
                      <option value="GIA">GIA</option>
                      <option value="IGI">IGI</option>
                      <option value="AGL">AGL</option>
                      <option value="Gübelin">Gübelin</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Emerald Cut / Shape
                </label>
                <select
                  value={shape}
                  onChange={(e) => setShape(e.target.value as GemstoneShape)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm"
                >
                  {SHAPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Carat Weight (ct)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.1"
                  value={carat}
                  onChange={(e) => setCarat(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Selling Price (USD $) *
                </label>
                <input
                  type="number"
                  min="50"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm font-mono font-semibold text-[#06291E]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Offer / Discount Badge
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[0, 5, 10, 15, 20, 25].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDiscountPct(pct)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-mono font-semibold border cursor-pointer transition-colors ${
                        discountPct === pct
                          ? 'bg-[#9B1C1C] text-white border-[#9B1C1C]'
                          : 'bg-[#FBF9F4] text-[#3C4641] border-[#D8CFC0] hover:border-[#06291E]'
                      }`}
                    >
                      {pct === 0 ? 'None' : `${pct}% OFF`}
                    </button>
                  ))}
                </div>
                {computedOriginalPrice && (
                  <p className="text-[11px] text-[#146C3E] mt-1 font-mono">
                    Shows as ${Number(price).toLocaleString()} (was ${computedOriginalPrice.toLocaleString()})
                  </p>
                )}
              </div>
            </div>

            {/* Step 3: Availability Status (Available / Not Available / Upcoming) */}
            <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-4 space-y-3">
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A5450]">
                2. Availability Status (Available / Not Available / Upcoming)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(['available', 'unavailable', 'upcoming'] as ProductAvailabilityStatus[]).map(
                  (st) => {
                    const meta = AVAILABILITY_META[st];
                    const Icon = meta.Icon;
                    const active = availability === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setAvailability(st)}
                        className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          active
                            ? meta.activeClass
                            : 'bg-white text-[#2F3B36] border-[#D8CFC0] hover:border-[#06291E]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{meta.label}</span>
                      </button>
                    );
                  }
                )}
              </div>
              {availability === 'upcoming' && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <CalendarClock className="w-4 h-4 text-[#B86314]" />
                  <label className="text-xs font-medium text-[#5A4728]">
                    Expected Launch Date (optional):
                  </label>
                  <input
                    type="date"
                    value={launchDate}
                    onChange={(e) => setLaunchDate(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-[#D8CFC0] bg-white text-xs font-mono"
                  />
                </div>
              )}
            </div>

            {/* Step 4: Easy Studio Photo Picker or Custom Upload */}
            <div className="space-y-3">
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A5450]">
                3. Product Photo (Pick Studio Photo, Paste URL, or Upload)
              </label>
              <div className="flex flex-wrap gap-2">
                {STUDIO_PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`p-1.5 rounded-lg border-2 flex flex-col items-center gap-1 w-[74px] transition-all cursor-pointer bg-white ${
                      imageUrl === preset.url
                        ? 'border-[#06291E] ring-2 ring-[#06291E]/15'
                        : 'border-[#E5DDD0] hover:border-[#765A2B]'
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-11 h-11 object-contain"
                    />
                    <span className="text-[9.5px] text-[#3C4641] truncate w-full text-center">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[220px] relative">
                  <ImageIcon className="w-4 h-4 text-[#7F847E] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Or paste image URL..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#D8CFC0] bg-white text-xs"
                  />
                </div>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#06291E] text-[#06291E] hover:bg-[#06291E] hover:text-white text-xs font-semibold transition-colors cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Optional Offer Tag & Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Custom Highlight Badge (Optional)
                </label>
                <input
                  type="text"
                  value={offerLabel}
                  onChange={(e) => setOfferLabel(e.target.value)}
                  placeholder="e.g. Eid Special, Limited Piece, New Launch"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D8CFC0] bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-[0.1em] text-[#4A5450] mb-1">
                  Short Description (Optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief note about clarity, cut, or craftsmanship..."
                  className="w-full px-3.5 py-2 rounded-lg border border-[#D8CFC0] bg-white text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#ECE5D8]">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2.5 rounded-lg border border-[#D8CFC0] text-xs font-medium text-[#4A5450] hover:bg-[#F5F0E5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#06291E] text-[#FBF9F4] hover:bg-[#0F4935] text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4 text-[#DFBE72]" />
                Save &amp; Publish Product Live
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#7F847E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search any product by name, SKU, cut, or category..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#D8CFC0] text-xs focus:outline-none focus:border-[#06291E]"
            />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'all', label: 'All Items' },
                { id: 'custom', label: `Added by You (${counts.custom})` },
                { id: 'jewelry', label: 'Jewelry & Rings' },
                { id: 'gemstone', label: 'Loose Emeralds' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setTypeFilter(tab.id);
                  setVisibleCount(24);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  typeFilter === tab.id
                    ? 'bg-[#06291E] text-white'
                    : 'bg-white border border-[#D8CFC0] text-[#3C4641] hover:border-[#06291E]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#646B67] mr-1">
            Status Filter:
          </span>
          {(
            [
              { id: 'all', label: 'All Statuses' },
              { id: 'available', label: 'Available' },
              { id: 'unavailable', label: 'Not Available' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'on-offer', label: 'On Offer' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setStatusFilter(st.id);
                setVisibleCount(24);
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                statusFilter === st.id
                  ? 'bg-[#E6C87E] text-[#06291E] font-semibold'
                  : 'bg-white border border-[#E2D8C8] text-[#4C5550] hover:border-[#06291E]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Live Products List with Price Up/Down, Offer %, and 3-State Availability */}
      <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
        <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gem className="w-4 h-4 text-[#DFBE72]" />
            <span className="font-serif text-[16px]">
              Showing {Math.min(visibleCount, filteredProducts.length)} of {filteredProducts.length.toLocaleString()} Products
            </span>
          </div>
          <span className="text-[11px] text-[#C8D4CE] hidden sm:inline">
            Click −5% / +5%, Offer %, or Available / Not Available / Upcoming to update live
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#06291E]">No products match your filter.</p>
            <button
              type="button"
              onClick={() => {
                setLocalSearch('');
                setTypeFilter('all');
                setStatusFilter('all');
              }}
              className="text-xs text-[#146C3E] underline cursor-pointer"
            >
              Show all products
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#ECE5D8]">
            {filteredProducts.slice(0, visibleCount).map((item) => {
              const statusMeta = AVAILABILITY_META[item.availability];
              const isEditingPrice = editingPriceId === item.id;
              return (
                <div
                  key={item.id}
                  className={`p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 transition-colors ${
                    item.isCustom ? 'bg-[#F5F9F6]' : 'bg-white hover:bg-[#FAF7F0]'
                  }`}
                >
                  {/* Left: Thumbnail & Details */}
                  <div className="flex items-center gap-3.5 min-w-0 xl:w-[34%]">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-lg object-contain bg-white p-1 border border-[#E5DDD0] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-mono uppercase text-[#6D7470]">
                          {item.sku}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#EFE8D9] text-[#4B4436]">
                          {item.categoryLabel}
                        </span>
                        {item.isCustom && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#06291E] text-[#E6C87E] font-semibold">
                            NEW
                          </span>
                        )}
                      </div>
                      <div className="font-serif font-semibold text-sm text-[#0D281E] truncate mt-0.5">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-[#646B67] truncate">{item.specLabel}</div>
                    </div>
                  </div>

                  {/* Middle: Live Price & Quick Price Up / Down Controls */}
                  <div className="flex flex-wrap items-center gap-2 xl:w-[30%]">
                    {isEditingPrice ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono font-bold text-[#06291E]">$</span>
                        <input
                          type="number"
                          min="50"
                          value={editingPriceValue}
                          onChange={(e) => setEditingPriceValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveManualPrice(item);
                            if (e.key === 'Escape') setEditingPriceId(null);
                          }}
                          className="w-24 px-2 py-1 rounded border border-[#06291E] text-xs font-mono font-semibold"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveManualPrice(item)}
                          className="px-2 py-1 rounded bg-[#06291E] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingPriceId(null)}
                          className="p-1 text-[#646B67] hover:text-[#06291E] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceId(item.id);
                          setEditingPriceValue(String(item.price));
                        }}
                        title="Click to enter exact price"
                        className="text-left px-2.5 py-1 rounded-lg border border-dashed border-[#C9BEA8] hover:border-[#06291E] bg-[#FBF9F4] cursor-pointer"
                      >
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-mono text-sm font-bold text-[#06291E] tabular-nums">
                            ${item.price.toLocaleString()}
                          </span>
                          {item.originalPrice && item.originalPrice > item.price && (
                            <span className="font-mono text-[11px] line-through text-[#888F8B]">
                              ${item.originalPrice.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <span className="block text-[9.5px] text-[#765A2B]">Click to edit price</span>
                      </button>
                    )}

                    {/* Quick Price Down / Up Buttons */}
                    <div className="inline-flex items-center rounded-lg border border-[#D8CFC0] bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() => handleQuickPriceStep(item, -5)}
                        title="Decrease price by 5%"
                        className="px-2 py-1.5 text-[11px] font-mono font-semibold text-[#B42318] hover:bg-[#FEECEB] inline-flex items-center gap-0.5 cursor-pointer border-r border-[#E5DDD0]"
                      >
                        <ArrowDown className="w-3 h-3" />
                        5%
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickPriceStep(item, 5)}
                        title="Increase price by 5%"
                        className="px-2 py-1.5 text-[11px] font-mono font-semibold text-[#146C3E] hover:bg-[#E4F4E9] inline-flex items-center gap-0.5 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                        5%
                      </button>
                    </div>

                    {/* Quick Offer % Dropdown */}
                    <div className="inline-flex items-center gap-1 bg-[#FBF9F4] border border-[#D8CFC0] rounded-lg px-2 py-1">
                      <Tag className="w-3 h-3 text-[#9B1C1C]" />
                      <select
                        aria-label={`Set offer discount for ${item.title}`}
                        value={item.discountPct ?? 0}
                        onChange={(e) => handleApplyItemOffer(item, Number(e.target.value))}
                        className="bg-transparent text-[11px] font-semibold text-[#06291E] cursor-pointer focus:outline-none"
                      >
                        <option value={0}>No Offer</option>
                        <option value={5}>5% OFF</option>
                        <option value={10}>10% OFF</option>
                        <option value={15}>15% OFF</option>
                        <option value={20}>20% OFF</option>
                        <option value={25}>25% OFF</option>
                        <option value={30}>30% OFF</option>
                      </select>
                    </div>
                  </div>

                  {/* Right: 3-Button Availability Switcher + Reset/Delete */}
                  <div className="flex flex-wrap items-center justify-between xl:justify-end gap-2 xl:w-[36%]">
                    <div className="flex flex-col items-start xl:items-end gap-1.5">
                      <div className="inline-flex rounded-lg border border-[#D8CFC0] bg-[#FBF9F4] p-0.5 gap-0.5">
                        {(['available', 'unavailable', 'upcoming'] as ProductAvailabilityStatus[]).map(
                          (st) => {
                            const active = item.availability === st;
                            const m = AVAILABILITY_META[st];
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleSetAvailability(item, st)}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? m.activeClass
                                    : 'text-[#4C5550] hover:bg-white'
                                }`}
                              >
                                {m.shortLabel}
                              </button>
                            );
                          }
                        )}
                      </div>
                      {item.availability === 'upcoming' && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-[#9A500D] font-medium">Launch:</span>
                          <input
                            type="date"
                            value={item.launchDate || ''}
                            onChange={(e) =>
                              updateProductOverride(item.id, {
                                availability: 'upcoming',
                                launchDate: e.target.value,
                              })
                            }
                            className="px-2 py-0.5 rounded border border-[#E5CBA1] bg-[#FFFDF8] text-[10.5px] font-mono"
                          />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.isOverridden && !item.isCustom && (
                        <button
                          type="button"
                          onClick={() => resetProductOverride(item.id)}
                          title="Reset to original catalog price & status"
                          className="p-1.5 rounded-lg border border-[#D8CFC0] text-[#5B6360] hover:text-[#06291E] hover:border-[#06291E] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => {
                            deleteCustomProduct(item.id, item.kind);
                            onLogAction('Deleted custom product', item.title);
                          }}
                          title="Delete custom product"
                          className="p-1.5 rounded-lg border border-[#F5C2BE] text-[#B42318] hover:bg-[#FEECEB] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <span className={`hidden 2xl:inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusMeta.badgeClass}`}>
                        {statusMeta.label}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {visibleCount < filteredProducts.length && (
          <div className="p-4 text-center border-t border-[#ECE5D8] bg-[#FBF9F4]">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 24)}
              className="px-5 py-2 rounded-lg border border-[#06291E] text-[#06291E] hover:bg-[#06291E] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Load More Products ({filteredProducts.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
