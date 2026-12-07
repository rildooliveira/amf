import type {
  BodyTypeId,
  HairColorId,
  PlayerAppearance,
  SkinToneId,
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
 * Generates a crisp 256x256 offscreen canvas spritesheet from the real 4x4 PNG sheet
 * using ONLY clean pixel-level luminance-preserving palette swaps for Skin Tone,
 * Hair Color, and Tailor Shop Outfits — zero overlay blocks or rectangles on top of the head.
 */
export function buildCustomizedPlayerSheet(
  baseSheetImg: HTMLImageElement,
  config: PlayerAppearance
): HTMLCanvasElement {
  const width = baseSheetImg.naturalWidth || 256;
  const height = baseSheetImg.naturalHeight || 256;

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
  const outfitTarget =
    config.outfitId && config.outfitId !== 'farm_default'
      ? OUTFIT_RECOLORS[config.outfitId] ?? null
      : null;

  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    for (let py = 0; py < height; py++) {
      const localY = py % 64;
      for (let px = 0; px < width; px++) {
        const idx = (py * width + px) * 4;
        const a = data[idx + 3];
        if (a < 28) continue;

        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC - minC;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // A) Skin Tone detection (warm facial & hand tones with moderate saturation)
        const isWarmSkinTone = r > 135 && r > g + 12 && g > b + 8;
        const isSkin = isWarmSkinTone && sat < 145 && localY >= 8 && localY <= 44;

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

        // B) Clean Hair Color palette swap STRICTLY on top of the head (localY 2..15)
        // NEVER touches neck, collar, or shoulders (localY > 15), and excludes skin tones
        const isHeadHairRegion = localY >= 2 && localY <= 15;
        const isHairPixel =
          isHeadHairRegion &&
          !isWarmSkinTone &&
          lum >= 0.11 &&
          lum <= 0.78 &&
          r >= b - 10 &&
          !(g > r + 15 && g > b + 15);

        if (isHairPixel) {
          const t = Math.max(0, Math.min(1, (lum - 0.12) / 0.56));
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

        // C) Tailor Shop Outfit palette swap on torso/clothing (localY 24..56)
        if (outfitTarget && localY >= 24 && localY <= 56 && lum >= 0.13 && lum <= 0.88) {
          const isWarmAccent = r > b + 28 && r > 110 && localY <= 40;
          const target = isWarmAccent ? outfitTarget.accent : outfitTarget.primary;
          const rel = Math.max(0.42, Math.min(1.38, lum / 0.42));
          data[idx] = clampByte(r * 0.18 + target.r * rel * 0.82);
          data[idx + 1] = clampByte(g * 0.18 + target.g * rel * 0.82);
          data[idx + 2] = clampByte(b * 0.18 + target.b * rel * 0.82);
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
    config.outfitId || 'farm_default',
  ].join('|');

  const cached = CUSTOM_SHEET_CACHE.get(key);
  if (cached) return cached;

  if (CUSTOM_SHEET_CACHE.size > 24) {
    const firstKey = CUSTOM_SHEET_CACHE.keys().next().value;
    if (firstKey) CUSTOM_SHEET_CACHE.delete(firstKey);
  }

  const built = buildCustomizedPlayerSheet(baseSheetImg, config);
  CUSTOM_SHEET_CACHE.set(key, built);
  return built;
}
