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
  traje_classico_vale: null,
  forest: { r: 52, g: 122, b: 82 },
  plum: { r: 132, g: 64, b: 120 },
  traje_ameixa_noturna: { r: 132, g: 64, b: 120 },
  slate: { r: 72, g: 108, b: 148 },
  traje_ardosia_nevoa: { r: 72, g: 108, b: 148 },
  terracotta: { r: 184, g: 88, b: 62 },
  traje_terracota_colheita: { r: 184, g: 88, b: 62 },
  traje_guardiao_bruma: { r: 44, g: 162, b: 132 },
  traje_alquimista_real: { r: 212, g: 162, b: 74 },
  gothic_overcoat: { r: 52, g: 64, b: 88 },
  market_vest: { r: 74, g: 130, b: 86 },
  navigator_cloak: { r: 46, g: 98, b: 138 },
  atelier_gala: { r: 226, g: 214, b: 192 },
  atelier_velvet: { r: 148, g: 44, b: 76 },
  traje_couro_explorador: { r: 148, g: 96, b: 56 },
  traje_casaco_nobre_gotico: { r: 46, g: 48, b: 72 },
  traje_armadura_cristal_bruma: { r: 68, g: 192, b: 172 },
  traje_real_gala: { r: 164, g: 44, b: 68 },
};

const ARMOR_TINTS: Record<string, { rgb: Rgb; metallic?: boolean }> = {
  gear_armor_plate: { rgb: { r: 158, g: 176, b: 198 }, metallic: true },
  gear_leather_tunic: { rgb: { r: 148, g: 96, b: 56 } },
  gear_gothic_coat: { rgb: { r: 46, g: 48, b: 72 } },
  gear_crystal_armor: { rgb: { r: 68, g: 192, b: 172 }, metallic: true },
  gear_royal_gala: { rgb: { r: 164, g: 44, b: 68 }, metallic: true },
};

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
 * Full-coverage tunic detector for the 30 complete spritesheets (`player_*.png`).
 * Captures 100% of the green/olive shirt — including upper chest, collar, shoulders,
 * sleeves, bright sunlit highlights, and deep olive shadow folds (normY 0.28..0.78) —
 * while strictly protecting skin, hair, brown leather belt/buckles, dark trousers, and boots.
 */
