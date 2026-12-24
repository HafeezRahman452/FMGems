import React from 'react';
import type { GemstoneItem, GemstoneShape } from '../data/catalog';
import {
  SETTING_METAL_MAP,
  type JewelrySettingItem,
  type ProngStyleKey,
  type SettingMetalKey,
} from '../data/settingsCatalog';

const MOUNT_RING_SOLITAIRE = '/src/assets/images/mount_ring_solitaire_1797412957252.jpg';
const MOUNT_RING_HALO = '/src/assets/images/mount_ring_halo_1797412958556.jpg';
const MOUNT_RING_THREESTONE = '/src/assets/images/mount_ring_threestone_1797412958867.jpg';
const MOUNT_PENDANT_SOLITAIRE = '/src/assets/images/mount_pendant_solitaire_1797412960313.jpg';
const MOUNT_PENDANT_HALO = '/src/assets/images/mount_pendant_halo_1797412960770.jpg';
const MOUNT_BRACELET_SOLITAIRE = '/src/assets/images/mount_bracelet_solitaire_1797412960868.jpg';

const SHAPE_DIAMOND_CUTOUTS: Record<GemstoneShape, string> = {
  Oval: '/assets/gems/shape-oval.png?v=hd2',
  Round: '/assets/gems/shape-round.png?v=hd2',
  Cushion: '/assets/gems/shape-cushion.png?v=hd2',
  'Emerald Cut': '/assets/gems/shape-emerald-white.png?v=hd2',
  Pear: '/assets/gems/shape-pear.png?v=hd2',
  Heart: '/assets/gems/shape-pear.png?v=hd2',
  Marquise: '/assets/gems/shape-marquise.png?v=hd2',
  Asscher: '/assets/gems/shape-asscher.png?v=hd2',
  Radiant: '/assets/gems/shape-radiant.png?v=hd2',
  Princess: '/assets/gems/shape-princess.png?v=hd2',
};

const SHAPE_DIAMOND_RING_PHOTOS: Partial<Record<GemstoneShape, string>> = {
  Oval: '/assets/diamond-rings/ring-oval.png?v=hd2',
  Round: '/assets/diamond-rings/ring-round.png?v=hd2',
  Cushion: '/assets/diamond-rings/ring-cushion.png?v=hd2',
  'Emerald Cut': '/assets/diamond-rings/ring-emerald.png?v=hd2',
  Pear: '/assets/diamond-rings/ring-pear.png?v=hd2',
  Marquise: '/assets/diamond-rings/ring-marquise.png?v=hd2',
  Asscher: '/assets/diamond-rings/ring-asscher.png?v=hd2',
  Radiant: '/assets/diamond-rings/ring-radiant.png?v=hd2',
  Princess: '/assets/diamond-rings/ring-princess.png?v=hd2',
};

/** Resolve a crisp transparent studio gemstone cutout URL for any catalog item */
export function resolveTransparentGemCutout(gem: GemstoneItem): string {
  if (gem.imageUrl && gem.imageUrl.startsWith('/assets/gems/')) {
    return gem.imageUrl;
  }
  if (gem.type === 'Diamond') {
    return SHAPE_DIAMOND_CUTOUTS[gem.shape] ?? '/assets/gems/shape-round.png?v=hd2';
  }
  switch (gem.type) {
    case 'Emerald':
      return '/assets/gems/gem-emerald.png?v=hd2';
    case 'Ruby':
      return '/assets/gems/gem-ruby.png?v=hd2';
    case 'Blue Sapphire':
    case 'Yellow Sapphire':
      return '/assets/gems/gem-sapphire.png?v=hd2';
    case 'Padparadscha':
      return '/assets/gems/gem-padparadscha.png?v=hd2';
    case 'Paraiba Tourmaline':
      return '/assets/gems/gem-paraiba.png?v=hd2';
    case 'Tanzanite':
      return '/assets/gems/gem-tanzanite.png?v=hd2';
    case 'Aquamarine':
      return '/assets/gems/gem-aquamarine.png?v=hd2';
    case 'Peridot':
    case 'Alexandrite':
      return '/assets/gems/gem-peridot.png?v=hd2';
    default:
      return '/assets/gems/gem-emerald.png?v=hd2';
  }
}

