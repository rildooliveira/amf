import type { InteriorMapId, Language, MapId, OutdoorMapId, Rect } from './game/config';
import { WORLD } from './game/config';

export type InteriorFloorTheme =
  | 'house_wood'
  | 'gym_wood_tatami'
  | 'church_stone'
  | 'bakery_checker'
  | 'townhall_noble'
  | 'general_wood'
  | 'furniture_sawdust'
  | 'tailor_plum'
  | 'beach_weathered'
  | 'forge_stone'
  | 'lab_stone';

export interface BuildingDoorZone {
  id: string;
  targetMap: InteriorMapId;
  x: number;
  y: number;
  radius: number;
  /** Localized place name shown in "[A] Entrar: <Name>" / "[E] Enter: <Name>" */
  names: Record<Language, string>;
}

export interface InteriorDefinition {
  id: InteriorMapId;
  names: Record<Language, string>;
  floorTheme: InteriorFloorTheme;
  /** Room tile bounds inside the 30x20 grid (centered cleanly on 640x360 with #1B2A38 borders) */
  col0: number;
  row0: number;
  cols: number;
  rows: number;
  /** Door threshold column (2 tiles wide: doorCol .. doorCol+1 at bottom wall) */
  doorCol: number;
  /** Where player spawns when entering this interior (just above exit mat, facing north) */
  spawnX: number;
  spawnY: number;
  /** Exact exterior return destination (directly in front of the building's door, facing south) */
  returnMap: OutdoorMapId;
  returnX: number;
  returnY: number;
  /** Cozy ambient wall tint & light mood */
  wallMain: string;
  wallTrim: string;
  ambientR: number;
  ambientG: number;
  ambientB: number;
  ambientAlpha: number;
}

const T = WORLD.TILE_SIZE;

export const ALL_INTERIOR_MAP_IDS: readonly InteriorMapId[] = [
  'house',
  'interior_gym',
  'interior_church',
  'interior_bakery',
  'interior_townhall',
  'interior_general',
  'interior_furniture',
  'interior_tailor',
  'interior_beach',
  'interior_helena',
  'interior_silas',
];

export const ALL_VALID_MAP_IDS: readonly MapId[] = [
  'farm',
  'square',
  'church',
  'gym',
  'beach',
  'woods',
  'mines',
  ...ALL_INTERIOR_MAP_IDS,
];

export function isInteriorMap(mapId: MapId): mapId is InteriorMapId {
  return (ALL_INTERIOR_MAP_IDS as readonly string[]).includes(mapId);
}

export function isValidMapId(value: unknown): value is MapId {
  return typeof value === 'string' && (ALL_VALID_MAP_IDS as readonly string[]).includes(value);
}

/**
 * Single source of truth for all 11 dedicated Stardew-style Cozy-Gothic interiors:
 * room dimensions centered on 640x360, spawn points, exit mats, and exact exterior return coordinates.
 */
