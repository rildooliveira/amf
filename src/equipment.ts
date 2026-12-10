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
  gear_magnet_ring: {
    slot: 'amulet',
    atkBonus: 0,
    defBonus: 2,
    hpBonus: 15,
    speedBonusPct: 0,
    luckWisdomBonus: 3,
  },
  gear_war_hammer: {
    slot: 'weapon',
    atkBonus: 22,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  gear_mist_staff: {
    slot: 'weapon',
    atkBonus: 18,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 4,
  },
  gear_lucky_ring: {
    slot: 'amulet',
    atkBonus: 0,
    defBonus: 2,
    hpBonus: 10,
    speedBonusPct: 6,
    luckWisdomBonus: 4,
  },
};

export interface ToolUpgradeTierDef {
  level: 1 | 2 | 3 | 4;
  costGold: number;
  materialId: ItemId | null;
  materialQty: number;
  secondaryMaterialId?: ItemId;
  secondaryMaterialQty?: number;
  names: Record<Language, string>;
  areaSummary: Record<Language, string>;
  strikeSummary: Record<Language, string>;
  accentColor: string;
}

export const TOOL_UPGRADE_TIERS: readonly ToolUpgradeTierDef[] = [
  {
    level: 1,
    costGold: 0,
    materialId: null,
    materialQty: 0,
    names: { 'pt-BR': 'Básica', en: 'Basic' },
    areaSummary: { 'pt-BR': '1 tile por uso', en: '1 tile per use' },
    strikeSummary: { 'pt-BR': 'Poder padrão', en: 'Standard power' },
    accentColor: '#808A99',
  },
  {
    level: 2,
    costGold: 220,
    materialId: 'bar_copper',
    materialQty: 2,
    names: { 'pt-BR': 'Cobre', en: 'Copper' },
    areaSummary: {
      'pt-BR': 'Modo Carregado (segure [X] ou [Q]/LB): 3×1 tiles em linha',
      en: 'Charged Mode (hold [X] or [Q]/LB): 3×1 tiles in a line',
    },
    strikeSummary: { 'pt-BR': '+1 poder de corte/mineração', en: '+1 chop/mining power' },
    accentColor: '#D9824B',
  },
  {
    level: 3,
    costGold: 520,
    materialId: 'bar_iron',
    materialQty: 3,
    names: { 'pt-BR': 'Ferro', en: 'Iron' },
    areaSummary: {
      'pt-BR': 'Modo Carregado ([Q]/LB): 3×2 / 5×1 tiles · -1 Energia',
      en: 'Charged Mode ([Q]/LB): 3×2 / 5×1 tiles · -1 Energy',
    },
    strikeSummary: { 'pt-BR': '+2 poder · quebra rochas médias rápido', en: '+2 power · faster rock/tree breaking' },
    accentColor: '#B8C4D4',
  },
  {
    level: 4,
    costGold: 950,
    materialId: 'bar_gold',
    materialQty: 3,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 2,
    names: { 'pt-BR': 'Mestra', en: 'Master' },
    areaSummary: {
      'pt-BR': 'Área 3×3 (9 tiles!) · Modo Carregado [Q]/LB · Bônus Mestre',
      en: '3×3 area (9 tiles!) · Charged Mode [Q]/LB · Master Bonus',
    },
    strikeSummary: {
      'pt-BR': 'Poder Mestre Lendário nas Minas e Fazenda',
      en: 'Legendary Master Power across Mines & Farm',
    },
    accentColor: '#3FE0A0',
  },
];

export const MASTER_TOOL_META: Record<
  'hoe' | 'watering_can' | 'iron_pickaxe' | 'axe',
  {
    names: Record<Language, string>;
    summary: Record<Language, string>;
    accentColor: string;
    costGold: number;
    materialId: ItemId;
    materialQty: number;
    secondaryMaterialId?: ItemId;
    secondaryMaterialQty?: number;
  }
