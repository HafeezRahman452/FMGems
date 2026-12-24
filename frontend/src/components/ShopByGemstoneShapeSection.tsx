import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, ShoppingCart, X } from 'lucide-react';
import {
  ATELIER_IMAGE,
  BRIDAL_EMERALD_HALO_IMAGE,
  BRIDAL_EMERALD_RING_IMAGE,
  BRIDAL_GEMSTONE_BANDS_IMAGE,
  BRIDAL_RUBY_RING_IMAGE,
  BRIDAL_SOLITAIRE_IMAGE,
  BRIDAL_WEDDING_BANDS_IMAGE,
  DIFF_BESPOKE_COMMISSION_IMAGE,
  DIFF_CRAFTSMANSHIP_IMAGE,
  DIFF_DIAMOND_GUIDES_IMAGE,
  EMERALD_SILK_BG,
  FILM_EMERALD_IMAGE,
  FILM_RUBY_IMAGE,
  FILM_SAPPHIRE_IMAGE,
  HERO_IMAGE,
  IMG_EMERALD,
  IMG_PADPARADSCHA,
  IMG_RUBY,
  IMG_SAPPHIRE,
  JEWEL_EMERALD_PENDANT,
  JEWEL_PARAIBA_RING,
  JEWEL_PERIDOT_RING,
  JEWEL_RUBY_STUDS,
  JEWEL_TANZANITE_RING,
  type GemstoneType,
  type JewelryPiece,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';

interface ShopByGemstoneShapeSectionProps {
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string) => void;
  onBrowseAllShapes: () => void;
}

interface ShowcaseProduct {
  id: string;
  title: string;
  caratLabel: string;
  price: number;
  imageUrl: string;
  metalLabel: string;
  gemstoneFilter: GemstoneType | 'All';
  shapeFilter?: string;
}

interface GemstoneCategoryDef {
  id: string;
  label: string;
  iconImage: string;
  filterType: GemstoneType | 'All';
  products: ShowcaseProduct[];
}

interface ShapeCategoryDef {
  id: string;
  label: string;
  iconImage: string;
  shapeFilter: string;
  products: ShowcaseProduct[];
}

/* ============================================================================
 * CURATED DATA: 8 EMERALD CUTS × RELATED ZAMBIAN EMERALD CREATIONS + 8 SHAPES
 * ============================================================================ */
