import type { AssetKey } from './assetManager';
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
  | 'lab_stone'
  | 'tavern_wood'
  | 'greenhouse_soil'
  | 'atelier_parquet'
  | 'salon_emerald'
  | 'arcade_retro'
  | 'clinic_wood'
  | 'witch_wood'
  | 'museum_marble'
  | 'engineer_workshop'
  | 'petshop_wood'
  | 'cult_obsidian'
  | 'evangelical_wood';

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
  /** Real 16:9 pixel-art background image rendered full-screen at 640x360 with fixed camera */
  bgAssetKey: AssetKey;
  /** Legacy tile bounds retained for fallback if an asset is still loading */
  col0: number;
  row0: number;
  cols: number;
  rows: number;
  doorCol: number;
  /** Exact 640x360 screen-space spawn coordinates (just above the real exit mat, facing north) */
  spawnX: number;
  spawnY: number;
  /** Exact 640x360 screen-space invisible exit trigger zone aligned over the art's doormat */
  exitMatRect: Rect;
  /** Exact exterior return destination (directly in front of the building's door, facing south) */
  returnMap: OutdoorMapId;
  returnX: number;
  returnY: number;
  /** Cozy ambient tint overlay (kept very gentle over the real pixel-art scenes) */
  wallMain: string;
  wallTrim: string;
  ambientR: number;
  ambientG: number;
  ambientB: number;
  ambientAlpha: number;
  /** Real shop opening hours (openHour..closeHour in 24h clock). Undefined = open 24h (e.g. Farmhouse, Church, Greenhouse). */
  openingHours?: { openHour: number; closeHour: number };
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
  'interior_tavern',
  'interior_greenhouse',
  'interior_atelier',
  'interior_salon',
  'interior_arcade',
  'interior_clinic',
  'interior_witch',
  'interior_museum',
  'interior_engineer',
  'interior_petshop',
  'interior_cult_hall',
  'interior_evangelical_church',
];

export const ALL_VALID_MAP_IDS: readonly MapId[] = [
  'farm',
  'square',
  'church',
  'gym',
  'beach',
  'woods',
  'mines',
  'catacombs',
  'graveyard',
  'quarry',
  'waterfall',
  'sewers',
  'swamp',
  ...ALL_INTERIOR_MAP_IDS,
];

export function isInteriorMap(mapId: MapId): mapId is InteriorMapId {
  return (ALL_INTERIOR_MAP_IDS as readonly string[]).includes(mapId);
}

export function isValidMapId(value: unknown): value is MapId {
  return typeof value === 'string' && (ALL_VALID_MAP_IDS as readonly string[]).includes(value);
}

/**
 * Single source of truth for all 11 dedicated interiors mapped to the 8 real 16:9 pixel-art scenes
 * in public/assets/interiors/ (rendered at 640x360 with a fixed centered camera).
 */