function isGreenTunicPixel(
  r: number,
  g: number,
  b: number,
  normY: number,
  lum255: number
): boolean {
  // Torso band from collar/shoulders (0.28) down to tunic hem (0.78)
  if (normY < 0.28 || normY > 0.78) return false;
  if (lum255 < 34 || lum255 > 236) return false;

  // Exclude clear warm brown leather (belts, straps, trousers, boots) where R significantly leads G
  if (r > g + 16) return false;
  // Exclude pure blue-grey trousers/denim where B clearly leads G
  if (b > g + 10) return false;

  // Primary forest/sage/olive green tunic pixels (G is dominant or co-dominant with slight olive warmth)
  const isClearGreen = g >= r - 2 && g >= b + 4;
  // Highlighted collar/shoulder sage-cream folds & warm olive midtones
  const isOliveHighlight = g >= r - 10 && g >= b + 6 && r - b >= 4 && lum255 >= 70;
  // Deep shadowed moss-green armpit/collar/sleeve folds
  const isShadowOlive =
    normY >= 0.34 &&
    normY <= 0.74 &&
    g >= r - 4 &&
    g >= b + 2 &&
    lum255 >= 36 &&
    lum255 <= 125;

  return isClearGreen || isOliveHighlight || isShadowOlive;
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
 * Applies uniform relative-luminance skin recoloring and 100% full-tunic outfit recoloring
 * (shoulders, collar, upper chest, sleeves & shadows) while protecting hair, belt, pants & boots.
 */
export function buildCustomizedPlayerSheet(
  completeSheetImg: HTMLImageElement,
  config: PlayerAppearance,
  equippedArmorId: string | null = null,
  cosmeticOutfitId: string | null = null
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
  const armorStyle = equippedArmorId ? ARMOR_TINTS[equippedArmorId] ?? null : null;
  const hasCosmeticOverride = Boolean(cosmeticOutfitId && cosmeticOutfitId !== 'traje_classico_vale');
  const outfitKey = hasCosmeticOverride
    ? cosmeticOutfitId!
    : config.outfitId && config.outfitId !== 'farm_default'
    ? config.outfitId
    : (config.starterOutfitColor ?? 'classic');
  const wearingMetallicArmor = Boolean(
    (!hasCosmeticOverride && armorStyle?.metallic) ||
      cosmeticOutfitId === 'traje_armadura_cristal_bruma' ||
      cosmeticOutfitId === 'traje_real_gala'
  );
  const outfitTint: Rgb | null = hasCosmeticOverride
    ? OUTFIT_TINTS[outfitKey] ?? null
    : armorStyle
    ? armorStyle.rgb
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
        if (lum255 < 34) continue;

        const skinMatch =
          lum255 >= 45 &&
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

        // 100% uniform green-tunic recoloring (upper chest, collar, shoulders, sleeves & shadows)
        if (outfitTint && !skinMatch && isGreenTunicPixel(r, g, b, normY, lum255)) {
          // Preserve relative tunic shading/highlights by normalizing against mid-tunic luminance (~0.44)
          const rel = Math.max(0.32, Math.min(1.48, Math.pow(lum / 0.44, 0.94)));
          const shine = wearingMetallicArmor && lum > 0.62 ? 24 : 0;
          data[idx] = clampByte(outfitTint.r * rel + shine);
          data[idx + 1] = clampByte(outfitTint.g * rel + shine);
          data[idx + 2] = clampByte(outfitTint.b * rel + shine);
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
  equippedArmorId: string | null = null,
  cosmeticOutfitId: string | null = null
): HTMLCanvasElement {
  const key = [
    completeSheetImg.currentSrc || completeSheetImg.src,
    config.skinTone,
    config.starterOutfitColor || 'classic',
    config.outfitId || 'farm_default',
    equippedArmorId || 'no_armor',
    cosmeticOutfitId || 'traje_classico_vale',
  ].join('|');

  const cached = CUSTOM_SHEET_CACHE.get(key);
  if (cached) return cached;

  if (CUSTOM_SHEET_CACHE.size > 64) {
    const firstKey = CUSTOM_SHEET_CACHE.keys().next().value;
    if (firstKey) CUSTOM_SHEET_CACHE.delete(firstKey);
  }

  const built = buildCustomizedPlayerSheet(
    completeSheetImg,
    config,
    equippedArmorId,
    cosmeticOutfitId
  );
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

interface HairRamp {
  dark: Rgb;
  base: Rgb;
  highlight: Rgb;
}

/**
 * 3-stop luminance-preserving hair ramps calibrated directly against the 30 complete
 * walking spritesheets (`player_m_curto_*.png`) so action animations match walking hair seamlessly.
 */
const HAIR_ACTION_TARGETS: Record<HairColorId, HairRamp | null> = {
  chestnut: null, // Native chestnut brown on all 14 action spritesheets
  ebony: {
    dark: { r: 24, g: 27, b: 34 },
    base: { r: 44, g: 49, b: 60 },
    highlight: { r: 84, g: 92, b: 112 },
  },
  auburn: {
    dark: { r: 102, g: 36, b: 18 },
    base: { r: 180, g: 70, b: 34 },
    highlight: { r: 230, g: 118, b: 66 },
  },
  golden: {
    dark: { r: 146, g: 102, b: 42 },
    base: { r: 218, g: 172, b: 84 },
    highlight: { r: 250, g: 222, b: 138 },
  },
  silver: {
    dark: { r: 106, g: 114, b: 128 },
    base: { r: 188, g: 198, b: 214 },
    highlight: { r: 236, g: 242, b: 250 },
  },
};

function lerpByte(a: number, b: number, t: number): number {
  return clampByte(a + (b - a) * t);
}

/**
 * Remaps a chestnut hair pixel onto a 3-stop target ramp while preserving
 * the original relative brightness, shadow crevices, and specular highlights.
 */
function remapHairColor(lum255: number, ramp: HairRamp): [number, number, number] {
  // Source chestnut hair spans roughly lum255 48..142 with median ~92
  const t = Math.max(0, Math.min(1, (lum255 - 50) / 88));
  if (t <= 0.5) {
    const k = t * 2;
    return [
      lerpByte(ramp.dark.r, ramp.base.r, k),
      lerpByte(ramp.dark.g, ramp.base.g, k),
      lerpByte(ramp.dark.b, ramp.base.b, k),
    ];
  }
  const k = (t - 0.5) * 2;
  return [
    lerpByte(ramp.base.r, ramp.highlight.r, k),
    lerpByte(ramp.base.g, ramp.highlight.g, k),
    lerpByte(ramp.base.b, ramp.highlight.b, k),
  ];
}

/**
 * Detects genuine warm skin pixels in the 4x4 action sheets using `isWarmSkinPixel`,
 * while excluding darker mid-brown chestnut hair pixels in the head region so hair
 * is never misclassified as skin when skinTone !== 'warm'.
 */
function isActionSheetSkinPixel(
  r: number,
  g: number,
  b: number,
  lum255: number,
  normX: number,
  normY: number,
  frameRow: number
): boolean {
  if (normY < 0.14 || normY > 0.78) return false;
  if (lum255 < 48) return false;

  const rg = r - g;
  const gb = g - b;
  const rb = r - b;

  // Bright sunlit cheek/forehead/forearm highlights on the HD action sheets can reach rb ~ 120..146
  // (slightly above isWarmSkinPixel's rb <= 118 cap), so catch them explicitly first to keep deep/olive skin spotless.
  const isSunlitActionSkin =
    r >= 195 &&
    g >= 140 &&
    b >= 92 &&
    rg >= 10 &&
    gb >= 10 &&
    rb >= 22 &&
    rb <= 150 &&
    rg <= gb * 2.8 + 24 &&
    !(frameRow === 3 && normY < 0.39);

  if (isSunlitActionSkin) return true;

  // Shaded chin/throat/neck crease on front & side views (center column directly under chin)
  const isNeckShadowSkin =
    frameRow !== 3 &&
    normY >= 0.33 &&
    normY <= 0.44 &&
    normX >= 0.38 &&
    normX <= 0.62 &&
    lum255 >= 92 &&
    r >= 126 &&
    g >= 76 &&
    b >= 52 &&
    rg >= 14 &&
    gb >= 8 &&
    rb >= 28 &&
    rb <= 122;

  if (isNeckShadowSkin) return true;

  if (!isWarmSkinPixel(r, g, b, 'chestnut', normY, frameRow)) return false;

  // In the head region (normY <= 0.44), chestnut hair sits around lum 50..124 with low blue (b <= 70),
  // whereas face/ear/neck skin is brighter warm peach (lum >= 120, r >= 158, b >= 68).
  if (normY <= 0.44 && (lum255 < 120 || b < 68 || r < 158)) {
    return false;
  }

  // Below the head (hands/wrists/arms), exclude dark chestnut tool handles & leather straps
  if (normY > 0.44 && (lum255 < 124 || b < 64 || r < 160)) {
    return false;
  }

  return true;
}

/**
 * Detects candidate chestnut-brown hair pixels inside the head/nape region of each 128x128 frame,
 * protecting outlines, sclera, skin, metallic blades, blue water droplets, and terracotta collar.
 */
function isActionHeadHairCandidate(
  r: number,
  g: number,
  b: number,
  lum255: number,
  normX: number,
  normY: number,
  frameRow: number
): boolean {
  // Back-facing female ponytail can extend down to ~0.46 at the center nape
  const maxHairY = frameRow === 3 && normX >= 0.34 && normX <= 0.66 ? 0.46 : 0.44;
  if (normY < 0.04 || normY > maxHairY) return false;

  // Horizontal corridor covering the head & side ponytail across all strike/lunge poses
  if (normX < 0.22 || normX > 0.78) return false;

  // On front/side views, the central throat/collar band directly under the chin is never hair
  if (frameRow !== 3 && normY >= 0.35 && normX >= 0.39 && normX <= 0.61) return false;

  // Protect dark outlines/pupils and bright highlights/skin
  if (lum255 < 48 || lum255 > 142) return false;

  // Protect metallic/cool-grey blades and blue water/sparks
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  if (maxC - minC < 18) return false;
  if (b > r + 4 || b >= g - 2) return false;

  const rg = r - g;
  const gb = g - b;
  const rb = r - b;

  // Chestnut brown signature: clearly warm (R > G > B) with balanced brown ratio (not red terracotta)
  if (r < 64 || r > 186 || g < 38 || g > 124 || b < 22 || b > 80) return false;
  if (rg < 18 || gb < 10 || rb < 32) return false;

  // Protect terracotta shirt collar peeking around normY 0.34..0.46 (terracotta has high rg/gb >= 2.55)
  if (normY >= 0.34 && rg >= 64 && rg >= gb * 2.55) return false;

  return true;
}

/**
 * Filters out thin wooden tool handles raised near the head (e.g. axe/pickaxe/hoe raise frames)
 * by keeping only the main contiguous head-hair mass and nearby compact hair tufts/ponytails.
 * Because dark pixel-art outlines (lum < 48) separate tool shafts from hair, connected-component
 * thickness cleanly isolates hair from 2-4px wooden handles.
 */
function buildFilteredHeadHairMask(
  data: Uint8ClampedArray,
  imgW: number,
  xStart: number,
  yStart: number,
  cellW: number,
  cellH: number,
  frameRow: number
): Uint8Array {
  const maxLocalY = Math.min(cellH, Math.ceil(cellH * 0.47));
  const rawMask = new Uint8Array(cellW * maxLocalY);

  for (let ly = Math.floor(cellH * 0.04); ly < maxLocalY; ly++) {
    const normY = ly / cellH;
    const py = yStart + ly;
    for (let lx = Math.floor(cellW * 0.22); lx < Math.min(cellW, Math.ceil(cellW * 0.78)); lx++) {
      const px = xStart + lx;
      const idx = (py * imgW + px) * 4;
      if (data[idx + 3] < 24) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum255 < 48) continue;
      if (r > 230 && g > 230 && b > 230 && Math.abs(r - b) < 14) continue;
      if (b > r + 4 || (b > g + 4 && b > 96)) continue;

      const normX = lx / cellW;
      if (isActionSheetSkinPixel(r, g, b, lum255, normX, normY, frameRow)) continue;
      if (isActionHeadHairCandidate(r, g, b, lum255, normX, normY, frameRow)) {
        rawMask[ly * cellW + lx] = 1;
      }
    }
  }

  // Connected-components BFS over rawMask
  const visited = new Uint8Array(rawMask.length);
  interface Comp {
    pixels: number[];
    interiorCount: number;
    sumX: number;
    sumY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  }
  const comps: Comp[] = [];
  const queue = new Int32Array(rawMask.length);

  for (let i = 0; i < rawMask.length; i++) {
    if (!rawMask[i] || visited[i]) continue;
    let qHead = 0;
    let qTail = 0;
    queue[qTail++] = i;
    visited[i] = 1;

    const pixels: number[] = [];
    let interiorCount = 0;
    let sumX = 0;
    let sumY = 0;
    let minX = cellW;
    let maxX = 0;
    let minY = maxLocalY;
    let maxY = 0;

    while (qHead < qTail) {
      const cur = queue[qHead++];
      pixels.push(cur);
      const lx = cur % cellW;
      const ly = (cur - lx) / cellW;
      sumX += lx;
      sumY += ly;
      if (lx < minX) minX = lx;
      if (lx > maxX) maxX = lx;
      if (ly < minY) minY = ly;
      if (ly > maxY) maxY = ly;

      // Count 4-connected interior pixels (handles are thin 2-3px shafts with low interior ratio)
      let nCount = 0;
      if (lx > 0 && rawMask[cur - 1]) {
        nCount++;
        if (!visited[cur - 1]) {
          visited[cur - 1] = 1;
          queue[qTail++] = cur - 1;
        }
      }
      if (lx + 1 < cellW && rawMask[cur + 1]) {
        nCount++;
        if (!visited[cur + 1]) {
          visited[cur + 1] = 1;
          queue[qTail++] = cur + 1;
        }
      }
      if (ly > 0 && rawMask[cur - cellW]) {
        nCount++;
        if (!visited[cur - cellW]) {
          visited[cur - cellW] = 1;
          queue[qTail++] = cur - cellW;
        }
      }
      if (ly + 1 < maxLocalY && rawMask[cur + cellW]) {
        nCount++;
        if (!visited[cur + cellW]) {
          visited[cur + cellW] = 1;
          queue[qTail++] = cur + cellW;
        }
      }
      if (nCount === 4) interiorCount++;
    }

    comps.push({ pixels, interiorCount, sumX, sumY, minX, maxX, minY, maxY });
  }

  const finalMask = new Uint8Array(rawMask.length);
  if (comps.length === 0) return finalMask;

  // Primary head hair mass is always the largest high-density component in the head corridor
  let mainComp = comps[0];
  let bestScore = -1;
  for (const c of comps) {
    const score = c.pixels.length + c.interiorCount * 2;
    if (score > bestScore) {
      bestScore = score;
      mainComp = c;
    }
  }

  for (const p of mainComp.pixels) finalMask[p] = 1;

  const mainCx = mainComp.sumX / mainComp.pixels.length;
  const mainCy = mainComp.sumY / mainComp.pixels.length;

  // Keep valid secondary hair parts (ponytail below a hair tie, separated sideburn/bang lock)
  // while rejecting thin wooden tool handles sticking out above or beside the head.
  for (const c of comps) {
    if (c === mainComp) continue;
    const area = c.pixels.length;
    if (area < 4) continue;
    const cx = c.sumX / area;
    const cy = c.sumY / area;
    const interiorRatio = c.interiorCount / area;
    const compW = c.maxX - c.minX + 1;
    const compH = c.maxY - c.minY + 1;

    // A raised tool handle extends noticeably above the crown or is an elongated thin diagonal strip
    const isAboveCrown = c.minY < mainComp.minY - 2 && cy < mainCy - 4;
    const isThinElongatedStick =
      Math.max(compW, compH) >= 12 && interiorRatio < 0.42 && area < 120;
    if (isAboveCrown || isThinElongatedStick) continue;

    // Accept compact ponytail / nape locks directly adjacent to or slightly below the head mass
    const nearHeadX =
      cx >= mainComp.minX - 10 && cx <= mainComp.maxX + 12 && Math.abs(cx - mainCx) <= 26;
    const nearHeadY = cy >= mainComp.minY - 2 && cy <= mainComp.maxY + 18;
    const isCompactHairTuft = area >= 10 && interiorRatio >= 0.22;
    const isSmallBangOrSideburn =
      area < 18 && cx >= mainComp.minX - 4 && cx <= mainComp.maxX + 4 && cy >= mainComp.minY && cy <= mainComp.maxY + 4;

    if (nearHeadX && nearHeadY && (isCompactHairTuft || isSmallBangOrSideburn)) {
      for (const p of c.pixels) finalMask[p] = 1;
    }
  }

  return finalMask;
}

/**
 * Detects the terracotta tunic on the 4x4 action sheets strictly within the central torso band
 * (`normY` 0.34..0.68), excluding copper watering cans, leather belts, boots, hands, and hair.
 */
function isTerracottaTunicPixel(
  r: number,
  g: number,
  b: number,
  lum255: number,
  normX: number,
  normY: number
): boolean {
  if (normY < 0.34 || normY > 0.68) return false;
  if (normX < 0.26 || normX > 0.74) return false;
  if (lum255 < 52 || lum255 > 162) return false;

  const rg = r - g;
  const gb = g - b;
  const rb = r - b;

  // Terracotta cloth is distinctively redder than brown hair/leather/copper (rg/gb ~ 2.7..4.5)
  return (
    r >= 102 &&
    r <= 212 &&
    g >= 46 &&
    g <= 112 &&
    b >= 28 &&
    b <= 82 &&
    rg >= 52 &&
    rb >= 68 &&
    gb >= 8 &&
    gb <= 44 &&
    rg >= gb * 2.45
  );
}

const ACTION_SHEET_CACHE = new Map<string, HTMLCanvasElement>();

/**
 * Cached Palette Swap for 4x4 (512x512, 128x128 frames) male & female tool-action spritesheets.
 * Recolors hair (ebony, auburn, golden, silver), optional skin tone, and optional non-classic/non-terracotta
 * tunic/armor tints once per unique appearance + sheet combination, returning `sourceImg` directly
 * with zero processing for the default chestnut/warm/classic-terracotta configuration.
 */
export function getCustomizedActionSheet(
  sheetKey: string,
  sourceImg: HTMLImageElement,
  appearance: PlayerAppearance,
  equippedArmorId?: string,
  cosmeticOutfitId?: string | null
): HTMLImageElement | HTMLCanvasElement {
  const hairColor: HairColorId = appearance.hairColor ?? 'chestnut';
  const skinTone: SkinToneId = appearance.skinTone ?? 'warm';

  const hairRamp = HAIR_ACTION_TARGETS[hairColor] ?? null;
  const skinTarget = skinTone !== 'warm' ? SKIN_TARGETS[skinTone] ?? null : null;

  const armorStyle = equippedArmorId ? ARMOR_TINTS[equippedArmorId] ?? null : null;
  const hasCosmeticOverride = Boolean(
    cosmeticOutfitId &&
      cosmeticOutfitId !== 'traje_classico_vale' &&
      cosmeticOutfitId !== 'traje_terracota_colheita'
  );
  const rawOutfitKey = hasCosmeticOverride
    ? cosmeticOutfitId!
    : appearance.outfitId && appearance.outfitId !== 'farm_default'
    ? appearance.outfitId
    : (appearance.starterOutfitColor ?? 'classic');

  const isDefaultActionOutfit =
    rawOutfitKey === 'classic' ||
    rawOutfitKey === 'terracotta' ||
    rawOutfitKey === 'traje_classico_vale' ||
    rawOutfitKey === 'traje_terracota_colheita';

  const outfitTint: Rgb | null = hasCosmeticOverride
    ? OUTFIT_TINTS[rawOutfitKey] ?? null
    : armorStyle
    ? armorStyle.rgb
    : isDefaultActionOutfit
    ? null
    : OUTFIT_TINTS[rawOutfitKey as StartingOutfitColorId] ?? OUTFIT_TINTS[rawOutfitKey] ?? null;

  const wearingMetallicArmor = Boolean(
    (!hasCosmeticOverride && armorStyle?.metallic) ||
      cosmeticOutfitId === 'traje_armadura_cristal_bruma' ||
      cosmeticOutfitId === 'traje_real_gala'
  );

  // Zero-processing fast path for default chestnut hair + warm skin + classic/terracotta outfit
  if (!hairRamp && !skinTarget && !outfitTint) {
    return sourceImg;
  }

  const cacheKey = [
    sheetKey,
    hairColor,
    skinTone,
    appearance.starterOutfitColor ?? appearance.outfitId ?? 'classic',
    equippedArmorId ?? '',
    cosmeticOutfitId ?? '',
  ].join('|');

  const cached = ACTION_SHEET_CACHE.get(cacheKey);
  if (cached) return cached;

  const w = sourceImg.naturalWidth || 512;
  const h = sourceImg.naturalHeight || 512;
  if (w <= 0 || h <= 0) return sourceImg;

  const cellW = Math.max(1, Math.floor(w / 4));
  const cellH = Math.max(1, Math.floor(h / 4));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return sourceImg;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(sourceImg, 0, 0, w, h);

  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    for (let row = 0; row < 4; row++) {
      const yStart = row * cellH;
      const yEnd = Math.min(h, yStart + cellH);

      for (let col = 0; col < 4; col++) {
        const xStart = col * cellW;
        const xEnd = Math.min(w, xStart + cellW);

        // Precompute connected-component hair mask for this 128x128 cell to exclude raised wooden handles
        const hairMask = hairRamp
          ? buildFilteredHeadHairMask(data, w, xStart, yStart, cellW, cellH, row)
          : null;
        const hairMaskMaxLy = hairMask ? Math.floor(hairMask.length / cellW) : 0;

        for (let y = yStart; y < yEnd; y++) {
          const ly = y - yStart;
          const normY = (y % cellH) / cellH;

          for (let x = xStart; x < xEnd; x++) {
            const idx = (y * w + x) * 4;
            if (data[idx + 3] < 24) continue;

            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;

            // (1) Explicitly protect crisp dark outlines & pupils
            if (lum255 < 48) continue;

            // (2) Explicitly protect eye sclera (white of eyes)
            if (r > 230 && g > 230 && b > 230 && Math.abs(r - b) < 14) continue;

            // (3) Explicitly protect blue water droplets & cool blue sparks
            if (b > r + 4 || (b > g + 4 && b > 96)) continue;

            const lx = x - xStart;
            const normX = (x % cellW) / cellW;

            // (4) Recolor filtered head/ponytail hair preserving full shading & specular highlights
            if (hairRamp && hairMask && ly < hairMaskMaxLy && hairMask[ly * cellW + lx]) {
              const [nr, ng, nb] = remapHairColor(lum255, hairRamp);
              data[idx] = nr;
              data[idx + 1] = ng;
              data[idx + 2] = nb;
              continue;
            }

            // (5) Protect skin pixels — only apply SKIN_TARGETS if skinTone !== 'warm'
            const isSkin = isActionSheetSkinPixel(r, g, b, lum255, normX, normY, row);
            if (isSkin) {
              if (skinTarget) {
                const lum = lum255 / 255;
                const normalized = Math.max(0.32, Math.min(1.22, lum / 0.78));
                const relLum =
                  skinTone === 'deep'
                    ? Math.pow(normalized, 0.84)
                    : Math.pow(normalized, 0.92);
                data[idx] = clampByte(skinTarget.r * relLum);
                data[idx + 1] = clampByte(skinTarget.g * relLum);
                data[idx + 2] = clampByte(skinTarget.b * relLum);
              }
              continue;
            }

            // (6) Optionally tint terracotta (or green pickaxe-sheet) tunic within central torso band
            if (outfitTint) {
              const isTunic =
                isTerracottaTunicPixel(r, g, b, lum255, normX, normY) ||
                (normY >= 0.36 &&
                  normY <= 0.68 &&
                  normX >= 0.26 &&
                  normX <= 0.74 &&
                  isGreenTunicPixel(r, g, b, normY, lum255));
              if (isTunic) {
                const lum = lum255 / 255;
                const rel = Math.max(0.34, Math.min(1.42, Math.pow(lum / 0.42, 0.94)));
                const shine = wearingMetallicArmor && lum > 0.58 ? 24 : 0;
                data[idx] = clampByte(outfitTint.r * rel + shine);
                data[idx + 1] = clampByte(outfitTint.g * rel + shine);
                data[idx + 2] = clampByte(outfitTint.b * rel + shine);
              }
            }
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  } catch {
    return sourceImg;
  }

  if (ACTION_SHEET_CACHE.size > 128) {
    const oldestKey = ACTION_SHEET_CACHE.keys().next().value;
    if (oldestKey) ACTION_SHEET_CACHE.delete(oldestKey);
  }
  ACTION_SHEET_CACHE.set(cacheKey, canvas);
  return canvas;
}

