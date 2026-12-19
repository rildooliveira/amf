import type { Direction, Language } from './game/config';

export type GenderId = 'male' | 'female' | 'other';
export type BodyTypeId = 'slim' | 'standard' | 'sturdy';
export type SkinToneId = 'fair' | 'warm' | 'olive' | 'deep';
export type HairStyleId = 'short' | 'long' | 'ponytail' | 'bob';
export type HairColorId = 'ebony' | 'chestnut' | 'auburn' | 'golden' | 'silver';
export type StartingOutfitColorId = 'classic' | 'forest' | 'plum' | 'slate' | 'terracotta';

export type CreatorRowId =
  | 'name'
  | 'gender'
  | 'bodyType'
  | 'skinTone'
  | 'outfitColor'
  | 'hairStyle'
  | 'hairColor'
  | 'confirm';

export interface PlayerAppearance {
  gender: GenderId;
  bodyType: BodyTypeId;
  skinTone: SkinToneId;
  hairStyle: HairStyleId;
  hairColor: HairColorId;
  /** Starting outfit color swatch selectable in Character Creator */
  starterOutfitColor?: StartingOutfitColorId;
  /** Tailor Shop outfit slot */
  outfitId: string;
}

export interface SkinPalette {
  id: SkinToneId;
  base: string;
  shadow: string;
  highlight: string;
  labels: Record<Language, string>;
}

export interface HairColorPalette {
  id: HairColorId;
  base: string;
  dark: string;
  highlight: string;
  labels: Record<Language, string>;
}

export interface OutfitPalette {
  id: string;
  coat: string;
  coatLight: string;
  coatDark: string;
  scarf: string;
  boots: string;
  trim: string;
}

export const GENDER_OPTIONS: readonly GenderId[] = ['male', 'female', 'other'];
export const BODY_TYPE_OPTIONS: readonly BodyTypeId[] = ['slim', 'standard', 'sturdy'];
export const BODY_TYPE_LABELS: Record<BodyTypeId, Record<Language, string>> = {
  slim: { 'pt-BR': 'Esguio', en: 'Slim' },
  standard: { 'pt-BR': 'Padrão', en: 'Standard' },
  sturdy: { 'pt-BR': 'Robusto', en: 'Sturdy' },
};

export function normalizeBodyType(bodyType: unknown): BodyTypeId {
  if (bodyType === 'slim' || bodyType === 'standard' || bodyType === 'sturdy') {
    return bodyType;
  }
  if (bodyType === 'corpulento') return 'standard';
  if (bodyType === 'forte' || bodyType === 'gordo') return 'sturdy';
  return 'standard';
}
export interface StartingOutfitColorSwatch {
  id: StartingOutfitColorId;
  base: string;
  accent: string;
  labels: Record<Language, string>;
}

export const STARTING_OUTFIT_COLORS: readonly StartingOutfitColorSwatch[] = [
  {
    id: 'classic',
    base: '#6B5544',
    accent: '#C48A4E',
    labels: { 'pt-BR': 'Clássico', en: 'Classic' },
  },
  {
    id: 'forest',
    base: '#2E5D46',
    accent: '#D9B45B',
    labels: { 'pt-BR': 'Floresta', en: 'Forest' },
  },
  {
    id: 'plum',
    base: '#68355E',
    accent: '#D99B78',
    labels: { 'pt-BR': 'Ameixa', en: 'Plum' },
  },
  {
    id: 'slate',
    base: '#354E6B',
    accent: '#9CC0D9',
    labels: { 'pt-BR': 'Ardósia', en: 'Slate' },
  },
  {
    id: 'terracotta',
    base: '#9B4834',
    accent: '#E2B46E',
    labels: { 'pt-BR': 'Terracota', en: 'Terracotta' },
  },
];

export const STARTING_OUTFIT_COLOR_OPTIONS: readonly StartingOutfitColorId[] =
  STARTING_OUTFIT_COLORS.map((c) => c.id);

export const HAIR_STYLE_OPTIONS: readonly HairStyleId[] = [
  'short',
  'long',
  'ponytail',
  'bob',
];

export const HAIR_STYLE_LABELS: Record<HairStyleId, Record<Language, string>> = {
  short: { 'pt-BR': 'Curto', en: 'Short' },
  long: { 'pt-BR': 'Longo', en: 'Long' },
  ponytail: { 'pt-BR': 'Rabo de Cavalo', en: 'Ponytail' },
  bob: { 'pt-BR': 'Chanel / Bob', en: 'Bob' },
};

export function normalizeHairStyle(style: unknown): HairStyleId {
  if (style === 'long') return 'long';
  if (style === 'ponytail' || style === 'bun') return 'ponytail';
  if (style === 'bob') return 'bob';
  return 'short';
}

