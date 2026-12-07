import type {
  BodyTypeId,
  HairColorId,
  PlayerAppearance,
  SkinToneId,
  StartingOutfitColorId,
} from './characterCreator';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

const SKIN_TARGETS: Record<SkinToneId, Rgb | null> = {
  fair: null, // Keep original fair tone
  warm: { r: 224, g: 172, b: 120 }, // #E0AC78 Dourado
  olive: { r: 168, g: 107, b: 67 }, // #A86B43 Bronze
  deep: { r: 89, g: 52, b: 36 }, // #593424 Ébano
};

const HAIR_TARGETS: Record<HairColorId, { base: Rgb; light: Rgb; dark: Rgb }> = {
  ebony: {
    base: { r: 31, g: 34, b: 42 },
    light: { r: 62, g: 68, b: 84 },
    dark: { r: 16, g: 18, b: 24 },
  },
  chestnut: {
    base: { r: 107, g: 62, b: 38 },
    light: { r: 146, g: 91, b: 58 },
    dark: { r: 62, g: 34, b: 20 },
  },
  auburn: {
    base: { r: 186, g: 75, b: 37 },
    light: { r: 222, g: 112, b: 68 },
    dark: { r: 118, g: 42, b: 20 },
  },
  golden: {
    base: { r: 232, g: 195, b: 90 },
    light: { r: 250, g: 224, b: 140 },
    dark: { r: 156, g: 120, b: 44 },
  },
  silver: {
    base: { r: 198, g: 209, b: 222 },
    light: { r: 232, g: 240, b: 248 },
    dark: { r: 118, g: 132, b: 150 },
  },
};

interface OutfitRecolor {
  primary: Rgb;
  accent: Rgb;
}

const STARTER_OUTFIT_RECOLORS: Record<StartingOutfitColorId, OutfitRecolor | null> = {
  classic: null, // Preserves original pixel-art starting clothes
  forest: {
    primary: { r: 46, g: 94, b: 70 }, // Deep forest green
    accent: { r: 214, g: 174, b: 86 }, // Warm meadow gold
  },
  plum: {
    primary: { r: 104, g: 52, b: 94 }, // Cozy-gothic royal plum
    accent: { r: 217, g: 155, b: 120 }, // Vintage rose-gold
  },
  slate: {
    primary: { r: 52, g: 78, b: 108 }, // Stormy Victorian slate blue
    accent: { r: 162, g: 196, b: 220 }, // Mist-silver trim
  },
  terracotta: {
    primary: { r: 155, g: 72, b: 52 }, // Warm autumn terracotta
    accent: { r: 226, g: 180, b: 110 }, // Golden ochre trim
  },
};

