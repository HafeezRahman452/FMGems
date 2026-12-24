import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Boxes,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  Gem,
  Globe,
  Grid2x2,
  Home,
  LayoutList,
  Lock,
  LogOut,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import thumbEmeraldRing from '../assets/images/bridal_emerald_ring_1797316978184.jpg';
import thumbEmeraldNecklace from '../assets/images/jewel_emerald_pendant_dark_1797319259709.jpg';
import thumbSapphireRing from '../assets/images/film_sapphire_showcase_1797211184485.jpg';
import thumbRubyEarrings from '../assets/images/jewel_ruby_studs_dark_1797319261314.jpg';
import thumbDiamondBracelet from '../assets/images/cat_bracelet_travertine_1797421274091.jpg';

const SESSION_ADMIN_KEY = 'gemstone_temp_admin_auth_v1';
const DEMO_ADMIN_USER = 'admin';
const DEMO_ADMIN_PASS = 'admin123';

type AdminSection =
  | 'dashboard'
  | 'orders'
  | 'payments'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'shipping'
  | 'returns'
  | 'staff'
  | 'reports'
  | 'notifications'
  | 'cms'
  | 'logs'
  | 'settings';

type DateRangeKey = '7d' | '30d' | '90d';
type AdminOrderStatus = 'Delivered' | 'Shipped' | 'Processing' | 'Pending' | 'Accepted';
type PaymentBadgeStatus = 'Paid' | 'Pending';

interface AdminOrderRow {
  id: string;
  productName: string;
  thumbnail: string;
  customerName: string;
  customerEmail: string;
  dateLabel: string;
  amountInr: number;
  payment: PaymentBadgeStatus;
  paymentMethod: string;
  status: AdminOrderStatus;
  trackingCode: string;
  city: string;
  isLiveStoreOrder?: boolean;
}

interface AdminNotificationItem {
  id: string;
  kind: 'order' | 'payment' | 'return' | 'stock';
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
}

interface InventoryRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  image: string;
  stock: number;
  reorderLevel: number;
  priceInr: number;
}

interface ReturnRequestRow {
  id: string;
  orderId: string;
  customer: string;
  product: string;
  reason: string;
  amountInr: number;
  date: string;
  status: 'Requested' | 'Approved' | 'Refunded' | 'Declined';
}

