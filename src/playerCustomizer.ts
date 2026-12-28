import type { AssetKey, DrawableAsset } from './assetManager';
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
import {
  PLAYER_DIRECTION_ROW,
  type Direction as SpriteDirection,
} from './data/playerAnchors';
import {
  PLAYER_FRAME_SIZE,
  PLAYER_PIVOT,
  type ModularHairStyleId,
} from './data/playerLayers';
import { resolveCosmeticOutfitSheetKey } from './cosmeticsRegistry';

interface Rgb {
  r: number;
  g: number;
  b: number;
}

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
 *  (a) Pure desaturated eye sclera whites ONLY within the vertical eye band (`normY` 0.24..0.34)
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

  // (b) Protect crisp dark outlines, eyelashes & pupils
  if (lum255 < 45) return false;

  // On the back-facing row (row 3 = north/costas), the head is covered by hair;
  // only allow exposed nape/ears (normY 0.40..0.52) and hands (normY 0.55..0.74)
  if (frameRow === 3 && normY < 0.39) {
    return false;
  }

  const inEyeBand = frameRow !== 3 && normY >= 0.24 && normY <= 0.34;

  // (a) Protect desaturated white eye sclera strictly inside the vertical eye band (0.24..0.34)
  if (inEyeBand && r > 230 && g > 230 && b > 230 && Math.abs(r - b) < 14) return false;

  const rg = r - g;
  const gb = g - b;
  const rb = r - b;

  // Protect golden/blonde hair (strong yellow bias where G-B greatly exceeds R-G)
  if (hairColor === 'golden' && gb > rg * 1.45 + 16 && rg < 28 && rb > 50) {
    return false;
  }
  // Protect auburn/red hair (very intense saturated orange-red with low blue)
  if (hairColor === 'auburn' && ((rg > 56 && b < 92) || (rb > 118 && b < 82))) {
    return false;
  }

  // Outside the eye band (forehead, nose bridge, cheeks, chin), allow warm/bright skin highlights
  // even when near-white or low R-B, preventing a pale horizontal highlight strip on olive/deep skin
  const inFaceOutsideEyes =
    frameRow !== 3 &&
    ((normY >= 0.14 && normY < 0.24) || (normY > 0.34 && normY <= 0.44));
  if (
    inFaceOutsideEyes &&
    lum255 >= 170 &&
    lum255 < 252 &&
    g <= r + 4 &&
    b <= r + 4 &&
    !(hairColor === 'silver' && (b > r || b > g + 2))
  ) {
    return true;
  }

  // (c) Protect green/teal/blue clothing and cool silver/grey pixels
  if (g > r - 2) return false;
  if (b > g + 3) return false;

  // Must have genuine warm peach/skin redness outside forehead/face highlights
  if (rb < 10) return false;

  // Upper face / eyelids / bright cheek highlights (soft pinkish-peach)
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
 * Resolves the base Ragnarok HD body AssetKey for a gender (`body_classico_vale_{m|f|o}.png`).
 */
export function getBaseCompletePlayerSheetKey(
  appearance: Pick<PlayerAppearance, 'gender'>
): AssetKey {
  return getRagnarokAssetKeys(appearance.gender).bodyKey;
}

/**
 * Resolves the active Ragnarok HD body AssetKey (preferring dedicated store outfits such as
 * `traje_guardiao_bruma` and `traje_alquimista_real`, falling back to `body_classico_vale_{m|f|o}`).
 */
export function getCompletePlayerSheetKey(
  appearance: Pick<PlayerAppearance, 'gender'> & {
    outfitId?: string | null;
  },
  cosmeticOutfitId?: string | null
): AssetKey {
  return getRagnarokAssetKeys(appearance.gender, cosmeticOutfitId ?? appearance.outfitId).bodyKey;
}

