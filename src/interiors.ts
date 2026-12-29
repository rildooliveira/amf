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
  | 'evangelical_wood'
  | 'barn_rustic';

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
  'interior_barn',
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
  'interior_casa_alencar',
  'interior_casa_nogueira',
  'interior_casa_vasconcelos',
  'interior_casa_ferraz',
  'interior_casa_moreira',
  'interior_casa_fernandes',
];

export type FamilyInteriorMapId =
  | 'interior_casa_alencar'
  | 'interior_casa_nogueira'
  | 'interior_casa_vasconcelos'
  | 'interior_casa_ferraz'
  | 'interior_casa_moreira'
  | 'interior_casa_fernandes';

export const FAMILY_INTERIOR_IDS: readonly FamilyInteriorMapId[] = [
  'interior_casa_alencar',
  'interior_casa_nogueira',
  'interior_casa_vasconcelos',
  'interior_casa_ferraz',
  'interior_casa_moreira',
  'interior_casa_fernandes',
];

export function isFamilyInterior(mapId: MapId): mapId is FamilyInteriorMapId {
  return (FAMILY_INTERIOR_IDS as readonly string[]).includes(mapId);
}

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
    returnY: 18.25 * T,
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
    returnY: 16.4 * T,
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
    returnY: 6.85 * T,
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
  interior_barn: {
    id: 'interior_barn',
    names: {
      'pt-BR': 'Celeiro Antigo de Alistair',
      en: "Alistair's Ancient Barn",
    },
    floorTheme: 'barn_rustic',
    bgAssetKey: 'interiorBarnNv2',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 320,
    spawnY: 292,
    exitMatRect: { x: 280, y: 310, w: 80, h: 48 },
    returnMap: 'farm',
    returnX: 4.5 * T,
    returnY: 7.45 * T,
    wallMain: '#38271E',
    wallTrim: '#3FE0A0',
    ambientR: 26,
    ambientG: 48,
    ambientB: 38,
    ambientAlpha: 0.06,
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
  interior_casa_alencar: {
    id: 'interior_casa_alencar',
    names: {
      'pt-BR': 'Casa da Família Alencar',
      en: 'Alencar Family Home',
    },
    floorTheme: 'house_wood',
    bgAssetKey: 'interiorCasaFamilia',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 383,
    spawnY: 284,
    exitMatRect: { x: 356, y: 298, w: 54, h: 42 },
    returnMap: 'church',
    returnX: 7 * T,
    returnY: 23.1 * T,
    wallMain: '#3D2B22',
    wallTrim: '#D9B45B',
    ambientR: 54,
    ambientG: 38,
    ambientB: 26,
    ambientAlpha: 0.03,
  },
  interior_casa_nogueira: {
    id: 'interior_casa_nogueira',
    names: {
      'pt-BR': 'Casa da Família Nogueira',
      en: 'Nogueira Family Home',
    },
    floorTheme: 'house_wood',
    bgAssetKey: 'interiorCasaFamilia',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 383,
    spawnY: 284,
    exitMatRect: { x: 356, y: 298, w: 54, h: 42 },
    returnMap: 'gym',
    returnX: 20.5 * T,
    returnY: 16.5 * T,
    wallMain: '#3D2B22',
    wallTrim: '#E8C97A',
    ambientR: 56,
    ambientG: 42,
    ambientB: 28,
    ambientAlpha: 0.03,
  },
  interior_casa_vasconcelos: {
    id: 'interior_casa_vasconcelos',
    names: {
      'pt-BR': 'Casa da Família Vasconcelos',
      en: 'Vasconcelos Family Home',
    },
    floorTheme: 'house_wood',
    bgAssetKey: 'interiorCasaFamilia',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 383,
    spawnY: 284,
    exitMatRect: { x: 356, y: 298, w: 54, h: 42 },
    returnMap: 'square',
    returnX: 22.5 * T,
    returnY: 30.1 * T,
    wallMain: '#322634',
    wallTrim: '#C9B070',
    ambientR: 46,
    ambientG: 34,
    ambientB: 48,
    ambientAlpha: 0.04,
  },
  interior_casa_ferraz: {
    id: 'interior_casa_ferraz',
    names: {
      'pt-BR': 'Casa da Família Ferraz',
      en: 'Ferraz Family Home',
    },
    floorTheme: 'house_wood',
    bgAssetKey: 'interiorCasaFamilia',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 383,
    spawnY: 284,
    exitMatRect: { x: 356, y: 298, w: 54, h: 42 },
    returnMap: 'church',
    returnX: 41.7 * T,
    returnY: 9.6 * T,
    wallMain: '#3E2F26',
    wallTrim: '#A67246',
    ambientR: 52,
    ambientG: 38,
    ambientB: 26,
    ambientAlpha: 0.03,
  },
  interior_casa_moreira: {
    id: 'interior_casa_moreira',
    names: {
      'pt-BR': 'Casa da Família Moreira',
      en: 'Moreira Family Home',
    },
    floorTheme: 'house_wood',
    bgAssetKey: 'interiorCasaFamilia',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 383,
    spawnY: 284,
    exitMatRect: { x: 356, y: 298, w: 54, h: 42 },
    returnMap: 'beach',
    returnX: 23.5 * T,
    returnY: 9.8 * T,
    wallMain: '#283D4C',
    wallTrim: '#3FE0A0',
    ambientR: 38,
    ambientG: 48,
    ambientB: 54,
    ambientAlpha: 0.03,
  },
  interior_casa_fernandes: {
    id: 'interior_casa_fernandes',
    names: {
      'pt-BR': 'Casa da Família Fernandes',
      en: 'Fernandes Family Home',
    },
    floorTheme: 'house_wood',
    bgAssetKey: 'interiorCasaFamilia',
    col0: 2,
    row0: 3,
    cols: 16,
    rows: 7,
    doorCol: 9,
    spawnX: 383,
    spawnY: 284,
    exitMatRect: { x: 356, y: 298, w: 54, h: 42 },
    returnMap: 'square',
    returnX: 9.5 * T,
    returnY: 30.1 * T,
    wallMain: '#3D2B22',
    wallTrim: '#3FE0A0',
    ambientR: 52,
    ambientG: 42,
    ambientB: 30,
    ambientAlpha: 0.03,
  },
};