/** Map metal selection to realistic studio gold/platinum photographic filter classes */
function getMetalPhotoFilterClass(metal: SettingMetalKey): string {
  if (metal === '14k-yellow' || metal === '18k-yellow') {
    return 'sepia-[.72] saturate-[2.4] hue-rotate-[6deg] brightness-[1.03] contrast-[1.02]';
  }
  if (metal === '14k-rose' || metal === '18k-rose') {
    return 'sepia-[.55] saturate-[1.9] hue-rotate-[-22deg] brightness-[1.02] contrast-[1.02]';
  }
  if (metal === 'platinum') {
    return 'contrast-[1.04] brightness-[1.01]';
  }
  return 'contrast-[1.02] brightness-[1.02]';
}

interface MountSpec {
  imageSrc: string;
  stoneClass: string;
  prongOffsets: [number, number][];
}

function resolveMountSpec(setting: JewelrySettingItem, gem: GemstoneItem): MountSpec {
  const isElongated =
    gem.shape === 'Pear' ||
    gem.shape === 'Oval' ||
    gem.shape === 'Emerald Cut' ||
    gem.shape === 'Marquise';

  if (setting.kind === 'pendant') {
    if (setting.style === 'Halo' || setting.style === 'Vintage') {
      return {
        imageSrc: MOUNT_PENDANT_HALO,
        stoneClass: isElongated
          ? 'left-1/2 top-[65.5%] w-[14.5%] h-[18.5%]'
          : 'left-1/2 top-[65.5%] w-[15%] h-[16%]',
        prongOffsets: [
          [16, 16],
          [84, 16],
          [16, 84],
          [84, 84],
        ],
      };
    }
    return {
      imageSrc: MOUNT_PENDANT_SOLITAIRE,
      stoneClass: isElongated
        ? 'left-1/2 top-[70%] w-[15%] h-[20%]'
        : 'left-1/2 top-[70%] w-[15.5%] h-[17%]',
      prongOffsets: [
        [14, 14],
        [86, 14],
        [14, 86],
        [86, 86],
      ],
    };
  }

  if (setting.kind === 'bracelet') {
    return {
      imageSrc: MOUNT_BRACELET_SOLITAIRE,
      stoneClass: isElongated
        ? 'left-1/2 top-[53%] w-[11.5%] h-[15%]'
        : 'left-1/2 top-[53%] w-[12%] h-[13.5%]',
      prongOffsets: [
        [16, 16],
        [84, 16],
        [16, 84],
        [84, 84],
      ],
    };
  }

  // Ring settings
  if (setting.style === 'Halo' || setting.style === 'Vintage' || setting.style === 'Pavé' || setting.style === 'Split-Shank') {
    return {
      imageSrc: MOUNT_RING_HALO,
      stoneClass: isElongated
        ? 'left-1/2 top-[19.5%] w-[17%] h-[21%]'
        : 'left-1/2 top-[19.5%] w-[18%] h-[18%]',
      prongOffsets: [
        [14, 16],
        [86, 16],
        [14, 84],
        [86, 84],
      ],
    };
  }

  if (setting.style === 'Three-Stone') {
    return {
      imageSrc: MOUNT_RING_THREESTONE,
      stoneClass: isElongated
        ? 'left-1/2 top-[22%] w-[17%] h-[22%]'
        : 'left-1/2 top-[22%] w-[18%] h-[19%]',
      prongOffsets: [
        [14, 14],
        [86, 14],
        [14, 86],
        [86, 86],
      ],
    };
  }

  // Solitaire & Bezel Rings
  return {
    imageSrc: MOUNT_RING_SOLITAIRE,
    stoneClass: isElongated
      ? 'left-1/2 top-[20.5%] w-[18.5%] h-[23%]'
      : 'left-1/2 top-[20.5%] w-[19.5%] h-[20%]',
    prongOffsets: [
      [14, 14],
      [86, 14],
      [14, 86],
      [86, 86],
    ],
  };
}

interface MountedJewelryVisualProps {
  gem: GemstoneItem;
  setting: JewelrySettingItem;
  metal: SettingMetalKey;
  prong?: ProngStyleKey;
  size?: 'card' | 'hero' | 'thumb';
  viewAngle?: 'front' | 'profile';
}

