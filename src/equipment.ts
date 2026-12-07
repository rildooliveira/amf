import type { OutfitId } from './data/shops';
import type { Language, MapId } from './game/config';
import type { ItemId } from './game/farming';

export type EquipSlotId = 'helmet' | 'armor' | 'outfit' | 'boots' | 'weapon' | 'amulet';

export const EQUIP_SLOT_ORDER: readonly EquipSlotId[] = [
  'helmet',
  'armor',
  'outfit',
  'boots',
  'weapon',
  'amulet',
];

export interface EquipmentLoadout {
  helmet: ItemId | null;
  armor: ItemId | null;
  boots: ItemId | null;
  weapon: ItemId | null;
  amulet: ItemId | null;
}

export const DEFAULT_EQUIPMENT: EquipmentLoadout = {
  helmet: null,
  armor: null,
  boots: null,
  weapon: null,
  amulet: null,
};

export interface GearStatsDef {
  slot: Exclude<EquipSlotId, 'outfit'>;
  atkBonus: number;
  defBonus: number;
  hpBonus: number;
  speedBonusPct: number;
  luckWisdomBonus: number;
}

export const GEAR_STATS_CATALOG: Partial<Record<ItemId, GearStatsDef>> = {
  rusty_sword: {
    slot: 'weapon',
    atkBonus: 6,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  gear_sword_iron: {
    slot: 'weapon',
    atkBonus: 12,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  gear_sword_mist: {
    slot: 'weapon',
    atkBonus: 28,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  gear_helmet_iron: {
    slot: 'helmet',
    atkBonus: 0,
    defBonus: 6,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  gear_armor_plate: {
    slot: 'armor',
    atkBonus: 0,
    defBonus: 14,
    hpBonus: 30,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  gear_boots_iron: {
    slot: 'boots',
    atkBonus: 0,
    defBonus: 6,
    hpBonus: 0,
    speedBonusPct: 10,
    luckWisdomBonus: 0,
  },
  gear_amulet_mist: {
    slot: 'amulet',
    atkBonus: 0,
    defBonus: 2,
    hpBonus: 10,
    speedBonusPct: 0,
    luckWisdomBonus: 2,
  },
};

export const OUTFIT_CHARISMA_BONUS: Record<OutfitId, number> = {
  farm_default: 0,
  market_vest: 2,
  gothic_overcoat: 3,
  navigator_cloak: 4,
};

export interface ComputedEquipmentBonuses {
  attack: number;
  defense: number;
  maxHpBonus: number;
  speedBonusPct: number;
  charismaBonus: number;
  luckWisdomBonus: number;
}

export function getGearDef(itemId: ItemId | null): GearStatsDef | null {
  if (!itemId) return null;
  return GEAR_STATS_CATALOG[itemId] ?? null;
}

export function isEquippableGear(itemId: ItemId | null): boolean {
  return getGearDef(itemId) !== null;
}

export function computeEquipmentBonuses(
  loadout: EquipmentLoadout,
  outfitId: string = 'farm_default'
): ComputedEquipmentBonuses {
  let attack = 0;
  let defense = 0;
  let maxHpBonus = 0;
  let speedBonusPct = 0;
  let luckWisdomBonus = 0;

  const items: Array<ItemId | null> = [
    loadout.helmet,
    loadout.armor,
    loadout.boots,
    loadout.weapon,
    loadout.amulet,
  ];
  for (const id of items) {
    const def = getGearDef(id);
    if (!def) continue;
    attack += def.atkBonus;
    defense += def.defBonus;
    maxHpBonus += def.hpBonus;
    speedBonusPct += def.speedBonusPct;
    luckWisdomBonus += def.luckWisdomBonus;
  }

  return {
    attack,
    defense,
    maxHpBonus,
    speedBonusPct,
    charismaBonus: OUTFIT_CHARISMA_BONUS[outfitId as OutfitId] ?? 0,
    luckWisdomBonus,
  };
}

export function formatGearBonusSummary(itemId: ItemId, lang: Language): string {
  const def = getGearDef(itemId);
  if (!def) return '';
  const parts: string[] = [];
  if (def.atkBonus > 0) parts.push(lang === 'pt-BR' ? `+${def.atkBonus} ATQ` : `+${def.atkBonus} ATK`);
  if (def.defBonus > 0) parts.push(`+${def.defBonus} DEF`);
  if (def.hpBonus > 0) parts.push(`+${def.hpBonus} HP`);
  if (def.speedBonusPct > 0) {
    parts.push(lang === 'pt-BR' ? `+${def.speedBonusPct}% Vel.` : `+${def.speedBonusPct}% Speed`);
  }
  if (def.luckWisdomBonus > 0) {
    parts.push(
      lang === 'pt-BR'
        ? `+${def.luckWisdomBonus} Sorte/Sab.`
        : `+${def.luckWisdomBonus} Luck/Wis`
    );
  }
  return parts.join(' · ');
}

export type ExpansionKey = 'capitalBridge' | 'sanctuaryGate' | 'mistIsland';

export interface UnlockedExpansions {
  capitalBridge: boolean;
  sanctuaryGate: boolean;
  mistIsland: boolean;
}

export const DEFAULT_UNLOCKED_EXPANSIONS: UnlockedExpansions = {
  capitalBridge: false,
  sanctuaryGate: false,
  mistIsland: false,
};

export type WorldMapRegionId =
  | 'farm'
  | 'square'
  | 'church'
  | 'gym'
  | 'woods'
  | 'beach'
  | 'mines'
  | 'capitalBridge'
  | 'sanctuaryGate'
  | 'mistIsland';

export interface WorldMapMarkerDef {
  id: WorldMapRegionId;
  /** Normalized % coordinates over 16:9 world_map.jpg */
  xPct: number;
  yPct: number;
  lockedExpansionKey?: ExpansionKey;
  names: Record<Language, string>;
  subtitles: Record<Language, string>;
}

/**
 * Bilingual World Map markers aligned to public/assets/ui/world_map.jpg (16:9 Stardew-style overview).
 */
export const WORLD_MAP_MARKERS: readonly WorldMapMarkerDef[] = [
  {
    id: 'sanctuaryGate',
    xPct: 33,
    yPct: 14,
    lockedExpansionKey: 'sanctuaryGate',
    names: { 'pt-BR': 'Santuário da Bruma', en: 'Sanctuary of Mist' },
    subtitles: {
      'pt-BR': 'Selado · 12 Cartas ou Expansão Futura',
      en: 'Sealed · 12 Cards or Future Expansion',
    },
  },
  {
    id: 'woods',
    xPct: 31,
    yPct: 31,
    names: { 'pt-BR': 'Bosque dos Sussurros', en: 'Whispering Woods' },
    subtitles: {
      'pt-BR': 'Menires & Dispensário do Dr. Silas',
      en: "Menhirs & Dr. Silas's Apothecary",
    },
  },
  {
    id: 'church',
    xPct: 60,
    yPct: 24,
    names: { 'pt-BR': 'Igreja de Cinzaverde', en: 'Cinzaverde Church' },
    subtitles: {
      'pt-BR': 'Capela Antiga, Adro & Biblioteca',
      en: 'Ancient Chapel, Yard & Library',
    },
  },
  {
    id: 'farm',
    xPct: 27,
    yPct: 57,
    names: { 'pt-BR': 'Fazenda Raiz-Funda', en: 'Deep-Root Farm' },
    subtitles: {
      'pt-BR': 'Sua Casa, Lavouras & Celeiro',
      en: 'Your Farmhouse, Fields & Barn',
    },
  },
  {
    id: 'mines',
    xPct: 17,
    yPct: 48,
    names: { 'pt-BR': 'Catacumbas Municipais', en: 'Municipal Catacombs' },
    subtitles: {
      'pt-BR': '10 Andares · Minérios & Combate',
      en: '10 Floors · Ores & Combat',
    },
  },
  {
    id: 'square',
    xPct: 56,
    yPct: 52,
    names: { 'pt-BR': 'Praça Central', en: 'Central Square' },
    subtitles: {
      'pt-BR': 'Prefeitura, Lojas, Padaria & Forja',
      en: 'Town Hall, Shops, Bakery & Forge',
    },
  },
  {
    id: 'gym',
    xPct: 73,
    yPct: 49,
    names: { 'pt-BR': 'Academia Ferro & Vigor', en: 'Iron & Vigor Gym' },
    subtitles: {
      'pt-BR': 'Treino de Atributos com Bruto',
      en: 'Attribute Training with Bruto',
    },
  },
  {
    id: 'capitalBridge',
    xPct: 86,
    yPct: 47,
    lockedExpansionKey: 'capitalBridge',
    names: { 'pt-BR': 'Ponte da Capital', en: 'Capital Bridge' },
    subtitles: {
      'pt-BR': 'Desabada · Expansão Futura',
      en: 'Collapsed · Future Expansion',
    },
  },
  {
    id: 'beach',
    xPct: 56,
    yPct: 81,
    names: { 'pt-BR': 'Praia & Cais da Neblina', en: 'Beach & Mist Pier' },
    subtitles: {
      'pt-BR': 'Pesca, Cabana da Sofia & Cais',
      en: "Fishing, Sofia's Shack & Pier",
    },
  },
  {
    id: 'mistIsland',
    xPct: 84,
    yPct: 82,
    lockedExpansionKey: 'mistIsland',
    names: { 'pt-BR': 'Ilha da Neblina', en: 'Mist Island' },
    subtitles: {
      'pt-BR': 'Rota Bloqueada · Expansão Futura',
      en: 'Blocked Route · Future Expansion',
    },
  },
];

export function resolveWorldMapRegion(mapId: MapId): WorldMapRegionId {
  switch (mapId) {
    case 'farm':
    case 'house':
      return 'farm';
    case 'square':
    case 'interior_bakery':
    case 'interior_townhall':
    case 'interior_general':
    case 'interior_furniture':
    case 'interior_tailor':
    case 'interior_helena':
      return 'square';
    case 'church':
    case 'interior_church':
      return 'church';
    case 'gym':
    case 'interior_gym':
      return 'gym';
    case 'beach':
    case 'interior_beach':
      return 'beach';
    case 'woods':
    case 'interior_silas':
      return 'woods';
    case 'mines':
      return 'mines';
  }
}
