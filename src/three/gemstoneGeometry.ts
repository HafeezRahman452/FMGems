import * as THREE from 'three';
import type { GemstoneItem, GemstoneShape, GemstoneType } from '../data/catalog';

interface Point2D {
  x: number;
  z: number;
}

export interface OpticalProfile {
  bodyColor: THREE.Color;
  attenuationColor: THREE.Color;
  innerFireColor: THREE.Color;
  specularColor: THREE.Color;
  ior: number;
  dispersion: number;
  transmission: number;
  attenuationDistance: number;
  roughness: number;
  innerMetalness: number;
  envIntensity: number;
  backdropCenter: string;
  backdropEdge: string;
  stagePlateColor: string;
  stageBaseColor: string;
  isDarkStage: boolean;
  isDiamond: boolean;
}

/**
 * Resolves gemological optical parameters (refractive index, dispersion, absorption)
 * and a stone-color-matched studio backdrop for maximum clarity and facet contrast.
 * Light/bright stones (White/Fancy Diamonds, Aquamarine, Yellow Sapphire, Paraiba, Peridot)
 * are presented on tailored deep velvet dark-field backdrops so white/bright facets blaze clearly;
 * deep saturated stones (Emerald, Ruby, Blue Sapphire, Tanzanite, Alexandrite) are presented on
 * luminous color-harmonized studio backdrops so rich dark facets stay vivid and unmistakable.
 */
