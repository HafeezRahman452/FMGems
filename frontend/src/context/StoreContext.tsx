import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  GEMSTONES,
  JEWELRY_COLLECTIONS,
  METAL_META,
  RING_SETTINGS,
  type GemstoneItem,
  type JewelryPiece,
  type MetalKey,
  type RingSetting,
} from '../data/catalog';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AED' | 'PKR';

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
  AED: { symbol: 'AED ', rate: 3.67 },
  PKR: { symbol: 'PKR ', rate: 278 },
};

export interface CartItem {
  cartKey: string;
  itemType: 'gemstone' | 'jewelry' | 'custom-ring';
  title: string;
  subtitle: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  swatchColor?: string;
  meta: {
    gemstoneId?: string;
    settingId?: string;
    jewelryId?: string;
    metal?: MetalKey;
    ringSize?: string;
    engraving?: string;
  };
}

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  phone?: string;
  shippingAddress?: string;
  ringSize?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ClientSession {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  shippingAddress: string;
  ringSize: string;
  mobileVerified: boolean;
  emailVerified: boolean;
  authProvider: 'google' | 'email';
  createdAtIso: string;
}

interface StoredRegisteredUser {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  password: string;
  shippingAddress: string;
  ringSize: string;
  mobileVerified: boolean;
  emailVerified: boolean;
  createdAtIso: string;
}

export interface WishlistDoc {
  id: string;
  userId: string;
  itemType: 'gemstone' | 'jewelry' | 'setting';
  itemId: string;
  title: string;
  subtitle: string;
  price: number;
  imageUrl: string;
  swatchColor?: string;
  createdAt?: Timestamp;
  createdAtIso?: string;
}

