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

const SKIN_TARGETS: Record<SkinToneId, Rgb | null> = {
  fair: { r: 244, g: 212, b: 184 }, // #F4D4B8 Claro
  warm: null, // Preserve native warm skin tone on body & head art
  olive: { r: 176, g: 116, b: 74 }, // #B0744A Bronze
  deep: { r: 102, g: 60, b: 40 }, // #663C28 Ébano
};

/**
 * Rich target RGB palettes for recoloring the integrated brown hair pixels
 * on `head_short_4dir.png`, `head_long_4dir.png`, `head_curly_4dir.png`, `head_bun_4dir.png`.
 */
const HAIR_RGB_TARGETS: Record<HairColorId, Rgb> = {
  ebony: { r: 44, g: 48, b: 60 },
  chestnut: { r: 116, g: 68, b: 40 },
  auburn: { r: 168, g: 68, b: 40 },
  golden: { r: 224, g: 182, b: 86 },
  silver: { r: 182, g: 192, b: 208 },
};

interface OutfitRecolor {
  shirt: Rgb;
  pants: Rgb;
}

const STARTER_OUTFIT_RECOLORS: Record<StartingOutfitColorId, OutfitRecolor> = {
  classic: {
    shirt: { r: 108, g: 132, b: 102 }, // Cozy Cinzaverde sage-moss tunic
    pants: { r: 64, g: 56, b: 50 }, // Earthy farm trousers
  },
  forest: {
    shirt: { r: 52, g: 108, b: 76 }, // Deep forest green
    pants: { r: 58, g: 46, b: 36 }, // Bark brown
  },
  plum: {
    shirt: { r: 122, g: 58, b: 108 }, // Cozy-gothic royal plum
    pants: { r: 48, g: 40, b: 58 }, // Midnight violet
  },
  slate: {
    shirt: { r: 62, g: 94, b: 130 }, // Stormy Victorian slate blue
    pants: { r: 40, g: 50, b: 66 }, // Deep harbor slate
  },
  terracotta: {
    shirt: { r: 174, g: 82, b: 58 }, // Warm autumn terracotta
    pants: { r: 64, g: 48, b: 42 }, // Dark chestnut
  },
};

const OUTFIT_RECOLORS: Record<string, OutfitRecolor> = {
  gothic_overcoat: {
    shirt: { r: 44, g: 54, b: 70 }, // Deep charcoal-slate gothic overcoat
    pants: { r: 136, g: 42, b: 46 }, // Crimson trim/trousers
  },
  market_vest: {
    shirt: { r: 72, g: 118, b: 82 }, // Moss festival vest
    pants: { r: 112, g: 78, b: 50 }, // Warm linen-gold trousers
  },
  navigator_cloak: {
    shirt: { r: 38, g: 86, b: 118 }, // Deep naval blue sea-cloak
    pants: { r: 46, g: 120, b: 98 }, // Runic sea-emerald lining
  },
  atelier_gala: {
    shirt: { r: 236, g: 228, b: 210 }, // Ivory gala silk jacket/gown
    pants: { r: 42, g: 46, b: 62 }, // Formal obsidian-gold lower wear
  },
  atelier_velvet: {
    shirt: { r: 132, g: 38, b: 68 }, // Velvet crimson-plum atelier coat
    pants: { r: 52, g: 32, b: 46 }, // Deep velvet trousers
  },
};

const PLATE_ARMOR_RGB: Rgb = { r: 148, g: 166, b: 186 };

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function isWarmSkinPixel(r: number, g: number, b: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return r > 138 && r > g + 14 && g > b + 8 && sat < 142 && b >= 58;
}

function isHeadSkinPixel(r: number, g: number, b: number): boolean {
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  // Warm peach/tan face & neck tones on head_*_4dir.png (clearly lighter & peachier than hair)
  return lum >= 0.45 && r >= 158 && g >= 104 && b >= 66 && r > g + 10 && g >= b + 6 && sat < 126;
}

function isEyeScleraPixel(r: number, g: number, b: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return r > 205 && g > 195 && b > 185 && sat <= 32;
}

function isCreamShirtPixel(r: number, g: number, b: number, lum: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return lum >= 0.44 && lum <= 0.96 && sat <= 48 && !isWarmSkinPixel(r, g, b);
}

