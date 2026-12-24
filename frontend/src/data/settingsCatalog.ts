import type { GemstoneShape } from './catalog';

export type SettingKind = 'ring' | 'pendant' | 'bracelet';

export type SettingMetalKey =
  | '14k-white'
  | '14k-yellow'
  | '14k-rose'
  | '18k-white'
  | '18k-yellow'
  | '18k-rose'
  | 'platinum';

export type ProngStyleKey = 'CLASSIC' | 'PETITE_CLAW' | 'V_TIP' | 'DOUBLE_CLAW' | 'BEZEL';

export type ChainLengthOption = '16 inches' | '18 inches' | '20 inches' | '22 inches';
export type ChainWidthOption = '1.0 mm' | '1.2 mm' | '1.5 mm';
export type BraceletLengthOption = '6.5 inches' | '7.0 inches' | '7.5 inches' | '8.0 inches';

export interface SettingMetalInfo {
  key: SettingMetalKey;
  code: number;
  label: string;
  shortLabel: string;
  priceDelta: number;
  swatchHex: string;
  highlightHex: string;
  strokeHex: string;
}

export const SETTING_METALS: SettingMetalInfo[] = [
  {
    key: '14k-white',
    code: 2,
    label: '14K White Gold',
    shortLabel: '14K White',
    priceDelta: 0,
    swatchHex: '#E5E7EB',
    highlightHex: '#FFFFFF',
    strokeHex: '#8E949E',
  },
  {
    key: '14k-yellow',
    code: 1,
    label: '14K Yellow Gold',
    shortLabel: '14K Yellow',
    priceDelta: 0,
    swatchHex: '#E0C178',
    highlightHex: '#FFF5D6',
    strokeHex: '#9E7D3B',
  },
  {
    key: '14k-rose',
    code: 3,
    label: '14K Rose Gold',
    shortLabel: '14K Rose',
    priceDelta: 0,
    swatchHex: '#E7B9A8',
    highlightHex: '#FFF0EA',
    strokeHex: '#A86F5B',
  },
  {
    key: '18k-white',
    code: 5,
    label: '18K White Gold',
    shortLabel: '18K White',
    priceDelta: 220,
    swatchHex: '#DFE3EA',
    highlightHex: '#FFFFFF',
    strokeHex: '#7D8490',
  },
  {
    key: '18k-yellow',
    code: 4,
    label: '18K Yellow Gold',
    shortLabel: '18K Yellow',
    priceDelta: 220,
    swatchHex: '#D8B35C',
    highlightHex: '#FFF1C2',
    strokeHex: '#8F6F2C',
  },
  {
    key: '18k-rose',
    code: 6,
    label: '18K Rose Gold',
    shortLabel: '18K Rose',
    priceDelta: 220,
    swatchHex: '#DFAC98',
    highlightHex: '#FFEBE3',
    strokeHex: '#9B624E',
  },
  {
    key: 'platinum',
    code: 7,
    label: 'Platinum 950',
    shortLabel: 'Platinum',
    priceDelta: 460,
    swatchHex: '#D5DAE2',
    highlightHex: '#F9FAFB',
    strokeHex: '#6E7582',
  },
];

export const SETTING_METAL_MAP: Record<SettingMetalKey, SettingMetalInfo> = SETTING_METALS.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<SettingMetalKey, SettingMetalInfo>,
);

export const PRONG_STYLES: { key: ProngStyleKey; label: string; desc: string }[] = [
  { key: 'CLASSIC', label: 'Classic', desc: 'Balanced rounded prongs with open light basket' },
  { key: 'PETITE_CLAW', label: 'Petite Claw', desc: 'Refined tapered tips highlighting gem silhouette' },
  { key: 'V_TIP', label: 'V-Tip Protective', desc: 'Protective chevron point for pear, heart & marquise' },
  { key: 'DOUBLE_CLAW', label: 'Double Claw', desc: 'Couture twin prongs for commanding center stones' },
  { key: 'BEZEL', label: 'Full Bezel', desc: 'Smooth continuous metal rim for daily protection' },
];

export const CHAIN_LENGTHS: { value: ChainLengthOption; priceDelta: number }[] = [
  { value: '16 inches', priceDelta: 0 },
  { value: '18 inches', priceDelta: 45 },
  { value: '20 inches', priceDelta: 95 },
  { value: '22 inches', priceDelta: 145 },
];

export const CHAIN_WIDTHS: { value: ChainWidthOption; label: string; priceDelta: number }[] = [
  { value: '1.0 mm', label: '1.0 mm (Fine Cable)', priceDelta: 0 },
  { value: '1.2 mm', label: '1.2 mm (Classic Cable)', priceDelta: 75 },
  { value: '1.5 mm', label: '1.5 mm (Heavy Wheat)', priceDelta: 160 },
];