interface ActivityLogRow {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function AdminDiamondCrest({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 56"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon
        points="16,4 48,4 60,19 32,52 4,19"
        stroke="#DFBE72"
        strokeWidth="2.1"
        fill="rgba(223,190,114,0.08)"
      />
      <line x1="4" y1="19" x2="60" y2="19" stroke="#DFBE72" strokeWidth="1.6" />
      <polyline points="16,4 24,19 32,52" stroke="#DFBE72" strokeWidth="1.5" />
      <polyline points="48,4 40,19 32,52" stroke="#DFBE72" strokeWidth="1.5" />
      <polyline points="24,19 32,4 40,19" stroke="#DFBE72" strokeWidth="1.5" />
      <line x1="16" y1="4" x2="4" y2="19" stroke="#DFBE72" strokeWidth="1.4" />
      <line x1="48" y1="4" x2="60" y2="19" stroke="#DFBE72" strokeWidth="1.4" />
    </svg>
  );
}

const INITIAL_ORDERS: AdminOrderRow[] = [
  {
    id: 'GM-10284',
    productName: 'Emerald Diamond Ring',
    thumbnail: thumbEmeraldRing.src,
    customerName: 'Aarav Malhotra',
    customerEmail: 'aarav.malhotra@example.com',
    dateLabel: 'Dec 15, 2026 • 04:32 PM',
    amountInr: 125000,
    payment: 'Paid',
    paymentMethod: 'Visa •••• 4242',
    status: 'Delivered',
    trackingCode: 'FX-VAULT-99104',
    city: 'Mumbai, IN',
  },
  {
    id: 'GM-10283',
    productName: 'Royal Emerald Necklace',
    thumbnail: thumbEmeraldNecklace.src,
    customerName: 'Meera Kapoor',
    customerEmail: 'meera.kapoor@example.com',
    dateLabel: 'Dec 15, 2026 • 03:18 PM',
    amountInr: 248000,
    payment: 'Paid',
    paymentMethod: 'UPI Verified',
    status: 'Shipped',
    trackingCode: 'FX-VAULT-99082',
    city: 'New Delhi, IN',
  },
  {
    id: 'GM-10282',
    productName: 'Sapphire Ring',
    thumbnail: thumbSapphireRing.src,
    customerName: 'Rohan Singhania',
    customerEmail: 'rohan.singhania@example.com',
    dateLabel: 'Dec 15, 2026 • 01:45 PM',
    amountInr: 98500,
    payment: 'Paid',
    paymentMethod: 'Bank Wire',
    status: 'Processing',
    trackingCode: 'FX-VAULT-99041',
    city: 'Bengaluru, IN',
  },
  {
    id: 'GM-10281',
    productName: 'Ruby Earrings',
    thumbnail: thumbRubyEarrings.src,
    customerName: 'Zara Sheikh',
    customerEmail: 'zara.sheikh@example.com',
    dateLabel: 'Dec 15, 2026 • 12:20 PM',
    amountInr: 75000,
    payment: 'Pending',
    paymentMethod: 'Wire Pending',
    status: 'Pending',
    trackingCode: 'Awaiting Dispatch',
    city: 'Hyderabad, IN',
  },
  {
    id: 'GM-10280',
    productName: 'Diamond Bracelet',
    thumbnail: thumbDiamondBracelet.src,
    customerName: 'Kabir Deshmukh',
    customerEmail: 'kabir.deshmukh@example.com',
    dateLabel: 'Dec 15, 2026 • 11:05 AM',
    amountInr: 320000,
    payment: 'Paid',
    paymentMethod: 'Amex •••• 1008',
    status: 'Accepted',
    trackingCode: 'FX-VAULT-98990',
    city: 'Pune, IN',
  },
];

const INITIAL_INVENTORY: InventoryRow[] = [
  {
    id: 'inv-1',
    sku: 'GEM-EM-9041',
    name: 'Zambian Emerald Premium Cut',
    category: 'Emeralds',
    image: '/assets/gems/gem-emerald.png',
    stock: 24,
    reorderLevel: 8,
    priceInr: 185000,
  },
  {
    id: 'inv-2',
    sku: 'GEM-SP-8820',
    name: 'Natural Blue Sapphire',
    category: 'Sapphires',
    image: '/assets/gems/gem-sapphire.png',
    stock: 18,
    reorderLevel: 8,
    priceInr: 142000,
  },
  {
    id: 'inv-3',
    sku: 'GEM-RB-7745',
    name: 'Natural Ruby',
    category: 'Rubies',
    image: '/assets/gems/gem-ruby.png',
    stock: 12,
    reorderLevel: 6,
    priceInr: 168000,
  },
  {
    id: 'inv-4',
    sku: 'GEM-EM-5092',
    name: 'Emerald Oval Cut (2.40 ct)',
    category: 'Emeralds',
    image: '/assets/gems/gem-emerald.png',
    stock: 5,
    reorderLevel: 8,
    priceInr: 215000,
  },
  {
    id: 'inv-5',
    sku: 'GEM-PR-4410',
    name: 'Paraiba Tourmaline Cushion',
    category: 'Exotic Gems',
    image: '/assets/gems/gem-paraiba.png',
    stock: 4,
    reorderLevel: 6,
    priceInr: 295000,
  },
  {
    id: 'inv-6',
    sku: 'GEM-TN-3108',
    name: 'Royal Tanzanite Asscher',
    category: 'Exotic Gems',
    image: '/assets/gems/gem-tanzanite.png',
    stock: 15,
    reorderLevel: 5,
    priceInr: 112000,
  },
];

const INITIAL_NOTIFICATIONS: AdminNotificationItem[] = [
  {
    id: 'notif-1',
    kind: 'order',
    title: 'New order received',
    detail: 'Order #GM-10284 has been placed.',
    timeLabel: '4:32 PM',
    read: false,
  },
  {
    id: 'notif-2',
    kind: 'payment',
    title: 'Payment successful',
    detail: 'Payment received for order #GM-10283.',
    timeLabel: '3:18 PM',
    read: false,
  },
  {
    id: 'notif-3',
    kind: 'return',
    title: 'Return request submitted',
    detail: 'Order #GM-10279 return requested.',
    timeLabel: '1:50 PM',
    read: false,
  },
  {
    id: 'notif-4',
    kind: 'stock',
    title: 'Low stock alert',
    detail: 'Emerald Oval Cut – only 5 left in stock.',
    timeLabel: '12:30 PM',
    read: true,
  },
];

const INITIAL_RETURNS: ReturnRequestRow[] = [
  {
    id: 'RET-402',
    orderId: 'GM-10279',
    customer: 'Neha Verma',
    product: 'Cushion Halo Emerald Ring',
    reason: 'Requesting ring resize from US 6 to US 6.5',
    amountInr: 145000,
    date: 'Dec 15, 2026',
    status: 'Requested',
  },
  {
    id: 'RET-401',
    orderId: 'GM-10261',
    customer: 'Siddharth Rao',
    product: '18K Yellow Gold Sapphire Pendant',
    reason: 'Upgrading center stone to 2.80 ct',
    amountInr: 118000,
    date: 'Dec 13, 2026',
    status: 'Approved',
  },
  {
    id: 'RET-399',
    orderId: 'GM-10248',
    customer: 'Ananya Sen',
    product: 'Solitaire Pear Diamond Studs',
    reason: 'Exchange for Princess cut pair',
    amountInr: 89000,
    date: 'Dec 10, 2026',
    status: 'Refunded',
  },
];

const STAFF_MEMBERS = [
  {
    id: 'st-1',
    name: 'Vikramaditya Mehta',
    role: 'Super Admin',
    department: 'Executive Operations',
    email: 'admin@gemstoneatelier.com',
    status: 'Online',
    access: 'Full Access',
  },
  {
    id: 'st-2',
    name: 'Dr. Elena Rostova, GG',
    role: 'Chief GIA Gemologist',
    department: 'Certification & Grading',
    email: 'elena.r@gemstoneatelier.com',
    status: 'Online',
    access: 'Inventory & Certs',
  },
  {
    id: 'st-3',
    name: 'Arjun Kulkarni',
    role: 'Master Goldsmith',
    department: 'Bespoke Atelier',
    email: 'arjun.k@gemstoneatelier.com',
    status: 'In Atelier',
    access: 'Orders & Crafting',
  },
  {
    id: 'st-4',
    name: 'Sophia Al-Mansoor',
    role: 'Private Client Concierge',
    department: 'Appointments & VIP',
    email: 'sophia@gemstoneatelier.com',
    status: 'Online',
    access: 'Clients & Bookings',
  },
];

const CHART_DATASETS: Record<
  DateRangeKey,
  {
    label: string;
    points: { date: string; revenueLakhs: number; ordersScaledLakhs: number; ordersCount: number }[];
    kpiMultiplier: number;
    compareText: string;
  }
> = {
  '7d': {
    label: 'Last 7 Days',
    compareText: 'vs last week',
    kpiMultiplier: 1,
    points: [
      { date: 'Dec 9', revenueLakhs: 2.32, ordersScaledLakhs: 0.62, ordersCount: 142 },
      { date: 'Dec 10', revenueLakhs: 2.84, ordersScaledLakhs: 1.34, ordersCount: 176 },
      { date: 'Dec 11', revenueLakhs: 3.41, ordersScaledLakhs: 1.44, ordersCount: 184 },
      { date: 'Dec 12', revenueLakhs: 3.38, ordersScaledLakhs: 1.78, ordersCount: 196 },
      { date: 'Dec 13', revenueLakhs: 4.24, ordersScaledLakhs: 2.18, ordersCount: 228 },
      { date: 'Dec 14', revenueLakhs: 3.34, ordersScaledLakhs: 1.92, ordersCount: 174 },
      { date: 'Dec 15', revenueLakhs: 3.64, ordersScaledLakhs: 2.04, ordersCount: 184 },
    ],
  },
  '30d': {
    label: 'Last 30 Days',
    compareText: 'vs prior 30d',
    kpiMultiplier: 3.8,
    points: [
      { date: 'Nov 18', revenueLakhs: 2.65, ordersScaledLakhs: 1.05, ordersCount: 510 },
      { date: 'Nov 23', revenueLakhs: 3.12, ordersScaledLakhs: 1.48, ordersCount: 620 },
      { date: 'Nov 28', revenueLakhs: 3.92, ordersScaledLakhs: 1.95, ordersCount: 740 },
      { date: 'Dec 2', revenueLakhs: 3.48, ordersScaledLakhs: 1.62, ordersCount: 665 },
      { date: 'Dec 6', revenueLakhs: 4.55, ordersScaledLakhs: 2.38, ordersCount: 830 },
      { date: 'Dec 11', revenueLakhs: 4.18, ordersScaledLakhs: 2.15, ordersCount: 765 },
      { date: 'Dec 15', revenueLakhs: 4.72, ordersScaledLakhs: 2.52, ordersCount: 845 },
    ],
  },
  '90d': {
    label: 'Last 90 Days',
    compareText: 'vs last quarter',
    kpiMultiplier: 10.6,
    points: [
      { date: 'Sep 20', revenueLakhs: 2.1, ordersScaledLakhs: 0.95, ordersCount: 1420 },
      { date: 'Oct 5', revenueLakhs: 2.95, ordersScaledLakhs: 1.42, ordersCount: 1760 },
      { date: 'Oct 20', revenueLakhs: 3.65, ordersScaledLakhs: 1.88, ordersCount: 2040 },
      { date: 'Nov 4', revenueLakhs: 4.12, ordersScaledLakhs: 2.1, ordersCount: 2290 },
      { date: 'Nov 19', revenueLakhs: 3.88, ordersScaledLakhs: 1.96, ordersCount: 2150 },
      { date: 'Dec 2', revenueLakhs: 4.46, ordersScaledLakhs: 2.35, ordersCount: 2480 },
      { date: 'Dec 15', revenueLakhs: 4.82, ordersScaledLakhs: 2.64, ordersCount: 2690 },
    ],
  },
};

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }>; hasChevron?: boolean }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'orders', label: 'Orders', icon: ShoppingBag, hasChevron: true },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'products', label: 'Products', icon: Gem },
  { id: 'categories', label: 'Categories', icon: Grid2x2 },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'shipping', label: 'Shipping & Delivery', icon: Truck },
  { id: 'returns', label: 'Returns & Refunds', icon: RefreshCw },
  { id: 'staff', label: 'Staff', icon: Users },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'cms', label: 'Website CMS', icon: Globe },
  { id: 'logs', label: 'Activity Logs', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const STATUS_STYLE_MAP: Record<
  AdminOrderStatus,
  { badge: string; dot: string }
> = {
  Delivered: {
    badge: 'bg-[#E3F4E8] text-[#146C3E] border border-[#BDE5C9]',
    dot: 'bg-[#146C3E]',
  },
  Shipped: {
    badge: 'bg-[#E5EFFB] text-[#1D5CA8] border border-[#C3DCF7]',
    dot: 'bg-[#1D5CA8]',
  },
  Processing: {
    badge: 'bg-[#FDF1E0] text-[#B86314] border border-[#F3D5AE]',
    dot: 'bg-[#D97719]',
  },
  Pending: {
    badge: 'bg-[#ECEEEB] text-[#5B6360] border border-[#D4D9D5]',
    dot: 'bg-[#7A827F]',
  },
  Accepted: {
    badge: 'bg-[#0F5B3D] text-white border border-[#0F5B3D]',
    dot: 'bg-[#9BE2C3]',
  },
};

interface AdminDashboardPageProps {
  onExitToStorefront: () => void;
}

export function AdminDashboardPage({ onExitToStorefront }: AdminDashboardPageProps) {
  const {
    orders: liveStoreOrders,
    consultations: liveConsultations,
    gemstones,
    jewelryCollections,
    showToast,
  } = useStore();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(SESSION_ADMIN_KEY) === '1';
    } catch {
      return false;
    }
  });

  // Temporary Login Gate State
  const [loginUserId, setLoginUserId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Dashboard Interactive State
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);

  // Interactive Operational State
  const [baseOrders, setBaseOrders] = useState<AdminOrderRow[]>(INITIAL_ORDERS);
  const [orderStatusFilter, setOrderStatusFilter] = useState<AdminOrderStatus | 'All'>('All');
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<AdminOrderRow | null>(null);
  const [inventory, setInventory] = useState<InventoryRow[]>(INITIAL_INVENTORY);
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [returnsList, setReturnsList] = useState<ReturnRequestRow[]>(INITIAL_RETURNS);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRow[]>([
    {
      id: 'log-1',
      actor: 'Super Admin',
      action: 'Verified armored dispatch',
      target: 'Order #GM-10283 (Royal Emerald Necklace)',
      time: 'Today, 03:20 PM',
    },
    {
      id: 'log-2',
      actor: 'Dr. Elena Rostova, GG',
      action: 'Uploaded GIA laser seal',
      target: 'Zambian Emerald Premium Cut (GEM-EM-9041)',
      time: 'Today, 01:05 PM',
    },
    {
      id: 'log-3',
      actor: 'Sophia Al-Mansoor',
      action: 'Confirmed private video appointment',
      target: 'VIP Bridal Suite Consultation',
      time: 'Today, 11:42 AM',
    },
  ]);

  // Quick Add Product State (Products view)
  const [customAddedProducts, setCustomAddedProducts] = useState<
    { id: string; sku: string; title: string; category: string; priceUsd: number; cert: string; image: string }[]
  >([]);
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Emerald');
  const [newProdPrice, setNewProdPrice] = useState('4850');

  // CMS State
  const [cmsAnnouncement, setCmsAnnouncement] = useState(
    'Complimentary Insured Worldwide Delivery · GIA & IGI Certified',
  );
  const [cmsHeroHeadline, setCmsHeroHeadline] = useState('Rare Certified Emeralds & High Jewelry');
  const [cmsPrivateViewingOpen, setCmsPrivateViewingOpen] = useState(true);

  const appendLog = (action: string, target: string) => {
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setActivityLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        actor: 'Super Admin',
        action,
        target,
        time: `Today, ${now}`,
      },
      ...prev,
    ]);
  };

  // Merge live storefront orders (placed by the user in checkout) right into Admin Orders
  const mergedOrders = useMemo<AdminOrderRow[]>(() => {
    const mapStoreStatus = (s: string): AdminOrderStatus => {
      if (s === 'delivered') return 'Delivered';
      if (s === 'shipped') return 'Shipped';
      if (s === 'crafting' || s === 'certified') return 'Processing';
      if (s === 'confirmed') return 'Accepted';
      return 'Pending';
    };

    const convertedLive: AdminOrderRow[] = liveStoreOrders.map((o) => {
      const firstItem = o.items[0];
      const convertedInr = Math.round(o.totalAmount * 84);
      return {
        id: o.orderNumber,
        productName: firstItem ? firstItem.title : 'Custom High Jewelry Order',
        thumbnail: thumbEmeraldRing.src,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        dateLabel: o.createdAtIso
          ? new Date(o.createdAtIso).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }) + ' • Live'
          : 'Just now • Live',
        amountInr: convertedInr,
        payment: o.paymentMethod === 'cod' ? 'Pending' : 'Paid',
        paymentMethod: o.paymentDisplayLabel || o.paymentMethod.toUpperCase(),
        status: mapStoreStatus(o.status),
        trackingCode: o.trackingNumber || 'FX-VAULT-LIVE',
        city: o.shippingAddress.slice(0, 30) || 'Worldwide Vault Delivery',
        isLiveStoreOrder: true,
      };
    });

    return [...convertedLive, ...baseOrders];
  }, [liveStoreOrders, baseOrders]);

  // Merge live notifications with storefront orders & consultations
  const mergedNotifications = useMemo<AdminNotificationItem[]>(() => {
    const dynamicFromOrders: AdminNotificationItem[] = liveStoreOrders.slice(0, 2).map((o) => ({
      id: `live-ord-${o.id}`,
      kind: 'order',
      title: 'Live storefront order received',
      detail: `Order #${o.orderNumber} by ${o.customerName}.`,
      timeLabel: 'Just now',
      read: false,
    }));
    const dynamicFromConsults: AdminNotificationItem[] = liveConsultations.slice(0, 2).map((c) => ({
      id: `live-cons-${c.id}`,
      kind: 'payment',
      title: 'Private appointment booked',
      detail: `${c.clientName} requested ${c.jewelryType}.`,
      timeLabel: 'Recent',
      read: false,
    }));
    return [...dynamicFromOrders, ...dynamicFromConsults, ...notifications];
  }, [liveStoreOrders, liveConsultations, notifications]);

  const unreadNotifCount = mergedNotifications.filter((n) => !n.read).length;

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedOrders.filter((ord) => {
      const statusOk = orderStatusFilter === 'All' || ord.status === orderStatusFilter;
      const searchOk =
        !q ||
        ord.id.toLowerCase().includes(q) ||
        ord.productName.toLowerCase().includes(q) ||
        ord.customerName.toLowerCase().includes(q) ||
        ord.status.toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [mergedOrders, orderStatusFilter, searchQuery]);

  const currentRangeMeta = CHART_DATASETS[dateRange];
  const liveOrderRevenueInr = liveStoreOrders.reduce((acc, o) => acc + Math.round(o.totalAmount * 84), 0);

  const kpiMetrics = useMemo(() => {
    const mult = currentRangeMeta.kpiMultiplier;
    const totalOrders = Math.round(1284 * mult) + liveStoreOrders.length;
    const totalRevenue = Math.round(2485600 * mult) + liveOrderRevenueInr;
    const pendingOrders =
      Math.round(26 * (mult === 1 ? 1 : mult * 0.45)) +
      baseOrders.filter((o) => o.status === 'Pending').length -
      1;
    const paymentsReceived = Math.round(1842000 * mult) + liveOrderRevenueInr;
    return {
      totalOrders,
      totalRevenue,
      pendingOrders: Math.max(0, pendingOrders),
      paymentsReceived,
    };
  }, [currentRangeMeta.kpiMultiplier, liveStoreOrders.length, liveOrderRevenueInr, baseOrders]);

  const donutStats = useMemo(() => {
    const mult = currentRangeMeta.kpiMultiplier;
    const delivered = Math.round(622 * mult);
    const shipped = Math.round(310 * mult);
    const processing = Math.round(194 * mult);
    const pending = Math.round(158 * mult);
    const total = delivered + shipped + processing + pending;
    return {
      total,
      segments: [
        { label: 'Delivered' as AdminOrderStatus, pct: 48.5, count: delivered, color: '#0F7346' },
        { label: 'Shipped' as AdminOrderStatus, pct: 24.2, count: shipped, color: '#E0A12E' },
        { label: 'Processing' as AdminOrderStatus, pct: 15.1, count: processing, color: '#8F9693' },
        { label: 'Pending' as AdminOrderStatus, pct: 12.2, count: pending, color: '#E6CC94' },
      ],
    };
  }, [currentRangeMeta.kpiMultiplier]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      loginUserId.trim().toLowerCase() === DEMO_ADMIN_USER &&
      loginPassword.trim() === DEMO_ADMIN_PASS
    ) {
      try {
        window.sessionStorage.setItem(SESSION_ADMIN_KEY, '1');
      } catch {
        // Ignore storage errors in restricted frames
      }
      setLoginError(null);
      setIsAuthenticated(true);
      appendLog('Signed in to Admin Panel', 'Super Admin Session');
      showToast('Welcome back, Admin.');
    } else {
      setLoginError('Invalid credentials. Use User ID: admin and Password: admin123');
    }
  };

  const handleSignOutAdmin = () => {
    try {
      window.sessionStorage.removeItem(SESSION_ADMIN_KEY);
    } catch {
      // Ignore
    }
    setIsAuthenticated(false);
    setProfileMenuOpen(false);
    setLoginPassword('');
    showToast('Signed out of Admin Panel.');
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: AdminOrderStatus) => {
    setBaseOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: nextStatus,
              payment: nextStatus === 'Delivered' || nextStatus === 'Accepted' ? 'Paid' : o.payment,
            }
          : o,
      ),
    );
    setSelectedOrderDetail((prev) => (prev && prev.id === orderId ? { ...prev, status: nextStatus } : prev));
    appendLog(`Updated status to ${nextStatus}`, `Order #${orderId}`);
    showToast(`Order #${orderId} updated to ${nextStatus}.`);
  };

  const handleRestockItem = (invId: string) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === invId ? { ...item, stock: item.stock + 5 } : item)),
    );
    const target = inventory.find((i) => i.id === invId);
    if (target) {
      appendLog('Restocked +5 units', `${target.name} (${target.sku})`);
      showToast(`Restocked +5 units of ${target.name}.`);
    }
  };

  const handleUpdateReturnStatus = (retId: string, status: ReturnRequestRow['status']) => {
    setReturnsList((prev) => prev.map((r) => (r.id === retId ? { ...r, status } : r)));
    appendLog(`Marked return as ${status}`, `Request ${retId}`);
    showToast(`Return ${retId} marked as ${status}.`);
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.');
  };

  const handleExportCsvReport = () => {
    const header = 'Order ID,Product,Customer,Date,Amount INR,Payment,Status\n';
    const rows = mergedOrders
      .map(
        (o) =>
          `"${o.id}","${o.productName}","${o.customerName}","${o.dateLabel}",${o.amountInr},"${o.payment}","${o.status}"`,
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gemstone-admin-report-${dateRange}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    appendLog('Exported CSV revenue report', `Range: ${currentRangeMeta.label}`);
    showToast('Revenue & Orders CSV downloaded.');
  };

  // =========================================================================
  // PART A: TEMPORARY ADMIN LOGIN GATE (User ID: admin / Password: admin123)
  // =========================================================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#042219] flex flex-col justify-between relative overflow-hidden">
        {/* Subtle luxury ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#135B41]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 w-[460px] h-[460px] rounded-full bg-[#C9A45C]/12 blur-3xl"
        />

        {/* Top bar */}
        <div className="relative z-10 max-w-6xl w-full mx-auto px-6 py-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onExitToStorefront}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#E8DFCE] hover:text-[#DFBE72] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Storefront
          </button>
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#DFBE72]/80">
            Haute Joaillerie · Admin Console
          </span>
        </div>

        {/* Center Login Card */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
          <div className="w-full max-w-[440px] bg-[#FBF9F4] border border-[#E2D6C0] rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.45)] overflow-hidden">
            {/* Deep Emerald Brand Header */}
            <div className="bg-[#06291E] px-8 py-7 text-center border-b border-[#C9A45C]/30">
              <div className="inline-flex justify-center mb-3">
                <AdminDiamondCrest size={46} />
              </div>
              <h1 className="font-serif text-[26px] tracking-[0.08em] text-[#E6C87E] leading-tight">
                GEMSTONE
              </h1>
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#C9B996] mt-1">
                — Haute Joaillerie Admin —
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="p-7 sm:p-8 space-y-5">
              <div>
                <h2 className="font-serif text-xl text-[#06291E]">Admin Sign In</h2>
                <p className="text-xs text-[#6B6E6C] mt-1">
                  Enter temporary administrator credentials to open the operations dashboard.
                </p>
              </div>

              {/* Temporary Credentials Reference Banner */}
              <div className="bg-[#F3EDE0] border border-[#DFD2B8] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                <div className="text-xs text-[#3C3A34] space-y-0.5">
                  <div className="font-semibold text-[#06291E] uppercase tracking-[0.08em] text-[10px]">
                    Temporary Admin Access
                  </div>
                  <div className="font-mono text-[12px]">
                    User ID: <strong className="text-[#06291E]">admin</strong> · Pass:{' '}
                    <strong className="text-[#06291E]">admin123</strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLoginUserId(DEMO_ADMIN_USER);
                    setLoginPassword(DEMO_ADMIN_PASS);
                    setLoginError(null);
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-[#06291E] text-[#FBF9F4] text-[11px] font-medium hover:bg-[#0D4331] transition-colors cursor-pointer"
                >
                  Auto-Fill
                </button>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-userid"
                  className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3B423F]"
                >
                  User ID
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-[#7A7E7B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-userid"
                    type="text"
                    value={loginUserId}
                    onChange={(e) => {
                      setLoginUserId(e.target.value);
                      setLoginError(null);
                    }}
                    placeholder="admin"
                    autoComplete="username"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#D8CFC0] text-sm text-[#06291E] placeholder:text-[#9FA3A0] focus:outline-none focus:border-[#06291E]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3B423F]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7A7E7B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-password"
                    type={showPass ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setLoginError(null);
                    }}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-lg bg-white border border-[#D8CFC0] text-sm text-[#06291E] placeholder:text-[#9FA3A0] focus:outline-none focus:border-[#06291E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6F7471] hover:text-[#06291E] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="rounded-lg bg-[#FCECEB] border border-[#EBC0BD] px-3.5 py-2.5 text-xs text-[#9E2A22]">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#06291E] text-[#FBF9F4] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[#0D4432] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#DFBE72]" />
                Sign In to Admin Panel
              </button>
            </form>
          </div>
        </div>

        <div className="relative z-10 text-center py-5 text-[11px] text-[#9EB5AA]">
          Gemstone © 2026 · Admin Panel v1.0
        </div>
      </div>
    );
  }

  // =========================================================================
  // PART B: FULL LUXURY ADMIN DASHBOARD PANEL (Matches Screenshot 2)
  // =========================================================================
  const sectionHeaderMeta: Record<AdminSection, { title: string; subtitle: string }> = {
    dashboard: { title: 'Dashboard Overview', subtitle: 'Welcome back, Admin' },
    orders: { title: 'Orders Management', subtitle: 'Track, inspect, and update live client orders' },
    payments: { title: 'Payments & Settlements', subtitle: 'Verified card, UPI, and vault wire transactions' },
    products: { title: 'Products Catalog', subtitle: 'Certified gemstones & haute joaillerie pieces' },
    categories: { title: 'Collections & Categories', subtitle: 'Organize jewelry categories and gem origins' },
    inventory: { title: 'Vault Inventory', subtitle: 'Real-time stock levels and low-stock alerts' },
    shipping: { title: 'Shipping & Delivery', subtitle: 'Armored courier dispatches and vault tracking' },
    returns: { title: 'Returns & Refunds', subtitle: 'Manage exchanges, resizes, and refund approvals' },
    staff: { title: 'Atelier Staff & Roles', subtitle: 'Gemologists, goldsmiths, and private concierge' },
    reports: { title: 'Reports & Analytics', subtitle: 'Performance metrics and exportable statements' },
    notifications: { title: 'Notifications Center', subtitle: 'Live order, payment, consultation, and stock alerts' },
    cms: { title: 'Website CMS', subtitle: 'Manage storefront announcements and hero messaging' },
    logs: { title: 'Activity Logs', subtitle: 'Chronological audit trail of administrative actions' },
    settings: { title: 'Admin Settings', subtitle: 'Portal configuration, security, and session control' },
  };

  // Chart geometry helpers (SVG viewBox 580 x 240)
  const chartW = 580;
  const chartH = 235;
  const padL = 44;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;
  const maxValLakhs = 5;

  const chartPoints = currentRangeMeta.points.map((pt, i, arr) => {
    const x = padL + (i / Math.max(1, arr.length - 1)) * innerW;
    const revY = padT + innerH - (pt.revenueLakhs / maxValLakhs) * innerH;
    const ordY = padT + innerH - (pt.ordersScaledLakhs / maxValLakhs) * innerH;
    return { ...pt, x, revY, ordY };
  });

  const revenueLinePath = chartPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.revY.toFixed(1)}`)
    .join(' ');
  const revenueAreaPath = `${revenueLinePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${chartPoints[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;
  const ordersLinePath = chartPoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.ordY.toFixed(1)}`)
    .join(' ');

  // Donut Chart geometry (r = 56, circumference = 2 * pi * 56)
  const donutRadius = 56;
  const donutCirc = 2 * Math.PI * donutRadius;
  let cumulativePct = 0;

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#042219] text-[#D7E0DA] select-none">
      {/* Brand Logo Block */}
      <div className="px-5 pt-6 pb-5 text-center border-b border-white/10">
        <div className="inline-flex justify-center mb-2">
          <AdminDiamondCrest size={42} />
        </div>
        <div className="font-serif text-[21px] tracking-[0.09em] text-[#E6C87E] leading-tight">
          GEMSTONE
        </div>
        <div className="text-[9px] tracking-[0.22em] uppercase text-[#C4B48F] mt-1">
          — Haute Joaillerie —
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveSection(item.id);
                setMobileSidebarOpen(false);
              }}
              className={`w-full relative flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#12533D] text-white font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'text-[#C8D4CE] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#E6C87E]" />
              )}
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 ${
                    isActive ? 'text-[#E6C87E]' : 'text-[#C8B27A]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.hasChevron && (
                <ChevronRight className="w-3.5 h-3.5 text-[#A5B8AE] shrink-0" />
              )}
              {item.id === 'notifications' && unreadNotifCount > 0 && (
                <span className="px-1.5 py-0.5 text-[10px] font-mono rounded-full bg-[#C74337] text-white leading-none">
                  {unreadNotifCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Emerald Gem Artwork & Storefront Link */}
      <div className="px-4 pt-2 pb-4 border-t border-white/10">
        <div className="relative flex items-center justify-center py-2 mb-2">
          <div
            aria-hidden="true"
            className="absolute w-24 h-12 rounded-full bg-[#19A167]/25 blur-xl"
          />
          <img
            src="/assets/gems/gem-emerald.png"
            alt="Zambian Emerald"
            className="relative w-14 h-14 object-contain drop-shadow-[0_8px_16px_rgba(16,185,129,0.45)]"
          />
        </div>
        <button
          type="button"
          onClick={onExitToStorefront}
          className="w-full py-2 px-3 rounded-lg border border-[#C9A45C]/35 bg-white/[0.04] text-[#E6C87E] hover:bg-[#12533D] hover:text-white text-[11px] uppercase tracking-[0.12em] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Storefront
        </button>
        <div className="text-center text-[10.5px] leading-relaxed text-[#9CB0A6]">
          <div>Gemstone © 2026</div>
          <div className="text-[#7E968B]">Admin Panel v1.0</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#172620] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[244px] shrink-0 sticky top-0 h-screen shadow-[4px_0_24px_rgba(4,34,25,0.12)] z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile / Tablet Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-[260px] max-w-[82vw] h-full z-10 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close sidebar"
              className="absolute top-3 right-3 z-20 w-8 h-8 rounded-lg bg-white/10 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Right Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-20 bg-[#F6F2EA]/95 backdrop-blur-sm border-b border-[#E5DDD0] px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
            {/* Title */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open admin menu"
                className="lg:hidden w-10 h-10 rounded-lg bg-[#06291E] text-[#E6C87E] flex items-center justify-center cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-serif text-2xl sm:text-[28px] font-semibold text-[#0A261C] leading-tight truncate">
                  {sectionHeaderMeta[activeSection].title}
                </h1>
                <p className="text-xs sm:text-[13px] text-[#5B635F] mt-0.5 truncate">
                  {sectionHeaderMeta[activeSection].subtitle}
                </p>
              </div>
            </div>

            {/* Right Controls: Date Range, Search, Notifications, Super Admin */}
            <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
              {/* Date Range Selector */}
              <div className="relative flex items-center bg-[#FBF9F4] border border-[#DDD4C4] rounded-lg px-3 py-2 text-xs text-[#22342C]">
                <Calendar className="w-3.5 h-3.5 text-[#5D6A64] mr-2 shrink-0" />
                <select
                  aria-label="Select date range"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
                  className="bg-transparent pr-4 font-medium focus:outline-none cursor-pointer appearance-none"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#5D6A64] pointer-events-none -ml-3" />
              </div>

              {/* Search Bar */}
              <div className="relative hidden sm:block">
                <Search className="w-4 h-4 text-[#7F847E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search orders, products..."
                  className="w-[210px] xl:w-[250px] pl-9 pr-3 py-2 rounded-full bg-[#FBF9F4] border border-[#DDD4C4] text-xs text-[#152820] placeholder:text-[#8E918B] focus:outline-none focus:border-[#0A3A2B]"
                />
              </div>

              {/* Divider */}
              <div className="hidden md:block h-7 w-px bg-[#DFD6C7]" />

              {/* Bell Icon */}
              <button
                type="button"
                onClick={() => setActiveSection('notifications')}
                aria-label="Notifications"
                className="relative w-9 h-9 rounded-lg hover:bg-[#EAE2D3] flex items-center justify-center text-[#1B332A] transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C63B2F] text-white text-[10px] font-mono font-semibold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* Super Admin Profile Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((p) => !p)}
                  className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-[#EAE2D3] transition-colors cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-[#06291E] border-2 border-[#D4B46A] text-[#E6C87E] flex items-center justify-center font-serif font-semibold text-sm shrink-0">
                    SA
                  </div>
                  <div className="hidden md:block text-left leading-tight">
                    <div className="text-xs font-semibold text-[#0D281E]">Super Admin</div>
                    <div className="text-[11px] text-[#6B716D]">Administrator</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#5F6662] hidden md:block" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-[#FBF9F4] border border-[#DDD3C1] rounded-xl shadow-xl py-1.5 z-40">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setActiveSection('settings');
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-[#1B2F27] hover:bg-[#EFE8DA] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#6E6758]" />
                      Admin Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onExitToStorefront();
                      }}
                      className="w-full px-4 py-2 text-left text-xs text-[#1B2F27] hover:bg-[#EFE8DA] flex items-center gap-2.5 cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#6E6758]" />
                      View Storefront
                    </button>
                    <div className="my-1 border-t border-[#E6DDD0]" />
                    <button
                      type="button"
                      onClick={handleSignOutAdmin}
                      className="w-full px-4 py-2 text-left text-xs text-[#A32E24] hover:bg-[#FBEAE8] flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-[1440px] mx-auto space-y-5">
            {/* =============================================================== */}
            {/* SECTION 1: DASHBOARD OVERVIEW (Matches Screenshot 2 layout)     */}
            {/* =============================================================== */}
            {activeSection === 'dashboard' && (
              <>
                {/* ROW 1: 4 KPI STAT CARDS */}
                <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {/* Card 1: Total Orders */}
                  <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl px-5 py-4 relative overflow-hidden shadow-[0_2px_8px_rgba(6,41,30,0.035)] flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#06291E] ring-[5px] ring-[#EFE8D9] text-[#E6C87E] flex items-center justify-center shrink-0">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 relative z-10">
                      <div className="text-[12.5px] font-medium text-[#3A443F]">Total Orders</div>
                      <div className="font-serif text-[26px] font-bold text-[#08241B] tabular-nums leading-tight mt-0.5">
                        {kpiMetrics.totalOrders.toLocaleString('en-IN')}
                      </div>
                      <div className="flex items-center gap-1 text-[11.5px] mt-1">
                        <span className="inline-flex items-center font-semibold text-[#137A48]">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          12.5%
                        </span>
                        <span className="text-[#6F7470]">{currentRangeMeta.compareText}</span>
                      </div>
                    </div>
                    <ShoppingBag
                      aria-hidden="true"
                      className="w-16 h-16 text-[#EAE2D2] absolute -right-2 -bottom-2 pointer-events-none"
                    />
                  </div>

                  {/* Card 2: Total Revenue */}
                  <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl px-5 py-4 relative overflow-hidden shadow-[0_2px_8px_rgba(6,41,30,0.035)] flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#06291E] ring-[5px] ring-[#EFE8D9] text-[#E6C87E] flex items-center justify-center shrink-0">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 relative z-10">
                      <div className="text-[12.5px] font-medium text-[#3A443F]">Total Revenue</div>
                      <div className="font-serif text-[24px] xl:text-[25px] font-bold text-[#08241B] tabular-nums leading-tight mt-0.5 truncate">
                        {formatInr(kpiMetrics.totalRevenue)}
                      </div>
                      <div className="flex items-center gap-1 text-[11.5px] mt-1">
                        <span className="inline-flex items-center font-semibold text-[#137A48]">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          18.3%
                        </span>
                        <span className="text-[#6F7470]">{currentRangeMeta.compareText}</span>
                      </div>
                    </div>
                    <BarChart3
                      aria-hidden="true"
                      className="w-16 h-16 text-[#EAE2D2] absolute -right-2 -bottom-2 pointer-events-none"
                    />
                  </div>

                  {/* Card 3: Pending Orders */}
                  <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl px-5 py-4 relative overflow-hidden shadow-[0_2px_8px_rgba(6,41,30,0.035)] flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#06291E] ring-[5px] ring-[#EFE8D9] text-[#E6C87E] flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 relative z-10">
                      <div className="text-[12.5px] font-medium text-[#3A443F]">Pending Orders</div>
                      <div className="font-serif text-[26px] font-bold text-[#08241B] tabular-nums leading-tight mt-0.5">
                        {kpiMetrics.pendingOrders}
                      </div>
                      <div className="flex items-center gap-1 text-[11.5px] mt-1">
                        <span className="inline-flex items-center font-semibold text-[#C85A26]">
                          <ArrowDownRight className="w-3.5 h-3.5" />
                          8.5%
                        </span>
                        <span className="text-[#6F7470]">{currentRangeMeta.compareText}</span>
                      </div>
                    </div>
                    <Clock
                      aria-hidden="true"
                      className="w-16 h-16 text-[#EAE2D2] absolute -right-2 -bottom-2 pointer-events-none"
                    />
                  </div>

                  {/* Card 4: Payments Received */}
                  <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl px-5 py-4 relative overflow-hidden shadow-[0_2px_8px_rgba(6,41,30,0.035)] flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#06291E] ring-[5px] ring-[#EFE8D9] text-[#E6C87E] flex items-center justify-center shrink-0">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 relative z-10">
                      <div className="text-[12.5px] font-medium text-[#3A443F]">Payments Received</div>
                      <div className="font-serif text-[24px] xl:text-[25px] font-bold text-[#08241B] tabular-nums leading-tight mt-0.5 truncate">
                        {formatInr(kpiMetrics.paymentsReceived)}
                      </div>
                      <div className="flex items-center gap-1 text-[11.5px] mt-1">
                        <span className="inline-flex items-center font-semibold text-[#137A48]">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          20.1%
                        </span>
                        <span className="text-[#6F7470]">{currentRangeMeta.compareText}</span>
                      </div>
                    </div>
                    <CreditCard
                      aria-hidden="true"
                      className="w-16 h-16 text-[#EAE2D2] absolute -right-2 -bottom-2 pointer-events-none"
                    />
                  </div>
                </section>

                {/* ROW 2: 3-PANEL ANALYTICS GRID */}
                <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                  {/* Panel 1: Sales & Revenue Overview (6 cols) */}
                  <div className="xl:col-span-6 bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden shadow-[0_2px_10px_rgba(6,41,30,0.04)] flex flex-col">
                    <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <BarChart3 className="w-4 h-4 text-[#DFBE72]" />
                        <h2 className="font-serif text-[16px] font-medium tracking-[0.01em]">
                          Sales &amp; Revenue Overview
                        </h2>
                      </div>
                      <select
                        aria-label="Chart period"
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
                        className="bg-transparent text-xs text-[#E4D9C1] font-medium focus:outline-none cursor-pointer"
                      >
                        <option value="7d" className="text-[#06291E]">
                          Last 7 Days
                        </option>
                        <option value="30d" className="text-[#06291E]">
                          Last 30 Days
                        </option>
                        <option value="90d" className="text-[#06291E]">
                          Last 90 Days
                        </option>
                      </select>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      {/* Legend */}
                      <div className="flex items-center justify-center gap-6 text-xs text-[#3C4641] mb-2">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#0F7346]" />
                          Revenue
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#E0A12E]" />
                          Orders
                        </span>
                      </div>

                      {/* Responsive SVG Area/Line Chart */}
                      <div className="relative w-full">
                        <svg
                          viewBox={`0 0 ${chartW} ${chartH}`}
                          className="w-full h-[230px] overflow-visible"
                          role="img"
                          aria-label="Sales and Revenue trend chart"
                        >
                          <defs>
                            <linearGradient id="emeraldAreaFill" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#148050" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="#148050" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>

                          {/* Horizontal Gridlines & Y labels */}
                          {[0, 1, 2, 3, 4, 5].map((tick) => {
                            const y = padT + innerH - (tick / maxValLakhs) * innerH;
                            return (
                              <g key={tick}>
                                <line
                                  x1={padL}
                                  y1={y}
                                  x2={chartW - padR}
                                  y2={y}
                                  stroke="#E8E1D3"
                                  strokeWidth="1"
                                />
                                <text
                                  x={padL - 10}
                                  y={y + 4}
                                  textAnchor="end"
                                  fill="#666E6A"
                                  fontSize="11"
                                >
                                  {tick === 0 ? '₹0' : `₹${tick}L`}
                                </text>
                              </g>
                            );
                          })}

                          {/* Vertical Subtle Gridlines */}
                          {chartPoints.map((pt) => (
                            <line
                              key={`vg-${pt.date}`}
                              x1={pt.x}
                              y1={padT}
                              x2={pt.x}
                              y2={padT + innerH}
                              stroke="#EFEAE0"
                              strokeWidth="1"
                            />
                          ))}

                          {/* Revenue Gradient Area */}
                          <path d={revenueAreaPath} fill="url(#emeraldAreaFill)" />

                          {/* Revenue Line (Emerald) */}
                          <path
                            d={revenueLinePath}
                            fill="none"
                            stroke="#0F7346"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />

                          {/* Orders Line (Warm Gold) */}
                          <path
                            d={ordersLinePath}
                            fill="none"
                            stroke="#E0A12E"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />

                          {/* Interactive Points & X Labels */}
                          {chartPoints.map((pt, idx) => {
                            const isHovered = hoveredChartIdx === idx;
                            return (
                              <g
                                key={pt.date}
                                onMouseEnter={() => setHoveredChartIdx(idx)}
                                onMouseLeave={() => setHoveredChartIdx(null)}
                                className="cursor-pointer"
                              >
                                {isHovered && (
                                  <line
                                    x1={pt.x}
                                    y1={padT}
                                    x2={pt.x}
                                    y2={padT + innerH}
                                    stroke="#06291E"
                                    strokeDasharray="3 3"
                                    strokeOpacity="0.35"
                                  />
                                )}
                                <circle
                                  cx={pt.x}
                                  cy={pt.revY}
                                  r={isHovered ? 5.5 : 4}
                                  fill="#0F7346"
                                  stroke="#FBF9F4"
                                  strokeWidth="1.8"
                                />
                                <circle
                                  cx={pt.x}
                                  cy={pt.ordY}
                                  r={isHovered ? 5.5 : 4}
                                  fill="#E0A12E"
                                  stroke="#FBF9F4"
                                  strokeWidth="1.8"
                                />
                                {/* Transparent hover target */}
                                <rect
                                  x={pt.x - 22}
                                  y={padT}
                                  width={44}
                                  height={innerH}
                                  fill="transparent"
                                />
                                <text
                                  x={pt.x}
                                  y={chartH - 10}
                                  textAnchor="middle"
                                  fill={isHovered ? '#06291E' : '#5F6863'}
                                  fontWeight={isHovered ? '600' : '400'}
                                  fontSize="11"
                                >
                                  {pt.date}
                                </text>
                              </g>
                            );
                          })}
                        </svg>

                        {/* Hover Readout Bar */}
                        {hoveredChartIdx !== null && chartPoints[hoveredChartIdx] && (
                          <div className="mt-1 px-3 py-1.5 rounded-lg bg-[#06291E] text-[#FBF9F4] text-[11.5px] flex items-center justify-between">
                            <span className="font-medium text-[#E6C87E]">
                              {chartPoints[hoveredChartIdx].date}, 2026
                            </span>
                            <span className="font-mono tabular-nums">
                              Revenue: ₹{chartPoints[hoveredChartIdx].revenueLakhs.toFixed(2)}L ·{' '}
                              {chartPoints[hoveredChartIdx].ordersCount} Orders
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Panel 2: Order Status Donut (3 cols) */}
                  <div className="xl:col-span-3 bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden shadow-[0_2px_10px_rgba(6,41,30,0.04)] flex flex-col">
                    <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#DFBE72]" />
                      <h2 className="font-serif text-[16px] font-medium">Order Status</h2>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-center gap-4">
                      <div className="flex items-center justify-between gap-3">
                        {/* SVG Donut Chart */}
                        <div className="relative w-[136px] h-[136px] shrink-0 mx-auto sm:mx-0">
                          <svg viewBox="0 0 148 148" className="w-full h-full -rotate-90">
                            {donutStats.segments.map((seg) => {
                              const segLength = (seg.pct / 100) * donutCirc;
                              const dashArray = `${segLength} ${donutCirc - segLength}`;
                              const dashOffset = -(cumulativePct / 100) * donutCirc;
                              cumulativePct += seg.pct;
                              return (
                                <circle
                                  key={seg.label}
                                  cx="74"
                                  cy="74"
                                  r={donutRadius}
                                  fill="transparent"
                                  stroke={seg.color}
                                  strokeWidth="22"
                                  strokeDasharray={dashArray}
                                  strokeDashoffset={dashOffset}
                                />
                              );
                            })}
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                            <span className="font-serif text-[20px] font-bold text-[#08241B] tabular-nums leading-none">
                              {donutStats.total.toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10.5px] text-[#666E6A] mt-1">Total Orders</span>
                          </div>
                        </div>

                        {/* Breakdown Legend */}
                        <div className="flex-1 min-w-0 space-y-2.5">
                          {donutStats.segments.map((seg) => (
                            <button
                              key={seg.label}
                              type="button"
                              onClick={() => {
                                setOrderStatusFilter(seg.label);
                                setActiveSection('orders');
                              }}
                              className="w-full text-left flex items-start gap-2 group cursor-pointer"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                                style={{ backgroundColor: seg.color }}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="text-[12px] font-medium text-[#182B23] group-hover:text-[#0F7346] leading-tight">
                                  {seg.label}
                                </div>
                                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mt-0.5">
                                  <span className="text-[#69716D]">{seg.pct}%</span>
                                  <span className="font-semibold text-[#152820]">{seg.count}</span>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Panel 3: Top Products (3 cols) */}
                  <div className="xl:col-span-3 bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden shadow-[0_2px_10px_rgba(6,41,30,0.04)] flex flex-col">
                    <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center gap-2.5">
                      <ShoppingCart className="w-4 h-4 text-[#DFBE72]" />
                      <h2 className="font-serif text-[16px] font-medium">Top Products</h2>
                    </div>

                    <div className="divide-y divide-[#EBE3D5] px-4 py-2 flex-1 flex flex-col justify-between">
                      {inventory.slice(0, 3).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveSection('inventory')}
                          className="py-3 flex items-center gap-3.5 text-left hover:bg-[#F3EDE0]/60 rounded-lg px-2 transition-colors cursor-pointer"
                        >
                          <div className="w-12 h-12 rounded-lg bg-[#F5F1E7] border border-[#E6DDD0] flex items-center justify-center shrink-0 p-1.5">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-serif text-[14px] font-semibold text-[#0E281F] leading-snug">
                              {item.name}
                            </div>
                            <div className="text-xs text-[#646B67] mt-1 font-mono tabular-nums">
                              Stock: <strong className="text-[#0D281E]">{item.stock}</strong>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

                {/* ROW 3: RECENT ORDERS + RECENT NOTIFICATIONS */}
                <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                  {/* Panel 4: Recent Orders Table (8 cols) */}
                  <div className="xl:col-span-8 bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden shadow-[0_2px_10px_rgba(6,41,30,0.04)]">
                    <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <LayoutList className="w-4 h-4 text-[#DFBE72]" />
                        <h2 className="font-serif text-[16px] font-medium">Recent Orders</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setOrderStatusFilter('All');
                          setActiveSection('orders');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#DFBE72]/50 text-[#E6C87E] hover:bg-[#12533D] text-xs font-medium transition-colors cursor-pointer"
                      >
                        View All
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E5DDD0] bg-[#F5F0E5] text-[12px] font-semibold text-[#3C4641]">
                            <th className="py-3 px-4">Order ID</th>
                            <th className="py-3 px-4">Product</th>
                            <th className="py-3 px-4">Date</th>
                            <th className="py-3 px-4">Amount</th>
                            <th className="py-3 px-4">Payment</th>
                            <th className="py-3 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECE5D8] text-[13px]">
                          {filteredOrders.slice(0, 6).map((ord) => {
                            const stStyle = STATUS_STYLE_MAP[ord.status];
                            return (
                              <tr
                                key={ord.id}
                                onClick={() => setSelectedOrderDetail(ord)}
                                className="hover:bg-[#F3EDE0]/70 transition-colors cursor-pointer"
                              >
                                <td className="py-3 px-4 font-mono font-semibold text-[#0E281F] whitespace-nowrap">
                                  {ord.id}
                                </td>
                                <td className="py-3 px-4">
                                  <div className="flex items-center gap-2.5 min-w-[180px]">
                                    <img
                                      src={ord.thumbnail}
                                      alt={ord.productName}
                                      className="w-8 h-8 rounded-md object-cover border border-[#E5DDD0] shrink-0"
                                    />
                                    <span className="font-medium text-[#152820] truncate max-w-[200px]">
                                      {ord.productName}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-[#5A635F] whitespace-nowrap text-xs">
                                  {ord.dateLabel}
                                </td>
                                <td className="py-3 px-4 font-mono font-semibold text-[#0E281F] tabular-nums whitespace-nowrap">
                                  {formatInr(ord.amountInr)}
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  {ord.payment === 'Paid' ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-[#E4F4E9] text-[#146C3E] border border-[#C1E6CD]">
                                      <CheckCircle2 className="w-3 h-3" />
                                      Paid
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-[#FDF1E0] text-[#B86314] border border-[#F3D5AE]">
                                      <Clock className="w-3 h-3" />
                                      Pending
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium ${stStyle.badge}`}
                                  >
                                    <span className={`w-1.5 h-1.5 rounded-full ${stStyle.dot}`} />
                                    {ord.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredOrders.length === 0 && (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-xs text-[#6B716D]">
                                No orders match &ldquo;{searchQuery}&rdquo;.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Panel 5: Recent Notifications (4 cols) */}
                  <div className="xl:col-span-4 bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden shadow-[0_2px_10px_rgba(6,41,30,0.04)] flex flex-col">
                    <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Bell className="w-4 h-4 text-[#DFBE72]" />
                        <h2 className="font-serif text-[16px] font-medium">Recent Notifications</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('notifications')}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#DFBE72]/50 text-[#E6C87E] hover:bg-[#12533D] text-xs font-medium transition-colors cursor-pointer"
                      >
                        View All
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="divide-y divide-[#ECE5D8] px-4 py-1.5 flex-1">
                      {mergedNotifications.slice(0, 4).map((notif) => {
                        const iconMeta =
                          notif.kind === 'order'
                            ? { bg: 'bg-[#178349]', Icon: ShoppingCart }
                            : notif.kind === 'payment'
                              ? { bg: 'bg-[#147448]', Icon: CreditCard }
                              : notif.kind === 'return'
                                ? { bg: 'bg-[#DF7722]', Icon: RefreshCw }
                                : { bg: 'bg-[#E5AD22]', Icon: AlertTriangle };
                        const IconComp = iconMeta.Icon;

                        return (
                          <div
                            key={notif.id}
                            className="py-3.5 flex items-start gap-3"
                          >
                            <div
                              className={`w-9 h-9 rounded-full ${iconMeta.bg} text-white flex items-center justify-center shrink-0 shadow-sm`}
                            >
                              <IconComp className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[13px] font-semibold text-[#0E281F] truncate">
                                  {notif.title}
                                </span>
                                <span className="text-[11px] text-[#7A807C] whitespace-nowrap">
                                  {notif.timeLabel}
                                </span>
                              </div>
                              <p className="text-xs text-[#5E6662] mt-0.5 leading-snug">
                                {notif.detail}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* =============================================================== */}
            {/* SECTION 2: ORDERS MANAGEMENT                                    */}
            {/* =============================================================== */}
            {activeSection === 'orders' && (
              <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden shadow-sm">
                <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {(['All', 'Delivered', 'Shipped', 'Processing', 'Pending', 'Accepted'] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setOrderStatusFilter(st)}
                          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                            orderStatusFilter === st
                              ? 'bg-[#E6C87E] text-[#06291E]'
                              : 'bg-white/10 text-[#E5E0D5] hover:bg-white/20'
                          }`}
                        >
                          {st}
                        </button>
                      ),
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsvReport}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#12533D] text-white text-xs hover:bg-[#196B4F] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5DDD0] bg-[#F5F0E5] text-xs font-semibold text-[#3C4641]">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Client</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4">Update Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE5D8] text-[13px]">
                      {filteredOrders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#F3EDE0]/60">
                          <td className="py-3 px-4 font-mono font-semibold text-[#0E281F]">
                            {ord.id}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={ord.thumbnail}
                                alt={ord.productName}
                                className="w-8 h-8 rounded object-cover border border-[#E5DDD0]"
                              />
                              <span className="font-medium text-[#152820]">{ord.productName}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#4C5550]">
                            <div className="font-medium text-[#152820]">{ord.customerName}</div>
                            <div>{ord.city}</div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#5F6662] whitespace-nowrap">
                            {ord.dateLabel}
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold tabular-nums">
                            {formatInr(ord.amountInr)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                                ord.payment === 'Paid'
                                  ? 'bg-[#E4F4E9] text-[#146C3E]'
                                  : 'bg-[#FDF1E0] text-[#B86314]'
                              }`}
                            >
                              {ord.payment}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <select
                              aria-label={`Change status for ${ord.id}`}
                              value={ord.status}
                              onChange={(e) =>
                                handleUpdateOrderStatus(ord.id, e.target.value as AdminOrderStatus)
                              }
                              className="px-2.5 py-1 rounded-lg border border-[#D8CFC0] bg-white text-xs font-medium text-[#0E281F] cursor-pointer"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Accepted">Accepted</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 3: PAYMENTS                                             */}
            {/* =============================================================== */}
            {activeSection === 'payments' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-5">
                    <div className="text-xs text-[#646B67]">Settled Payments</div>
                    <div className="font-serif text-2xl font-bold text-[#0D281E] mt-1 tabular-nums">
                      {formatInr(kpiMetrics.paymentsReceived)}
                    </div>
                  </div>
                  <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-5">
                    <div className="text-xs text-[#646B67]">Pending Wire Settlements</div>
                    <div className="font-serif text-2xl font-bold text-[#B86314] mt-1 tabular-nums">
                      {formatInr(75000)}
                    </div>
                  </div>
                  <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-5">
                    <div className="text-xs text-[#646B67]">Success Rate</div>
                    <div className="font-serif text-2xl font-bold text-[#146C3E] mt-1 tabular-nums">
                      98.4%
                    </div>
                  </div>
                </div>

                <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                  <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 font-serif text-[16px]">
                    Recent Payment Transactions
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="bg-[#F5F0E5] border-b border-[#E5DDD0] text-xs font-semibold text-[#3C4641]">
                          <th className="py-3 px-4">Order Ref</th>
                          <th className="py-3 px-4">Client</th>
                          <th className="py-3 px-4">Method</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECE5D8]">
                        {mergedOrders.map((ord) => (
                          <tr key={`pay-${ord.id}`}>
                            <td className="py-3 px-4 font-mono font-semibold">{ord.id}</td>
                            <td className="py-3 px-4">{ord.customerName}</td>
                            <td className="py-3 px-4 text-xs text-[#555E5A]">{ord.paymentMethod}</td>
                            <td className="py-3 px-4 text-xs text-[#5F6662]">{ord.dateLabel}</td>
                            <td className="py-3 px-4 font-mono font-semibold tabular-nums">
                              {formatInr(ord.amountInr)}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  ord.payment === 'Paid'
                                    ? 'bg-[#E4F4E9] text-[#146C3E]'
                                    : 'bg-[#FDF1E0] text-[#B86314]'
                                }`}
                              >
                                {ord.payment}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 4: PRODUCTS CATALOG (Live synced with StoreContext)     */}
            {/* =============================================================== */}
            {activeSection === 'products' && (
              <div className="space-y-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newProdTitle.trim()) return;
                    const priceNum = Number(newProdPrice) || 4500;
                    const sku = `GEM-${Math.floor(10000 + Math.random() * 89999)}`;
                    setCustomAddedProducts((prev) => [
                      {
                        id: `custom-p-${Date.now()}`,
                        sku,
                        title: newProdTitle.trim(),
                        category: newProdCategory,
                        priceUsd: priceNum,
                        cert: 'GIA Certified',
                        image: '/assets/gems/gem-emerald.png',
                      },
                      ...prev,
                    ]);
                    appendLog('Added catalog product', `${newProdTitle.trim()} (${sku})`);
                    showToast(`Added "${newProdTitle.trim()}" to admin catalog.`);
                    setNewProdTitle('');
                  }}
                  className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-5 flex flex-wrap items-end gap-3"
                >
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4C5550] mb-1">
                      Quick Add Vault Product
                    </label>
                    <input
                      type="text"
                      value={newProdTitle}
                      onChange={(e) => setNewProdTitle(e.target.value)}
                      placeholder="e.g. 2.45 ct Muzo Emerald Cushion"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#D8CFC0] bg-white text-xs focus:outline-none focus:border-[#06291E]"
                    />
                  </div>
                  <div className="w-40">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4C5550] mb-1">
                      Category
                    </label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#D8CFC0] bg-white text-xs"
                    >
                      <option>Emerald</option>
                      <option>Diamond</option>
                      <option>Blue Sapphire</option>
                      <option>Ruby</option>
                      <option>High Jewelry</option>
                    </select>
                  </div>
                  <div className="w-32">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4C5550] mb-1">
                      Price (USD)
                    </label>
                    <input
                      type="number"
                      min={100}
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#D8CFC0] bg-white text-xs font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#06291E] text-[#FBF9F4] text-xs font-medium hover:bg-[#0D4331] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#DFBE72]" />
                    Add Product
                  </button>
                </form>

                <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                  <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center justify-between">
                    <span className="font-serif text-[16px]">
                      Live Vault Catalog ({gemstones.length + jewelryCollections.length + customAddedProducts.length} items)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-5">
                    {customAddedProducts.map((cp) => (
                      <div
                        key={cp.id}
                        className="border border-[#DFD2B8] bg-[#F7F2E6] rounded-xl p-4 flex items-center gap-3.5"
                      >
                        <img
                          src={cp.image}
                          alt={cp.title}
                          className="w-14 h-14 object-contain rounded-lg bg-white p-1.5 border border-[#E5DDD0]"
                        />
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono uppercase text-[#146C3E] font-semibold">
                            NEW · {cp.sku}
                          </span>
                          <div className="font-serif font-semibold text-sm text-[#0D281E] truncate">
                            {cp.title}
                          </div>
                          <div className="text-xs text-[#646B67] font-mono">
                            ${cp.priceUsd.toLocaleString()} · {cp.cert}
                          </div>
                        </div>
                      </div>
                    ))}
                    {gemstones.slice(0, 12).map((gem) => (
                      <div
                        key={gem.id}
                        className="border border-[#E5DDD0] bg-white rounded-xl p-4 flex items-center gap-3.5"
                      >
                        <img
                          src={gem.imageUrl}
                          alt={gem.title}
                          className="w-14 h-14 object-cover rounded-lg border border-[#E5DDD0]"
                        />
                        <div className="min-w-0">
                          <span className="text-[10px] font-mono uppercase text-[#6D7470]">
                            {gem.sku} · {gem.certification}
                          </span>
                          <div className="font-serif font-semibold text-sm text-[#0D281E] truncate">
                            {gem.title}
                          </div>
                          <div className="text-xs text-[#525B56] font-mono">
                            ${gem.price.toLocaleString()} · {gem.carat.toFixed(2)} ct {gem.shape}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 5: CATEGORIES                                           */}
            {/* =============================================================== */}
            {activeSection === 'categories' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { name: 'Emeralds', count: gemstones.filter((g) => g.type === 'Emerald').length, img: '/assets/gems/gem-emerald.png' },
                  { name: 'Diamonds', count: gemstones.filter((g) => g.type === 'Diamond').length, img: '/assets/gems/shape-round.png' },
                  { name: 'Blue Sapphires', count: gemstones.filter((g) => g.type === 'Blue Sapphire').length, img: '/assets/gems/gem-sapphire.png' },
                  { name: 'Natural Rubies', count: gemstones.filter((g) => g.type === 'Ruby').length, img: '/assets/gems/gem-ruby.png' },
                  { name: 'Engagement Rings', count: jewelryCollections.filter((j) => j.category === 'Engagement Rings').length, img: thumbEmeraldRing },
                  { name: 'Pendants & Necklaces', count: jewelryCollections.filter((j) => j.category === 'Necklaces').length, img: thumbEmeraldNecklace },
                  { name: 'Fine Earrings', count: jewelryCollections.filter((j) => j.category === 'Earrings').length, img: thumbRubyEarrings },
                  { name: 'Diamond Bracelets', count: jewelryCollections.filter((j) => j.category === 'Bracelets').length, img: thumbDiamondBracelet },
                ].map((cat) => (
                  <div
                    key={cat.name}
                    className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-serif text-base font-semibold text-[#0E281F]">{cat.name}</div>
                      <div className="text-xs text-[#646B67] mt-1 font-mono">{cat.count} live items</div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('products')}
                        className="mt-3 text-[11px] font-semibold text-[#12533D] hover:underline cursor-pointer"
                      >
                        Manage Items →
                      </button>
                    </div>
                    <img
                      src={typeof cat.img === 'string' ? cat.img : cat.img.src}
                      alt={cat.name}
                      className="w-14 h-14 rounded-lg object-contain bg-[#F4EFE4] p-1.5 border border-[#E5DDD0]"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 6: INVENTORY                                            */}
            {/* =============================================================== */}
            {activeSection === 'inventory' && (
              <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center justify-between">
                  <span className="font-serif text-[16px]">Vault Stock Monitor</span>
                  <span className="text-xs text-[#E6C87E]">
                    {inventory.filter((i) => i.stock <= i.reorderLevel).length} Low Stock Alerts
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[13px]">
                    <thead>
                      <tr className="bg-[#F5F0E5] border-b border-[#E5DDD0] text-xs font-semibold text-[#3C4641]">
                        <th className="py-3 px-4">Item</th>
                        <th className="py-3 px-4">SKU</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Unit Value</th>
                        <th className="py-3 px-4">In Stock</th>
                        <th className="py-3 px-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE5D8]">
                      {inventory.map((inv) => {
                        const isLow = inv.stock <= inv.reorderLevel;
                        return (
                          <tr key={inv.id}>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={inv.image}
                                  alt={inv.name}
                                  className="w-9 h-9 object-contain rounded bg-[#F5F0E5] p-1 border border-[#E5DDD0]"
                                />
                                <span className="font-medium text-[#0E281F]">{inv.name}</span>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-xs text-[#5E6662]">{inv.sku}</td>
                            <td className="py-3 px-4 text-xs">{inv.category}</td>
                            <td className="py-3 px-4 font-mono font-semibold tabular-nums">
                              {formatInr(inv.priceInr)}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold ${
                                  isLow
                                    ? 'bg-[#FDF1E0] text-[#B86314] border border-[#F3D5AE]'
                                    : 'bg-[#E4F4E9] text-[#146C3E]'
                                }`}
                              >
                                {inv.stock} units {isLow && '· Low'}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <button
                                type="button"
                                onClick={() => handleRestockItem(inv.id)}
                                className="px-3 py-1 rounded-lg bg-[#06291E] text-[#FBF9F4] text-xs font-medium hover:bg-[#12533D] cursor-pointer"
                              >
                                +5 Restock
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 7: SHIPPING & DELIVERY                                  */}
            {/* =============================================================== */}
            {activeSection === 'shipping' && (
              <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 font-serif text-[16px]">
                  Insured Armored Couriers &amp; Dispatches
                </div>
                <div className="divide-y divide-[#ECE5D8]">
                  {mergedOrders.map((ord) => (
                    <div
                      key={`ship-${ord.id}`}
                      className="p-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-full bg-[#06291E] text-[#DFBE72] flex items-center justify-center shrink-0">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-mono text-xs font-semibold text-[#0E281F]">
                            {ord.id} · {ord.trackingCode}
                          </div>
                          <div className="text-sm font-medium text-[#152820]">
                            {ord.productName} → {ord.customerName} ({ord.city})
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLE_MAP[ord.status].badge}`}
                        >
                          {ord.status}
                        </span>
                        {ord.status !== 'Delivered' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateOrderStatus(
                                ord.id,
                                ord.status === 'Shipped' ? 'Delivered' : 'Shipped',
                              )
                            }
                            className="px-3 py-1 rounded-lg border border-[#06291E] text-[#06291E] hover:bg-[#06291E] hover:text-white text-xs font-medium transition-colors cursor-pointer"
                          >
                            {ord.status === 'Shipped' ? 'Mark Delivered' : 'Dispatch Now'}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 8: RETURNS & REFUNDS                                    */}
            {/* =============================================================== */}
            {activeSection === 'returns' && (
              <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 font-serif text-[16px]">
                  Return &amp; Resize Requests
                </div>
                <div className="divide-y divide-[#ECE5D8]">
                  {returnsList.map((ret) => (
                    <div
                      key={ret.id}
                      className="p-5 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-[#5D6661]">
                          <strong className="text-[#0E281F]">{ret.id}</strong>
                          <span>· Order #{ret.orderId}</span>
                          <span>· {ret.date}</span>
                        </div>
                        <div className="font-serif text-base font-semibold text-[#0E281F] mt-0.5">
                          {ret.product} — {ret.customer}
                        </div>
                        <p className="text-xs text-[#646B67] mt-0.5">{ret.reason}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-sm tabular-nums">
                          {formatInr(ret.amountInr)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFE8D9] text-[#0E281F]">
                          {ret.status}
                        </span>
                        {ret.status === 'Requested' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleUpdateReturnStatus(ret.id, 'Approved')}
                              className="px-3 py-1 rounded-lg bg-[#0F7346] text-white text-xs font-medium hover:bg-[#0B5A36] cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateReturnStatus(ret.id, 'Declined')}
                              className="px-3 py-1 rounded-lg border border-[#C63B2F] text-[#C63B2F] text-xs font-medium hover:bg-[#FBEAE8] cursor-pointer"
                            >
                              Decline
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 9: STAFF                                                */}
            {/* =============================================================== */}
            {activeSection === 'staff' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {STAFF_MEMBERS.map((st) => (
                  <div
                    key={st.id}
                    className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-full bg-[#06291E] text-[#E6C87E] flex items-center justify-center font-serif font-semibold">
                        {st.name
                          .split(' ')
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')}
                      </div>
                      <div>
                        <div className="font-serif text-base font-semibold text-[#0E281F]">
                          {st.name}
                        </div>
                        <div className="text-xs text-[#5D6661]">
                          {st.role} · {st.department}
                        </div>
                        <div className="text-[11px] font-mono text-[#7C827E] mt-0.5">{st.email}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#E4F4E9] text-[#146C3E]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#146C3E]" />
                        {st.status}
                      </span>
                      <div className="text-[11px] text-[#646B67] mt-1">{st.access}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 10: REPORTS & ANALYTICS                                 */}
            {/* =============================================================== */}
            {activeSection === 'reports' && (
              <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3.5 flex items-center justify-between">
                  <span className="font-serif text-[16px]">Origin &amp; Category Revenue Share</span>
                  <button
                    type="button"
                    onClick={handleExportCsvReport}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6C87E] text-[#06291E] text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download CSV Report
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  {[
                    { label: 'Zambian & Colombian Emeralds', pct: 44, amount: '₹10,93,664' },
                    { label: 'Certified Natural Diamonds', pct: 28, amount: '₹6,95,968' },
                    { label: 'Ceylon & Kashmir Blue Sapphires', pct: 17, amount: '₹4,22,552' },
                    { label: 'Burmese Pigeon Blood Rubies', pct: 11, amount: '₹2,73,416' },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-medium text-[#152820]">
                        <span>{row.label}</span>
                        <span className="font-mono tabular-nums">
                          {row.amount} ({row.pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#EBE4D6] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F7346]"
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 11: NOTIFICATIONS & LIVE APPOINTMENTS                   */}
            {/* =============================================================== */}
            {activeSection === 'notifications' && (
              <div className="space-y-5">
                <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                  <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 flex items-center justify-between">
                    <span className="font-serif text-[16px]">All Notifications</span>
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      className="text-xs text-[#E6C87E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Mark all as read
                    </button>
                  </div>
                  <div className="divide-y divide-[#ECE5D8]">
                    {mergedNotifications.map((n) => (
                      <div key={n.id} className="p-4 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-semibold text-[#0E281F]">{n.title}</div>
                          <div className="text-xs text-[#5E6662] mt-0.5">{n.detail}</div>
                        </div>
                        <span className="text-xs text-[#7C827E] whitespace-nowrap">{n.timeLabel}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {liveConsultations.length > 0 && (
                  <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                    <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 font-serif text-[16px]">
                      Booked Virtual Appointments ({liveConsultations.length})
                    </div>
                    <div className="divide-y divide-[#ECE5D8]">
                      {liveConsultations.map((c) => (
                        <div key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold text-sm text-[#0E281F]">
                              {c.clientName} · {c.jewelryType}
                            </div>
                            <div className="text-xs text-[#5E6662]">
                              {c.clientEmail} · {c.clientPhone} · Preferred: {c.preferredDate}
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-xs bg-[#E4F4E9] text-[#146C3E] capitalize">
                            {c.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 12: WEBSITE CMS                                         */}
            {/* =============================================================== */}
            {activeSection === 'cms' && (
              <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-6 max-w-2xl space-y-4">
                <h2 className="font-serif text-lg font-semibold text-[#0E281F]">
                  Storefront Editorial Content
                </h2>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#47504B]">
                    Top Utility Announcement Bar
                  </label>
                  <input
                    type="text"
                    value={cmsAnnouncement}
                    onChange={(e) => setCmsAnnouncement(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#47504B]">
                    Homepage Hero Headline
                  </label>
                  <input
                    type="text"
                    value={cmsHeroHeadline}
                    onChange={(e) => setCmsHeroHeadline(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CFC0] bg-white text-sm"
                  />
                </div>
                <label className="flex items-center gap-2.5 text-sm text-[#172821] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cmsPrivateViewingOpen}
                    onChange={(e) => setCmsPrivateViewingOpen(e.target.checked)}
                    className="accent-[#06291E] w-4 h-4"
                  />
                  Accept new Virtual Consultation &amp; Bespoke appointments
                </label>
                <button
                  type="button"
                  onClick={() => {
                    appendLog('Saved Website CMS changes', 'Storefront Announcement & Hero');
                    showToast('Website CMS settings saved.');
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#06291E] text-[#FBF9F4] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#12533D] cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 13: ACTIVITY LOGS                                       */}
            {/* =============================================================== */}
            {activeSection === 'logs' && (
              <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl overflow-hidden">
                <div className="bg-[#06291E] text-[#FBF9F4] px-5 py-3 font-serif text-[16px]">
                  Recent Admin Audit Logs
                </div>
                <div className="divide-y divide-[#ECE5D8]">
                  {activityLogs.map((log) => (
                    <div key={log.id} className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <span className="text-xs font-semibold text-[#0F7346]">{log.actor}</span>{' '}
                        <span className="text-sm text-[#152820]">{log.action}</span>
                        <div className="text-xs text-[#646B67] mt-0.5">{log.target}</div>
                      </div>
                      <span className="text-xs font-mono text-[#7C827E] whitespace-nowrap">
                        {log.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 14: SETTINGS                                            */}
            {/* =============================================================== */}
            {activeSection === 'settings' && (
              <div className="bg-[#FBF9F4] border border-[#E5DDD0] rounded-xl p-6 max-w-xl space-y-5">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#0E281F]">
                    Administrator Session
                  </h2>
                  <p className="text-xs text-[#646B67] mt-1">
                    Signed in using temporary demo credentials (<span className="font-mono">admin / admin123</span>).
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onExitToStorefront}
                    className="px-4 py-2.5 rounded-lg bg-[#06291E] text-[#FBF9F4] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#12533D] cursor-pointer"
                  >
                    Return to Storefront
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOutAdmin}
                    className="px-4 py-2.5 rounded-lg border border-[#C63B2F] text-[#C63B2F] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#FBEAE8] cursor-pointer"
                  >
                    Sign Out Admin
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Order Detail Slide-Over Modal (when clicking any row in Recent Orders) */}
      {selectedOrderDetail && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSelectedOrderDetail(null)}
          />
          <div className="relative w-full max-w-md bg-[#FBF9F4] h-full shadow-2xl border-l border-[#E5DDD0] p-6 overflow-y-auto z-10 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#E5DDD0] pb-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#646B67]">
                    Order Summary
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#06291E]">
                    #{selectedOrderDetail.id}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderDetail(null)}
                  className="w-8 h-8 rounded-lg hover:bg-[#EAE2D3] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3.5 bg-[#F4EFE4] p-3.5 rounded-xl border border-[#E5DDD0]">
                <img
                  src={selectedOrderDetail.thumbnail}
                  alt={selectedOrderDetail.productName}
                  className="w-16 h-16 rounded-lg object-cover border border-[#DFD5C5]"
                />
                <div>
                  <div className="font-serif font-semibold text-[#0E281F]">
                    {selectedOrderDetail.productName}
                  </div>
                  <div className="font-mono text-sm font-bold text-[#0F7346] mt-0.5">
                    {formatInr(selectedOrderDetail.amountInr)}
                  </div>
                  <div className="text-xs text-[#646B67]">{selectedOrderDetail.dateLabel}</div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-[#ECE5D8]">
                  <span className="text-[#646B67]">Client</span>
                  <span className="font-medium text-[#0E281F]">{selectedOrderDetail.customerName}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#ECE5D8]">
                  <span className="text-[#646B67]">Email</span>
                  <span className="font-mono text-[#0E281F]">{selectedOrderDetail.customerEmail}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#ECE5D8]">
                  <span className="text-[#646B67]">Destination</span>
                  <span className="text-[#0E281F]">{selectedOrderDetail.city}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#ECE5D8]">
                  <span className="text-[#646B67]">Payment Method</span>
                  <span className="text-[#0E281F]">{selectedOrderDetail.paymentMethod}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#ECE5D8]">
                  <span className="text-[#646B67]">Courier Tracking</span>
                  <span className="font-mono text-[#0E281F]">{selectedOrderDetail.trackingCode}</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4C5550]">
                  Update Order Status
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Pending', 'Accepted', 'Processing', 'Shipped', 'Delivered'] as AdminOrderStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleUpdateOrderStatus(selectedOrderDetail.id, st)}
                        className={`py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          selectedOrderDetail.status === st
                            ? 'bg-[#06291E] text-[#E6C87E] border-[#06291E]'
                            : 'bg-white text-[#1B2F27] border-[#DDD3C1] hover:bg-[#F3EDE0]'
                        }`}
                      >
                        {st}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedOrderDetail(null)}
              className="mt-6 w-full py-2.5 rounded-lg bg-[#06291E] text-[#FBF9F4] text-xs font-semibold uppercase tracking-[0.14em] cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
