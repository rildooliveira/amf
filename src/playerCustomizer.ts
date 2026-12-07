import type {
  BodyTypeId,
  HairColorId,
  HairStyleId,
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

const HAIR_TARGETS: Record<HairColorId, { base: Rgb; light: Rgb; dark: Rgb; hex: string; lightHex: string; darkHex: string }> = {
  ebony: {
    base: { r: 31, g: 34, b: 42 },
    light: { r: 62, g: 68, b: 84 },
    dark: { r: 16, g: 18, b: 24 },
    hex: '#1F222A',
    lightHex: '#3E4454',
    darkHex: '#101218',
  },
  chestnut: {
    base: { r: 107, g: 62, b: 38 },
    light: { r: 146, g: 91, b: 58 },
    dark: { r: 62, g: 34, b: 20 },
    hex: '#6B3E26',
    lightHex: '#925B3A',
    darkHex: '#3E2214',
  },
  auburn: {
    base: { r: 186, g: 75, b: 37 },
    light: { r: 222, g: 112, b: 68 },
    dark: { r: 118, g: 42, b: 20 },
    hex: '#BA4B25',
    lightHex: '#DE7044',
    darkHex: '#762A14',
  },
  golden: {
    base: { r: 232, g: 195, b: 90 },
    light: { r: 250, g: 224, b: 140 },
    dark: { r: 156, g: 120, b: 44 },
    hex: '#E8C35A',
    lightHex: '#FAE08C',
    darkHex: '#9C782C',
  },
  silver: {
    base: { r: 198, g: 209, b: 222 },
    light: { r: 232, g: 240, b: 248 },
    dark: { r: 118, g: 132, b: 150 },
    hex: '#C6D1DE',
    lightHex: '#E8F0F8',
    darkHex: '#768496',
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
 * Real horizontal body proportion multiplier while keeping sprite height and feet centered.
 */
export function getBodyScaleX(bodyType: BodyTypeId): number {
  if (bodyType === 'slim') return 0.86;
  if (bodyType === 'sturdy') return 1.16;
  return 1.0;
}

/**
 * Generates a customized 256x256 offscreen canvas spritesheet from the base 4x4 PNG sheet
 * applying luminance-preserving skin palette swap, hair recoloring, pixel-art hairstyle overlays
 * across all 16 directional/walk frames, and Tailor Shop outfit palette swaps.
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

  // 1. Pixel-level luminance-preserving Palette Swap (Skin, Hair, Outfit)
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
        const isSkin =
          r > 135 &&
          r > g + 12 &&
          g > b + 8 &&
          sat < 145 &&
          localY >= 8 &&
          localY <= 44;

        if (isSkin) {
          if (skinTarget) {
            // Preserve highlight & shading relative to average fair skin luminance (~0.74)
            const relLum = Math.max(0.45, Math.min(1.26, lum / 0.74));
            if (config.skinTone === 'deep') {
              // Preserve crisp facial specular highlights on deep skin tone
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

        // B) Hair Color recoloring in upper head region (localY 2..26)
        // Skip near-pure-black outline/eyes (lum < 0.11) and bright white eye glints (lum > 0.90)
        const isHeadHairRegion = localY >= 2 && localY <= 26;
        const isHairPixel =
          isHeadHairRegion &&
          lum >= 0.11 &&
          lum <= 0.78 &&
          // Natural hair hues in base PNGs (warm brown, chestnut, dark auburn, muted crown shades)
          r >= b - 10 &&
          !(g > r + 15 && g > b + 15);

        if (isHairPixel) {
          // Remap luminance smoothly across dark -> base -> highlight of chosen hair color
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
          // Warm scarf/collar/accent pixels vs primary coat/tunic pixels
          const isWarmAccent = r > b + 28 && r > 110 && localY <= 40;
          const target = isWarmAccent ? outfitTarget.accent : outfitTarget.primary;
          const rel = Math.max(0.42, Math.min(1.38, lum / 0.42));
          // Blend 82% toward chosen outfit color to keep crisp pixel-art shading & folds
          data[idx] = clampByte(r * 0.18 + target.r * rel * 0.82);
          data[idx + 1] = clampByte(g * 0.18 + target.g * rel * 0.82);
          data[idx + 2] = clampByte(b * 0.18 + target.b * rel * 0.82);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  } catch {
    // If canvas is tainted (should never happen for local /assets/ PNGs), keep base image
  }

  // 2. Crisp Pixel-Art Hairstyle Complement on each of the 16 frames (4x4 grid, 64x64 each)
  if (config.hairStyle !== 'short') {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const fx = col * 64;
        const fy = row * 64;
        // Subtle 1px walk step rhythm on walking frames (cols 1 & 3)
        const bobY = col === 1 || col === 3 ? -1 : 0;
        drawHairStyleComplement(
          ctx,
          fx,
          fy + bobY,
          row,
          config.hairStyle,
          hairTarget.hex,
          hairTarget.lightHex,
          hairTarget.darkHex
        );
      }
    }
  }

  return canvas;
}

/**
 * Draws clean, outlined pixel-art hairstyle silhouettes anchored to the 64x64 frame head
 * (head crown sits around local x=21..42, local y=4..24).
 * row 0 = Front (South), row 1 = Left (West), row 2 = Right (East), row 3 = Back (North)
 */
function drawHairStyleComplement(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  row: number,
  style: HairStyleId,
  base: string,
  light: string,
  dark: string
): void {
  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(fx + x, fy + y, w, h);
  };

  switch (style) {
    case 'long': {
      if (row === 0) {
        // Front: flowing side locks draping down onto shoulders
        px(18, 13, 5, 19, dark);
        px(19, 14, 3, 17, base);
        px(20, 15, 1, 10, light);

        px(41, 13, 5, 19, dark);
        px(42, 14, 3, 17, base);
        px(43, 15, 1, 10, light);
      } else if (row === 1) {
        // Left (West): long cascade falling down the back (right side of head)
        px(34, 12, 11, 21, dark);
        px(35, 13, 9, 19, base);
        px(37, 15, 3, 12, light);
      } else if (row === 2) {
        // Right (East): long cascade falling down the back (left side of head)
        px(19, 12, 11, 21, dark);
        px(20, 13, 9, 19, base);
        px(23, 15, 3, 12, light);
      } else {
        // Back (North): full lush back waterfall of hair covering neck & upper shoulders
        px(19, 12, 26, 22, dark);
        px(20, 13, 24, 20, base);
        px(23, 15, 5, 13, light);
        px(34, 16, 4, 11, light);
        // Tapered bottom tips
        px(22, 33, 20, 3, dark);
        px(23, 33, 18, 2, base);
      }
      break;
    }

    case 'curly': {
      // Rounded voluminous textured curls around crown & sides
      px(21, 2, 22, 6, dark);
      px(22, 3, 20, 4, base);
      px(25, 3, 5, 2, light);
      px(34, 3, 5, 2, light);

      if (row === 0) {
        px(17, 7, 6, 15, dark);
        px(18, 8, 4, 13, base);
        px(19, 9, 2, 4, light);
        px(41, 7, 6, 15, dark);
        px(42, 8, 4, 13, base);
        px(43, 9, 2, 4, light);
      } else if (row === 1) {
        px(35, 7, 10, 17, dark);
        px(36, 8, 8, 15, base);
        px(38, 10, 3, 5, light);
        px(39, 17, 3, 4, light);
      } else if (row === 2) {
        px(19, 7, 10, 17, dark);
        px(20, 8, 8, 15, base);
        px(22, 10, 3, 5, light);
        px(21, 17, 3, 4, light);
      } else {
        px(17, 7, 30, 18, dark);
        px(18, 8, 28, 16, base);
        px(21, 10, 5, 4, light);
        px(31, 9, 5, 4, light);
        px(38, 13, 4, 4, light);
        px(24, 17, 6, 3, light);
      }
      break;
    }

    case 'bun': {
      // Distinct pixel top-knot / nape bun with civic gold hairband
      if (row === 0 || row === 3) {
        // Centered top-knot bun (visible from front & back)
        px(26, 0, 12, 8, dark);
        px(27, 1, 10, 6, base);
        px(29, 1, 4, 3, light);
        // Gold ribbon tie at bun base
        px(27, 7, 10, 2, '#D9B45B');
      } else if (row === 1) {
        // Facing West -> bun sits cleanly at upper-back right
        px(35, 2, 10, 9, dark);
        px(36, 3, 8, 7, base);
        px(38, 4, 3, 3, light);
        px(35, 9, 8, 2, '#D9B45B');
      } else {
        // Facing East -> bun sits cleanly at upper-back left
        px(19, 2, 10, 9, dark);
        px(20, 3, 8, 7, base);
        px(22, 4, 3, 3, light);
        px(21, 9, 8, 2, '#D9B45B');
      }
      break;
    }

    case 'spiky': {
      // Expressive pointed pixel spikes across crown
      // Left spike
      px(20, 2, 5, 7, dark);
      px(21, 3, 3, 5, base);
      px(21, 3, 2, 2, light);
      // Tall center-left spike
      px(26, 0, 6, 8, dark);
      px(27, 1, 4, 6, base);
      px(28, 1, 2, 3, light);
      // Tall center-right spike
      px(33, 1, 6, 8, dark);
      px(34, 2, 4, 6, base);
      px(35, 2, 2, 2, light);
      // Right outer spike
      px(39, 3, 5, 7, dark);
      px(40, 4, 3, 5, base);

      if (row === 1) {
        // Extra trailing back spikes when facing left
        px(41, 8, 5, 5, dark);
        px(41, 9, 4, 3, base);
      } else if (row === 2) {
        // Extra trailing back spikes when facing right
        px(18, 8, 5, 5, dark);
        px(19, 9, 4, 3, base);
      }
      break;
    }

    case 'short':
    default:
      break;
  }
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
    config.hairStyle,
    config.hairColor,
    config.outfitId || 'farm_default',
  ].join('|');

  const cached = CUSTOM_SHEET_CACHE.get(key);
  if (cached) return cached;

  // Keep cache bounded cleanly
  if (CUSTOM_SHEET_CACHE.size > 24) {
    const firstKey = CUSTOM_SHEET_CACHE.keys().next().value;
    if (firstKey) CUSTOM_SHEET_CACHE.delete(firstKey);
  }

  const built = buildCustomizedPlayerSheet(baseSheetImg, config);
  CUSTOM_SHEET_CACHE.set(key, built);
  return built;
}