export interface TimeWindowMinutes {
  openMin: number;
  closeMin: number;
}

export interface InteriorScheduleDef {
  /** Legacy hour summary retained for backwards compatibility */
  openHour: number;
  closeHour: number;
  /** Per-weekday opening windows (0=Mon/Seg .. 6=Sun/Dom); null = closed that weekday */
  windowsByDay: Record<number, TimeWindowMinutes | null>;
  /** When true, closes during storms (e.g., Cabana da Praia) */
  closedInStorm?: boolean;
  /** Localized official schedule signage shown on locked doors & tooltips */
  scheduleLabel: Record<Language, string>;
}

const ALL_DAYS_WINDOW = (openMin: number, closeMin: number): Record<number, TimeWindowMinutes> => ({
  0: { openMin, closeMin },
  1: { openMin, closeMin },
  2: { openMin, closeMin },
  3: { openMin, closeMin },
  4: { openMin, closeMin },
  5: { openMin, closeMin },
  6: { openMin, closeMin },
});

const DAYS_WINDOW = (
  openDays: readonly number[],
  openMin: number,
  closeMin: number
): Record<number, TimeWindowMinutes | null> => {
  const rec: Record<number, TimeWindowMinutes | null> = {};
  for (let d = 0; d < 7; d++) {
    rec[d] = openDays.includes(d) ? { openMin, closeMin } : null;
  }
  return rec;
};

/**
 * Official Table of Operating Days & Hours for all establishments in Cinzaverde.
 * weekdayIndex: 0=Mon(Seg), 1=Tue(Ter), 2=Wed(Qua), 3=Thu(Qui), 4=Fri(Sex), 5=Sat(Sáb), 6=Sun(Dom).
 */