export const BRACELET_LENGTHS: { value: BraceletLengthOption; priceDelta: number }[] = [
  { value: '6.5 inches', priceDelta: 0 },
  { value: '7.0 inches', priceDelta: 0 },
  { value: '7.5 inches', priceDelta: 85 },
  { value: '8.0 inches', priceDelta: 165 },
];

export type JewelrySettingStyle =
  | 'Solitaire'
  | 'Halo'
  | 'Three-Stone'
  | 'Pavé'
  | 'Bezel'
  | 'Vintage'
  | 'Split-Shank'
  | 'Drop Bail'
  | 'Tennis'
  | 'Station';

export interface JewelrySettingItem {
  id: string;
  sku: string;
  kind: SettingKind;
  title: string;
  style: JewelrySettingStyle;
  basePrice: number;
  sideCaratWeight: number;
  diamondQuality?: string;
  bandWidthMm?: number;
  defaultProng: ProngStyleKey;
  compatibleShapes: GemstoneShape[];
  featured?: boolean;
  craftDays: string;
  description: string;
}

const ALL_SHAPES: GemstoneShape[] = [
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
];

export const RING_SETTING_CATALOG: JewelrySettingItem[] = [
  {
    id: 'r-solitaire-whisper',
    sku: 'R20412',
    kind: 'ring',
    title: 'Classic Solitaire Cathedral Ring Setting',
    style: 'Solitaire',
    basePrice: 890,
    sideCaratWeight: 0,
    bandWidthMm: 1.9,
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '7–10 business days',
    description:
      'Timeless cathedral solitaire with an open gallery engineered to showcase your chosen gemstone from every angle with maximum brilliance.',
  },
  {
    id: 'r-pave-french',
    sku: 'R20845',
    kind: 'ring',
    title: 'French-Cut Micro-Pavé Diamond Ring Setting',
    style: 'Pavé',
    basePrice: 1490,
    sideCaratWeight: 0.36,
    diamondQuality: 'F-G / VS',
    bandWidthMm: 2.0,
    defaultProng: 'PETITE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '8–12 business days',
    description:
      'Delicate hand-set French-cut natural diamonds line three-quarters of the slender band, drawing light straight into your center stone.',
  },
  {
    id: 'r-royal-halo',
    sku: 'R21108',
    kind: 'ring',
    title: 'Scalloped Diamond Halo Ring Setting',
    style: 'Halo',
    basePrice: 1980,
    sideCaratWeight: 0.54,
    diamondQuality: 'F-G / VS',
    bandWidthMm: 2.1,
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '10–14 business days',
    description:
      'A custom-contoured diamond halo milled to the exact millimeter girdle of your gemstone, paired with a luminous diamond-accented shank.',
  },
  {
    id: 'r-three-stone-baguette',
    sku: 'R21490',
    kind: 'ring',
    title: 'Tapered Baguette Three-Stone Ring Setting',
    style: 'Three-Stone',
    basePrice: 2250,
    sideCaratWeight: 0.45,
    diamondQuality: 'F-G / VVS-VS',
    bandWidthMm: 2.2,
    defaultProng: 'DOUBLE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '10–14 business days',
    description:
      'Architectural high-jewelry mounting flanked by crisp step-cut tapered baguette diamonds for regal red-carpet presence.',
  },
  {
    id: 'r-split-shank-pave',
    sku: 'R21820',
    kind: 'ring',
    title: 'Split-Shank Diamond Pavé Ring Setting',
    style: 'Split-Shank',
    basePrice: 1840,
    sideCaratWeight: 0.48,
    diamondQuality: 'F-G / VS',
    bandWidthMm: 2.4,
    defaultProng: 'PETITE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '10–14 business days',
    description:
      'Gracefully diverging pavé diamond arms frame the center gemstone with balanced architectural lift and shimmering dimension.',
  },
  {
    id: 'r-bezel-modern',
    sku: 'R22035',
    kind: 'ring',
    title: 'Architectural Full Bezel Ring Setting',
    style: 'Bezel',
    basePrice: 1150,
    sideCaratWeight: 0,
    bandWidthMm: 2.3,
    defaultProng: 'BEZEL',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '8–10 business days',
    description:
      'Sleek hand-burnished bezel rim protects emerald and colored gemstone edges for smooth snag-free everyday elegance.',
  },
  {
    id: 'r-vintage-milgrain',
    sku: 'R22410',
    kind: 'ring',
    title: 'Heirloom Vintage Milgrain Halo Ring Setting',
    style: 'Vintage',
    basePrice: 2140,
    sideCaratWeight: 0.52,
    diamondQuality: 'F-G / VS',
    bandWidthMm: 2.2,
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '12–15 business days',
    description:
      'Inspired by Art Deco gallery craftsmanship with hand-beaded milgrain edges, filigree under-gallery, and brilliant melee diamonds.',
  },
  {
    id: 'r-three-stone-trillion',
    sku: 'R22764',
    kind: 'ring',
    title: 'Trillion Diamond Three-Stone Ring Setting',
    style: 'Three-Stone',
    basePrice: 2490,
    sideCaratWeight: 0.62,
    diamondQuality: 'F-G / VS',
    bandWidthMm: 2.1,
    defaultProng: 'V_TIP',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '10–14 business days',
    description:
      'Matched triangular trillion side diamonds amplify your center stone’s saturation with sharp geometric fire.',
  },
  {
    id: 'r-double-halo',
    sku: 'R23102',
    kind: 'ring',
    title: 'Sovereign Double Diamond Halo Ring Setting',
    style: 'Halo',
    basePrice: 2680,
    sideCaratWeight: 0.86,
    diamondQuality: 'F-G / VS',
    bandWidthMm: 2.3,
    defaultProng: 'DOUBLE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '12–16 business days',
    description:
      'Dual concentric halos of F-G VS natural diamonds create dramatic couture presence around your hand-selected center stone.',
  },
  {
    id: 'r-solitaire-hidden-halo',
    sku: 'R23519',
    kind: 'ring',
    title: 'Hidden Halo Knife-Edge Solitaire Setting',
    style: 'Solitaire',
    basePrice: 1290,
    sideCaratWeight: 0.14,
    diamondQuality: 'F-G / VS',
    bandWidthMm: 1.8,
    defaultProng: 'PETITE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '8–12 business days',
    description:
      'Clean knife-edge solitaire from above revealing a secret sparkling diamond collar wrapped underneath the gemstone gallery.',
  },
];