> = {
  hoe: {
    names: { 'pt-BR': 'Enxada Dourada', en: 'Golden Hoe' },
    summary: {
      'pt-BR': 'Segure [X]/[Espaço] ou aperte [Q]/LB para arar 3×3 tiles de uma só vez!',
      en: 'Hold [X]/[Space] or press [Q]/LB to till 3×3 tiles at once!',
    },
    accentColor: '#E8A849',
    costGold: 900,
    materialId: 'bar_gold',
    materialQty: 3,
  },
  watering_can: {
    names: { 'pt-BR': 'Regador Esmeralda', en: 'Emerald Watering Can' },
    summary: {
      'pt-BR': 'Rega 3×3 tiles de uma vez (segure [X] ou [Q]/LB) e possui o DOBRO de capacidade de água (80)!',
      en: 'Waters 3×3 tiles at once (hold [X] or [Q]/LB) and holds DOUBLE water capacity (80)!',
    },
    accentColor: '#3FE0A0',
    costGold: 950,
    materialId: 'bar_gold',
    materialQty: 2,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 2,
  },
  iron_pickaxe: {
    names: { 'pt-BR': 'Picareta Arcana', en: 'Arcane Pickaxe' },
    summary: {
      'pt-BR': 'Quebra pedras grandes e rochas de Ouro/Cristal em 1 golpe e causa o DOBRO de dano em Slimes!',
      en: 'Shatters large stones & Gold/Crystal rocks in 1 strike and deals DOUBLE damage to Slimes!',
    },
    accentColor: '#66E8C6',
    costGold: 1000,
    materialId: 'bar_gold',
    materialQty: 2,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 3,
  },
  axe: {
    names: { 'pt-BR': 'Machado de Obsidiana', en: 'Obsidian Axe' },
    summary: {
      'pt-BR': 'Derruba qualquer árvore em 2 golpes e limpa tocos e galhos instantaneamente (1 golpe)!',
      en: 'Fells any tree in 2 hits and clears stumps & farm twigs instantly (1 hit)!',
    },
    accentColor: '#C48BFF',
    costGold: 1000,
    materialId: 'bar_iron',
    materialQty: 3,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 2,
  },
};

export function getToolTierDef(level: number): ToolUpgradeTierDef {
  return TOOL_UPGRADE_TIERS[Math.max(0, Math.min(3, level - 1))] ?? TOOL_UPGRADE_TIERS[0];
}

export function getToolUpgradeRecipe(
  toolId: 'hoe' | 'watering_can' | 'iron_pickaxe' | 'axe',
  targetLevel: number
): ToolUpgradeTierDef | null {
  if (targetLevel < 2 || targetLevel > 4) return null;
  if (targetLevel === 4) {
    const m = MASTER_TOOL_META[toolId];
    return {
      level: 4,
      costGold: m.costGold,
      materialId: m.materialId,
      materialQty: m.materialQty,
      secondaryMaterialId: m.secondaryMaterialId,
      secondaryMaterialQty: m.secondaryMaterialQty,
      names: m.names,
      areaSummary: m.summary,
      strikeSummary: m.summary,
      accentColor: m.accentColor,
    };
  }
  return TOOL_UPGRADE_TIERS[targetLevel - 1] ?? null;
}

export function getToolDisplayName(
  toolId: ItemId,
  level: number | undefined,
  lang: Language,
  fallbackName: string
): string {
  const lv = Math.max(1, Math.min(4, level ?? 1));
  if (
    toolId !== 'hoe' &&
    toolId !== 'watering_can' &&
    toolId !== 'iron_pickaxe' &&
    toolId !== 'axe'
  ) {
    return fallbackName;
  }
  if (lv >= 4) {
    return MASTER_TOOL_META[toolId].names[lang];
  }
  if (lv === 1) return fallbackName;
  const tierName = getToolTierDef(lv).names[lang];
  return lang === 'pt-BR' ? `${fallbackName} (${tierName})` : `${tierName} ${fallbackName}`;
}

export function getToolTooltipDescription(
  toolId: ItemId,
  level: number | undefined,
  lang: Language,
  fallbackDesc: string
): string {
  const lv = Math.max(1, Math.min(4, level ?? 1));
  if (
    toolId !== 'hoe' &&
    toolId !== 'watering_can' &&
    toolId !== 'iron_pickaxe' &&
    toolId !== 'axe'
  ) {
    return fallbackDesc;
  }
  if (lv >= 4) {
    return MASTER_TOOL_META[toolId].summary[lang];
  }
  if (lv === 1) return fallbackDesc;
  const tier = getToolTierDef(lv);
  const extra = toolId === 'hoe' || toolId === 'watering_can' ? tier.areaSummary[lang] : tier.strikeSummary[lang];
  return `${fallbackDesc} · Nv.${lv} ${tier.names[lang]}: ${extra}`;
}

