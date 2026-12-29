import type { AssetKey } from '../assetManager';
import type { BodyTypeId, GenderId } from '../characterCreator';
import type { Language } from '../game/config';
import type { AnchorSlot } from './playerAnchors';

/**
 * Official HD protagonist spritesheet specification (4x4 directional walk grid).
 * Preview canvases render at 128x128 (`PLAYER_FRAME_SIZE`) while Ragnarok HD sheets
 * in `public/assets/sprites/player/ragnarok_hd/` use 1024x1024 (256x256 per frame).
 */
export const PLAYER_SHEET_SIZE = 512 as const;
export const PLAYER_FRAME_SIZE = 128 as const;
export const PLAYER_HD_SHEET_SIZE = 1024 as const;
export const PLAYER_HD_FRAME_SIZE = 256 as const;
export const PLAYER_GRID_COLS = 4 as const;
export const PLAYER_GRID_ROWS = 4 as const;

/**
 * Ground-contact foot pivot inside preview (128x128) and HD (256x256) frames.
 */
export const PLAYER_PIVOT = { x: 64, y: 118 } as const;
export const PLAYER_HD_PIVOT = { x: 128, y: 244 } as const;

/**
 * Canonical back-to-front draw order for modular player paperdoll layers.
 */
export const PLAYER_LAYER_ORDER = [
  'aura_back',
  'back_accessory',
  'body',
  'outfit',
  'hair',
  'head_accessory',
  'tool_weapon',
  'aura_front',
] as const;

export type PlayerLayerId = (typeof PLAYER_LAYER_ORDER)[number];

/**
 * Source/acquisition channel for cosmetic items.
 * Paid items ('loja_especial') are unlocked via src/game/entitlements.ts independently
 * of individual match saves.
 */
export type CosmeticItemOrigin = 'padrao' | 'loja_vila' | 'conquista' | 'loja_especial';

/**
 * Describes an optional modular layer asset that can be composited onto the player paperdoll.
 */
export interface PlayerLayerAssetRef {
  id: string;
  layer: PlayerLayerId;
  assetKey: AssetKey;
  tintable: boolean;
  anchorSlot?: AnchorSlot;
  origin?: CosmeticItemOrigin;
  label?: Record<Language, string>;
}

/**
 * Bilingual PT-BR / EN display names for each modular character layer.
 */
export const PLAYER_LAYER_LABELS: Readonly<Record<PlayerLayerId, Record<Language, string>>> = {
  aura_back: {
    'pt-BR': 'Aura (Fundo)',
    en: 'Aura (Back)',
  },
  back_accessory: {
    'pt-BR': 'Acessório das Costas',
    en: 'Back Accessory',
  },
  body: {
    'pt-BR': 'Corpo Base',
    en: 'Base Body',
  },
  outfit: {
    'pt-BR': 'Traje',
    en: 'Outfit',
  },
  hair: {
    'pt-BR': 'Cabelo',
    en: 'Hair',
  },
  head_accessory: {
    'pt-BR': 'Acessório de Cabeça',
    en: 'Head Accessory',
  },
  tool_weapon: {
    'pt-BR': 'Ferramenta / Arma',
    en: 'Tool / Weapon',
  },
  aura_front: {
    'pt-BR': 'Aura (Frente)',
    en: 'Aura (Front)',
  },
};

/**
 * Returns the localized PT-BR / EN label for a modular paperdoll layer.
 */
export function getPlayerLayerLabel(layer: PlayerLayerId, language: Language): string {
  return PLAYER_LAYER_LABELS[layer][language];
}

export type ModularBodyKey = `${GenderId}_${BodyTypeId}`;

export type ModularOutfitId =
  | 'traje_classico_vale'
  | 'traje_couro_explorador'
  | 'traje_guardiao_bruma'
  | 'traje_alquimista_real';

export type ModularHairStyleId =
  | 'short'
  | 'long'
  | 'bun'
  | 'braid'
  | 'curly'
  | 'gothic_wavy'
  | 'spiky';

export type ModularAccessoryId =
  | 'chapeu_palha'
  | 'chapeu_bruxo'
  | 'coroa_solar'
  | 'amuleto_sombras'
  | 'botas_aladas'
  | 'capa_bruma';

export interface ModularLayerCatalog {
  bodies: Readonly<Record<ModularBodyKey, PlayerLayerAssetRef>>;
  outfits: Readonly<Record<ModularOutfitId, PlayerLayerAssetRef>>;
  hair: Readonly<Record<ModularHairStyleId, PlayerLayerAssetRef>>;
  accessories: Readonly<Record<ModularAccessoryId, PlayerLayerAssetRef>>;
}

/**
 * Layer metadata catalog for bilingual UI labels (Salon / Wardrobe / Shop),
 * backed by active Ragnarok HD v4 AssetKeys (3 genders, no bodyType sprite multiplication).
 */