/** Six gender-neutral/unisex modular Paper-Doll outfits (featured for 'other' and wearable by all genders). */
export const UNISEX_OUTFIT_IDS = [
  'outfit_neutral_traveler_cloak',
  'outfit_neutral_tunic_vest',
  'outfit_neutral_scholar_coat',
  'outfit_neutral_overalls',
  'outfit_neutral_shadow_garb',
  'outfit_neutral_festival_tunic',
] as const;

export const CREATOR_STARTER_OUTFIT_OPTIONS: readonly {
  id: string;
  labels: Record<Language, string>;
  unisex?: boolean;
}[] = [
  { id: 'farm_default', labels: { 'pt-BR': 'Túnica do Vale', en: 'Valley Tunic' } },
  { id: 'outfit_neutral_tunic_vest', labels: { 'pt-BR': 'Colete Unissex', en: 'Unisex Tunic Vest' }, unisex: true },
  { id: 'outfit_neutral_overalls', labels: { 'pt-BR': 'Macacão de Oficina', en: 'Workshop Overalls' }, unisex: true },
  { id: 'outfit_neutral_traveler_cloak', labels: { 'pt-BR': 'Capa do Viajante', en: 'Traveler Cloak' }, unisex: true },
];

export const SKIN_TONE_PALETTES: readonly SkinPalette[] = [
  {
    id: 'fair',
    base: '#F2D2B6',
    shadow: '#D1A684',
    highlight: '#FCE6D2',
    labels: { 'pt-BR': 'Claro', en: 'Fair' },
  },
  {
    id: 'warm',
    base: '#E2B68E',
    shadow: '#BC8B63',
    highlight: '#F0CCA8',
    labels: { 'pt-BR': 'Dourado', en: 'Warm' },
  },
  {
    id: 'olive',
    base: '#B8835B',
    shadow: '#8F603E',
    highlight: '#CE9B72',
    labels: { 'pt-BR': 'Bronze', en: 'Tan' },
  },
  {
    id: 'deep',
    base: '#7A4E34',
    shadow: '#573421',
    highlight: '#946346',
    labels: { 'pt-BR': 'Ébano', en: 'Deep' },
  },
];

export const HAIR_COLOR_PALETTES: readonly HairColorPalette[] = [
  {
    id: 'ebony',
    base: '#23262E',
    dark: '#14161C',
    highlight: '#3E4452',
    labels: { 'pt-BR': 'Preto', en: 'Ebony' },
  },
  {
    id: 'chestnut',
    base: '#5C3826',
    dark: '#3B2216',
    highlight: '#7D4E37',
    labels: { 'pt-BR': 'Castanho', en: 'Chestnut' },
  },
  {
    id: 'auburn',
    base: '#9B422B',
    dark: '#6E2B1A',
    highlight: '#BF5D41',
    labels: { 'pt-BR': 'Ruivo', en: 'Auburn' },
  },
  {
    id: 'golden',
    base: '#D9B45B',
    dark: '#A38136',
    highlight: '#F0D58A',
    labels: { 'pt-BR': 'Loiro', en: 'Golden' },
  },
  {
    id: 'silver',
    base: '#9BA5B4',
    dark: '#646D7A',
    highlight: '#CAD2DE',
    labels: { 'pt-BR': 'Prata', en: 'Silver' },
  },
];

export const OUTFIT_PALETTES: Record<string, OutfitPalette> = {
  farm_default: {
    id: 'farm_default',
    coat: '#2D3846',
    coatLight: '#415063',
    coatDark: '#1E2732',
    scarf: '#A65238',
    boots: '#3A281E',
    trim: '#D9B45B',
  },
  gothic_overcoat: {
    id: 'gothic_overcoat',
    coat: '#1E1B24',
    coatLight: '#332E3D',
    coatDark: '#121017',
    scarf: '#9E2A2B',
    boots: '#241B1A',
    trim: '#D9B45B',
  },
  market_vest: {
    id: 'market_vest',
    coat: '#355A40',
    coatLight: '#4B7857',
    coatDark: '#233D2B',
    scarf: '#EFE4CE',
    boots: '#4A3528',
    trim: '#E8A849',
  },
  navigator_cloak: {
    id: 'navigator_cloak',
    coat: '#1D4252',
    coatLight: '#2E5D70',
    coatDark: '#122B36',
    scarf: '#3FE0A0',
    boots: '#2B211C',
    trim: '#D9B45B',
  },
  atelier_gala: {
    id: 'atelier_gala',
    coat: '#EFE7D6',
    coatLight: '#FFF8EB',
    coatDark: '#BFB39E',
    scarf: '#D9B45B',
    boots: '#241E1C',
    trim: '#D9B45B',
  },
  atelier_velvet: {
    id: 'atelier_velvet',
    coat: '#6B1F38',
    coatLight: '#8E2D4C',
    coatDark: '#471224',
    scarf: '#D9B45B',
    boots: '#241B1A',
    trim: '#EFE4CE',
  },
};