export function resolveOpticalProfile(gem: GemstoneItem): OpticalProfile {
  const swatch = new THREE.Color(gem.swatchColor || '#0D9488');
  const secondary = new THREE.Color(gem.secondaryColor || '#34D399');

  const isDiamond = gem.type === 'Diamond';
  if (isDiamond) {
    const hsl = { h: 0, s: 0, l: 0 };
    swatch.getHSL(hsl);
    const isFancyColor = hsl.s > 0.22 && gem.diamondOrigin === 'Fancy Color';

    // Choose a complementary velvet dark-field studio sweep tailored to the diamond's hue/color grade
    let backdropCenter = '#232A38';
    let backdropEdge = '#0C0F16';
    let stagePlateColor = '#171C26';
    let stageBaseColor = '#2E3545';

    if (isFancyColor) {
      if (hsl.h >= 0.08 && hsl.h <= 0.2) {
        // Fancy Yellow / Canary Diamond -> deep warm espresso-obsidian
        backdropCenter = '#2A231A';
        backdropEdge = '#0F0C08';
        stagePlateColor = '#1C1712';
        stageBaseColor = '#3A3024';
      } else if (hsl.h >= 0.85 || hsl.h < 0.08) {
        // Fancy Pink / Rose Diamond -> deep plum-charcoal
        backdropCenter = '#2B1F27';
        backdropEdge = '#100A0E';
        stagePlateColor = '#1E151B';
        stageBaseColor = '#3B2B35';
      } else if (hsl.h >= 0.48 && hsl.h <= 0.72) {
        // Fancy Blue Diamond -> deep midnight slate
        backdropCenter = '#1B2538';
        backdropEdge = '#090D16';
        stagePlateColor = '#131A28';
        stageBaseColor = '#28354D';
      } else {
        // Fancy Green / Champagne Diamond -> deep obsidian emerald-charcoal
        backdropCenter = '#1C2824';
        backdropEdge = '#0A100E';
        stagePlateColor = '#141D1A';
        stageBaseColor = '#2A3934';
      }
    } else if (gem.colorLetter && ['H', 'I', 'J'].includes(gem.colorLetter)) {
      // Slightly warmer white diamonds (H–J) look ultra-crisp against deep cool sapphire-charcoal
      backdropCenter = '#1F2636';
      backdropEdge = '#0A0D14';
      stagePlateColor = '#141924';
      stageBaseColor = '#2B3345';
    } else {
      // Colorless D–G / Type IIa Diamonds -> signature jeweler's obsidian-graphite dark-field
      backdropCenter = '#242933';
      backdropEdge = '#0B0D12';
      stagePlateColor = '#161A22';
      stageBaseColor = '#2D3340';
    }

    return {
      bodyColor: isFancyColor ? swatch.clone().lerp(new THREE.Color('#FFFFFF'), 0.25) : new THREE.Color('#FFFFFF'),
      attenuationColor: isFancyColor ? swatch.clone() : new THREE.Color('#F0F6FF'),
      innerFireColor: isFancyColor ? secondary.clone() : new THREE.Color('#E8F1FF'),
      specularColor: new THREE.Color('#FFFFFF'),
      ior: 2.417,
      dispersion: 0.055,
      transmission: 0.92,
      attenuationDistance: isFancyColor ? 1.8 : 6.0,
      roughness: 0.012,
      innerMetalness: 0.95,
      envIntensity: 3.35,
      backdropCenter,
      backdropEdge,
      stagePlateColor,
      stageBaseColor,
      isDarkStage: true,
      isDiamond: true,
    };
  }

  const byType: Partial<Record<GemstoneType, Partial<OpticalProfile>>> = {
    Emerald: {
      bodyColor: new THREE.Color('#058A5E'),
      attenuationColor: new THREE.Color('#024D34'),
      innerFireColor: new THREE.Color('#10B981'),
      ior: 1.58,
      dispersion: 0.014,
      transmission: 0.86,
      attenuationDistance: 1.15,
      roughness: 0.032,
      innerMetalness: 0.62,
      envIntensity: 2.4,
      backdropCenter: '#F5F9F7',
      backdropEdge: '#DCE7E2',
      stagePlateColor: '#F6FAF8',
      stageBaseColor: '#D2DBD7',
      isDarkStage: false,
    },
    Ruby: {
      bodyColor: new THREE.Color('#C8102E'),
      attenuationColor: new THREE.Color('#7F091D'),
      innerFireColor: new THREE.Color('#FF2A4B'),
      ior: 1.77,
      dispersion: 0.018,
      transmission: 0.88,
      attenuationDistance: 1.1,
      roughness: 0.025,
      innerMetalness: 0.68,
      envIntensity: 2.55,
      backdropCenter: '#FAF5F6',
      backdropEdge: '#E8DCE0',
      stagePlateColor: '#FBF7F8',
      stageBaseColor: '#DDD2D6',
      isDarkStage: false,
    },
    'Blue Sapphire': {
      bodyColor: new THREE.Color('#1640B8'),
      attenuationColor: new THREE.Color('#0A1E68'),
      innerFireColor: new THREE.Color('#3B82F6'),
      ior: 1.77,
      dispersion: 0.018,
      transmission: 0.88,
      attenuationDistance: 1.1,
      roughness: 0.024,
      innerMetalness: 0.7,
      envIntensity: 2.6,
      backdropCenter: '#F4F7FC',
      backdropEdge: '#DCE2EF',
      stagePlateColor: '#F6F8FC',
      stageBaseColor: '#D2D8E6',
      isDarkStage: false,
    },
    'Yellow Sapphire': {
      bodyColor: new THREE.Color('#F5BE0B'),
      attenuationColor: new THREE.Color('#B87600'),
      innerFireColor: new THREE.Color('#FEF08A'),
      ior: 1.77,
      dispersion: 0.018,
      transmission: 0.91,
      attenuationDistance: 1.45,
      roughness: 0.02,
      innerMetalness: 0.74,
      envIntensity: 2.75,
      backdropCenter: '#2A241B',
      backdropEdge: '#110E09',
      stagePlateColor: '#1D1812',
      stageBaseColor: '#3A3124',
      isDarkStage: true,
    },
    Padparadscha: {
      bodyColor: new THREE.Color('#F4796B'),
      attenuationColor: new THREE.Color('#C44536'),
      innerFireColor: new THREE.Color('#FDA4AF'),
      ior: 1.77,
      dispersion: 0.018,
      transmission: 0.9,
      attenuationDistance: 1.35,
      roughness: 0.024,
      innerMetalness: 0.68,
      envIntensity: 2.55,
      backdropCenter: '#FBF6F3',
      backdropEdge: '#EADFD8',
      stagePlateColor: '#FCF8F6',
      stageBaseColor: '#DFD4CD',
      isDarkStage: false,
    },
    'Paraiba Tourmaline': {
      bodyColor: new THREE.Color('#06C4D4'),
      attenuationColor: new THREE.Color('#027A8A'),
      innerFireColor: new THREE.Color('#38F2FF'),
      ior: 1.63,
      dispersion: 0.017,
      transmission: 0.91,
      attenuationDistance: 1.4,
      roughness: 0.024,
      innerMetalness: 0.68,
      envIntensity: 2.7,
      backdropCenter: '#18262E',
      backdropEdge: '#091015',
      stagePlateColor: '#121D24',
      stageBaseColor: '#263842',
      isDarkStage: true,
    },
    Tanzanite: {
      bodyColor: new THREE.Color('#4B3FE2'),
      attenuationColor: new THREE.Color('#27199C'),
      innerFireColor: new THREE.Color('#8B7CFF'),
      ior: 1.69,
      dispersion: 0.021,
      transmission: 0.88,
      attenuationDistance: 1.2,
      roughness: 0.025,
      innerMetalness: 0.68,
      envIntensity: 2.55,
      backdropCenter: '#F5F4FB',
      backdropEdge: '#E0DDEE',
      stagePlateColor: '#F7F6FC',
      stageBaseColor: '#D6D3E5',
      isDarkStage: false,
    },
    Aquamarine: {
      bodyColor: new THREE.Color('#5EC8E5'),
      attenuationColor: new THREE.Color('#2189A8'),
      innerFireColor: new THREE.Color('#BAE6FD'),
      ior: 1.58,
      dispersion: 0.014,
      transmission: 0.93,
      attenuationDistance: 1.9,
      roughness: 0.02,
      innerMetalness: 0.72,
      envIntensity: 2.75,
      backdropCenter: '#1B2530',
      backdropEdge: '#0B1017',
      stagePlateColor: '#141C25',
      stageBaseColor: '#2A3644',
      isDarkStage: true,
    },
    Alexandrite: {
      bodyColor: new THREE.Color('#2C6E63'),
      attenuationColor: new THREE.Color('#5B2168'),
      innerFireColor: new THREE.Color('#9F67E0'),
      ior: 1.75,
      dispersion: 0.015,
      transmission: 0.87,
      attenuationDistance: 1.15,
      roughness: 0.025,
      innerMetalness: 0.7,
      envIntensity: 2.55,
      backdropCenter: '#F4F3F8',
      backdropEdge: '#DEDCE8',
      stagePlateColor: '#F7F6FA',
      stageBaseColor: '#D5D2E0',
      isDarkStage: false,
    },
    Peridot: {
      bodyColor: new THREE.Color('#7CC400'),
      attenuationColor: new THREE.Color('#3F6D00'),
      innerFireColor: new THREE.Color('#D9F99D'),
      ior: 1.66,
      dispersion: 0.02,
      transmission: 0.91,
      attenuationDistance: 1.45,
      roughness: 0.024,
      innerMetalness: 0.68,
      envIntensity: 2.65,
      backdropCenter: '#1E271C',
      backdropEdge: '#0C110B',
      stagePlateColor: '#161D15',
      stageBaseColor: '#2D3A2B',
      isDarkStage: true,
    },
  };

  const preset = byType[gem.type] || {};
  const baseBody = (preset.bodyColor ?? swatch).clone().lerp(swatch, 0.22);
  const baseAtten = (preset.attenuationColor ?? swatch.clone().multiplyScalar(0.55)).clone();
  const baseFire = (preset.innerFireColor ?? secondary).clone().lerp(secondary, 0.2);

  return {
    bodyColor: baseBody,
    attenuationColor: baseAtten,
    innerFireColor: baseFire,
    specularColor: new THREE.Color('#FFFFFF'),
    ior: preset.ior ?? 1.65,
    dispersion: preset.dispersion ?? 0.018,
    transmission: preset.transmission ?? 0.89,
    attenuationDistance: preset.attenuationDistance ?? 1.3,
    roughness: preset.roughness ?? 0.026,
    innerMetalness: preset.innerMetalness ?? 0.66,
    envIntensity: preset.envIntensity ?? 2.45,
    backdropCenter: preset.backdropCenter ?? '#F6F5F9',
    backdropEdge: preset.backdropEdge ?? '#E2E0EA',
    stagePlateColor: preset.stagePlateColor ?? '#F7F6FA',
    stageBaseColor: preset.stageBaseColor ?? '#D7DAE2',
    isDarkStage: preset.isDarkStage ?? false,
    isDiamond: false,
  };
}