export function getCompletePlayerSheetUrl(
  appearance: Pick<PlayerAppearance, 'gender'>
): string {
  const file =
    DEFAULT_RAGNAROK_ANCHORS.assets?.[appearance.gender]?.body ?? 'body_classico_vale_m.png';
  return `/assets/sprites/player/ragnarok_hd/${file}`;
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
  cosmeticOutfitId: string | null = null,
  isDedicatedOutfitSheet = false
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
    !isDedicatedOutfitSheet &&
      ((!hasCosmeticOverride && armorStyle?.metallic) ||
        cosmeticOutfitId === 'traje_armadura_cristal_bruma' ||
        cosmeticOutfitId === 'traje_real_gala')
  );
  // Dedicated complete 4x4 store/paid outfit sheets already contain their bespoke artwork & colors
  const outfitTint: Rgb | null = isDedicatedOutfitSheet
    ? null
    : hasCosmeticOverride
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
          normY >= 0.14 &&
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
  cosmeticOutfitId: string | null = null,
  isDedicatedOutfitSheet = false
): HTMLCanvasElement {
  const key = [
    completeSheetImg.currentSrc || completeSheetImg.src,
    config.skinTone,
    config.starterOutfitColor || 'classic',
    config.outfitId || 'farm_default',
    equippedArmorId || 'no_armor',
    cosmeticOutfitId || 'traje_classico_vale',
    isDedicatedOutfitSheet ? 'dedicated' : 'tinted',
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
    cosmeticOutfitId,
    isDedicatedOutfitSheet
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

// ===== Complete 4x4 Spritesheet Preview Compositor (Path A) =====

export interface ModularAssetProvider {
  getImage?: (key: AssetKey) => HTMLImageElement | null;
  get?: (key: AssetKey) => DrawableAsset | null;
}

export interface ModularPreviewParams {
  gender: GenderId;
  bodyType: BodyTypeId;
  skinTone: SkinToneId;
  hairStyle: ModularHairStyleId | HairStyleId;
  hairColor: HairColorId;
  outfitId?: string | null;
  starterOutfitColor?: StartingOutfitColorId;
  accessoryId?: string | null;
  direction?: SpriteDirection;
  /** AssetManager-compatible provider for resolving registered AssetKeys */
  assetManager?: ModularAssetProvider | null;
  /** Direct callback resolver for loaded AssetKeys (overrides assetManager if provided) */
  getAsset?: (key: AssetKey) => DrawableAsset | null;
  /** Optional explicit complete 4x4 spritesheet image */
  fallbackCompleteSheet?: HTMLImageElement | null;
  /** Retained for backwards compatibility (Path A always uses complete 4x4 spritesheets) */
  useModularLayers?: boolean;
}

const MODULAR_PREVIEW_CACHE = new Map<string, HTMLCanvasElement>();

function resolveModularAsset(
  key: AssetKey,
  params: ModularPreviewParams
): DrawableAsset | null {
  if (params.getAsset) {
    return params.getAsset(key);
  }
  if (params.assetManager) {
    return params.assetManager.get?.(key) ?? params.assetManager.getImage?.(key) ?? null;
  }
  return null;
}

function resolveCompleteSheetImage(
  key: AssetKey,
  params: ModularPreviewParams
): HTMLImageElement | null {
  const fromManager = params.assetManager?.getImage?.(key) ?? null;
  if (fromManager && fromManager.complete && fromManager.naturalWidth > 0) {
    return fromManager;
  }
  const resolved = resolveModularAsset(key, params);
  if (
    typeof HTMLImageElement !== 'undefined' &&
    resolved instanceof HTMLImageElement &&
    resolved.complete &&
    resolved.naturalWidth > 0
  ) {
    return resolved;
  }
  return null;
}

function isDrawableReady(asset: DrawableAsset | null): asset is DrawableAsset {
  if (!asset) return false;
  if (typeof HTMLImageElement !== 'undefined' && asset instanceof HTMLImageElement) {
    return asset.complete && asset.naturalWidth > 0 && asset.naturalHeight > 0;
  }
  return asset.width > 0 && asset.height > 0;
}

const STARTER_OUTFIT_COLORS = new Set<string>([
  'classic',
  'forest',
  'plum',
  'slate',
  'terracotta',
]);

function resolvePreviewAccessoryKind(accessoryId: string | null | undefined): string | null {
  if (!accessoryId) return null;
  if (accessoryId === 'chapeu_palha' || accessoryId === 'acc_chapeu_palha') return 'straw_hat';
  if (accessoryId === 'chapeu_bruxo' || accessoryId === 'acc_chapeu_bruxo') return 'witch_hat';
  if (accessoryId === 'coroa_solar' || accessoryId === 'acc_coroa_solar') return 'solar_crown';
  if (
    accessoryId === 'amuleto_sombras' ||
    accessoryId === 'acc_amuleto_sombras' ||
    accessoryId === 'aura_esmeralda' ||
    accessoryId === 'acc_aura_esmeralda'
  ) {
    return 'emerald_aura';
  }
  if (accessoryId === 'botas_aladas' || accessoryId === 'acc_botas_aladas') return 'winged_boots';
  if (accessoryId === 'capa_bruma' || accessoryId === 'acc_capa_bruma') return 'mist_cloak';
  return null;
}

function drawCompletePreviewAccessoryBack(
  ctx: CanvasRenderingContext2D,
  accKind: string | null,
  scaleX: number
): void {
  if (accKind !== 'mist_cloak') return;
  const cx = PLAYER_PIVOT.x;
  const halfTop = Math.round(18 * scaleX);
  const halfBot = Math.round(25 * scaleX);
  ctx.save();
  ctx.fillStyle = 'rgba(42, 74, 96, 0.78)';
  ctx.beginPath();
  ctx.moveTo(cx - halfTop, 56);
  ctx.lineTo(cx + halfTop, 56);
  ctx.lineTo(cx + halfBot, 108);
  ctx.lineTo(cx - halfBot, 108);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#D9B45B';
  ctx.fillRect(cx - 6, 55, 12, 4);
  ctx.restore();
}

function drawCompletePreviewAccessoryFront(
  ctx: CanvasRenderingContext2D,
  accKind: string | null,
  params: ModularPreviewParams,
  direction: SpriteDirection,
  scaleX: number
): void {
  if (!accKind) return;
  const cx = PLAYER_PIVOT.x;
  const flipX = direction === 'left' ? -1 : 1;

  if (accKind === 'straw_hat') {
    const hatImg = resolveModularAsset('accChapeuPalha', params);
    if (isDrawableReady(hatImg)) {
      const size = Math.round(52 * Math.max(0.96, Math.min(1.08, scaleX)));
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(cx, 22);
      if (flipX === -1) ctx.scale(-1, 1);
      ctx.drawImage(hatImg, Math.round(-size / 2), Math.round(-size / 2), size, size);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.fillStyle = '#D9B15E';
    ctx.beginPath();
    ctx.ellipse(cx, 28, 25, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C69742';
    ctx.fillRect(cx - 14, 15, 28, 13);
    ctx.fillStyle = '#A63A32';
    ctx.fillRect(cx - 14, 23, 28, 4);
    ctx.restore();
    return;
  }

  if (accKind === 'witch_hat') {
    const hatImg = resolveModularAsset('accChapeuBruxo', params);
    if (isDrawableReady(hatImg)) {
      const size = Math.round(56 * Math.max(0.96, Math.min(1.08, scaleX)));
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(cx, 18);
      if (flipX === -1) ctx.scale(-1, 1);
      ctx.drawImage(hatImg, Math.round(-size / 2), Math.round(-size / 2), size, size);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.fillStyle = '#2A2344';
    ctx.beginPath();
    ctx.ellipse(cx, 27, 25, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 14, 25);
    ctx.lineTo(cx + 14, 25);
    ctx.lineTo(cx + 2, 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3FE0A0';
    ctx.fillRect(cx - 12, 21, 24, 4);
    ctx.restore();
    return;
  }

  if (accKind === 'solar_crown') {
    ctx.save();
    ctx.fillStyle = '#F2C94C';
    ctx.fillRect(cx - 14, 18, 28, 6);
    ctx.fillRect(cx - 14, 11, 4, 8);
    ctx.fillRect(cx - 2, 8, 4, 11);
    ctx.fillRect(cx + 10, 11, 4, 8);
    ctx.fillStyle = '#3FE0A0';
    ctx.fillRect(cx - 2, 19, 4, 4);
    ctx.restore();
    return;
  }

  if (accKind === 'emerald_aura') {
    ctx.save();
    const grad = ctx.createRadialGradient(cx, 72, 6, cx, 72, 46);
    grad.addColorStop(0, 'rgba(63, 224, 160, 0.28)');
    grad.addColorStop(0.65, 'rgba(63, 224, 160, 0.12)');
    grad.addColorStop(1, 'rgba(63, 224, 160, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(14, 24, 100, 96);
    if (direction !== 'up') {
      ctx.fillStyle = '#3FE0A0';
      ctx.beginPath();
      ctx.arc(cx, 70, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E8FFF5';
      ctx.fillRect(cx - 1, 68, 2, 2);
    }
    ctx.fillStyle = 'rgba(180, 255, 225, 0.9)';
    ctx.fillRect(cx + 24, 56, 4, 4);
    ctx.fillRect(cx - 28, 76, 3, 3);
    ctx.restore();
    return;
  }

  if (accKind === 'winged_boots') {
    const spread = Math.round(14 * scaleX);
    ctx.save();
    ctx.fillStyle = '#FFF0B8';
    ctx.fillRect(cx - spread - 10, 106, 9, 5);
    ctx.fillRect(cx - spread - 7, 102, 6, 4);
    ctx.fillRect(cx + spread + 1, 106, 9, 5);
    ctx.fillRect(cx + spread + 1, 102, 6, 4);
    ctx.restore();
  }
}

// ===== Ragnarok HD Package Compositor (Beatriz HD scale: Body 4x4 1024x1024 + Head 4x1 1024x256) =====

export type RagnarokDirection = 'down' | 'left' | 'right' | 'up';

export type RagnarokDirectionOffsetMap = Record<RagnarokDirection, readonly [number, number]>;

export interface RagnarokAnchors {
  mode?: string;
  referenceNpc?: string;
  frameSize: readonly [number, number];
  bodyGrid: readonly [number, number];
  headGrid: readonly [number, number];
  directions: readonly RagnarokDirection[];
  footPivot: readonly [number, number];
  headNeckPivot: readonly [number, number];
  bodyNeckAnchor: readonly [number, number];
  bodyNeckAnchors?: Partial<Record<RagnarokDirection, ReadonlyArray<readonly [number, number]>>>;
  headDirectionOffsets?: RagnarokDirectionOffsetMap;
  recommendedRenderScale?: number;
  walkAnimRate?: number;
  headDirectionOffsetsByGender: Record<GenderId, RagnarokDirectionOffsetMap>;
  assets?: Partial<Record<GenderId, { body: string; head: string }>>;
  shopOutfits?: Record<string, string>;
}

export interface ComposeRagnarokOptions {
  hairColor?: HairColorId;
  outfitId?: string | null;
  starterOutfitColor?: StartingOutfitColorId;
  equippedArmorId?: string | null;
  isDedicatedOutfitBody?: boolean;
}

export const RAGNAROK_PROTOTYPE_BODY_KEY: AssetKey = 'ragnarokHdBody_classico_vale_m';
export const RAGNAROK_PROTOTYPE_HEAD_KEY: AssetKey = 'ragnarokHdHead_castanho_m';
export const RAGNAROK_ANCHORS_URL = '/assets/sprites/player/ragnarok_hd/anchors.json';

export const RAGNAROK_ASSETS_BY_GENDER: Readonly<
  Record<GenderId, { bodyKey: AssetKey; headKey: AssetKey }>
> = {
  male: {
    bodyKey: 'ragnarokHdBody_classico_vale_m',
    headKey: 'ragnarokHdHead_castanho_m',
  },
  female: {
    bodyKey: 'ragnarokHdBody_classico_vale_f',
    headKey: 'ragnarokHdHead_castanho_f',
  },
  other: {
    bodyKey: 'ragnarokHdBody_classico_vale_o',
    headKey: 'ragnarokHdHead_castanho_o',
  },
};

export function getRagnarokAssetKeys(
  gender: GenderId,
  outfitId?: string | null
): { bodyKey: AssetKey; headKey: AssetKey; isDedicatedOutfitBody: boolean } {
  const base = RAGNAROK_ASSETS_BY_GENDER[gender] ?? RAGNAROK_ASSETS_BY_GENDER.male;
  const dedicatedBodyKey = resolveCosmeticOutfitSheetKey(outfitId, gender);
  if (dedicatedBodyKey) {
    return {
      bodyKey: dedicatedBodyKey,
      headKey: base.headKey,
      isDedicatedOutfitBody: true,
    };
  }
  return {
    bodyKey: base.bodyKey,
    headKey: base.headKey,
    isDedicatedOutfitBody: false,
  };
}

const RAGNAROK_DEFAULT_DIRECTIONS: readonly RagnarokDirection[] = ['down', 'left', 'right', 'up'];

const DEFAULT_HD_DIRECTION_OFFSETS: RagnarokDirectionOffsetMap = {
  down: [0, 20],
  left: [-4, 20],
  right: [4, 20],
  up: [0, 20],
};

export const DEFAULT_RAGNAROK_ANCHORS: RagnarokAnchors = {
  mode: 'ragnarok_hd',
  referenceNpc: 'beatriz_sheet.png',
  frameSize: [256, 256],
  bodyGrid: [4, 4],
  headGrid: [4, 1],
  directions: ['down', 'left', 'right', 'up'],
  footPivot: [128, 244],
  headNeckPivot: [128, 224],
  bodyNeckAnchor: [128, 100],
  recommendedRenderScale: 1.0,
  walkAnimRate: 5.2,
  headDirectionOffsets: DEFAULT_HD_DIRECTION_OFFSETS,
  headDirectionOffsetsByGender: {
    male: { ...DEFAULT_HD_DIRECTION_OFFSETS },
    female: { ...DEFAULT_HD_DIRECTION_OFFSETS },
    other: { ...DEFAULT_HD_DIRECTION_OFFSETS },
  },
  assets: {
    male: {
      body: 'body_classico_vale_m.png',
      head: 'head_castanho_m.png',
    },
    female: {
      body: 'body_classico_vale_f.png',
      head: 'head_castanho_f.png',
    },
    other: {
      body: 'body_classico_vale_o.png',
      head: 'head_castanho_o.png',
    },
  },
  shopOutfits: {
    traje_guardiao_bruma: 'body_guardiao_bruma.png',
    traje_alquimista_real: 'body_alquimista_real.png',
  },
};

let activeRagnarokAnchors: RagnarokAnchors = DEFAULT_RAGNAROK_ANCHORS;
let ragnarokAnchorsSignature = JSON.stringify(DEFAULT_RAGNAROK_ANCHORS);
let ragnarokAnchorsLoadState: 'idle' | 'loading' | 'loaded' = 'idle';
const ragnarokAnchorsListeners = new Set<() => void>();

export function getRagnarokAnchors(): RagnarokAnchors {
  return activeRagnarokAnchors;
}

/**
 * Loads `/assets/sprites/player/ragnarok_hd/anchors.json` once in the browser so anchor tweaks
 * take effect live while keeping `DEFAULT_RAGNAROK_ANCHORS` available synchronously on frame 0.
 */
export function loadRagnarokAnchors(onLoaded?: () => void): () => void {
  if (onLoaded && ragnarokAnchorsLoadState !== 'loaded') {
    ragnarokAnchorsListeners.add(onLoaded);
  }
  if (ragnarokAnchorsLoadState === 'idle' && typeof fetch === 'function') {
    ragnarokAnchorsLoadState = 'loading';
    fetch(RAGNAROK_ANCHORS_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((parsed: Partial<RagnarokAnchors> | null) => {
        if (parsed && parsed.headNeckPivot && (parsed.bodyNeckAnchor || parsed.bodyNeckAnchors)) {
          const merged: RagnarokAnchors = {
            ...DEFAULT_RAGNAROK_ANCHORS,
            ...parsed,
            bodyNeckAnchor: parsed.bodyNeckAnchor ?? DEFAULT_RAGNAROK_ANCHORS.bodyNeckAnchor,
            headDirectionOffsets: {
              ...DEFAULT_HD_DIRECTION_OFFSETS,
              ...parsed.headDirectionOffsets,
            },
            headDirectionOffsetsByGender: {
              male: {
                ...DEFAULT_RAGNAROK_ANCHORS.headDirectionOffsetsByGender.male,
                ...parsed.headDirectionOffsetsByGender?.male,
              },
              female: {
                ...DEFAULT_RAGNAROK_ANCHORS.headDirectionOffsetsByGender.female,
                ...parsed.headDirectionOffsetsByGender?.female,
              },
              other: {
                ...DEFAULT_RAGNAROK_ANCHORS.headDirectionOffsetsByGender.other,
                ...parsed.headDirectionOffsetsByGender?.other,
              },
            },
            assets: {
              ...DEFAULT_RAGNAROK_ANCHORS.assets,
              ...parsed.assets,
            },
            shopOutfits: {
              ...DEFAULT_RAGNAROK_ANCHORS.shopOutfits,
              ...parsed.shopOutfits,
            },
          };
          const nextSig = JSON.stringify(merged);
          if (nextSig !== ragnarokAnchorsSignature) {
            activeRagnarokAnchors = merged;
            ragnarokAnchorsSignature = nextSig;
            RAGNAROK_SHEET_CACHE.clear();
            MODULAR_PREVIEW_CACHE.clear();
          }
        }
      })
      .catch(() => {
        // Keep DEFAULT_RAGNAROK_ANCHORS safely on fetch failure
      })
      .finally(() => {
        ragnarokAnchorsLoadState = 'loaded';
        const cbs = Array.from(ragnarokAnchorsListeners);
        ragnarokAnchorsListeners.clear();
        cbs.forEach((cb) => cb());
      });
  }
  return () => {
    if (onLoaded) ragnarokAnchorsListeners.delete(onLoaded);
  };
}

/**
 * Ragnarok HD is the active primary protagonist sprite pipeline for all genders and outfits.
 */
export function shouldUseRagnarokPrototype(params: {
  gender: GenderId;
  hairStyle?: ModularHairStyleId | HairStyleId;
  outfitId?: string | null;
  starterOutfitColor?: StartingOutfitColorId;
  equippedArmorId?: string | null;
}): boolean {
  return params.gender in RAGNAROK_ASSETS_BY_GENDER;
}

function applyRagnarokSkinColor(
  data: Uint8ClampedArray,
  idx: number,
  lum255: number,
  skinTarget: Rgb,
  skinTone: SkinToneId
): void {
  const lum = lum255 / 255;
  const normalized = Math.max(0.28, Math.min(1.24, lum / 0.78));
  const relLum =
    skinTone === 'deep'
      ? Math.pow(normalized, 0.84)
      : Math.pow(normalized, 0.92);
  data[idx] = clampByte(skinTarget.r * relLum);
  data[idx + 1] = clampByte(skinTarget.g * relLum);
  data[idx + 2] = clampByte(skinTarget.b * relLum);
}

/**
 * Detects exposed neck, forearm, and hand skin pixels on `ragnarok_hd` bodies (4x4 1024x1024),
 * protecting dark outlines, tunic cloth, leather belt, golden buckle, trousers, and boots.
 */
function isRagnarokBodySkinPixel(
  r: number,
  g: number,
  b: number,
  lum255: number,
  normY: number
): boolean {
  // Exposed neck sits around normY 0.38..0.52; forearms & hands sit around normY 0.56..0.78
  if (normY < 0.36 || normY > 0.78) return false;
  if (lum255 < 126) return false;
  if (g > r - 4 || b > g + 2) return false;

  const rg = r - g;
  const gb = g - b;
  const rb = r - b;
  // Exclude yellow-gold belt buckle where G-B greatly exceeds R-G with low blue
  if (gb > rg * 1.35 + 14 && b < 82) return false;

  return r >= 168 && g >= 106 && b >= 76 && rg >= 10 && gb >= 2 && rb >= 22 && rb <= 126;
}

/**
 * Detects face, forehead, ear, chin, and neck skin pixels on `head_castanho_{m|f|o}.png`
 * (4x1 1024x256, frameSize 256x256), scaling vertical bands proportionally to `frameH`
 * so eye sclera whites (`y ~ 180..184` at 256px) and crisp dark outlines are always protected.
 */
function isRagnarokHeadSkinPixel(
  r: number,
  g: number,
  b: number,
  lum255: number,
  localY: number,
  headCol: number,
  headNeckPivotY: number,
  frameH: number
): boolean {
  // Protect crisp dark outlines, eyebrows, and pupils
  if (lum255 < 48) return false;

  const unit = Math.max(1, frameH / 128);

  // On back-facing view (col 3 = 'up'), only nape & lower ears have exposed skin
  if (headCol === 3 && localY < headNeckPivotY - 22 * unit) {
    return false;
  }

  // Protect eye sclera whites strictly within the eye band relative to headNeckPivotY
  // (at 256px with pivot 224: y = 176..200, cleanly covering eye whites at y = 180..184)
  const inEyeBand =
    headCol !== 3 &&
    localY >= headNeckPivotY - 24 * unit &&
    localY <= headNeckPivotY - 12 * unit;
  if (inEyeBand && r >= 232 && g >= 224 && b >= 204 && r - b <= 42) {
    return false;
  }

  // Outside the eye band, allow bright warm forehead/cheek/chin highlights so deep/olive never leave pale bands
  const inFaceOutsideEyes =
    headCol !== 3 &&
    ((localY >= headNeckPivotY - 36 * unit && localY < headNeckPivotY - 24 * unit) ||
      (localY > headNeckPivotY - 12 * unit && localY <= headNeckPivotY + 4 * unit));
  if (
    inFaceOutsideEyes &&
    lum255 >= 176 &&
    lum255 < 252 &&
    g <= r + 4 &&
    b <= r + 4 &&
    b < 218
  ) {
    return true;
  }

  // Protect chestnut hair (lower luminance / low blue channel) and cool hues
  if (g > r - 4 || b > g + 2) return false;
  const rg = r - g;
  const gb = g - b;
  const rb = r - b;

  // Shaded chin/neck underside right above neck pivot (keep b >= 78 so long female/other hair tips stay untouched)
  const isUnderChinNeck =
    headCol !== 3 &&
    localY >= headNeckPivotY - 10 * unit &&
    localY <= headNeckPivotY + 4 * unit;
  if (isUnderChinNeck && r >= 164 && g >= 104 && b >= 78 && rg >= 18 && rb >= 38 && lum255 >= 124) {
    return true;
  }

  return (
    lum255 >= 128 &&
    r >= 170 &&
    g >= 108 &&
    b >= 78 &&
    rg >= 10 &&
    gb >= 2 &&
    rb >= 22 &&
    rb <= 126
  );
}

/**
 * Detects chestnut hair pixels on `head_castanho_{m|f|o}.png` after skin & sclera checks
 * so player hair color choices (`ebony`, `auburn`, `golden`, `silver`) remap cleanly.
 */
function isRagnarokHeadHairPixel(
  r: number,
  g: number,
  b: number,
  lum255: number,
  localY: number,
  headCol: number,
  headNeckPivotY: number,
  frameH: number
): boolean {
  if (lum255 < 46 || lum255 > 158) return false;
  const unit = Math.max(1, frameH / 128);
  // Protect eye whites in eye band
  const inEyeBand =
    headCol !== 3 &&
    localY >= headNeckPivotY - 24 * unit &&
    localY <= headNeckPivotY - 12 * unit;
  if (inEyeBand && r >= 225 && g >= 218 && b >= 200 && r - b <= 42) {
    return false;
  }

  const rg = r - g;
  const gb = g - b;
  const rb = r - b;
  if (b > g + 2 || g > r - 6) return false;

  return (
    r >= 58 &&
    r <= 198 &&
    g >= 34 &&
    g <= 136 &&
    b >= 18 &&
    b <= 92 &&
    rg >= 10 &&
    gb >= 4 &&
    rb >= 20
  );
}

function resolveRagnarokBodyOutfitTint(options?: ComposeRagnarokOptions): {
  outfitTint: Rgb | null;
  wearingMetallicArmor: boolean;
} {
  if (!options || options.isDedicatedOutfitBody) {
    return { outfitTint: null, wearingMetallicArmor: false };
  }

  const armorStyle = options.equippedArmorId ? ARMOR_TINTS[options.equippedArmorId] ?? null : null;
  const hasCosmeticOverride = Boolean(
    options.outfitId &&
      options.outfitId !== 'traje_classico_vale' &&
      options.outfitId !== 'classic' &&
      options.outfitId !== 'farm_default'
  );
  const outfitKey = hasCosmeticOverride
    ? options.outfitId!
    : (options.starterOutfitColor ?? 'classic');

  const outfitTint: Rgb | null = hasCosmeticOverride
    ? OUTFIT_TINTS[outfitKey] ?? null
    : armorStyle
    ? armorStyle.rgb
    : OUTFIT_TINTS[outfitKey as StartingOutfitColorId] ?? OUTFIT_TINTS[outfitKey] ?? null;

  const wearingMetallicArmor = Boolean(
    (!hasCosmeticOverride && armorStyle?.metallic) ||
      options.outfitId === 'traje_armadura_cristal_bruma' ||
      options.outfitId === 'traje_real_gala'
  );

  return { outfitTint, wearingMetallicArmor };
}

function createCustomizedRagnarokBody(
  bodyImg: HTMLImageElement,
  skinTone: SkinToneId,
  bodyRows: number,
  options?: ComposeRagnarokOptions
): HTMLImageElement | HTMLCanvasElement {
  const skinTarget = SKIN_TARGETS[skinTone] ?? null;
  const { outfitTint, wearingMetallicArmor } = resolveRagnarokBodyOutfitTint(options);
  if (!skinTarget && !outfitTint) return bodyImg;

  const w = bodyImg.naturalWidth || 1024;
  const h = bodyImg.naturalHeight || 1024;
  const frameH = Math.max(1, Math.floor(h / Math.max(1, bodyRows)));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return bodyImg;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bodyImg, 0, 0, w, h);

  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    for (let py = 0; py < h; py++) {
      const normY = (py % frameH) / frameH;
      for (let px = 0; px < w; px++) {
        const idx = (py * w + px) * 4;
        if (data[idx + 3] < 24) continue;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;
        if (skinTarget && isRagnarokBodySkinPixel(r, g, b, lum255, normY)) {
          applyRagnarokSkinColor(data, idx, lum255, skinTarget, skinTone);
          continue;
        }
        if (outfitTint && isGreenTunicPixel(r, g, b, normY, lum255)) {
          const lum = lum255 / 255;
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
    return bodyImg;
  }

  return canvas;
}

function createCustomizedRagnarokHead(
  headImg: HTMLImageElement,
  anchors: RagnarokAnchors,
  skinTone: SkinToneId,
  hairColor: HairColorId = 'chestnut'
): HTMLImageElement | HTMLCanvasElement {
  const skinTarget = SKIN_TARGETS[skinTone] ?? null;
  const hairRamp = HAIR_ACTION_TARGETS[hairColor] ?? null;
  if (!skinTarget && !hairRamp) return headImg;

  const w = headImg.naturalWidth || 1024;
  const h = headImg.naturalHeight || 256;
  const headCols = Math.max(1, anchors.headGrid[0] || 4);
  const frameW = Math.max(1, Math.floor(w / headCols));
  const headNeckPivotY = anchors.headNeckPivot[1] ?? 224;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return headImg;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(headImg, 0, 0, w, h);

  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const idx = (py * w + px) * 4;
        if (data[idx + 3] < 24) continue;
        const headCol = Math.min(headCols - 1, Math.floor(px / frameW));
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;
        const isSkin = isRagnarokHeadSkinPixel(
          r,
          g,
          b,
          lum255,
          py,
          headCol,
          headNeckPivotY,
          h
        );
        if (isSkin) {
          if (skinTarget) {
            applyRagnarokSkinColor(data, idx, lum255, skinTarget, skinTone);
          }
          continue;
        }
        if (
          hairRamp &&
          isRagnarokHeadHairPixel(r, g, b, lum255, py, headCol, headNeckPivotY, h)
        ) {
          const [nr, ng, nb] = remapHairColor(lum255, hairRamp);
          data[idx] = nr;
          data[idx + 1] = ng;
          data[idx + 2] = nb;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    return headImg;
  }

  return canvas;
}

const RAGNAROK_SHEET_CACHE = new Map<string, HTMLCanvasElement>();

/**
 * Composes and caches a crisp 1024x1024 4x4 spritesheet in Ragnarok HD mode (256x256 frames)
 * from a headless 4x4 body sheet (`bodyImg`) and a 4x1 directional head strip (`headImg`):
 * - Draws body frame `(row, col)`
 * - Aligns head frame `(0, row)` by placing `headNeckPivot` (`[128, 224]`) onto
 *   `bodyNeckAnchor` (`[128, 100]`) + `headDirectionOffsetsByGender[gender][dir]`
 * - Applies consistent `skinTone`, `hairColor`, and optional tunic tint across head & body.
 */
export function composeRagnarokSheet(
  bodyImg: HTMLImageElement,
  headImg: HTMLImageElement,
  anchors: RagnarokAnchors = activeRagnarokAnchors,
  skinTone: SkinToneId = 'warm',
  gender: GenderId = 'male',
  options?: ComposeRagnarokOptions
): HTMLCanvasElement {
  const hairColor = options?.hairColor ?? 'chestnut';
  const anchorTag =
    anchors === activeRagnarokAnchors ? ragnarokAnchorsSignature : JSON.stringify(anchors);
  const cacheKey = [
    bodyImg.currentSrc || bodyImg.src,
    headImg.currentSrc || headImg.src,
    skinTone,
    gender,
    hairColor,
    options?.outfitId ?? '',
    options?.starterOutfitColor ?? '',
    options?.equippedArmorId ?? '',
    options?.isDedicatedOutfitBody ? 'dedicated' : 'tinted',
    anchorTag,
  ].join('|');

  const cached = RAGNAROK_SHEET_CACHE.get(cacheKey);
  if (cached) return cached;

  const frameW = anchors.frameSize[0] || 256;
  const frameH = anchors.frameSize[1] || 256;
  const bodyCols = anchors.bodyGrid[0] || 4;
  const bodyRows = anchors.bodyGrid[1] || 4;
  const headCols = anchors.headGrid[0] || 4;

  const outW = bodyCols * frameW;
  const outH = bodyRows * frameH;
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, outW, outH);

  const bodySource = createCustomizedRagnarokBody(bodyImg, skinTone, bodyRows, options);
  const headSource = createCustomizedRagnarokHead(headImg, anchors, skinTone, hairColor);

  const bodySrcFrameW = Math.floor((bodyImg.naturalWidth || outW) / bodyCols) || frameW;
  const bodySrcFrameH = Math.floor((bodyImg.naturalHeight || outH) / bodyRows) || frameH;
  const headSrcFrameW =
    Math.floor((headImg.naturalWidth || frameW * headCols) / headCols) || frameW;
  const headSrcFrameH = headImg.naturalHeight || frameH;
  const headNeckPivotX = anchors.headNeckPivot[0] ?? 128;
  const headNeckPivotY = anchors.headNeckPivot[1] ?? 224;
  const defaultBodyNeck = anchors.bodyNeckAnchor ?? [128, 100];
  const directions =
    anchors.directions.length >= bodyRows ? anchors.directions : RAGNAROK_DEFAULT_DIRECTIONS;
  const genderOffsets =
    anchors.headDirectionOffsetsByGender?.[gender] ??
    anchors.headDirectionOffsets ??
    DEFAULT_HD_DIRECTION_OFFSETS;

  for (let row = 0; row < bodyRows; row++) {
    const dir: RagnarokDirection = directions[row] ?? RAGNAROK_DEFAULT_DIRECTIONS[row] ?? 'down';
    const headCol = Math.min(headCols - 1, row);
    const dirAnchors = anchors.bodyNeckAnchors?.[dir];
    const dirOffset =
      genderOffsets[dir] ??
      anchors.headDirectionOffsets?.[dir] ??
      DEFAULT_HD_DIRECTION_OFFSETS[dir] ??
      [0, 20];

    for (let col = 0; col < bodyCols; col++) {
      const cellX = col * frameW;
      const cellY = row * frameH;
      const neckAnchor = dirAnchors?.[col] ?? dirAnchors?.[0] ?? defaultBodyNeck;
      const headDrawX = cellX + Math.round(neckAnchor[0] + dirOffset[0] - headNeckPivotX);
      const headDrawY = cellY + Math.round(neckAnchor[1] + dirOffset[1] - headNeckPivotY);

      ctx.save();
      ctx.beginPath();
      ctx.rect(cellX, cellY, frameW, frameH);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;

      // 1. Draw body frame (row, col)
      ctx.drawImage(
        bodySource,
        col * bodySrcFrameW,
        row * bodySrcFrameH,
        bodySrcFrameW,
        bodySrcFrameH,
        cellX,
        cellY,
        frameW,
        frameH
      );

      // 2. Draw directional head aligned to bodyNeckAnchor + headDirectionOffsetsByGender[gender][dir]
      ctx.drawImage(
        headSource,
        headCol * headSrcFrameW,
        0,
        headSrcFrameW,
        headSrcFrameH,
        headDrawX,
        headDrawY,
        frameW,
        frameH
      );

      ctx.restore();
    }
  }

  if (RAGNAROK_SHEET_CACHE.size > 64) {
    const oldestKey = RAGNAROK_SHEET_CACHE.keys().next().value;
    if (oldestKey) RAGNAROK_SHEET_CACHE.delete(oldestKey);
  }
  RAGNAROK_SHEET_CACHE.set(cacheKey, canvas);
  return canvas;
}

function buildFallbackCompletePreview(
  params: ModularPreviewParams,
  direction: SpriteDirection
): HTMLCanvasElement | null {
  const baseKeys = getRagnarokAssetKeys(params.gender);
  const outfitKeys = getRagnarokAssetKeys(params.gender, params.outfitId);
  const dedicatedBodyImg = outfitKeys.isDedicatedOutfitBody
    ? resolveCompleteSheetImage(outfitKeys.bodyKey, params)
    : null;
  const usingDedicatedOutfitBody = Boolean(dedicatedBodyImg);
  const ragBodyImg = dedicatedBodyImg ?? resolveCompleteSheetImage(baseKeys.bodyKey, params);
  const ragHeadImg = resolveCompleteSheetImage(baseKeys.headKey, params);

  const starterOutfitColor: StartingOutfitColorId =
    params.starterOutfitColor ??
    (params.outfitId && STARTER_OUTFIT_COLORS.has(params.outfitId)
      ? (params.outfitId as StartingOutfitColorId)
      : 'classic');

  let sheet: HTMLCanvasElement | null = null;
  if (ragBodyImg && ragHeadImg) {
    sheet = composeRagnarokSheet(
      ragBodyImg,
      ragHeadImg,
      activeRagnarokAnchors,
      params.skinTone,
      params.gender,
      {
        hairColor: params.hairColor,
        outfitId: params.outfitId,
        starterOutfitColor,
        isDedicatedOutfitBody: usingDedicatedOutfitBody,
      }
    );
  } else if (
    params.fallbackCompleteSheet &&
    params.fallbackCompleteSheet.complete &&
    params.fallbackCompleteSheet.naturalWidth > 0
  ) {
    const appearance: PlayerAppearance = {
      gender: params.gender,
      bodyType: normalizeBodyType(params.bodyType),
      skinTone: params.skinTone,
      hairStyle: normalizeHairStyle(params.hairStyle),
      hairColor: params.hairColor,
      starterOutfitColor,
      outfitId: params.outfitId ?? 'farm_default',
    };
    sheet = getCustomizedPlayerSheet(
      params.fallbackCompleteSheet,
      appearance,
      null,
      params.outfitId ?? null,
      false
    );
  }

  if (!sheet) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = PLAYER_FRAME_SIZE;
  canvas.height = PLAYER_FRAME_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, PLAYER_FRAME_SIZE, PLAYER_FRAME_SIZE);

  const cellW = Math.floor(sheet.width / 4) || PLAYER_FRAME_SIZE;
  const cellH = Math.floor(sheet.height / 4) || PLAYER_FRAME_SIZE;
  const row = PLAYER_DIRECTION_ROW[direction] ?? 0;
  const scaleX = getBodyScaleX(params.bodyType);
  const drawW = Math.round(PLAYER_FRAME_SIZE * scaleX);
  const drawX = Math.round(PLAYER_PIVOT.x - drawW / 2);
  const accKind = resolvePreviewAccessoryKind(params.accessoryId);

  drawCompletePreviewAccessoryBack(ctx, accKind, scaleX);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    sheet,
    0,
    row * cellH,
    cellW,
    cellH,
    drawX,
    0,
    drawW,
    PLAYER_FRAME_SIZE
  );

  drawCompletePreviewAccessoryFront(ctx, accKind, params, direction, scaleX);
  return canvas;
}

/**
 * Composes a crisp 128x128 offscreen protagonist preview canvas cached by
 * `(resolvedSheet, gender, bodyType, skinTone, hairStyle, hairColor, outfitId, accessoryId, direction)`
 * using the `ragnarok_hd` 2-layer compositor (`composeRagnarokSheet`).
 */
export function composeModularPreviewCanvas(
  params: ModularPreviewParams
): HTMLCanvasElement | null {
  const bodyType = normalizeBodyType(params.bodyType);
  const normalizedHair = normalizeHairStyle(params.hairStyle);
  const direction: SpriteDirection = params.direction ?? 'down';
  const outfitId = params.outfitId ?? 'traje_classico_vale';
  const starterOutfitColor = params.starterOutfitColor ?? '';
  const accessoryId = params.accessoryId ?? '';

  const baseKeys = getRagnarokAssetKeys(params.gender);
  const outfitKeys = getRagnarokAssetKeys(params.gender, outfitId);
  const dedicatedReady =
    outfitKeys.isDedicatedOutfitBody &&
    Boolean(resolveCompleteSheetImage(outfitKeys.bodyKey, params));
  const headReady = Boolean(resolveCompleteSheetImage(baseKeys.headKey, params));
  const baseBodyReady = Boolean(resolveCompleteSheetImage(baseKeys.bodyKey, params));
  const resolvedSheetTag =
    headReady && (dedicatedReady || baseBodyReady)
      ? `ragnarok_hd:${dedicatedReady ? outfitKeys.bodyKey : baseKeys.bodyKey}:${ragnarokAnchorsSignature.length}`
      : 'fallback';

  const accKind = resolvePreviewAccessoryKind(accessoryId);
  const accImgReady =
    accKind === 'straw_hat'
      ? isDrawableReady(resolveModularAsset('accChapeuPalha', params))
        ? '1'
        : '0'
      : accKind === 'witch_hat'
      ? isDrawableReady(resolveModularAsset('accChapeuBruxo', params))
        ? '1'
        : '0'
      : '0';

  const completeCacheKey = [
    'ragnarokHdPreview',
    resolvedSheetTag,
    params.gender,
    bodyType,
    params.skinTone,
    normalizedHair,
    params.hairColor,
    outfitId,
    starterOutfitColor,
    accessoryId,
    direction,
    accImgReady,
  ].join('|');

  const cachedComplete = MODULAR_PREVIEW_CACHE.get(completeCacheKey);
  if (cachedComplete) return cachedComplete;

  const completeCanvas = buildFallbackCompletePreview(params, direction);
  if (completeCanvas) {
    if (MODULAR_PREVIEW_CACHE.size > 128) {
      const oldestKey = MODULAR_PREVIEW_CACHE.keys().next().value;
      if (oldestKey) MODULAR_PREVIEW_CACHE.delete(oldestKey);
    }
    MODULAR_PREVIEW_CACHE.set(completeCacheKey, completeCanvas);
  }
  return completeCanvas;
}

/**
 * Clears the offscreen cache used by `composeModularPreviewCanvas` and `composeRagnarokSheet`.
 */
export function clearModularPreviewCache(): void {
  MODULAR_PREVIEW_CACHE.clear();
  RAGNAROK_SHEET_CACHE.clear();
}


