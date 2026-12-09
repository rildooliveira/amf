import type { AssetKey } from './assetManager';
import {
  normalizeBodyType,
  normalizeHairStyle,
  type BodyTypeId,
  type GenderId,
  type HairColorId,
  type HairStyleId,
  type PlayerAppearance,
  type SkinToneId,
  type StartingOutfitColorId,
} from './characterCreator';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

const GENDER_CODE: Record<GenderId, 'm' | 'f' | 'o'> = {
  male: 'm',
  female: 'f',
  other: 'o',
};

const HAIR_LENGTH_CODE: Record<HairStyleId, 'curto' | 'longo'> = {
  short: 'curto',
  long: 'longo',
};

const HAIR_COLOR_CODE: Record<HairColorId, 'preto' | 'castanho' | 'ruivo' | 'loiro' | 'prata'> = {
  ebony: 'preto',
  chestnut: 'castanho',
  auburn: 'ruivo',
  golden: 'loiro',
  silver: 'prata',
};

const SKIN_TARGETS: Record<SkinToneId, Rgb | null> = {
  fair: { r: 244, g: 214, b: 186 }, // Claro
  warm: null, // Native warm tone on the 30 complete sheets
  olive: { r: 176, g: 118, b: 74 }, // Bronze
  deep: { r: 102, g: 58, b: 36 }, // Ébano
};

const OUTFIT_TINTS: Record<string, Rgb | null> = {
  classic: null,
  forest: { r: 52, g: 112, b: 78 },
  plum: { r: 122, g: 58, b: 108 },
  slate: { r: 62, g: 94, b: 132 },
  terracotta: { r: 174, g: 82, b: 58 },
  gothic_overcoat: { r: 44, g: 54, b: 72 },
  market_vest: { r: 70, g: 120, b: 82 },
  navigator_cloak: { r: 38, g: 88, b: 120 },
  atelier_gala: { r: 230, g: 220, b: 200 },
  atelier_velvet: { r: 136, g: 40, b: 70 },
};

const PLATE_ARMOR_RGB: Rgb = { r: 152, g: 170, b: 192 };

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

/**
 * Broad yet precise skin-pixel detector covering bright forehead/nose-bridge/eyelid/cheek
 * highlights as well as midtone and shadowed neck/jaw/hand pixels, while strictly protecting:
 *  (a) Pure desaturated eye sclera whites (R > 235 && G > 235 && B > 235 && |R - B| < 12)
 *  (b) Dark outlines & pupils (luminance < 45)
 *  (c) Green/blue/brown clothing, boots, and golden/auburn/silver/black hair hues
 */
function isWarmSkinPixel(
  r: number,
  g: number,
  b: number,
  hairColor: HairColorId = 'chestnut',
  normY = 0.4,
  frameRow = 0
): boolean {
  const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;

  // (a) Protect pure desaturated white eye sclera
  if (r > 235 && g > 235 && b > 235 && Math.abs(r - b) < 12) return false;
  // (b) Protect crisp dark outlines, eyelashes & pupils
  if (lum255 < 45) return false;

  // (c) Protect green/teal/blue clothing and cool silver/grey pixels
  if (g > r - 2) return false;
  if (b > g + 3) return false;

  const rg = r - g;
  const gb = g - b;
  const rb = r - b;

  // Must have genuine warm peach/skin redness (excludes neutral grays/whites & cool silver hair)
  if (rb < 10) return false;

  // Protect golden/blonde hair (strong yellow bias where G-B greatly exceeds R-G)
  if (hairColor === 'golden' && gb > rg * 1.45 + 16 && rg < 28 && rb > 50) {
    return false;
  }
  // Protect auburn/red hair (very intense saturated orange-red with low blue)
  if (hairColor === 'auburn' && ((rg > 56 && b < 92) || (rb > 118 && b < 82))) {
    return false;
  }

  // On the back-facing row (row 3 = north/costas), the head is covered by hair;
  // only allow exposed nape/ears (normY 0.40..0.52) and hands (normY 0.55..0.74)
  if (frameRow === 3 && normY < 0.39) {
    return false;
  }

  // Upper face / forehead / nose bridge / eyelids / bright cheek highlights (soft pinkish-peach)
  const isBrightSkinHighlight =
    r >= 190 &&
    g >= 140 &&
    b >= 95 &&
    rg >= 4 &&
    gb >= 0 &&
    rb >= 10 &&
    rb <= 116 &&
    rg <= gb * 3.2 + 24;

  // Midtone & shadowed skin (cheeks, chin, neck, ears, hands, wrists)
  const isMidOrShadowSkin =
    r >= 115 &&
    g >= 68 &&
    b >= 42 &&
    rg >= 7 &&
    gb >= 0 &&
    rb >= 14 &&
    rb <= 118 &&
    lum255 >= 82;

  // Extra protection for dark brown leather boots / pants / belts below waist
  if (normY > 0.68 && lum255 < 145) {
    return false;
  }

  return isBrightSkinHighlight || isMidOrShadowSkin;
}