/**
 * Generates an 8-point chamfered octagon perimeter (used for Emerald Cut, Asscher, Radiant).
 */
function buildOctagonContour(halfW: number, halfL: number, chamfer: number): Point2D[] {
  const cw = halfW * chamfer;
  const cl = halfL * chamfer;
  return [
    { x: -halfW + cw, z: -halfL },
    { x: halfW - cw, z: -halfL },
    { x: halfW, z: -halfL + cl },
    { x: halfW, z: halfL - cl },
    { x: halfW - cw, z: halfL },
    { x: -halfW + cw, z: halfL },
    { x: -halfW, z: halfL - cl },
    { x: -halfW, z: -halfL + cl },
  ];
}

/**
 * Samples a closed 2D outline for brilliant & fancy shapes.
 */
function sampleBrilliantContour(shape: GemstoneShape, count: number): Point2D[] {
  const pts: Point2D[] = [];
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    const c = Math.cos(theta);
    const s = Math.sin(theta);

    if (shape === 'Round') {
      pts.push({ x: c * 0.96, z: s * 0.96 });
    } else if (shape === 'Oval') {
      pts.push({ x: c * 0.78, z: s * 1.08 });
    } else if (shape === 'Cushion') {
      // Pillowy superellipse (exponent n = 3.1)
      const n = 3.1;
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * 0.92;
      const sz = Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * 0.98;
      pts.push({ x: sx, z: sz });
    } else if (shape === 'Princess') {
      // Crisp square with subtle corner micro-bevel
      const n = 9.0;
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * 0.9;
      const sz = Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * 0.9;
      pts.push({ x: sx, z: sz });
    } else if (shape === 'Radiant') {
      // Cut-corner rectangular silhouette
      const n = 5.0;
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * 0.82;
      const sz = Math.sign(s) * Math.pow(Math.abs(s), 2 / n) * 1.06;
      pts.push({ x: sx, z: sz });
    } else if (shape === 'Marquise') {
      // Pointed navette almond silhouette
      const x = Math.sign(c) * Math.pow(Math.abs(c), 1.38) * 0.64;
      const z = s * 1.18;
      pts.push({ x, z });
    } else if (shape === 'Pear') {
      // Teardrop silhouette: full rounded belly at +z, crisp tapered point at -z
      const t = theta - Math.PI / 2; // start at pointed tip
      const zNorm = -Math.cos(t); // -1 (tip) -> +1 (belly)
      // Asymmetric teardrop width profile
      const bellyFactor = 0.5 * (1 + zNorm);
      const widthScale = Math.pow(Math.max(0.0001, bellyFactor), 0.36);
      const x = Math.sin(t) * widthScale * 0.82;
      const z = zNorm * 1.12;
      pts.push({ x, z });
    } else if (shape === 'Heart') {
      // Classic faceted heart curve normalized to ~[-0.95, +0.95]
      const t = theta;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hz =
        -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push({ x: (hx / 16.5) * 0.95, z: ((hz - 1.8) / 16.5) * 0.95 });
    } else {
      pts.push({ x: c * 0.96, z: s * 0.96 });
    }
  }
  return pts;
}

