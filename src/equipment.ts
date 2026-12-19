import type { OutfitId } from './data/shops';
import type { Language, MapId } from './game/config';
import type { ItemId } from './game/farming';

export type EquipSlotId = 'helmet' | 'armor' | 'outfit' | 'gloves' | 'boots' | 'weapon' | 'amulet';

export const EQUIP_SLOT_ORDER: readonly EquipSlotId[] = [
  'helmet',
  'armor',
  'outfit',
  'gloves',
  'boots',
  'weapon',
  'amulet',
];

export interface EquipmentLoadout {
  helmet: ItemId | null;
  armor: ItemId | null;
  gloves: ItemId | null;
  boots: ItemId | null;
  weapon: ItemId | null;
  amulet: ItemId | null;
}

export const DEFAULT_EQUIPMENT: EquipmentLoadout = {
  helmet: null,
  armor: null,
  gloves: null,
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
  gear_shadow_blade: {
    slot: 'weapon',
    atkBonus: 34,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 10,
    luckWisdomBonus: 2,
  },
  gear_occult_amulet: {
    slot: 'amulet',
    atkBonus: 4,
    defBonus: 6,
    hpBonus: 25,
    speedBonusPct: 4,
    luckWisdomBonus: 5,
  },
  gear_forest_bow: {
    slot: 'weapon',
    atkBonus: 24,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 6,
    luckWisdomBonus: 2,
  },
  gear_solar_sword: {
    slot: 'weapon',
    atkBonus: 46,
    defBonus: 2,
    hpBonus: 15,
    speedBonusPct: 12,
    luckWisdomBonus: 4,
  },
  gear_leather_tunic: {
    slot: 'armor',
    atkBonus: 0,
    defBonus: 8,
    hpBonus: 15,
    speedBonusPct: 5,
    luckWisdomBonus: 0,
  },
  gear_gothic_coat: {
    slot: 'armor',
    atkBonus: 0,
    defBonus: 12,
    hpBonus: 20,
    speedBonusPct: 0,
    luckWisdomBonus: 3,
  },
  gear_crystal_armor: {
    slot: 'armor',
    atkBonus: 0,
    defBonus: 22,
    hpBonus: 45,
    speedBonusPct: 0,
    luckWisdomBonus: 4,
  },
  gear_royal_gala: {
    slot: 'armor',
    atkBonus: 0,
    defBonus: 10,
    hpBonus: 25,
    speedBonusPct: 0,
    luckWisdomBonus: 6,
  },
  gear_straw_hat: {
    slot: 'helmet',
    atkBonus: 0,
    defBonus: 4,
    hpBonus: 10,
    speedBonusPct: 0,
    luckWisdomBonus: 2,
  },
  gear_witch_hat: {
    slot: 'helmet',
    atkBonus: 0,
    defBonus: 8,
    hpBonus: 15,
    speedBonusPct: 0,
    luckWisdomBonus: 5,
  },
  gear_winged_boots: {
    slot: 'boots',
    atkBonus: 0,
    defBonus: 6,
    hpBonus: 0,
    speedBonusPct: 15,
    luckWisdomBonus: 1,
  },
  gear_shadow_emerald_amulet: {
    slot: 'amulet',
    atkBonus: 3,
    defBonus: 5,
    hpBonus: 25,
    speedBonusPct: 4,
    luckWisdomBonus: 7,
  },
  // Paper-Doll Modular Headgear
  hat_straw: {
    slot: 'helmet',
    atkBonus: 0,
    defBonus: 3,
    hpBonus: 10,
    speedBonusPct: 0,
    luckWisdomBonus: 2,
  },
  hat_iron_helm: {
    slot: 'helmet',
    atkBonus: 0,
    defBonus: 8,
    hpBonus: 15,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  hat_witch: {
    slot: 'helmet',
    atkBonus: 0,
    defBonus: 7,
    hpBonus: 15,
    speedBonusPct: 0,
    luckWisdomBonus: 5,
  },
  hat_crown: {
    slot: 'helmet',
    atkBonus: 0,
    defBonus: 12,
    hpBonus: 30,
    speedBonusPct: 0,
    luckWisdomBonus: 8,
  },
  // Paper-Doll Modular Boots
  boots_leather: {
    slot: 'boots',
    atkBonus: 0,
    defBonus: 4,
    hpBonus: 0,
    speedBonusPct: 6,
    luckWisdomBonus: 0,
  },
  boots_ranger: {
    slot: 'boots',
    atkBonus: 0,
    defBonus: 7,
    hpBonus: 0,
    speedBonusPct: 10,
    luckWisdomBonus: 1,
  },
  boots_steel: {
    slot: 'boots',
    atkBonus: 0,
    defBonus: 12,
    hpBonus: 20,
    speedBonusPct: 8,
    luckWisdomBonus: 0,
  },
  boots_mystic: {
    slot: 'boots',
    atkBonus: 0,
    defBonus: 6,
    hpBonus: 0,
    speedBonusPct: 14,
    luckWisdomBonus: 4,
  },
  // Paper-Doll Modular Gloves
  gloves_leather: {
    slot: 'gloves',
    atkBonus: 3,
    defBonus: 3,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  gloves_archer: {
    slot: 'gloves',
    atkBonus: 7,
    defBonus: 4,
    hpBonus: 0,
    speedBonusPct: 4,
    luckWisdomBonus: 0,
  },
  gloves_iron: {
    slot: 'gloves',
    atkBonus: 9,
    defBonus: 8,
    hpBonus: 15,
    speedBonusPct: 0,
    luckWisdomBonus: 0,
  },
  gloves_noble: {
    slot: 'gloves',
    atkBonus: 4,
    defBonus: 5,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 5,
  },
  // Paper-Doll Modular Weapons
  weapon_oak_bow: {
    slot: 'weapon',
    atkBonus: 20,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 6,
    luckWisdomBonus: 2,
  },
  weapon_mystic_staff: {
    slot: 'weapon',
    atkBonus: 24,
    defBonus: 0,
    hpBonus: 0,
    speedBonusPct: 0,
    luckWisdomBonus: 6,
  },
  weapon_runic_sword: {
    slot: 'weapon',
    atkBonus: 42,
    defBonus: 4,
    hpBonus: 20,
    speedBonusPct: 0,
    luckWisdomBonus: 5,
  },
  weapon_obsidian_axe: {
    slot: 'weapon',
    atkBonus: 48,
    defBonus: 4,
    hpBonus: 0,
    speedBonusPct: 10,
    luckWisdomBonus: 0,
  },
};

export interface ToolUpgradeTierDef {
  level: 1 | 2 | 3 | 4 | 5 | 6;
  costGold: number;
  materialId: ItemId | null;
  materialQty: number;
  secondaryMaterialId?: ItemId;
  secondaryMaterialQty?: number;
  maxDurability: number;
  waterTankCapacity: number;
  repairCostGold: number;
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
    maxDurability: 40,
    waterTankCapacity: 20,
    repairCostGold: 25,
    names: { 'pt-BR': 'Madeira', en: 'Wood' },
    areaSummary: { 'pt-BR': '1 tile · Tanque 20 · Durab. 40', en: '1 tile · Tank 20 · Durab. 40' },
    strikeSummary: { 'pt-BR': 'Nível inicial · Durabilidade 40', en: 'Starter tier · Durability 40' },
    accentColor: '#A67B5B',
  },
  {
    level: 2,
    costGold: 140,
    materialId: 'stone',
    materialQty: 25,
    secondaryMaterialId: 'wood',
    secondaryMaterialQty: 10,
    maxDurability: 75,
    waterTankCapacity: 30,
    repairCostGold: 35,
    names: { 'pt-BR': 'Pedra', en: 'Stone' },
    areaSummary: { 'pt-BR': 'Mais rápido · Tanque 30 · Durab. 75', en: 'Faster use · Tank 30 · Durab. 75' },
    strikeSummary: { 'pt-BR': '+1 poder · Durabilidade 75', en: '+1 power · Durability 75' },
    accentColor: '#8F99A6',
  },
  {
    level: 3,
    costGold: 280,
    materialId: 'bar_copper',
    materialQty: 2,
    maxDurability: 120,
    waterTankCapacity: 45,
    repairCostGold: 70,
    names: { 'pt-BR': 'Cobre', en: 'Copper' },
    areaSummary: {
      'pt-BR': 'Carregado [Q]/LB: 3×1 tiles · Tanque 45 · Durab. 120',
      en: 'Charged [Q]/LB: 3×1 tiles · Tank 45 · Durab. 120',
    },
    strikeSummary: { 'pt-BR': '+2 poder · Durabilidade 120', en: '+2 power · Durability 120' },
    accentColor: '#D9824B',
  },
  {
    level: 4,
    costGold: 560,
    materialId: 'bar_iron',
    materialQty: 3,
    maxDurability: 185,
    waterTankCapacity: 60,
    repairCostGold: 140,
    names: { 'pt-BR': 'Ferro', en: 'Iron' },
    areaSummary: {
      'pt-BR': 'Carregado [Q]/LB: 3×2 tiles · Tanque 60 · Durab. 185',
      en: 'Charged [Q]/LB: 3×2 tiles · Tank 60 · Durab. 185',
    },
    strikeSummary: { 'pt-BR': '+3 poder · Quebra rochas médias rápido · Durab. 185', en: '+3 power · Breaks medium rocks fast · Durab. 185' },
    accentColor: '#C2CFDE',
  },
  {
    level: 5,
    costGold: 950,
    materialId: 'bar_gold',
    materialQty: 3,
    maxDurability: 260,
    waterTankCapacity: 80,
    repairCostGold: 238,
    names: { 'pt-BR': 'Ouro', en: 'Gold' },
    areaSummary: {
      'pt-BR': 'Área 3×3 (9 tiles!) · Tanque 80 · Durab. 260',
      en: '3×3 area (9 tiles!) · Tank 80 · Durab. 260',
    },
    strikeSummary: {
      'pt-BR': '+5 poder · Machado de Ouro: árvore em 2 golpes, toco em 1 · Durab. 260',
      en: '+5 power · Gold Axe: fells trees in 2 hits, stumps in 1 · Durab. 260',
    },
    accentColor: '#F2C94C',
  },
  {
    level: 6,
    costGold: 1800,
    materialId: 'bar_gold',
    materialQty: 2,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 3,
    maxDurability: 400,
    waterTankCapacity: 110,
    repairCostGold: 450,
    names: { 'pt-BR': 'Obsidiana / Cristal da Bruma', en: 'Obsidian / Mist Crystal' },
    areaSummary: {
      'pt-BR': 'Mestre 3×3 · -1 Energia · Tanque 110 · Durab. 400',
      en: 'Master 3×3 · -1 Energy · Tank 110 · Durab. 400',
    },
    strikeSummary: {
      'pt-BR': 'Lendária: 1 golpe árvore+toco (Obsidiana +35% Madeira em área) · Durab. 400',
      en: 'Legendary: 1-hit tree+stump (Obsidian +35% AoE Wood) · Durab. 400',
    },
    accentColor: '#3FE0A0',
  },
];

export const MASTER_TOOL_META: Record<
  'hoe' | 'watering_can' | 'iron_pickaxe' | 'axe' | 'scythe' | 'rusty_sword',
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
    names: { 'pt-BR': 'Enxada de Cristal da Bruma', en: 'Mist Crystal Hoe' },
    summary: {
      'pt-BR': 'Ara 3×3 tiles de uma só vez (-1 Energia) com 400 de Durabilidade!',
      en: 'Tills 3×3 tiles at once (-1 Energy) with 400 Durability!',
    },
    accentColor: '#3FE0A0',
    costGold: 1800,
    materialId: 'bar_gold',
    materialQty: 2,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 3,
  },
  watering_can: {
    names: { 'pt-BR': 'Regador de Cristal da Bruma', en: 'Mist Crystal Watering Can' },
    summary: {
      'pt-BR': 'Rega 3×3 tiles de uma vez com tanque gigante de 110 cargas e 400 de Durabilidade!',
      en: 'Waters 3×3 tiles at once with a huge 110-use tank and 400 Durability!',
    },
    accentColor: '#3FE0A0',
    costGold: 1800,
    materialId: 'bar_gold',
    materialQty: 2,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 3,
  },
  iron_pickaxe: {
    names: { 'pt-BR': 'Picareta de Obsidiana & Bruma', en: 'Obsidian Mist Pickaxe' },
    summary: {
      'pt-BR': 'Quebra pedras, mármore e cristais em 1 golpe com 400 de Durabilidade!',
      en: 'Shatters stone, marble, and crystals in 1 strike with 400 Durability!',
    },
    accentColor: '#66E8C6',
    costGold: 1800,
    materialId: 'bar_gold',
    materialQty: 2,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 3,
  },
  axe: {
    names: { 'pt-BR': 'Machado de Obsidiana', en: 'Obsidian Axe' },
    summary: {
      'pt-BR':
        'Derruba árvore inteira + toco em 1 único golpe carregado, limpa galhos/detritos em área e concede +35% de Madeira extra · 400 Durab.!',
      en:
        'Fells entire tree + stump in 1 charged blow, clears adjacent twigs/debris in AoE, and grants +35% extra Wood · 400 Durab.!',
    },
    accentColor: '#C48BFF',
    costGold: 1800,
    materialId: 'bar_iron',
    materialQty: 3,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 3,
  },
  scythe: {
    names: { 'pt-BR': 'Foice de Cristal da Bruma', en: 'Mist Crystal Scythe' },
    summary: {
      'pt-BR': 'Colhe e corta mato em raio amplo com chance extra de sementes · 400 Durab.!',
      en: 'Reaps grass & crops in a wide arc with bonus seed drops · 400 Durab.!',
    },
    accentColor: '#3FE0A0',
    costGold: 1400,
    materialId: 'bar_gold',
    materialQty: 2,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 2,
  },
  rusty_sword: {
    names: { 'pt-BR': 'Espada de Obsidiana & Bruma', en: 'Obsidian Mist Sword' },
    summary: {
      'pt-BR': 'Lâmina lendária de alto dano e crítico elevado nas Minas e Catacumbas · 400 Durab.!',
      en: 'Legendary blade with high damage & crit across Mines and Catacombs · 400 Durab.!',
    },
    accentColor: '#B87AFF',
    costGold: 1600,
    materialId: 'bar_gold',
    materialQty: 2,
    secondaryMaterialId: 'emerald_crystal',
    secondaryMaterialQty: 3,
  },
};