function isCharcoalShortsPixel(r: number, g: number, b: number, lum: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return lum >= 0.14 && lum <= 0.44 && sat <= 34;
}

function applySkinShift(r: number, g: number, b: number, skinTone: SkinToneId): Rgb {
  const target = SKIN_TARGETS[skinTone];
  if (!target) return { r, g, b };
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const relLum = Math.max(0.46, Math.min(1.24, lum / 0.72));
  if (skinTone === 'deep') {
    const hlBoost = lum > 0.8 ? 1.24 : 1.0;
    return {
      r: clampByte(target.r * relLum * hlBoost + (lum > 0.82 ? 16 : 0)),
      g: clampByte(target.g * relLum * hlBoost + (lum > 0.82 ? 10 : 0)),
      b: clampByte(target.b * relLum * hlBoost + (lum > 0.82 ? 8 : 0)),
    };
  }
  return {
    r: clampByte(target.r * relLum),
    g: clampByte(target.g * relLum),
    b: clampByte(target.b * relLum),
  };
}

/**
 * Returns the headless 4x4 body spritesheet AssetKey for any of the 4 body types.
 * Esguio & Corpulento share body_esguio_sheet.png (Corpulento widens subtly by 1.09x).
 */
export function getBodySheetKey(
  bodyType: BodyTypeId
): Extract<AssetKey, 'playerBodyEsguio' | 'playerBodyForte' | 'playerBodyGordo'> {
  const norm = normalizeBodyType(bodyType);
  if (norm === 'forte') return 'playerBodyForte';
  if (norm === 'gordo') return 'playerBodyGordo';
  return 'playerBodyEsguio';
}

export function getBodySheetUrl(bodyType: BodyTypeId): string {
  const norm = normalizeBodyType(bodyType);
  if (norm === 'forte') return '/assets/sprites/player/body_forte_sheet.png';
  if (norm === 'gordo') return '/assets/sprites/player/body_gordo_sheet.png';
  return '/assets/sprites/player/body_esguio_sheet.png';
}

/**
 * Backward-compatible alias used by older call sites — routes directly to the new headless body sheets.
 */
export function getPlayerBaseSheetKey(
  _gender: GenderId,
  bodyType: BodyTypeId = 'slim'
): Extract<AssetKey, 'playerBodyEsguio' | 'playerBodyForte' | 'playerBodyGordo'> {
  return getBodySheetKey(bodyType);
}

export function getPlayerBaseSheetUrl(_gender: GenderId, bodyType: BodyTypeId = 'slim'): string {
  return getBodySheetUrl(bodyType);
}

/**
 * Returns the 4-direction complete head strip AssetKey (512x128: Down, Left, Right, Up).
 */
export function getHeadAssetKeyForStyle(
  style: HairStyleId
): Extract<AssetKey, 'playerHeadShort' | 'playerHeadLong' | 'playerHeadCurly' | 'playerHeadBun'> {
  const norm = normalizeHairStyle(style);
  if (norm === 'long') return 'playerHeadLong';
  if (norm === 'curly') return 'playerHeadCurly';
  if (norm === 'bun') return 'playerHeadBun';
  return 'playerHeadShort';
}

export function getHeadStripUrl(style: HairStyleId): string {
  const norm = normalizeHairStyle(style);
  if (norm === 'long') return '/assets/sprites/player/head_long_4dir.png';
  if (norm === 'curly') return '/assets/sprites/player/head_curly_4dir.png';
  if (norm === 'bun') return '/assets/sprites/player/head_bun_4dir.png';
  return '/assets/sprites/player/head_short_4dir.png';
}

/** Alias retained for existing imports */
export function getHairAssetKeyForStyle(
  style: HairStyleId
): Extract<AssetKey, 'playerHeadShort' | 'playerHeadLong' | 'playerHeadCurly' | 'playerHeadBun'> {
  return getHeadAssetKeyForStyle(style);
}

/**
 * Horizontal & vertical body proportion multipliers anchored at the feet.
 * Because `body_forte_sheet.png` and `body_gordo_sheet.png` have real distinct pixel silhouettes,
 * only `corpulento` applies a subtle 1.09x width expansion over `body_esguio_sheet.png`!
 */