/**
 * Helper to push one outward-facing flat triangle (with automatic outward winding verification).
 */
function pushOutwardTriangle(
  positions: number[],
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  interiorCenter: THREE.Vector3,
) {
  const ab = new THREE.Vector3().subVectors(b, a);
  const ac = new THREE.Vector3().subVectors(c, a);
  const normal = new THREE.Vector3().crossVectors(ab, ac);
  const centroid = new THREE.Vector3().add(a).add(b).add(c).multiplyScalar(1 / 3);
  const toOut = new THREE.Vector3().subVectors(centroid, interiorCenter);

  if (normal.dot(toOut) >= 0) {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  } else {
    positions.push(a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z);
  }
}

/**
 * Builds a multi-tier Step-Cut geometry (Emerald Cut or Asscher) with authentic
 * Hall-of-Mirrors parallel crown & pavilion step facets and keel culet.
 */
function buildStepCutGeometry(shape: 'Emerald Cut' | 'Asscher'): THREE.BufferGeometry {
  const isAsscher = shape === 'Asscher';
  const halfW = isAsscher ? 0.9 : 0.78;
  const halfL = isAsscher ? 0.9 : 1.08;
  const chamfer = isAsscher ? 0.3 : 0.25;
  const baseContour = buildOctagonContour(halfW, halfL, chamfer);

  const rings: { scaleX: number; scaleZ: number; y: number }[] = [
    { scaleX: 0.60, scaleZ: 0.62, y: 0.27 },   // Table edge
    { scaleX: 0.74, scaleZ: 0.75, y: 0.19 },   // Crown step 1
    { scaleX: 0.87, scaleZ: 0.88, y: 0.10 },   // Crown step 2
    { scaleX: 1.00, scaleZ: 1.00, y: 0.025 },  // Girdle top
    { scaleX: 1.00, scaleZ: 1.00, y: -0.025 }, // Girdle bottom
    { scaleX: 0.86, scaleZ: 0.87, y: -0.17 },  // Pavilion step 1
    { scaleX: 0.67, scaleZ: 0.69, y: -0.35 },  // Pavilion step 2
    { scaleX: 0.44, scaleZ: 0.48, y: -0.53 },  // Pavilion step 3
    { scaleX: isAsscher ? 0.12 : 0.04, scaleZ: isAsscher ? 0.12 : 0.24, y: -0.68 }, // Keel / Culet
  ];

  const ringPts: THREE.Vector3[][] = rings.map((r) =>
    baseContour.map((p) => new THREE.Vector3(p.x * r.scaleX, r.y, p.z * r.scaleZ)),
  );

  const positions: number[] = [];
  const center = new THREE.Vector3(0, -0.1, 0);
  const n = baseContour.length;

  // 1. Flat Table Cap
  const tableCenter = new THREE.Vector3(0, rings[0].y, 0);
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    pushOutwardTriangle(positions, tableCenter, ringPts[0][next], ringPts[0][i], center);
  }

  // 2. Step Rings (Crown steps, Girdle band, Pavilion steps)
  for (let r = 0; r < ringPts.length - 1; r++) {
    const upper = ringPts[r];
    const lower = ringPts[r + 1];
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      pushOutwardTriangle(positions, upper[i], upper[next], lower[next], center);
      pushOutwardTriangle(positions, upper[i], lower[next], lower[i], center);
    }
  }

  // 3. Culet / Keel Cap
  const lastRing = ringPts[ringPts.length - 1];
  const culetCenter = new THREE.Vector3(0, rings[rings.length - 1].y - 0.01, 0);
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    pushOutwardTriangle(positions, culetCenter, lastRing[i], lastRing[next], center);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Builds an authentic Brilliant / Modified-Brilliant faceted geometry (Round, Oval,
 * Cushion, Pear, Heart, Marquise, Radiant, Princess) with alternating star facets,
 * kite bezel facets, upper girdle triangles, faceted girdle, lower girdle facets,
 * and deep pavilion mains converging cleanly to the culet.
 */
