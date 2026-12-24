import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  GEMSTONES,
  RING_SETTINGS,
  JEWELRY_COLLECTIONS,
  METAL_META,
  type MetalKey,
} from '../data/catalog';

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

const ALLOWED_CATEGORIES = new Set([
  'Engagement Rings',
  'Wedding Bands',
  'Necklaces',
  'Earrings',
  'Bracelets',
]);

const ALLOWED_SORTS = new Set([
  'featured',
  'price-asc',
  'price-desc',
  'carat-desc',
  'carat-asc',
]);

function parseSafeNumber(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
}

@Injectable()
export class GemstonesService {
  findGemstones(query: Record<string, unknown>) {
    const {
      type,
      shape,
      origin,
      certification,
      unheated,
      diamondOrigin,
      minPrice,
      maxPrice,
      minCarat,
      maxCarat,
      search,
      sort,
    } = query;

    let results = [...GEMSTONES];

    if (typeof type === 'string' && type !== 'All' && ALLOWED_TYPES.has(type)) {
      results = results.filter((g) => g.type === type);
    }

    if (
      typeof diamondOrigin === 'string' &&
      (diamondOrigin === 'Natural' ||
        diamondOrigin === 'Lab-Grown' ||
        diamondOrigin === 'Original Type IIa' ||
        diamondOrigin === 'Fancy Color')
    ) {
      results = results.filter((g) => (g.diamondOrigin ?? 'Natural') === diamondOrigin);
    }

    if (typeof shape === 'string' && shape !== 'All' && ALLOWED_SHAPES.has(shape)) {
      results = results.filter((g) => g.shape === shape);
    }

    if (typeof origin === 'string' && origin !== 'All' && origin.length <= 60) {
      const normalizedOrigin = origin.toLowerCase();
      results = results.filter((g) => g.origin.toLowerCase().includes(normalizedOrigin));
    }

    if (
      typeof certification === 'string' &&
      certification !== 'All' &&
      ALLOWED_CERTS.has(certification)
    ) {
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

    const parsedMinCarat = parseSafeNumber(minCarat, 0, 50);
    if (parsedMinCarat !== null) {
      results = results.filter((g) => g.carat >= parsedMinCarat);
    }

    const parsedMaxCarat = parseSafeNumber(maxCarat, 0, 50);
    if (parsedMaxCarat !== null) {
      results = results.filter((g) => g.carat <= parsedMaxCarat);
    }

    if (typeof search === 'string' && search.trim().length > 0 && search.length <= 100) {
      const needle = search.trim().toLowerCase();
      results = results.filter(
        (g) =>
          g.title.toLowerCase().includes(needle) ||
          g.type.toLowerCase().includes(needle) ||
          g.origin.toLowerCase().includes(needle) ||
          g.sku.toLowerCase().includes(needle) ||
          g.colorGrade.toLowerCase().includes(needle),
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
        results.sort((a, b) => Number(b.featured) - Number(a.featured) || b.price - a.price);
        break;
    }

    return {
      items: results,
      total: results.length,
    };
  }

  findGemstoneById(id: string) {
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
      throw new BadRequestException({ error: 'Invalid gemstone identifier.' });
    }
    const stone = GEMSTONES.find((g) => g.id === id);
    if (!stone) {
      throw new NotFoundException({ error: 'Gemstone not found.' });
    }
    return stone;
  }

  findSettings(shape?: string) {
    const normalized = typeof shape === 'string' ? shape : 'All';
    const items =
      normalized !== 'All' && ALLOWED_SHAPES.has(normalized)
        ? RING_SETTINGS.filter((s) => s.compatibleShapes.includes(normalized as never))
        : RING_SETTINGS;
    return { items, total: items.length };
  }

  findCollections(category?: string) {
    const normalized = typeof category === 'string' ? category : 'All';
    const items =
      normalized !== 'All' && ALLOWED_CATEGORIES.has(normalized)
        ? JEWELRY_COLLECTIONS.filter((item) => item.category === normalized)
        : JEWELRY_COLLECTIONS;
    return { items, total: items.length };
  }

  createRingQuote(body: Record<string, unknown> = {}) {
    const gemstoneId = typeof body.gemstoneId === 'string' ? body.gemstoneId : '';
    const settingId = typeof body.settingId === 'string' ? body.settingId : '';
    const metal = typeof body.metal === 'string' ? (body.metal as MetalKey) : '18k-yellow';
    const engraving = typeof body.engraving === 'string' ? body.engraving.trim().slice(0, 24) : '';

    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(gemstoneId) || !/^[a-zA-Z0-9_-]{1,64}$/.test(settingId)) {
      throw new BadRequestException({ error: 'Valid gemstoneId and settingId are required.' });
    }

    if (!Object.prototype.hasOwnProperty.call(METAL_META, metal)) {
      throw new BadRequestException({ error: 'Unsupported metal selection.' });
    }

    const gemstone = GEMSTONES.find((g) => g.id === gemstoneId);
    const setting = RING_SETTINGS.find((s) => s.id === settingId);

    if (!gemstone || !setting) {
      throw new NotFoundException({ error: 'Selected gemstone or setting was not found.' });
    }

    const metalMeta = METAL_META[metal];
    const settingTotal = setting.basePrice + metalMeta.priceDelta;
    const engravingFee = 0;
    const totalPrice = gemstone.price + settingTotal + engravingFee;

    return {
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
    };
  }
}