export function getBodyScaleX(bodyType: BodyTypeId): number {
  const norm = normalizeBodyType(bodyType);
  if (norm === 'corpulento') return 1.09;
  return 1.0;
}

export function getBodyScaleY(_bodyType: BodyTypeId): number {
  return 1.0;
}

/**
 * Recolors a 4-direction complete head strip (512x128: Col 0=Front, Col 1=Left, Col 2=Right, Col 3=Back)
 * applying smooth skin tone shifting on face/neck AND vivid hair color shifting on hair strands
 * while keeping crisp dark outlines & white eye sclera intact.
 */
function buildTintedHeadStrip(
  headStripImg: HTMLImageElement,
  skinTone: SkinToneId,
  hairColor: HairColorId
): HTMLCanvasElement {
  const w = headStripImg.naturalWidth || 512;
  const h = headStripImg.naturalHeight || 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(headStripImg, 0, 0, w, h);

  const hairTarget = HAIR_RGB_TARGETS[hairColor] ?? HAIR_RGB_TARGETS.chestnut;

  try {
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const cellW = Math.max(1, Math.floor(w / 4));

    for (let py = 0; py < h; py++) {
      const normY = py / h;
      for (let px = 0; px < w; px++) {
        const idx = (py * w + px) * 4;
        if (data[idx + 3] < 24) continue;

        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // Preserve dark pixel-art outlines, eyelashes & pupils
        if (lum < 0.13) continue;
        // Preserve crisp eye whites
        if (isEyeScleraPixel(r, g, b)) continue;

        const colIdx = Math.min(3, Math.floor(px / cellW));
        // Col 3 is back of head (nearly all hair + tiny neck edge at bottom)
        const canBeSkin = colIdx !== 3 || normY > 0.78;

        if (canBeSkin && isHeadSkinPixel(r, g, b)) {
          const shifted = applySkinShift(r, g, b, skinTone);
          data[idx] = shifted.r;
          data[idx + 1] = shifted.g;
          data[idx + 2] = shifted.b;
          continue;
        }

        // Everything else above dark outline is integrated hair strands (warm brown in base art)
        if (hairColor !== 'chestnut') {
          const relLum = Math.max(0.32, Math.min(1.52, lum / 0.34));
          const highlightLift = hairColor === 'silver' || hairColor === 'golden' ? (lum > 0.42 ? 14 : 0) : 0;
          data[idx] = clampByte(hairTarget.r * relLum + highlightLift);
          data[idx + 1] = clampByte(hairTarget.g * relLum + highlightLift);
          data[idx + 2] = clampByte(hairTarget.b * relLum + highlightLift);
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Keep original head strip cleanly if readback is unavailable
  }

  return canvas;
}

/**
 * Generates a crisp 512x512 HD (4x4 frames of 128x128) Modular Body + Full Head spritesheet:
 *   Layer 1 — Headless 4x4 Body (`body_esguio/forte/gordo_sheet.png`) scaled cleanly to fit
 *             standard 128x128 character proportions (boots grounded at y=126, neck at y=42)
 *             with skin tone shift + outfit/plate-armor cloth recolor + artifact cleanup.
 *   Layer 2 — 4-Direction Complete Head with Integrated Hair (`head_short/long/curly/bun_4dir.png`)
 *             anchored at neck bottom (`anchorY = 1.0`) directly onto the body's neck top across
 *             all 4 directions (Row 0=Down, Row 1=Left, Row 2=Right, Row 3=Up) with walk bob!
 */
export function buildCustomizedPlayerSheet(
  bodySheetImg: HTMLImageElement,
  config: PlayerAppearance,
  headStripImg: HTMLImageElement | null = null,
  equippedArmorId: string | null = null
): HTMLCanvasElement {
  const outW = 512;
  const outH = 512;
  const frameW = 128;
  const frameH = 128;

  const bodyNorm = normalizeBodyType(config.bodyType);
  const hairNorm = normalizeHairStyle(config.hairStyle);

  // Step 1: Recolor raw headless body sheet first on a temporary 512x512 canvas
  const srcW = bodySheetImg.naturalWidth || 512;
  const srcH = bodySheetImg.naturalHeight || 512;
  const srcFrameW = Math.max(1, Math.floor(srcW / 4));
  const srcFrameH = Math.max(1, Math.floor(srcH / 4));

  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = srcW;
  bodyCanvas.height = srcH;
  const bCtx = bodyCanvas.getContext('2d', { willReadFrequently: true });
  if (!bCtx) return bodyCanvas;

  bCtx.imageSmoothingEnabled = false;
  bCtx.clearRect(0, 0, srcW, srcH);
  bCtx.drawImage(bodySheetImg, 0, 0, srcW, srcH);

  const tailorOutfitTarget =
    config.outfitId && config.outfitId !== 'farm_default'
      ? OUTFIT_RECOLORS[config.outfitId] ?? null
      : null;
  const starterColorId = config.starterOutfitColor ?? 'classic';
  const activeOutfit =
    tailorOutfitTarget ?? STARTER_OUTFIT_RECOLORS[starterColorId] ?? STARTER_OUTFIT_RECOLORS.classic;
  const wearingPlateArmor = equippedArmorId === 'gear_armor_plate';

  try {
    const imgData = bCtx.getImageData(0, 0, srcW, srcH);
    const data = imgData.data;

    for (let py = 0; py < srcH; py++) {
      const localY = py % srcFrameH;
      const normY = localY / srcFrameH;

      for (let px = 0; px < srcW; px++) {
        const idx = (py * srcW + px) * 4;
        if (data[idx + 3] < 24) continue;

        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // Clean rare pure-white export artifacts inside the shorts zone
        if (normY >= 0.48 && normY <= 0.85 && r > 235 && g > 235 && b > 235) {
          data[idx] = clampByte(activeOutfit.pants.r * 0.72);
          data[idx + 1] = clampByte(activeOutfit.pants.g * 0.72);
          data[idx + 2] = clampByte(activeOutfit.pants.b * 0.72);
          continue;
        }

        // Exposed skin on neck stub, arms & legs
        if (isWarmSkinPixel(r, g, b) && normY >= 0.02 && normY <= 0.88) {
          const shifted = applySkinShift(r, g, b, config.skinTone);
          data[idx] = shifted.r;
          data[idx + 1] = shifted.g;
          data[idx + 2] = shifted.b;
          continue;
        }

        // Cream linen tunic (upper torso) -> outfit shirt or Iron Plate Armor
        if (normY >= 0.08 && normY <= 0.62 && isCreamShirtPixel(r, g, b, lum)) {
          const targetRgb = wearingPlateArmor ? PLATE_ARMOR_RGB : activeOutfit.shirt;
          const rel = Math.max(0.45, Math.min(1.26, lum / 0.76));
          if (wearingPlateArmor) {
            const shine = lum > 0.78 ? 24 : 0;
            data[idx] = clampByte(targetRgb.r * rel + shine);
            data[idx + 1] = clampByte(targetRgb.g * rel + shine);
            data[idx + 2] = clampByte(targetRgb.b * rel + shine + 4);
          } else {
            data[idx] = clampByte(targetRgb.r * rel);
            data[idx + 1] = clampByte(targetRgb.g * rel);
            data[idx + 2] = clampByte(targetRgb.b * rel);
          }
          continue;
        }

        // Charcoal shorts (lower torso) -> outfit trousers
        if (normY >= 0.48 && normY <= 0.82 && isCharcoalShortsPixel(r, g, b, lum)) {
          const rel = Math.max(0.52, Math.min(1.38, lum / 0.27));
          data[idx] = clampByte(activeOutfit.pants.r * rel);
          data[idx + 1] = clampByte(activeOutfit.pants.g * rel);
          data[idx + 2] = clampByte(activeOutfit.pants.b * rel);
        }
      }
    }

    bCtx.putImageData(imgData, 0, 0);
  } catch {
    // Keep base body cleanly if pixel read is blocked
  }

  // Step 2: Compose Headless Body + 4-Direction Complete Head cleanly into final 512x512 sheet
  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, outW, outH);

  // Subtle body sizing inside 128x128 cell so boots ground at y=126 and full head fits above neck with zero clipping
  const bodyScaleW = bodyNorm === 'corpulento' ? 0.78 : bodyNorm === 'forte' || bodyNorm === 'gordo' ? 0.74 : 0.72;
  const bodyScaleH = 0.72;
  const bodyDrawW = Math.round(frameW * bodyScaleW);
  const bodyDrawH = Math.round(frameH * bodyScaleH);
  const bodyOffsetX = Math.round((frameW - bodyDrawW) * 0.5);
  const bodyOffsetY = frameH - bodyDrawH - 2; // feet at y = 126, neck top at y ≈ 42

  const hasValidHead =
    headStripImg &&
    headStripImg.complete &&
    headStripImg.naturalWidth >= 128 &&
    headStripImg.naturalHeight >= 32;

  const tintedHead = hasValidHead
    ? buildTintedHeadStrip(headStripImg, config.skinTone, config.hairColor)
    : null;
  const headFrameW = tintedHead ? Math.floor(tintedHead.width / 4) : 128;
  const headFrameH = tintedHead ? tintedHead.height : 128;

  // Exact head size & neck anchor point (`anchorY = 1.0` sits snugly onto body neck top!)
  const headSizeMap: Record<HairStyleId, { size: number; neckAnchorY: number }> = {
    short: { size: 46, neckAnchorY: 49 },
    long: { size: 50, neckAnchorY: 53 },
    curly: { size: 48, neckAnchorY: 50 },
    bun: { size: 48, neckAnchorY: 49 },
  };
  const headFit = headSizeMap[hairNorm] ?? headSizeMap.short;
  const headSize = bodyNorm === 'gordo' ? headFit.size + 2 : headFit.size;
  const headOffsetX = Math.round((frameW - headSize) * 0.5);
  const headAnchorBottomY = headFit.neckAnchorY + (bodyNorm === 'forte' ? 1 : 0);

  for (let row = 0; row < 4; row++) {
    // Subtle directional neck-center nudge on left/right side profiles
    const sideHeadNudgeX =
      row === 1 ? (bodyNorm === 'gordo' ? -2 : -1) : row === 2 ? (bodyNorm === 'gordo' ? 2 : 1) : 0;

    for (let col = 0; col < 4; col++) {
      const cellX = col * frameW;
      const cellY = row * frameH;

      // Draw headless body cell grounded at bottom
      ctx.drawImage(
        bodyCanvas,
        col * srcFrameW,
        row * srcFrameH,
        srcFrameW,
        srcFrameH,
        cellX + bodyOffsetX,
        cellY + bodyOffsetY,
        bodyDrawW,
        bodyDrawH
      );

      // Anchor complete 4-direction head (`anchorY = 1.0`) directly onto body neck top with stride bob
      if (tintedHead) {
        const walkBobY = col === 1 || col === 3 ? -2 : 0;
        const headTopY = Math.max(0, headAnchorBottomY - headSize + walkBobY);
        ctx.drawImage(
          tintedHead,
          row * headFrameW, // Col 0=Down, Col 1=Left, Col 2=Right, Col 3=Up
          0,
          headFrameW,
          headFrameH,
          cellX + headOffsetX + sideHeadNudgeX,
          cellY + headTopY,
          headSize,
          headSize
        );
      }
    }
  }

  return canvas;
}

// Memoized cache: regenerates ONLY when body, head, skin, hair, outfit, or armor changes
const CUSTOM_SHEET_CACHE = new Map<string, HTMLCanvasElement>();

export function getCustomizedPlayerSheet(
  bodySheetImg: HTMLImageElement,
  config: PlayerAppearance,
  headStripImg: HTMLImageElement | null = null,
  equippedArmorId: string | null = null
): HTMLCanvasElement {
  const key = [
    bodySheetImg.currentSrc || bodySheetImg.src,
    headStripImg ? headStripImg.currentSrc || headStripImg.src : 'none',
    normalizeBodyType(config.bodyType),
    config.gender,
    config.skinTone,
    normalizeHairStyle(config.hairStyle),
    config.hairColor,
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

  const built = buildCustomizedPlayerSheet(bodySheetImg, config, headStripImg, equippedArmorId);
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