function buildBrilliantCutGeometry(shape: GemstoneShape): THREE.BufferGeometry {
  const N = shape === 'Princess' || shape === 'Radiant' ? 12 : 16;
  const fineContour = sampleBrilliantContour(shape, N * 2);

  // Main vertices (even indices) and half-step vertices (odd indices)
  const mainPts: Point2D[] = [];
  const halfPts: Point2D[] = [];
  for (let i = 0; i < N; i++) {
    mainPts.push(fineContour[i * 2]);
    halfPts.push(fineContour[i * 2 + 1]);
  }

  const tableY = 0.27;
  const crownMidY = 0.145;
  const girdleTopY = 0.025;
  const girdleBotY = -0.025;
  const pavMidY = -0.32;
  const culetY = -0.71;

  const tableRing = mainPts.map((p) => new THREE.Vector3(p.x * 0.56, tableY, p.z * 0.56));
  const starRing = halfPts.map((p) => new THREE.Vector3(p.x * 0.78, crownMidY, p.z * 0.78));
  const girdleTop = fineContour.map((p) => new THREE.Vector3(p.x, girdleTopY, p.z));
  const girdleBot = fineContour.map((p) => new THREE.Vector3(p.x, girdleBotY, p.z));
  const pavMidRing = halfPts.map((p) => new THREE.Vector3(p.x * 0.5, pavMidY, p.z * 0.5));
  const tableCenter = new THREE.Vector3(0, tableY, 0);
  const culet = new THREE.Vector3(0, culetY, 0);
  const interiorCenter = new THREE.Vector3(0, -0.12, 0);

  const positions: number[] = [];

  // 1. Flat Table Facet
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    pushOutwardTriangle(positions, tableCenter, tableRing[next], tableRing[i], interiorCenter);
  }

  // 2. Crown Star Facets + Kite Bezel Facets + Upper Girdle Facets
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    const prev = (i - 1 + N) % N;

    const tCurr = tableRing[i];
    const tNext = tableRing[next];
    const sCurr = starRing[i]; // between i and next
    const sPrev = starRing[prev]; // between prev and i

    const gMain = girdleTop[i * 2];
    const gHalfNext = girdleTop[i * 2 + 1];
    const gMainNext = girdleTop[(next * 2) % (N * 2)];

    // Star facet triangle (Table edge down to star point)
    pushOutwardTriangle(positions, tCurr, tNext, sCurr, interiorCenter);

    // Kite Bezel facet split into 2 co-planar / gently angled crystal triangles
    pushOutwardTriangle(positions, tCurr, sCurr, gMain, interiorCenter);
    pushOutwardTriangle(positions, tCurr, gMain, sPrev, interiorCenter);

    // Upper Girdle facets flanking the star point
    pushOutwardTriangle(positions, sCurr, gHalfNext, gMain, interiorCenter);
    pushOutwardTriangle(positions, sCurr, gMainNext, gHalfNext, interiorCenter);
  }

  // 3. Faceted Girdle Perimeter Band
  for (let k = 0; k < N * 2; k++) {
    const next = (k + 1) % (N * 2);
    pushOutwardTriangle(positions, girdleTop[k], girdleTop[next], girdleBot[next], interiorCenter);
    pushOutwardTriangle(positions, girdleTop[k], girdleBot[next], girdleBot[k], interiorCenter);
  }

  // 4. Lower Girdle Facets + Deep Pavilion Mains converging to Culet
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    const prev = (i - 1 + N) % N;

    const gMain = girdleBot[i * 2];
    const gHalfNext = girdleBot[i * 2 + 1];
    const gMainNext = girdleBot[(next * 2) % (N * 2)];
    const pCurr = pavMidRing[i];
    const pPrev = pavMidRing[prev];

    // Lower girdle triangular facets
    pushOutwardTriangle(positions, gMain, gHalfNext, pCurr, interiorCenter);
    pushOutwardTriangle(positions, gHalfNext, gMainNext, pCurr, interiorCenter);

    // Pavilion main kite facets down to culet
    pushOutwardTriangle(positions, gMain, pCurr, culet, interiorCenter);
    pushOutwardTriangle(positions, gMain, culet, pPrev, interiorCenter);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * Generates the true 3D multi-faceted BufferGeometry for any of the 10 gemstone shapes.
 */
