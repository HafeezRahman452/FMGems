import { FEATURED_EMERALD_TUPLES, FEATURED_RING_TUPLES } from './zambianFeatured.ts';
import { hydrateGemstoneTuple, hydrateRingTuple } from './zambianHydrator.ts';

export type GemstoneType =
  | 'Blue Sapphire'
  | 'Ruby'
  | 'Emerald'
  | 'Padparadscha'
  | 'Paraiba Tourmaline'
  | 'Alexandrite'
  | 'Tanzanite'
  | 'Aquamarine'
  | 'Yellow Sapphire'
  | 'Peridot'
  | 'Diamond';

export type GemstoneShape =
  | 'Oval'
  | 'Cushion'
  | 'Emerald Cut'
  | 'Round'
  | 'Pear'
  | 'Heart'
  | 'Radiant'
  | 'Princess'
  | 'Marquise'
  | 'Asscher';

export type LabCertification = 'GIA' | 'IGI' | 'AGL' | 'Gübelin';

export type MetalKey = '18k-yellow' | '18k-white' | '18k-rose' | 'platinum';

export type DiamondColorLetter = 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J';
export type DiamondClarityCode = 'FL' | 'IF' | 'VVS1' | 'VVS2' | 'VS1' | 'VS2' | 'SI1';

export type DiamondOriginType = 'Natural' | 'Lab-Grown' | 'Original Type IIa' | 'Fancy Color';
export type GemstoneOriginType = 'Original Untreated' | 'Natural Certified' | 'Lab-Created';

export type GemQualityTier = 0 | 1 | 2 | 3 | 4;
export type GemColorIntensity = 'Soft' | 'Medium' | 'Intense' | 'Vivid' | 'Deep';
export type ProductAvailabilityStatus = 'available' | 'unavailable' | 'upcoming';

export interface GemstoneItem {
  id: string;
  sku: string;
  title: string;
  type: GemstoneType;
  variety: string;
  carat: number;
  shape: GemstoneShape;
  rawShape?: string;
  origin: string;
  colorGrade: string;
  clarity: string;
  cutGrade: string;
  dimensionsMm: string;
  treatment: 'Unheated' | 'Heated' | 'Minor Oil' | 'None';
  certification: LabCertification;
  certificateNumber: string;
  price: number;
  originalPrice?: number;
  discountPct?: number;
  offerLabel?: string;
  availability?: ProductAvailabilityStatus;
  launchDate?: string;
  isCustomProduct?: boolean;
  imageUrl?: string;
  swatchColor: string;
  secondaryColor: string;
  featured: boolean;
  inStock: boolean;
  description: string;
  diamondOrigin?: DiamondOriginType;
  gemstoneOriginType?: GemstoneOriginType;
  colorLetter?: DiamondColorLetter;
  clarityCode?: DiamondClarityCode;
  lwRatio?: number;
  depthPct?: number;
  tablePct?: number;
  polish?: 'Ideal' | 'Excellent' | 'Very Good';
  symmetry?: 'Ideal' | 'Excellent' | 'Very Good';
  fluorescence?: 'None' | 'Faint' | 'Medium';
  quickShip?: boolean;
  qualityTier?: GemQualityTier;
  colorIntensity?: GemColorIntensity;
  pairAvailable?: boolean;
}

export interface RingSetting {
  id: string;
  sku: string;
  title: string;
  collection: 'Essential' | 'Majestic' | 'Nature' | 'Architectural';
  style: 'Solitaire' | 'Halo' | 'Three-Stone' | 'Pavé' | 'Bezel';
  basePrice: number;
  sideCaratWeight: number;
  bandWidthMm: number;
  compatibleShapes: GemstoneShape[];
  description: string;
  metalOptions: {
    key: MetalKey;
    label: string;
    priceDelta: number;
    swatchHex: string;
    strokeHex: string;
  }[];
}

export type JewelryCategory =
  | 'Engagement Rings'
  | 'Wedding Bands'
  | 'Necklaces'
  | 'Earrings'
  | 'Bracelets';

export interface JewelryPiece {
  id: string;
  sku: string;
  title: string;
  category: JewelryCategory;
  collection: 'Lumen' | 'High Jewelry' | 'Essentials' | 'Bridal';
  primaryGem: string;
  metalLabel: string;
  caratTotal: number;
  price: number;
  originalPrice?: number;
  discountPct?: number;
  offerLabel?: string;
  availability?: ProductAvailabilityStatus;
  launchDate?: string;
  isCustomProduct?: boolean;
  ringSize?: number;
  shape?: GemstoneShape;
  rawShape?: string;
  dimensionsMm?: string;
  enhancement?: string;
  origin?: string;
  readyToShip: boolean;
  imageUrl: string;
  galleryImages?: string[];
  accentHex: string;
  description: string;
  details: string[];
}

/* ============================================================================
 * PURE ZAMBIAN EMERALD PHOTOGRAPHY ASSETS
 * ============================================================================ */