export const INTERIOR_DEFINITIONS: Record<InteriorMapId, InteriorDefinition> = {
  house: {
    id: 'house',
    names: {
      'pt-BR': 'Casa do Protagonista',
      en: "Protagonist's Farmhouse",
    },
    floorTheme: 'house_wood',
    bgAssetKey: 'interiorCasa',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 282,
    exitMatRect: { x: 286, y: 294, w: 68, h: 36 },
    returnMap: 'farm',
    returnX: 11 * T,
    returnY: 8.3 * T,
    wallMain: '#3D2B22',
    wallTrim: '#755640',
    ambientR: 48,
    ambientG: 34,
    ambientB: 26,
    ambientAlpha: 0.04,
  },
  interior_gym: {
    id: 'interior_gym',
    names: {
      'pt-BR': 'Academia Ferro & Vigor',
      en: 'Iron & Vigor Gym',
    },
    floorTheme: 'gym_wood_tatami',
    bgAssetKey: 'interiorAcademia',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 274,
    exitMatRect: { x: 290, y: 286, w: 60, h: 38 },
    returnMap: 'gym',
    returnX: 9 * T,
    returnY: 9.8 * T,
    wallMain: '#3C3230',
    wallTrim: '#9E2A2B',
    ambientR: 46,
    ambientG: 36,
    ambientB: 30,
    ambientAlpha: 0.03,
  },
  interior_church: {
    id: 'interior_church',
    names: {
      'pt-BR': 'Igreja de Cinzaverde',
      en: 'Church of Cinzaverde',
    },
    floorTheme: 'church_stone',
    bgAssetKey: 'interiorIgreja',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 276,
    exitMatRect: { x: 292, y: 288, w: 56, h: 42 },
    returnMap: 'church',
    returnX: 14 * T,
    returnY: 8.3 * T,
    wallMain: '#2F3644',
    wallTrim: '#D9B45B',
    ambientR: 44,
    ambientG: 38,
    ambientB: 52,
    ambientAlpha: 0.04,
  },
  interior_bakery: {
    id: 'interior_bakery',
    names: {
      'pt-BR': 'Padaria da Dona Clara',
      en: "Dona Clara's Bakery",
    },
    floorTheme: 'bakery_checker',
    bgAssetKey: 'interiorPadaria',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 282,
    exitMatRect: { x: 286, y: 294, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 22 * T,
    returnY: 9.7 * T,
    wallMain: '#4A3327',
    wallTrim: '#E8A849',
    ambientR: 56,
    ambientG: 38,
    ambientB: 24,
    ambientAlpha: 0.03,
  },
  interior_townhall: {
    id: 'interior_townhall',
    names: {
      'pt-BR': 'Prefeitura de Cinzaverde',
      en: 'Cinzaverde Town Hall',
    },
    floorTheme: 'townhall_noble',
    bgAssetKey: 'interiorPrefeitura',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 282,
    exitMatRect: { x: 286, y: 294, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 6.5 * T,
    returnY: 8.9 * T,
    wallMain: '#2E2628',
    wallTrim: '#D9B45B',
    ambientR: 46,
    ambientG: 34,
    ambientB: 28,
    ambientAlpha: 0.04,
  },
  interior_general: {
    id: 'interior_general',
    names: {
      'pt-BR': 'Loja Geral do Lucas',
      en: "Lucas's General Store",
    },
    floorTheme: 'general_wood',
    bgAssetKey: 'interiorLoja',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 292,
    exitMatRect: { x: 286, y: 306, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 9.5 * T,
    returnY: 17.5 * T,
    wallMain: '#383A2F',
    wallTrim: '#4C7E56',
    ambientR: 42,
    ambientG: 38,
    ambientB: 28,
    ambientAlpha: 0.03,
  },
  interior_furniture: {
    id: 'interior_furniture',
    names: {
      'pt-BR': 'Marcenaria do Rafael',
      en: "Rafael's Carpentry & Decor",
    },
    floorTheme: 'furniture_sawdust',
    bgAssetKey: 'interiorLoja',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 292,
    exitMatRect: { x: 286, y: 306, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 22.6 * T,
    returnY: 16.9 * T,
    wallMain: '#473326',
    wallTrim: '#A67246',
    ambientR: 50,
    ambientG: 36,
    ambientB: 24,
    ambientAlpha: 0.03,
  },
  interior_tailor: {
    id: 'interior_tailor',
    names: {
      'pt-BR': 'Alfaiataria da Beatriz',
      en: "Beatriz's Tailor Shop",
    },
    floorTheme: 'tailor_plum',
    bgAssetKey: 'interiorLoja',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 292,
    exitMatRect: { x: 286, y: 306, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 4.5 * T,
    returnY: 15.9 * T,
    wallMain: '#382230',
    wallTrim: '#D9B45B',
    ambientR: 50,
    ambientG: 32,
    ambientB: 42,
    ambientAlpha: 0.03,
  },
  interior_beach: {
    id: 'interior_beach',
    names: {
      'pt-BR': 'Cabana da Praia da Sofia',
      en: "Sofia's Beach Shack",
    },
    floorTheme: 'beach_weathered',
    bgAssetKey: 'interiorLoja',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 292,
    exitMatRect: { x: 286, y: 306, w: 68, h: 36 },
    returnMap: 'beach',
    returnX: 8 * T,
    returnY: 8.1 * T,
    wallMain: '#283D4C',
    wallTrim: '#3FE0A0',
    ambientR: 34,
    ambientG: 46,
    ambientB: 54,
    ambientAlpha: 0.03,
  },
  interior_helena: {
    id: 'interior_helena',
    names: {
      'pt-BR': 'Oficina da Helena',
      en: "Helena's Forge & Workshop",
    },
    floorTheme: 'forge_stone',
    bgAssetKey: 'interiorForja',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 274,
    exitMatRect: { x: 290, y: 286, w: 60, h: 38 },
    returnMap: 'square',
    returnX: 26.8 * T,
    returnY: 6.1 * T,
    wallMain: '#2B2B33',
    wallTrim: '#B87333',
    ambientR: 54,
    ambientG: 34,
    ambientB: 24,
    ambientAlpha: 0.04,
  },
  interior_silas: {
    id: 'interior_silas',
    names: {
      'pt-BR': 'Dispensário do Dr. Silas',
      en: "Dr. Silas's Apothecary & Lab",
    },
    floorTheme: 'lab_stone',
    bgAssetKey: 'interiorAlquimia',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 282,
    exitMatRect: { x: 286, y: 294, w: 68, h: 36 },
    returnMap: 'woods',
    returnX: 22 * T,
    returnY: 7.8 * T,
    wallMain: '#243038',
    wallTrim: '#3FE0A0',
    ambientR: 26,
    ambientG: 48,
    ambientB: 44,
    ambientAlpha: 0.04,
  },
  interior_tavern: {
    id: 'interior_tavern',
    names: {
      'pt-BR': 'Taberna "O Lampião Torto"',
      en: '"The Crooked Lantern" Tavern',
    },
    floorTheme: 'tavern_wood',
    bgAssetKey: 'interiorTaberna',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 282,
    exitMatRect: { x: 286, y: 298, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 32.5 * T,
    returnY: 16.5 * T,
    wallMain: '#3D261C',
    wallTrim: '#E8A849',
    ambientR: 58,
    ambientG: 34,
    ambientB: 18,
    ambientAlpha: 0.05,
  },
  interior_greenhouse: {
    id: 'interior_greenhouse',
    names: {
      'pt-BR': 'Estufa de Vidro da Fazenda',
      en: 'Deep-Root Glass Greenhouse',
    },
    floorTheme: 'greenhouse_soil',
    bgAssetKey: 'interiorEstufa',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 294,
    exitMatRect: { x: 286, y: 310, w: 68, h: 34 },
    returnMap: 'farm',
    returnX: 25.5 * T,
    returnY: 8.8 * T,
    wallMain: '#28453A',
    wallTrim: '#3FE0A0',
    ambientR: 30,
    ambientG: 56,
    ambientB: 42,
    ambientAlpha: 0.03,
  },
  interior_atelier: {
    id: 'interior_atelier',
    names: {
      'pt-BR': 'Ateliê "Pincel & Seda"',
      en: '"Brush & Silk" Atelier',
    },
    floorTheme: 'atelier_parquet',
    bgAssetKey: 'interiorAtelie',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 284,
    exitMatRect: { x: 286, y: 298, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 36.5 * T,
    returnY: 9.8 * T,
    wallMain: '#3E2938',
    wallTrim: '#D9B45B',
    ambientR: 54,
    ambientG: 38,
    ambientB: 46,
    ambientAlpha: 0.03,
  },
  interior_salon: {
    id: 'interior_salon',
    names: {
      'pt-BR': 'Salão "Brilho da Bruma" da Samira',
      en: 'Samira\'s "Mist Glow" Beauty Salon',
    },
    floorTheme: 'salon_emerald',
    bgAssetKey: 'interiorSalao',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 284,
    exitMatRect: { x: 286, y: 298, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 31.5 * T,
    returnY: 23.6 * T,
    wallMain: '#283F3B',
    wallTrim: '#D9B45B',
    ambientR: 48,
    ambientG: 42,
    ambientB: 36,
    ambientAlpha: 0.03,
  },
  interior_arcade: {
    id: 'interior_arcade',
    names: {
      'pt-BR': 'Fliperama "Pixel & Vapor"',
      en: '"Pixel & Steam" Arcade',
    },
    floorTheme: 'arcade_retro',
    bgAssetKey: 'interiorFliperama',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 284,
    exitMatRect: { x: 286, y: 298, w: 68, h: 36 },
    returnMap: 'square',
    returnX: 18.5 * T,
    returnY: 23.6 * T,
    wallMain: '#23273D',
    wallTrim: '#E8A849',
    ambientR: 32,
    ambientG: 28,
    ambientB: 54,
    ambientAlpha: 0.04,
  },
  interior_clinic: {
    id: 'interior_clinic',
    names: {
      'pt-BR': 'Clínica Médica de Cinzaverde',
      en: 'Cinzaverde Medical Clinic',
    },
    floorTheme: 'clinic_wood',
    bgAssetKey: 'interiorClinica',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 286,
    exitMatRect: { x: 286, y: 298, w: 68, h: 40 },
    returnMap: 'square',
    returnX: 11.5 * T,
    returnY: 24.0 * T,
    wallMain: '#3A2E26',
    wallTrim: '#3FE0A0',
    ambientR: 42,
    ambientG: 48,
    ambientB: 42,
    ambientAlpha: 0.02,
  },
  interior_witch: {
    id: 'interior_witch',
    names: {
      'pt-BR': 'Cabana da Bruxa Vespera',
      en: "Witch Vespera's Hut",
    },
    floorTheme: 'witch_wood',
    bgAssetKey: 'interiorBruxa',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 288,
    exitMatRect: { x: 282, y: 312, w: 76, h: 40 },
    returnMap: 'swamp',
    returnX: 30 * T,
    returnY: 16.4 * T,
    wallMain: '#242A26',
    wallTrim: '#3FE0A0',
    ambientR: 28,
    ambientG: 48,
    ambientB: 38,
    ambientAlpha: 0.04,
  },
  interior_museum: {
    id: 'interior_museum',
    names: {
      'pt-BR': 'Museu de Cinzaverde',
      en: 'Cinzaverde Museum',
    },
    floorTheme: 'museum_marble',
    bgAssetKey: 'interiorMuseu',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 286,
    exitMatRect: { x: 282, y: 312, w: 76, h: 40 },
    returnMap: 'church',
    returnX: 26.5 * T,
    returnY: 9.8 * T,
    wallMain: '#2E2B34',
    wallTrim: '#D9B45B',
    ambientR: 38,
    ambientG: 36,
    ambientB: 48,
    ambientAlpha: 0.03,
  },
  interior_engineer: {
    id: 'interior_engineer',
    names: {
      'pt-BR': 'Oficina do Engenheiro Marcos',
      en: "Engineer Marcos's Workshop",
    },
    floorTheme: 'engineer_workshop',
    bgAssetKey: 'interiorOficinaEngenheiro',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 284,
    exitMatRect: { x: 282, y: 304, w: 76, h: 40 },
    returnMap: 'square',
    returnX: 24.5 * T,
    returnY: 23.8 * T,
    wallMain: '#3D2E24',
    wallTrim: '#D9B45B',
    ambientR: 48,
    ambientG: 38,
    ambientB: 28,
    ambientAlpha: 0.03,
  },
  interior_petshop: {
    id: 'interior_petshop',
    names: {
      'pt-BR': 'Loja de Pets de Cinzaverde',
      en: 'Cinzaverde Pet Shop',
    },
    floorTheme: 'petshop_wood',
    bgAssetKey: 'interiorLojaPets',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 284,
    exitMatRect: { x: 282, y: 304, w: 76, h: 40 },
    returnMap: 'square',
    returnX: 5.5 * T,
    returnY: 23.9 * T,
    wallMain: '#4A3628',
    wallTrim: '#3FE0A0',
    ambientR: 46,
    ambientG: 42,
    ambientB: 32,
    ambientAlpha: 0.02,
  },
  interior_cult_hall: {
    id: 'interior_cult_hall',
    names: {
      'pt-BR': 'Santuário Secreto da Seita',
      en: 'Secret Cult Sanctuary',
    },
    floorTheme: 'cult_obsidian',
    bgAssetKey: 'interiorSeitaDemonioHd',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 294,
    exitMatRect: { x: 280, y: 316, w: 80, h: 40 },
    returnMap: 'sewers',
    returnX: 21 * T,
    returnY: 7.4 * T,
    wallMain: '#1A0D12',
    wallTrim: '#C92A3E',
    ambientR: 48,
    ambientG: 8,
    ambientB: 16,
    ambientAlpha: 0.08,
  },
  interior_evangelical_church: {
    id: 'interior_evangelical_church',
    names: {
      'pt-BR': 'Igreja Evangélica de Cinzaverde',
      en: 'Cinzaverde Evangelical Church',
    },
    floorTheme: 'evangelical_wood',
    bgAssetKey: 'interiorIgrejaEvangelicaHd',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 292,
    exitMatRect: { x: 282, y: 314, w: 76, h: 40 },
    returnMap: 'gym',
    returnX: 20.5 * T,
    returnY: 9.8 * T,
    wallMain: '#4A3828',
    wallTrim: '#E8C97A',
    ambientR: 60,
    ambientG: 50,
    ambientB: 34,
    ambientAlpha: 0.02,
  },
};

export const INTERIOR_OPENING_HOURS: Partial<
  Record<InteriorMapId, { openHour: number; closeHour: number }>
> = {
  interior_general: { openHour: 8, closeHour: 19 },
  interior_helena: { openHour: 8, closeHour: 19 },
  interior_engineer: { openHour: 8, closeHour: 19 },
  interior_petshop: { openHour: 8, closeHour: 19 },
  interior_tailor: { openHour: 8, closeHour: 19 },
  interior_furniture: { openHour: 8, closeHour: 19 },
  interior_atelier: { openHour: 8, closeHour: 19 },
  interior_salon: { openHour: 8, closeHour: 19 },
  interior_bakery: { openHour: 8, closeHour: 19 },
  interior_townhall: { openHour: 8, closeHour: 19 },
  interior_museum: { openHour: 8, closeHour: 19 },
  interior_beach: { openHour: 8, closeHour: 19 },
  interior_clinic: { openHour: 8, closeHour: 20 },
  interior_arcade: { openHour: 12, closeHour: 23 },
  interior_tavern: { openHour: 12, closeHour: 23 },
};

export function isInteriorOpenAt(
  mapId: InteriorMapId,
  minutes: number,
  lang: Language = 'pt-BR'
): { open: boolean; hoursLabel: string; closedText: string } {
  const schedule = INTERIOR_OPENING_HOURS[mapId];
  if (!schedule) {
    return { open: true, hoursLabel: '', closedText: '' };
  }
  const openMin = schedule.openHour * 60;
  const closeMin = schedule.closeHour * 60;
  const open = minutes >= openMin && minutes < closeMin;
  const openStr = `${String(schedule.openHour).padStart(2, '0')}:00`;
  const closeStr = `${String(schedule.closeHour).padStart(2, '0')}:00`;
  const hoursLabel = lang === 'pt-BR' ? `${openStr} às ${closeStr}` : `${openStr}–${closeStr}`;
  const closedText =
    lang === 'pt-BR'
      ? `Fechado — Funcionamento: ${hoursLabel}`
      : `Closed — Open: ${hoursLabel}`;
  return { open, hoursLabel, closedText };
}

export function getInteriorDefinition(mapId: MapId): InteriorDefinition | null {
  if (!isInteriorMap(mapId)) return null;
  const def = INTERIOR_DEFINITIONS[mapId];
  return def ? { ...def, openingHours: INTERIOR_OPENING_HOURS[mapId] } : null;
}

export function getInteriorExitMatRect(def: InteriorDefinition): Rect {
  return { ...def.exitMatRect };
}
