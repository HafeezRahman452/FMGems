import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  GEMSTONES as FALLBACK_GEMSTONES,
  RING_SETTINGS,
  JEWELRY_COLLECTIONS as FALLBACK_RINGS,
  METAL_META,
  type GemstoneItem,
  type JewelryPiece,
  type MetalKey,
} from './src/data/catalog.ts';
import type { CompactGemTuple, CompactRingTuple } from './src/data/zambianFeatured.ts';
import { hydrateGemstoneTuple, hydrateRingTuple } from './src/data/zambianHydrator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadFullZambianCatalog(): { gemstones: GemstoneItem[]; rings: JewelryPiece[] } {
  const dataDirs = [
    path.resolve(__dirname, 'public', 'data'),
    path.resolve(__dirname, 'dist', 'data'),
  ];
  let gemstones: GemstoneItem[] = FALLBACK_GEMSTONES;
  let rings: JewelryPiece[] = FALLBACK_RINGS;

  for (const dir of dataDirs) {
    const gemPath = path.join(dir, 'zambian-emeralds.json');
    if (fs.existsSync(gemPath)) {
      try {
        const tuples = JSON.parse(fs.readFileSync(gemPath, 'utf8')) as CompactGemTuple[];
        if (Array.isArray(tuples) && tuples.length > 0) {
          gemstones = tuples.map(hydrateGemstoneTuple);
          break;
        }
      } catch (err) {
        console.error('Failed to load zambian-emeralds.json:', err);
      }
    }
  }

  for (const dir of dataDirs) {
    const ringPath = path.join(dir, 'zambian-rings.json');
    if (fs.existsSync(ringPath)) {
      try {
        const tuples = JSON.parse(fs.readFileSync(ringPath, 'utf8')) as CompactRingTuple[];
        if (Array.isArray(tuples) && tuples.length > 0) {
          rings = tuples.map(hydrateRingTuple);
          break;
        }
      } catch (err) {
        console.error('Failed to load zambian-rings.json:', err);
      }
    }
  }

  return { gemstones, rings };
}

const { gemstones: ALL_GEMSTONES, rings: ALL_RINGS } = loadFullZambianCatalog();
const GEMSTONE_BY_ID = new Map(ALL_GEMSTONES.map((g) => [g.id.toLowerCase(), g]));
const RING_BY_ID = new Map(ALL_RINGS.map((r) => [r.id.toLowerCase(), r]));
const RING_METAL_COUNTS = ALL_RINGS.reduce<Record<string, number>>((acc, r) => {
  acc[r.metalLabel] = (acc[r.metalLabel] || 0) + 1;
  return acc;
}, {});

const ALLOWED_TYPES = new Set([
  'Blue Sapphire',
  'Ruby',
  'Emerald',
  'Padparadscha',
  'Paraiba Tourmaline',
  'Alexandrite',
  'Tanzanite',
  'Aquamarine',
  'Yellow Sapphire',
  'Peridot',
  'Diamond',
]);

const ALLOWED_SHAPES = new Set([
  'Oval',
  'Cushion',
  'Emerald Cut',
  'Round',
  'Pear',
  'Heart',
  'Radiant',
  'Princess',
  'Marquise',
  'Asscher',
]);

const ALLOWED_CERTS = new Set(['GIA', 'IGI', 'AGL', 'Gübelin']);
const ALLOWED_SORTS = new Set(['featured', 'price-asc', 'price-desc', 'carat-desc', 'carat-asc']);