export function buildGemstoneGeometry(shape: GemstoneShape): THREE.BufferGeometry {
  if (shape === 'Emerald Cut' || shape === 'Asscher') {
    return buildStepCutGeometry(shape);
  }
  return buildBrilliantCutGeometry(shape);
}

/**
 * Creates a high-contrast jeweler's studio lightbox PMREM environment map with
 * bright overhead softboxes, side reflection panels, and dark contrast baffles
 * so facets flash sharply during 360° rotation.
 */
export function buildJewelryStudioEnvMap(renderer: THREE.WebGLRenderer): {
  envMap: THREE.Texture;
  dispose: () => void;
} {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color('#20242B');

  const panelGeo = new THREE.PlaneGeometry(1, 1);

  const addPanel = (
    color: number,
    intensity: number,
    pos: [number, number, number],
    scale: [number, number],
    lookTarget: [number, number, number] = [0, 0, 0],
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(panelGeo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.scale.set(scale[0], scale[1], 1);
    m.lookAt(lookTarget[0], lookTarget[1], lookTarget[2]);
    studioScene.add(m);
  };

  // Large crisp overhead softbox diffuser (main crown & table brilliance)
  addPanel(0xffffff, 3.4, [0, 6.5, 0], [8, 8]);
  // High-angle warm-white key light strips (triggers alternating crown flashes)
  addPanel(0xfffaf0, 4.2, [5.5, 4.5, 4.5], [3.4, 5.2]);
  addPanel(0xf0f6ff, 3.8, [-5.5, 4.2, 4.2], [3.0, 5.2]);
  addPanel(0xffffff, 4.0, [0.5, 3.8, -6.0], [5.0, 3.5]);
  // Crisp narrow jeweler's vertical reflection strips around horizon for scintillation
  addPanel(0xffffff, 4.8, [6.2, 1.4, -2.5], [1.4, 4.5]);
  addPanel(0xeef4ff, 4.4, [-6.2, 1.8, -2.0], [1.5, 4.5]);
  addPanel(0xfff5e4, 3.6, [3.2, 1.2, 6.2], [1.8, 3.6]);
  addPanel(0xffffff, 3.2, [-3.6, 1.5, 5.8], [1.6, 3.4]);

  // Dark contrast baffles (create GIA-style high-contrast dark/bright facet definition)
  addPanel(0x0b0e14, 1.0, [4.0, 2.2, 1.0], [2.2, 3.2]);
  addPanel(0x0b0e14, 1.0, [-4.2, 2.0, 1.2], [2.2, 3.2]);
  addPanel(0x10141c, 1.0, [0, 2.2, 5.5], [2.0, 2.4]);

  // Bright neutral white studio floor bounce beneath the pavilion (illuminates deep pavilion facets)
  addPanel(0xf6f6fa, 1.65, [0, -5.5, 0], [12, 12]);

  const rt = pmrem.fromScene(studioScene, 0.015);
  const envMap = rt.texture;

  // Dispose temporary studio scene meshes
  studioScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      if (obj.material instanceof THREE.Material) obj.material.dispose();
    }
  });
  panelGeo.dispose();
  pmrem.dispose();

  return {
    envMap,
    dispose: () => {
      rt.dispose();
    },
  };
}