export const INTERIOR_OPENING_HOURS: Partial<Record<InteriorMapId, InteriorScheduleDef>> = {
  // Padaria da Dona Clara: Ter–Dom, 06:00–18:00 (Fecha Seg)
  interior_bakery: {
    openHour: 6,
    closeHour: 18,
    windowsByDay: DAYS_WINDOW([1, 2, 3, 4, 5, 6], 6 * 60, 18 * 60),
    scheduleLabel: {
      'pt-BR': 'Ter–Dom, 06:00–18:00 (Fecha Seg)',
      en: 'Tue–Sun, 06:00–18:00 (Closed Mon)',
    },
  },
  // Loja Geral Vento-Sul: Seg–Sáb, 08:00–19:00 (Fecha Dom)
  interior_general: {
    openHour: 8,
    closeHour: 19,
    windowsByDay: DAYS_WINDOW([0, 1, 2, 3, 4, 5], 8 * 60, 19 * 60),
    scheduleLabel: {
      'pt-BR': 'Seg–Sáb, 08:00–19:00 (Fecha Dom)',
      en: 'Mon–Sat, 08:00–19:00 (Closed Sun)',
    },
  },
  // Forja & Armaria Ferro-Frio: Seg–Sex 08:00–17:00 | Sáb 08:00–13:00 (Fecha Dom)
  interior_helena: {
    openHour: 8,
    closeHour: 17,
    windowsByDay: {
      0: { openMin: 8 * 60, closeMin: 17 * 60 },
      1: { openMin: 8 * 60, closeMin: 17 * 60 },
      2: { openMin: 8 * 60, closeMin: 17 * 60 },
      3: { openMin: 8 * 60, closeMin: 17 * 60 },
      4: { openMin: 8 * 60, closeMin: 17 * 60 },
      5: { openMin: 8 * 60, closeMin: 13 * 60 },
      6: null,
    },
    scheduleLabel: {
      'pt-BR': 'Seg–Sex 08:00–17:00 | Sáb 08:00–13:00 (Fecha Dom)',
      en: 'Mon–Fri 08:00–17:00 | Sat 08:00–13:00 (Closed Sun)',
    },
  },
  // Marcenaria Lenha-Forte: Ter–Sáb, 09:00–18:00 (Fecha Dom/Seg)
  interior_furniture: {
    openHour: 9,
    closeHour: 18,
    windowsByDay: DAYS_WINDOW([1, 2, 3, 4, 5], 9 * 60, 18 * 60),
    scheduleLabel: {
      'pt-BR': 'Ter–Sáb, 09:00–18:00 (Fecha Dom/Seg)',
      en: 'Tue–Sat, 09:00–18:00 (Closed Sun/Mon)',
    },
  },
  // Alfaiataria Agulha-Dourada: Ter–Sáb, 09:00–18:00 (Fecha Dom/Seg)
  interior_tailor: {
    openHour: 9,
    closeHour: 18,
    windowsByDay: DAYS_WINDOW([1, 2, 3, 4, 5], 9 * 60, 18 * 60),
    scheduleLabel: {
      'pt-BR': 'Ter–Sáb, 09:00–18:00 (Fecha Dom/Seg)',
      en: 'Tue–Sat, 09:00–18:00 (Closed Sun/Mon)',
    },
  },
  // Ateliê Pincel & Seda: Qua–Dom, 10:00–19:00 (Fecha Seg/Ter)
  interior_atelier: {
    openHour: 10,
    closeHour: 19,
    windowsByDay: DAYS_WINDOW([2, 3, 4, 5, 6], 10 * 60, 19 * 60),
    scheduleLabel: {
      'pt-BR': 'Qua–Dom, 10:00–19:00 (Fecha Seg/Ter)',
      en: 'Wed–Sun, 10:00–19:00 (Closed Mon/Tue)',
    },
  },
  // Salão Brilho da Bruma: Ter–Sáb, 10:00–20:00 (Fecha Dom/Seg)
  interior_salon: {
    openHour: 10,
    closeHour: 20,
    windowsByDay: DAYS_WINDOW([1, 2, 3, 4, 5], 10 * 60, 20 * 60),
    scheduleLabel: {
      'pt-BR': 'Ter–Sáb, 10:00–20:00 (Fecha Dom/Seg)',
      en: 'Tue–Sat, 10:00–20:00 (Closed Sun/Mon)',
    },
  },
  // Taberna de Cinzaverde: Todos os dias, 12:00–23:30
  interior_tavern: {
    openHour: 12,
    closeHour: 23.5,
    windowsByDay: ALL_DAYS_WINDOW(12 * 60, 23 * 60 + 30),
    scheduleLabel: {
      'pt-BR': 'Todos os dias, 12:00–23:30',
      en: 'Daily, 12:00–23:30',
    },
  },
  // Fliperama Pixel & Vapor: Todos os dias, 11:00–22:00
  interior_arcade: {
    openHour: 11,
    closeHour: 22,
    windowsByDay: ALL_DAYS_WINDOW(11 * 60, 22 * 60),
    scheduleLabel: {
      'pt-BR': 'Todos os dias, 11:00–22:00',
      en: 'Daily, 11:00–22:00',
    },
  },
  // Academia Ferro & Vigor: Seg–Sáb, 06:30–20:00 (Fecha Dom)
  interior_gym: {
    openHour: 6.5,
    closeHour: 20,
    windowsByDay: DAYS_WINDOW([0, 1, 2, 3, 4, 5], 6 * 60 + 30, 20 * 60),
    scheduleLabel: {
      'pt-BR': 'Seg–Sáb, 06:30–20:00 (Fecha Dom)',
      en: 'Mon–Sat, 06:30–20:00 (Closed Sun)',
    },
  },
  // Clínica Médica: Seg–Sáb 08:00–18:00 | Dom 08:00–12:00
  interior_clinic: {
    openHour: 8,
    closeHour: 18,
    windowsByDay: {
      0: { openMin: 8 * 60, closeMin: 18 * 60 },
      1: { openMin: 8 * 60, closeMin: 18 * 60 },
      2: { openMin: 8 * 60, closeMin: 18 * 60 },
      3: { openMin: 8 * 60, closeMin: 18 * 60 },
      4: { openMin: 8 * 60, closeMin: 18 * 60 },
      5: { openMin: 8 * 60, closeMin: 18 * 60 },
      6: { openMin: 8 * 60, closeMin: 12 * 60 },
    },
    scheduleLabel: {
      'pt-BR': 'Seg–Sáb 08:00–18:00 | Dom 08:00–12:00',
      en: 'Mon–Sat 08:00–18:00 | Sun 08:00–12:00',
    },
  },
  // Prefeitura: Seg–Sex, 08:00–17:00 (Fecha Sáb/Dom)
  interior_townhall: {
    openHour: 8,
    closeHour: 17,
    windowsByDay: DAYS_WINDOW([0, 1, 2, 3, 4], 8 * 60, 17 * 60),
    scheduleLabel: {
      'pt-BR': 'Seg–Sex, 08:00–17:00 (Fecha Sáb/Dom)',
      en: 'Mon–Fri, 08:00–17:00 (Closed Sat/Sun)',
    },
  },
  // Oficina do Engenheiro Marcos: Seg–Sáb, 08:00–17:30 (Fecha Dom)
  interior_engineer: {
    openHour: 8,
    closeHour: 17.5,
    windowsByDay: DAYS_WINDOW([0, 1, 2, 3, 4, 5], 8 * 60, 17 * 60 + 30),
    scheduleLabel: {
      'pt-BR': 'Seg–Sáb, 08:00–17:30 (Fecha Dom)',
      en: 'Mon–Sat, 08:00–17:30 (Closed Sun)',
    },
  },
  // Museu de Cinzaverde: Ter–Dom, 09:00–17:00 (Fecha Seg)
  interior_museum: {
    openHour: 9,
    closeHour: 17,
    windowsByDay: DAYS_WINDOW([1, 2, 3, 4, 5, 6], 9 * 60, 17 * 60),
    scheduleLabel: {
      'pt-BR': 'Ter–Dom, 09:00–17:00 (Fecha Seg)',
      en: 'Tue–Sun, 09:00–17:00 (Closed Mon)',
    },
  },
  // Loja de Pets: Ter–Sáb, 09:00–18:00 (Fecha Dom/Seg)
  interior_petshop: {
    openHour: 9,
    closeHour: 18,
    windowsByDay: DAYS_WINDOW([1, 2, 3, 4, 5], 9 * 60, 18 * 60),
    scheduleLabel: {
      'pt-BR': 'Ter–Sáb, 09:00–18:00 (Fecha Dom/Seg)',
      en: 'Tue–Sat, 09:00–18:00 (Closed Sun/Mon)',
    },
  },
  // Cabana da Praia: Todos os dias, 07:00–17:00 (Fecha em tempestade)
  interior_beach: {
    openHour: 7,
    closeHour: 17,
    windowsByDay: ALL_DAYS_WINDOW(7 * 60, 17 * 60),
    closedInStorm: true,
    scheduleLabel: {
      'pt-BR': 'Todos os dias, 07:00–17:00 (Fecha em tempestade)',
      en: 'Daily, 07:00–17:00 (Closed in storm)',
    },
  },
  // Dispensário do Dr. Silas: Qua–Dom, 09:00–18:00 (Fecha Seg/Ter)
  interior_silas: {
    openHour: 9,
    closeHour: 18,
    windowsByDay: DAYS_WINDOW([2, 3, 4, 5, 6], 9 * 60, 18 * 60),
    scheduleLabel: {
      'pt-BR': 'Qua–Dom, 09:00–18:00 (Fecha Seg/Ter)',
      en: 'Wed–Sun, 09:00–18:00 (Closed Mon/Tue)',
    },
  },
  // Cabana da Bruxa Vespera: Qui–Ter, 10:00–22:00 (Fecha Quarta)
  interior_witch: {
    openHour: 10,
    closeHour: 22,
    windowsByDay: DAYS_WINDOW([0, 1, 3, 4, 5, 6], 10 * 60, 22 * 60),
    scheduleLabel: {
      'pt-BR': 'Qui–Ter, 10:00–22:00 (Fecha Qua)',
      en: 'Thu–Tue, 10:00–22:00 (Closed Wed)',
    },
  },
  // Igreja de Cinzaverde (Católica): Todos os dias, 07:00–19:00 (Missa Dom 09:00)
  interior_church: {
    openHour: 7,
    closeHour: 19,
    windowsByDay: ALL_DAYS_WINDOW(7 * 60, 19 * 60),
    scheduleLabel: {
      'pt-BR': 'Todos os dias, 07:00–19:00 (Missa Dom 09:00)',
      en: 'Daily, 07:00–19:00 (Sun Mass 09:00)',
    },
  },
  // Igreja Evangélica: Todos os dias, 08:00–21:00 (Cultos Qua/Dom 18:30)
  interior_evangelical_church: {
    openHour: 8,
    closeHour: 21,
    windowsByDay: ALL_DAYS_WINDOW(8 * 60, 21 * 60),
    scheduleLabel: {
      'pt-BR': 'Todos os dias, 08:00–21:00 (Cultos Qua/Dom 18:30)',
      en: 'Daily, 08:00–21:00 (Services Wed/Sun 18:30)',
    },
  },
  // 6 Casas Residenciais das Famílias: horário de visitação diário 08:00–21:00 (+ mínimo 2 corações com 1 morador)
  interior_casa_alencar: {
    openHour: 8,
    closeHour: 21,
    windowsByDay: ALL_DAYS_WINDOW(8 * 60, 21 * 60),
    scheduleLabel: {
      'pt-BR': 'Visitas: Todos os dias, 08:00–21:00 (2♥)',
      en: 'Visiting: Daily, 08:00–21:00 (2♥)',
    },
  },
  interior_casa_nogueira: {
    openHour: 8,
    closeHour: 21,
    windowsByDay: ALL_DAYS_WINDOW(8 * 60, 21 * 60),
    scheduleLabel: {
      'pt-BR': 'Visitas: Todos os dias, 08:00–21:00 (2♥)',
      en: 'Visiting: Daily, 08:00–21:00 (2♥)',
    },
  },
  interior_casa_vasconcelos: {
    openHour: 8,
    closeHour: 21,
    windowsByDay: ALL_DAYS_WINDOW(8 * 60, 21 * 60),
    scheduleLabel: {
      'pt-BR': 'Visitas: Todos os dias, 08:00–21:00 (2♥)',
      en: 'Visiting: Daily, 08:00–21:00 (2♥)',
    },
  },
  interior_casa_ferraz: {
    openHour: 8,
    closeHour: 21,
    windowsByDay: ALL_DAYS_WINDOW(8 * 60, 21 * 60),
    scheduleLabel: {
      'pt-BR': 'Visitas: Todos os dias, 08:00–21:00 (2♥)',
      en: 'Visiting: Daily, 08:00–21:00 (2♥)',
    },
  },
  interior_casa_moreira: {
    openHour: 8,
    closeHour: 21,
    windowsByDay: ALL_DAYS_WINDOW(8 * 60, 21 * 60),
    scheduleLabel: {
      'pt-BR': 'Visitas: Todos os dias, 08:00–21:00 (2♥)',
      en: 'Visiting: Daily, 08:00–21:00 (2♥)',
    },
  },
  interior_casa_fernandes: {
    openHour: 8,
    closeHour: 21,
    windowsByDay: ALL_DAYS_WINDOW(8 * 60, 21 * 60),
    scheduleLabel: {
      'pt-BR': 'Visitas: Todos os dias, 08:00–21:00 (2♥)',
      en: 'Visiting: Daily, 08:00–21:00 (2♥)',
    },
  },
};