export interface SavedDesignDoc {
  id: string;
  userId: string;
  name: string;
  gemstoneId: string;
  gemstoneTitle: string;
  gemstonePrice: number;
  settingId: string;
  settingTitle: string;
  settingPrice: number;
  metal: MetalKey;
  ringSize: string;
  engraving: string;
  totalPrice: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type OrderStatus =
  | 'confirmed'
  | 'crafting'
  | 'certified'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface TrackingEvent {
  status: OrderStatus;
  title: string;
  location: string;
  timestampIso: string;
}

export interface OrderItemSummary {
  title: string;
  subtitle: string;
  quantity: number;
  unitPrice: number;
  itemType: 'gemstone' | 'jewelry' | 'custom-ring';
}

export interface OrderDoc {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  paymentMethod: 'card' | 'wire' | 'cod';
  status: OrderStatus;
  items: OrderItemSummary[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  notes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  // Enriched client-side tracking & receipt fields
  trackingNumber?: string;
  paymentRef?: string;
  paymentDisplayLabel?: string;
  deliveryMethod?: string;
  discountAmount?: number;
  promoCode?: string;
  createdAtIso?: string;
  verifiedPhone?: boolean;
  trackingEvents?: TrackingEvent[];
}

interface OrderTrackingMeta {
  trackingNumber: string;
  paymentRef: string;
  paymentDisplayLabel: string;
  deliveryMethod: string;
  discountAmount: number;
  promoCode: string;
  createdAtIso: string;
  verifiedPhone: boolean;
  statusOverride?: OrderStatus;
  trackingEvents: TrackingEvent[];
}

export type ConsultationStatus = 'requested' | 'scheduled' | 'completed' | 'cancelled';

export interface ConsultationDoc {
  id: string;
  userId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  jewelryType:
    | 'Engagement Ring'
    | 'Cocktail Ring'
    | 'Pendant Necklace'
    | 'Earrings'
    | 'Bracelet'
    | 'Loose Stone Sourcing';
  gemstonePreference: string;
  budgetRange:
    | '$2,500 - $5,000'
    | '$5,000 - $15,000'
    | '$15,000 - $35,000'
    | '$35,000+';
  preferredDate: string;
  notes: string;
  status: ConsultationStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export const TRACKING_STAGE_SEQUENCE: OrderStatus[] = [
  'confirmed',
  'certified',
  'crafting',
  'shipped',
  'delivered',
];

const TRACKING_STAGE_EVENT_META: Record<OrderStatus, { title: string; location: string }> = {
  confirmed: {
    title: 'Order Placed & Payment Verified',
    location: 'Gemstone Fifth Avenue Vault, New York',
  },
  certified: {
    title: 'Gemological Certificate & Laser Seal Verified (GIA / AGL)',
    location: 'Gemstone Grading Laboratory, New York',
  },
  crafting: {
    title: 'Master Goldsmith Setting, Prong Inspection & Final Polish',
    location: 'Gemstone High Jewelry Atelier, New York',
  },
  shipped: {
    title: 'Dispatched via Insured Armored FedEx Priority Courier',
    location: 'FedEx Priority Vault Hub — In Transit',
  },
  delivered: {
    title: 'Delivered & Signed by Recipient',
    location: 'Customer Destination Address',
  },
  cancelled: {
    title: 'Order Cancelled',
    location: 'Gemstone Client Concierge',
  },
};

interface StoreContextValue {
  user: User | null;
  activeAccount: ClientSession | null;
  authReady: boolean;
  isAdmin: boolean;
  profile: UserProfileDoc | null;
  wishlist: WishlistDoc[];
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  savedDesigns: SavedDesignDoc[];
  orders: OrderDoc[];
  consultations: ConsultationDoc[];
  adminOrders: OrderDoc[];
  adminConsultations: ConsultationDoc[];
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (usdAmount: number) => string;
  toast: string | null;
  showToast: (msg: string) => void;
  signInWithGoogle: () => Promise<User | null>;
  signUpWithEmail: (input: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => { ok: boolean; error?: string; account?: ClientSession };
  signInWithEmail: (input: {
    email: string;
    password: string;
  }) => { ok: boolean; error?: string; account?: ClientSession };
  markAccountVerified: (input: { phone: string; email?: string }) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateProfileDetails: (updates: {
    displayName: string;
    phone: string;
    shippingAddress: string;
    ringSize: string;
  }) => Promise<void>;
  isWishlisted: (itemId: string) => boolean;
  toggleWishlistGemstone: (gem: GemstoneItem) => Promise<void>;
  toggleWishlistJewelry: (piece: JewelryPiece) => Promise<void>;
  toggleWishlistSetting: (input: {
    id: string;
    title: string;
    subtitle: string;
    price: number;
    imageUrl?: string;
  }) => Promise<void>;
  removeFromWishlist: (idOrItemId: string) => Promise<void>;
  clearWishlist: () => Promise<void>;
  moveWishlistItemToCart: (item: WishlistDoc) => void;
  saveRingDesign: (input: {
    name: string;
    gemstone: GemstoneItem;
    setting: RingSetting;
    metal: MetalKey;
    ringSize: string;
    engraving: string;
  }) => Promise<SavedDesignDoc | null>;
  deleteSavedDesign: (designId: string) => Promise<void>;
  addToCart: (item: CartItem, openDrawer?: boolean) => void;
  updateCartQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  placeOrder: (input: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    paymentMethod: 'card' | 'upi' | 'wire' | 'cod';
    paymentDisplayLabel?: string;
    deliveryMethod?: string;
    discountAmount?: number;
    promoCode?: string;
    notes: string;
  }) => Promise<OrderDoc | null>;
  advanceOrderTrackingStep: (orderId: string) => Promise<OrderStatus | null>;
  findOrderByQuery: (queryText: string) => OrderDoc | undefined;
  bookConsultation: (input: {
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    jewelryType: ConsultationDoc['jewelryType'];
    gemstonePreference: string;
    budgetRange: ConsultationDoc['budgetRange'];
    preferredDate: string;
    notes: string;
  }) => Promise<ConsultationDoc | null>;
  cancelConsultation: (consultationId: string) => Promise<void>;
  updateOrderStatusAsAdmin: (orderId: string, status: OrderStatus) => Promise<void>;
  updateConsultationStatusAsAdmin: (
    consultationId: string,
    status: ConsultationStatus
  ) => Promise<void>;
  refreshAdminData: () => Promise<void>;
  gemstones: GemstoneItem[];
  ringSettings: RingSetting[];
  jewelryCollections: JewelryPiece[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'gemstone_atelier_cart_v1';
const WISHLIST_STORAGE_KEY = 'gemstone_atelier_wishlist_v1';
const WISHLIST_SESSION_KEY = 'gemstone_wishlist_session_v1';
const REGISTERED_USERS_KEY = 'gemstone_registered_users_v1';
const CLIENT_SESSION_KEY = 'gemstone_client_session_v1';
const LOCAL_ORDERS_KEY = 'gemstone_client_orders_v1';
const ORDER_TRACKING_META_KEY = 'gemstone_order_tracking_meta_v1';
const VERIFIED_PHONES_KEY = 'gemstone_verified_phones_v1';
const LOCAL_CONSULTATIONS_KEY = 'gemstone_client_consultations_v1';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || `id_${Date.now()}`;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}_${Date.now()}_${rand}`);
}

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write quota errors
  }
}

function buildDefaultTrackingNumber(orderId: string): string {
  let hash = 0;
  for (let i = 0; i < orderId.length; i++) {
    hash = (hash * 31 + orderId.charCodeAt(i)) % 900000;
  }
  return `FDX-INS-${String(100000 + Math.abs(hash)).slice(0, 6)}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [firestoreWishlist, setFirestoreWishlist] = useState<WishlistDoc[]>([]);
  const [localWishlist, setLocalWishlist] = useState<WishlistDoc[]>(() => {
    const saved = readStorageJson<WishlistDoc[]>(WISHLIST_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [wishlistSessionId] = useState<string>(() => {
    const existing = readStorageJson<string>(WISHLIST_SESSION_KEY, '');
    if (existing && /^[a-zA-Z0-9_-]{4,64}$/.test(existing)) return existing;
    const created = makeDocId('wl');
    writeStorageJson(WISHLIST_SESSION_KEY, created);
    return created;
  });
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesignDoc[]>([]);
  const [firestoreOrders, setFirestoreOrders] = useState<OrderDoc[]>([]);
  const [firestoreConsultations, setFirestoreConsultations] = useState<ConsultationDoc[]>([]);
  const [adminOrders, setAdminOrders] = useState<OrderDoc[]>([]);
  const [adminConsultations, setAdminConsultations] = useState<ConsultationDoc[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [toast, setToast] = useState<string | null>(null);

  // Client-side email/mobile session & persisted local orders/tracking for effortless end-to-end checkout testing
  const [clientSession, setClientSession] = useState<ClientSession | null>(() =>
    readStorageJson<ClientSession | null>(CLIENT_SESSION_KEY, null)
  );
  const [localOrders, setLocalOrders] = useState<OrderDoc[]>(() =>
    readStorageJson<OrderDoc[]>(LOCAL_ORDERS_KEY, [])
  );
  const [localConsultations, setLocalConsultations] = useState<ConsultationDoc[]>(() =>
    readStorageJson<ConsultationDoc[]>(LOCAL_CONSULTATIONS_KEY, [])
  );
  const [trackingMetaMap, setTrackingMetaMap] = useState<Record<string, OrderTrackingMeta>>(() =>
    readStorageJson<Record<string, OrderTrackingMeta>>(ORDER_TRACKING_META_KEY, {})
  );
  const [verifiedPhonesMap, setVerifiedPhonesMap] = useState<Record<string, string>>(() =>
    readStorageJson<Record<string, string>>(VERIFIED_PHONES_KEY, {})
  );

  useEffect(() => {
    writeStorageJson(CLIENT_SESSION_KEY, clientSession);
  }, [clientSession]);

  useEffect(() => {
    writeStorageJson(LOCAL_ORDERS_KEY, localOrders);
  }, [localOrders]);

  useEffect(() => {
    writeStorageJson(LOCAL_CONSULTATIONS_KEY, localConsultations);
  }, [localConsultations]);

  useEffect(() => {
    writeStorageJson(ORDER_TRACKING_META_KEY, trackingMetaMap);
  }, [trackingMetaMap]);

  useEffect(() => {
    writeStorageJson(VERIFIED_PHONES_KEY, verifiedPhonesMap);
  }, [verifiedPhonesMap]);

  const formatPrice = useCallback(
    (usdAmount: number) => {
      const cfg = CURRENCY_RATES[currency];
      const converted = Math.round(usdAmount * cfg.rate);
      return `${cfg.symbol}${converted.toLocaleString()}`;
    },
    [currency]
  );

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = readStorageJson<CartItem[]>(CART_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  useEffect(() => {
    writeStorageJson(CART_STORAGE_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeStorageJson(WISHLIST_STORAGE_KEY, localWishlist);
  }, [localWishlist]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const isAdmin = useMemo(
    () => Boolean(user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL),
    [user]
  );

  // Unified signed-in account (Firebase Google OR Email/Mobile session)
  const activeAccount = useMemo<ClientSession | null>(() => {
    if (user) {
      const verifiedPhone = verifiedPhonesMap[user.uid] || '';
      const resolvedPhone = profile?.phone || verifiedPhone || '';
      return {
        uid: user.uid,
        displayName: profile?.displayName || user.displayName || user.email?.split('@')[0] || 'Client',
        email: profile?.email || user.email || '',
        phone: resolvedPhone,
        shippingAddress: profile?.shippingAddress || '',
        ringSize: profile?.ringSize || '6',
        mobileVerified: Boolean(verifiedPhonesMap[user.uid]),
        emailVerified: Boolean(user.emailVerified),
        authProvider: 'google',
        createdAtIso: new Date().toISOString(),
      };
    }
    if (clientSession) {
      return {
        ...clientSession,
        mobileVerified:
          clientSession.mobileVerified || Boolean(verifiedPhonesMap[clientSession.uid]),
      };
    }
    return null;
  }, [user, profile, clientSession, verifiedPhonesMap]);

  // Unified customer orders: merge Firestore orders + persisted local test orders + tracking metadata
  const orders = useMemo<OrderDoc[]>(() => {
    const map = new Map<string, OrderDoc>();

    const enrichOrder = (ord: OrderDoc): OrderDoc => {
      const meta = trackingMetaMap[ord.id];
      const resolvedStatus = meta?.statusOverride ?? ord.status;
      const resolvedIso =
        meta?.createdAtIso ||
        ord.createdAtIso ||
        (ord.createdAt && typeof ord.createdAt.toDate === 'function'
          ? ord.createdAt.toDate().toISOString()
          : new Date().toISOString());
      return {
        ...ord,
        status: resolvedStatus,
        trackingNumber: meta?.trackingNumber || ord.trackingNumber || buildDefaultTrackingNumber(ord.id),
        paymentRef: meta?.paymentRef || ord.paymentRef || `PAY-${ord.orderNumber.replace(/[^A-Z0-9]/g, '')}`,
        paymentDisplayLabel:
          meta?.paymentDisplayLabel ||
          ord.paymentDisplayLabel ||
          (ord.paymentMethod === 'card'
            ? 'Credit / Debit Card'
            : ord.paymentMethod === 'wire'
              ? 'Bank Wire Transfer'
              : 'Cash on Delivery'),
        deliveryMethod:
          meta?.deliveryMethod || ord.deliveryMethod || 'Complimentary Insured FedEx Priority',
        discountAmount: meta?.discountAmount ?? ord.discountAmount ?? 0,
        promoCode: meta?.promoCode || ord.promoCode || '',
        createdAtIso: resolvedIso,
        verifiedPhone: meta?.verifiedPhone ?? ord.verifiedPhone ?? true,
        trackingEvents:
          meta?.trackingEvents ||
          ord.trackingEvents || [
            {
              status: 'confirmed',
              title: TRACKING_STAGE_EVENT_META.confirmed.title,
              location: TRACKING_STAGE_EVENT_META.confirmed.location,
              timestampIso: resolvedIso,
            },
          ],
      };
    };

    firestoreOrders.forEach((o) => {
      map.set(o.id, enrichOrder(o));
    });

    localOrders.forEach((o) => {
      if (!map.has(o.id)) {
        const belongsToCurrent =
          !activeAccount ||
          o.userId === activeAccount.uid ||
          o.customerEmail.toLowerCase() === activeAccount.email.toLowerCase();
        if (belongsToCurrent) {
          map.set(o.id, enrichOrder(o));
        }
      }
    });

    return Array.from(map.values()).sort((a, b) => {
      const ta = a.createdAtIso ? new Date(a.createdAtIso).getTime() : 0;
      const tb = b.createdAtIso ? new Date(b.createdAtIso).getTime() : 0;
      return tb - ta;
    });
  }, [firestoreOrders, localOrders, trackingMetaMap, activeAccount]);

  const consultations = useMemo<ConsultationDoc[]>(() => {
    const map = new Map<string, ConsultationDoc>();
    firestoreConsultations.forEach((c) => map.set(c.id, c));
    localConsultations.forEach((c) => {
      if (!map.has(c.id)) map.set(c.id, c);
    });
    return Array.from(map.values());
  }, [firestoreConsultations, localConsultations]);

  const ensureUserProfile = useCallback(async (u: User) => {
    const profilePath = `users/${u.uid}`;
    const ref = doc(db, 'users', u.uid);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        const payload = {
          uid: u.uid,
          displayName: (u.displayName || u.email?.split('@')[0] || 'Client').trim().slice(0, 100),
          email: (u.email || '').trim().slice(0, 160),
          photoURL: (u.photoURL || '').slice(0, 500),
          phone: '',
          shippingAddress: '',
          ringSize: '6',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(ref, payload);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, profilePath);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (nextUser) {
        try {
          await ensureUserProfile(nextUser);
        } catch (err) {
          console.error(err);
        }
        setUser(nextUser);
      } else {
        setUser(null);
        setProfile(null);
        setFirestoreWishlist([]);
        setSavedDesigns([]);
        setFirestoreOrders([]);
        setFirestoreConsultations([]);
        setAdminOrders([]);
        setAdminConsultations([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [ensureUserProfile]);

  const uid = user?.uid ?? null;
  const wishlistOwnerId = uid || clientSession?.uid || wishlistSessionId;

  // Unified wishlist merging cloud Firestore items + persisted local/API items
  const wishlist = useMemo<WishlistDoc[]>(() => {
    const map = new Map<string, WishlistDoc>();
    firestoreWishlist.forEach((item) => {
      map.set(item.itemId, item);
    });
    localWishlist.forEach((item) => {
      if (!map.has(item.itemId)) {
        map.set(item.itemId, item);
      }
    });
    return Array.from(map.values()).sort((a, b) => {
      const ta = a.createdAtIso
        ? new Date(a.createdAtIso).getTime()
        : a.createdAt && typeof a.createdAt.toDate === 'function'
          ? a.createdAt.toDate().getTime()
          : 0;
      const tb = b.createdAtIso
        ? new Date(b.createdAtIso).getTime()
        : b.createdAt && typeof b.createdAt.toDate === 'function'
          ? b.createdAt.toDate().getTime()
          : 0;
      return tb - ta;
    });
  }, [firestoreWishlist, localWishlist]);

  // Hydrate wishlist from backend /api/wishlist if available
  useEffect(() => {
    let active = true;
    fetch(`/api/wishlist?userId=${encodeURIComponent(wishlistOwnerId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: WishlistDoc[] } | null) => {
        if (!active || !data?.items || data.items.length === 0) return;
        setLocalWishlist((prev) => {
          const map = new Map<string, WishlistDoc>();
          prev.forEach((item) => map.set(item.itemId, item));
          data.items!.forEach((item) => {
            if (!map.has(item.itemId)) map.set(item.itemId, item);
          });
          return Array.from(map.values());
        });
      })
      .catch(() => {
        // Offline or backend unavailable — localStorage wishlist remains authoritative
      });
    return () => {
      active = false;
    };
  }, [wishlistOwnerId]);

  useEffect(() => {
    if (!authReady || !uid) return;

    const profileRef = doc(db, 'users', uid);
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfileDoc);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const wishlistPath = `users/${uid}/wishlist`;
    const wishlistQ = query(
      collection(db, 'users', uid, 'wishlist'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsubWishlist = onSnapshot(
      wishlistQ,
      (snap) => {
        setFirestoreWishlist(snap.docs.map((d) => d.data() as WishlistDoc));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, wishlistPath)
    );

    const designsPath = `users/${uid}/savedDesigns`;
    const designsQ = query(
      collection(db, 'users', uid, 'savedDesigns'),
      orderBy('updatedAt', 'desc'),
      limit(30)
    );
    const unsubDesigns = onSnapshot(
      designsQ,
      (snap) => {
        setSavedDesigns(snap.docs.map((d) => d.data() as SavedDesignDoc));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, designsPath)
    );

    const ordersQ = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const unsubOrders = onSnapshot(
      ordersQ,
      (snap) => {
        setFirestoreOrders(snap.docs.map((d) => d.data() as OrderDoc));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    const consultQ = query(
      collection(db, 'consultations'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const unsubConsults = onSnapshot(
      consultQ,
      (snap) => {
        setFirestoreConsultations(snap.docs.map((d) => d.data() as ConsultationDoc));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'consultations')
    );

    return () => {
      unsubProfile();
      unsubWishlist();
      unsubDesigns();
      unsubOrders();
      unsubConsults();
    };
  }, [authReady, uid]);

  const refreshAdminData = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    try {
      const [ordSnap, conSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(40))),
        getDocs(query(collection(db, 'consultations'), orderBy('createdAt', 'desc'), limit(40))),
      ]);
      setAdminOrders(ordSnap.docs.map((d) => d.data() as OrderDoc));
      setAdminConsultations(conSnap.docs.map((d) => d.data() as ConsultationDoc));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders/consultations');
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (isAdmin && authReady) {
      void refreshAdminData();
    }
  }, [isAdmin, authReady, refreshAdminData]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(res.user);
      setClientSession(null);
      showToast(`Welcome, ${res.user.displayName || 'Client'}`);
      return res.user;
    } catch (err) {
      console.error('Sign in failed:', err);
      showToast('Google popup was blocked — you can also Sign In or Sign Up with Email & Mobile.');
      return null;
    }
  }, [ensureUserProfile, showToast]);

  const signUpWithEmail = useCallback(
    (input: { fullName: string; email: string; phone: string; password: string }) => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const fullName = input.fullName.trim();
      const phone = input.phone.trim();
      const password = input.password.trim();

      if (fullName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      if (!normalizedEmail.includes('@') || !normalizedEmail.includes('.')) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (phone.length < 6) {
        return { ok: false, error: 'Please enter a valid mobile number.' };
      }
      if (password.length < 4) {
        return { ok: false, error: 'Please choose a password (at least 4 characters).' };
      }

      const existingUsers = readStorageJson<StoredRegisteredUser[]>(REGISTERED_USERS_KEY, []);
      const existingMatch = existingUsers.find((u) => u.email === normalizedEmail);
      if (existingMatch) {
        return {
          ok: false,
          error: 'An account with this email already exists. Please switch to Sign In.',
        };
      }

      const newUser: StoredRegisteredUser = {
        uid: makeDocId('client'),
        displayName: fullName.slice(0, 100),
        email: normalizedEmail.slice(0, 160),
        phone: phone.slice(0, 30),
        password,
        shippingAddress: '',
        ringSize: '6',
        mobileVerified: false,
        emailVerified: true,
        createdAtIso: new Date().toISOString(),
      };

      writeStorageJson(REGISTERED_USERS_KEY, [newUser, ...existingUsers]);

      const session: ClientSession = {
        uid: newUser.uid,
        displayName: newUser.displayName,
        email: newUser.email,
        phone: newUser.phone,
        shippingAddress: newUser.shippingAddress,
        ringSize: newUser.ringSize,
        mobileVerified: false,
        emailVerified: true,
        authProvider: 'email',
        createdAtIso: newUser.createdAtIso,
      };
      setClientSession(session);
      showToast(`Account created for ${session.displayName}. Please verify your mobile OTP.`);
      return { ok: true, account: session };
    },
    [showToast]
  );

  const signInWithEmail = useCallback(
    (input: { email: string; password: string }) => {
      const normalizedEmail = input.email.trim().toLowerCase();
      const password = input.password.trim();

      if (!normalizedEmail.includes('@')) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (password.length < 4) {
        return { ok: false, error: 'Please enter your password.' };
      }

      const existingUsers = readStorageJson<StoredRegisteredUser[]>(REGISTERED_USERS_KEY, []);
      const found = existingUsers.find((u) => u.email === normalizedEmail);

      if (!found) {
        // Helpful smooth test experience: auto-create demo account if signing in with the quick test email
        if (normalizedEmail === 'test@gemstone.com') {
          const demoUser: StoredRegisteredUser = {
            uid: 'client_demo_test_01',
            displayName: 'Aarav Mehta (Test Client)',
            email: 'test@gemstone.com',
            phone: '+1 (212) 555-0198',
            password,
            shippingAddress: '742 Fifth Avenue, Suite 14B, New York, NY 10019, USA',
            ringSize: '6.5',
            mobileVerified: false,
            emailVerified: true,
            createdAtIso: new Date().toISOString(),
          };
          writeStorageJson(REGISTERED_USERS_KEY, [demoUser, ...existingUsers]);
          const session: ClientSession = {
            uid: demoUser.uid,
            displayName: demoUser.displayName,
            email: demoUser.email,
            phone: demoUser.phone,
            shippingAddress: demoUser.shippingAddress,
            ringSize: demoUser.ringSize,
            mobileVerified: false,
            emailVerified: true,
            authProvider: 'email',
            createdAtIso: demoUser.createdAtIso,
          };
          setClientSession(session);
          showToast(`Signed in as ${session.displayName}.`);
          return { ok: true, account: session };
        }
        return {
          ok: false,
          error: 'No account found with this email. Click "Create Account (Sign Up)" to register.',
        };
      }

      if (found.password !== password) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      const session: ClientSession = {
        uid: found.uid,
        displayName: found.displayName,
        email: found.email,
        phone: found.phone,
        shippingAddress: found.shippingAddress,
        ringSize: found.ringSize,
        mobileVerified: found.mobileVerified || Boolean(verifiedPhonesMap[found.uid]),
        emailVerified: found.emailVerified,
        authProvider: 'email',
        createdAtIso: found.createdAtIso,
      };
      setClientSession(session);
      showToast(`Welcome back, ${session.displayName}`);
      return { ok: true, account: session };
    },
    [showToast, verifiedPhonesMap]
  );

  const markAccountVerified = useCallback(
    async (input: { phone: string; email?: string }) => {
      const cleanPhone = input.phone.trim().slice(0, 30);
      const targetUid = auth.currentUser?.uid || clientSession?.uid;

      if (targetUid) {
        setVerifiedPhonesMap((prev) => ({ ...prev, [targetUid]: cleanPhone }));
      }

      if (auth.currentUser) {
        try {
          await updateDoc(doc(db, 'users', auth.currentUser.uid), {
            phone: cleanPhone,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Ignore if profile not yet writable
        }
      }

      if (clientSession) {
        const updatedSession: ClientSession = {
          ...clientSession,
          phone: cleanPhone || clientSession.phone,
          mobileVerified: true,
          emailVerified: true,
        };
        setClientSession(updatedSession);

        const existingUsers = readStorageJson<StoredRegisteredUser[]>(REGISTERED_USERS_KEY, []);
        writeStorageJson(
          REGISTERED_USERS_KEY,
          existingUsers.map((u) =>
            u.uid === clientSession.uid
              ? { ...u, phone: updatedSession.phone, mobileVerified: true, emailVerified: true }
              : u
          )
        );
      }

      showToast('Mobile number & account verified successfully!');
    },
    [clientSession, showToast]
  );

  const signOutUser = useCallback(async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    setClientSession(null);
    showToast('Signed out of your Gemstone account.');
  }, [showToast]);

  const updateProfileDetails = useCallback(
    async (updates: {
      displayName: string;
      phone: string;
      shippingAddress: string;
      ringSize: string;
    }) => {
      const cleanName = updates.displayName.trim().slice(0, 100) || 'Client';
      const cleanPhone = updates.phone.trim().slice(0, 30);
      const cleanAddress = updates.shippingAddress.trim().slice(0, 300);
      const cleanSize = updates.ringSize.trim().slice(0, 10) || '6';

      if (auth.currentUser) {
        const currentUid = auth.currentUser.uid;
        const path = `users/${currentUid}`;
        try {
          await updateDoc(doc(db, 'users', currentUid), {
            displayName: cleanName,
            phone: cleanPhone,
            shippingAddress: cleanAddress,
            ringSize: cleanSize,
            updatedAt: serverTimestamp(),
          });
          showToast('Account profile saved.');
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
        return;
      }

      if (clientSession) {
        const next: ClientSession = {
          ...clientSession,
          displayName: cleanName,
          phone: cleanPhone,
          shippingAddress: cleanAddress,
          ringSize: cleanSize,
        };
        setClientSession(next);
        const existingUsers = readStorageJson<StoredRegisteredUser[]>(REGISTERED_USERS_KEY, []);
        writeStorageJson(
          REGISTERED_USERS_KEY,
          existingUsers.map((u) =>
            u.uid === clientSession.uid
              ? {
                  ...u,
                  displayName: cleanName,
                  phone: cleanPhone,
                  shippingAddress: cleanAddress,
                  ringSize: cleanSize,
                }
              : u
          )
        );
        showToast('Account profile saved.');
      }
    },
    [clientSession, showToast]
  );

  const isWishlisted = useCallback(
    (itemId: string) => wishlist.some((w) => w.itemId === itemId || w.id === itemId),
    [wishlist]
  );

  const syncWishlistToggle = useCallback(
    async (entry: {
      docId: string;
      itemType: 'gemstone' | 'jewelry' | 'setting';
      itemId: string;
      title: string;
      subtitle: string;
      price: number;
      imageUrl: string;
      swatchColor?: string;
    }) => {
      const safeItemId = sanitizeId(entry.itemId);
      const safeDocId = sanitizeId(entry.docId);
      const exists = wishlist.some((w) => w.id === safeDocId || w.itemId === safeItemId);

      const newDoc: WishlistDoc = {
        id: safeDocId,
        userId: wishlistOwnerId,
        itemType: entry.itemType,
        itemId: safeItemId,
        title: entry.title.slice(0, 140),
        subtitle: entry.subtitle.slice(0, 140),
        price: entry.price,
        imageUrl: (entry.imageUrl || '').slice(0, 300),
        swatchColor: entry.swatchColor,
        createdAtIso: new Date().toISOString(),
      };

      // 1. Instant local state + localStorage persistence (works for guests & all users)
      setLocalWishlist((prev) =>
        exists
          ? prev.filter((w) => w.id !== safeDocId && w.itemId !== safeItemId)
          : [newDoc, ...prev.filter((w) => w.id !== safeDocId && w.itemId !== safeItemId)]
      );

      showToast(
        exists
          ? `Removed "${newDoc.title}" from your wishlist.`
          : `Saved "${newDoc.title}" to your wishlist.`
      );

      // 2. Sync with backend /api/wishlist (NestJS / Express)
      void fetch('/api/wishlist/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: safeDocId,
          userId: wishlistOwnerId,
          itemType: entry.itemType,
          itemId: safeItemId,
          title: newDoc.title,
          subtitle: newDoc.subtitle,
          price: newDoc.price,
          imageUrl: newDoc.imageUrl,
        }),
      }).catch(() => {
        // Non-blocking fallback
      });

      // 3. Mirror to Firestore when signed in with verified Firebase Auth
      const currentUser = auth.currentUser;
      if (currentUser && currentUser.emailVerified) {
        const ref = doc(db, 'users', currentUser.uid, 'wishlist', safeDocId);
        try {
          if (exists) {
            await deleteDoc(ref);
          } else {
            await ensureUserProfile(currentUser);
            await setDoc(ref, {
              id: safeDocId,
              userId: currentUser.uid,
              itemType: entry.itemType === 'gemstone' ? 'gemstone' : 'jewelry',
              itemId: safeItemId,
              title: newDoc.title,
              subtitle: newDoc.subtitle,
              price: newDoc.price,
              imageUrl: newDoc.imageUrl,
              createdAt: serverTimestamp(),
            });
          }
        } catch (error) {
          console.error('Firestore wishlist sync fallback:', error);
        }
      }
    },
    [wishlist, wishlistOwnerId, ensureUserProfile, showToast]
  );

  const toggleWishlistGemstone = useCallback(
    async (gem: GemstoneItem) => {
      await syncWishlistToggle({
        docId: `gem_${gem.id}`,
        itemType: 'gemstone',
        itemId: gem.id,
        title: gem.title,
        subtitle: `${gem.origin} · ${gem.carat.toFixed(2)} ct · ${gem.certification}`,
        price: gem.price,
        imageUrl: gem.imageUrl || '',
        swatchColor: gem.swatchColor,
      });
    },
    [syncWishlistToggle]
  );

  const toggleWishlistJewelry = useCallback(
    async (piece: JewelryPiece) => {
      await syncWishlistToggle({
        docId: `jwl_${piece.id}`,
        itemType: 'jewelry',
        itemId: piece.id,
        title: piece.title,
        subtitle: `${piece.collection} · ${piece.metalLabel}`,
        price: piece.price,
        imageUrl: piece.imageUrl || '',
      });
    },
    [syncWishlistToggle]
  );

  const toggleWishlistSetting = useCallback(
    async (input: {
      id: string;
      title: string;
      subtitle: string;
      price: number;
      imageUrl?: string;
    }) => {
      await syncWishlistToggle({
        docId: `set_${input.id}`,
        itemType: 'setting',
        itemId: input.id,
        title: input.title,
        subtitle: input.subtitle,
        price: input.price,
        imageUrl: input.imageUrl || '',
      });
    },
    [syncWishlistToggle]
  );

  const removeFromWishlist = useCallback(
    async (idOrItemId: string) => {
      const target = wishlist.find((w) => w.id === idOrItemId || w.itemId === idOrItemId);
      const safeKey = sanitizeId(target?.id || idOrItemId);
      const safeItemId = sanitizeId(target?.itemId || idOrItemId);

      setLocalWishlist((prev) =>
        prev.filter((w) => w.id !== safeKey && w.itemId !== safeItemId && w.id !== idOrItemId)
      );
      showToast(
        target ? `Removed "${target.title}" from your wishlist.` : 'Removed from your wishlist.'
      );

      void fetch(
        `/api/wishlist/${encodeURIComponent(safeItemId)}?userId=${encodeURIComponent(wishlistOwnerId)}`,
        { method: 'DELETE' }
      ).catch(() => {});

      const currentUser = auth.currentUser;
      if (currentUser && target) {
        try {
          await deleteDoc(doc(db, 'users', currentUser.uid, 'wishlist', sanitizeId(target.id)));
        } catch (error) {
          console.error('Firestore wishlist delete fallback:', error);
        }
      }
    },
    [wishlist, wishlistOwnerId, showToast]
  );

  const clearWishlist = useCallback(async () => {
    const prevItems = [...firestoreWishlist];
    setLocalWishlist([]);
    showToast('Cleared all items from your wishlist.');

    void fetch(`/api/wishlist?userId=${encodeURIComponent(wishlistOwnerId)}`, {
      method: 'DELETE',
    }).catch(() => {});

    const currentUser = auth.currentUser;
    if (currentUser && prevItems.length > 0) {
      await Promise.allSettled(
        prevItems.map((item) =>
          deleteDoc(doc(db, 'users', currentUser.uid, 'wishlist', sanitizeId(item.id)))
        )
      );
    }
  }, [firestoreWishlist, wishlistOwnerId, showToast]);

  const saveRingDesign = useCallback(
    async (input: {
      name: string;
      gemstone: GemstoneItem;
      setting: RingSetting;
      metal: MetalKey;
      ringSize: string;
      engraving: string;
    }) => {
      const currentUser = auth.currentUser ?? (await signInWithGoogle());
      if (!currentUser) return null;
      await ensureUserProfile(currentUser);

      const id = makeDocId('design');
      const settingPrice = input.setting.basePrice + METAL_META[input.metal].priceDelta;
      const totalPrice = input.gemstone.price + settingPrice;
      const path = `users/${currentUser.uid}/savedDesigns/${id}`;

      const payload = {
        id,
        userId: currentUser.uid,
        name: (input.name.trim() || `${input.gemstone.type} ${input.setting.style}`).slice(0, 100),
        gemstoneId: sanitizeId(input.gemstone.id),
        gemstoneTitle: input.gemstone.title.slice(0, 140),
        gemstonePrice: input.gemstone.price,
        settingId: sanitizeId(input.setting.id),
        settingTitle: input.setting.title.slice(0, 140),
        settingPrice,
        metal: input.metal,
        ringSize: input.ringSize.trim().slice(0, 10) || '6',
        engraving: input.engraving.trim().slice(0, 24),
        totalPrice,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(doc(db, 'users', currentUser.uid, 'savedDesigns', id), payload);
        showToast('Custom ring design saved to your account.');
        return { ...payload, createdAt: undefined, updatedAt: undefined };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [ensureUserProfile, signInWithGoogle, showToast]
  );

  const deleteSavedDesign = useCallback(
    async (designId: string) => {
      if (!auth.currentUser) return;
      const safeId = sanitizeId(designId);
      const path = `users/${auth.currentUser.uid}/savedDesigns/${safeId}`;
      try {
        await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'savedDesigns', safeId));
        showToast('Saved ring design deleted.');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [showToast]
  );

  const addToCart = useCallback(
    (item: CartItem, openDrawer = true) => {
      setCart((prev) => {
        const existing = prev.find((c) => c.cartKey === item.cartKey);
        if (existing) {
          return prev.map((c) =>
            c.cartKey === item.cartKey ? { ...c, quantity: Math.min(5, c.quantity + 1) } : c
          );
        }
        return [...prev, item];
      });
      if (openDrawer) {
        setCartOpen(true);
      }
      showToast(`Added "${item.title}" to your shopping cart.`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const moveWishlistItemToCart = useCallback(
    (item: WishlistDoc) => {
      const cartItemType: CartItem['itemType'] =
        item.itemType === 'gemstone' ? 'gemstone' : 'jewelry';
      addToCart(
        {
          cartKey: `wl_${item.itemType}_${item.itemId}`,
          itemType: cartItemType,
          title: item.title,
          subtitle: item.subtitle,
          price: item.price,
          quantity: 1,
          imageUrl: item.imageUrl || undefined,
          swatchColor: item.swatchColor,
          meta:
            item.itemType === 'gemstone'
              ? { gemstoneId: item.itemId }
              : item.itemType === 'setting'
                ? { settingId: item.itemId }
                : { jewelryId: item.itemId },
        },
        false
      );
    },
    [addToCart]
  );

  const placeOrder = useCallback(
    async (input: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      shippingAddress: string;
      paymentMethod: 'card' | 'upi' | 'wire' | 'cod';
      paymentDisplayLabel?: string;
      deliveryMethod?: string;
      discountAmount?: number;
      promoCode?: string;
      notes: string;
    }) => {
      if (cart.length === 0) return null;

      const id = makeDocId('ord');
      const orderNumber = `GEM-${new Date().getFullYear()}-${String(
        Math.floor(1000 + Math.random() * 9000)
      )}`;
      const trackingNumber = `FDX-INS-${String(Math.floor(100000 + Math.random() * 900000))}`;
      const paymentRef = `PAY-TEST-${String(Math.floor(100000 + Math.random() * 900000))}`;
      const nowIso = new Date().toISOString();

      const boundedItems: OrderItemSummary[] = cart.slice(0, 20).map((c) => ({
        title: c.title.slice(0, 120),
        subtitle: c.subtitle.slice(0, 120),
        quantity: Math.max(1, Math.min(10, c.quantity)),
        unitPrice: c.price,
        itemType: c.itemType,
      }));
      const subtotal = boundedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const discountAmount = Math.max(0, Math.min(subtotal, Math.round(input.discountAmount || 0)));
      const shippingFee = 0;
      const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
      const firestorePaymentMethod: 'card' | 'wire' | 'cod' =
        input.paymentMethod === 'upi' ? 'card' : input.paymentMethod;

      const resolvedUid = auth.currentUser?.uid || clientSession?.uid || makeDocId('guest');
      const resolvedPaymentLabel =
        input.paymentDisplayLabel ||
        (input.paymentMethod === 'upi'
          ? 'Test UPI / Instant Transfer (Paid)'
          : input.paymentMethod === 'card'
            ? 'Test Visa Card •••• 4242 (Paid)'
            : input.paymentMethod === 'wire'
              ? 'Insured Bank Wire (Test Confirmed)'
              : 'Cash on Armored Delivery');
      const resolvedDelivery =
        input.deliveryMethod || 'Complimentary Insured FedEx Priority (3–5 Days)';

      const initialEvents: TrackingEvent[] = [
        {
          status: 'confirmed',
          title: TRACKING_STAGE_EVENT_META.confirmed.title,
          location: TRACKING_STAGE_EVENT_META.confirmed.location,
          timestampIso: nowIso,
        },
      ];

      const trackingMeta: OrderTrackingMeta = {
        trackingNumber,
        paymentRef,
        paymentDisplayLabel: resolvedPaymentLabel,
        deliveryMethod: resolvedDelivery,
        discountAmount,
        promoCode: (input.promoCode || '').trim().toUpperCase(),
        createdAtIso: nowIso,
        verifiedPhone: Boolean(activeAccount?.mobileVerified),
        trackingEvents: initialEvents,
      };

      // Save tracking metadata immediately
      setTrackingMetaMap((prev) => ({ ...prev, [id]: trackingMeta }));

      const baseOrder: OrderDoc = {
        id,
        orderNumber,
        userId: resolvedUid,
        customerName: input.customerName.trim().slice(0, 100),
        customerEmail: input.customerEmail.trim().slice(0, 160),
        customerPhone: input.customerPhone.trim().slice(0, 30),
        shippingAddress: input.shippingAddress.trim().slice(0, 300),
        paymentMethod: firestorePaymentMethod,
        status: 'confirmed',
        items: boundedItems,
        subtotal,
        shippingFee,
        totalAmount,
        notes: input.notes.trim().slice(0, 400),
        trackingNumber,
        paymentRef,
        paymentDisplayLabel: resolvedPaymentLabel,
        deliveryMethod: resolvedDelivery,
        discountAmount,
        promoCode: trackingMeta.promoCode,
        createdAtIso: nowIso,
        verifiedPhone: trackingMeta.verifiedPhone,
        trackingEvents: initialEvents,
      };

      // If signed in with verified Firebase Auth, persist to Firestore strictly obeying firestore.rules
      if (auth.currentUser && auth.currentUser.emailVerified) {
        try {
          await ensureUserProfile(auth.currentUser);
          const firestorePayload = {
            id,
            orderNumber,
            userId: auth.currentUser.uid,
            customerName: baseOrder.customerName,
            customerEmail: baseOrder.customerEmail,
            customerPhone: baseOrder.customerPhone,
            shippingAddress: baseOrder.shippingAddress,
            paymentMethod: firestorePaymentMethod,
            status: 'confirmed' as const,
            items: boundedItems,
            subtotal,
            shippingFee,
            totalAmount,
            notes: baseOrder.notes,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'orders', id), firestorePayload);
        } catch (err) {
          console.error('Firestore order mirror fallback to local storage:', err);
        }
      }

      // Always mirror to local persisted orders so Profile -> My Orders and Tracking work immediately
      setLocalOrders((prev) => [baseOrder, ...prev.filter((o) => o.id !== id)]);

      // Also save customer's latest address & phone to their email session if active
      if (clientSession) {
        const updatedSession: ClientSession = {
          ...clientSession,
          displayName: baseOrder.customerName || clientSession.displayName,
          phone: baseOrder.customerPhone || clientSession.phone,
          shippingAddress: baseOrder.shippingAddress || clientSession.shippingAddress,
        };
        setClientSession(updatedSession);
      }

      clearCart();
      showToast(`Order #${orderNumber} placed & verified!`);
      return baseOrder;
    },
    [cart, clientSession, activeAccount, ensureUserProfile, clearCart, showToast]
  );

  const advanceOrderTrackingStep = useCallback(
    async (orderId: string): Promise<OrderStatus | null> => {
      const target = orders.find((o) => o.id === orderId);
      if (!target) return null;
      const currentIdx = TRACKING_STAGE_SEQUENCE.indexOf(target.status);
      if (currentIdx < 0 || currentIdx >= TRACKING_STAGE_SEQUENCE.length - 1) {
        return target.status;
      }
      const nextStatus = TRACKING_STAGE_SEQUENCE[currentIdx + 1];
      const nowIso = new Date().toISOString();
      const stageInfo = TRACKING_STAGE_EVENT_META[nextStatus];

      setTrackingMetaMap((prev) => {
        const existingMeta = prev[orderId];
        const prevEvents = existingMeta?.trackingEvents || target.trackingEvents || [];
        const nextEvents: TrackingEvent[] = [
          ...prevEvents.filter((e) => e.status !== nextStatus),
          {
            status: nextStatus,
            title: stageInfo.title,
            location: stageInfo.location,
            timestampIso: nowIso,
          },
        ];
        return {
          ...prev,
          [orderId]: {
            trackingNumber:
              existingMeta?.trackingNumber ||
              target.trackingNumber ||
              buildDefaultTrackingNumber(orderId),
            paymentRef: existingMeta?.paymentRef || target.paymentRef || 'PAY-TEST',
            paymentDisplayLabel:
              existingMeta?.paymentDisplayLabel || target.paymentDisplayLabel || 'Test Payment',
            deliveryMethod:
              existingMeta?.deliveryMethod ||
              target.deliveryMethod ||
              'Complimentary Insured FedEx Priority',
            discountAmount: existingMeta?.discountAmount ?? target.discountAmount ?? 0,
            promoCode: existingMeta?.promoCode || target.promoCode || '',
            createdAtIso: existingMeta?.createdAtIso || target.createdAtIso || nowIso,
            verifiedPhone: existingMeta?.verifiedPhone ?? target.verifiedPhone ?? true,
            statusOverride: nextStatus,
            trackingEvents: nextEvents,
          },
        };
      });

      setLocalOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
      );

      if (isAdmin && firestoreOrders.some((fo) => fo.id === orderId)) {
        try {
          await updateDoc(doc(db, 'orders', sanitizeId(orderId)), {
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-blocking
        }
      }

      showToast(`Tracking updated: ${stageInfo.title}`);
      return nextStatus;
    },
    [orders, isAdmin, firestoreOrders, showToast]
  );

  const findOrderByQuery = useCallback(
    (queryText: string): OrderDoc | undefined => {
      const cleaned = queryText.trim().toUpperCase().replace(/^#/, '');
      if (!cleaned) return undefined;
      return orders.find(
        (o) =>
          o.orderNumber.toUpperCase() === cleaned ||
          (o.trackingNumber && o.trackingNumber.toUpperCase() === cleaned) ||
          o.id.toUpperCase() === cleaned
      );
    },
    [orders]
  );

  const bookConsultation = useCallback(
    async (input: {
      clientName: string;
      clientEmail: string;
      clientPhone: string;
      jewelryType: ConsultationDoc['jewelryType'];
      gemstonePreference: string;
      budgetRange: ConsultationDoc['budgetRange'];
      preferredDate: string;
      notes: string;
    }) => {
      const id = makeDocId('con');
      const resolvedUid = auth.currentUser?.uid || clientSession?.uid || makeDocId('guest');
      const baseRecord: ConsultationDoc = {
        id,
        userId: resolvedUid,
        clientName: input.clientName.trim().slice(0, 100),
        clientEmail: input.clientEmail.trim().slice(0, 160),
        clientPhone: input.clientPhone.trim().slice(0, 30),
        jewelryType: input.jewelryType,
        gemstonePreference: input.gemstonePreference.trim().slice(0, 80) || 'Virtual Consultation',
        budgetRange: input.budgetRange,
        preferredDate: input.preferredDate.trim().slice(0, 20),
        notes: input.notes.trim().slice(0, 800),
        status: 'requested',
      };

      if (auth.currentUser && auth.currentUser.emailVerified) {
        try {
          await ensureUserProfile(auth.currentUser);
          await setDoc(doc(db, 'consultations', id), {
            ...baseRecord,
            userId: auth.currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          console.error('Firestore consultation fallback to local storage:', error);
        }
      }

      setLocalConsultations((prev) => [baseRecord, ...prev.filter((c) => c.id !== id)]);
      showToast('Your private appointment request has been confirmed!');
      return baseRecord;
    },
    [clientSession, ensureUserProfile, showToast]
  );

  const cancelConsultation = useCallback(
    async (consultationId: string) => {
      const safeId = sanitizeId(consultationId);
      setLocalConsultations((prev) =>
        prev.map((c) => (c.id === safeId ? { ...c, status: 'cancelled' } : c))
      );
      if (auth.currentUser && firestoreConsultations.some((fc) => fc.id === safeId)) {
        try {
          await updateDoc(doc(db, 'consultations', safeId), {
            status: 'cancelled',
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `consultations/${safeId}`);
        }
      }
      showToast('Consultation cancelled.');
    },
    [firestoreConsultations, showToast]
  );

  const updateOrderStatusAsAdmin = useCallback(
    async (orderId: string, status: OrderStatus) => {
      if (!isAdmin) return;
      const safeId = sanitizeId(orderId);
      try {
        await updateDoc(doc(db, 'orders', safeId), {
          status,
          updatedAt: serverTimestamp(),
        });
        await refreshAdminData();
        showToast(`Order status updated to ${status}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${safeId}`);
      }
    },
    [isAdmin, refreshAdminData, showToast]
  );

  const updateConsultationStatusAsAdmin = useCallback(
    async (consultationId: string, status: ConsultationStatus) => {
      if (!isAdmin) return;
      const safeId = sanitizeId(consultationId);
      try {
        await updateDoc(doc(db, 'consultations', safeId), {
          status,
          updatedAt: serverTimestamp(),
        });
        await refreshAdminData();
        showToast(`Consultation marked ${status}.`);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `consultations/${safeId}`);
      }
    },
    [isAdmin, refreshAdminData, showToast]
  );

  const value: StoreContextValue = {
    user,
    activeAccount,
    authReady,
    isAdmin,
    profile,
    wishlist,
    wishlistOpen,
    setWishlistOpen,
    savedDesigns,
    orders,
    consultations,
    adminOrders,
    adminConsultations,
    cart,
    cartOpen,
    setCartOpen,
    currency,
    setCurrency,
    formatPrice,
    toast,
    showToast,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    markAccountVerified,
    signOutUser,
    updateProfileDetails,
    isWishlisted,
    toggleWishlistGemstone,
    toggleWishlistJewelry,
    toggleWishlistSetting,
    removeFromWishlist,
    clearWishlist,
    moveWishlistItemToCart,
    saveRingDesign,
    deleteSavedDesign,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    advanceOrderTrackingStep,
    findOrderByQuery,
    bookConsultation,
    cancelConsultation,
    updateOrderStatusAsAdmin,
    updateConsultationStatusAsAdmin,
    refreshAdminData,
    gemstones: GEMSTONES,
    ringSettings: RING_SETTINGS,
    jewelryCollections: JEWELRY_COLLECTIONS,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