/**
 * Resolves the exact AssetKey for the 30 complete 4x4 protagonist spritesheets:
 * `/assets/sprites/player/complete/player_${genero}_${tamanho}_${cor}.png`
 * Zero separate head/wig overlays!
 */
export function getCompletePlayerSheetKey(
  appearance: Pick<PlayerAppearance, 'gender' | 'hairStyle' | 'hairColor'>
): AssetKey {
  const g = GENDER_CODE[appearance.gender] ?? 'm';
  const len = HAIR_LENGTH_CODE[normalizeHairStyle(appearance.hairStyle)] ?? 'curto';
  const col = HAIR_COLOR_CODE[appearance.hairColor] ?? 'castanho';
  return `playerComplete_${g}_${len}_${col}` as AssetKey;
}

export function getCompletePlayerSheetUrl(
  appearance: Pick<PlayerAppearance, 'gender' | 'hairStyle' | 'hairColor'>
): string {
  const g = GENDER_CODE[appearance.gender] ?? 'm';
  const len = HAIR_LENGTH_CODE[normalizeHairStyle(appearance.hairStyle)] ?? 'curto';
  const col = HAIR_COLOR_CODE[appearance.hairColor] ?? 'castanho';
  return `/assets/sprites/player/complete/player_${g}_${len}_${col}.png`;
}

/**
 * Subtle horizontal proportion scale for the 3 body types, preserving 100% of
 * the native alignment and proportions of the complete 512x512 4x4 spritesheets:
 * - Esguio (`slim`): 0.95x
 * - Padrão (`standard`): 1.00x
 * - Robusto (`sturdy`): 1.12x
 */
export function getBodyScaleX(bodyType: BodyTypeId): number {
  const norm = normalizeBodyType(bodyType);
  if (norm === 'slim') return 0.95;
  if (norm === 'sturdy') return 1.12;
  return 1.0;
}

export function getBodyScaleY(_bodyType: BodyTypeId): number {
  return 1.0;
}

/**
 * Produces a crisp 512x512 4x4 protagonist spritesheet directly from ONE of the 30
 * complete spritesheets (`player_${g}_${len}_${col}.png`) — zero wig or head overlay!
 * Applies uniform relative-luminance skin recoloring and optional subtle torso outfit tint
 * or Iron Plate Armor sheen when equipped.
 */