export const HERO_IMAGE = '/images/hero_zambian_emerald_suite.jpg';
export const HERO_EMERALD_VAULT = '/images/hero_zambian_emerald_vault.jpg';
export const ATELIER_IMAGE = '/src/assets/images/bespoke_ring_craft_1797183671136.jpg';
export const FILM_EMERALD_IMAGE = '/src/assets/images/film_emerald_showcase_1797211182126.jpg';
export const FILM_SAPPHIRE_IMAGE = '/images/hero_emerald_model_glamour.jpg';
export const FILM_RUBY_IMAGE = '/images/hero_zambian_emerald_vault.jpg';

export const IMG_EMERALD = '/src/assets/images/gem_colombian_emerald_1797183667257.jpg';
export const IMG_SAPPHIRE = '/images/hero_zambian_emerald_vault.jpg';
export const IMG_RUBY = '/src/assets/images/film_emerald_showcase_1797211182126.jpg';
export const IMG_PADPARADSCHA = '/src/assets/images/gem_colombian_emerald_1797183667257.jpg';

export const BRIDAL_SOLITAIRE_IMAGE = '/src/assets/images/bridal_emerald_ring_1797316978184.jpg';
export const BRIDAL_EMERALD_HALO_IMAGE = '/src/assets/images/bridal_emerald_halo_diamond_1797316978330.jpg';
export const BRIDAL_EMERALD_RING_IMAGE = '/src/assets/images/bridal_emerald_ring_1797316978184.jpg';
export const BRIDAL_RUBY_RING_IMAGE = '/images/hero_zambian_emerald_suite.jpg';
export const BRIDAL_WEDDING_BANDS_IMAGE = '/src/assets/images/bridal_wedding_bands_1797316981872.jpg';
export const BRIDAL_GEMSTONE_BANDS_IMAGE = '/src/assets/images/bridal_gemstone_bands_1797316979755.jpg';

export const DIFF_ENGAGEMENT_COUPLE_IMAGE = '/src/assets/images/diff_engagement_couple_1797317348247.jpg';
export const DIFF_BRIDAL_GUIDES_IMAGE = '/src/assets/images/diff_bridal_guides_1797317350456.jpg';
export const DIFF_CRAFTSMANSHIP_IMAGE = '/src/assets/images/diff_craftsmanship_bench_1797317350223.jpg';
export const DIFF_DIAMOND_GUIDES_IMAGE = '/images/hero_zambian_emerald_vault.jpg';
export const DIFF_THREE_STAR_IMAGE = '/src/assets/images/diff_three_star_promise_1797317351151.jpg';
export const DIFF_BESPOKE_COMMISSION_IMAGE = '/src/assets/images/diff_bespoke_commission_1797317353222.jpg';

export const EMERALD_SILK_BG = '/src/assets/images/bg_emerald_silk_luxury_1797319257818.jpg';
export const JEWEL_EMERALD_PENDANT = '/src/assets/images/jewel_emerald_pendant_dark_1797319259709.jpg';
export const JEWEL_EMERALD_EARRINGS = '/images/zambian_emerald_earrings.jpg';
export const JEWEL_EMERALD_BRACELET = '/images/zambian_emerald_bracelet.jpg';
export const JEWEL_RUBY_STUDS = '/images/zambian_emerald_earrings.jpg';
export const JEWEL_PARAIBA_RING = '/src/assets/images/bridal_emerald_ring_1797316978184.jpg';
export const JEWEL_TANZANITE_RING = '/images/hero_zambian_emerald_suite.jpg';
export const JEWEL_PERIDOT_RING = '/src/assets/images/bridal_emerald_halo_diamond_1797316978330.jpg';

export const METAL_META: Record<
  MetalKey,
  { label: string; shortLabel: string; priceDelta: number; swatchHex: string; strokeHex: string }
> = {
  '18k-yellow': {
    label: '18K Yellow Gold',
    shortLabel: '18K Yellow',
    priceDelta: 0,
    swatchHex: '#D8B76E',
    strokeHex: '#9A7938',
  },
  '18k-white': {
    label: '18K White Gold',
    shortLabel: '18K White',
    priceDelta: 80,
    swatchHex: '#E5E7EB',
    strokeHex: '#8E949E',
  },
  '18k-rose': {
    label: '18K Rose Gold',
    shortLabel: '18K Rose',
    priceDelta: 50,
    swatchHex: '#E1B29F',
    strokeHex: '#A66F5B',
  },
  platinum: {
    label: 'Platinum 950',
    shortLabel: 'Platinum',
    priceDelta: 420,
    swatchHex: '#D8DCE2',
    strokeHex: '#7A818D',
  },
};

/* ============================================================================
 * CERTIFIED ZAMBIAN EMERALDS (FEATURED INITIAL SEED — FULL 2,317 STONES
 * HYDRATED AT RUNTIME FROM /data/zambian-emeralds.json & /api/gemstones)
 * ============================================================================ */