export const MODULAR_LAYER_ASSETS: ModularLayerCatalog = {
  bodies: {
    female_slim: {
      id: 'body_female_slim',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_f',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Feminino', en: 'Female' },
    },
    female_standard: {
      id: 'body_female_standard',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_f',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Feminino', en: 'Female' },
    },
    female_sturdy: {
      id: 'body_female_sturdy',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_f',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Feminino', en: 'Female' },
    },
    male_slim: {
      id: 'body_male_slim',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_m',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Masculino', en: 'Male' },
    },
    male_standard: {
      id: 'body_male_standard',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_m',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Masculino', en: 'Male' },
    },
    male_sturdy: {
      id: 'body_male_sturdy',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_m',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Masculino', en: 'Male' },
    },
    other_slim: {
      id: 'body_other_slim',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_o',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Neutro', en: 'Neutral' },
    },
    other_standard: {
      id: 'body_other_standard',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_o',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Neutro', en: 'Neutral' },
    },
    other_sturdy: {
      id: 'body_other_sturdy',
      layer: 'body',
      assetKey: 'ragnarokHdBody_classico_vale_o',
      tintable: true,
      origin: 'padrao',
      label: { 'pt-BR': 'Neutro', en: 'Neutral' },
    },
  },
  outfits: {
    traje_classico_vale: {
      id: 'traje_classico_vale',
      layer: 'outfit',
      assetKey: 'ragnarokHdBody_classico_vale_m',
      tintable: false,
      origin: 'padrao',
      label: { 'pt-BR': 'Traje Clássico do Vale', en: 'Classic Valley Outfit' },
    },
    traje_couro_explorador: {
      id: 'traje_couro_explorador',
      layer: 'outfit',
      assetKey: 'ragnarokHdBody_couro_explorador',
      tintable: false,
      origin: 'loja_vila',
      label: { 'pt-BR': 'Traje de Couro do Explorador', en: 'Explorer Leather Outfit' },
    },
    traje_guardiao_bruma: {
      id: 'traje_guardiao_bruma',
      layer: 'outfit',
      assetKey: 'ragnarokHdBody_guardiao_bruma',
      tintable: false,
      origin: 'conquista',
      label: { 'pt-BR': 'Traje do Guardião da Bruma', en: 'Mist Guardian Outfit' },
    },
    traje_alquimista_real: {
      id: 'traje_alquimista_real',
      layer: 'outfit',
      assetKey: 'ragnarokHdBody_alquimista_real',
      tintable: false,
      origin: 'loja_especial',
      label: { 'pt-BR': 'Traje do Alquimista Real', en: 'Royal Alchemist Outfit' },
    },
  },
  hair: {
    short: {
      id: 'hair_short',
      layer: 'hair',
      assetKey: 'ragnarokHdHead_castanho_m',
      tintable: true,
      anchorSlot: 'head',
      origin: 'padrao',
      label: { 'pt-BR': 'Curto Clássico', en: 'Classic Short' },
    },
    long: {
      id: 'hair_long',
      layer: 'hair',
      assetKey: 'ragnarokHdHead_castanho_f',
      tintable: true,
      anchorSlot: 'head',
      origin: 'padrao',
      label: { 'pt-BR': 'Longo Fluido', en: 'Flowing Long' },
    },
    bun: {
      id: 'hair_bun',
      layer: 'hair',
      assetKey: 'ragnarokHdHead_coque',
      tintable: true,
      anchorSlot: 'head',
      origin: 'loja_vila',
      label: { 'pt-BR': 'Coque Elegante', en: 'Elegant Bun' },
    },
    braid: {
      id: 'hair_braid',
      layer: 'hair',
      assetKey: 'ragnarokHdHead_tranca',
      tintable: true,
      anchorSlot: 'head',
      origin: 'loja_vila',
      label: { 'pt-BR': 'Trança do Campo', en: 'Meadow Braid' },
    },
    curly: {
      id: 'hair_curly',
      layer: 'hair',
      assetKey: 'ragnarokHdHead_cacheado',
      tintable: true,
      anchorSlot: 'head',
      origin: 'loja_vila',
      label: { 'pt-BR': 'Cacheado Volumoso', en: 'Voluminous Curly' },
    },
    gothic_wavy: {
      id: 'hair_gothic_wavy',
      layer: 'hair',
      assetKey: 'ragnarokHdHead_cacheado',
      tintable: true,
      anchorSlot: 'head',
      origin: 'loja_especial',
      label: { 'pt-BR': 'Ondulado Gótico', en: 'Gothic Wavy' },
    },
    spiky: {
      id: 'hair_spiky',
      layer: 'hair',
      assetKey: 'ragnarokHdHead_espetado',
      tintable: true,
      anchorSlot: 'head',
      origin: 'loja_vila',
      label: { 'pt-BR': 'Repicado Aventureiro', en: 'Adventurer Spiky' },
    },
  },
  accessories: {
    chapeu_palha: {
      id: 'chapeu_palha',
      layer: 'head_accessory',
      assetKey: 'ragnarokHdAcc_chapeu_palha',
      tintable: false,
      anchorSlot: 'head',
      origin: 'loja_vila',
      label: { 'pt-BR': 'Chapéu de Palha', en: 'Straw Hat' },
    },
    chapeu_bruxo: {
      id: 'chapeu_bruxo',
      layer: 'head_accessory',
      assetKey: 'ragnarokHdAcc_chapeu_bruxo',
      tintable: false,
      anchorSlot: 'head',
      origin: 'loja_vila',
      label: { 'pt-BR': 'Chapéu de Bruxo', en: 'Wizard Hat' },
    },
    coroa_solar: {
      id: 'coroa_solar',
      layer: 'head_accessory',
      assetKey: 'ragnarokHdAcc_coroa_solar',
      tintable: false,
      anchorSlot: 'head',
      origin: 'loja_especial',
      label: { 'pt-BR': 'Coroa Solar', en: 'Solar Crown' },
    },
    amuleto_sombras: {
      id: 'amuleto_sombras',
      layer: 'aura_front',
      assetKey: 'accAmuletoEsmeralda',
      tintable: false,
      anchorSlot: 'hand',
      origin: 'conquista',
      label: { 'pt-BR': 'Amuleto das Sombras', en: 'Shadow Amulet' },
    },
    botas_aladas: {
      id: 'botas_aladas',
      layer: 'aura_front',
      assetKey: 'accBotasAladas',
      tintable: false,
      anchorSlot: 'back',
      origin: 'conquista',
      label: { 'pt-BR': 'Botas Aladas', en: 'Winged Boots' },
    },
    capa_bruma: {
      id: 'capa_bruma',
      layer: 'back_accessory',
      assetKey: 'ragnarokHdAcc_capa_nevoa',
      tintable: false,
      anchorSlot: 'back',
      origin: 'loja_especial',
      label: { 'pt-BR': 'Capa da Bruma', en: 'Mist Cloak' },
    },
  },
};

