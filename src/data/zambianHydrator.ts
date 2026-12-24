import type {
  GemColorIntensity,
  GemQualityTier,
  GemstoneItem,
  GemstoneShape,
  JewelryPiece,
} from './catalog.ts';
import type { CompactGemTuple, CompactRingTuple } from './zambianFeatured.ts';

const ALLOWED_SHAPES = new Set<GemstoneShape>([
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

function toGemShape(raw: string): GemstoneShape {
  return ALLOWED_SHAPES.has(raw as GemstoneShape) ? (raw as GemstoneShape) : 'Emerald Cut';
}

function toColorIntensity(raw: string): GemColorIntensity {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('deep') || lower.includes('dark')) return 'Deep';
  if (lower.includes('vivid')) return 'Vivid';
  if (lower.includes('intense')) return 'Intense';
  if (lower.includes('light') || lower.includes('faint') || lower.includes('soft')) return 'Soft';
  return 'Medium';
}

function toQualityTier(price: number, clarity: string, intensity: string): GemQualityTier {
  const c = clarity.toLowerCase();
  const i = intensity.toLowerCase();
  if (price >= 25000 || (i.includes('vivid') && c.includes('very very'))) return 4;
  if (price >= 10000 || i.includes('vivid') || c.includes('very very')) return 3;
  if (price >= 3500 || i.includes('intense')) return 2;
  if (price >= 1200) return 1;
  return 0;
}

function toSwatchColors(intensity: GemColorIntensity): { primary: string; secondary: string } {
  switch (intensity) {
    case 'Deep':
      return { primary: '#03543F', secondary: '#10B981' };
    case 'Vivid':
      return { primary: '#047857', secondary: '#34D399' };
    case 'Intense':
      return { primary: '#059669', secondary: '#6EE7B7' };
    case 'Soft':
      return { primary: '#10B981', secondary: '#A7F3D0' };
    default:
      return { primary: '#065F46', secondary: '#34D399' };
  }
}

export function hydrateGemstoneTuple(t: CompactGemTuple, index: number): GemstoneItem {
  const [
    id,
    carat,
    shapeRaw,
    rawShape,
    cut,
    intensityRaw,
    clarity,
    length,
    width,
    height,
    price,
    origPrice,
    untreatedFlag,
    imageUrl,
  ] = t;

  const shape = toGemShape(shapeRaw);
  const colorIntensity = toColorIntensity(intensityRaw);
  const swatch = toSwatchColors(colorIntensity);
  const untreated = untreatedFlag === 1;
  const dims =
    length > 0 && width > 0 && height > 0
      ? `${length.toFixed(2)} × ${width.toFixed(2)} × ${height.toFixed(2)} mm`
      : 'Certified Calibrated';
  const lwRatio = width > 0 && length > 0 ? Number((length / width).toFixed(2)) : undefined;
  const treatment: GemstoneItem['treatment'] = untreated ? 'None' : 'Minor Oil';
  const displayShape = rawShape || shape;

  return {
    id,
    sku: id,
    title: `${carat.toFixed(2)} ct ${displayShape} Zambian Emerald`,
    type: 'Emerald',
    variety: `Natural Zambian Emerald · ${displayShape}`,
    carat,
    shape,
    rawShape: displayShape,
    origin: 'Zambia',
    colorGrade: `${intensityRaw || 'Vivid'} Green`,
    clarity: clarity || 'Eye Clean',
    cutGrade: cut || displayShape,
    dimensionsMm: dims,
    treatment,
    certification: 'GIA',
    certificateNumber: `ZMB-${id}`,
    price,
    originalPrice: origPrice > price ? origPrice : undefined,
    imageUrl,
    swatchColor: swatch.primary,
    secondaryColor: swatch.secondary,
    featured: index < 24,
    inStock: true,
    gemstoneOriginType: untreated ? 'Original Untreated' : 'Natural Certified',
    lwRatio,
    polish: 'Excellent',
    symmetry: 'Excellent',
    fluorescence: 'None',
    quickShip: true,
    qualityTier: toQualityTier(price, clarity, intensityRaw),
    colorIntensity,
    pairAvailable: false,
    description: `Certified natural ${carat.toFixed(2)} ct ${displayShape} Zambian Emerald (ID: ${id}) featuring ${
      intensityRaw ? intensityRaw.toLowerCase() : 'vivid'
    } green color, ${clarity.toLowerCase()} clarity, and exact ${dims} proportions.${
      untreated ? ' Untreated no-oil natural specimen.' : ''
    }`,
  };
}

export function hydrateRingTuple(t: CompactRingTuple, index: number): JewelryPiece {
  const [
    id,
    carat,
    shapeRaw,
    rawShape,
    cut,
    metalName,
    ringSize,
    enhancement,
    length,
    width,
    height,
    price,
    origPrice,
    discountPct,
    imageUrl,
    extraImgs,
  ] = t;

  const shape = toGemShape(shapeRaw);
  const displayShape = rawShape || shape;
  const dims =
    length > 0 && width > 0 && height > 0
      ? `${length.toFixed(2)} × ${width.toFixed(2)} × ${height.toFixed(2)} mm`
      : 'Custom Calibrated';
  const readyToShip = !id.startsWith('JS');
  const collection: JewelryPiece['collection'] =
    price >= 20000
      ? 'High Jewelry'
      : metalName.toLowerCase().includes('platinum')
        ? 'Bridal'
        : index < 40
          ? 'Lumen'
          : 'Essentials';

  return {
    id,
    sku: id,
    title: `${carat.toFixed(2)} ct ${displayShape} Zambian Emerald Ring`,
    category: 'Engagement Rings',
    collection,
    primaryGem: `${carat.toFixed(2)} ct ${displayShape} Zambian Emerald`,
    metalLabel: metalName,
    caratTotal: carat,
    price,
    originalPrice: origPrice > price ? origPrice : undefined,
    discountPct: discountPct > 0 ? discountPct : undefined,
    ringSize,
    shape,
    rawShape: displayShape,
    dimensionsMm: dims,
    enhancement,
    origin: 'Zambia',
    readyToShip,
    imageUrl,
    galleryImages: [imageUrl, ...(Array.isArray(extraImgs) ? extraImgs : [])],
    accentHex: '#047857',
    description: `Natural certified ${carat.toFixed(2)} ct ${displayShape} Zambian Emerald Ring (ID: ${id}) handcrafted in ${metalName}, US Ring Size ${ringSize}, with ${cut} center stone (${dims}).`,
    details: [
      `Product ID / SKU: ${id}`,
      `Center Gemstone: ${carat.toFixed(2)} ct Natural Zambian Emerald (${displayShape})`,
      `Precious Metal: ${metalName}`,
      `Ring Size: US ${ringSize} (Complimentary resizing available)`,
      `Stone Measurements: ${dims}`,
      `Origin & Enhancement: Zambia · ${enhancement}`,
    ],
  };
}
