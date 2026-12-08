import type { AssetKey } from './assetManager';
import type {
  BodyTypeId,
  GenderId,
  HairColorId,
  HairStyleId,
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

/**
 * Vivid multiply hex colors applied over white/silver modular hair strips
 * (hair_short.png, hair_long.png, hair_curly.png, hair_bun.png) using
 * globalCompositeOperation = 'multiply' + 'destination-in'.
 */
const HAIR_MULTIPLY_HEX: Record<HairColorId, string> = {
  ebony: '#2A2E3A',
  chestnut: '#7D4B2D',
  auburn: '#C6522C',
  golden: '#F2CA54',
  silver: '#D6E0EC',
};

interface OutfitRecolor {
  shirt: Rgb;
  pants: Rgb;
}

const STARTER_OUTFIT_RECOLORS: Record<StartingOutfitColorId, OutfitRecolor> = {
  classic: {
    shirt: { r: 78, g: 106, b: 84 }, // Cozy Cinzaverde sage-moss tunic
    pants: { r: 68, g: 56, b: 48 }, // Earthy farm trousers
  },
  forest: {
    shirt: { r: 44, g: 98, b: 68 }, // Deep forest green
    pants: { r: 58, g: 46, b: 36 }, // Bark brown
  },
  plum: {
    shirt: { r: 112, g: 52, b: 100 }, // Cozy-gothic royal plum
    pants: { r: 46, g: 38, b: 54 }, // Midnight violet
  },
  slate: {
    shirt: { r: 54, g: 84, b: 118 }, // Stormy Victorian slate blue
    pants: { r: 38, g: 48, b: 62 }, // Deep harbor slate
  },
  terracotta: {
    shirt: { r: 168, g: 76, b: 54 }, // Warm autumn terracotta
    pants: { r: 62, g: 46, b: 40 }, // Dark chestnut
  },
};

const OUTFIT_RECOLORS: Record<string, OutfitRecolor> = {
  gothic_overcoat: {
    shirt: { r: 34, g: 44, b: 58 }, // Deep charcoal-slate gothic overcoat
    pants: { r: 142, g: 40, b: 44 }, // Crimson trim/trousers
  },
  market_vest: {
    shirt: { r: 64, g: 108, b: 74 }, // Moss festival vest
    pants: { r: 116, g: 78, b: 48 }, // Warm linen-gold trousers
  },
  navigator_cloak: {
    shirt: { r: 30, g: 76, b: 108 }, // Deep naval blue sea-cloak
    pants: { r: 44, g: 122, b: 98 }, // Runic sea-emerald lining
  },
  atelier_gala: {
    shirt: { r: 236, g: 228, b: 210 }, // Ivory gala silk jacket/gown
    pants: { r: 36, g: 40, b: 54 }, // Formal obsidian-gold lower wear
  },
  atelier_velvet: {
    shirt: { r: 124, g: 34, b: 62 }, // Velvet crimson-plum atelier coat
    pants: { r: 48, g: 30, b: 42 }, // Deep velvet trousers
  },
};

const PLATE_ARMOR_RGB: Rgb = { r: 138, g: 156, b: 176 };

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function isWarmSkinPixel(r: number, g: number, b: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return r > 135 && r > g + 12 && g > b + 8 && sat < 148;
}

function isNeutralGrayClothPixel(r: number, g: number, b: number, lum: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return sat <= 28 && lum >= 0.16 && lum <= 0.9;
}

export function getPlayerBaseSheetKey(
  gender: GenderId
): Extract<AssetKey, 'playerBaseSheet' | 'playerBaseFemaleSheet' | 'playerBaseOtherSheet'> {
  if (gender === 'female') return 'playerBaseFemaleSheet';
  if (gender === 'other') return 'playerBaseOtherSheet';
  return 'playerBaseSheet';
}

export function getPlayerBaseSheetUrl(gender: GenderId): string {
  if (gender === 'female') return '/assets/sprites/player/player_base_female_sheet.png';
  if (gender === 'other') return '/assets/sprites/player/player_base_other_sheet.png';
  return '/assets/sprites/player_base_sheet.png';
}

export function getHairAssetKeyForStyle(
  style: HairStyleId
): Extract<AssetKey, 'hairShort' | 'hairLong' | 'hairCurly' | 'hairBun'> | null {
  if (style === 'bald') return null;
  if (style === 'long') return 'hairLong';
  if (style === 'curly') return 'hairCurly';
  if (style === 'bun') return 'hairBun';
  return 'hairShort';
}

/**
 * Distinct horizontal & vertical body proportion multipliers anchored at the feet.
 * Esguio = 0.86x, Padrão = 1.00x, Robusto = 1.18x.
 */
export function getBodyScaleX(bodyType: BodyTypeId): number {
  if (bodyType === 'slim') return 0.86;
  if (bodyType === 'sturdy') return 1.18;
  return 1.0;
}

export function getBodyScaleY(bodyType: BodyTypeId): number {
  if (bodyType === 'slim') return 1.02;
  if (bodyType === 'sturdy') return 0.98;
  return 1.0;
}

/**
 * Generates a crisp 512x512 HD 3-Layer Modular Paper-Doll spritesheet:
 *   Layer 1 — Base Body (`player_base_sheet.png`) + Skin Tone swap (neutral gray clothes untouched)
 *   Layer 2 — Clean Neutral-Gray Clothing recolor (Starter Color / Tailor / Ateliê / Plate Armor)
 *   Layer 3 — Tinted Modular Hair Strip (`hair_short/long/curly/bun.png`, 512x128: Down, Left, Right, Up)
 *             composited via multiply + destination-in with crisp 2px walk bob on stride frames!
 */
export function buildCustomizedPlayerSheet(
  baseSheetImg: HTMLImageElement,
  config: PlayerAppearance,
  hairStripImg: HTMLImageElement | null = null,
  equippedArmorId: string | null = null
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

  const srcUrl = baseSheetImg.currentSrc || baseSheetImg.src;
  const swapSideRows =
    srcUrl.includes('player_base_female') || srcUrl.includes('player_base_other');

  if (swapSideRows) {
    // Normalize female/other base sheets so Row 1 = Left (west) & Row 2 = Right (east)
    ctx.drawImage(baseSheetImg, 0, 0, width, frameH, 0, 0, width, frameH);
    ctx.drawImage(baseSheetImg, 0, frameH * 2, width, frameH, 0, frameH, width, frameH);
    ctx.drawImage(baseSheetImg, 0, frameH, width, frameH, 0, frameH * 2, width, frameH);
    ctx.drawImage(baseSheetImg, 0, frameH * 3, width, frameH, 0, frameH * 3, width, frameH);
  } else {
    ctx.drawImage(baseSheetImg, 0, 0, width, height);
  }

  const skinTarget = SKIN_TARGETS[config.skinTone] ?? null;
  const tailorOutfitTarget =
    config.outfitId && config.outfitId !== 'farm_default'
      ? OUTFIT_RECOLORS[config.outfitId] ?? null
      : null;
  const starterColorId = config.starterOutfitColor ?? 'classic';
  const activeOutfit = tailorOutfitTarget ?? STARTER_OUTFIT_RECOLORS[starterColorId] ?? STARTER_OUTFIT_RECOLORS.classic;
  const wearingPlateArmor = equippedArmorId === 'gear_armor_plate';

  // Detect whether baseSheetImg is any of the 3 clean paper-doll gender bases
  const isPaperDollBase =
    srcUrl.includes('player_base_') || hairStripImg !== null;

  try {
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    for (let py = 0; py < height; py++) {
      const localY = py % frameH;
      const normY = localY / frameH;

      for (let px = 0; px < width; px++) {
        const idx = (py * width + px) * 4;
        const a = data[idx + 3];
        if (a < 28) continue;

        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // LAYER 1: Skin Tone Palette Swap (face, neck, arms & legs — neutral clothes never touched)
        if (isWarmSkinPixel(r, g, b) && normY >= 0.1 && normY <= 0.88) {
          if (skinTarget) {
            const relLum = Math.max(0.45, Math.min(1.26, lum / 0.74));
            if (config.skinTone === 'deep') {
              const hlBoost = lum > 0.82 ? 1.26 : 1.0;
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

        // LAYER 2: Clean Clothes / Outfit / Plate Armor Recolor on neutral gray shirt & shorts
        if (normY >= 0.34 && normY <= 0.86) {
          const isCloth = isPaperDollBase
            ? isNeutralGrayClothPixel(r, g, b, lum)
            : lum >= 0.14 && lum <= 0.86;
          if (!isCloth) continue;

          const isUpperTorso = normY < 0.64;
          const targetRgb =
            wearingPlateArmor && isUpperTorso
              ? PLATE_ARMOR_RGB
              : isUpperTorso
              ? activeOutfit.shirt
              : activeOutfit.pants;

          const rel = Math.max(0.38, Math.min(1.36, lum / 0.62));
          if (wearingPlateArmor && isUpperTorso) {
            // Subtle specular steel sheen for Iron Plate Armor
            const shine = lum > 0.72 ? 26 : 0;
            data[idx] = clampByte(targetRgb.r * rel + shine);
            data[idx + 1] = clampByte(targetRgb.g * rel + shine);
            data[idx + 2] = clampByte(targetRgb.b * rel + shine + 4);
          } else {
            data[idx] = clampByte(targetRgb.r * rel);
            data[idx + 1] = clampByte(targetRgb.g * rel);
            data[idx + 2] = clampByte(targetRgb.b * rel);
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  } catch {
    // Keep base image cleanly if pixel read is blocked
  }

  // LAYER 3: Tinted Modular Hair Strip (512x128: Col 0=Down, Col 1=Left, Col 2=Right, Col 3=Up)
  if (
    config.hairStyle !== 'bald' &&
    hairStripImg &&
    hairStripImg.complete &&
    hairStripImg.naturalWidth >= 128 &&
    hairStripImg.naturalHeight >= 32
  ) {
    const stripW = hairStripImg.naturalWidth;
    const stripH = hairStripImg.naturalHeight;
    const hairFrameW = Math.floor(stripW / 4);

    const hairCanvas = document.createElement('canvas');
    hairCanvas.width = stripW;
    hairCanvas.height = stripH;
    const hCtx = hairCanvas.getContext('2d');
    if (hCtx) {
      hCtx.imageSmoothingEnabled = false;
      hCtx.clearRect(0, 0, stripW, stripH);
      hCtx.drawImage(hairStripImg, 0, 0, stripW, stripH);

      // Tint white/silver hair cleanly using multiply + preserve exact alpha via destination-in
      hCtx.globalCompositeOperation = 'multiply';
      hCtx.fillStyle = HAIR_MULTIPLY_HEX[config.hairColor] ?? HAIR_MULTIPLY_HEX.chestnut;
      hCtx.fillRect(0, 0, stripW, stripH);

      hCtx.globalCompositeOperation = 'destination-in';
      hCtx.drawImage(hairStripImg, 0, 0, stripW, stripH);
      hCtx.globalCompositeOperation = 'source-over';

      // Composite tinted 4-direction hair cleanly over crown & nape on every 4x4 frame
      // (Col 0 = Down, Col 1 = Left, Col 2 = Right, Col 3 = Up/Back — full coverage with zero bald nape)
      const fitMap: Record<
        Exclude<HairStyleId, 'bald'>,
        { wRatio: number; hRatio: number; topRatio: number; backExtraH: number }
      > = {
        short: { wRatio: 0.42, hRatio: 0.36, topRatio: -0.025, backExtraH: 0.03 },
        long: { wRatio: 0.44, hRatio: 0.47, topRatio: -0.02, backExtraH: 0.04 },
        curly: { wRatio: 0.44, hRatio: 0.39, topRatio: -0.028, backExtraH: 0.03 },
        bun: { wRatio: 0.41, hRatio: 0.39, topRatio: -0.055, backExtraH: 0.03 },
      };
      const fit = fitMap[config.hairStyle] ?? fitMap.short;
      const hairDrawW = Math.round(frameW * fit.wRatio);
      const offsetX = Math.round((frameW - hairDrawW) * 0.5);
      const offsetY = Math.round(frameH * fit.topRatio);

      ctx.imageSmoothingEnabled = false;
      for (let fr = 0; fr < 4; fr++) {
        const sx = fr * hairFrameW;
        const hairDrawH = Math.round(frameH * (fit.hRatio + (fr === 3 ? fit.backExtraH : 0)));
        // Subtle horizontal nudge on side profiles to align crown cleanly over forehead/nape
        const sideNudgeX = fr === 1 ? -1 : fr === 2 ? 1 : 0;
        for (let fc = 0; fc < 4; fc++) {
          const walkBobY = fc === 1 || fc === 3 ? -2 : 0;
          ctx.drawImage(
            hairCanvas,
            sx,
            0,
            hairFrameW,
            stripH,
            fc * frameW + offsetX + sideNudgeX,
            fr * frameH + offsetY + walkBobY,
            hairDrawW,
            hairDrawH
          );
        }
      }
    }
  }

  return canvas;
}

// Memoized cache: regenerates ONLY when appearance, hair strip, armor, or base sheet changes
const CUSTOM_SHEET_CACHE = new Map<string, HTMLCanvasElement>();

export function getCustomizedPlayerSheet(
  baseSheetImg: HTMLImageElement,
  config: PlayerAppearance,
  hairStripImg: HTMLImageElement | null = null,
  equippedArmorId: string | null = null
): HTMLCanvasElement {
  const key = [
    baseSheetImg.currentSrc || baseSheetImg.src,
    hairStripImg ? hairStripImg.currentSrc || hairStripImg.src : 'none',
    config.gender,
    config.skinTone,
    config.hairStyle,
    config.hairColor,
    config.starterOutfitColor || 'classic',
    config.outfitId || 'farm_default',
    equippedArmorId || 'no_armor',
  ].join('|');

  const cached = CUSTOM_SHEET_CACHE.get(key);
  if (cached) return cached;

  if (CUSTOM_SHEET_CACHE.size > 40) {
    const firstKey = CUSTOM_SHEET_CACHE.keys().next().value;
    if (firstKey) CUSTOM_SHEET_CACHE.delete(firstKey);
  }

  const built = buildCustomizedPlayerSheet(baseSheetImg, config, hairStripImg, equippedArmorId);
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