export const DEFAULT_APPEARANCE: PlayerAppearance = {
  gender: 'male',
  bodyType: 'standard',
  skinTone: 'warm',
  hairStyle: 'short',
  hairColor: 'chestnut',
  starterOutfitColor: 'classic',
  outfitId: 'farm_default',
};

export const CREATOR_ROWS_ORDER: readonly CreatorRowId[] = [
  'name',
  'gender',
  'bodyType',
  'skinTone',
  'outfitColor',
  'hairStyle',
  'hairColor',
  'confirm',
];

export function getSkinPalette(id: SkinToneId): SkinPalette {
  return SKIN_TONE_PALETTES.find((p) => p.id === id) ?? SKIN_TONE_PALETTES[1];
}

export function getHairColorPalette(id: HairColorId): HairColorPalette {
  return HAIR_COLOR_PALETTES.find((p) => p.id === id) ?? HAIR_COLOR_PALETTES[1];
}

export function getOutfitPalette(outfitId: string): OutfitPalette {
  return OUTFIT_PALETTES[outfitId] ?? OUTFIT_PALETTES.farm_default;
}

/**
 * Draws the customizable Cozy-Gothic protagonist in crisp pixel-art layers:
 * 1. Ground shadow & legs/boots (adjusted by bodyType)
 * 2. Outfit torso, sleeves & scarf (`appearance.outfitId`)
 * 3. Head, neck & facial features (`appearance.skinTone` + `appearance.gender` subtle cues)
 * 4. Styled hair layer (`appearance.hairStyle` + `appearance.hairColor`)
 *
 * Used identically in both the main 640x360 gameplay Canvas (scale=1) and
 * the Character Creator 3x live rotating preview Canvas (scale=3).
 */