export function MountedJewelryVisual({
  gem,
  setting,
  metal,
  prong,
  size = 'card',
  viewAngle = 'front',
}: MountedJewelryVisualProps) {
  const metalInfo = SETTING_METAL_MAP[metal] ?? SETTING_METAL_MAP['14k-white'];
  const activeProng = prong ?? setting.defaultProng;
  const metalFilterClass = getMetalPhotoFilterClass(metal);

  // If this is a white Diamond in a classic Solitaire Ring and we have the exact studio solitaire diamond ring photo:
  const exactDiamondSolitairePhoto =
    gem.type === 'Diamond' &&
    gem.diamondOrigin !== 'Fancy Color' &&
    setting.kind === 'ring' &&
    setting.style === 'Solitaire' &&
    viewAngle === 'front'
      ? SHAPE_DIAMOND_RING_PHOTOS[gem.shape]
      : undefined;

  const mountSpec = resolveMountSpec(setting, gem);
  const gemCutoutUrl = resolveTransparentGemCutout(gem);

  const wrapperClass =
    size === 'thumb'
      ? 'relative w-full h-full overflow-hidden bg-white flex items-center justify-center'
      : 'relative w-full aspect-[4/3] overflow-hidden bg-white flex items-center justify-center';

  // For Yellow Sapphire, subtly shift sapphire cutout hue to rich golden yellow
  const gemHueClass =
    gem.type === 'Yellow Sapphire'
      ? 'hue-rotate-[155deg] saturate-[1.85] brightness-[1.12]'
      : gem.type === 'Alexandrite'
        ? 'hue-rotate-[210deg] saturate-[1.25]'
        : '';

  if (exactDiamondSolitairePhoto) {
    return (
      <div className={wrapperClass}>
        <img
          src={exactDiamondSolitairePhoto}
          alt={`${gem.carat} ct ${gem.shape} ${gem.type} in ${setting.title} (${metalInfo.label})`}
          className={`w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.04] ${
            size === 'thumb' ? 'p-1' : 'p-4'
          } ${metalFilterClass}`}
        />
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      {/* Unified 4:3 Coordinate Stage so the gemstone ALWAYS aligns pixel-accurately inside the real Ring/Pendant/Bracelet prongs */}
      <div
        className={`relative w-full h-full max-w-full max-h-full aspect-[4/3] transition-transform duration-300 ${
          viewAngle === 'profile' ? 'scale-[1.06] -rotate-[4deg]' : 'group-hover:scale-[1.03]'
        }`}
      >
        {/* Base Layer: Real Photorealistic 3D Ring, Pendant Necklace, or Bracelet Studio Photograph */}
        <img
          src={mountSpec.imageSrc}
          alt={`${setting.title} in ${metalInfo.label}`}
          className={`w-full h-full object-contain select-none ${metalFilterClass}`}
        />

        {/* Mounted Layer: User's Actual Selected Gemstone / Diamond seated cleanly inside the setting cradle */}
        <div
          className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none ${mountSpec.stoneClass}`}
        >
          {/* Subtle Bezel Rim if Bezel prong style is active */}
          {activeProng === 'BEZEL' && (
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full scale-[1.08]"
            >
              <ellipse
                cx="50"
                cy="50"
                rx="44"
                ry="44"
                fill="none"
                stroke={metalInfo.swatchHex}
                strokeWidth="7"
              />
              <ellipse
                cx="50"
                cy="50"
                rx="47"
                ry="47"
                fill="none"
                stroke={metalInfo.strokeHex}
                strokeWidth="1.5"
              />
            </svg>
          )}

          <img
            src={gemCutoutUrl}
            alt={`${gem.carat} ct ${gem.shape} ${gem.type}`}
            className={`w-full h-full object-contain contrast-[1.08] drop-shadow-[0_6px_12px_rgba(0,20,16,0.34)] ${gemHueClass}`}
          />

          {/* Realistic Metallic Prong Tips gripping the edges of the mounted stone */}
          {activeProng !== 'BEZEL' && size !== 'thumb' && (
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full"
            >
              {mountSpec.prongOffsets.map(([cx, cy], idx) => (
                <g key={idx}>
                  {activeProng === 'DOUBLE_CLAW' ? (
                    <>
                      <circle
                        cx={cx - 4}
                        cy={cy}
                        r={4.2}
                        fill={metalInfo.swatchHex}
                        stroke={metalInfo.strokeHex}
                        strokeWidth="1.4"
                      />
                      <circle
                        cx={cx + 4}
                        cy={cy}
                        r={4.2}
                        fill={metalInfo.swatchHex}
                        stroke={metalInfo.strokeHex}
                        strokeWidth="1.4"
                      />
                    </>
                  ) : (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={activeProng === 'PETITE_CLAW' ? 4.2 : 5.4}
                      fill={metalInfo.swatchHex}
                      stroke={metalInfo.strokeHex}
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              ))}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