export function isInteriorOpenAt(
  mapId: InteriorMapId,
  minutes: number,
  lang: Language = 'pt-BR',
  weekdayIndex = 0,
  weather: 'sunny' | 'rain' | 'storm' | 'fog' = 'sunny'
): { open: boolean; hoursLabel: string; closedText: string } {
  const schedule = INTERIOR_OPENING_HOURS[mapId];
  if (!schedule) {
    return { open: true, hoursLabel: '', closedText: '' };
  }

  const hoursLabel = schedule.scheduleLabel[lang];
  if (schedule.closedInStorm && weather === 'storm') {
    return {
      open: false,
      hoursLabel,
      closedText:
        lang === 'pt-BR'
          ? `Fechado por tempestade — Funcionamento: ${hoursLabel}`
          : `Closed due to storm — Open: ${hoursLabel}`,
    };
  }

  const normalizedDay = ((weekdayIndex % 7) + 7) % 7;
  const dayWindow = schedule.windowsByDay[normalizedDay] ?? null;
  if (!dayWindow) {
    return {
      open: false,
      hoursLabel,
      closedText:
        lang === 'pt-BR'
          ? `Fechado hoje — Funcionamento: ${hoursLabel}`
          : `Closed today — Open: ${hoursLabel}`,
    };
  }

  const open = minutes >= dayWindow.openMin && minutes < dayWindow.closeMin;
  const closedText =
    lang === 'pt-BR'
      ? `Fechado — Funcionamento: ${hoursLabel}`
      : `Closed — Open: ${hoursLabel}`;
  return { open, hoursLabel, closedText };
}

/**
 * Official schedule for the clandestine Shadow Merchant in the Sewers:
 * Daily 20:00–02:00.
 */
export function isShadowMerchantOpenAt(minutes: number): boolean {
  return minutes >= 20 * 60 || minutes < 2 * 60;
}

export function getInteriorDefinition(mapId: MapId): InteriorDefinition | null {
  if (!isInteriorMap(mapId)) return null;
  const def = INTERIOR_DEFINITIONS[mapId];
  const sched = INTERIOR_OPENING_HOURS[mapId];
  return def
    ? {
        ...def,
        openingHours: sched ? { openHour: sched.openHour, closeHour: sched.closeHour } : undefined,
      }
    : null;
}

export function getInteriorExitMatRect(def: InteriorDefinition): Rect {
  return { ...def.exitMatRect };
}
