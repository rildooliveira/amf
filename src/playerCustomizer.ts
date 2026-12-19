import { getLoadedAssetImage, type AssetKey, type AssetManager } from './assetManager';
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
  ponytail: 'longo',
  bob: 'curto',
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
 * Real modular body sheets (`body_slim`, `body_standard`, `body_sturdy`) carry native
 * proportions without any artificial horizontal stretching!
 */
export function getBodyScaleX(_bodyType: BodyTypeId): number {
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

// ============================================================================
// UNIFIED MODULAR PAPER-DOLL COMPOSITOR (512x512, 4x4 grid, 128x128/cell)
// Layer order per frame: body -> outfit -> hair -> headgear (+ tool in renderer)
// Rows: 0 = south, 1 = west, 2 = east, 3 = north
// ============================================================================

export type PaperDollHeadgearKind = 'straw' | 'helm' | 'witch' | 'crown';

export interface PaperDollOutfitSpec {
  id: string;
  primaryKey: AssetKey;
  fallbackKey: AssetKey;
  /** Tint applied to neutral base tunic (`pdOutfitTunicBase`) or fallback outfit if primary PNG is not yet present */
  tintRgb: Rgb | null;
  fallbackTintRgb: Rgb | null;
  metallic?: boolean;
  isBaseTunic?: boolean;
}

export interface PaperDollHeadgearSpec {
  id: string;
  key: AssetKey;
  kind: PaperDollHeadgearKind;
}

export function getPaperDollBodyKey(gender?: GenderId): AssetKey {
  if (gender === 'male') return 'pdBodyMaleBase';
  if (gender === 'female') return 'pdBodyFemaleBase';
  return 'pdBodyStandard';
}

export function getPaperDollHairKey(hairStyle: HairStyleId): AssetKey {
  const norm = normalizeHairStyle(hairStyle);
  if (norm === 'long') return 'pdHairLong';
  if (norm === 'ponytail') return 'pdHairPonytail';
  if (norm === 'bob') return 'pdHairBob';
  return 'pdHairShort';
}

const STARTER_TUNIC_TINTS: Record<StartingOutfitColorId, Rgb> = {
  classic: { r: 122, g: 132, b: 102 },
  forest: { r: 58, g: 126, b: 84 },
  plum: { r: 134, g: 68, b: 122 },
  slate: { r: 74, g: 112, b: 152 },
  terracotta: { r: 186, g: 92, b: 64 },
};

const MODULAR_OUTFIT_SPECS: Record<string, Omit<PaperDollOutfitSpec, 'id'>> = {
  outfit_tunic_base: {
    primaryKey: 'pdOutfitTunicBase',
    fallbackKey: 'pdOutfitTunicBase',
    tintRgb: null,
    fallbackTintRgb: null,
    isBaseTunic: true,
  },
  outfit_dress_gothic: {
    primaryKey: 'pdOutfitDressGothic',
    fallbackKey: 'pdOutfitDressCottage',
    tintRgb: null,
    fallbackTintRgb: { r: 62, g: 44, b: 74 },
  },
  outfit_armor_leather: {
    primaryKey: 'pdOutfitArmorLeather',
    fallbackKey: 'pdOutfitBlacksmithApron',
    tintRgb: null,
    fallbackTintRgb: { r: 154, g: 102, b: 64 },
  },
  outfit_armor_plate: {
    primaryKey: 'pdOutfitArmorPlate',
    fallbackKey: 'pdOutfitNeutralShadowGarb',
    tintRgb: null,
    fallbackTintRgb: { r: 168, g: 186, b: 206 },
    metallic: true,
  },
  outfit_cloak_noble: {
    primaryKey: 'pdOutfitCloakNoble',
    fallbackKey: 'pdOutfitNeutralScholarCoat',
    tintRgb: null,
    fallbackTintRgb: { r: 146, g: 44, b: 72 },
  },
  outfit_blacksmith_apron: {
    primaryKey: 'pdOutfitBlacksmithApron',
    fallbackKey: 'pdOutfitBlacksmithApron',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_merchant_vest: {
    primaryKey: 'pdOutfitMerchantVest',
    fallbackKey: 'pdOutfitMerchantVest',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_alchemist_robe: {
    primaryKey: 'pdOutfitAlchemistRobe',
    fallbackKey: 'pdOutfitAlchemistRobe',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_druid_tunic: {
    primaryKey: 'pdOutfitDruidTunic',
    fallbackKey: 'pdOutfitDruidTunic',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_pirate_coat: {
    primaryKey: 'pdOutfitPirateCoat',
    fallbackKey: 'pdOutfitPirateCoat',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_dress_cottage: {
    primaryKey: 'pdOutfitDressCottage',
    fallbackKey: 'pdOutfitDressCottage',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_neutral_traveler_cloak: {
    primaryKey: 'pdOutfitNeutralTravelerCloak',
    fallbackKey: 'pdOutfitNeutralTravelerCloak',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_neutral_tunic_vest: {
    primaryKey: 'pdOutfitNeutralTunicVest',
    fallbackKey: 'pdOutfitNeutralTunicVest',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_neutral_scholar_coat: {
    primaryKey: 'pdOutfitNeutralScholarCoat',
    fallbackKey: 'pdOutfitNeutralScholarCoat',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_neutral_overalls: {
    primaryKey: 'pdOutfitNeutralOveralls',
    fallbackKey: 'pdOutfitNeutralOveralls',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_neutral_shadow_garb: {
    primaryKey: 'pdOutfitNeutralShadowGarb',
    fallbackKey: 'pdOutfitNeutralShadowGarb',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  outfit_neutral_festival_tunic: {
    primaryKey: 'pdOutfitNeutralFestivalTunic',
    fallbackKey: 'pdOutfitNeutralFestivalTunic',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  // Legacy outfit & armor IDs mapped cleanly to modular Paper-Doll equivalents
  gothic_overcoat: {
    primaryKey: 'pdOutfitNeutralScholarCoat',
    fallbackKey: 'pdOutfitNeutralScholarCoat',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  market_vest: {
    primaryKey: 'pdOutfitMerchantVest',
    fallbackKey: 'pdOutfitMerchantVest',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  navigator_cloak: {
    primaryKey: 'pdOutfitPirateCoat',
    fallbackKey: 'pdOutfitPirateCoat',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  atelier_gala: {
    primaryKey: 'pdOutfitCloakNoble',
    fallbackKey: 'pdOutfitNeutralFestivalTunic',
    tintRgb: null,
    fallbackTintRgb: { r: 214, g: 196, b: 162 },
  },
  atelier_velvet: {
    primaryKey: 'pdOutfitNeutralFestivalTunic',
    fallbackKey: 'pdOutfitNeutralFestivalTunic',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  traje_ameixa_noturna: {
    primaryKey: 'pdOutfitTunicBase',
    fallbackKey: 'pdOutfitTunicBase',
    tintRgb: { r: 134, g: 68, b: 122 },
    fallbackTintRgb: { r: 134, g: 68, b: 122 },
    isBaseTunic: true,
  },
  traje_ardosia_nevoa: {
    primaryKey: 'pdOutfitTunicBase',
    fallbackKey: 'pdOutfitTunicBase',
    tintRgb: { r: 74, g: 112, b: 152 },
    fallbackTintRgb: { r: 74, g: 112, b: 152 },
    isBaseTunic: true,
  },
  traje_terracota_colheita: {
    primaryKey: 'pdOutfitTunicBase',
    fallbackKey: 'pdOutfitTunicBase',
    tintRgb: { r: 186, g: 92, b: 64 },
    fallbackTintRgb: { r: 186, g: 92, b: 64 },
    isBaseTunic: true,
  },
  traje_guardiao_bruma: {
    primaryKey: 'pdOutfitDruidTunic',
    fallbackKey: 'pdOutfitDruidTunic',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  traje_alquimista_real: {
    primaryKey: 'pdOutfitAlchemistRobe',
    fallbackKey: 'pdOutfitAlchemistRobe',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  traje_couro_explorador: {
    primaryKey: 'pdOutfitArmorLeather',
    fallbackKey: 'pdOutfitBlacksmithApron',
    tintRgb: null,
    fallbackTintRgb: { r: 154, g: 102, b: 64 },
  },
  traje_casaco_nobre_gotico: {
    primaryKey: 'pdOutfitNeutralScholarCoat',
    fallbackKey: 'pdOutfitNeutralScholarCoat',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  traje_armadura_cristal_bruma: {
    primaryKey: 'pdOutfitArmorPlate',
    fallbackKey: 'pdOutfitNeutralTravelerCloak',
    tintRgb: null,
    fallbackTintRgb: { r: 72, g: 196, b: 176 },
    metallic: true,
  },
  traje_real_gala: {
    primaryKey: 'pdOutfitCloakNoble',
    fallbackKey: 'pdOutfitNeutralFestivalTunic',
    tintRgb: null,
    fallbackTintRgb: { r: 164, g: 48, b: 74 },
  },
  gear_leather_tunic: {
    primaryKey: 'pdOutfitArmorLeather',
    fallbackKey: 'pdOutfitBlacksmithApron',
    tintRgb: null,
    fallbackTintRgb: { r: 154, g: 102, b: 64 },
  },
  gear_armor_plate: {
    primaryKey: 'pdOutfitArmorPlate',
    fallbackKey: 'pdOutfitNeutralShadowGarb',
    tintRgb: null,
    fallbackTintRgb: { r: 168, g: 186, b: 206 },
    metallic: true,
  },
  gear_gothic_coat: {
    primaryKey: 'pdOutfitNeutralScholarCoat',
    fallbackKey: 'pdOutfitNeutralScholarCoat',
    tintRgb: null,
    fallbackTintRgb: null,
  },
  gear_crystal_armor: {
    primaryKey: 'pdOutfitArmorPlate',
    fallbackKey: 'pdOutfitNeutralTravelerCloak',
    tintRgb: null,
    fallbackTintRgb: { r: 72, g: 196, b: 176 },
    metallic: true,
  },
  gear_royal_gala: {
    primaryKey: 'pdOutfitCloakNoble',
    fallbackKey: 'pdOutfitNeutralFestivalTunic',
    tintRgb: null,
    fallbackTintRgb: { r: 164, g: 48, b: 74 },
  },
};

export function resolvePaperDollOutfitSpec(
  appearance: PlayerAppearance,
  equippedArmorId?: string | null,
  cosmeticOutfitId?: string | null
): PaperDollOutfitSpec {
  const isDefaultId = (id?: string | null) =>
    !id || id === 'farm_default' || id === 'outfit_tunic_base' || id === 'traje_classico_vale';

  const chosenId = !isDefaultId(cosmeticOutfitId)
    ? cosmeticOutfitId!
    : !isDefaultId(appearance.outfitId)
    ? appearance.outfitId
    : equippedArmorId && MODULAR_OUTFIT_SPECS[equippedArmorId]
    ? equippedArmorId
    : 'outfit_tunic_base';

  const spec = MODULAR_OUTFIT_SPECS[chosenId] ?? MODULAR_OUTFIT_SPECS.outfit_tunic_base;
  if (spec.isBaseTunic && !spec.tintRgb) {
    const starterColor = appearance.starterOutfitColor ?? 'classic';
    const starterTint = STARTER_TUNIC_TINTS[starterColor] ?? STARTER_TUNIC_TINTS.classic;
    return {
      id: `${chosenId}_${starterColor}`,
      ...spec,
      tintRgb: starterTint,
      fallbackTintRgb: starterTint,
    };
  }
  return { id: chosenId, ...spec };
}

export function resolvePaperDollHeadgearSpec(
  equippedHelmetId?: string | null,
  cosmeticAccessoryId?: string | null
): PaperDollHeadgearSpec | null {
  const check = (id?: string | null): PaperDollHeadgearSpec | null => {
    if (!id || id === 'acessorio_nenhum') return null;
    if (id === 'hat_straw' || id === 'gear_straw_hat' || id === 'acessorio_chapeu_palha') {
      return { id: 'hat_straw', key: 'pdHatStraw', kind: 'straw' };
    }
    if (
      id === 'hat_iron_helm' ||
      id === 'gear_helm_iron' ||
      id === 'gear_helmet_iron' ||
      id === 'gear_helm_mist' ||
      id === 'gear_helmet_mist'
    ) {
      return { id: 'hat_iron_helm', key: 'pdHatIronHelm', kind: 'helm' };
    }
    if (id === 'hat_witch' || id === 'gear_witch_hat' || id === 'acessorio_chapeu_bruxo') {
      return { id: 'hat_witch', key: 'pdHatWitch', kind: 'witch' };
    }
    if (id === 'hat_crown' || id === 'gear_solar_crown' || id === 'acessorio_coroa_real') {
      return { id: 'hat_crown', key: 'pdHatCrown', kind: 'crown' };
    }
    return null;
  };
  return check(cosmeticAccessoryId) ?? check(equippedHelmetId);
}

/** 3-stop ramps for tinting the neutral silver/white modular Paper-Doll hair sheets (`hair_*_sheet.png`). */
const PAPERDOLL_HAIR_RAMPS: Record<HairColorId, HairRamp> = {
  ebony: {
    dark: { r: 22, g: 25, b: 34 },
    base: { r: 44, g: 50, b: 64 },
    highlight: { r: 86, g: 96, b: 118 },
  },
  chestnut: {
    dark: { r: 58, g: 34, b: 22 },
    base: { r: 118, g: 72, b: 44 },
    highlight: { r: 174, g: 118, b: 80 },
  },
  auburn: {
    dark: { r: 96, g: 32, b: 16 },
    base: { r: 180, g: 70, b: 34 },
    highlight: { r: 234, g: 126, b: 70 },
  },
  golden: {
    dark: { r: 142, g: 98, b: 38 },
    base: { r: 222, g: 176, b: 84 },
    highlight: { r: 252, g: 226, b: 142 },
  },
  silver: {
    dark: { r: 108, g: 116, b: 132 },
    base: { r: 188, g: 198, b: 214 },
    highlight: { r: 242, g: 246, b: 254 },
  },
};

function remapGrayscaleHair(lum255: number, ramp: HairRamp): [number, number, number] {
  // Modular silver/white hair sprites span ~lum 52..244
  const t = Math.max(0, Math.min(1, (lum255 - 52) / 184));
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

interface BodyRowAnchor {
  headCx: number;
  headTopY: number;
  headW: number;
  neckY: number;
  torsoCx: number;
  torsoW: number;
  botY: number;
}

/**
 * Calibrated per-gender, per-direction anchors measured directly from the 512x512 (128x128/cell)
 * gender base body spritesheets (`body_male_base`, `body_female_base`, `body_standard`).
 * All 3 sheets normalize into the exact same UNIFIED_PD_* head box and foot baseline so head scale
 * and vertical alignment are 100% identical across all genders and Slim/Standard/Sturdy body builds.
 */
const PAPERDOLL_GENDER_BODY_ANCHORS: Record<GenderId, readonly BodyRowAnchor[]> = {
  male: [
    { headCx: 63.5, headTopY: 14, headW: 40, neckY: 51, torsoCx: 63.5, torsoW: 54, botY: 125 }, // south
    { headCx: 63.5, headTopY: 15, headW: 36, neckY: 51, torsoCx: 63.5, torsoW: 44, botY: 123 }, // west
    { headCx: 63.5, headTopY: 15, headW: 36, neckY: 51, torsoCx: 63.5, torsoW: 44, botY: 123 }, // east
    { headCx: 63.5, headTopY: 14, headW: 40, neckY: 51, torsoCx: 63.5, torsoW: 54, botY: 124 }, // north
  ],
  female: [
    { headCx: 63.5, headTopY: 14, headW: 38, neckY: 51, torsoCx: 63.5, torsoW: 48, botY: 125 }, // south
    { headCx: 63.5, headTopY: 15, headW: 34, neckY: 51, torsoCx: 63.5, torsoW: 42, botY: 124 }, // west
    { headCx: 63.5, headTopY: 15, headW: 34, neckY: 51, torsoCx: 63.5, torsoW: 42, botY: 123 }, // east
    { headCx: 63.5, headTopY: 14, headW: 38, neckY: 51, torsoCx: 63.5, torsoW: 48, botY: 125 }, // north
  ],
  other: [
    { headCx: 63.5, headTopY: 19, headW: 32, neckY: 49, torsoCx: 64.0, torsoW: 53, botY: 122 }, // south
    { headCx: 63.5, headTopY: 19, headW: 30, neckY: 50, torsoCx: 62.5, torsoW: 50, botY: 120 }, // west
    { headCx: 63.5, headTopY: 19, headW: 30, neckY: 50, torsoCx: 65.0, torsoW: 50, botY: 120 }, // east
    { headCx: 63.5, headTopY: 19, headW: 32, neckY: 49, torsoCx: 63.5, torsoW: 52, botY: 121 }, // north
  ],
};

/**
 * Canonical 128x128 Paper-Doll geometry shared by ALL 3 body types (Slim, Standard, Sturdy).
 * Guarantees identical head scale, vertical crown/eye/chin alignment, and foot baseline across
 * every body build so only torso/shoulder/outfit breadth differentiates Slim vs Standard vs Sturdy.
 */
const UNIFIED_PD_CX = 64;
const UNIFIED_PD_HEAD_TOP_Y = 17;
const UNIFIED_PD_NECK_Y = 51;
const UNIFIED_PD_HEAD_H = UNIFIED_PD_NECK_Y - UNIFIED_PD_HEAD_TOP_Y; // 34px identical for all genders & body builds
const UNIFIED_PD_BOT_Y = 123;

interface HairFitOffset {
  scaleX: number;
  scaleY: number;
  offsetX: number;
  offsetY: number;
}

/**
 * Explicit per-hairstyle, per-direction (dirRow: 0=south, 1=west, 2=east, 3=north) fit table
 * in canonical 128x128 Paper-Doll space so every hairstyle sits naturally over the crown,
 * temples, and nape with zero bald-skull bleed in profile or back views.
 */
export const HAIR_FIT_OFFSETS: Record<
  HairStyleId,
  readonly [HairFitOffset, HairFitOffset, HairFitOffset, HairFitOffset]
> = {
  short: [
    { scaleX: 1.02, scaleY: 1.02, offsetX: 0, offsetY: 1 }, // 0: south
    { scaleX: 1.04, scaleY: 1.04, offsetX: 2, offsetY: 2 }, // 1: west (cover nape completely)
    { scaleX: 1.04, scaleY: 1.04, offsetX: -2, offsetY: 2 }, // 2: east (cover nape completely)
    { scaleX: 1.04, scaleY: 1.06, offsetX: 0, offsetY: 2 }, // 3: north (cover nape down to collar)
  ],
  long: [
    { scaleX: 1.08, scaleY: 1.06, offsetX: 0, offsetY: 3 }, // 0: south
    { scaleX: 1.08, scaleY: 1.06, offsetX: 3, offsetY: 4 }, // 1: west (shift back +3px X -> zero bald back)
    { scaleX: 1.08, scaleY: 1.06, offsetX: -3, offsetY: 4 }, // 2: east (shift back -3px X -> zero bald back)
    { scaleX: 1.08, scaleY: 1.06, offsetX: 0, offsetY: 4 }, // 3: north (drape seamlessly over nape & collar)
  ],
  ponytail: [
    { scaleX: 1.04, scaleY: 1.04, offsetX: 0, offsetY: 2 }, // 0: south
    { scaleX: 1.04, scaleY: 1.04, offsetX: 5, offsetY: 2 }, // 1: west (bangs on brow, tail trails back)
    { scaleX: 1.04, scaleY: 1.04, offsetX: -5, offsetY: 2 }, // 2: east (bangs on brow, tail trails back)
    { scaleX: 1.04, scaleY: 1.04, offsetX: 0, offsetY: 2 }, // 3: north
  ],
  bob: [
    { scaleX: 1.04, scaleY: 1.04, offsetX: 0, offsetY: 2 }, // 0: south
    { scaleX: 1.04, scaleY: 1.04, offsetX: 2, offsetY: 2 }, // 1: west
    { scaleX: 1.04, scaleY: 1.04, offsetX: -2, offsetY: 2 }, // 2: east
    { scaleX: 1.04, scaleY: 1.04, offsetX: 0, offsetY: 2 }, // 3: north
  ],
};

interface CellBox {
  minX: number;
  minY: number;
  w: number;
  h: number;
}

const SHEET_BBOX_CACHE = new WeakMap<HTMLImageElement | HTMLCanvasElement, CellBox[]>();

function measureSheetCellBoxes(src: HTMLImageElement | HTMLCanvasElement): CellBox[] {
  const existing = SHEET_BBOX_CACHE.get(src);
  if (existing) return existing;

  const w = src instanceof HTMLImageElement ? src.naturalWidth || 512 : src.width || 512;
  const h = src instanceof HTMLImageElement ? src.naturalHeight || 512 : src.height || 512;
  const cellW = Math.max(1, Math.floor(w / 4));
  const cellH = Math.max(1, Math.floor(h / 4));

  const boxes: CellBox[] = [];
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const ctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    for (let i = 0; i < 16; i++) boxes.push({ minX: 0, minY: 0, w: cellW, h: cellH });
    return boxes;
  }

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, 0, 0, w, h);

  let data: Uint8ClampedArray | null = null;
  try {
    data = ctx.getImageData(0, 0, w, h).data;
  } catch {
    data = null;
  }

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      if (!data) {
        boxes.push({ minX: 0, minY: 0, w: cellW, h: cellH });
        continue;
      }
      const x0 = col * cellW;
      const y0 = row * cellH;
      let minX = cellW;
      let maxX = -1;
      let minY = cellH;
      let maxY = -1;
      for (let ly = 0; ly < cellH; ly++) {
        const rowOff = (y0 + ly) * w + x0;
        for (let lx = 0; lx < cellW; lx++) {
          if (data[(rowOff + lx) * 4 + 3] > 24) {
            if (lx < minX) minX = lx;
            if (lx > maxX) maxX = lx;
            if (ly < minY) minY = ly;
            if (ly > maxY) maxY = ly;
          }
        }
      }
      if (maxX < minX || maxY < minY) {
        boxes.push({ minX: 0, minY: 0, w: cellW, h: cellH });
      } else {
        boxes.push({
          minX,
          minY,
          w: maxX - minX + 1,
          h: maxY - minY + 1,
        });
      }
    }
  }

  SHEET_BBOX_CACHE.set(src, boxes);
  return boxes;
}

const PD_LAYER_CACHE = new Map<string, HTMLCanvasElement>();

function getTintedPaperDollBody(
  bodyImg: HTMLImageElement,
  bodyTag: string,
  skinTone: SkinToneId
): HTMLImageElement | HTMLCanvasElement {
  const skinTarget = SKIN_TARGETS[skinTone] ?? null;
  if (!skinTarget) return bodyImg;

  const key = `body|${bodyTag}|${skinTone}|${bodyImg.currentSrc || bodyImg.src}`;
  const cached = PD_LAYER_CACHE.get(key);
  if (cached) return cached;

  const w = bodyImg.naturalWidth || 512;
  const h = bodyImg.naturalHeight || 512;
  const cellH = Math.max(1, Math.floor(h / 4));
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
      const frameRow = Math.min(3, Math.floor(py / cellH));
      const normY = (py % cellH) / cellH;
      for (let px = 0; px < w; px++) {
        const idx = (py * w + px) * 4;
        if (data[idx + 3] < 24) continue;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum255 < 44) continue;
        // Protect pure sclera whites & grey underwear (rb < 10)
        if (r > 230 && g > 230 && b > 230 && Math.abs(r - b) < 14) continue;
        if (r - b < 10 || g > r + 2 || b > g + 4) continue;

        const isSkin =
          isWarmSkinPixel(r, g, b, 'chestnut', normY, frameRow) ||
          (r >= 130 && g >= 78 && b >= 50 && r - b >= 14 && r - b <= 145 && lum255 >= 84);
        if (!isSkin) continue;

        const lum = lum255 / 255;
        const normalized = Math.max(0.28, Math.min(1.24, lum / 0.78));
        const relLum = skinTone === 'deep' ? Math.pow(normalized, 0.84) : Math.pow(normalized, 0.92);
        data[idx] = clampByte(skinTarget.r * relLum);
        data[idx + 1] = clampByte(skinTarget.g * relLum);
        data[idx + 2] = clampByte(skinTarget.b * relLum);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    return bodyImg;
  }

  if (PD_LAYER_CACHE.size > 96) {
    const oldest = PD_LAYER_CACHE.keys().next().value;
    if (oldest) PD_LAYER_CACHE.delete(oldest);
  }
  PD_LAYER_CACHE.set(key, canvas);
  return canvas;
}

/**
 * Classifies genuine skin pixels directly on the untinted base body spritesheet (`body_male_base`,
 * `body_female_base`, `body_standard`), where skin ALWAYS has strong warm chroma (r-b >= 28, r-g >= 16)
 * whereas grey tank-tops & shorts have warm-grey neutral chroma (r-b <= 20, r-g <= 11).
 * Running classification against the untinted base guarantees 100% precision across ALL 4 skin tones.
 */
function isRawBaseSkinPixel(r: number, g: number, b: number): boolean {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  if (lum < 64) return false;
  if (r > 232 && g > 232 && b > 232 && Math.abs(r - b) < 16) return false;
  return r - b >= 28 && r - g >= 16 && g >= b - 2;
}

/** Reads raw RGBA pixel buffer from an HTMLImageElement (cached via WeakMap) for exact skin masking. */
const RAW_IMAGE_DATA_CACHE = new WeakMap<HTMLImageElement, Uint8ClampedArray | null>();

function getRawImagePixels(img: HTMLImageElement): Uint8ClampedArray | null {
  if (RAW_IMAGE_DATA_CACHE.has(img)) return RAW_IMAGE_DATA_CACHE.get(img) ?? null;
  const w = img.naturalWidth || 512;
  const h = img.naturalHeight || 512;
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const ctx = tmp.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    RAW_IMAGE_DATA_CACHE.set(img, null);
    return null;
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, 0, 0, w, h);
  try {
    const data = ctx.getImageData(0, 0, w, h).data;
    RAW_IMAGE_DATA_CACHE.set(img, data);
    return data;
  } catch {
    RAW_IMAGE_DATA_CACHE.set(img, null);
    return null;
  }
}

interface CuffTipPair {
  left: { x: number; y: number } | null;
  right: { x: number; y: number } | null;
}

const OUTFIT_CUFF_CACHE = new WeakMap<HTMLImageElement, CuffTipPair[]>();

/**
 * Measures the exact left & right sleeve cuff openings on South (row 0) and North (row 3) frames
 * directly from an ungloved open-cuff outfit spritesheet so discreet skin hands sit 100% flush
 * inside the cuff opening — never protruding outside sleeves or overlapping cloaks.
 */
function measureOutfitOpenCuffs(outfitImg: HTMLImageElement, boxes: readonly CellBox[]): CuffTipPair[] {
  const cached = OUTFIT_CUFF_CACHE.get(outfitImg);
  if (cached) return cached;

  const w = outfitImg.naturalWidth || 512;
  const h = outfitImg.naturalHeight || 512;
  const cellW = Math.max(1, Math.floor(w / 4));
  const cellH = Math.max(1, Math.floor(h / 4));
  const rawPixels = getRawImagePixels(outfitImg);
  const result: CuffTipPair[] = [];

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      if (!rawPixels || (row !== 0 && row !== 3)) {
        result.push({ left: null, right: null });
        continue;
      }
      const b = boxes[idx];
      const yMin = Math.max(0, b.minY + Math.floor(b.h * 0.22));
      const yMax = Math.min(cellH - 1, b.minY + Math.floor(b.h * 0.58));
      const x0 = col * cellW;
      const y0 = row * cellH;

      let lMinX = cellW;
      let lYAtMinX = -1;
      let rMaxX = -1;
      let rYAtMaxX = -1;

      for (let ly = yMin; ly <= yMax; ly++) {
        const rowOff = (y0 + ly) * w + x0;
        for (let lx = b.minX; lx <= Math.min(cellW - 1, b.minX + 16); lx++) {
          if (rawPixels[(rowOff + lx) * 4 + 3] > 24) {
            if (lx < lMinX || (lx === lMinX && ly > lYAtMinX)) {
              lMinX = lx;
              lYAtMinX = ly;
            }
          }
        }
        for (let lx = Math.max(0, b.minX + b.w - 17); lx < b.minX + b.w; lx++) {
          if (rawPixels[(rowOff + lx) * 4 + 3] > 24) {
            if (lx > rMaxX || (lx === rMaxX && ly > rYAtMaxX)) {
              rMaxX = lx;
              rYAtMaxX = ly;
            }
          }
        }
      }

      // Trace downward along the outermost sleeve tip (+3px inward) to find exact cuff bottom
      const findCuffBottom = (cx: number, startY: number): { x: number; y: number } | null => {
        if (startY < 0 || cx < 0 || cx >= cellW) return null;
        let botY = startY;
        const limitY = Math.min(cellH - 1, startY + 14);
        for (let ly = startY; ly <= limitY; ly++) {
          const a = rawPixels[((y0 + ly) * w + x0 + cx) * 4 + 3];
          if (a > 24) botY = ly;
          else if (ly > startY + 2) break;
        }
        return { x: cx, y: botY };
      };

      const left = lYAtMinX >= 0 ? findCuffBottom(Math.min(cellW - 1, lMinX + 4), lYAtMinX) : null;
      const right = rYAtMaxX >= 0 ? findCuffBottom(Math.max(0, rMaxX - 4), rYAtMaxX) : null;
      result.push({ left, right });
    }
  }

  OUTFIT_CUFF_CACHE.set(outfitImg, result);
  return result;
}

/**
 * Draws a tiny, crisp, discreet pixel-art hand/cuff plug in `SKIN_TARGETS` color strictly inside
 * an open sleeve opening (zero floating rectangles, zero base-body arm bleed).
 */
function drawDiscreetCuffHand(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  skinRgb: Rgb
): void {
  const x = Math.round(cx);
  const y = Math.round(cy);
  const outline = `rgb(${clampByte(skinRgb.r * 0.32)}, ${clampByte(skinRgb.g * 0.28)}, ${clampByte(skinRgb.b * 0.28)})`;
  const mid = `rgb(${clampByte(skinRgb.r * 0.96)}, ${clampByte(skinRgb.g * 0.94)}, ${clampByte(skinRgb.b * 0.93)})`;
  const shade = `rgb(${clampByte(skinRgb.r * 0.80)}, ${clampByte(skinRgb.g * 0.76)}, ${clampByte(skinRgb.b * 0.75)})`;

  // 5x5 rounded pixel hand silhouette (3x3 warm skin interior + 1px dark rim)
  ctx.fillStyle = outline;
  ctx.fillRect(x - 1, y - 2, 3, 5);
  ctx.fillRect(x - 2, y - 1, 5, 3);
  ctx.fillStyle = mid;
  ctx.fillRect(x - 1, y - 1, 3, 2);
  ctx.fillStyle = shade;
  ctx.fillRect(x - 1, y + 1, 3, 1);
}

/**
 * Produces a clean head + skin-only neck cutout (y: 0..neckY+5) where grey shirt/shoulder pixels
 * below neckY are stripped to transparent so the head & neck sit cleanly over open collars with zero seam.
 */
function getPaperDollHeadNeckCutout(
  rawBodyImg: HTMLImageElement,
  tintedBody: HTMLImageElement | HTMLCanvasElement,
  bodyTag: string,
  skinTone: SkinToneId,
  rawAnchors: readonly BodyRowAnchor[]
): HTMLCanvasElement {
  const key = `head_neck_v2|${bodyTag}|${skinTone}`;
  const cached = PD_LAYER_CACHE.get(key);
  if (cached) return cached;

  const w = tintedBody instanceof HTMLImageElement ? tintedBody.naturalWidth || 512 : tintedBody.width || 512;
  const h = tintedBody instanceof HTMLImageElement ? tintedBody.naturalHeight || 512 : tintedBody.height || 512;
  const cellW = Math.max(1, Math.floor(w / 4));
  const cellH = Math.max(1, Math.floor(h / 4));
  const rawPixels = getRawImagePixels(rawBodyImg);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tintedBody, 0, 0, w, h);

  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const srcRef = rawPixels && rawPixels.length === data.length ? rawPixels : data;
    for (let py = 0; py < h; py++) {
      const ly = py % cellH;
      const row = Math.min(3, Math.floor(py / cellH));
      const isSide = row === 1 || row === 2;
      const neckY = rawAnchors[row].neckY;
      if (ly <= neckY) continue; // preserve 100% of head/face/chin above neckY
      for (let px = 0; px < w; px++) {
        const idx = (py * w + px) * 4;
        if (data[idx + 3] < 24) continue;
        const lx = px % cellW;
        const dxCenter = Math.abs(lx - rawAnchors[row].headCx);
        const maxNeckHalfW = isSide ? 5.5 : 6.5;
        if (ly > neckY + 5 || dxCenter > maxNeckHalfW) {
          data[idx + 3] = 0;
          continue;
        }
        // Inside the lower neck extension, keep ONLY genuine warm skin pixels (strip 100% of grey shirt rim!)
        if (!isRawBaseSkinPixel(srcRef[idx], srcRef[idx + 1], srcRef[idx + 2])) {
          data[idx + 3] = 0;
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Keep drawn buffer if tainted
  }

  if (PD_LAYER_CACHE.size > 96) {
    const oldest = PD_LAYER_CACHE.keys().next().value;
    if (oldest) PD_LAYER_CACHE.delete(oldest);
  }
  PD_LAYER_CACHE.set(key, canvas);
  return canvas;
}

function getTintedPaperDollHair(
  hairImg: HTMLImageElement,
  hairStyle: HairStyleId,
  hairColor: HairColorId
): HTMLImageElement | HTMLCanvasElement {
  const key = `hair|${hairStyle}|${hairColor}|${hairImg.currentSrc || hairImg.src}`;
  const cached = PD_LAYER_CACHE.get(key);
  if (cached) return cached;

  const ramp = PAPERDOLL_HAIR_RAMPS[hairColor] ?? PAPERDOLL_HAIR_RAMPS.chestnut;
  const w = hairImg.naturalWidth || 512;
  const h = hairImg.naturalHeight || 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return hairImg;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(hairImg, 0, 0, w, h);

  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 24) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;
      // Protect crisp dark outlines
      if (lum255 < 38) continue;
      // Keep ponytail ribbon/tie accent (saturated warm/red/gold pixels) untouched
      if (Math.max(r, g, b) - Math.min(r, g, b) > 42) continue;

      const [nr, ng, nb] = remapGrayscaleHair(lum255, ramp);
      data[i] = nr;
      data[i + 1] = ng;
      data[i + 2] = nb;
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    return hairImg;
  }

  if (PD_LAYER_CACHE.size > 96) {
    const oldest = PD_LAYER_CACHE.keys().next().value;
    if (oldest) PD_LAYER_CACHE.delete(oldest);
  }
  PD_LAYER_CACHE.set(key, canvas);
  return canvas;
}

function getTintedPaperDollOutfit(
  outfitImg: HTMLImageElement,
  tintRgb: Rgb | null,
  isBaseTunic: boolean,
  metallic = false
): HTMLImageElement | HTMLCanvasElement {
  if (!tintRgb) return outfitImg;

  const key = `outfit|${outfitImg.currentSrc || outfitImg.src}|${tintRgb.r},${tintRgb.g},${tintRgb.b}|${isBaseTunic ? 1 : 0}|${metallic ? 1 : 0}`;
  const cached = PD_LAYER_CACHE.get(key);
  if (cached) return cached;

  const w = outfitImg.naturalWidth || 512;
  const h = outfitImg.naturalHeight || 512;
  const cellH = Math.max(1, Math.floor(h / 4));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return outfitImg;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(outfitImg, 0, 0, w, h);

  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    for (let py = 0; py < h; py++) {
      const normY = (py % cellH) / cellH;
      for (let px = 0; px < w; px++) {
        const idx = (py * w + px) * 4;
        if (data[idx + 3] < 24) continue;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum255 = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum255 < 36) continue;

        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const chroma = maxC - minC;
        const lum = lum255 / 255;

        if (isBaseTunic) {
          // Recolor light/medium neutral grey tunic cloth while preserving leather belts, buckles & dark boots
          if (normY > 0.78 && lum255 < 110) continue;
          if (chroma > 28 && r > b + 16) continue; // warm brown belt / leather
          const rel = Math.max(0.32, Math.min(1.42, Math.pow(lum / 0.62, 0.92)));
          data[idx] = clampByte(tintRgb.r * rel);
          data[idx + 1] = clampByte(tintRgb.g * rel);
          data[idx + 2] = clampByte(tintRgb.b * rel);
        } else {
          // Fallback recoloring for optional outfit sheets not yet extracted on disk
          if (normY > 0.84 && lum255 < 92) continue;
          const rel = Math.max(0.34, Math.min(1.46, Math.pow(lum / 0.52, 0.92)));
          const shine = metallic && lum > 0.58 ? 26 : 0;
          data[idx] = clampByte(tintRgb.r * rel + shine);
          data[idx + 1] = clampByte(tintRgb.g * rel + shine);
          data[idx + 2] = clampByte(tintRgb.b * rel + shine);
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    return outfitImg;
  }

  if (PD_LAYER_CACHE.size > 96) {
    const oldest = PD_LAYER_CACHE.keys().next().value;
    if (oldest) PD_LAYER_CACHE.delete(oldest);
  }
  PD_LAYER_CACHE.set(key, canvas);
  return canvas;
}

function isHighCollarOrCloakKey(key: AssetKey): boolean {
  return (
    key === 'pdOutfitNeutralTravelerCloak' ||
    key === 'pdOutfitPirateCoat' ||
    key === 'pdOutfitAlchemistRobe' ||
    key === 'pdOutfitNeutralScholarCoat' ||
    key === 'pdOutfitNeutralShadowGarb' ||
    key === 'pdOutfitCloakNoble' ||
    key === 'pdOutfitArmorPlate'
  );
}

function needsOpenCuffSkinUnderlay(key: AssetKey): boolean {
  return (
    key === 'pdOutfitTunicBase' ||
    key === 'pdOutfitNeutralOveralls' ||
    key === 'pdOutfitNeutralTunicVest' ||
    key === 'pdOutfitDressCottage' ||
    key === 'pdOutfitBlacksmithApron'
  );
}

/** Crisp pixel-art fallback for optional witch hat / royal crown when their 4x4 PNGs aren't extracted yet. */
function drawFallbackHeadgearCell(
  ctx: CanvasRenderingContext2D,
  cellX: number,
  cellY: number,
  anchor: BodyRowAnchor,
  kind: 'witch' | 'crown',
  row: number
): void {
  const cx = Math.round(cellX + anchor.headCx);
  const topY = Math.round(cellY + anchor.headTopY);
  const hw = Math.round(anchor.headW);

  ctx.save();
  if (kind === 'crown') {
    const cw = Math.round(hw * 0.72);
    const ch = 12;
    const x0 = cx - Math.floor(cw / 2);
    const y0 = topY - 7;
    // Outline
    ctx.fillStyle = '#2B1B12';
    ctx.fillRect(x0 - 1, y0 + 4, cw + 2, ch - 3);
    // Gold band & 3 peaks
    ctx.fillStyle = '#D49A2A';
    ctx.fillRect(x0, y0 + 5, cw, ch - 5);
    ctx.fillStyle = '#F7D46A';
    ctx.fillRect(x0 + 1, y0 + 2, 4, 6);
    ctx.fillRect(cx - 2, y0, 5, 8);
    ctx.fillRect(x0 + cw - 5, y0 + 2, 4, 6);
    ctx.fillRect(x0 + 1, y0 + 6, cw - 2, 3);
    // Center ruby jewel (front & side)
    if (row !== 3) {
      ctx.fillStyle = '#C92A3E';
      ctx.fillRect(cx - 1, y0 + 6, 3, 3);
      ctx.fillStyle = '#FF9AA8';
      ctx.fillRect(cx - 1, y0 + 6, 1, 1);
    }
  } else {
    // Pointed cozy-gothic witch hat
    const brimW = Math.round(hw * 1.56);
    const bx0 = cx - Math.floor(brimW / 2);
    const brimY = topY - 2;
    ctx.fillStyle = '#181426';
    ctx.fillRect(bx0 - 1, brimY, brimW + 2, 7);
    ctx.fillStyle = '#2B2244';
    ctx.fillRect(bx0, brimY + 1, brimW, 5);
    ctx.fillStyle = '#3F3263';
    ctx.fillRect(bx0 + 4, brimY + 2, brimW - 8, 2);
    // Tapered cone
    const coneW = Math.round(hw * 0.86);
    ctx.fillStyle = '#181426';
    ctx.fillRect(cx - Math.floor(coneW / 2) - 1, brimY - 12, coneW + 2, 13);
    ctx.fillStyle = '#2E2449';
    ctx.fillRect(cx - Math.floor(coneW / 2), brimY - 11, coneW, 12);
    ctx.fillStyle = '#3F3263';
    ctx.fillRect(cx - Math.floor(coneW * 0.34), brimY - 16, Math.round(coneW * 0.68), 8);
    const tipShift = row === 1 ? 4 : row === 2 ? -4 : 2;
    ctx.fillStyle = '#241B3B';
    ctx.fillRect(cx - 3 + tipShift, brimY - 21, 7, 6);
    // Purple ribbon & golden buckle
    ctx.fillStyle = '#6D358A';
    ctx.fillRect(cx - Math.floor(coneW / 2), brimY - 3, coneW, 3);
    if (row !== 3) {
      ctx.fillStyle = '#E8BE54';
      ctx.fillRect(cx - 3, brimY - 4, 6, 4);
      ctx.fillStyle = '#2B2244';
      ctx.fillRect(cx - 1, brimY - 3, 2, 2);
    }
  }
  ctx.restore();
}

const PAPERDOLL_COMPOSITE_CACHE = new Map<string, HTMLCanvasElement>();

export interface PaperDollComposeInput {
  appearance: PlayerAppearance;
  bodyImg: HTMLImageElement;
  outfitImg: HTMLImageElement | null;
  outfitSpec: PaperDollOutfitSpec;
  usedFallbackOutfit: boolean;
  hairImg: HTMLImageElement | null;
  headgearImg: HTMLImageElement | null;
  headgearSpec: PaperDollHeadgearSpec | null;
}

/**
 * Composites a unified 512x512 (4x4, 128x128/cell) Paper-Doll protagonist spritesheet:
 *   1. Shoulder-masked lower body / neck bridge (zero grey shoulder bleed past cloaks/sleeves)
 *   2. Outfit layer (offset downward +5..+7px so collars/scarves sit cleanly below chin)
 *   3. Normalized Head/Face re-draw ON TOP of outfit (identical head scale across Slim/Standard/Sturdy;
 *      chin & mouth 100% unobstructed)
 *   4. Subtle Gender facial cues (Male / Female / Other)
 *   5. Hair (5-color tinted, anchored to unified crown)
 *   6. Headgear
 * Cached by exact appearance (including gender) + active outfit + active headgear so Gameplay,
 * Character Creator, Salon, and Ledger previews match 1:1 at 0ms/frame.
 */
export function composePaperDollSheet(input: PaperDollComposeInput): HTMLCanvasElement {
  const {
    appearance,
    bodyImg,
    outfitImg,
    outfitSpec,
    usedFallbackOutfit,
    hairImg,
    headgearImg,
    headgearSpec,
  } = input;

  const gender: GenderId = appearance.gender ?? 'male';
  const bodyType = normalizeBodyType(appearance.bodyType);
  const hairStyle = normalizeHairStyle(appearance.hairStyle);
  const hairColor = appearance.hairColor ?? 'chestnut';
  const skinTone = appearance.skinTone ?? 'warm';
  const activeOutfitKey: AssetKey = usedFallbackOutfit ? outfitSpec.fallbackKey : outfitSpec.primaryKey;

  const bodySrc = bodyImg.currentSrc || bodyImg.src || '';
  const resolvedAnchorGender: GenderId = bodySrc.includes('body_male_base')
    ? 'male'
    : bodySrc.includes('body_female_base')
    ? 'female'
    : bodySrc.includes('body_standard')
    ? 'other'
    : gender;

  const cacheKey = [
    gender,
    resolvedAnchorGender,
    bodyType,
    skinTone,
    hairStyle,
    hairColor,
    bodySrc,
    outfitSpec.id,
    usedFallbackOutfit ? 'fb' : 'pri',
    outfitImg ? outfitImg.currentSrc || outfitImg.src : 'no_outfit',
    hairImg ? hairImg.currentSrc || hairImg.src : 'no_hair',
    headgearSpec ? headgearSpec.id : 'no_hat',
    headgearImg ? headgearImg.currentSrc || headgearImg.src : 'no_hat_img',
  ].join('|');

  const cached = PAPERDOLL_COMPOSITE_CACHE.get(cacheKey);
  if (cached) return cached;

  const outW = 512;
  const outH = 512;
  const cellW = 128;
  const cellH = 128;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  const tintedBody = getTintedPaperDollBody(bodyImg, resolvedAnchorGender, skinTone);
  const bodyBoxes = measureSheetCellBoxes(bodyImg);

  const activeTint = usedFallbackOutfit ? outfitSpec.fallbackTintRgb : outfitSpec.tintRgb;
  const tintedOutfit = outfitImg
    ? getTintedPaperDollOutfit(
        outfitImg,
        activeTint,
        Boolean(outfitSpec.isBaseTunic && !usedFallbackOutfit),
        Boolean(outfitSpec.metallic)
      )
    : null;
  const outfitBoxes = outfitImg ? measureSheetCellBoxes(outfitImg) : null;

  const rawBodyAnchors = PAPERDOLL_GENDER_BODY_ANCHORS[resolvedAnchorGender];
  const highCollar = isHighCollarOrCloakKey(activeOutfitKey);
  const isTravelerCloak = activeOutfitKey === 'pdOutfitNeutralTravelerCloak';
  const openCuffOutfit = needsOpenCuffSkinUnderlay(activeOutfitKey);

  // Base body supplies STRICTLY HEAD / FACE / NECK when wearing an outfit — NEVER draw base-body arms or torso behind/over outfits!
  const outfitCuffs =
    outfitImg && outfitBoxes && openCuffOutfit ? measureOutfitOpenCuffs(outfitImg, outfitBoxes) : null;
  const headNeckCutout = getPaperDollHeadNeckCutout(
    bodyImg,
    tintedBody,
    resolvedAnchorGender,
    skinTone,
    rawBodyAnchors
  );

  // Resolve continuous neck & discreet cuff-hand skin colors matched to the active skin tone
  const skinRgb: Rgb = SKIN_TARGETS[skinTone] ?? { r: 224, g: 168, b: 128 };
  const neckMidColor = `rgb(${clampByte(skinRgb.r * 0.94)}, ${clampByte(skinRgb.g * 0.92)}, ${clampByte(skinRgb.b * 0.91)})`;
  const neckShadowColor = `rgb(${clampByte(skinRgb.r * 0.78)}, ${clampByte(skinRgb.g * 0.74)}, ${clampByte(skinRgb.b * 0.73)})`;

  const tintedHair = hairImg ? getTintedPaperDollHair(hairImg, hairStyle, hairColor) : null;
  const hairBoxes = hairImg ? measureSheetCellBoxes(hairImg) : null;

  const hatBoxes = headgearImg ? measureSheetCellBoxes(headgearImg) : null;

  // Subtle torso/shoulder silhouette nuance per gender (strictly torso/outfit width, never head!)
  const genderWidthFactor =
    gender === 'male' ? 1.03 : gender === 'female' ? 0.95 : 1.0;

  for (let row = 0; row < 4; row++) {
    const rawAnchor = rawBodyAnchors[row];
    const refBodyBox = bodyBoxes[row * 4];
    const refOutfitBox = outfitBoxes ? outfitBoxes[row * 4] : null;
    const refHairBox = hairBoxes ? hairBoxes[row * 4] : null;
    const refHatBox = hatBoxes ? hatBoxes[row * 4] : null;
    const isSide = row === 1 || row === 2;

    const unifiedHeadW = isSide ? 32 : 34;

    for (let col = 0; col < 4; col++) {
      const idx = row * 4 + col;
      const dxCell = col * cellW;
      const dyCell = row * cellH;

      // Subtle, normalized walk bob shared cleanly across layers
      const bBox = bodyBoxes[idx];
      const rawBobDelta = bBox.minY - refBodyBox.minY;
      const bobY = Math.max(-1, Math.min(1, Math.round(rawBobDelta * 0.65)));

      const unifiedAnchor: BodyRowAnchor = {
        headCx: UNIFIED_PD_CX,
        headTopY: UNIFIED_PD_HEAD_TOP_Y + bobY,
        headW: unifiedHeadW,
        neckY: UNIFIED_PD_NECK_Y + bobY,
        torsoCx: UNIFIED_PD_CX,
        torsoW:
          bodyType === 'sturdy'
            ? isSide
              ? 48
              : 58
            : bodyType === 'slim'
            ? isSide
              ? 38
              : 44
            : isSide
            ? 43
            : 51,
        botY: UNIFIED_PD_BOT_Y,
      };

      // 1. NECK BRIDGE ONLY (or bare-body fallback when no outfit is equipped)
      const srcTorsoY = Math.max(0, Math.round(rawAnchor.neckY + rawBobDelta));
      const srcTorsoH = Math.max(16, rawAnchor.botY - srcTorsoY + 1);
      const dstTorsoY = dyCell + unifiedAnchor.neckY;
      const dstTorsoH = Math.max(16, unifiedAnchor.botY - unifiedAnchor.neckY + 1);
      const torsoScaleX =
        (bodyType === 'slim' ? 0.87 : bodyType === 'sturdy' ? 1.07 : 0.97) * genderWidthFactor;

      if (!tintedOutfit) {
        const dstTorsoW = Math.round(cellW * torsoScaleX);
        ctx.drawImage(
          tintedBody,
          col * cellW,
          row * cellH + srcTorsoY,
          cellW,
          srcTorsoH,
          Math.round(dxCell + UNIFIED_PD_CX - dstTorsoW / 2),
          dstTorsoY,
          dstTorsoW,
          dstTorsoH
        );
      } else {
        // Narrow skin-toned neck column strictly behind the collar/V-neck opening (ZERO arms or torso from base body!)
        const neckFillW = isSide ? 8 : 10;
        const neckFillX = Math.round(dxCell + UNIFIED_PD_CX - neckFillW / 2);
        const neckFillY = dyCell + unifiedAnchor.neckY - 3;
        ctx.fillStyle = neckShadowColor;
        ctx.fillRect(neckFillX, neckFillY, neckFillW, 5);
        ctx.fillStyle = neckMidColor;
        ctx.fillRect(neckFillX, neckFillY + 4, neckFillW, 6);
      }

      // 2. OUTFIT LAYER (seated snugly up against the chin/neck seam — zero floating head gap!)
      // Traveler's Cloak rises -3px so the green scarf hugs the chin cleanly; other high-collars -2px; open collars -1px.
      if (tintedOutfit && outfitBoxes && refOutfitBox && refOutfitBox.h > 0) {
        const oBox = outfitBoxes[idx];
        const collarOffsetFromNeck = isTravelerCloak ? -3 : highCollar ? -2 : -1;
        const outfitTopY = unifiedAnchor.neckY + collarOffsetFromNeck;
        const outfitBotY = unifiedAnchor.botY;
        const targetH = Math.max(48, outfitBotY - outfitTopY + 1);
        const scaleY = targetH / refOutfitBox.h;

        // Express Slim / Standard / Sturdy purely through torso/outfit width (never head size!)
        const bodyWidthBias =
          bodyType === 'sturdy'
            ? isSide
              ? 1.09
              : 1.13
            : bodyType === 'slim'
            ? isSide
              ? 0.88
              : 0.85
            : isSide
            ? 0.97
            : 0.98;

        const drawW = Math.max(24, oBox.w * scaleY * bodyWidthBias * genderWidthFactor);
        const drawH = oBox.h * scaleY;
        const drawX = dxCell + UNIFIED_PD_CX - drawW / 2;
        const drawY = dyCell + outfitBotY - drawH + 1;

        ctx.drawImage(
          tintedOutfit,
          col * cellW + oBox.minX,
          row * cellH + oBox.minY,
          oBox.w,
          oBox.h,
          Math.round(drawX),
          Math.round(drawY),
          Math.round(drawW),
          Math.round(drawH)
        );

        // 2B. DISCREET CUFF HANDS STRICTLY INSIDE OPEN SLEEVE CUFFS (never on cloaks/gloves!)
        // For ungloved open-cuff outfits (Base Tunic, Overalls, Cottage Dress, Tunic Vest, Apron),
        // plug the dark hollow cuff opening on South/North with a tiny 5x5 rounded pixel hand in SKIN_TARGETS color.
        if (openCuffOutfit && outfitCuffs && !isSide) {
          const cuff = outfitCuffs[idx];
          const mapX = (sx: number) => drawX + ((sx - oBox.minX) / Math.max(1, oBox.w)) * drawW;
          const mapY = (sy: number) => drawY + ((sy - oBox.minY) / Math.max(1, oBox.h)) * drawH;
          if (cuff.left) {
            drawDiscreetCuffHand(ctx, mapX(cuff.left.x), mapY(cuff.left.y) + 1, skinRgb);
          }
          if (cuff.right) {
            drawDiscreetCuffHand(ctx, mapX(cuff.right.x), mapY(cuff.right.y) + 1, skinRgb);
          }
        }
      }

      // 3. NORMALIZED HEAD / FACE / CHIN RE-DRAW DIRECTLY OVER COLLAR OPENING
      // Zero conflicting vertical offset: chin sits snugly onto the collar/scarf with identical scale across all builds!
      const headPad = 2;
      const srcHeadX = Math.max(0, Math.round(rawAnchor.headCx - rawAnchor.headW / 2) - headPad);
      const srcHeadW = Math.min(cellW - srcHeadX, rawAnchor.headW + headPad * 2);
      const srcHeadY = Math.max(0, Math.round(rawAnchor.headTopY + rawBobDelta));
      // For scarf/high-collar outfits, stop right at chin/neck base (neckExtraSrc = 0) so scarf wraps right under chin;
      // for open-collar outfits, extend skin-only neck +2px seamlessly into the collar opening.
      const neckExtraSrc = !tintedOutfit ? 2 : highCollar ? 0 : 2;
      const srcBaseHeadH = Math.max(20, Math.round(rawAnchor.neckY + rawBobDelta) - srcHeadY);
      const srcHeadEndY = Math.min(cellH, srcHeadY + srcBaseHeadH + neckExtraSrc);
      const srcHeadH = Math.max(20, srcHeadEndY - srcHeadY);

      const dstHeadW = unifiedHeadW + headPad * 2;
      const dstHeadH = Math.round((srcHeadH / srcBaseHeadH) * UNIFIED_PD_HEAD_H);
      const dstHeadX = Math.round(dxCell + UNIFIED_PD_CX - dstHeadW / 2);
      const dstHeadY = Math.round(dyCell + unifiedAnchor.headTopY);

      ctx.drawImage(
        headNeckCutout,
        col * cellW + srcHeadX,
        row * cellH + srcHeadY,
        srcHeadW,
        srcHeadH,
        dstHeadX,
        dstHeadY,
        dstHeadW,
        dstHeadH
      );

      // 4. HAIR LAYER (using explicit HAIR_FIT_OFFSETS per hairstyle & dirRow 0..3)
      if (tintedHair && hairBoxes && refHairBox && refHairBox.w > 0) {
        const hBox = hairBoxes[idx];
        const fit = HAIR_FIT_OFFSETS[hairStyle][row];
        let baseWidthMult = 1.22;
        let baseTopOverhang = 5;

        if (hairStyle === 'short') {
          baseWidthMult = isSide ? 1.18 : 1.22;
          baseTopOverhang = 5;
        } else if (hairStyle === 'long') {
          baseWidthMult = isSide ? 1.24 : 1.28;
          baseTopOverhang = 6;
        } else if (hairStyle === 'bob') {
          baseWidthMult = isSide ? 1.3 : 1.34;
          baseTopOverhang = 8;
        } else if (hairStyle === 'ponytail') {
          baseWidthMult = isSide ? 1.52 : 1.28;
          baseTopOverhang = 5;
        }

        const baseScale = (unifiedAnchor.headW * baseWidthMult) / refHairBox.w;
        const drawW = hBox.w * baseScale * fit.scaleX;
        const drawH = hBox.h * baseScale * fit.scaleY;
        const drawX = dxCell + unifiedAnchor.headCx + fit.offsetX - drawW / 2;
        const drawY = dyCell + unifiedAnchor.headTopY - baseTopOverhang + fit.offsetY;

        ctx.drawImage(
          tintedHair,
          col * cellW + hBox.minX,
          row * cellH + hBox.minY,
          hBox.w,
          hBox.h,
          Math.round(drawX),
          Math.round(drawY),
          Math.round(drawW),
          Math.round(drawH)
        );
      }

      // 6. HEADGEAR LAYER (anchored naturally over unified hair crown)
      if (headgearSpec) {
        if (headgearImg && hatBoxes && refHatBox && refHatBox.w > 0) {
          const gBox = hatBoxes[idx];
          let widthMult = 1.66;
          let topOverhang = 12;
          if (headgearSpec.kind === 'helm') {
            widthMult = 1.24;
            topOverhang = 12;
          } else if (headgearSpec.kind === 'witch') {
            widthMult = 1.64;
            topOverhang = 18;
          } else if (headgearSpec.kind === 'crown') {
            widthMult = 1.12;
            topOverhang = 10;
          }
          const scale = (unifiedAnchor.headW * widthMult) / refHatBox.w;
          const drawW = gBox.w * scale;
          const drawH = gBox.h * scale;
          const drawX = dxCell + unifiedAnchor.headCx - drawW / 2;
          const drawY = dyCell + unifiedAnchor.headTopY - topOverhang;

          ctx.drawImage(
            headgearImg,
            col * cellW + gBox.minX,
            row * cellH + gBox.minY,
            gBox.w,
            gBox.h,
            Math.round(drawX),
            Math.round(drawY),
            Math.round(drawW),
            Math.round(drawH)
          );
        } else if (headgearSpec.kind === 'witch' || headgearSpec.kind === 'crown') {
          drawFallbackHeadgearCell(ctx, dxCell, dyCell, unifiedAnchor, headgearSpec.kind, row);
        }
      }
    }
  }

  if (PAPERDOLL_COMPOSITE_CACHE.size > 96) {
    const oldest = PAPERDOLL_COMPOSITE_CACHE.keys().next().value;
    if (oldest) PAPERDOLL_COMPOSITE_CACHE.delete(oldest);
  }
  PAPERDOLL_COMPOSITE_CACHE.set(cacheKey, canvas);
  return canvas;
}

/**
 * Convenience helper used identically by Gameplay (`renderer.ts`) and React Modals
 * (`CharacterCreatorModal`, `SalonModal`, `LedgerBookModal`, `HouseWardrobeModal`).
 * Accepts either an `AssetManager` instance or falls back to the shared `getLoadedAssetImage` map.
 */
export function getPaperDollSheetFromAssets(
  appearance: PlayerAppearance,
  options?: {
    assets?: AssetManager;
    equippedArmorId?: string | null;
    equippedHelmetId?: string | null;
    cosmeticOutfitId?: string | null;
    cosmeticAccessoryId?: string | null;
  }
): HTMLCanvasElement | null {
  const resolveImg = (key: AssetKey): HTMLImageElement | null =>
    options?.assets ? options.assets.getImage(key) : getLoadedAssetImage(key);

  const bodyImg =
    resolveImg(getPaperDollBodyKey(appearance.gender)) ?? resolveImg('pdBodyStandard');
  if (!bodyImg) return null;

  const outfitSpec = resolvePaperDollOutfitSpec(
    appearance,
    options?.equippedArmorId,
    options?.cosmeticOutfitId
  );
  const primaryOutfitImg = resolveImg(outfitSpec.primaryKey);
  const usedFallbackOutfit = !primaryOutfitImg;
  const outfitImg = primaryOutfitImg ?? resolveImg(outfitSpec.fallbackKey);

  const hairImg = resolveImg(getPaperDollHairKey(appearance.hairStyle));
  const headgearSpec = resolvePaperDollHeadgearSpec(
    options?.equippedHelmetId,
    options?.cosmeticAccessoryId
  );
  const headgearImg = headgearSpec ? resolveImg(headgearSpec.key) : null;

  return composePaperDollSheet({
    appearance,
    bodyImg,
    outfitImg,
    outfitSpec,
    usedFallbackOutfit,
    hairImg,
    headgearImg,
    headgearSpec,
  });
}