export const INTERIOR_DEFINITIONS: Record<InteriorMapId, InteriorDefinition> = {
  house: {
    id: 'house',
    names: {
      'pt-BR': 'Casa do Protagonista',
      en: "Protagonist's Farmhouse",
    },
    floorTheme: 'house_wood',
    col0: 9,
    row0: 6,
    cols: 12,
    rows: 9,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'farm',
    returnX: 11 * T,
    returnY: 8.3 * T,
    wallMain: '#3D2B22',
    wallTrim: '#755640',
    ambientR: 48,
    ambientG: 34,
    ambientB: 26,
    ambientAlpha: 0.1,
  },
  interior_gym: {
    id: 'interior_gym',
    names: {
      'pt-BR': 'Academia Ferro & Vigor',
      en: 'Iron & Vigor Gym',
    },
    floorTheme: 'gym_wood_tatami',
    col0: 8,
    row0: 5,
    cols: 14,
    rows: 10,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'gym',
    returnX: 15 * T,
    returnY: 10.2 * T,
    wallMain: '#3C3230',
    wallTrim: '#9E2A2B',
    ambientR: 46,
    ambientG: 36,
    ambientB: 30,
    ambientAlpha: 0.08,
  },
  interior_church: {
    id: 'interior_church',
    names: {
      'pt-BR': 'Igreja de Cinzaverde',
      en: 'Church of Cinzaverde',
    },
    floorTheme: 'church_stone',
    col0: 8,
    row0: 5,
    cols: 14,
    rows: 10,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'church',
    returnX: 14 * T,
    returnY: 8.3 * T,
    wallMain: '#2F3644',
    wallTrim: '#D9B45B',
    ambientR: 44,
    ambientG: 38,
    ambientB: 52,
    ambientAlpha: 0.12,
  },
  interior_bakery: {
    id: 'interior_bakery',
    names: {
      'pt-BR': 'Padaria da Dona Clara',
      en: "Dona Clara's Bakery",
    },
    floorTheme: 'bakery_checker',
    col0: 9,
    row0: 6,
    cols: 12,
    rows: 9,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'square',
    returnX: 22 * T,
    returnY: 9.7 * T,
    wallMain: '#4A3327',
    wallTrim: '#E8A849',
    ambientR: 56,
    ambientG: 38,
    ambientB: 24,
    ambientAlpha: 0.08,
  },
  interior_townhall: {
    id: 'interior_townhall',
    names: {
      'pt-BR': 'Prefeitura de Cinzaverde',
      en: 'Cinzaverde Town Hall',
    },
    floorTheme: 'townhall_noble',
    col0: 8,
    row0: 5,
    cols: 14,
    rows: 10,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'square',
    returnX: 6.5 * T,
    returnY: 8.9 * T,
    wallMain: '#2E2628',
    wallTrim: '#D9B45B',
    ambientR: 46,
    ambientG: 34,
    ambientB: 28,
    ambientAlpha: 0.1,
  },
  interior_general: {
    id: 'interior_general',
    names: {
      'pt-BR': 'Loja Geral do Lucas',
      en: "Lucas's General Store",
    },
    floorTheme: 'general_wood',
    col0: 9,
    row0: 6,
    cols: 12,
    rows: 9,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'square',
    returnX: 9.5 * T,
    returnY: 17.5 * T,
    wallMain: '#383A2F',
    wallTrim: '#4C7E56',
    ambientR: 42,
    ambientG: 38,
    ambientB: 28,
    ambientAlpha: 0.08,
  },
  interior_furniture: {
    id: 'interior_furniture',
    names: {
      'pt-BR': 'Marcenaria do Rafael',
      en: "Rafael's Carpentry & Decor",
    },
    floorTheme: 'furniture_sawdust',
    col0: 9,
    row0: 6,
    cols: 12,
    rows: 9,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'square',
    returnX: 22.6 * T,
    returnY: 16.9 * T,
    wallMain: '#473326',
    wallTrim: '#A67246',
    ambientR: 50,
    ambientG: 36,
    ambientB: 24,
    ambientAlpha: 0.09,
  },
  interior_tailor: {
    id: 'interior_tailor',
    names: {
      'pt-BR': 'Alfaiataria da Beatriz',
      en: "Beatriz's Tailor Shop",
    },
    floorTheme: 'tailor_plum',
    col0: 9,
    row0: 6,
    cols: 12,
    rows: 9,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'square',
    returnX: 4.5 * T,
    returnY: 15.9 * T,
    wallMain: '#382230',
    wallTrim: '#D9B45B',
    ambientR: 50,
    ambientG: 32,
    ambientB: 42,
    ambientAlpha: 0.09,
  },
  interior_beach: {
    id: 'interior_beach',
    names: {
      'pt-BR': 'Cabana da Praia da Sofia',
      en: "Sofia's Beach Shack",
    },
    floorTheme: 'beach_weathered',
    col0: 9,
    row0: 6,
    cols: 12,
    rows: 9,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'beach',
    returnX: 8 * T,
    returnY: 8.1 * T,
    wallMain: '#283D4C',
    wallTrim: '#3FE0A0',
    ambientR: 34,
    ambientG: 46,
    ambientB: 54,
    ambientAlpha: 0.09,
  },
  interior_helena: {
    id: 'interior_helena',
    names: {
      'pt-BR': 'Oficina da Helena',
      en: "Helena's Forge & Workshop",
    },
    floorTheme: 'forge_stone',
    col0: 9,
    row0: 6,
    cols: 12,
    rows: 9,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'square',
    returnX: 26.8 * T,
    returnY: 6.1 * T,
    wallMain: '#2B2B33',
    wallTrim: '#B87333',
    ambientR: 54,
    ambientG: 34,
    ambientB: 24,
    ambientAlpha: 0.14,
  },
  interior_silas: {
    id: 'interior_silas',
    names: {
      'pt-BR': 'Dispensário do Dr. Silas',
      en: "Dr. Silas's Apothecary & Lab",
    },
    floorTheme: 'lab_stone',
    col0: 9,
    row0: 6,
    cols: 12,
    rows: 9,
    doorCol: 14,
    spawnX: 15 * T,
    spawnY: 14.1 * T,
    returnMap: 'woods',
    returnX: 22 * T,
    returnY: 7.8 * T,
    wallMain: '#243038',
    wallTrim: '#3FE0A0',
    ambientR: 26,
    ambientG: 48,
    ambientB: 44,
    ambientAlpha: 0.14,
  },
};

export function getInteriorDefinition(mapId: MapId): InteriorDefinition | null {
  if (!isInteriorMap(mapId)) return null;
  return INTERIOR_DEFINITIONS[mapId];
}

export function getInteriorExitMatRect(def: InteriorDefinition): Rect {
  const bottomRow = def.row0 + def.rows;
  return {
    x: def.doorCol * T + 4,
    y: bottomRow * T - 6,
    w: 2 * T - 8,
    h: 22,
  };
}