/**
 * Maps cosmeticsRegistry.ts / wardrobe IDs to canonical modular accessory keys.
 */
const ACCESSORY_ID_ALIASES: Readonly<Record<string, ModularAccessoryId>> = {
  chapeu_palha: 'chapeu_palha',
  acessorio_chapeu_palha: 'chapeu_palha',
  chapeu_bruxo: 'chapeu_bruxo',
  acessorio_chapeu_bruxo: 'chapeu_bruxo',
  coroa_solar: 'coroa_solar',
  acessorio_coroa_solar: 'coroa_solar',
  amuleto_sombras: 'amuleto_sombras',
  acessorio_amuleto_esmeralda_sombras: 'amuleto_sombras',
  botas_aladas: 'botas_aladas',
  acessorio_botas_aladas: 'botas_aladas',
  capa_bruma: 'capa_bruma',
  acessorio_capa_nevoa: 'capa_bruma',
  acessorio_capa_bruma: 'capa_bruma',
};

export function getModularBodyAsset(gender: GenderId, bodyType: BodyTypeId): PlayerLayerAssetRef {
  const key = `${gender}_${bodyType}` as ModularBodyKey;
  return MODULAR_LAYER_ASSETS.bodies[key] ?? MODULAR_LAYER_ASSETS.bodies.male_standard;
}

export function getModularOutfitAsset(outfitId?: string | null): PlayerLayerAssetRef | null {
  if (!outfitId) return MODULAR_LAYER_ASSETS.outfits.traje_classico_vale;
  if (outfitId === 'classic' || outfitId === 'farm_default') {
    return MODULAR_LAYER_ASSETS.outfits.traje_classico_vale;
  }
  return (MODULAR_LAYER_ASSETS.outfits as Record<string, PlayerLayerAssetRef | undefined>)[outfitId] ?? null;
}

export function getModularHairAsset(hairStyle?: string | null): PlayerLayerAssetRef {
  if (!hairStyle) return MODULAR_LAYER_ASSETS.hair.short;
  const hit = (MODULAR_LAYER_ASSETS.hair as Record<string, PlayerLayerAssetRef | undefined>)[hairStyle];
  return hit ?? MODULAR_LAYER_ASSETS.hair.short;
}

export function getModularAccessoryAsset(accessoryId?: string | null): PlayerLayerAssetRef | null {
  if (!accessoryId) return null;
  const canonical = ACCESSORY_ID_ALIASES[accessoryId];
  if (!canonical) return null;
  return MODULAR_LAYER_ASSETS.accessories[canonical];
}