export const OUTFIT_CHARISMA_BONUS: Record<OutfitId, number> = {
  farm_default: 0,
  market_vest: 2,
  gothic_overcoat: 3,
  navigator_cloak: 4,
  atelier_gala: 15,
  atelier_velvet: 6,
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
  | 'graveyard'
  | 'quarry'
  | 'waterfall'
  | 'sewers'
  | 'swamp'
  | 'capitalBridge'
  | 'sanctuaryGate'
  | 'mistIsland';

export interface WorldMapMarkerDef {
  id: WorldMapRegionId;
  /** Normalized % coordinates over 16:9 Full HD world_map.jpg (v3.0) */
  xPct: number;
  yPct: number;
  lockedExpansionKey?: ExpansionKey;
  names: Record<Language, string>;
  subtitles: Record<Language, string>;
}

/**
 * Bilingual World Map 3.0 markers accurately aligned to public/assets/ui/world_map.jpg (1920x1080).
 */
export const WORLD_MAP_MARKERS: readonly WorldMapMarkerDef[] = [
  {
    id: 'sanctuaryGate',
    xPct: 55,
    yPct: 24,
    lockedExpansionKey: 'sanctuaryGate',
    names: { 'pt-BR': 'Santuário da Bruma', en: 'Sanctuary of Mist' },
    subtitles: {
      'pt-BR': 'Selado · 12 Cartas ou Expansão Futura',
      en: 'Sealed · 12 Cards or Future Expansion',
    },
  },
  {
    id: 'waterfall',
    xPct: 40,
    yPct: 24,
    names: { 'pt-BR': 'Cachoeira & Nascente', en: 'Waterfall & River Source' },
    subtitles: {
      'pt-BR': 'Nascente do Rio · Pesca Rara, Lírios & Mirante',
      en: 'River Source · Rare Fishing, Lilies & Overlook',
    },
  },
  {
    id: 'woods',
    xPct: 32,
    yPct: 37,
    names: { 'pt-BR': 'Bosque dos Sussurros', en: 'Whispering Woods' },
    subtitles: {
      'pt-BR': 'Árvores Densas, Menires & Dispensário do Dr. Silas',
      en: "Dense Forest, Menhirs & Dr. Silas's Apothecary",
    },
  },
  {
    id: 'church',
    xPct: 73,
    yPct: 20,
    names: { 'pt-BR': 'Igreja de Cinzaverde', en: 'Cinzaverde Church' },
    subtitles: {
      'pt-BR': 'Capela Antiga, Jardins & Biblioteca',
      en: 'Ancient Chapel, Gardens & Library',
    },
  },
  {
    id: 'graveyard',
    xPct: 78,
    yPct: 29,
    names: { 'pt-BR': 'Cemitério & Cripta', en: "Graveyard & Alistair's Crypt" },
    subtitles: {
      'pt-BR': 'Leste da Igreja · 6 Lápides & Segredos Vane',
      en: 'East of Church · 6 Restorable Graves & Vane Secrets',
    },
  },
  {
    id: 'quarry',
    xPct: 86,
    yPct: 37,
    names: { 'pt-BR': 'Pedreira do Norte', en: 'Northern Quarry' },
    subtitles: {
      'pt-BR': 'Mineração Pacífica, Lago Alpino & Diligência',
      en: 'Safe Ore Mining, Alpine Lake & Stagecoach Stop',
    },
  },
  {
    id: 'farm',
    xPct: 16,
    yPct: 55,
    names: { 'pt-BR': 'Fazenda Raiz-Funda', en: 'Deep-Root Farm' },
    subtitles: {
      'pt-BR': 'Sua Casa, Lavouras, Estufa & Animais',
      en: 'Your Farmhouse, Crops, Greenhouse & Livestock',
    },
  },
  {
    id: 'mines',
    xPct: 24,
    yPct: 34,
    names: { 'pt-BR': 'Catacumbas Municipais', en: 'Municipal Catacombs' },
    subtitles: {
      'pt-BR': '10 Andares · Minérios & Combate',
      en: '10 Floors · Ores & Combat',
    },
  },
  {
    id: 'square',
    xPct: 45,
    yPct: 53,
    names: { 'pt-BR': 'Praça Central · Clínica · Fliperama', en: 'Central Square · Clinic · Arcade' },
    subtitles: {
      'pt-BR': 'Prefeitura, Lojas, Salão, Ateliê, Taberna, Clínica & Fliperama',
      en: 'Town Hall, Shops, Salon, Atelier, Tavern, Clinic & Arcade',
    },
  },
  {
    id: 'gym',
    xPct: 58,
    yPct: 50,
    names: { 'pt-BR': 'Academia & Clínica Médica', en: 'Gym & Medical Clinic' },
    subtitles: {
      'pt-BR': 'Treino com Bruto · Clínica do Dr. Henrique & Josélia',
      en: 'Training with Bruto · Dr. Henrique & Josélia Clinic',
    },
  },
  {
    id: 'sewers',
    xPct: 62,
    yPct: 63,
    names: { 'pt-BR': 'Saída de Esgoto no Rio', en: 'River Sewer Outfall' },
    subtitles: {
      'pt-BR': 'Margem Leste do Rio · Mercador das Sombras à Noite',
      en: 'East River Wall · Nighttime Shadow Merchant',
    },
  },
  {
    id: 'swamp',
    xPct: 84,
    yPct: 68,
    names: { 'pt-BR': 'Pântano da Bruma · Bruxa Vespera', en: "Mist Swamp · Witch Vespera" },
    subtitles: {
      'pt-BR': 'Rio Esverdeado, Cabana da Bruxa, Cogumelos & Fauna do Brejo',
      en: "Green River, Witch's Hut, Swamp Mushrooms & Marsh Wildlife",
    },
  },
  {
    id: 'beach',
    xPct: 54,
    yPct: 82,
    names: { 'pt-BR': 'Praia, Foz do Rio & Cais', en: 'Beach, River Mouth & Pier' },
    subtitles: {
      'pt-BR': 'Desembocadura no Mar, Pesca, Cabana da Sofia & Farol',
      en: "River Meets Sea, Fishing, Sofia's Shack & Lighthouse",
    },
  },
  {
    id: 'capitalBridge',
    xPct: 88,
    yPct: 49,
    lockedExpansionKey: 'capitalBridge',
    names: { 'pt-BR': 'Ponte da Capital', en: 'Capital Bridge' },
    subtitles: {
      'pt-BR': 'Desabada · Expansão Futura',
      en: 'Collapsed · Future Expansion',
    },
  },
  {
    id: 'mistIsland',
    xPct: 16,
    yPct: 82,
    lockedExpansionKey: 'mistIsland',
    names: { 'pt-BR': 'Passagem Sul / Ilha da Neblina', en: 'Southern Pass / Mist Island' },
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
    case 'interior_greenhouse':
      return 'farm';
    case 'square':
    case 'interior_bakery':
    case 'interior_townhall':
    case 'interior_general':
    case 'interior_furniture':
    case 'interior_tailor':
    case 'interior_helena':
    case 'interior_tavern':
    case 'interior_atelier':
    case 'interior_salon':
    case 'interior_arcade':
    case 'interior_clinic':
      return 'square';
    case 'church':
    case 'interior_church':
    case 'interior_museum':
      return 'church';
    case 'graveyard':
    case 'catacombs':
      return 'graveyard';
    case 'quarry':
      return 'quarry';
    case 'gym':
    case 'interior_gym':
      return 'gym';
    case 'beach':
    case 'interior_beach':
      return 'beach';
    case 'woods':
    case 'interior_silas':
      return 'woods';
    case 'waterfall':
      return 'waterfall';
    case 'sewers':
      return 'sewers';
    case 'swamp':
    case 'interior_witch':
      return 'swamp';
    case 'mines':
      return 'mines';
  }
}