const OUTFIT_RECOLORS: Record<string, OutfitRecolor> = {
  gothic_overcoat: {
    primary: { r: 30, g: 52, b: 68 }, // Deep petrol-slate gothic overcoat
    accent: { r: 158, g: 42, b: 43 }, // Crimson gothic scarf/trim
  },
  market_vest: {
    primary: { r: 118, g: 38, b: 52 }, // Burgundy festival vest
    accent: { r: 217, g: 180, b: 91 }, // Civic gold trim
  },
  navigator_cloak: {
    primary: { r: 28, g: 64, b: 98 }, // Deep naval blue sea-cloak
    accent: { r: 63, g: 224, b: 160 }, // Runic emerald lining
  },
};

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function rgbDist(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function isWarmSkinPixel(r: number, g: number, b: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return r > 138 && r > g + 14 && g > b + 10 && sat < 145;
}

function isClothingBarrierPixel(r: number, g: number, b: number): boolean {
  // Green tunic / headband / olive cap
  if (g > r + 5 && g > b + 6) return true;
  if (g >= r - 2 && g > b + 12 && r < 125) return true;
  // Cool slate-blue overalls or blue/grey eyes
  if (b > r + 4 && b > 52) return true;
  // Bright terracotta/orange scarf (other protagonist)
  if (r > 135 && g > 62 && r - b > 60 && r - g > 26) return true;
  return false;
}

function isHairSeedOrFillCandidate(r: number, g: number, b: number, a: number): boolean {
  if (a < 28) return false;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  // Stop at 1px pixel-art black outlines and bright eye sclera
  if (lum < 0.115 || lum > 0.68) return false;
  if (isWarmSkinPixel(r, g, b)) return false;
  if (isClothingBarrierPixel(r, g, b)) return false;
  // Natural brown/dark-brown hair chromaticity
  return r >= b - 6 && r >= g - 4;
}

/**
 * Distinct horizontal & vertical body proportion multipliers anchored at the feet.
 * Esguio = 0.84x / 1.03y, Padrão = 1.00x / 1.00y, Robusto = 1.20x / 0.98y.
 */
export function getBodyScaleX(bodyType: BodyTypeId): number {
  if (bodyType === 'slim') return 0.84;
  if (bodyType === 'sturdy') return 1.2;
  return 1.0;
}

export function getBodyScaleY(bodyType: BodyTypeId): number {
  if (bodyType === 'slim') return 1.03;
  if (bodyType === 'sturdy') return 0.98;
  return 1.0;
}

/**
 * Generates a crisp 256x256 offscreen canvas spritesheet from the real 4x4 PNG sheet using:
 * 1) Per-frame 64x64 BFS Flood-Fill starting from crown hair pixels (localY 3..14), expanding
 *    smoothly down to the very tips of long hair while stopping strictly at pixel-art outlines,
 *    skin tones, eyes, headbands/caps, and clothing colors.
 * 2) Clean luminance-preserving Skin Tone swap.
 * 3) Clean Starting Outfit Color / Tailor Shop Outfit palette swap on clothing pixels only.
 */
export function buildCustomizedPlayerSheet(
  baseSheetImg: HTMLImageElement,
  config: PlayerAppearance
): HTMLCanvasElement {
  const width = baseSheetImg.naturalWidth || 512;
  const height = baseSheetImg.naturalHeight || 512;
  const frameW = Math.max(1, Math.floor(width / 4));
  const frameH = Math.max(1, Math.floor(height / 4));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(baseSheetImg, 0, 0, width, height);

  const skinTarget = SKIN_TARGETS[config.skinTone] ?? null;
  const hairTarget = HAIR_TARGETS[config.hairColor] ?? HAIR_TARGETS.chestnut;
  const tailorOutfitTarget =
    config.outfitId && config.outfitId !== 'farm_default'
      ? OUTFIT_RECOLORS[config.outfitId] ?? null
      : null;
  const starterColorId = config.starterOutfitColor ?? 'classic';
  const activeOutfitTarget = tailorOutfitTarget ?? STARTER_OUTFIT_RECOLORS[starterColorId] ?? null;

  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const orig = new Uint8ClampedArray(data);

    // 1. Per-frame dynamic (frameW x frameH) BFS flood-fill for Hat / Hair crown only — NEVER touches eyes/face
    const hairMask = new Uint8Array(width * height);
    const seedMinY = Math.max(1, Math.floor(frameH * 0.04));
    const seedMaxY = Math.floor(frameH * 0.21);
    const seedMinX = Math.floor(frameW * 0.24);
    const seedMaxX = Math.floor(frameW * 0.76);
    const boundMinX = Math.floor(frameW * 0.17);
    const boundMaxX = Math.floor(frameW * 0.83);
    // Max vertical reach of hat/hair per silhouette (strictly keeping eyes & lower face protected)
    const maxHairY = Math.floor(
      frameH * (config.gender === 'female' ? 0.50 : config.gender === 'other' ? 0.36 : 0.25)
    );
    const eyeGuardMinX = Math.floor(frameW * 0.34);
    const eyeGuardMaxX = Math.floor(frameW * 0.66);
    const eyeGuardMinY = Math.floor(frameH * 0.21);
    const eyeGuardMaxY = Math.floor(frameH * 0.36);

    const queue = new Int32Array(frameW * frameH);

    for (let fr = 0; fr < 4; fr++) {
      for (let fc = 0; fc < 4; fc++) {
        const ox = fc * frameW;
        const oy = fr * frameH;
        const visited = new Uint8Array(frameW * frameH);
        let qHead = 0;
        let qTail = 0;
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let seedCount = 0;

        // Protect eyes & face center on front/side rows (row 3 is back-facing so long hair flows freely)
        const protectFaceCenter = fr !== 3;

        for (let ly = seedMinY; ly <= seedMaxY; ly++) {
          for (let lx = seedMinX; lx <= seedMaxX; lx++) {
            const px = ox + lx;
            const py = oy + ly;
            const pIdx = (py * width + px) * 4;
            const r = orig[pIdx];
            const g = orig[pIdx + 1];
            const b = orig[pIdx + 2];
            const a = orig[pIdx + 3];
            if (!isHairSeedOrFillCandidate(r, g, b, a)) continue;

            const cell = ly * frameW + lx;
            visited[cell] = 1;
            hairMask[py * width + px] = 1;
            queue[qTail++] = cell;
            sumR += r;
            sumG += g;
            sumB += b;
            seedCount += 1;
          }
        }

        if (seedCount === 0) continue;
        const meanR = sumR / seedCount;
        const meanG = sumG / seedCount;
        const meanB = sumB / seedCount;

        while (qHead < qTail) {
          const cell = queue[qHead++];
          const lx = cell % frameW;
          const ly = (cell / frameW) | 0;
          const cIdx = ((oy + ly) * width + (ox + lx)) * 4;
          const cr = orig[cIdx];
          const cg = orig[cIdx + 1];
          const cb = orig[cIdx + 2];

          const neighbors = [
            [lx - 1, ly],
            [lx + 1, ly],
            [lx, ly - 1],
            [lx, ly + 1],
          ];

          for (let i = 0; i < 4; i++) {
            const nx = neighbors[i][0];
            const ny = neighbors[i][1];
            if (nx < boundMinX || nx > boundMaxX || ny < 2 || ny > maxHairY) continue;
            // Strict face & eyes exclusion zone on front/left/right frames
            if (
              protectFaceCenter &&
              nx >= eyeGuardMinX &&
              nx <= eyeGuardMaxX &&
              ny >= eyeGuardMinY &&
              ny <= eyeGuardMaxY
            ) {
              continue;
            }
            const nCell = ny * frameW + nx;
            if (visited[nCell]) continue;

            const npx = ox + nx;
            const npy = oy + ny;
            const nIdx = (npy * width + npx) * 4;
            const nr = orig[nIdx];
            const ng = orig[nIdx + 1];
            const nb = orig[nIdx + 2];
            const na = orig[nIdx + 3];

            if (!isHairSeedOrFillCandidate(nr, ng, nb, na)) continue;
            if (rgbDist(cr, cg, cb, nr, ng, nb) > 52) continue;
            if (rgbDist(meanR, meanG, meanB, nr, ng, nb) > 84) continue;

            visited[nCell] = 1;
            hairMask[npy * width + npx] = 1;
            queue[qTail++] = nCell;
          }
        }
      }
    }

    // 2. Apply Hat/Hair, Skin, and Outfit recolors using normalized frame coordinates
    for (let py = 0; py < height; py++) {
      const localY = py % frameH;
      const normY = localY / frameH;
      for (let px = 0; px < width; px++) {
        const flat = py * width + px;
        const idx = flat * 4;
        const a = orig[idx + 3];
        if (a < 28) continue;

        const r = orig[idx];
        const g = orig[idx + 1];
        const b = orig[idx + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // A) Segmented Hat / Hair pixels (strictly crown & locks, zero eyes/face/clothing bleed)
        if (hairMask[flat]) {
          const t = Math.max(0, Math.min(1, (lum - 0.12) / 0.52));
          let outR: number;
          let outG: number;
          let outB: number;
          if (t < 0.5) {
            const k = t * 2;
            outR = hairTarget.dark.r + (hairTarget.base.r - hairTarget.dark.r) * k;
            outG = hairTarget.dark.g + (hairTarget.base.g - hairTarget.dark.g) * k;
            outB = hairTarget.dark.b + (hairTarget.base.b - hairTarget.dark.b) * k;
          } else {
            const k = (t - 0.5) * 2;
            outR = hairTarget.base.r + (hairTarget.light.r - hairTarget.base.r) * k;
            outG = hairTarget.base.g + (hairTarget.light.g - hairTarget.base.g) * k;
            outB = hairTarget.base.b + (hairTarget.light.b - hairTarget.base.b) * k;
          }
          data[idx] = clampByte(outR);
          data[idx + 1] = clampByte(outG);
          data[idx + 2] = clampByte(outB);
          continue;
        }

        // B) Skin Tone pixels (face, neck & hands)
        const isSkin = isWarmSkinPixel(r, g, b) && normY >= 0.12 && normY <= 0.72;
        if (isSkin) {
          if (skinTarget) {
            const relLum = Math.max(0.45, Math.min(1.26, lum / 0.74));
            if (config.skinTone === 'deep') {
              const hlBoost = lum > 0.82 ? 1.28 : 1.0;
              data[idx] = clampByte(skinTarget.r * relLum * hlBoost + (lum > 0.84 ? 18 : 0));
              data[idx + 1] = clampByte(skinTarget.g * relLum * hlBoost + (lum > 0.84 ? 12 : 0));
              data[idx + 2] = clampByte(skinTarget.b * relLum * hlBoost + (lum > 0.84 ? 8 : 0));
            } else {
              data[idx] = clampByte(skinTarget.r * relLum);
              data[idx + 1] = clampByte(skinTarget.g * relLum);
              data[idx + 2] = clampByte(skinTarget.b * relLum);
            }
          }
          continue;
        }

        // C) Starting Outfit Color / Tailor Shop Outfit palette swap (strictly clothing)
        if (activeOutfitTarget && normY >= 0.30 && normY <= 0.86 && lum >= 0.13 && lum <= 0.88) {
          const isWarmAccent = r > b + 28 && r > 110 && normY <= 0.62;
          const target = isWarmAccent ? activeOutfitTarget.accent : activeOutfitTarget.primary;
          const rel = Math.max(0.42, Math.min(1.38, lum / 0.42));
          data[idx] = clampByte(r * 0.16 + target.r * rel * 0.84);
          data[idx + 1] = clampByte(g * 0.16 + target.g * rel * 0.84);
          data[idx + 2] = clampByte(b * 0.16 + target.b * rel * 0.84);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Keep base image cleanly if pixel read is blocked
  }

  return canvas;
}

// Memoized cache: regenerates ONLY when appearance or base sheet changes
const CUSTOM_SHEET_CACHE = new Map<string, HTMLCanvasElement>();

export function getCustomizedPlayerSheet(
  baseSheetImg: HTMLImageElement,
  config: PlayerAppearance
): HTMLCanvasElement {
  const key = [
    baseSheetImg.currentSrc || baseSheetImg.src,
    config.gender,
    config.skinTone,
    config.hairColor,
    config.starterOutfitColor || 'classic',
    config.outfitId || 'farm_default',
  ].join('|');

  const cached = CUSTOM_SHEET_CACHE.get(key);
  if (cached) return cached;

  if (CUSTOM_SHEET_CACHE.size > 32) {
    const firstKey = CUSTOM_SHEET_CACHE.keys().next().value;
    if (firstKey) CUSTOM_SHEET_CACHE.delete(firstKey);
  }

  const built = buildCustomizedPlayerSheet(baseSheetImg, config);
  CUSTOM_SHEET_CACHE.set(key, built);
  return built;
}

// Memoized subtle clothing tint cache for the 10 Town Citizens (reusing HD 512x512 NPC sheets)
const CITIZEN_TINT_CACHE = new Map<string, HTMLCanvasElement>();

export function getTintedCitizenSheet(
  baseSheetImg: HTMLImageElement,
  tintHex: string
): HTMLCanvasElement {
  const key = `${baseSheetImg.currentSrc || baseSheetImg.src}|${tintHex}`;
  const cached = CITIZEN_TINT_CACHE.get(key);
  if (cached) return cached;

  const width = baseSheetImg.naturalWidth || 512;
  const height = baseSheetImg.naturalHeight || 512;
  const frameH = Math.max(1, Math.floor(height / 4));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(baseSheetImg, 0, 0, width, height);

  const clean = tintHex.replace('#', '');
  const tr = parseInt(clean.slice(0, 2), 16) || 120;
  const tg = parseInt(clean.slice(2, 4), 16) || 120;
  const tb = parseInt(clean.slice(4, 6), 16) || 120;

  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    for (let py = 0; py < height; py++) {
      const normY = (py % frameH) / frameH;
      if (normY < 0.32 || normY > 0.86) continue;
      for (let px = 0; px < width; px++) {
        const idx = (py * width + px) * 4;
        if (data[idx + 3] < 28) continue;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        if (lum < 0.14 || lum > 0.85 || isWarmSkinPixel(r, g, b)) continue;
        const rel = Math.max(0.45, Math.min(1.3, lum / 0.48));
        data[idx] = clampByte(r * 0.42 + tr * rel * 0.58);
        data[idx + 1] = clampByte(g * 0.42 + tg * rel * 0.58);
        data[idx + 2] = clampByte(b * 0.42 + tb * rel * 0.58);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Fallback cleanly to untinted sheet
  }

  CITIZEN_TINT_CACHE.set(key, canvas);
  return canvas;
}