export const GEMSTONES: GemstoneItem[] = FEATURED_EMERALD_TUPLES.map(hydrateGemstoneTuple);

const defaultMetals = Object.entries(METAL_META).map(([key, meta]) => ({
  key: key as MetalKey,
  label: meta.label,
  priceDelta: meta.priceDelta,
  swatchHex: meta.swatchHex,
  strokeHex: meta.strokeHex,
}));

export const RING_SETTINGS: RingSetting[] = [
  {
    id: 'set-classic-solitaire',
    sku: 'ST-ESS101',
    title: 'Kafue Whisper Emerald Solitaire',
    collection: 'Essential',
    style: 'Solitaire',
    basePrice: 1180,
    sideCaratWeight: 0,
    bandWidthMm: 1.8,
    compatibleShapes: ['Oval', 'Cushion', 'Emerald Cut', 'Round', 'Pear', 'Heart', 'Radiant', 'Princess', 'Marquise', 'Asscher'],
    description:
      'Sculpted knife-edge gallery with four hand-finished corner prongs engineered to elevate your Zambian emerald for maximum light entry.',
    metalOptions: defaultMetals,
  },
  {
    id: 'set-cathedral-pave',
    sku: 'ST-ESS204',
    title: 'Cathedral French-Cut Pavé Setting',
    collection: 'Essential',
    style: 'Pavé',
    basePrice: 1750,
    sideCaratWeight: 0.34,
    bandWidthMm: 1.9,
    compatibleShapes: ['Oval', 'Cushion', 'Emerald Cut', 'Round', 'Pear', 'Heart', 'Radiant', 'Princess', 'Marquise', 'Asscher'],
    description:
      'Graceful cathedral shoulders hand-set with F-G VS accent micro-pavé diamonds framing a central Zambian emerald.',
    metalOptions: defaultMetals,
  },
  {
    id: 'set-royal-halo',
    sku: 'ST-MAJ308',
    title: 'Zambezi Scalloped Halo Mounting',
    collection: 'Majestic',
    style: 'Halo',
    basePrice: 2290,
    sideCaratWeight: 0.58,
    bandWidthMm: 2.0,
    compatibleShapes: ['Oval', 'Cushion', 'Emerald Cut', 'Round', 'Pear', 'Heart', 'Radiant', 'Princess', 'Marquise', 'Asscher'],
    description:
      'Custom-contoured scalloped diamond halo tailored to the exact millimeter profile of your chosen Zambian emerald.',
    metalOptions: defaultMetals,
  },
  {
    id: 'set-three-stone',
    sku: 'ST-MAJ412',
    title: 'Kagem Tapered Baguette Three-Stone',
    collection: 'Majestic',
    style: 'Three-Stone',
    basePrice: 2450,
    sideCaratWeight: 0.45,
    bandWidthMm: 2.1,
    compatibleShapes: ['Oval', 'Cushion', 'Emerald Cut', 'Round', 'Radiant', 'Princess', 'Asscher'],
    description:
      'Architectural high-jewelry mounting flanked by matched step-cut tapered baguettes in low-profile platinum or 18K yellow gold baskets.',
    metalOptions: defaultMetals,
  },
  {
    id: 'set-botanical-vine',
    sku: 'ST-NAT506',
    title: 'Botanical Marquise Leaf Band',
    collection: 'Nature',
    style: 'Pavé',
    basePrice: 1920,
    sideCaratWeight: 0.28,
    bandWidthMm: 2.2,
    compatibleShapes: ['Oval', 'Cushion', 'Round', 'Pear', 'Marquise'],
    description:
      'Organic sculpted vine shoulders accented with delicate leaf-set stones inspired by lush Zambian emerald flora.',
    metalOptions: defaultMetals,
  },
  {
    id: 'set-architectural-bezel',
    sku: 'ST-ARC602',
    title: 'Architectural Protective Emerald Bezel',
    collection: 'Architectural',
    style: 'Bezel',
    basePrice: 1490,
    sideCaratWeight: 0,
    bandWidthMm: 2.4,
    compatibleShapes: ['Oval', 'Cushion', 'Emerald Cut', 'Round', 'Radiant', 'Princess', 'Asscher'],
    description:
      'Sleek hand-burnished full bezel frame with an open under-gallery, protecting natural Zambian emeralds for effortless daily luxury.',
    metalOptions: defaultMetals,
  },
];

/* ============================================================================
 * ZAMBIAN EMERALD RINGS (FEATURED INITIAL SEED — FULL 2,691 RINGS
 * HYDRATED AT RUNTIME FROM /data/zambian-rings.json & /api/collections)
 * ============================================================================ */
export const JEWELRY_COLLECTIONS: JewelryPiece[] = FEATURED_RING_TUPLES.map(hydrateRingTuple);