/**
 * Generates a smooth radial jeweler's studio cove backdrop texture tailored to the
 * gemstone's color (luminous center glow with soft vignette edges).
 */
export function buildStudioBackdropTexture(
  centerHex: string,
  edgeHex: string,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size * 0.44;
    const grad = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.68);
    grad.addColorStop(0, centerHex);
    grad.addColorStop(0.58, centerHex);
    grad.addColorStop(1, edgeHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft studio radial contact shadow texture (no sharp lines or dotted rings).
 */
export function buildSoftShadowTexture(isDarkStage: boolean): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, size * 0.04, cx, cx, size * 0.48);
    const alphaCore = isDarkStage ? 0.58 : 0.34;
    const alphaMid = isDarkStage ? 0.28 : 0.16;
    grad.addColorStop(0, `rgba(4, 8, 12, ${alphaCore})`);
    grad.addColorStop(0.42, `rgba(4, 8, 12, ${alphaMid})`);
    grad.addColorStop(0.75, 'rgba(4, 8, 12, 0.04)');
    grad.addColorStop(1, 'rgba(4, 8, 12, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface GemstoneRig {
  root: THREE.Group;
  turntableGroup: THREE.Group;
  gemGroup: THREE.Group;
  dispose: () => void;
}

/**
 * Builds the complete grounded 3D gemstone + luxury jeweler's optical turntable assembly.
 * The turntable base sits flush at y = 0 with a soft radial contact shadow, an optical satin
 * stage plate matched to the stone's backdrop polarity, an 18K champagne-gold trim ring,
 * a clear acrylic micro-cradle, and the multi-layered faceted gemstone seated directly on the cradle.
 */