export function drawLayeredPlayerSprite(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  feetY: number,
  facing: Direction,
  isMoving: boolean,
  animFrame: number,
  animTime: number,
  appearance: PlayerAppearance,
  scale = 1
): void {
  const skin = getSkinPalette(appearance.skinTone);
  const hair = getHairColorPalette(appearance.hairColor);
  const outfit = getOutfitPalette(appearance.outfitId);

  const bob = isMoving
    ? animFrame === 1 || animFrame === 3
      ? -1
      : 0
    : Math.sin(animTime * 1.6) > 0.45
    ? -1
    : 0;
  const stride = isMoving ? (animFrame === 1 ? 2 : animFrame === 3 ? -2 : 0) : 0;

  // Body-type proportions in base pixel units (32x48 sprite frame)
  const bodyNorm = normalizeBodyType(appearance.bodyType);
  const torsoHalfW = bodyNorm === 'slim' ? 6 : bodyNorm === 'standard' ? 7 : 9;
  const legOffset = bodyNorm === 'slim' ? 3 : bodyNorm === 'standard' ? 4 : 5;
  const shoulderW = torsoHalfW * 2;
  const armW = bodyNorm === 'sturdy' ? 4 : 3;

  ctx.save();
  ctx.translate(Math.round(centerX), Math.round(feetY));
  ctx.scale(scale, scale);

  const r = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // 1. Soft pixel shadow under feet
  ctx.fillStyle = 'rgba(27, 42, 56, 0.44)';
  ctx.fillRect(-torsoHalfW - 2, -4, shoulderW + 4, 5);

  // 2. Back hair layer for long styles when facing south/east/west
  if (appearance.hairStyle === 'long' && facing !== 'north') {
    const backOffsetX = facing === 'east' ? -3 : facing === 'west' ? 1 : 0;
    r(-7 + backOffsetX, -35 + bob, 14, 15, hair.dark);
    r(-6 + backOffsetX, -34 + bob, 12, 13, hair.base);
  }

  // 3. Boots & legs
  const leftLegY = -10 + (stride > 0 ? -1 : 0);
  const rightLegY = -10 + (stride < 0 ? -1 : 0);
  if (facing === 'east' || facing === 'west') {
    const dir = facing === 'east' ? 1 : -1;
    r(-3 - stride * dir, -10, 5, 9, outfit.boots);
    r(-1 + stride * dir, -10, 5, 9, '#4A3528');
  } else {
    r(-legOffset - 1, leftLegY, 4, 9, outfit.boots);
    r(legOffset - 3, rightLegY, 4, 9, outfit.boots);
    r(-legOffset - 1, leftLegY + 6, 4, 3, '#241914');
    r(legOffset - 3, rightLegY + 6, 4, 3, '#241914');
  }

  // 4. Outfit Coat / Tunic Body Layer
  const coatY = -26 + bob;
  if (facing === 'east' || facing === 'west') {
    const sideW = Math.max(10, shoulderW - 2);
    r(-sideW / 2, coatY, sideW, 17, outfit.coatDark);
    r(-sideW / 2 + 1, coatY + 1, sideW - 2, 15, outfit.coat);
    r(facing === 'east' ? -2 : 0, coatY + 2, 3, 12, outfit.coatLight);
    // Belt & civic brass buckle
    r(-sideW / 2, coatY + 11, sideW, 2, '#4A3528');
    r(facing === 'east' ? 1 : -3, coatY + 11, 2, 2, outfit.trim);
  } else {
    r(-torsoHalfW, coatY, shoulderW, 17, outfit.coatDark);
    r(-torsoHalfW + 1, coatY + 1, shoulderW - 2, 15, outfit.coat);
    r(-torsoHalfW + 2, coatY + 2, shoulderW - 4, 5, outfit.coatLight);
    // Subtle waist flare for female / tailored coat silhouette
    if (appearance.gender === 'female') {
      r(-torsoHalfW - 1, coatY + 12, shoulderW + 2, 5, outfit.coat);
      r(-torsoHalfW, coatY + 13, shoulderW, 3, outfit.coatLight);
    }
    // Coat lapels & belt
    r(-1, coatY + 4, 2, 12, outfit.coatDark);
    r(-torsoHalfW + 1, coatY + 11, shoulderW - 2, 2, '#4A3528');
    r(-1, coatY + 11, 2, 2, outfit.trim);
  }

  // 5. Sleeves & Hands
  if (facing === 'south' || facing === 'north') {
    r(-torsoHalfW - armW + 1, coatY + 2 + Math.max(0, stride), armW, 9, outfit.coat);
    r(torsoHalfW - 1, coatY + 2 + Math.max(0, -stride), armW, 9, outfit.coat);
    r(-torsoHalfW - armW + 1, coatY + 10 + Math.max(0, stride), armW, 3, skin.base);
    r(torsoHalfW - 1, coatY + 10 + Math.max(0, -stride), armW, 3, skin.base);
  } else {
    const armX = facing === 'east' ? -1 + stride : -2 - stride;
    r(armX, coatY + 3, armW, 8, outfit.coatLight);
    r(armX, coatY + 10, armW, 3, skin.base);
  }

  // 6. Cozy-Gothic Terracotta Scarf
  r(-torsoHalfW + 1, coatY - 1, shoulderW - 2, 4, outfit.scarf);
  if (facing === 'south') {
    r(1, coatY + 2, 3, 5, outfit.scarf);
  } else if (facing === 'north') {
    r(-2, coatY + 2, 4, 4, '#7C3A27');
  } else if (facing === 'east') {
    r(-4, coatY + 2, 3, 5, '#7C3A27');
  } else {
    r(1, coatY + 2, 3, 5, '#7C3A27');
  }

  // 7. Head & Skin Layer
  const headY = -39 + bob;
  r(-6, headY, 12, 13, skin.shadow);
  r(-5, headY + 1, 10, 11, skin.base);
  r(-4, headY + 2, 6, 3, skin.highlight);

  // Facial Features (depends on facing)
  if (facing === 'south') {
    // Crisp dark eyes + subtle specular glint
    r(-4, headY + 6, 2, 3, '#1B2A38');
    r(2, headY + 6, 2, 3, '#1B2A38');
    r(-4, headY + 6, 1, 1, '#EFE4CE');
    r(2, headY + 6, 1, 1, '#EFE4CE');
    // Subtle cheek blush
    if (appearance.gender === 'female' || appearance.gender === 'other') {
      r(-5, headY + 9, 2, 1, '#C97B6B');
      r(3, headY + 9, 2, 1, '#C97B6B');
    }
    // Gentle mouth
    r(-1, headY + 10, 2, 1, skin.shadow);
  } else if (facing === 'east') {
    r(2, headY + 6, 2, 3, '#1B2A38');
    r(3, headY + 6, 1, 1, '#EFE4CE');
    r(3, headY + 10, 2, 1, skin.shadow);
  } else if (facing === 'west') {
    r(-4, headY + 6, 2, 3, '#1B2A38');
    r(-4, headY + 6, 1, 1, '#EFE4CE');
    r(-5, headY + 10, 2, 1, skin.shadow);
  }

  // 8. Styled Hair Layer (5 distinct silhouettes + 5 natural/gothic colors)
  drawHairLayer(r, headY, facing, appearance.hairStyle, hair);

  ctx.restore();
}