const EMERALD_CUT_CATEGORIES: GemstoneCategoryDef[] = [
  {
    id: 'emerald-round',
    label: 'Round',
    iconImage: '/assets/emeralds/emerald-round.png',
    filterType: 'Emerald',
    products: [
      { id: 'sg-em-rd-1', title: 'Kafue Round Brilliant Emerald Ring', caratLabel: '1.75 ct', price: 6650, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
      { id: 'sg-em-rd-2', title: 'Zambezi Round Emerald Halo Pendant', caratLabel: '1.50 ct', price: 5490, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
      { id: 'sg-em-rd-3', title: 'Kagem Round Pavé Emerald Band', caratLabel: '1.40 cttw', price: 4890, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
      { id: 'sg-em-rd-4', title: 'Lusaka Collector Round Emerald', caratLabel: '1.92 ct', price: 7850, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'AGL Certified Loose', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
      { id: 'sg-em-rd-5', title: 'Verdant Round Solitaire Vault', caratLabel: '1.65 ct', price: 6250, imageUrl: IMG_EMERALD, metalLabel: 'GIA Certified Loose', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
    ],
  },
  {
    id: 'emerald-oval',
    label: 'Oval',
    iconImage: '/assets/emeralds/emerald-oval.png',
    filterType: 'Emerald',
    products: [
      { id: 'sg-em-ov-1', title: 'Lusaka Oval Zambian Emerald Ring', caratLabel: '2.15 ct', price: 7950, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
      { id: 'sg-em-ov-2', title: 'Zambezi Oval Emerald Drop Pendant', caratLabel: '2.05 ct', price: 7290, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
      { id: 'sg-em-ov-3', title: 'Kagem Vivid Oval Emerald Specimen', caratLabel: '2.48 ct', price: 9450, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'Gübelin Certified', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
      { id: 'sg-em-ov-4', title: 'Sunlit Oval Emerald Pavé Ring', caratLabel: '1.90 ct', price: 6850, imageUrl: JEWEL_PERIDOT_RING, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
      { id: 'sg-em-ov-5', title: 'Jardin Oval Emerald Atelier Suite', caratLabel: '2.60 ct', price: 10900, imageUrl: ATELIER_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
    ],
  },
  {
    id: 'emerald-cushion',
    label: 'Cushion',
    iconImage: '/assets/emeralds/emerald-cushion.png',
    filterType: 'Emerald',
    products: [
      { id: 'sg-em-cu-1', title: 'Kafue Cushion Zambian Halo Ring', caratLabel: '2.35 ct', price: 8950, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
      { id: 'sg-em-cu-2', title: 'Royal Cushion Emerald Solitaire', caratLabel: '2.10 ct', price: 7850, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
      { id: 'sg-em-cu-3', title: 'Antique Cushion Emerald Specimen', caratLabel: '2.80 ct', price: 11200, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'AGL Minor Oil', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
      { id: 'sg-em-cu-4', title: 'Zambezi Cushion Emerald Pendant', caratLabel: '1.95 ct', price: 6950, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
      { id: 'sg-em-cu-5', title: 'Kagem Cushion Eternity Emerald Band', caratLabel: '2.20 cttw', price: 5640, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
    ],
  },
  {
    id: 'emerald-cut',
    label: 'Emerald',
    iconImage: '/assets/emeralds/emerald-emerald.png',
    filterType: 'Emerald',
    products: [
      { id: 'sg-em-1', title: 'Kafue Solitaire Emerald Ring', caratLabel: '1.85 ct', price: 6850, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
      { id: 'sg-em-2', title: 'Lusaka Step-Cut Emerald Band', caratLabel: '1.40 cttw', price: 5240, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
      { id: 'sg-em-3', title: 'Zambezi Emerald Halo Pendant', caratLabel: '2.10 ct', price: 7490, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
      { id: 'sg-em-4', title: 'Kagem Royal Emerald Specimen', caratLabel: '2.40 ct', price: 9150, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'AGL Certified Loose', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
      { id: 'sg-em-6', title: 'Jardin Atelier Emerald Suite', caratLabel: '2.55 ct', price: 11400, imageUrl: ATELIER_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
    ],
  },
  {
    id: 'emerald-pear',
    label: 'Pear',
    iconImage: '/assets/emeralds/emerald-pear.png',
    filterType: 'Emerald',
    products: [
      { id: 'sg-em-pr-1', title: 'Chivor Pear Zambian Emerald Vault', caratLabel: '1.68 ct', price: 6250, imageUrl: IMG_EMERALD, metalLabel: 'AGL Certified Loose', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
      { id: 'sg-em-pr-2', title: 'Zambezi Pear Drop Emerald Pendant', caratLabel: '2.05 ct', price: 7350, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
      { id: 'sg-em-pr-3', title: 'Teardrop Zambian Halo Ring', caratLabel: '1.95 ct', price: 7600, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
      { id: 'sg-em-pr-4', title: 'Kagem Matched Pear Emerald Pair', caratLabel: '2.90 cttw', price: 10400, imageUrl: ATELIER_IMAGE, metalLabel: '18K White Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
      { id: 'sg-em-pr-5', title: 'Royal Pear Solitaire Emerald Ring', caratLabel: '1.80 ct', price: 6890, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
    ],
  },
  {
    id: 'emerald-marquise',
    label: 'Marquise',
    iconImage: '/assets/emeralds/emerald-marquise.png',
    filterType: 'Emerald',
    products: [
      { id: 'sg-em-mq-1', title: 'Botanical Marquise Emerald Ring', caratLabel: '1.78 ct', price: 7150, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
      { id: 'sg-em-mq-2', title: 'Elongated Marquise Emerald Pendant', caratLabel: '1.65 ct', price: 6190, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
      { id: 'sg-em-mq-3', title: 'Kagem Marquise Collector Stone', caratLabel: '2.02 ct', price: 8450, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'AGL Certified Loose', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
      { id: 'sg-em-mq-4', title: 'Verdant East-West Marquise Band', caratLabel: '1.55 cttw', price: 5400, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
      { id: 'sg-em-mq-5', title: 'Heirloom Marquise Atelier Suite', caratLabel: '2.25 ct', price: 9850, imageUrl: ATELIER_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
    ],
  },
  {
    id: 'emerald-asscher',
    label: 'Asscher',
    iconImage: '/assets/emeralds/emerald-asscher.png',
    filterType: 'Emerald',
    products: [
      { id: 'sg-em-as-1', title: 'Place Vendôme Asscher Emerald Ring', caratLabel: '2.20 ct', price: 9650, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
      { id: 'sg-em-as-2', title: 'Octagonal Step-Cut Emerald Band', caratLabel: '2.10 cttw', price: 5850, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
      { id: 'sg-em-as-3', title: 'Kagem Architectural Asscher Stone', caratLabel: '2.35 ct', price: 9900, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'Gübelin Certified', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
      { id: 'sg-em-as-4', title: 'Jardin Asscher Solitaire Emerald', caratLabel: '1.98 ct', price: 8250, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
      { id: 'sg-em-as-5', title: 'Atelier Asscher Emerald Pendant', caratLabel: '1.85 ct', price: 7150, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
    ],
  },
  {
    id: 'emerald-radiant',
    label: 'Radiant',
    iconImage: '/assets/emeralds/emerald-radiant.png',
    filterType: 'Emerald',
    products: [
      { id: 'sg-em-ra-1', title: 'Sovereign Radiant Emerald Ring', caratLabel: '2.45 ct', price: 9450, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
      { id: 'sg-em-ra-2', title: 'Luminous Radiant Emerald Pendant', caratLabel: '2.30 ct', price: 7950, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
      { id: 'sg-em-ra-3', title: 'Kafue Vivid Radiant Solitaire', caratLabel: '2.15 ct', price: 8650, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
      { id: 'sg-em-ra-4', title: 'Kagem High-Fire Radiant Emerald', caratLabel: '2.75 ct', price: 11250, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'AGL Minor Oil', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
      { id: 'sg-em-ra-5', title: 'Radiant Emerald Three-Stone Ring', caratLabel: '2.60 ct', price: 10800, imageUrl: JEWEL_PARAIBA_RING, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
    ],
  },
];

const SHAPE_CATEGORIES: ShapeCategoryDef[] = [
  {
    id: 'round',
    label: 'Round',
    iconImage: '/assets/emeralds/emerald-round.png',
    shapeFilter: 'Round',
    products: [
      { id: 'sh-rd-1', title: 'Chantete Round Emerald Solitaire', caratLabel: '1.68 ct', price: 6250, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
      { id: 'sh-rd-2', title: 'Ndola Round Emerald Drop Earrings', caratLabel: '2.20 cttw', price: 7850, imageUrl: JEWEL_RUBY_STUDS, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
      { id: 'sh-rd-3', title: 'Kafubu Round Emerald Halo Pendant', caratLabel: '1.50 ct', price: 5490, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
      { id: 'sh-rd-4', title: 'Kamakanga Round Brilliant Emerald', caratLabel: '1.12 ct', price: 2950, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'GIA Certified', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
      { id: 'sh-rd-5', title: 'Zambian Round Emerald Pavé Band', caratLabel: '1.60 cttw', price: 4650, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Round' },
    ],
  },
  {
    id: 'oval',
    label: 'Oval',
    iconImage: '/assets/emeralds/emerald-oval.png',
    shapeFilter: 'Oval',
    products: [
      { id: 'sh-ov-1', title: 'Kafubu No-Oil Oval Emerald Ring', caratLabel: '2.42 ct', price: 11200, imageUrl: HERO_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
      { id: 'sh-ov-2', title: 'Kagem Imperial Oval Halo Ring', caratLabel: '3.65 ct', price: 14900, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
      { id: 'sh-ov-3', title: 'Zambezi Oval Emerald Drop Pendant', caratLabel: '2.05 ct', price: 7290, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
      { id: 'sh-ov-4', title: 'Kafubu Bright Oval Emerald Stone', caratLabel: '1.54 ct', price: 3980, imageUrl: IMG_EMERALD, metalLabel: 'IGI Certified', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
      { id: 'sh-ov-5', title: 'Atelier Oval Zambian Emerald Suite', caratLabel: '2.60 ct', price: 10900, imageUrl: ATELIER_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Oval' },
    ],
  },
  {
    id: 'cushion',
    label: 'Cushion',
    iconImage: '/assets/emeralds/emerald-cushion.png',
    shapeFilter: 'Cushion',
    products: [
      { id: 'sh-cu-1', title: 'Kagem Cushion Emerald Halo Ring', caratLabel: '2.65 ct', price: 8950, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
      { id: 'sh-cu-2', title: 'Lusaka Cushion Emerald Pendant', caratLabel: '2.65 ct', price: 9250, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
      { id: 'sh-cu-3', title: 'Museum Kagem No-Oil Cushion', caratLabel: '5.10 ct', price: 26500, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'Gübelin Certified', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
      { id: 'sh-cu-4', title: 'Chantete Cushion Emerald Solitaire', caratLabel: '1.45 ct', price: 4850, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
      { id: 'sh-cu-5', title: 'Kafue Cushion Eternity Emerald Band', caratLabel: '2.20 cttw', price: 5640, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Cushion' },
    ],
  },
  {
    id: 'emerald',
    label: 'Emerald',
    iconImage: '/assets/emeralds/emerald-emerald.png',
    shapeFilter: 'Emerald Cut',
    products: [
      { id: 'sh-em-1', title: 'Kagem Baguette Zambian Emerald Ring', caratLabel: '2.85 ct', price: 12450, imageUrl: HERO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
      { id: 'sh-em-2', title: 'Zambezi Emerald-Cut Halo Ring', caratLabel: '2.40 ct', price: 10850, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: '18K White Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
      { id: 'sh-em-3', title: 'Zambezi Step-Cut Emerald Pendant', caratLabel: '2.10 ct', price: 7490, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
      { id: 'sh-em-4', title: 'Kagem Octagon Tennis Bracelet', caratLabel: '7.20 cttw', price: 16800, imageUrl: '/images/zambian_emerald_bracelet.jpg', metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
      { id: 'sh-em-5', title: 'Sovereign Kagem No-Oil Emerald', caratLabel: '4.18 ct', price: 19800, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'Gübelin No-Oil', gemstoneFilter: 'Emerald', shapeFilter: 'Emerald Cut' },
    ],
  },
  {
    id: 'pear',
    label: 'Pear',
    iconImage: '/assets/emeralds/emerald-pear.png',
    shapeFilter: 'Pear',
    products: [
      { id: 'sh-pr-1', title: 'Kamakanga Pear Drop Earrings', caratLabel: '3.40 cttw', price: 11800, imageUrl: JEWEL_RUBY_STUDS, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
      { id: 'sh-pr-2', title: 'Chantete Sovereign Pear Emerald', caratLabel: '3.15 ct', price: 11850, imageUrl: IMG_EMERALD, metalLabel: 'AGL Certified', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
      { id: 'sh-pr-3', title: 'Zambezi Pear Emerald Halo Pendant', caratLabel: '2.05 ct', price: 7350, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
      { id: 'sh-pr-4', title: 'Teardrop Zambian Halo Ring', caratLabel: '1.94 ct', price: 7600, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
      { id: 'sh-pr-5', title: 'Kafue Pear Solitaire Emerald Ring', caratLabel: '1.80 ct', price: 6890, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Pear' },
    ],
  },
  {
    id: 'marquise',
    label: 'Marquise',
    iconImage: '/assets/emeralds/emerald-marquise.png',
    shapeFilter: 'Marquise',
    products: [
      { id: 'sh-mq-1', title: 'Kafubu Marquise Zambian Ring', caratLabel: '1.78 ct', price: 7150, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
      { id: 'sh-mq-2', title: 'Kamakanga Regal Marquise Emerald', caratLabel: '2.40 ct', price: 9250, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'AGL Certified', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
      { id: 'sh-mq-3', title: 'Elongated Marquise Emerald Pendant', caratLabel: '1.65 ct', price: 6190, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
      { id: 'sh-mq-4', title: 'East-West Marquise Emerald Band', caratLabel: '1.55 cttw', price: 5400, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
      { id: 'sh-mq-5', title: 'Atelier Marquise Zambian Suite', caratLabel: '2.25 ct', price: 9850, imageUrl: HERO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Marquise' },
    ],
  },
  {
    id: 'asscher',
    label: 'Asscher',
    iconImage: '/assets/emeralds/emerald-asscher.png',
    shapeFilter: 'Asscher',
    products: [
      { id: 'sh-as-1', title: 'Grizzly No-Oil Asscher Emerald', caratLabel: '2.28 ct', price: 12450, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'Gübelin No-Oil', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
      { id: 'sh-as-2', title: 'Ndola Asscher Emerald Halo Ring', caratLabel: '1.62 ct', price: 7850, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
      { id: 'sh-as-3', title: 'Step-Cut Asscher Emerald Band', caratLabel: '2.40 cttw', price: 5450, imageUrl: BRIDAL_GEMSTONE_BANDS_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
      { id: 'sh-as-4', title: 'Kagem Architectural Asscher Ring', caratLabel: '2.15 ct', price: 9650, imageUrl: HERO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
      { id: 'sh-as-5', title: 'Octagonal Asscher Emerald Pendant', caratLabel: '1.85 ct', price: 7150, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Asscher' },
    ],
  },
  {
    id: 'radiant',
    label: 'Radiant',
    iconImage: '/assets/emeralds/emerald-radiant.png',
    shapeFilter: 'Radiant',
    products: [
      { id: 'sh-ra-1', title: 'Kagem Radiant Emerald Halo Ring', caratLabel: '2.54 ct', price: 9450, imageUrl: BRIDAL_EMERALD_HALO_IMAGE, metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
      { id: 'sh-ra-2', title: 'Grizzly Vivid Radiant Emerald', caratLabel: '1.86 ct', price: 6450, imageUrl: FILM_EMERALD_IMAGE, metalLabel: 'GIA Certified', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
      { id: 'sh-ra-3', title: 'Luminous Radiant Emerald Pendant', caratLabel: '2.30 ct', price: 7950, imageUrl: JEWEL_EMERALD_PENDANT, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
      { id: 'sh-ra-4', title: 'Kafue Radiant Solitaire Ring', caratLabel: '2.15 ct', price: 8650, imageUrl: BRIDAL_EMERALD_RING_IMAGE, metalLabel: '18K Yellow Gold', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
      { id: 'sh-ra-5', title: 'Kagem Radiant Emerald Bracelet', caratLabel: '6.40 cttw', price: 14800, imageUrl: '/images/zambian_emerald_bracelet.jpg', metalLabel: 'Platinum 950', gemstoneFilter: 'Emerald', shapeFilter: 'Radiant' },
    ],
  },
];

/* ============================================================================
 * REUSABLE DARK LUXURY PRODUCT CAROUSEL TRAY (4 Cards + < > Pagination)
 * ============================================================================ */
function ExpandableProductTray({
  heading,
  isPinned,
  products,
  onUnpin,
  onInspectFilter,
}: {
  heading: string;
  isPinned: boolean;
  products: ShowcaseProduct[];
  onUnpin: () => void;
  onInspectFilter: (product: ShowcaseProduct) => void;
}) {
  const { addToCart, formatPrice, isWishlisted, toggleWishlistJewelry, setCartOpen } = useStore();
  const [startIndex, setStartIndex] = useState(0);

  // Reset pagination if heading changes and startIndex is out of bounds
  const safeStart = startIndex >= products.length ? 0 : startIndex;
  const visibleCount = Math.min(4, products.length);
  const visibleProducts: ShowcaseProduct[] = [];
  for (let i = 0; i < visibleCount; i += 1) {
    visibleProducts.push(products[(safeStart + i) % products.length]);
  }

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % products.length);
  };

  const handleAddToCart = (item: ShowcaseProduct) => {
    addToCart({
      cartKey: `showcase-${item.id}`,
      itemType: 'jewelry',
      title: item.title,
      subtitle: `${item.caratLabel} · ${item.metalLabel}`,
      price: item.price,
      quantity: 1,
      imageUrl: item.imageUrl,
      meta: {
        jewelryId: item.id,
      },
    });
    setCartOpen(true);
  };

  const handleWishlist = (item: ShowcaseProduct) => {
    const piece: JewelryPiece = {
      id: item.id,
      sku: item.id.toUpperCase(),
      title: item.title,
      category: 'Engagement Rings',
      collection: 'High Jewelry',
      primaryGem: item.caratLabel,
      metalLabel: item.metalLabel,
      caratTotal: parseFloat(item.caratLabel) || 1.8,
      price: item.price,
      readyToShip: true,
      imageUrl: item.imageUrl,
      accentHex: '#00271E',
      description: `${item.title} (${item.caratLabel}) crafted in ${item.metalLabel}.`,
      details: [`${item.caratLabel}`, item.metalLabel],
    };
    void toggleWishlistJewelry(piece);
  };

  return (
    <div className="mt-8 pt-2">
      {/* Sub-heading: ─────── Emerald ─────── */}
      <div className="flex items-center justify-center gap-4 mb-7 relative">
        <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/55" aria-hidden="true" />
        <h3 className="font-serif text-2xl sm:text-[26px] font-normal text-white tracking-[0.02em]">
          {heading}
        </h3>
        <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/55" aria-hidden="true" />
        {isPinned && (
          <button
            type="button"
            onClick={onUnpin}
            aria-label={`Close ${heading} showcase`}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full border border-[#C9A45C]/50 text-[#F3D999] hover:bg-[#C9A45C]/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Carousel Row with Left & Right Circular Arrows */}
      <div className="relative flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={handlePrev}
          aria-label={`Previous ${heading} creations`}
          className="hidden sm:flex w-10 h-10 shrink-0 rounded-full border border-[#C9A45C]/65 bg-[#03140F]/80 text-[#F3D999] hover:bg-[#765A2B] hover:text-white items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleProducts.map((item) => {
            const saved = isWishlisted(item.id);
            return (
              <article
                key={item.id}
                className="group relative bg-[#04110D]/90 border border-[#C9A45C]/45 rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#F3D999]/80 hover:-translate-y-0.5 shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
              >
                {/* Top-right Gold Heart Wishlist Toggle */}
                <button
                  type="button"
                  onClick={() => handleWishlist(item)}
                  aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
                  className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[#04110D]/75 border border-[#C9A45C]/45 flex items-center justify-center text-[#F3D999] hover:bg-[#00271E] transition-colors cursor-pointer"
                >
                  <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#F3D999] text-[#F3D999]' : ''}`} />
                </button>

                {/* Crisp Product Studio Image */}
                <button
                  type="button"
                  onClick={() => onInspectFilter(item)}
                  className="block w-full aspect-[4/3] overflow-hidden bg-[#071813] cursor-pointer"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    decoding="sync"
                    className="w-full h-full object-cover object-center contrast-[1.03] saturate-[1.05] transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </button>

                {/* Centered Luxury Typography + Add to Cart */}
                <div className="px-4 pt-4 pb-5 flex-1 flex flex-col items-center text-center justify-between">
                  <div>
                    <button
                      type="button"
                      onClick={() => onInspectFilter(item)}
                      className="font-serif text-[17px] font-normal text-white hover:text-[#FFD799] transition-colors leading-snug cursor-pointer"
                    >
                      {item.title}
                    </button>
                    <p className="text-xs font-mono text-[#A5CFC1]/90 mt-1 tabular-nums">
                      {item.caratLabel}
                    </p>
                  </div>

                  <div className="mt-3.5 w-full flex flex-col items-center gap-3">
                    <p className="font-mono text-base font-bold text-white tabular-nums">
                      {formatPrice(item.price)}
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(item)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full border border-[#C9A45C]/80 text-[#F3D999] hover:bg-[#765A2B] hover:border-[#765A2B] hover:text-white text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label={`Next ${heading} creations`}
          className="hidden sm:flex w-10 h-10 shrink-0 rounded-full border border-[#C9A45C]/65 bg-[#03140F]/80 text-[#F3D999] hover:bg-[#765A2B] hover:text-white items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * MAIN SECTION: SHOP BY GEMSTONE + SHOP BY SHAPE ON EMERALD SILK BACKDROP
 * ============================================================================ */
export function ShopByGemstoneShapeSection({
  onFilterGemstone,
  onBrowseAllShapes,
}: ShopByGemstoneShapeSectionProps) {
  const [hoveredGemId, setHoveredGemId] = useState<string | null>(null);
  const [pinnedGemId, setPinnedGemId] = useState<string | null>(null);

  const [hoveredShapeId, setHoveredShapeId] = useState<string | null>(null);
  const [pinnedShapeId, setPinnedShapeId] = useState<string | null>(null);

  const activeGemId = hoveredGemId ?? pinnedGemId;
  const activeGem = EMERALD_CUT_CATEGORIES.find((g) => g.id === activeGemId) ?? null;

  const activeShapeId = hoveredShapeId ?? pinnedShapeId;
  const activeShape = SHAPE_CATEGORIES.find((s) => s.id === activeShapeId) ?? null;

  const handleGemClick = (id: string) => {
    setPinnedGemId((prev) => (prev === id ? null : id));
  };

  const handleShapeClick = (id: string) => {
    setPinnedShapeId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="relative overflow-hidden bg-[#001D15] text-white border-b border-[#0B3529]">
      {/* Flowing Deep Emerald Satin Silk Background */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <img
          src={EMERALD_SILK_BG}
          alt=""
          referrerPolicy="no-referrer"
          decoding="sync"
          className="w-full h-full object-cover object-center opacity-90 contrast-[1.04] saturate-[1.08]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#001B14]/45 via-[#001E16]/35 to-[#001812]/55" />
      </div>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-14">
        {/* ================================================================
         * PART 1: SHOP BY GEMSTONE (Hover to preview, Click to keep open)
         * ================================================================ */}
        <div onMouseLeave={() => setHoveredGemId(null)}>
          <div className="flex items-center justify-center gap-4 mb-9">
            <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/70" aria-hidden="true" />
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-[0.02em]">
              Shop by Emeralds
            </h2>
            <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/70" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-y-7 gap-x-4">
            {EMERALD_CUT_CATEGORIES.map((gem) => {
              const isActive = activeGemId === gem.id;
              const isPinned = pinnedGemId === gem.id;
              return (
                <button
                  key={gem.id}
                  type="button"
                  onMouseEnter={() => setHoveredGemId(gem.id)}
                  onClick={() => handleGemClick(gem.id)}
                  aria-expanded={isActive}
                  className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD799] py-1"
                >
                  {/* Real Photorealistic Floating Zambian Emerald Cutout with Soft Reflection */}
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`h-[78px] sm:h-[86px] flex items-center justify-center transition-transform duration-200 ${
                        isActive ? '-translate-y-1.5 scale-110' : 'group-hover:-translate-y-1 group-hover:scale-105'
                      }`}
                    >
                      <img
                        src={gem.iconImage}
                        alt={`${gem.label} Cut Emerald`}
                        referrerPolicy="no-referrer"
                        decoding="sync"
                        className="h-[68px] sm:h-[76px] w-auto max-w-[84px] object-contain contrast-[1.05] saturate-[1.08] drop-shadow-[0_12px_20px_rgba(0,0,0,0.72)]"
                      />
                    </div>
                    {/* Subtle Glass Reflection & Emerald Floor Glow */}
                    <div aria-hidden="true" className="relative h-5 w-16 -mt-1 flex items-start justify-center overflow-hidden pointer-events-none">
                      <img
                        src={gem.iconImage}
                        alt=""
                        className="h-10 w-auto max-w-[68px] object-contain -scale-y-100 opacity-20 blur-[0.8px] [mask-image:linear-gradient(to_bottom,rgba(0,0,0,0.75),transparent_85%)]"
                      />
                    </div>
                  </div>

                  <span
                    className={`mt-2 text-[11px] font-mono tracking-[0.12em] uppercase transition-colors pb-1 border-b ${
                      isActive || isPinned
                        ? 'text-[#FFD799] border-[#C9A45C]'
                        : 'text-white/90 border-transparent group-hover:text-[#FFD799]'
                    }`}
                  >
                    {gem.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Expandable Gemstone Products Drawer */}
          {activeGem && (
            <ExpandableProductTray
              key={activeGem.id}
              heading={activeGem.label}
              isPinned={pinnedGemId === activeGem.id}
              products={activeGem.products}
              onUnpin={() => {
                setPinnedGemId(null);
                setHoveredGemId(null);
              }}
              onInspectFilter={(item) => onFilterGemstone(item.gemstoneFilter, item.shapeFilter)}
            />
          )}
        </div>

        {/* ================================================================
         * PART 2: SHOP BY SHAPE (Hover to preview, Click to keep open)
         * ================================================================ */}
        <div onMouseLeave={() => setHoveredShapeId(null)}>
          <div className="flex items-center justify-center gap-4 mb-9">
            <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/70" aria-hidden="true" />
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-[0.02em]">
              Shop Emeralds by Shape
            </h2>
            <span className="w-14 sm:w-24 h-px bg-[#C9A45C]/70" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-y-7 gap-x-4">
            {SHAPE_CATEGORIES.map((shape) => {
              const isActive = activeShapeId === shape.id;
              const isPinned = pinnedShapeId === shape.id;
              return (
                <button
                  key={shape.id}
                  type="button"
                  onMouseEnter={() => setHoveredShapeId(shape.id)}
                  onClick={() => handleShapeClick(shape.id)}
                  aria-expanded={isActive}
                  className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD799] py-1"
                >
                  <div className="relative flex flex-col items-center">
                    <div
                      className={`h-[74px] sm:h-[82px] flex items-center justify-center transition-transform duration-200 ${
                        isActive ? '-translate-y-1.5 scale-110' : 'group-hover:-translate-y-1 group-hover:scale-105'
                      }`}
                    >
                      <svg
                        viewBox="0 0 48 48"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        className={`w-11 h-11 sm:w-12 sm:h-12 transition-colors ${
                          isActive || isPinned ? 'text-[#FFD799]' : 'text-[#A5CFC1] group-hover:text-[#FFD799]'
                        }`}
                        aria-label={`${shape.label} cut`}
                      >
                        {shape.id === 'round' && (
                          <>
                            <circle cx="24" cy="24" r="16" />
                            <circle cx="24" cy="24" r="9.5" />
                          </>
                        )}
                        {shape.id === 'oval' && (
                          <>
                            <ellipse cx="24" cy="24" rx="12" ry="17" />
                            <ellipse cx="24" cy="24" rx="7" ry="10.5" />
                          </>
                        )}
                        {shape.id === 'cushion' && (
                          <>
                            <rect x="9" y="9" width="30" height="30" rx="8" />
                            <rect x="14.5" y="14.5" width="19" height="19" rx="5" />
                          </>
                        )}
                        {shape.id === 'emerald' && (
                          <>
                            <polygon points="14,7 34,7 39,12 39,36 34,41 14,41 9,36 9,12" />
                            <polygon points="17,13 31,13 34,16 34,32 31,35 17,35 14,32 14,16" />
                          </>
                        )}
                        {shape.id === 'pear' && (
                          <>
                            <path d="M24 6C24 6 37 22 37 30a13 13 0 1 1-26 0C11 22 24 6 24 6z" />
                            <path d="M24 14C24 14 31.5 23.5 31.5 29a7.5 7.5 0 1 1-15 0C16.5 23.5 24 14 24 14z" />
                          </>
                        )}
                        {shape.id === 'marquise' && (
                          <>
                            <path d="M24 6C32 14 32 34 24 42C16 34 16 14 24 6z" />
                            <path d="M24 13C28.5 18 28.5 30 24 35C19.5 30 19.5 18 24 13z" />
                          </>
                        )}
                        {shape.id === 'asscher' && (
                          <>
                            <polygon points="15,8 33,8 40,15 40,33 33,40 15,40 8,33 8,15" />
                            <polygon points="18,14 30,14 34,18 34,30 30,34 18,34 14,30 14,18" />
                          </>
                        )}
                        {shape.id === 'radiant' && (
                          <>
                            <polygon points="13,9 35,9 39,13 39,35 35,39 13,39 9,35 9,13" />
                            <rect x="14.5" y="14.5" width="19" height="19" />
                          </>
                        )}
                      </svg>
                    </div>
                    <div
                      aria-hidden="true"
                      className="h-3 w-12 -mt-1.5 rounded-full bg-white/15 blur-md opacity-55 group-hover:opacity-90 transition-opacity"
                    />
                  </div>

                  <span
                    className={`mt-3 text-[11px] font-mono tracking-[0.12em] uppercase transition-colors pb-1 border-b ${
                      isActive || isPinned
                        ? 'text-[#FFD799] border-[#C9A45C]'
                        : 'text-white/90 border-transparent group-hover:text-[#FFD799]'
                    }`}
                  >
                    {shape.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Centered Browse All Shapes CTA (Matching Reference Design) */}
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={onBrowseAllShapes}
              className="inline-flex items-center gap-2 px-6 py-2.5 border border-[#C9A45C]/70 bg-[#031610]/70 text-[#F3D999] hover:bg-[#765A2B] hover:border-[#765A2B] hover:text-white text-[11px] font-mono tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <span>Browse All Shapes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Expandable Shape Products Drawer */}
          {activeShape && (
            <ExpandableProductTray
              key={activeShape.id}
              heading={activeShape.label}
              isPinned={pinnedShapeId === activeShape.id}
              products={activeShape.products}
              onUnpin={() => {
                setPinnedShapeId(null);
                setHoveredShapeId(null);
              }}
              onInspectFilter={(item) => onFilterGemstone(item.gemstoneFilter, item.shapeFilter)}
            />
          )}
        </div>
      </div>
    </section>
  );
}