export const PENDANT_SETTING_CATALOG: JewelrySettingItem[] = [
  {
    id: 'p-solitaire-classic',
    sku: 'P30428',
    kind: 'pendant',
    title: 'Solitaire Pendant Setting with Classic Bail',
    style: 'Solitaire',
    basePrice: 540,
    sideCaratWeight: 0,
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '5–8 business days',
    description:
      'Our signature minimalist solitaire basket pendant suspended from a polished tapered bail—crafted to let your certified gemstone take center stage.',
  },
  {
    id: 'p-halo-diamond',
    sku: 'P30812',
    kind: 'pendant',
    title: 'Diamond Halo Pendant Setting',
    style: 'Halo',
    basePrice: 1180,
    sideCaratWeight: 0.32,
    diamondQuality: 'F-G / VS',
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '7–10 business days',
    description:
      'Custom-fitted halo of F-G VS round brilliant diamonds frames your gemstone with effortless radiance against the collarbone.',
  },
  {
    id: 'p-pave-bail-drop',
    sku: 'P31094',
    kind: 'pendant',
    title: 'Diamond Pavé Bail Solitaire Pendant Setting',
    style: 'Drop Bail',
    basePrice: 820,
    sideCaratWeight: 0.16,
    diamondQuality: 'F-G / VS',
    defaultProng: 'PETITE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '6–9 business days',
    description:
      'Clean prong-set centerpiece accented by a shimmering graduated diamond bail that catches light with every movement.',
  },
  {
    id: 'p-bezel-floating',
    sku: 'P31420',
    kind: 'pendant',
    title: 'Floating Full Bezel Pendant Setting',
    style: 'Bezel',
    basePrice: 690,
    sideCaratWeight: 0,
    defaultProng: 'BEZEL',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '5–8 business days',
    description:
      'Modern low-profile bezel frame with integrated chain loops keeps your gemstone resting flush and centered all day.',
  },
  {
    id: 'p-three-stone-drop',
    sku: 'P31805',
    kind: 'pendant',
    title: 'Graduated Diamond Drop Pendant Setting',
    style: 'Three-Stone',
    basePrice: 1340,
    sideCaratWeight: 0.28,
    diamondQuality: 'F-G / VS',
    defaultProng: 'V_TIP',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '8–12 business days',
    description:
      'Two vertically articulated brilliant diamonds cascade into your selected center gemstone for graceful evening elongation.',
  },
  {
    id: 'p-vintage-halo',
    sku: 'P32150',
    kind: 'pendant',
    title: 'Vintage Milgrain Royal Halo Pendant Setting',
    style: 'Vintage',
    basePrice: 1460,
    sideCaratWeight: 0.42,
    diamondQuality: 'F-G / VS',
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '10–12 business days',
    description:
      'Heirloom gallery pendant showcasing delicate milgrain halo framing and a diamond-set trefoil bail.',
  },
  {
    id: 'p-split-bail-v',
    sku: 'P32488',
    kind: 'pendant',
    title: 'Rabbit-Ear Split Bail Solitaire Pendant Setting',
    style: 'Solitaire',
    basePrice: 610,
    sideCaratWeight: 0,
    defaultProng: 'PETITE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '5–8 business days',
    description:
      'Sculptural twin hidden bail arches allow the chain to glide seamlessly behind the stone for a pure floating look.',
  },
  {
    id: 'p-double-halo-gala',
    sku: 'P32910',
    kind: 'pendant',
    title: 'Double Diamond Halo Gala Pendant Setting',
    style: 'Halo',
    basePrice: 1790,
    sideCaratWeight: 0.64,
    diamondQuality: 'F-G / VS',
    defaultProng: 'DOUBLE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '10–14 business days',
    description:
      'High-jewelry twin halo pendant crowned with a micro-pavé bail, engineered for milestone celebrations and collector stones.',
  },
];