export function getToolTierDef(level: number): ToolUpgradeTierDef {
  return TOOL_UPGRADE_TIERS[Math.max(0, Math.min(5, level - 1))] ?? TOOL_UPGRADE_TIERS[0];
}

export function getToolMaxDurability(level: number): number {
  return getToolTierDef(level).maxDurability;
}

export function getToolRepairCost(
  level: number,
  currentDurability?: number,
  maxDurability?: number
): number {
  const tier = getToolTierDef(level);
  const fullRepairGold = tier.costGold > 0 ? Math.round(tier.costGold * 0.25) : tier.repairCostGold;
  if (currentDurability === undefined) return fullRepairGold;
  const maxD = maxDurability ?? tier.maxDurability;
  if (currentDurability >= maxD) return 0;
  const missingRatio = Math.max(0.15, (maxD - currentDurability) / Math.max(1, maxD));
  return Math.max(5, Math.round(fullRepairGold * missingRatio));
}

export function getToolUpgradeRecipe(
  toolId: 'hoe' | 'watering_can' | 'iron_pickaxe' | 'axe' | 'scythe' | 'rusty_sword',
  targetLevel: number
): ToolUpgradeTierDef | null {
  if (targetLevel < 2 || targetLevel > 6) return null;
  if (targetLevel === 6) {
    const m = MASTER_TOOL_META[toolId];
    return {
      level: 6,
      costGold: m.costGold,
      materialId: m.materialId,
      materialQty: m.materialQty,
      secondaryMaterialId: m.secondaryMaterialId,
      secondaryMaterialQty: m.secondaryMaterialQty,
      maxDurability: 400,
      waterTankCapacity: 110,
      repairCostGold: Math.round(m.costGold * 0.25),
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
  const lv = Math.max(1, Math.min(6, level ?? 1));
  if (
    toolId !== 'hoe' &&
    toolId !== 'watering_can' &&
    toolId !== 'iron_pickaxe' &&
    toolId !== 'axe' &&
    toolId !== 'scythe' &&
    toolId !== 'rusty_sword'
  ) {
    return fallbackName;
  }
  if (lv >= 6) {
    return MASTER_TOOL_META[toolId].names[lang];
  }
  const tierName = getToolTierDef(lv).names[lang];
  return lang === 'pt-BR' ? `${fallbackName} (${tierName})` : `${tierName} ${fallbackName}`;
}

export function getToolTooltipDescription(
  toolId: ItemId,
  level: number | undefined,
  lang: Language,
  fallbackDesc: string
): string {
  const lv = Math.max(1, Math.min(6, level ?? 1));
  if (
    toolId !== 'hoe' &&
    toolId !== 'watering_can' &&
    toolId !== 'iron_pickaxe' &&
    toolId !== 'axe' &&
    toolId !== 'scythe' &&
    toolId !== 'rusty_sword'
  ) {
    return fallbackDesc;
  }
  if (lv >= 6) {
    return MASTER_TOOL_META[toolId].summary[lang];
  }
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
  // Modular Paper-Doll Outfits
  outfit_tunic_base: 0,
  outfit_dress_gothic: 9,
  outfit_armor_leather: 4,
  outfit_armor_plate: 8,
  outfit_cloak_noble: 14,
  outfit_blacksmith_apron: 4,
  outfit_merchant_vest: 4,
  outfit_alchemist_robe: 7,
  outfit_druid_tunic: 8,
  outfit_pirate_coat: 7,
  outfit_dress_cottage: 6,
  outfit_neutral_traveler_cloak: 5,
  outfit_neutral_tunic_vest: 3,
  outfit_neutral_scholar_coat: 8,
  outfit_neutral_overalls: 3,
  outfit_neutral_shadow_garb: 8,
  outfit_neutral_festival_tunic: 12,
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

export interface UniversalDurabilitySpec {
  maxDurability: number;
  materialId: ItemId;
  materialQty: number;
  baseRepairGold: number;
  isObsidianLabel?: boolean;
}

/**
 * Universal durability specs & original forge repair materials for every usable tool, weapon, and active gear item.
 */
export const UNIVERSAL_DURABILITY_CATALOG: Partial<Record<ItemId, UniversalDurabilitySpec>> = {
  // Utility Tools
  fishing_rod_basic: { maxDurability: 50, materialId: 'wood', materialQty: 2, baseRepairGold: 20 },
  fishing_rod_fiber: { maxDurability: 110, materialId: 'bar_copper', materialQty: 1, baseRepairGold: 45 },
  milk_pail: { maxDurability: 70, materialId: 'bar_iron', materialQty: 1, baseRepairGold: 30 },
  shears: { maxDurability: 70, materialId: 'bar_iron', materialQty: 1, baseRepairGold: 30 },
  shovel: { maxDurability: 70, materialId: 'bar_iron', materialQty: 1, baseRepairGold: 35 },
  // Weapons
  gear_sword_iron: { maxDurability: 130, materialId: 'bar_iron', materialQty: 1, baseRepairGold: 65 },
  gear_sword_mist: { maxDurability: 220, materialId: 'emerald_crystal', materialQty: 1, baseRepairGold: 135 },
  gear_war_hammer: { maxDurability: 165, materialId: 'bar_iron', materialQty: 2, baseRepairGold: 90 },
  gear_mist_staff: { maxDurability: 185, materialId: 'emerald_crystal', materialQty: 1, baseRepairGold: 115 },
  gear_shadow_blade: {
    maxDurability: 230,
    materialId: 'emerald_crystal',
    materialQty: 1,
    baseRepairGold: 150,
    isObsidianLabel: true,
  },
  gear_forest_bow: { maxDurability: 120, materialId: 'wood', materialQty: 4, baseRepairGold: 55 },
  gear_solar_sword: { maxDurability: 260, materialId: 'bar_gold', materialQty: 1, baseRepairGold: 165 },
  // Helmets & Hats
  gear_helmet_iron: { maxDurability: 120, materialId: 'bar_iron', materialQty: 1, baseRepairGold: 55 },
  gear_straw_hat: { maxDurability: 80, materialId: 'wood', materialQty: 2, baseRepairGold: 25 },
  gear_witch_hat: { maxDurability: 160, materialId: 'emerald_crystal', materialQty: 1, baseRepairGold: 95 },
  // Armors & Tunics
  gear_armor_plate: { maxDurability: 160, materialId: 'bar_iron', materialQty: 2, baseRepairGold: 85 },
  gear_leather_tunic: { maxDurability: 100, materialId: 'wood', materialQty: 3, baseRepairGold: 40 },
  gear_gothic_coat: { maxDurability: 145, materialId: 'bar_copper', materialQty: 1, baseRepairGold: 70 },
  gear_crystal_armor: { maxDurability: 240, materialId: 'emerald_crystal', materialQty: 1, baseRepairGold: 145 },
  gear_royal_gala: { maxDurability: 175, materialId: 'bar_gold', materialQty: 1, baseRepairGold: 105 },
  // Boots
  gear_boots_iron: { maxDurability: 130, materialId: 'bar_iron', materialQty: 1, baseRepairGold: 60 },
  gear_winged_boots: { maxDurability: 190, materialId: 'bar_gold', materialQty: 1, baseRepairGold: 110 },
  // Amulets & Rings
  gear_amulet_mist: { maxDurability: 160, materialId: 'emerald_crystal', materialQty: 1, baseRepairGold: 80 },
  gear_magnet_ring: { maxDurability: 150, materialId: 'bar_copper', materialQty: 1, baseRepairGold: 65 },
  gear_lucky_ring: { maxDurability: 165, materialId: 'bar_gold', materialQty: 1, baseRepairGold: 90 },
  gear_occult_amulet: {
    maxDurability: 200,
    materialId: 'emerald_crystal',
    materialQty: 1,
    baseRepairGold: 125,
    isObsidianLabel: true,
  },
  gear_shadow_emerald_amulet: {
    maxDurability: 210,
    materialId: 'emerald_crystal',
    materialQty: 1,
    baseRepairGold: 130,
    isObsidianLabel: true,
  },
  // Paper-Doll Modular Headgear, Boots, Gloves & Weapons
  hat_straw: { maxDurability: 90, materialId: 'wood', materialQty: 2, baseRepairGold: 25 },
  hat_iron_helm: { maxDurability: 145, materialId: 'bar_iron', materialQty: 1, baseRepairGold: 65 },
  hat_witch: { maxDurability: 170, materialId: 'emerald_crystal', materialQty: 1, baseRepairGold: 95 },
  hat_crown: { maxDurability: 260, materialId: 'bar_gold', materialQty: 1, baseRepairGold: 150 },
  boots_leather: { maxDurability: 95, materialId: 'wood', materialQty: 2, baseRepairGold: 30 },
  boots_ranger: { maxDurability: 145, materialId: 'bar_copper', materialQty: 1, baseRepairGold: 60 },
  boots_steel: { maxDurability: 210, materialId: 'bar_iron', materialQty: 2, baseRepairGold: 110 },
  boots_mystic: { maxDurability: 185, materialId: 'emerald_crystal', materialQty: 1, baseRepairGold: 105 },
  gloves_leather: { maxDurability: 95, materialId: 'wood', materialQty: 2, baseRepairGold: 28 },
  gloves_archer: { maxDurability: 140, materialId: 'bar_copper', materialQty: 1, baseRepairGold: 58 },
  gloves_iron: { maxDurability: 205, materialId: 'bar_iron', materialQty: 2, baseRepairGold: 105 },
  gloves_noble: { maxDurability: 165, materialId: 'bar_gold', materialQty: 1, baseRepairGold: 85 },
  weapon_oak_bow: { maxDurability: 140, materialId: 'wood', materialQty: 4, baseRepairGold: 65 },
  weapon_mystic_staff: { maxDurability: 195, materialId: 'emerald_crystal', materialQty: 1, baseRepairGold: 120 },
  weapon_runic_sword: { maxDurability: 260, materialId: 'bar_gold', materialQty: 1, baseRepairGold: 165 },
  weapon_obsidian_axe: {
    maxDurability: 270,
    materialId: 'emerald_crystal',
    materialQty: 1,
    baseRepairGold: 175,
    isObsidianLabel: true,
  },
};

export const UPGRADABLE_TOOL_SET = new Set<ItemId>([
  'hoe',
  'watering_can',
  'axe',
  'iron_pickaxe',
  'scythe',
  'rusty_sword',
]);

export function isDurableItem(itemId: ItemId | null): itemId is ItemId {
  if (!itemId) return false;
  return UPGRADABLE_TOOL_SET.has(itemId) || Boolean(UNIVERSAL_DURABILITY_CATALOG[itemId]);
}

export function getItemMaxDurability(itemId: ItemId, toolLevel = 1): number {
  if (UPGRADABLE_TOOL_SET.has(itemId)) {
    return getToolMaxDurability(toolLevel);
  }
  return UNIVERSAL_DURABILITY_CATALOG[itemId]?.maxDurability ?? 100;
}

export interface ItemRepairRecipe {
  gold: number;
  materialId: ItemId;
  materialQty: number;
  isObsidianLabel?: boolean;
}

export function getItemRepairRecipe(
  itemId: ItemId,
  currentDurability: number,
  maxDurability: number,
  toolLevel = 1
): ItemRepairRecipe | null {
  if (currentDurability >= maxDurability) return null;
  const missingRatio = Math.max(0.2, (maxDurability - currentDurability) / Math.max(1, maxDurability));

  if (UPGRADABLE_TOOL_SET.has(itemId)) {
    const lv = Math.max(1, Math.min(6, toolLevel));
    const gold = getToolRepairCost(lv, currentDurability, maxDurability);
    if (lv === 1) return { gold, materialId: 'wood', materialQty: 2 };
    if (lv === 2) return { gold, materialId: 'stone', materialQty: 2 };
    if (lv === 3) return { gold, materialId: 'bar_copper', materialQty: 2 };
    if (lv === 4) return { gold, materialId: 'bar_iron', materialQty: 2 };
    if (lv === 5) return { gold, materialId: 'bar_gold', materialQty: 2 };
    return { gold, materialId: 'mist_essence', materialQty: 2, isObsidianLabel: true };
  }

  const spec = UNIVERSAL_DURABILITY_CATALOG[itemId];
  if (!spec) return null;
  return {
    gold: Math.max(10, Math.round(spec.baseRepairGold * missingRatio)),
    materialId: spec.materialId,
    materialQty: Math.max(1, Math.ceil(spec.materialQty * (missingRatio >= 0.7 ? 1 : 0.6))),
    isObsidianLabel: spec.isObsidianLabel,
  };
}

export function computeEquipmentBonuses(
  loadout: EquipmentLoadout,
  outfitId: string = 'farm_default',
  gearDurability?: Record<string, number>,
  toolDurability?: Record<string, number>
): ComputedEquipmentBonuses {
  let attack = 0;
  let defense = 0;
  let maxHpBonus = 0;
  let speedBonusPct = 0;
  let luckWisdomBonus = 0;

  const items: Array<ItemId | null> = [
    loadout.helmet,
    loadout.armor,
    loadout.gloves ?? null,
    loadout.boots,
    loadout.weapon,
    loadout.amulet,
  ];
  for (const id of items) {
    if (!id) continue;
    // Broken gear (durability <= 0) grants ZERO bonuses until repaired at Helena's Forge!
    if (id === 'rusty_sword' && toolDurability && (toolDurability.rusty_sword ?? 1) <= 0) {
      continue;
    }
    if (gearDurability && id in gearDurability && (gearDurability[id] ?? 1) <= 0) {
      continue;
    }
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
  | 'clinic'
  | 'engineer'
  | 'petshop'
  | 'museum'
  | 'arcade'
  | 'shipyard'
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
  /** Normalized % coordinates over 16:9 Full HD world_map.jpg (v4.0) */
  xPct: number;
  yPct: number;
  lockedExpansionKey?: ExpansionKey;
  names: Record<Language, string>;
  subtitles: Record<Language, string>;
}

/**
 * Bilingual World Map 4.0 markers accurately aligned to public/assets/ui/world_map.jpg (1920x1080)
 * covering every Valley landmark, shop district, dungeon, shipyard, and expansion gate.
 */
export const WORLD_MAP_MARKERS: readonly WorldMapMarkerDef[] = [
  {
    id: 'waterfall',
    xPct: 37,
    yPct: 16,
    names: { 'pt-BR': 'Cachoeira & Nascente', en: 'Waterfall & River Source' },
    subtitles: {
      'pt-BR': 'Nascente do Rio · Pesca Rara, Baú Secreto & Mirante',
      en: 'River Source · Rare Fishing, Secret Chest & Overlook',
    },
  },
  {
    id: 'sanctuaryGate',
    xPct: 55,
    yPct: 15,
    lockedExpansionKey: 'sanctuaryGate',
    names: { 'pt-BR': 'Santuário da Bruma', en: 'Sanctuary of Mist' },
    subtitles: {
      'pt-BR': 'Selado · Cartas Lendárias ou Expansão',
      en: 'Sealed · Legend Cards or Expansion',
    },
  },
  {
    id: 'church',
    xPct: 71,
    yPct: 17,
    names: { 'pt-BR': 'Igreja & Catacumbas', en: 'Church & Catacombs' },
    subtitles: {
      'pt-BR': 'Capela Antiga, Cemitério, Cripta & Catacumbas',
      en: 'Ancient Chapel, Graveyard, Crypt & Catacombs',
    },
  },
  {
    id: 'museum',
    xPct: 65,
    yPct: 26,
    names: { 'pt-BR': 'Museu de Cinzaverde', en: 'Cinzaverde Museum' },
    subtitles: {
      'pt-BR': 'Doação de Relíquias, Peixes Raros & Fósseis',
      en: 'Donate Relics, Rare Fish & Fossils',
    },
  },
  {
    id: 'mines',
    xPct: 21,
    yPct: 25,
    names: { 'pt-BR': 'Minas (5 Andares)', en: 'Mines (5 Floors)' },
    subtitles: {
      'pt-BR': '5 Andares · Cobre, Ferro, Ouro, Cristais & Slimes',
      en: '5 Floors · Copper, Iron, Gold, Crystals & Slimes',
    },
  },
  {
    id: 'woods',
    xPct: 31,
    yPct: 33,
    names: { 'pt-BR': 'Bosque dos Sussurros', en: 'Whispering Woods' },
    subtitles: {
      'pt-BR': 'Árvores Densas, Menires & Boticário Dr. Silas',
      en: "Dense Forest, Menhirs & Dr. Silas's Apothecary",
    },
  },
  {
    id: 'quarry',
    xPct: 86,
    yPct: 29,
    names: { 'pt-BR': 'Pedreira do Norte', en: 'Northern Quarry' },
    subtitles: {
      'pt-BR': 'Mármore, Mineração Pacífica & Lago Alpino',
      en: 'Marble, Safe Ore Mining & Alpine Lake',
    },
  },
  {
    id: 'farm',
    xPct: 14,
    yPct: 50,
    names: { 'pt-BR': 'Fazenda Raiz-Funda', en: 'Deep-Root Farm' },
    subtitles: {
      'pt-BR': 'Sua Casa Reformável, Lavouras, Estufa & Animais',
      en: 'Your Farmhouse, Crops, Greenhouse & Livestock',
    },
  },
  {
    id: 'shipyard',
    xPct: 28,
    yPct: 64,
    names: { 'pt-BR': 'Estaleiro do Rio', en: 'River Shipyard' },
    subtitles: {
      'pt-BR': 'Barco Navegável (Cachoeira → Fazenda → Mar)',
      en: 'Navigable Boat (Waterfall → Farm → Sea)',
    },
  },
  {
    id: 'square',
    xPct: 45,
    yPct: 45,
    names: { 'pt-BR': 'Praça Central', en: 'Central Square' },
    subtitles: {
      'pt-BR': 'Prefeitura, Loja Geral, Forja, Padaria, Alfaiataria & Taberna',
      en: 'Town Hall, General Store, Forge, Bakery, Tailor & Tavern',
    },
  },
  {
    id: 'engineer',
    xPct: 38,
    yPct: 54,
    names: { 'pt-BR': 'Oficina do Eng. Marcos', en: "Eng. Marcos's Workshop" },
    subtitles: {
      'pt-BR': 'Reforma da Casa, Construções & Projetos do Vale',
      en: 'House Upgrade, Farm Builds & Valley Projects',
    },
  },
  {
    id: 'petshop',
    xPct: 52,
    yPct: 37,
    names: { 'pt-BR': 'Loja de Pets', en: 'Pet Shop' },
    subtitles: {
      'pt-BR': 'Adoção de Cachorro, Gato & Papagaio',
      en: 'Adopt Dog, Cat & Parrot Companions',
    },
  },
  {
    id: 'clinic',
    xPct: 58,
    yPct: 46,
    names: { 'pt-BR': 'Clínica do Dr. Zenon Arquimedes', en: "Dr. Zenon Arquimedes's Clinic" },
    subtitles: {
      'pt-BR': 'Dr. Zenon Arquimedes & Enfermeira Josélia · Tônicos & Cura',
      en: 'Dr. Zenon Arquimedes & Nurse Josélia · Tonics & Healing',
    },
  },
  {
    id: 'arcade',
    xPct: 50,
    yPct: 55,
    names: { 'pt-BR': 'Fliperama', en: 'Arcade' },
    subtitles: {
      'pt-BR': 'Máquina de Garra (20 Pelúcias) & Minigames Retrô',
      en: 'Claw Machine (20 Plushies) & Retro Minigames',
    },
  },
  {
    id: 'sewers',
    xPct: 64,
    yPct: 61,
    names: { 'pt-BR': 'Bueiro dos Esgotos', en: 'Sewer Entrance' },
    subtitles: {
      'pt-BR': 'Galerias Subterrâneas & Mercador das Sombras',
      en: 'Underground Sewers & Shadow Merchant',
    },
  },
  {
    id: 'swamp',
    xPct: 82,
    yPct: 67,
    names: { 'pt-BR': 'Pântano da Bruma · Bruxa Vespera', en: 'Mist Swamp · Witch Vespera' },
    subtitles: {
      'pt-BR': 'Cabana da Bruxa Vespera, Cogumelos & Fauna do Brejo',
      en: "Witch Vespera's Cabin, Swamp Mushrooms & Marsh Fauna",
    },
  },
  {
    id: 'beach',
    xPct: 52,
    yPct: 83,
    names: { 'pt-BR': 'Cais & Farol', en: 'Pier & Lighthouse' },
    subtitles: {
      'pt-BR': 'Foz do Rio, Pesca Costeira, Loja da Sofia & Farol',
      en: "River Mouth, Coastal Fishing, Sofia's Shop & Lighthouse",
    },
  },
  {
    id: 'capitalBridge',
    xPct: 88,
    yPct: 46,
    lockedExpansionKey: 'capitalBridge',
    names: { 'pt-BR': 'Ponte da Capital', en: 'Capital Bridge' },
    subtitles: {
      'pt-BR': 'Estrada Leste · Expansão',
      en: 'Eastern Road · Expansion',
    },
  },
  {
    id: 'mistIsland',
    xPct: 16,
    yPct: 82,
    lockedExpansionKey: 'mistIsland',
    names: { 'pt-BR': 'Ilha da Neblina', en: 'Mist Island' },
    subtitles: {
      'pt-BR': 'Rota Marítima · Expansão',
      en: 'Sea Route · Expansion',
    },
  },
];

export function resolveWorldMapRegion(mapId: MapId): WorldMapRegionId {
  switch (mapId) {
    case 'farm':
    case 'house':
    case 'interior_greenhouse':
      return 'farm';
    case 'interior_clinic':
      return 'clinic';
    case 'interior_engineer':
      return 'engineer';
    case 'interior_petshop':
      return 'petshop';
    case 'interior_museum':
      return 'museum';
    case 'interior_arcade':
      return 'arcade';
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
    case 'interior_casa_vasconcelos':
    case 'interior_casa_fernandes':
      return 'square';
    case 'church':
    case 'interior_church':
    case 'interior_casa_alencar':
    case 'interior_casa_ferraz':
    case 'graveyard':
    case 'catacombs':
      return 'church';
    case 'quarry':
      return 'quarry';
    case 'gym':
    case 'interior_gym':
    case 'interior_evangelical_church':
    case 'interior_casa_nogueira':
      return 'clinic';
    case 'interior_cult_hall':
      return 'square';
    case 'beach':
    case 'interior_beach':
    case 'interior_casa_moreira':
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