export function buildCustomizedPlayerSheet(
  completeSheetImg: HTMLImageElement,
  config: PlayerAppearance,
  equippedArmorId: string | null = null
): HTMLCanvasElement {
  const w = completeSheetImg.naturalWidth || 512;
  const h = completeSheetImg.naturalHeight || 512;
  const frameH = Math.max(1, Math.floor(h / 4));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(completeSheetImg, 0, 0, w, h);

  const skinTarget = SKIN_TARGETS[config.skinTone] ?? null;
  const wearingPlateArmor = equippedArmorId === 'gear_armor_plate';
  const outfitKey =
    config.outfitId && config.outfitId !== 'farm_default'
      ? config.outfitId
      : (config.starterOutfitColor ?? 'classic');
  const outfitTint: Rgb | null = wearingPlateArmor
    ? PLATE_ARMOR_RGB
    : OUTFIT_TINTS[outfitKey as StartingOutfitColorId] ?? OUTFIT_TINTS[outfitKey] ?? null;

  // Fast path: native complete sheet requires zero pixel modification!
  if (!skinTarget && !outfitTint) {
    return canvas;
  }

  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    for (let py = 0; py < h; py++) {
      const frameRow = Math.min(3, Math.floor(py / frameH));
      const normY = (py % frameH) / frameH;
      for (let px = 0; px < w; px++) {
        const idx = (py * w + px) * 4;
        if (data[idx + 3] < 24) continue;

        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;
        const lum = lum255 / 255;

        // Protect dark outlines & pupils
        if (lum255 < 45) continue;

        const skinMatch =
          normY >= 0.16 &&
          normY <= 0.78 &&
          isWarmSkinPixel(r, g, b, config.hairColor, normY, frameRow);

        // Uniform skin-tone recoloring preserving smooth facial shading without pale spots
        if (skinTarget && skinMatch) {
          const normalized = Math.max(0.28, Math.min(1.24, lum / 0.78));
          const relLum =
            config.skinTone === 'deep'
              ? Math.pow(normalized, 0.84)
              : Math.pow(normalized, 0.92);
          data[idx] = clampByte(skinTarget.r * relLum);
          data[idx + 1] = clampByte(skinTarget.g * relLum);
          data[idx + 2] = clampByte(skinTarget.b * relLum);
          continue;
        }

        // Optional subtle torso outfit / plate armor tint (strictly below neck, above boots)
        if (
          outfitTint &&
          normY >= 0.46 &&
          normY <= 0.78 &&
          !skinMatch &&
          lum >= 0.18 &&
          lum <= 0.86
        ) {
          const rel = Math.max(0.5, Math.min(1.25, lum / 0.5));
          const blend = wearingPlateArmor ? 0.65 : 0.42;
          const shine = wearingPlateArmor && lum > 0.7 ? 18 : 0;
          data[idx] = clampByte(r * (1 - blend) + outfitTint.r * rel * blend + shine);
          data[idx + 1] = clampByte(g * (1 - blend) + outfitTint.g * rel * blend + shine);
          data[idx + 2] = clampByte(b * (1 - blend) + outfitTint.b * rel * blend + shine);
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Keep crisp native complete sheet cleanly if pixel readback is blocked
  }

  return canvas;
}

const CUSTOM_SHEET_CACHE = new Map<string, HTMLCanvasElement>();

export function getCustomizedPlayerSheet(
  completeSheetImg: HTMLImageElement,
  config: PlayerAppearance,
  equippedArmorId: string | null = null
): HTMLCanvasElement {
  const key = [
    completeSheetImg.currentSrc || completeSheetImg.src,
    config.skinTone,
    config.starterOutfitColor || 'classic',
    config.outfitId || 'farm_default',
    equippedArmorId || 'no_armor',
  ].join('|');

  const cached = CUSTOM_SHEET_CACHE.get(key);
  if (cached) return cached;

  if (CUSTOM_SHEET_CACHE.size > 48) {
    const firstKey = CUSTOM_SHEET_CACHE.keys().next().value;
    if (firstKey) CUSTOM_SHEET_CACHE.delete(firstKey);
  }

  const built = buildCustomizedPlayerSheet(completeSheetImg, config, equippedArmorId);
  CUSTOM_SHEET_CACHE.set(key, built);
  return built;
}

// Memoized subtle clothing tint cache (retained for compatibility if ever needed)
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