export const BRACELET_SETTING_CATALOG: JewelrySettingItem[] = [
  {
    id: 'b-solitaire-station',
    sku: 'B40115',
    kind: 'bracelet',
    title: 'Solitaire Centerpiece Chain Bracelet Setting',
    style: 'Station',
    basePrice: 780,
    sideCaratWeight: 0,
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '6–9 business days',
    description:
      'Refined cable-chain wrist silhouette centering your certified gemstone in a low-profile custom-milled basket.',
  },
  {
    id: 'b-bezel-slider',
    sku: 'B40342',
    kind: 'bracelet',
    title: 'East-West Bezel Solitaire Bracelet Setting',
    style: 'Bezel',
    basePrice: 860,
    sideCaratWeight: 0,
    defaultProng: 'BEZEL',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '6–9 business days',
    description:
      'Contemporary full-bezel horizontal mounting designed to lie smoothly along the wrist for everyday luxury layering.',
  },
  {
    id: 'b-halo-chain',
    sku: 'B40680',
    kind: 'bracelet',
    title: 'Diamond Halo Centerpiece Bracelet Setting',
    style: 'Halo',
    basePrice: 1420,
    sideCaratWeight: 0.34,
    diamondQuality: 'F-G / VS',
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '8–12 business days',
    description:
      'Brilliant round diamond halo encircles your selected stone on a supple double-link precious metal chain.',
  },
  {
    id: 'b-tennis-center',
    sku: 'B40990',
    kind: 'bracelet',
    title: 'Diamond Tennis Centerpiece Bracelet Setting',
    style: 'Tennis',
    basePrice: 2890,
    sideCaratWeight: 1.85,
    diamondQuality: 'F-G / VS',
    defaultProng: 'DOUBLE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: true,
    craftDays: '12–16 business days',
    description:
      'Continuous line of articulated F-G VS diamonds culminating in your hand-selected natural gemstone at center.',
  },
  {
    id: 'b-bangle-pave',
    sku: 'B41240',
    kind: 'bracelet',
    title: 'Hinged Pavé Cuff Bangle Setting',
    style: 'Pavé',
    basePrice: 2150,
    sideCaratWeight: 0.65,
    diamondQuality: 'F-G / VS',
    defaultProng: 'PETITE_CLAW',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '10–14 business days',
    description:
      'Sculpted oval hinged bangle accented with micro-pavé shoulders and a secure double-safety clasp.',
  },
  {
    id: 'b-three-stone-station',
    sku: 'B41510',
    kind: 'bracelet',
    title: 'Three-Stone Diamond Station Bracelet Setting',
    style: 'Three-Stone',
    basePrice: 1380,
    sideCaratWeight: 0.38,
    diamondQuality: 'F-G / VS',
    defaultProng: 'CLASSIC',
    compatibleShapes: ALL_SHAPES,
    featured: false,
    craftDays: '8–12 business days',
    description:
      'Matched round bezel-set side diamonds flank your centerpiece gemstone along a graceful tailored wrist chain.',
  },
];

export function getSettingsByKind(kind: SettingKind): JewelrySettingItem[] {
  if (kind === 'pendant') return PENDANT_SETTING_CATALOG;
  if (kind === 'bracelet') return BRACELET_SETTING_CATALOG;
  return RING_SETTING_CATALOG;
}

export function findSettingById(id: string): JewelrySettingItem | undefined {
  return (
    RING_SETTING_CATALOG.find((s) => s.id === id) ||
    PENDANT_SETTING_CATALOG.find((s) => s.id === id) ||
    BRACELET_SETTING_CATALOG.find((s) => s.id === id)
  );
}