export function buildGemstoneRig(
  gem: GemstoneItem,
  isSoftwareGl: boolean,
): GemstoneRig {
  const profile = resolveOpticalProfile(gem);
  const disposables: { dispose: () => void }[] = [];

  const root = new THREE.Group();
  const turntableGroup = new THREE.Group();
  const gemGroup = new THREE.Group();

  // 1. Soft Studio Contact Shadow Plane seated flush at y = 0.001
  const shadowTex = buildSoftShadowTexture(profile.isDarkStage);
  disposables.push(shadowTex);
  const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: profile.isDarkStage ? 0.85 : 0.72,
  });
  disposables.push(shadowGeo, shadowMat);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.001;
  root.add(shadowMesh);

  // 2. Luxury Architectural Turntable Pedestal (seated flush at y = 0)
  // 2a. Brushed Metallic Base Ring (satin dark titanium on dark stage, platinum on light stage)
  const baseGeo = new THREE.CylinderGeometry(1.18, 1.24, 0.075, 48);
  const baseMat = new THREE.MeshStandardMaterial({
    color: profile.stageBaseColor,
    metalness: profile.isDarkStage ? 0.82 : 0.72,
    roughness: profile.isDarkStage ? 0.28 : 0.32,
  });
  disposables.push(baseGeo, baseMat);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = 0.0375;
  baseMesh.receiveShadow = true;
  turntableGroup.add(baseMesh);

  // 2b. Satin Optical Stage Plate (y: 0.075 -> 0.115)
  const stageGeo = new THREE.CylinderGeometry(1.12, 1.15, 0.04, 48);
  const stageMat = new THREE.MeshStandardMaterial({
    color: profile.stagePlateColor,
    metalness: profile.isDarkStage ? 0.14 : 0.04,
    roughness: profile.isDarkStage ? 0.36 : 0.22,
  });
  disposables.push(stageGeo, stageMat);
  const stageMesh = new THREE.Mesh(stageGeo, stageMat);
  stageMesh.position.y = 0.095;
  stageMesh.receiveShadow = true;
  turntableGroup.add(stageMesh);

  // 2c. Fine 18K Champagne Gold Trim Bezel Ring at stage perimeter
  const trimGeo = new THREE.TorusGeometry(1.145, 0.011, 14, 64);
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#D8B774',
    metalness: 0.9,
    roughness: 0.18,
  });
  disposables.push(trimGeo, trimMat);
  const trimMesh = new THREE.Mesh(trimGeo, trimMat);
  trimMesh.rotation.x = Math.PI / 2;
  trimMesh.position.y = 0.092;
  turntableGroup.add(trimMesh);

  // 2d. Minimalist Clear Optical Acrylic Gem Cradle (seats culet cleanly at y = 0.115 -> 0.21)
  const cradleGeo = new THREE.CylinderGeometry(0.24, 0.32, 0.095, 32, 1, true);
  const cradleMat = new THREE.MeshPhysicalMaterial({
    color: profile.isDarkStage ? '#DCE4F2' : '#FFFFFF',
    roughness: 0.1,
    metalness: 0.08,
    transparent: true,
    opacity: profile.isDarkStage ? 0.28 : 0.36,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  disposables.push(cradleGeo, cradleMat);
  const cradleMesh = new THREE.Mesh(cradleGeo, cradleMat);
  cradleMesh.position.y = 0.162;
  turntableGroup.add(cradleMesh);

  // 3. Multi-Layered True 3D Faceted Gemstone Assembly
  const gemGeo = buildGemstoneGeometry(gem.shape);
  disposables.push(gemGeo);

  // Layer A: Internal Total-Internal-Reflection (TIR) Back-Facet Fire Shell
  // Gives razor-sharp dark/bright optical internal pavilion scintillation on both GPU & software WebGL
  const innerMat = new THREE.MeshPhysicalMaterial({
    color: profile.innerFireColor,
    metalness: profile.innerMetalness,
    roughness: profile.isDiamond ? 0.025 : 0.04,
    flatShading: true,
    side: THREE.BackSide,
    envMapIntensity: profile.envIntensity * (profile.isDiamond ? 1.3 : 1.15),
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
  });
  disposables.push(innerMat);
  const innerMesh = new THREE.Mesh(gemGeo, innerMat);
  innerMesh.scale.setScalar(0.974);
  gemGroup.add(innerMesh);

  // Layer B: Outer Physical Optical Crystal Shell (real refraction, IOR, dispersion, clearcoat)
  const outerMat = new THREE.MeshPhysicalMaterial({
    color: profile.bodyColor,
    metalness: isSoftwareGl ? (profile.isDiamond ? 0.24 : 0.1) : 0.0,
    roughness: profile.roughness,
    flatShading: true,
    ior: profile.ior,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.01,
    specularIntensity: 1.0,
    specularColor: profile.specularColor,
    envMapIntensity: profile.envIntensity,
    // On real GPU: true physical volume transmission + prismatic dispersion.
    // On software WebGL: crisp luminous crystal opacity without heavy transmission pass.
    transmission: isSoftwareGl ? 0 : profile.transmission,
    thickness: isSoftwareGl ? 0 : 1.9,
    attenuationColor: profile.attenuationColor,
    attenuationDistance: profile.attenuationDistance,
    dispersion: isSoftwareGl ? 0 : profile.dispersion,
    transparent: isSoftwareGl,
    opacity: isSoftwareGl ? (profile.isDiamond ? 0.72 : 0.8) : 1.0,
  });
  disposables.push(outerMat);
  const outerMesh = new THREE.Mesh(gemGeo, outerMat);
  outerMesh.castShadow = !isSoftwareGl;
  gemGroup.add(outerMesh);

  // Layer C: Delicate Macro-Lens Specular Facet Edge Catch (crisp facet junctions)
  const edgesGeo = new THREE.EdgesGeometry(gemGeo, 14);
  const edgesMat = new THREE.LineBasicMaterial({
    color: profile.isDiamond ? '#FFFFFF' : profile.innerFireColor,
    transparent: true,
    opacity: profile.isDiamond ? 0.34 : 0.18,
    depthWrite: false,
  });
  disposables.push(edgesGeo, edgesMat);
  const edgesMesh = new THREE.LineSegments(edgesGeo, edgesMat);
  edgesMesh.scale.setScalar(1.002);
  gemGroup.add(edgesMesh);

  // Position gemstone so its culet sits cleanly inside the optical acrylic cradle (y = 0.19)
  gemGroup.position.set(0, 0.9, 0);
  // Subtle natural gemological presentation tilt (14° so crown & table greet the studio camera)
  gemGroup.rotation.x = 0.22;

  turntableGroup.add(gemGroup);
  root.add(turntableGroup);

  return {
    root,
    turntableGroup,
    gemGroup,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

