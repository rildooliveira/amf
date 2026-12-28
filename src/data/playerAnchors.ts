import type { BodyTypeId } from '../characterCreator';
import type { Direction as WorldDirection, Language } from '../game/config';

/**
 * Modular attachment anchor slots inside a 128x128 player spritesheet frame.
 */
export type AnchorSlot = 'head' | 'back' | 'hand';

/**
 * Canonical 4-row spritesheet facing directions (rows 0..3: down, left, right, up).
 */
export type Direction = 'down' | 'left' | 'right' | 'up';

export interface AnchorPoint {
  x: number;
  y: number;
}

/**
 * Row index for each facing direction in the 4x4 (512x512) player spritesheet.
 */
export const PLAYER_DIRECTION_ROW: Readonly<Record<Direction, number>> = {
  down: 0,
  left: 1,
  right: 2,
  up: 3,
};

/**
 * Bilingual PT-BR / EN display names for anchor slots.
 */
export const ANCHOR_SLOT_LABELS: Readonly<Record<AnchorSlot, Record<Language, string>>> = {
  head: {
    'pt-BR': 'Cabeça',
    en: 'Head',
  },
  back: {
    'pt-BR': 'Costas',
    en: 'Back',
  },
  hand: {
    'pt-BR': 'Mão',
    en: 'Hand',
  },
};

/**
 * Default pixel offsets inside each 128x128 player frame (anchored to PLAYER_PIVOT { x: 64, y: 118 })
 * for 'slim', 'standard', and 'sturdy' body silhouettes across all 4 facing directions.
 */
export const PLAYER_ANCHORS: Record<
  BodyTypeId,
  Record<Direction, Record<AnchorSlot, AnchorPoint>>
> = {
  slim: {
    down: {
      head: { x: 64, y: 35 },
      back: { x: 64, y: 69 },
      hand: { x: 81, y: 78 },
    },
    left: {
      head: { x: 62, y: 35 },
      back: { x: 72, y: 69 },
      hand: { x: 48, y: 76 },
    },
    right: {
      head: { x: 66, y: 35 },
      back: { x: 56, y: 69 },
      hand: { x: 80, y: 76 },
    },
    up: {
      head: { x: 64, y: 35 },
      back: { x: 64, y: 67 },
      hand: { x: 47, y: 76 },
    },
  },
  standard: {
    down: {
      head: { x: 64, y: 34 },
      back: { x: 64, y: 68 },
      hand: { x: 84, y: 78 },
    },
    left: {
      head: { x: 62, y: 34 },
      back: { x: 74, y: 68 },
      hand: { x: 46, y: 76 },
    },
    right: {
      head: { x: 66, y: 34 },
      back: { x: 54, y: 68 },
      hand: { x: 82, y: 76 },
    },
    up: {
      head: { x: 64, y: 34 },
      back: { x: 64, y: 66 },
      hand: { x: 44, y: 76 },
    },
  },
  sturdy: {
    down: {
      head: { x: 64, y: 32 },
      back: { x: 64, y: 67 },
      hand: { x: 88, y: 79 },
    },
    left: {
      head: { x: 61, y: 32 },
      back: { x: 77, y: 67 },
      hand: { x: 43, y: 77 },
    },
    right: {
      head: { x: 67, y: 32 },
      back: { x: 51, y: 67 },
      hand: { x: 85, y: 77 },
    },
    up: {
      head: { x: 64, y: 32 },
      back: { x: 64, y: 65 },
      hand: { x: 40, y: 77 },
    },
  },
};

/**
 * Returns the pixel anchor inside the 128x128 player frame for a given body type,
 * facing direction, and anchor slot, safely falling back to 'standard' if needed.
 */
export function getPlayerAnchor(
  bodyType: BodyTypeId,
  direction: Direction,
  slot: AnchorSlot
): { x: number; y: number } {
  const bodyTable = PLAYER_ANCHORS[bodyType] ?? PLAYER_ANCHORS.standard;
  const dirTable = bodyTable[direction] ?? PLAYER_ANCHORS.standard[direction] ?? PLAYER_ANCHORS.standard.down;
  const point = dirTable[slot] ?? PLAYER_ANCHORS.standard.down[slot];
  return { x: point.x, y: point.y };
}

/**
 * Converts world compass directions ('north' | 'south' | 'east' | 'west')
 * to paperdoll spritesheet directions ('up' | 'down' | 'right' | 'left').
 */
export function worldDirectionToPlayerDirection(direction: WorldDirection): Direction {
  switch (direction) {
    case 'north':
      return 'up';
    case 'west':
      return 'left';
    case 'east':
      return 'right';
    case 'south':
    default:
      return 'down';
  }
}
