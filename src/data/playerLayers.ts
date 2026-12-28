import type { AssetKey } from '../assetManager';
import type { Language } from '../game/config';
import type { AnchorSlot } from './playerAnchors';

/**
 * Official HD paperdoll spritesheet specification (4x4 directional walk grid).
 * Mirrors the canonical 512x512 (128x128 per frame) layout used by the 30 base
 * sheets in public/assets/sprites/player/complete/.
 */
export const PLAYER_SHEET_SIZE = 512 as const;
export const PLAYER_FRAME_SIZE = 128 as const;
export const PLAYER_GRID_COLS = 4 as const;
export const PLAYER_GRID_ROWS = 4 as const;

/**
 * Ground-contact foot pivot inside each 128x128 frame (horizontal center, near bottom).
 */
export const PLAYER_PIVOT = { x: 64, y: 118 } as const;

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