function drawHairLayer(
  r: (x: number, y: number, w: number, h: number, color: string) => void,
  headY: number,
  facing: Direction,
  style: HairStyleId,
  hair: HairColorPalette
): void {
  // Base crown cap shared across styles
  r(-7, headY - 2, 14, 5, hair.dark);
  r(-6, headY - 2, 12, 4, hair.base);
  r(-4, headY - 1, 6, 2, hair.highlight);

  if (facing === 'north') {
    // Back of head covered cleanly
    r(-7, headY + 1, 14, 9, hair.dark);
    r(-6, headY + 1, 12, 8, hair.base);
    r(-4, headY + 2, 5, 3, hair.highlight);
  }

  switch (style) {
    case 'short': {
      if (facing === 'south') {
        r(-7, headY + 1, 2, 5, hair.dark);
        r(5, headY + 1, 2, 5, hair.dark);
        r(-5, headY + 2, 4, 2, hair.base);
        r(1, headY + 2, 4, 1, hair.base);
      } else if (facing === 'east') {
        r(-7, headY + 1, 6, 7, hair.base);
        r(-7, headY + 2, 3, 6, hair.dark);
        r(1, headY + 1, 5, 2, hair.base);
      } else if (facing === 'west') {
        r(1, headY + 1, 6, 7, hair.base);
        r(4, headY + 2, 3, 6, hair.dark);
        r(-6, headY + 1, 5, 2, hair.base);
      }
      break;
    }

    case 'long': {
      if (facing === 'north') {
        r(-7, headY + 6, 14, 12, hair.dark);
        r(-6, headY + 6, 12, 11, hair.base);
        r(-3, headY + 8, 3, 6, hair.highlight);
      } else if (facing === 'south') {
        r(-8, headY + 1, 3, 14, hair.dark);
        r(5, headY + 1, 3, 14, hair.dark);
        r(-7, headY + 2, 2, 12, hair.base);
        r(5, headY + 2, 2, 12, hair.base);
        r(-5, headY + 1, 10, 3, hair.base);
      } else if (facing === 'east') {
        r(-8, headY + 1, 7, 15, hair.dark);
        r(-7, headY + 2, 5, 13, hair.base);
        r(0, headY + 1, 6, 3, hair.base);
      } else {
        r(1, headY + 1, 7, 15, hair.dark);
        r(2, headY + 2, 5, 13, hair.base);
        r(-6, headY + 1, 6, 3, hair.base);
      }
      break;
    }

    case 'ponytail': {
      if (facing === 'north') {
        r(-4, headY + 4, 8, 12, hair.dark);
        r(-3, headY + 5, 6, 10, hair.base);
      } else if (facing === 'south') {
        r(-7, headY + 1, 2, 6, hair.dark);
        r(5, headY + 1, 2, 6, hair.dark);
        r(-5, headY + 1, 10, 3, hair.base);
        r(6, headY + 4, 3, 8, hair.base);
      } else if (facing === 'east') {
        r(-10, headY + 2, 5, 11, hair.dark);
        r(-9, headY + 3, 4, 9, hair.base);
        r(-6, headY + 1, 6, 6, hair.base);
      } else {
        r(5, headY + 2, 5, 11, hair.dark);
        r(5, headY + 3, 4, 9, hair.base);
        r(0, headY + 1, 6, 6, hair.base);
      }
      break;
    }

    case 'bob': {
      if (facing === 'north') {
        r(-7, headY + 3, 14, 9, hair.dark);
        r(-6, headY + 4, 12, 7, hair.base);
      } else if (facing === 'south') {
        r(-8, headY + 1, 3, 10, hair.dark);
        r(5, headY + 1, 3, 10, hair.dark);
        r(-7, headY + 2, 2, 8, hair.base);
        r(5, headY + 2, 2, 8, hair.base);
        r(-5, headY + 1, 10, 3, hair.base);
      } else if (facing === 'east') {
        r(-7, headY + 1, 6, 10, hair.dark);
        r(-6, headY + 2, 5, 8, hair.base);
        r(0, headY + 1, 5, 3, hair.base);
      } else {
        r(1, headY + 1, 6, 10, hair.dark);
        r(1, headY + 2, 5, 8, hair.base);
        r(-5, headY + 1, 5, 3, hair.base);
      }
      break;
    }
  }
}