function parseSafeNumber(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  if (value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '50kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'gemstone-api',
      counts: {
        zambianEmeralds: ALL_GEMSTONES.length,
        zambianRings: ALL_RINGS.length,
      },
    });
  });

  app.get('/api/gemstones', (req, res) => {
    const {
      type,
      shape,
      origin,
      certification,
      unheated,
      minPrice,
      maxPrice,
      minCarat,
      maxCarat,
      search,
      sort,
      page,
      limit,
    } = req.query;

    let results = [...ALL_GEMSTONES];

    if (typeof type === 'string' && type !== 'All' && ALLOWED_TYPES.has(type)) {
      results = results.filter((g) => g.type === type);
    }

    if (typeof shape === 'string' && shape !== 'All' && ALLOWED_SHAPES.has(shape)) {
      results = results.filter((g) => g.shape === shape);
    }

    if (typeof origin === 'string' && origin !== 'All' && origin.length <= 60) {
      const normalizedOrigin = origin.toLowerCase();
      results = results.filter((g) => g.origin.toLowerCase().includes(normalizedOrigin));
    }

    if (typeof certification === 'string' && certification !== 'All' && ALLOWED_CERTS.has(certification)) {
      results = results.filter((g) => g.certification === certification);
    }

    if (unheated === 'true') {
      results = results.filter((g) => g.treatment === 'Unheated' || g.treatment === 'None');
    }

    const parsedMinPrice = parseSafeNumber(minPrice, 0, 5000000);
    if (parsedMinPrice !== null) {
      results = results.filter((g) => g.price >= parsedMinPrice);
    }

    const parsedMaxPrice = parseSafeNumber(maxPrice, 0, 5000000);
    if (parsedMaxPrice !== null) {
      results = results.filter((g) => g.price <= parsedMaxPrice);
    }

    const parsedMinCarat = parseSafeNumber(minCarat, 0, 100);
    if (parsedMinCarat !== null) {
      results = results.filter((g) => g.carat >= parsedMinCarat);
    }

    const parsedMaxCarat = parseSafeNumber(maxCarat, 0, 100);
    if (parsedMaxCarat !== null) {
      results = results.filter((g) => g.carat <= parsedMaxCarat);
    }

    if (typeof search === 'string' && search.trim().length > 0 && search.length <= 100) {
      const needle = search.trim().toLowerCase();
      results = results.filter(
        (g) =>
          g.id.toLowerCase().includes(needle) ||
          g.sku.toLowerCase().includes(needle) ||
          g.title.toLowerCase().includes(needle) ||
          g.shape.toLowerCase().includes(needle) ||
          (g.rawShape && g.rawShape.toLowerCase().includes(needle)) ||
          g.origin.toLowerCase().includes(needle) ||
          g.colorGrade.toLowerCase().includes(needle) ||
          g.clarity.toLowerCase().includes(needle)
      );
    }

    const sortKey = typeof sort === 'string' && ALLOWED_SORTS.has(sort) ? sort : 'featured';
    switch (sortKey) {
      case 'price-asc':
        results.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        results.sort((a, b) => b.price - a.price);
        break;
      case 'carat-desc':
        results.sort((a, b) => b.carat - a.carat);
        break;
      case 'carat-asc':
        results.sort((a, b) => a.carat - b.carat);
        break;
      default:
        // Preserve official emeralds.com featured ordering
        break;
    }

    const total = results.length;
    const parsedLimit = parseSafeNumber(limit, 1, 200) ?? 36;
    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
    const parsedPage = Math.min(totalPages, parseSafeNumber(page, 1, 10000) ?? 1);
    const start = (parsedPage - 1) * parsedLimit;
    const pagedItems = results.slice(start, start + parsedLimit);

    res.json({
      items: pagedItems,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages,
    });
  });

  app.get('/api/gemstones/:id', (req, res) => {
    const id = req.params.id;
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
      res.status(400).json({ error: 'Invalid gemstone identifier.' });
      return;
    }
    const stone = GEMSTONE_BY_ID.get(id.toLowerCase());
    if (!stone) {
      res.status(404).json({ error: 'Gemstone not found.' });
      return;
    }
    res.json(stone);
  });

  app.get('/api/settings', (req, res) => {
    const shape = typeof req.query.shape === 'string' ? req.query.shape : 'All';
    const items =
      shape !== 'All' && ALLOWED_SHAPES.has(shape)
        ? RING_SETTINGS.filter((s) => s.compatibleShapes.includes(shape as never))
        : RING_SETTINGS;
    res.json({ items, total: items.length });
  });

  app.get('/api/collections', (req, res) => {
    const {
      metal,
      shape,
      minPrice,
      maxPrice,
      minCarat,
      maxCarat,
      onSale,
      search,
      sort,
      page,
      limit,
    } = req.query;

    let results = [...ALL_RINGS];

    if (typeof metal === 'string' && metal !== 'All' && metal.length <= 60) {
      const mNeedle = metal.toLowerCase();
      results = results.filter((r) => r.metalLabel.toLowerCase().includes(mNeedle));
    }

    if (typeof shape === 'string' && shape !== 'All' && ALLOWED_SHAPES.has(shape)) {
      results = results.filter((r) => r.shape === shape);
    }

    if (onSale === 'true') {
      results = results.filter((r) => Boolean(r.originalPrice && r.originalPrice > r.price));
    }

    const parsedMinPrice = parseSafeNumber(minPrice, 0, 5000000);
    if (parsedMinPrice !== null) {
      results = results.filter((r) => r.price >= parsedMinPrice);
    }

    const parsedMaxPrice = parseSafeNumber(maxPrice, 0, 5000000);
    if (parsedMaxPrice !== null) {
      results = results.filter((r) => r.price <= parsedMaxPrice);
    }

    const parsedMinCarat = parseSafeNumber(minCarat, 0, 100);
    if (parsedMinCarat !== null) {
      results = results.filter((r) => r.caratTotal >= parsedMinCarat);
    }

    const parsedMaxCarat = parseSafeNumber(maxCarat, 0, 100);
    if (parsedMaxCarat !== null) {
      results = results.filter((r) => r.caratTotal <= parsedMaxCarat);
    }

    if (typeof search === 'string' && search.trim().length > 0 && search.length <= 100) {
      const needle = search.trim().toLowerCase();
      results = results.filter(
        (r) =>
          r.id.toLowerCase().includes(needle) ||
          r.sku.toLowerCase().includes(needle) ||
          r.title.toLowerCase().includes(needle) ||
          r.metalLabel.toLowerCase().includes(needle) ||
          (r.rawShape && r.rawShape.toLowerCase().includes(needle)) ||
          r.primaryGem.toLowerCase().includes(needle)
      );
    }

    const sortKey = typeof sort === 'string' && ALLOWED_SORTS.has(sort) ? sort : 'featured';
    switch (sortKey) {
      case 'price-asc':
        results.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        results.sort((a, b) => b.price - a.price);
        break;
      case 'carat-desc':
        results.sort((a, b) => b.caratTotal - a.caratTotal);
        break;
      case 'carat-asc':
        results.sort((a, b) => a.caratTotal - b.caratTotal);
        break;
      default:
        // Preserve official emeralds.com featured ordering
        break;
    }

    const total = results.length;
    const parsedLimit = parseSafeNumber(limit, 1, 200) ?? 36;
    const totalPages = Math.max(1, Math.ceil(total / parsedLimit));
    const parsedPage = Math.min(totalPages, parseSafeNumber(page, 1, 10000) ?? 1);
    const start = (parsedPage - 1) * parsedLimit;
    const pagedItems = results.slice(start, start + parsedLimit);

    res.json({
      items: pagedItems,
      total,
      page: parsedPage,
      limit: parsedLimit,
      totalPages,
      metals: RING_METAL_COUNTS,
    });
  });

  app.get('/api/collections/:id', (req, res) => {
    const id = req.params.id;
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
      res.status(400).json({ error: 'Invalid jewelry identifier.' });
      return;
    }
    const piece = RING_BY_ID.get(id.toLowerCase());
    if (!piece) {
      res.status(404).json({ error: 'Ring not found.' });
      return;
    }
    res.json(piece);
  });

  app.post('/api/ring-quote', (req, res) => {
    const body = req.body ?? {};
    const gemstoneId = typeof body.gemstoneId === 'string' ? body.gemstoneId : '';
    const settingId = typeof body.settingId === 'string' ? body.settingId : '';
    const metal = typeof body.metal === 'string' ? (body.metal as MetalKey) : '18k-yellow';
    const engraving = typeof body.engraving === 'string' ? body.engraving.trim().slice(0, 24) : '';

    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(gemstoneId) || !/^[a-zA-Z0-9_-]{1,64}$/.test(settingId)) {
      res.status(400).json({ error: 'Valid gemstoneId and settingId are required.' });
      return;
    }

    if (!Object.prototype.hasOwnProperty.call(METAL_META, metal)) {
      res.status(400).json({ error: 'Unsupported metal selection.' });
      return;
    }

    const gemstone = GEMSTONE_BY_ID.get(gemstoneId.toLowerCase());
    const setting = RING_SETTINGS.find((s) => s.id === settingId);

    if (!gemstone || !setting) {
      res.status(404).json({ error: 'Selected gemstone or setting was not found.' });
      return;
    }

    const metalMeta = METAL_META[metal];
    const settingTotal = setting.basePrice + metalMeta.priceDelta;
    const engravingFee = 0;
    const totalPrice = gemstone.price + settingTotal + engravingFee;

    res.json({
      gemstoneId: gemstone.id,
      settingId: setting.id,
      metal,
      metalLabel: metalMeta.label,
      gemstonePrice: gemstone.price,
      settingPrice: settingTotal,
      engravingFee,
      engraving,
      totalPrice,
      estimatedCraftDays: 10,
      certifiedBy: gemstone.certification,
    });
  });

  // Wishlist REST API (mirrors NestJS WishlistController for live AI Studio runtime)
  type ServerWishlistEntry = {
    id: string;
    userId: string;
    itemType: 'gemstone' | 'jewelry' | 'setting';
    itemId: string;
    title: string;
    subtitle: string;
    price: number;
    imageUrl: string;
    createdAtIso: string;
  };

  const wishlistStore = new Map<string, ServerWishlistEntry[]>();
  const WISHLIST_ID_RE = /^[a-zA-Z0-9_-]{1,64}$/;
  const ALLOWED_WISHLIST_TYPES = new Set(['gemstone', 'jewelry', 'setting']);

  const normalizeWishlistUser = (raw: unknown): string =>
    typeof raw === 'string' && WISHLIST_ID_RE.test(raw.trim()) ? raw.trim() : 'guest';

  const parseWishlistEntry = (body: Record<string, unknown>): ServerWishlistEntry | null => {
    const userId = normalizeWishlistUser(body.userId);
    const itemId = typeof body.itemId === 'string' ? body.itemId.trim() : '';
    const itemType = typeof body.itemType === 'string' ? body.itemType : '';
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 140) : '';
    const subtitle = typeof body.subtitle === 'string' ? body.subtitle.trim().slice(0, 140) : '';
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim().slice(0, 300) : '';
    const price = Number(body.price);

    if (
      !WISHLIST_ID_RE.test(itemId) ||
      !ALLOWED_WISHLIST_TYPES.has(itemType) ||
      !title ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 5000000
    ) {
      return null;
    }

    const prefix = itemType === 'gemstone' ? 'gem' : itemType === 'setting' ? 'set' : 'jwl';
    const id =
      typeof body.id === 'string' && WISHLIST_ID_RE.test(body.id.trim())
        ? body.id.trim()
        : `${prefix}_${itemId}`.slice(0, 64);

    return {
      id,
      userId,
      itemType: itemType as ServerWishlistEntry['itemType'],
      itemId,
      title,
      subtitle,
      price,
      imageUrl,
      createdAtIso: new Date().toISOString(),
    };
  };

  app.get('/api/wishlist', (req, res) => {
    const userId = normalizeWishlistUser(req.query.userId);
    const items = wishlistStore.get(userId) ?? [];
    res.json({ userId, items, total: items.length });
  });

  app.post('/api/wishlist', (req, res) => {
    const entry = parseWishlistEntry((req.body ?? {}) as Record<string, unknown>);
    if (!entry) {
      res.status(400).json({ error: 'Invalid wishlist product payload.' });
      return;
    }
    const current = wishlistStore.get(entry.userId) ?? [];
    const next = [
      entry,
      ...current.filter((w) => w.id !== entry.id && w.itemId !== entry.itemId),
    ].slice(0, 100);
    wishlistStore.set(entry.userId, next);
    res.json({ saved: true, item: entry, items: next, total: next.length });
  });

  app.post('/api/wishlist/toggle', (req, res) => {
    const entry = parseWishlistEntry((req.body ?? {}) as Record<string, unknown>);
    if (!entry) {
      res.status(400).json({ error: 'Invalid wishlist product payload.' });
      return;
    }
    const current = wishlistStore.get(entry.userId) ?? [];
    const exists = current.some((w) => w.id === entry.id || w.itemId === entry.itemId);
    if (exists) {
      const next = current.filter((w) => w.id !== entry.id && w.itemId !== entry.itemId);
      wishlistStore.set(entry.userId, next);
      res.json({ saved: false, item: null, items: next, total: next.length });
      return;
    }
    const next = [entry, ...current].slice(0, 100);
    wishlistStore.set(entry.userId, next);
    res.json({ saved: true, item: entry, items: next, total: next.length });
  });

  app.delete('/api/wishlist/:itemId', (req, res) => {
    const itemId = req.params.itemId;
    if (!WISHLIST_ID_RE.test(itemId)) {
      res.status(400).json({ error: 'Invalid wishlist item identifier.' });
      return;
    }
    const userId = normalizeWishlistUser(req.query.userId);
    const current = wishlistStore.get(userId) ?? [];
    const next = current.filter((w) => w.id !== itemId && w.itemId !== itemId);
    wishlistStore.set(userId, next);
    res.json({ removed: next.length !== current.length, items: next, total: next.length });
  });

  app.delete('/api/wishlist', (req, res) => {
    const userId = normalizeWishlistUser(req.query.userId);
    wishlistStore.set(userId, []);
    res.json({ cleared: true, items: [], total: 0 });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Gemstone server running on http://localhost:${PORT} (${ALL_GEMSTONES.length} Zambian Emeralds, ${ALL_RINGS.length} Zambian Emerald Rings)`
    );
  });
}

startServer();
