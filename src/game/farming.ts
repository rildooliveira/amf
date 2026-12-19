import { AssetKey } from '../assetManager';
import { ECONOMY_DATA } from '../data/economy';
import { PLUSHIE_CATALOG, type PlushieItemId } from '../data/plushies';
import {
  Direction,
  InventorySlotSnapshot,
  Language,
  PlacedSprinkler,
  Rect,
  ShippedItemEntry,
  SprinklerTier,
  ToolLevel,
  WORLD,
} from './config';

export type CropId =
  | 'mist_turnip'
  | 'golden_wheat'
  | 'ash_fennel'
  | 'wall_strawberry'
  | 'eternal_pact_flower'
  | 'forbidden_mist';

export type ItemKind =
  | 'tool'
  | 'seed'
  | 'crop'
  | 'food'
  | 'processed'
  | 'fertilizer'
  | 'bait'
  | 'fish'
  | 'forage'
  | 'ore'
  | 'drop'
  | 'gear'
  | 'plushie';

export type FertilizerType = 'none' | 'organic' | 'corrosive';

export type ItemId =
  | 'hoe'
  | 'watering_can'
  | 'axe'
  | 'fishing_rod_basic'
  | 'fishing_rod_fiber'
  | 'iron_pickaxe'
  | 'rusty_sword'
  | 'bait_mist'
  | 'seed_mist_turnip'
  | 'seed_golden_wheat'
  | 'seed_ash_fennel'
  | 'seed_wall_strawberry'
  | 'seed_eternal_pact_flower'
  | 'crop_mist_turnip'
  | 'crop_golden_wheat'
  | 'crop_ash_fennel'
  | 'crop_wall_strawberry'
  | 'crop_eternal_pact_flower'
  | 'proc_golden_flour'
  | 'food_clara_bread'
  | 'food_strawberry_jam'
  | 'fert_organic_bio'
  | 'fert_corrosive_silas'
  | 'fish_needle'
  | 'fish_catfish'
  | 'fish_ghost_salmon'
  | 'wood'
  | 'hardwood'
  | 'phosphor_mushroom'
  | 'rare_herb'
  | 'stone'
  | 'copper_ore'
  | 'iron_ore'
  | 'gold_ore'
  | 'mist_quartz'
  | 'emerald_crystal'
  | 'mist_essence'
  | 'shadow_wing'
  | 'ancient_bone'
  | 'gear_sword_iron'
  | 'gear_sword_mist'
  | 'gear_helmet_iron'
  | 'gear_armor_plate'
  | 'gear_boots_iron'
  | 'gear_amulet_mist'
  // Stage 11B-1: 4 Wild Harvestable Flowers
  | 'flower_lirio_bruma'
  | 'flower_dente_ouro'
  | 'flower_lavanda_cinza'
  | 'flower_rosa_noturna'
  // Stage 11B-1: 3 Fireplace Home Cooking Dishes
  | 'food_turnip_soup'
  | 'food_flower_tea'
  | 'food_fish_stew'
  // Stage 11B-1: 7 Farm Livestock Products
  | 'animal_egg'
  | 'animal_duck_egg'
  | 'animal_duck_feather'
  | 'animal_milk'
  | 'animal_goat_milk'
  | 'animal_wool'
  | 'animal_mist_truffle'
  // Stage 11B-2: Automation, 4 Farm Tools, Smelting Bars, Honey, Animal Processing, Relics & Expanded Arsenal
  | 'sprinkler_basic'
  | 'sprinkler_quality'
  | 'sprinkler_mist'
  | 'scythe'
  | 'milk_pail'
  | 'shears'
  | 'shovel'
  | 'bar_copper'
  | 'bar_iron'
  | 'bar_gold'
  | 'honey_wild'
  | 'honey_mist'
  | 'proc_mayonnaise'
  | 'proc_artisan_cheese'
  | 'proc_fine_fabric'
  | 'hay_bundle'
  | 'pet_food'
  | 'ancient_relic'
  | 'mine_bomb'
  | 'gear_magnet_ring'
  | 'gear_war_hammer'
  | 'gear_mist_staff'
  // Stage 11B-3: Tavern Menu, Mist Lotus & Farm Warp Totem
  | 'food_barley_cider'
  | 'food_lantern_soup'
  | 'food_mist_coffee'
  | 'food_mist_cocktail'
  | 'flower_mist_lotus'
  | 'farm_warp_totem'
  | 'gear_lucky_ring'
  // Stage 2A: Harvestable Berry Bushes & Fruit Trees
  | 'forage_wild_berries'
  | 'forage_pinecone'
  | 'forage_apple'
  // Stage 2B: Medical Clinic Tonics & 20 Claw Machine Collectible Plushies
  | 'tonic_energy_clinic'
  | 'elixir_vigor_clinic'
  // Stage 2C: Mist Swamp Mushroom & Witch Vespera Magic Potions
  | 'forage_swamp_mushroom'
  | 'potion_swamp_vigor'
  | 'potion_mist_clarity'
  // Stage 3B: Deep Mine Relics, Crystal Bar, Artisan Goods & Placeable Automation Machines
  | 'relic_fossil_bruma'
  | 'relic_sol_antigo'
  | 'bar_crystal'
  | 'food_artisan_jam'
  | 'food_royal_mead'
  | 'machine_ore_furnace'
  | 'machine_auto_sprinkler'
  | 'machine_cheese_jam_press'
  | 'machine_mead_barrel'
  // Phase 3C: 6 New Kitchen Dishes (paired with proc_artisan_cheese & food_royal_mead) & 8 Biome Fish
  | 'food_sopa_cogumelos'
  | 'food_torta_frutas'
  | 'food_maca_mel'
  | 'food_bolo_pinha'
  | 'food_peixe_grelhado'
  | 'food_cha_bruma'
  | 'fish_truta_cachoeira'
  | 'fish_carpa_dourada'
  | 'fish_salmao_real'
  | 'fish_esturjao_antigo'
  | 'fish_bagre_pantano'
  | 'fish_enguia_luminosa'
  | 'fish_cavala_mar'
  | 'fish_peixe_lua_bruma'
  // Gameplay/Narrative/Tools/HD Scenes Overhaul: Quarry & Shadow Merchant Contraband
  | 'coal'
  | 'marble_block'
  | 'shadow_potion'
  | 'seed_forbidden_mist'
  | 'crop_forbidden_mist'
  | 'clandestine_relic'
  | 'unlock_scroll'
  | 'gear_shadow_blade'
  | 'gear_occult_amulet'
  // Catalog Integration: New Weapons, Outfits/Armors, Hats, Winged Boots & Shadow Emerald Amulet
  | 'gear_forest_bow'
  | 'gear_solar_sword'
  | 'gear_leather_tunic'
  | 'gear_gothic_coat'
  | 'gear_crystal_armor'
  | 'gear_royal_gala'
  | 'gear_straw_hat'
  | 'gear_witch_hat'
  | 'gear_winged_boots'
  | 'gear_shadow_emerald_amulet'
  // Paper-Doll Modular Gear (Headgear, Boots, Gloves & Weapons)
  | 'hat_straw'
  | 'hat_iron_helm'
  | 'hat_witch'
  | 'hat_crown'
  | 'boots_leather'
  | 'boots_ranger'
  | 'boots_steel'
  | 'boots_mystic'
  | 'gloves_leather'
  | 'gloves_archer'
  | 'gloves_iron'
  | 'gloves_noble'
  | 'weapon_oak_bow'
  | 'weapon_mystic_staff'
  | 'weapon_runic_sword'
  | 'weapon_obsidian_axe'
  | 'engagement_amulet'
  // Hunting Meats & Hunter's Roast
  | 'meat_poultry'
  | 'meat_beef'
  | 'meat_pork'
  | 'meat_game'
  | 'food_assado_cacador'
  | 'valdir_pamphlet'
  // Bloco 1: 4-Stage Tree Seeds (grow daily without watering)
  | 'seed_tree_common'
  | 'seed_tree_fruit'
  // Buyable/Craftable Placeable Farm Stations & Campfire
  | 'machine_stone_mill'
  | 'machine_rustic_oven'
  | 'machine_alchemy_bench'
  | 'machine_smelting_furnace'
  | 'machine_campfire'
  // Expanded Cooking Recipes (Soups, Breads, Teas, Roasts & Energy Dishes)
  | 'food_caldo_abobora_nabo'
  | 'food_pao_alho_ervas'
  | 'food_pao_mel_dourado'
  | 'food_cha_lavanda'
  | 'food_cha_frutas_quente'
  | 'food_espetinho_fogueira'
  | 'food_prato_mineiro'
  | PlushieItemId;

/** Backward-compatible alias used by icons/hotbar */
export type HotbarItemId = ItemId;

export interface ShopCatalogEntry {
  itemId: ItemId;
  price: number;
}

export const SHOP_BUY_CATALOG: ShopCatalogEntry[] = [
  { itemId: 'seed_mist_turnip', price: 20 },
  { itemId: 'seed_golden_wheat', price: 30 },
  { itemId: 'seed_ash_fennel', price: 40 },
  { itemId: 'seed_wall_strawberry', price: 60 },
  { itemId: 'food_clara_bread', price: 310 },
];

export function isGiftableItem(kind: ItemKind | null): boolean {
  return (
    kind === 'crop' ||
    kind === 'food' ||
    kind === 'processed' ||
    kind === 'fish' ||
    kind === 'forage' ||
    kind === 'ore' ||
    kind === 'plushie'
  );
}

export function isEdibleItem(kind: ItemKind | null): boolean {
  return kind === 'crop' || kind === 'food' || kind === 'fish' || kind === 'forage';
}

export function isSellableGoodsKind(kind: ItemKind | null): boolean {
  return (
    kind === 'crop' ||
    kind === 'processed' ||
    kind === 'food' ||
    kind === 'fertilizer' ||
    kind === 'fish' ||
    kind === 'forage' ||
    kind === 'ore' ||
    kind === 'drop' ||
    kind === 'gear' ||
    kind === 'plushie'
  );
}

export interface CropDefinition {
  id: CropId;
  seedItemId: ItemId;
  cropItemId: ItemId;
  assetKey?: AssetKey;
  seedCost: number;
  sellPrice: number;
  energyRestore: number;
  harvestYield: number;
  daysToMature: number;
  regrowDays: number | null;
  names: Record<Language, string>;
  seedNames: Record<Language, string>;
  hasMatureGlow: boolean;
}

export interface ItemDefinition {
  id: ItemId;
  kind: ItemKind;
  cropId?: CropId;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  sellPrice: number | null;
  energyRestore: number | null;
  weight?: number; // Unit weight in kg
  fertilizerType?: 'organic' | 'corrosive';
  growthBonusDays?: number;
}

export const ENERGY_CONFIG = {
  MAX: 100,
  TILL_COST: 4,
  WATER_COST: 2,
  HARVEST_COST: 0,
} as const;

export type BackpackTier = 1 | 2 | 3 | 4;

export const BACKPACK_TIER_SLOTS: Record<BackpackTier, number> = {
  1: 12,
  2: 18,
  3: 24,
  4: 36,
};

export const INVENTORY_SIZE = 12;
export const HOTBAR_SIZE = 6;
export const CHEST_SIZE = 36;

export const CROP_CATALOG: Record<CropId, CropDefinition> = {
  mist_turnip: {
    id: 'mist_turnip',
    seedItemId: 'seed_mist_turnip',
    cropItemId: 'crop_mist_turnip',
    assetKey: 'cropMistTurnip',
    seedCost: 20,
    sellPrice: 45,
    energyRestore: 25,
    harvestYield: 1,
    daysToMature: 3,
    regrowDays: null,
    names: {
      'pt-BR': 'Nabo da Bruma',
      en: 'Mist-Turnip',
    },
    seedNames: {
      'pt-BR': 'Semente: Nabo da Bruma',
      en: 'Mist-Turnip Seed',
    },
    hasMatureGlow: true,
  },
  golden_wheat: {
    id: 'golden_wheat',
    seedItemId: 'seed_golden_wheat',
    cropItemId: 'crop_golden_wheat',
    assetKey: 'cropGoldenWheat',
    seedCost: 30,
    sellPrice: 55,
    energyRestore: 15,
    harvestYield: 1,
    daysToMature: 4,
    regrowDays: null,
    names: {
      'pt-BR': 'Trigo Dourado',
      en: 'Golden Wheat',
    },
    seedNames: {
      'pt-BR': 'Semente: Trigo Dourado',
      en: 'Golden Wheat Seed',
    },
    hasMatureGlow: false,
  },
  ash_fennel: {
    id: 'ash_fennel',
    seedItemId: 'seed_ash_fennel',
    cropItemId: 'crop_ash_fennel',
    assetKey: 'cropAshFennel',
    seedCost: 40,
    sellPrice: 65,
    energyRestore: 30,
    harvestYield: 1,
    daysToMature: 3,
    regrowDays: 3,
    names: {
      'pt-BR': 'Erva-Doce de Cinza',
      en: 'Ash-Fennel',
    },
    seedNames: {
      'pt-BR': 'Semente: Erva-Doce de Cinza',
      en: 'Ash-Fennel Seed',
    },
    hasMatureGlow: false,
  },
  wall_strawberry: {
    id: 'wall_strawberry',
    seedItemId: 'seed_wall_strawberry',
    cropItemId: 'crop_wall_strawberry',
    assetKey: 'cropWallStrawberry',
    seedCost: 60,
    sellPrice: 115,
    energyRestore: 40,
    harvestYield: 1,
    daysToMature: 4,
    regrowDays: 4,
    names: {
      'pt-BR': 'Morango de Muro',
      en: 'Wall-Strawberry',
    },
    seedNames: {
      'pt-BR': 'Semente: Morango de Muro',
      en: 'Wall-Strawberry Seed',
    },
    hasMatureGlow: false,
  },
  eternal_pact_flower: {
    id: 'eternal_pact_flower',
    seedItemId: 'seed_eternal_pact_flower',
    cropItemId: 'crop_eternal_pact_flower',
    seedCost: 350,
    sellPrice: 1200,
    energyRestore: 80,
    harvestYield: 1,
    daysToMature: 8,
    regrowDays: null,
    names: {
      'pt-BR': 'Flor do Pacto Eterno',
      en: 'Eternal Pact Flower',
    },
    seedNames: {
      'pt-BR': 'Semente: Flor do Pacto Eterno',
      en: 'Eternal Pact Flower Seed',
    },
    hasMatureGlow: true,
  },
  forbidden_mist: {
    id: 'forbidden_mist',
    seedItemId: 'seed_forbidden_mist',
    cropItemId: 'crop_forbidden_mist',
    seedCost: 190,
    sellPrice: 440,
    energyRestore: 55,
    harvestYield: 1,
    daysToMature: 6,
    regrowDays: null,
    names: {
      'pt-BR': 'Flor Proibida da Bruma',
      en: 'Forbidden Mist Bloom',
    },
    seedNames: {
      'pt-BR': 'Semente Proibida da Bruma',
      en: 'Forbidden Mist Seed',
    },
    hasMatureGlow: true,
  },
};

export const ITEM_CATALOG: Record<ItemId, ItemDefinition> = {
  hoe: {
    id: 'hoe',
    kind: 'tool',
    names: { 'pt-BR': 'Enxada', en: 'Hoe' },
    descriptions: {
      'pt-BR': 'Ferramenta de ferro forjado para arar a terra da Fazenda Raiz-Funda. Consome 4 de energia.',
      en: 'Forged iron tool for tilling fertile plots on Deep-Root Farm. Costs 4 energy.',
    },
    sellPrice: null,
    energyRestore: null,
  },
  watering_can: {
    id: 'watering_can',
    kind: 'tool',
    names: { 'pt-BR': 'Regador', en: 'Watering Can' },
    descriptions: {
      'pt-BR': 'Umedece o solo arado para que as sementes cresçam ao amanhecer. Consome 2 de energia.',
      en: 'Waters tilled soil so planted crops grow overnight. Costs 2 energy.',
    },
    sellPrice: null,
    energyRestore: null,
  },
  seed_mist_turnip: {
    id: 'seed_mist_turnip',
    kind: 'seed',
    cropId: 'mist_turnip',
    names: { 'pt-BR': 'Semente: Nabo da Bruma', en: 'Mist-Turnip Seed' },
    descriptions: {
      'pt-BR': 'Amadurece em 3 dias. Raiz luminosa apreciada pela névoa da fazenda.',
      en: 'Matures in 3 days. A luminous root nourished by farm mist.',
    },
    sellPrice: 10,
    energyRestore: null,
  },
  seed_golden_wheat: {
    id: 'seed_golden_wheat',
    kind: 'seed',
    cropId: 'golden_wheat',
    names: { 'pt-BR': 'Semente: Trigo Dourado', en: 'Golden Wheat Seed' },
    descriptions: {
      'pt-BR': 'Amadurece em 4 dias. Excelente valor agregado no Moinho e no Forno.',
      en: 'Matures in 4 days. High value-add when milled into flour or baked.',
    },
    sellPrice: 15,
    energyRestore: null,
  },
  seed_ash_fennel: {
    id: 'seed_ash_fennel',
    kind: 'seed',
    cropId: 'ash_fennel',
    names: { 'pt-BR': 'Semente: Erva-Doce de Cinza', en: 'Ash-Fennel Seed' },
    descriptions: {
      'pt-BR': 'Amadurece em 3 dias e rebrota a cada 3 dias após colhida.',
      en: 'Matures in 3 days and regrows every 3 days after harvest.',
    },
    sellPrice: 20,
    energyRestore: null,
  },
  seed_wall_strawberry: {
    id: 'seed_wall_strawberry',
    kind: 'seed',
    cropId: 'wall_strawberry',
    names: { 'pt-BR': 'Semente: Morango de Muro', en: 'Wall-Strawberry Seed' },
    descriptions: {
      'pt-BR': 'Amadurece em 4 dias e rebrota a cada 4 dias, rendendo frutos rubi valiosos.',
      en: 'Matures in 4 days and regrows every 4 days into prized ruby berries.',
    },
    sellPrice: 30,
    energyRestore: null,
  },
  crop_mist_turnip: {
    id: 'crop_mist_turnip',
    kind: 'crop',
    cropId: 'mist_turnip',
    names: { 'pt-BR': 'Nabo da Bruma', en: 'Mist-Turnip' },
    descriptions: {
      'pt-BR': 'Raiz tenra com suave brilho esmeralda. Pode ser consumida para recuperar energia ou vendida na Caixa de Embarque.',
      en: 'Tender root with a gentle emerald sheen. Eat to restore energy or place in the Shipping Box to sell.',
    },
    sellPrice: 45,
    energyRestore: 25,
  },
  crop_golden_wheat: {
    id: 'crop_golden_wheat',
    kind: 'crop',
    cropId: 'golden_wheat',
    names: { 'pt-BR': 'Trigo Dourado', en: 'Golden Wheat' },
    descriptions: {
      'pt-BR': 'Espigas aromáticas colhidas sob o sol suave. Rende ótimo valor no Moinho e no Forno ou na Caixa de Embarque.',
      en: 'Aromatic golden sheaves. Great value when milled and baked or shipped for gold.',
    },
    sellPrice: 55,
    energyRestore: 15,
  },
  crop_ash_fennel: {
    id: 'crop_ash_fennel',
    kind: 'crop',
    cropId: 'ash_fennel',
    names: { 'pt-BR': 'Erva-Doce de Cinza', en: 'Ash-Fennel' },
    descriptions: {
      'pt-BR': 'Bulbo prateado e perfumado. Restaura bastante energia ou rende bom ouro no embarque.',
      en: 'Silvery fragrant fennel bulb. Restores generous energy or sells well in the Shipping Box.',
    },
    sellPrice: 65,
    energyRestore: 30,
  },
  crop_wall_strawberry: {
    id: 'crop_wall_strawberry',
    kind: 'crop',
    cropId: 'wall_strawberry',
    names: { 'pt-BR': 'Morango de Muro', en: 'Wall-Strawberry' },
    descriptions: {
      'pt-BR': 'Fruto rubi doce e revigorante que cresce junto a muros antigos. Excelente fonte de energia e lucro.',
      en: 'Sweet, restorative ruby berry prized across Ashgreen. Excellent energy boost and market value.',
    },
    sellPrice: 115,
    energyRestore: 40,
  },
  fishing_rod_basic: {
    id: 'fishing_rod_basic',
    kind: 'tool',
    names: { 'pt-BR': 'Vara de Pescar Básica', en: 'Basic Fishing Rod' },
    descriptions: {
      'pt-BR': 'Vara de bambu envernizado vendida no Cais por Sofia Maré-Alta. Pronta para pescar nas águas da bruma.',
      en: 'Varnished bamboo rod sold by Sofia High-Tide at the Pier. Ready for fishing misty coastal waters.',
    },
    sellPrice: null,
    energyRestore: null,
  },
  fishing_rod_fiber: {
    id: 'fishing_rod_fiber',
    kind: 'tool',
    names: { 'pt-BR': 'Vara de Fibra', en: 'Fiberglass Rod' },
    descriptions: {
      'pt-BR': 'Vara reforçada com carretilha de latão compatível com Iscas de Névoa para peixes raros do Cais.',
      en: 'Reinforced rod with brass reel compatible with Mist Bait for rare Pier catches.',
    },
    sellPrice: null,
    energyRestore: null,
  },
  bait_mist: {
    id: 'bait_mist',
    kind: 'bait',
    names: { 'pt-BR': 'Isca de Névoa', en: 'Mist Bait' },
    descriptions: {
      'pt-BR': 'Isca aromática com brilho esmeralda sutil que atrai peixes das águas profundas do Cais.',
      en: 'Fragrant bait with a faint emerald shimmer that lures deep-water fish at the Pier.',
    },
    sellPrice: 10,
    energyRestore: null,
  },
  proc_golden_flour: ECONOMY_DATA.processedItems[0],
  food_clara_bread: ECONOMY_DATA.processedItems[1],
  food_strawberry_jam: ECONOMY_DATA.processedItems[2],
  fert_organic_bio: ECONOMY_DATA.processedItems[3],
  fert_corrosive_silas: ECONOMY_DATA.processedItems[4],
  axe: {
    id: 'axe',
    kind: 'tool',
    names: { 'pt-BR': 'Machado de Lenhador', en: 'Woodcutter Axe' },
    descriptions: {
      'pt-BR': 'Ferramenta essencial para cortar árvores na Fazenda e no Bosque, rendendo Madeira (+Botânica).',
      en: 'Essential tool for chopping trees on the Farm and in Whispering Woods for Wood (+Botany).',
    },
    sellPrice: null,
    energyRestore: null,
  },
  iron_pickaxe: {
    id: 'iron_pickaxe',
    kind: 'tool',
    names: { 'pt-BR': 'Picareta de Ferro', en: 'Iron Pickaxe' },
    descriptions: {
      'pt-BR': 'Quebra rochas na Fazenda e nas Catacumbas, extraindo Pedra e minérios raros.',
      en: 'Breaks rocks on the Farm and inside the Catacombs, extracting Stone and rare ores.',
    },
    sellPrice: null,
    energyRestore: null,
  },
  rusty_sword: {
    id: 'rusty_sword',
    kind: 'tool',
    names: { 'pt-BR': 'Espada Enferrujada', en: 'Rusty Sword' },
    descriptions: {
      'pt-BR': 'Lâmina antiga entregue por Gideão. Desfere cortes frontais em tempo real nas Catacumbas.',
      en: 'Ancient blade given by Gideon. Unleashes real-time front slash arcs in the Catacombs.',
    },
    sellPrice: null,
    energyRestore: null,
  },
  seed_eternal_pact_flower: {
    id: 'seed_eternal_pact_flower',
    kind: 'seed',
    cropId: 'eternal_pact_flower',
    names: { 'pt-BR': 'Semente: Flor do Pacto Eterno', en: 'Eternal Pact Flower Seed' },
    descriptions: {
      'pt-BR': 'Semente lendária desbloqueada com 12/12 Cartas. Floresce em 8 dias e vale 1.200 moedas.',
      en: 'Legendary seed unlocked with 12/12 Cards. Blooms in 8 days and sells for 1,200 gold.',
    },
    sellPrice: 175,
    energyRestore: null,
  },
  crop_eternal_pact_flower: {
    id: 'crop_eternal_pact_flower',
    kind: 'crop',
    cropId: 'eternal_pact_flower',
    names: { 'pt-BR': 'Flor do Pacto Eterno', en: 'Eternal Pact Flower' },
    descriptions: {
      'pt-BR': 'Pétalas douradas e esmeralda nascidas do pacto completo de Alistair Vane. Vale 1.200 moedas.',
      en: 'Golden-emerald petals born from Alistair Vane’s completed pact. Sells for 1,200 gold.',
    },
    sellPrice: 1200,
    energyRestore: 80,
  },
  fish_needle: {
    id: 'fish_needle',
    kind: 'fish',
    names: { 'pt-BR': 'Peixe-Agulha do Cais', en: 'Pier Needlefish' },
    descriptions: {
      'pt-BR': 'Peixe prateado ágil pescado nos trapiches do Cais da Neblina.',
      en: 'Nimble silver fish caught off the wooden docks of Mist Pier.',
    },
    sellPrice: 65,
    energyRestore: 22,
  },
  fish_catfish: {
    id: 'fish_catfish',
    kind: 'fish',
    names: { 'pt-BR': 'Bagre da Névoa', en: 'Mist Catfish' },
    descriptions: {
      'pt-BR': 'Bagre robusto das águas frias costeiras de Cinzaverde.',
      en: 'Stout catfish from Cinzaverde’s cool misty coastal waters.',
    },
    sellPrice: 110,
    energyRestore: 34,
  },
  fish_ghost_salmon: {
    id: 'fish_ghost_salmon',
    kind: 'fish',
    names: { 'pt-BR': 'Salmão Fantasma da Bruma', en: 'Mist Ghost Salmon' },
    descriptions: {
      'pt-BR': 'Peixe translúcido raro avistado à noite ou no Dia das Sombras. Altíssimo valor.',
      en: 'Rare translucent salmon spotted at night or on Shadow Day. Highly prized.',
    },
    sellPrice: 260,
    energyRestore: 55,
  },
  wood: {
    id: 'wood',
    kind: 'forage',
    names: { 'pt-BR': 'Madeira', en: 'Wood' },
    descriptions: {
      'pt-BR': 'Toras cortadas no vale. Venda por 4 Ouro ou use nas Plantas do Engenheiro Marcos.',
      en: 'Timber chopped across the valley. Sell for 4 Gold or use in Engineer Marcos blueprints.',
    },
    sellPrice: 4,
    energyRestore: null,
  },
  hardwood: {
    id: 'hardwood',
    kind: 'forage',
    names: { 'pt-BR': 'Madeira Nobre', en: 'Hardwood' },
    descriptions: {
      'pt-BR': 'Tora densa colhida no Bosque dos Sussurros. Muito procurada por carpinteiros.',
      en: 'Dense timber gathered in Whispering Woods. Prized by woodworkers.',
    },
    sellPrice: 45,
    energyRestore: null,
  },
  phosphor_mushroom: {
    id: 'phosphor_mushroom',
    kind: 'forage',
    names: { 'pt-BR': 'Cogumelo-Fósforo', en: 'Phosphor Mushroom' },
    descriptions: {
      'pt-BR': 'Cogumelo bioluminescente (#3FE0A0) do Bosque. Restaura energia e vida ou rende ótimo ouro.',
      en: 'Bioluminescent (#3FE0A0) forest mushroom. Restores energy & HP or sells well.',
    },
    sellPrice: 70,
    energyRestore: 32,
  },
  rare_herb: {
    id: 'rare_herb',
    kind: 'forage',
    names: { 'pt-BR': 'Erva Rara', en: 'Rare Herb' },
    descriptions: {
      'pt-BR': 'Folhagem aromática colhida perto dos menires antigos. Excelente para alquimia e vigor.',
      en: 'Aromatic foliage gathered near the ancient menhirs. Prized for alchemy and vitality.',
    },
    sellPrice: 85,
    energyRestore: 28,
  },
  stone: {
    id: 'stone',
    kind: 'ore',
    names: { 'pt-BR': 'Pedra', en: 'Stone' },
    descriptions: {
      'pt-BR': 'Blocos de pedra extraídos com Picareta. Venda por 5 Ouro ou use nas Plantas do Engenheiro Marcos.',
      en: 'Stone mined with a Pickaxe. Sell for 5 Gold or use in Engineer Marcos blueprints.',
    },
    sellPrice: 5,
    energyRestore: null,
  },
  copper_ore: {
    id: 'copper_ore',
    kind: 'ore',
    names: { 'pt-BR': 'Minério de Cobre', en: 'Copper Ore' },
    descriptions: {
      'pt-BR': 'Minério dos andares 1–2 das Minas. Venda por 15 Ouro ou use em Plantas e Ferraria.',
      en: 'Ore mined on Floors 1–2 of the Mines. Sell for 15 Gold or use for Blueprints & Forge.',
    },
    sellPrice: 15,
    energyRestore: null,
  },
  iron_ore: {
    id: 'iron_ore',
    kind: 'ore',
    names: { 'pt-BR': 'Minério de Ferro', en: 'Iron Ore' },
    descriptions: {
      'pt-BR': 'Minério resistente dos andares 2–3 das Minas. Venda por 30 Ouro ou use em reformas e forjas.',
      en: 'Sturdy ore from Floors 2–3 of the Mines. Sell for 30 Gold or use in upgrades & builds.',
    },
    sellPrice: 30,
    energyRestore: null,
  },
  gold_ore: {
    id: 'gold_ore',
    kind: 'ore',
    names: { 'pt-BR': 'Minério de Ouro', en: 'Gold Ore' },
    descriptions: {
      'pt-BR': 'Pepita brilhante dos andares 3–4 das Minas. Venda por 60 Ouro ou forje Ferramentas Mestras.',
      en: 'Gleaming gold ore from Floors 3–4 of the Mines. Sell for 60 Gold or forge Master Tools.',
    },
    sellPrice: 60,
    energyRestore: null,
  },
  mist_quartz: {
    id: 'mist_quartz',
    kind: 'ore',
    names: { 'pt-BR': 'Quartzo da Bruma', en: 'Mist Quartz' },
    descriptions: {
      'pt-BR': 'Cristal opalescente das galerias subterrâneas. Venda por 45 Ouro ou use em receitas místicas.',
      en: 'Opalescent crystal from underground caverns. Sells for 45 Gold or used in mystic crafts.',
    },
    sellPrice: 45,
    energyRestore: null,
  },
  emerald_crystal: {
    id: 'emerald_crystal',
    kind: 'ore',
    names: { 'pt-BR': 'Cristal da Bruma', en: 'Mist Crystal' },
    descriptions: {
      'pt-BR': 'Cristal esmeralda raro dos andares 4–5 das Minas. Venda por 120 Ouro, forje Ferramentas Mestras ou desperte Golens.',
      en: 'Rare emerald crystal from Floors 4–5 of the Mines. Sell for 120 Gold, forge Master Tools, or awaken Golems.',
    },
    sellPrice: 120,
    energyRestore: null,
  },
  mist_essence: {
    id: 'mist_essence',
    kind: 'drop',
    names: { 'pt-BR': 'Essência da Bruma', en: 'Mist Essence' },
    descriptions: {
      'pt-BR': 'Resíduo mágico deixado por Slimes da Névoa nas Catacumbas.',
      en: 'Arcane residue dropped by Mist Slimes in the Catacombs.',
    },
    sellPrice: 55,
    energyRestore: null,
  },
  shadow_wing: {
    id: 'shadow_wing',
    kind: 'drop',
    names: { 'pt-BR': 'Asa Sombria', en: 'Shadow Wing' },
    descriptions: {
      'pt-BR': 'Membrana escura deixada por Morcegos das Catacumbas.',
      en: 'Dark membrane dropped by Catacomb Bats.',
    },
    sellPrice: 85,
    energyRestore: null,
  },
  ancient_bone: {
    id: 'ancient_bone',
    kind: 'drop',
    names: { 'pt-BR': 'Osso Antigo', en: 'Ancient Bone' },
    descriptions: {
      'pt-BR': 'Relíquia deixada por Esqueletos Burocratas nos andares profundos.',
      en: 'Relic dropped by Bureaucrat Skeletons in the deep catacombs.',
    },
    sellPrice: 125,
    energyRestore: null,
  },
  gear_sword_iron: {
    id: 'gear_sword_iron',
    kind: 'gear',
    names: { 'pt-BR': 'Espada de Ferro', en: 'Iron Sword' },
    descriptions: {
      'pt-BR': 'Lâmina temperada por Helena Ferro-Frio (+12 ATQ nas Catacumbas). Equipe na Mochila.',
      en: 'Tempered blade forged by Helena Cold-Iron (+12 ATK in the Catacombs). Equip from your Backpack.',
    },
    sellPrice: 150,
    energyRestore: null,
  },
  gear_sword_mist: {
    id: 'gear_sword_mist',
    kind: 'gear',
    names: { 'pt-BR': 'Espada da Bruma', en: 'Mist Blade' },
    descriptions: {
      'pt-BR': 'Lâmina rúnica infundida em névoa esmeralda (+28 ATQ nas Catacumbas).',
      en: 'Runic blade infused with emerald mist (+28 ATK in the Catacombs).',
    },
    sellPrice: 475,
    energyRestore: null,
  },
  gear_helmet_iron: {
    id: 'gear_helmet_iron',
    kind: 'gear',
    names: { 'pt-BR': 'Elmo de Ferro', en: 'Iron Helmet' },
    descriptions: {
      'pt-BR': 'Elmo reforçado de Cinzaverde (+6 DEF contra monstros das Catacumbas).',
      en: 'Reinforced Cinzaverde helmet (+6 DEF against Catacomb monsters).',
    },
    sellPrice: 125,
    energyRestore: null,
  },
  gear_armor_plate: {
    id: 'gear_armor_plate',
    kind: 'gear',
    names: { 'pt-BR': 'Armadura de Placas', en: 'Plate Armor' },
    descriptions: {
      'pt-BR': 'Couraça de ferro forjado (+14 DEF e +30 HP Máx nas Catacumbas).',
      en: 'Forged iron cuirass (+14 DEF and +30 Max HP in the Catacombs).',
    },
    sellPrice: 275,
    energyRestore: null,
  },
  gear_boots_iron: {
    id: 'gear_boots_iron',
    kind: 'gear',
    names: { 'pt-BR': 'Botas Reforçadas', en: 'Reinforced Boots' },
    descriptions: {
      'pt-BR': 'Botas de couro com biqueira de ferro (+6 DEF e +10% Velocidade de movimento).',
      en: 'Iron-shod leather boots (+6 DEF and +10% Movement Speed).',
    },
    sellPrice: 150,
    energyRestore: null,
  },
  gear_amulet_mist: {
    id: 'gear_amulet_mist',
    kind: 'gear',
    names: { 'pt-BR': 'Amuleto da Bruma', en: 'Mist Amulet' },
    descriptions: {
      'pt-BR': 'Pingente rúnico de proteção (+2 DEF, +10 HP Máx, +2 Sorte e +2 Sabedoria).',
      en: 'Runic protective pendant (+2 DEF, +10 Max HP, +2 Luck & +2 Wisdom).',
    },
    sellPrice: 210,
    energyRestore: null,
  },
  // ===== Stage 11B-1: 4 Harvestable Wild Flowers =====
  flower_lirio_bruma: {
    id: 'flower_lirio_bruma',
    kind: 'forage',
    names: { 'pt-BR': 'Lírio da Bruma', en: 'Mist Lily' },
    descriptions: {
      'pt-BR': 'Flor luminosa que brota na umidade do vale. Vendável, presenteável e usada na Lareira ou Alquimia.',
      en: 'Luminous blossom thriving in valley mist. Sellable, giftable, and used at the Fireplace or Alchemy Bench.',
    },
    sellPrice: 10,
    energyRestore: 12,
  },
  flower_dente_ouro: {
    id: 'flower_dente_ouro',
    kind: 'forage',
    names: { 'pt-BR': 'Dente-de-Ouro', en: 'Golden Dandelion' },
    descriptions: {
      'pt-BR': 'Flor silvestre dourada com aroma adocicado. Ótima para chás na Lareira, alquimia e presentes.',
      en: 'Sweet-scented golden wildflower. Wonderful for Fireplace tea, alchemy, and heartfelt gifts.',
    },
    sellPrice: 8,
    energyRestore: 10,
  },
  flower_lavanda_cinza: {
    id: 'flower_lavanda_cinza',
    kind: 'forage',
    names: { 'pt-BR': 'Lavanda Cinza', en: 'Ash Lavender' },
    descriptions: {
      'pt-BR': 'Ramo aromático de pétalas lilases calmantes. Muito apreciada para chás aromáticos e presentes.',
      en: 'Soothing lilac-petaled sprig prized across Cinzaverde for calming teas and thoughtful gifts.',
    },
    sellPrice: 11,
    energyRestore: 14,
  },
  flower_rosa_noturna: {
    id: 'flower_rosa_noturna',
    kind: 'forage',
    names: { 'pt-BR': 'Rosa Noturna', en: 'Night Rose' },
    descriptions: {
      'pt-BR': 'Rosa rara de pétalas aveludadas que exala perfume ao entardecer. Muito valiosa em chás, alquimia e romance.',
      en: 'Rare velvety rose fragrant at twilight. Prized for teas, alchemy, and romantic gifts.',
    },
    sellPrice: 12,
    energyRestore: 18,
  },
  // ===== Stage 11B-1: 3 Fireplace Home Cooking Dishes =====
  food_turnip_soup: {
    id: 'food_turnip_soup',
    kind: 'food',
    names: { 'pt-BR': 'Sopa de Nabo', en: 'Turnip Soup' },
    descriptions: {
      'pt-BR': 'Caldo fumegante cozido na lareira com Nabos da Bruma. Restaura +60 de Energia.',
      en: 'Steaming hearth-simmered Mist-Turnip broth. Restores +60 Energy.',
    },
    sellPrice: 140,
    energyRestore: 60,
  },
  food_flower_tea: {
    id: 'food_flower_tea',
    kind: 'food',
    names: { 'pt-BR': 'Chá de Flores', en: 'Flower Tea' },
    descriptions: {
      'pt-BR': 'Infusão aromática de Erva-Doce e flores silvestres do vale. Restaura +55 de Energia.',
      en: 'Fragrant infusion of Ash-Fennel and wild valley blossoms. Restores +55 Energy.',
    },
    sellPrice: 130,
    energyRestore: 55,
  },
  food_fish_stew: {
    id: 'food_fish_stew',
    kind: 'food',
    names: { 'pt-BR': 'Ensopado de Peixe', en: 'Fish Stew' },
    descriptions: {
      'pt-BR': 'Prato robusto de peixe fresco e nabo na panela de ferro. Restaura +95 de Energia e concede +10% velocidade temporária!',
      en: 'Hearty iron-pot stew of fresh fish and turnip. Restores +95 Energy and grants +10% movement speed temporarily!',
    },
    sellPrice: 210,
    energyRestore: 95,
  },
  // ===== Stage 11B-1: 7 Farm Animal Products =====
  animal_egg: {
    id: 'animal_egg',
    kind: 'forage',
    names: { 'pt-BR': 'Ovo Caipira', en: 'Farm Egg' },
    descriptions: {
      'pt-BR': 'Ovo fresco colhido das galinhas da Fazenda Raiz-Funda. Restaura +20 de Energia.',
      en: 'Fresh egg gathered from Deep-Root Farm hens. Restores +20 Energy.',
    },
    sellPrice: 45,
    energyRestore: 20,
  },
  animal_duck_egg: {
    id: 'animal_duck_egg',
    kind: 'forage',
    names: { 'pt-BR': 'Ovo de Pato', en: 'Duck Egg' },
    descriptions: {
      'pt-BR': 'Ovo cremoso de pato muito procurado na padaria e culinária. Restaura +25 de Energia.',
      en: 'Rich, creamy duck egg sought after by bakers. Restores +25 Energy.',
    },
    sellPrice: 65,
    energyRestore: 25,
  },
  animal_duck_feather: {
    id: 'animal_duck_feather',
    kind: 'processed',
    names: { 'pt-BR': 'Pena de Pato', en: 'Duck Feather' },
    descriptions: {
      'pt-BR': 'Pena macia iridescente solta pelos patos do cercado. Presente raro e valioso.',
      en: 'Soft iridescent feather shed by farm ducks. A rare and valued gift.',
    },
    sellPrice: 95,
    energyRestore: null,
  },
  animal_milk: {
    id: 'animal_milk',
    kind: 'forage',
    names: { 'pt-BR': 'Leite Fresco', en: 'Fresh Milk' },
    descriptions: {
      'pt-BR': 'Leite puro e adocicado ordenhado das vacas da fazenda. Restaura +32 de Energia.',
      en: 'Sweet, pure milk from the farm cows. Restores +32 Energy.',
    },
    sellPrice: 85,
    energyRestore: 32,
  },
  animal_goat_milk: {
    id: 'animal_goat_milk',
    kind: 'forage',
    names: { 'pt-BR': 'Leite de Cabra', en: 'Goat Milk' },
    descriptions: {
      'pt-BR': 'Leite encorpado e nutritivo muito valorizado em Cinzaverde. Restaura +40 de Energia.',
      en: 'Rich, nourishing goat milk prized across Cinzaverde. Restores +40 Energy.',
    },
    sellPrice: 115,
    energyRestore: 40,
  },
  animal_wool: {
    id: 'animal_wool',
    kind: 'processed',
    names: { 'pt-BR': 'Lã Macia', en: 'Soft Wool' },
    descriptions: {
      'pt-BR': 'Velo espesso e quente das ovelhas do cercado. Muito procurado pela Alfaiataria.',
      en: 'Thick, warm fleece from the pasture sheep. Highly sought by the Tailor Shop.',
    },
    sellPrice: 135,
    energyRestore: null,
  },
  animal_mist_truffle: {
    id: 'animal_mist_truffle',
    kind: 'forage',
    names: { 'pt-BR': 'Trufa da Névoa', en: 'Mist Truffle' },
    descriptions: {
      'pt-BR': 'Iguaria subterrânea raríssima desenterrada pelo porco perto do cercado! Vale 260 ouros.',
      en: 'Extremely rare subterranean delicacy rooted up by the farm pig! Worth 260 gold.',
    },
    sellPrice: 260,
    energyRestore: 45,
  },
  // ===== Stage 11B-2: Sprinklers, 4 New Farm Tools, Bars, Honey, Processed Animal Goods, Relics & Arsenal =====
  sprinkler_basic: {
    id: 'sprinkler_basic',
    kind: 'processed',
    names: { 'pt-BR': 'Aspersor Básico', en: 'Basic Sprinkler' },
    descriptions: {
      'pt-BR': 'Coloque na lavoura com [X]/[Espaço]. Rega automaticamente os 4 blocos adjacentes (N/S/L/O) toda manhã!',
      en: 'Place on the farm with [X]/[Space]. Automatically waters the 4 adjacent cardinal tiles every morning!',
    },
    sellPrice: 90,
    energyRestore: null,
  },
  sprinkler_quality: {
    id: 'sprinkler_quality',
    kind: 'processed',
    names: { 'pt-BR': 'Aspersor de Qualidade', en: 'Quality Sprinkler' },
    descriptions: {
      'pt-BR': 'Coloque na lavoura com [X]/[Espaço]. Rega automaticamente todos os 8 blocos ao redor (3×3) toda manhã!',
      en: 'Place on the farm with [X]/[Space]. Automatically waters all 8 surrounding tiles (3×3) every morning!',
    },
    sellPrice: 210,
    energyRestore: null,
  },
  sprinkler_mist: {
    id: 'sprinkler_mist',
    kind: 'processed',
    names: { 'pt-BR': 'Aspersor da Bruma', en: 'Mist Sprinkler' },
    descriptions: {
      'pt-BR': 'Coloque na lavoura com [X]/[Espaço]. Rega automaticamente 24 blocos (5×5) com névoa esmeralda toda manhã!',
      en: 'Place on the farm with [X]/[Space]. Automatically waters 24 tiles (5×5) in emerald mist every morning!',
    },
    sellPrice: 425,
    energyRestore: null,
  },
  scythe: {
    id: 'scythe',
    kind: 'tool',
    names: { 'pt-BR': 'Foice de Colheita', en: 'Harvest Scythe' },
    descriptions: {
      'pt-BR': 'Corta mato alto (0 Energia) coletando Feno para os animais e colhe Trigo Dourado maduro em faixa 3×1!',
      en: 'Cuts tall grass (0 Energy) to gather Hay for livestock and sweeps mature Golden Wheat in a 3×1 arc!',
    },
    sellPrice: null,
    energyRestore: null,
  },
  milk_pail: {
    id: 'milk_pail',
    kind: 'tool',
    names: { 'pt-BR': 'Balde de Ordenha', en: 'Milk Pail' },
    descriptions: {
      'pt-BR': 'Use perto de Vacas e Cabras na Fazenda para ordenhar Leite Fresco ou Leite de Cabra com precisão.',
      en: 'Use beside Cows and Goats on the Farm to milk Fresh Milk or Goat Milk cleanly.',
    },
    sellPrice: null,
    energyRestore: null,
  },
  shears: {
    id: 'shears',
    kind: 'tool',
    names: { 'pt-BR': 'Tesoura de Tosa', en: 'Shearing Shears' },
    descriptions: {
      'pt-BR': 'Use perto das Ovelhas da Fazenda para tosar Lã Macia prontamente.',
      en: 'Use beside Farm Sheep to shear Soft Wool cleanly.',
    },
    sellPrice: null,
    energyRestore: null,
  },
  shovel: {
    id: 'shovel',
    kind: 'tool',
    names: { 'pt-BR': 'Pá de Escavação', en: 'Excavation Shovel' },
    descriptions: {
      'pt-BR': 'Escava Pontos de Terra Remexida na Fazenda, Bosque e Praia para desenterrar Relíquias Antigas, Iscas e Minérios!',
      en: 'Digs upturned earth Dig Spots across Farm, Woods, and Beach to unearth Ancient Relics, Bait, and Ores!',
    },
    sellPrice: null,
    energyRestore: null,
  },
  bar_copper: {
    id: 'bar_copper',
    kind: 'ore',
    names: { 'pt-BR': 'Barra de Cobre', en: 'Copper Bar' },
    descriptions: {
      'pt-BR': 'Lingote refinado na Fornalha (3× Minério de Cobre). Usado para melhorar ferramentas (Nv. 2) e fazer Aspersores.',
      en: 'Refined in the Furnace (3× Copper Ore). Used to upgrade tools (Lv. 2) and craft Sprinklers.',
    },
    sellPrice: 160,
    energyRestore: null,
  },
  bar_iron: {
    id: 'bar_iron',
    kind: 'ore',
    names: { 'pt-BR': 'Barra de Ferro', en: 'Iron Bar' },
    descriptions: {
      'pt-BR': 'Lingote resistente fundido na Fornalha (3× Minério de Ferro). Essencial para ferramentas Nv. 3 e Aspersores.',
      en: 'Sturdy ingot smelted in the Furnace (3× Iron Ore). Essential for Lv. 3 tools and Sprinklers.',
    },
    sellPrice: 300,
    energyRestore: null,
  },
  bar_gold: {
    id: 'bar_gold',
    kind: 'ore',
    names: { 'pt-BR': 'Barra de Ouro', en: 'Gold Bar' },
    descriptions: {
      'pt-BR': 'Lingote reluzente fundido na Fornalha (3× Minério de Ouro). Usado em ferramentas Nv. 4 e Aspersores da Bruma.',
      en: 'Gleaming ingot smelted in the Furnace (3× Gold Ore). Used for Lv. 4 tools and Mist Sprinklers.',
    },
    sellPrice: 550,
    energyRestore: null,
  },
  honey_wild: {
    id: 'honey_wild',
    kind: 'food',
    names: { 'pt-BR': 'Mel Silvestre', en: 'Wild Honey' },
    descriptions: {
      'pt-BR': 'Mel dourado produzido pela Colmeia da fazenda a cada 2 dias. Restaura +35 Energia e vale 140 moedas.',
      en: 'Golden honey produced by the Farm Beehive every 2 days. Restores +35 Energy and sells for 140 gold.',
    },
    sellPrice: 140,
    energyRestore: 35,
  },
  honey_mist: {
    id: 'honey_mist',
    kind: 'food',
    names: { 'pt-BR': 'Mel Mágico da Bruma', en: 'Mist Magic Honey' },
    descriptions: {
      'pt-BR': 'Mel raro perfumado por flores próximas à Colmeia! Restaura +60 Energia e vale 280 moedas.',
      en: 'Rare honey infused by blossoms near the Beehive! Restores +60 Energy and sells for 280 gold.',
    },
    sellPrice: 280,
    energyRestore: 60,
  },
  proc_mayonnaise: {
    id: 'proc_mayonnaise',
    kind: 'food',
    names: { 'pt-BR': 'Maionese Artesanal', en: 'Artisan Mayonnaise' },
    descriptions: {
      'pt-BR': 'Maionese cremosa batida a partir de Ovos Caipiras no Moinho. Restaura +45 Energia e vale 190 moedas.',
      en: 'Creamy mayonnaise whipped from Farm Eggs at the Mill. Restores +45 Energy and sells for 190 gold.',
    },
    sellPrice: 190,
    energyRestore: 45,
  },
  proc_artisan_cheese: {
    id: 'proc_artisan_cheese',
    kind: 'food',
    names: { 'pt-BR': 'Queijo Artesanal', en: 'Artisan Cheese' },
    descriptions: {
      'pt-BR': 'Queijo curado no Forno Rústico com Leite Fresco ou de Cabra. Restaura +65 Energia e vale 260 moedas.',
      en: 'Aged cheese crafted at the Rustic Oven from Milk or Goat Milk. Restores +65 Energy and sells for 260 gold.',
    },
    sellPrice: 260,
    energyRestore: 65,
  },
  proc_fine_fabric: {
    id: 'proc_fine_fabric',
    kind: 'processed',
    names: { 'pt-BR': 'Tecido Fino', en: 'Fine Fabric' },
    descriptions: {
      'pt-BR': 'Pano de lã nobre fiado no Moinho. Altíssimo valor comercial (340 moedas) e presente muito apreciado.',
      en: 'Fine wool cloth spun at the Mill. High trade value (340 gold) and a prized gift.',
    },
    sellPrice: 340,
    energyRestore: null,
  },
  hay_bundle: {
    id: 'hay_bundle',
    kind: 'forage',
    names: { 'pt-BR': 'Feixe de Feno', en: 'Hay Bundle' },
    descriptions: {
      'pt-BR': 'Feno fresco cortado com a Foice. Alimente seus animais da fazenda para deixá-los felizes ou venda!',
      en: 'Fresh hay cut with the Scythe. Feed to farm animals to cheer them up or sell for coins!',
    },
    sellPrice: 15,
    energyRestore: null,
  },
  pet_food: {
    id: 'pet_food',
    kind: 'forage',
    names: { 'pt-BR': 'Ração Especial de Pet', en: 'Special Pet Food' },
    descriptions: {
      'pt-BR':
        'Petisco nutritivo da Loja de Pets. Alimente seu Cachorro, Gato ou Papagaio com [E]/[X] para acelerar a amizade e o crescimento para Adulto!',
      en: 'Nutritious treat from the Pet Shop. Feed to your Dog, Cat, or Parrot with [E]/[X] to boost friendship and accelerate growth to Adult!',
    },
    sellPrice: 10,
    energyRestore: null,
  },
  ancient_relic: {
    id: 'ancient_relic',
    kind: 'forage',
    names: { 'pt-BR': 'Relíquia Antiga', en: 'Ancient Relic' },
    descriptions: {
      'pt-BR': 'Artefato histórico de Cinzaverde desenterrado com a Pá de Escavação. Vale 220 moedas!',
      en: 'Historic Cinzaverde artifact unearthed with the Excavation Shovel. Worth 220 gold!',
    },
    sellPrice: 220,
    energyRestore: null,
  },
  mine_bomb: {
    id: 'mine_bomb',
    kind: 'drop',
    names: { 'pt-BR': 'Bomba das Minas', en: 'Mine Bomb' },
    descriptions: {
      'pt-BR': 'Use com [X]/[Espaço] nas Catacumbas! Explode após 1,5s em área 3×3 quebrando rochas e ferindo inimigos.',
      en: 'Use with [X]/[Space] in the Catacombs! Detonates after 1.5s in a 3×3 blast breaking rocks and hurting foes.',
    },
    sellPrice: 60,
    energyRestore: null,
  },
  gear_magnet_ring: {
    id: 'gear_magnet_ring',
    kind: 'gear',
    names: { 'pt-BR': 'Anel Ímã', en: 'Magnet Ring' },
    descriptions: {
      'pt-BR': 'Slot Amuleto (+2 DEF, +15 HP, +3 Sorte/Sab.). Atrai minérios e itens à distância nas Minas e emite halo de luz!',
      en: 'Amulet slot (+2 DEF, +15 HP, +3 Luck/Wis). Pulls dropped ores/items from afar in the Mines and emits a light halo!',
    },
    sellPrice: 225,
    energyRestore: null,
  },
  gear_war_hammer: {
    id: 'gear_war_hammer',
    kind: 'gear',
    names: { 'pt-BR': 'Martelo de Guerra', en: 'War Hammer' },
    descriptions: {
      'pt-BR': 'Slot Arma (+22 ATQ). Golpe pesado em onda de choque que atordoa Golens de Ardósia e Esqueletos por 1,5s!',
      en: 'Weapon slot (+22 ATK). Heavy shockwave slam that stuns Slate Golems and Skeletons for 1.5s!',
    },
    sellPrice: 325,
    energyRestore: null,
  },
  gear_mist_staff: {
    id: 'gear_mist_staff',
    kind: 'gear',
    names: { 'pt-BR': 'Cajado da Bruma', en: 'Mist Staff' },
    descriptions: {
      'pt-BR': 'Slot Arma (+18 ATQ, +4 Sorte/Sab.). Dispara projéteis mágicos esmeralda à distância escalando com Sabedoria!',
      en: 'Weapon slot (+18 ATK, +4 Luck/Wis). Fires emerald arcane bolts at range scaling with Wisdom!',
    },
    sellPrice: 550,
    energyRestore: null,
  },
  food_barley_cider: {
    id: 'food_barley_cider',
    kind: 'food',
    names: { 'pt-BR': 'Cidra de Cevada', en: 'Barley Cider' },
    descriptions: {
      'pt-BR': 'Bebida dourada da Taberna O Lampião Torto. Restaura +50 Energia e concede +6 Carisma temporário!',
      en: 'Golden brew from The Crooked Lantern. Restores +50 Energy and grants temporary +6 Charisma!',
    },
    sellPrice: 60,
    energyRestore: 50,
  },
  food_lantern_soup: {
    id: 'food_lantern_soup',
    kind: 'food',
    names: { 'pt-BR': 'Sopa Quente do Lampião', en: 'Warm Lantern Soup' },
    descriptions: {
      'pt-BR': 'Caldo fumegante de raízes e especiarias da Taberna. Restaura +85 Energia instantaneamente!',
      en: 'Steaming tavern broth of roots and spices. Restores +85 Energy instantly!',
    },
    sellPrice: 90,
    energyRestore: 85,
  },
  food_mist_coffee: {
    id: 'food_mist_coffee',
    kind: 'food',
    names: { 'pt-BR': 'Café da Névoa', en: 'Mist Coffee' },
    descriptions: {
      'pt-BR': 'Expresso aromático da Taberna. Restaura +20 Energia e aumenta sua velocidade em +25% por 3 horas!',
      en: 'Aromatic tavern espresso. Restores +20 Energy and boosts movement speed by +25% for 3 hours!',
    },
    sellPrice: 75,
    energyRestore: 20,
  },
  flower_mist_lotus: {
    id: 'flower_mist_lotus',
    kind: 'forage',
    names: { 'pt-BR': 'Lótus da Névoa', en: 'Mist Lotus' },
    descriptions: {
      'pt-BR': 'Flor raríssima vendida nos Esgotos Urbanos. Presente adorado em toda Cinzaverde e útil em restaurações.',
      en: 'Ultra-rare blossom sold in the Urban Sewers. Adored as a gift across Cinzaverde and used in restorations.',
    },
    sellPrice: 160,
    energyRestore: 30,
  },
  farm_warp_totem: {
    id: 'farm_warp_totem',
    kind: 'drop',
    names: { 'pt-BR': 'Totem da Fazenda', en: 'Farm Warp Totem' },
    descriptions: {
      'pt-BR': 'Use com [X]/[Espaço] em qualquer lugar do Vale para teletransportar-se instantaneamente para a Fazenda Raiz-Funda!',
      en: 'Use with [X]/[Space] anywhere in the Valley to teleport straight back to Deep-Root Farm!',
    },
    sellPrice: 80,
    energyRestore: null,
  },
  food_mist_cocktail: {
    id: 'food_mist_cocktail',
    kind: 'food',
    names: { 'pt-BR': 'Coquetel da Bruma', en: 'Mist Cocktail' },
    descriptions: {
      'pt-BR': 'Drinque aromático esmeralda do Bar O Lampião Torto. Restaura +65 Energia e concede +6 Carisma temporário!',
      en: 'Aromatic emerald cocktail from The Crooked Lantern. Restores +65 Energy and grants +6 temporary Charisma!',
    },
    sellPrice: 80,
    energyRestore: 65,
  },
  gear_lucky_ring: {
    id: 'gear_lucky_ring',
    kind: 'gear',
    names: { 'pt-BR': 'Anel da Sorte', en: 'Lucky Ring' },
    descriptions: {
      'pt-BR': 'Slot Amuleto (+4 Sorte/Sab., +6% Velocidade, +2 DEF, +10 HP). Prêmio lendário do Fliperama Pixel & Vapor!',
      en: 'Amulet slot (+4 Luck/Wis, +6% Speed, +2 DEF, +10 HP). Legendary prize from Pixel & Steam Arcade!',
    },
    sellPrice: 380,
    energyRestore: null,
  },
  forage_wild_berries: {
    id: 'forage_wild_berries',
    kind: 'forage',
    names: { 'pt-BR': 'Frutas Silvestres', en: 'Wild Berries' },
    descriptions: {
      'pt-BR': 'Bagas doces colhidas dos arbustos densos do vale. Restaura +18 de Energia ou pode ser usada em receitas e geleias.',
      en: 'Sweet berries harvested from dense valley bushes. Restores +18 Energy or can be cooked into pies and jam.',
    },
    sellPrice: 6,
    energyRestore: 18,
  },
  forage_pinecone: {
    id: 'forage_pinecone',
    kind: 'forage',
    names: { 'pt-BR': 'Pinha do Vale', en: 'Valley Pinecone' },
    descriptions: {
      'pt-BR': 'Pinha resinosa colhida de pinheiros carregados. Restaura +12 de Energia ou serve de ingrediente no Bolo de Pinha.',
      en: 'Resinous pinecone gathered from laden pines. Restores +12 Energy or bakes into Golden Pinecone Cake.',
    },
    sellPrice: 7,
    energyRestore: 12,
  },
  forage_apple: {
    id: 'forage_apple',
    kind: 'forage',
    names: { 'pt-BR': 'Maçã de Cinzaverde', en: 'Ashgreen Apple' },
    descriptions: {
      'pt-BR': 'Maçã crocante colhida das macieiras do vale. Restaura +26 de Energia e rende ótimas receitas com mel.',
      en: 'Crisp orchard apple picked fresh from valley apple trees. Restores +26 Energy and bakes wonderfully with honey.',
    },
    sellPrice: 9,
    energyRestore: 26,
  },
  tonic_energy_clinic: {
    id: 'tonic_energy_clinic',
    kind: 'food',
    names: { 'pt-BR': 'Tônico Energético da Clínica', en: 'Clinic Energy Tonic' },
    descriptions: {
      'pt-BR': 'Fórmula revigorante preparada pelo Dr. Zenon Arquimedes. Restaura +65 de Energia na hora!',
      en: 'Restorative formula prepared by Dr. Zenon Arquimedes. Instantly restores +65 Energy!',
    },
    sellPrice: 45,
    energyRestore: 65,
  },
  elixir_vigor_clinic: {
    id: 'elixir_vigor_clinic',
    kind: 'food',
    names: { 'pt-BR': 'Elixir de Vigor Pleno', en: 'Full Vigor Elixir' },
    descriptions: {
      'pt-BR': 'Elixir médico concentrado da Clínica de Cinzaverde. Restaura +140 de Energia e cura a exaustão!',
      en: 'Concentrated medical elixir from Cinzaverde Clinic. Restores +140 Energy and banishes fatigue!',
    },
    sellPrice: 110,
    energyRestore: 140,
  },
  forage_swamp_mushroom: {
    id: 'forage_swamp_mushroom',
    kind: 'forage',
    names: { 'pt-BR': 'Cogumelo do Pântano', en: 'Swamp Mushroom' },
    descriptions: {
      'pt-BR': 'Cogumelo bioluminescente colhido no Pântano da Bruma. Muito procurado pela Bruxa Vespera para poções e sopas.',
      en: 'Bioluminescent mushroom foraged in Mist Swamp. Prized by Witch Vespera for potions and soups.',
    },
    sellPrice: 10,
    energyRestore: 30,
  },
  potion_swamp_vigor: {
    id: 'potion_swamp_vigor',
    kind: 'food',
    names: { 'pt-BR': 'Poção de Vigor do Pântano', en: 'Swamp Vigor Potion' },
    descriptions: {
      'pt-BR': 'Caldo alquímico preparado pela Bruxa Vespera com cogumelos da bruma. Restaura +120 de Energia na hora!',
      en: 'Alchemical brew steeped by Witch Vespera with mist mushrooms. Instantly restores +120 Energy!',
    },
    sellPrice: 95,
    energyRestore: 120,
  },
  potion_mist_clarity: {
    id: 'potion_mist_clarity',
    kind: 'food',
    names: { 'pt-BR': 'Elixir de Clareza da Bruma', en: 'Mist Clarity Elixir' },
    descriptions: {
      'pt-BR': 'Infusão esmeralda cintilante da Cabana da Bruxa. Restaura +90 de Energia e aguça a sorte nas cavernas e rios.',
      en: 'Shimmering emerald infusion from the Witch Hut. Restores +90 Energy and sharpens luck in mines and rivers.',
    },
    sellPrice: 130,
    energyRestore: 90,
  },
  relic_fossil_bruma: {
    id: 'relic_fossil_bruma',
    kind: 'drop',
    names: { 'pt-BR': 'Fóssil da Bruma', en: 'Mist Fossil' },
    descriptions: {
      'pt-BR': 'Fóssil ancestral cristalizado encontrado nos andares 9–10 das Minas de Cinzaverde. Relíquia rara de alto valor!',
      en: 'Crystallized ancient fossil unearthed on Floors 9–10 of the Cinzaverde Mines. Rare high-value relic!',
    },
    sellPrice: 420,
    energyRestore: null,
  },
  relic_sol_antigo: {
    id: 'relic_sol_antigo',
    kind: 'drop',
    names: { 'pt-BR': 'Relíquia do Sol Antigo', en: 'Ancient Sun Relic' },
    descriptions: {
      'pt-BR': 'Artefato solar raríssimo (8% de queda do Golem Elite no Andar 5). Doação valiosa para o Museu de Cinzaverde!',
      en: 'Ultra-rare solar artifact (8% drop from the Floor 5 Elite Golem). Prized donation for the Cinzaverde Museum!',
    },
    sellPrice: 350,
    energyRestore: null,
  },
  bar_crystal: {
    id: 'bar_crystal',
    kind: 'ore',
    names: { 'pt-BR': 'Barra de Cristal da Bruma', en: 'Mist Crystal Bar' },
    descriptions: {
      'pt-BR': 'Lingote arcano fundido na Fornalha de Minérios com 3× Cristal da Bruma + 1× Madeira. Vale 480 moedas!',
      en: 'Arcane ingot smelted in the Ore Furnace from 3× Mist Crystal + 1× Wood. Sells for 480 gold!',
    },
    sellPrice: 480,
    energyRestore: null,
  },
  food_artisan_jam: {
    id: 'food_artisan_jam',
    kind: 'food',
    names: { 'pt-BR': 'Geleia Artesanal', en: 'Artisan Jam' },
    descriptions: {
      'pt-BR': 'Geleia dourada preparada na Prensa de Queijo e Geleia (2,5× o valor das frutas!). Restaura +55 de Energia.',
      en: 'Rich artisanal preserve crafted in the Cheese & Jam Press (2.5× fruit value!). Restores +55 Energy.',
    },
    sellPrice: 95,
    energyRestore: 55,
  },
  food_royal_mead: {
    id: 'food_royal_mead',
    kind: 'food',
    names: { 'pt-BR': 'Hidromel Real', en: 'Royal Mead' },
    descriptions: {
      'pt-BR': 'Fermentado nobre preparado na cozinha ou no Barril de Hidromel. Restaura +80 Energia e é Presente Amado pela maioria dos NPCs adultos!',
      en: 'Noble brew crafted in the kitchen or Mead Barrel. Restores +80 Energy and is a Loved Gift by most adult NPCs!',
    },
    sellPrice: 380,
    energyRestore: 80,
  },
  food_sopa_cogumelos: {
    id: 'food_sopa_cogumelos',
    kind: 'food',
    names: { 'pt-BR': 'Sopa de Cogumelos do Pântano', en: 'Swamp Mushroom Soup' },
    descriptions: {
      'pt-BR': 'Caldo cremoso de cogumelos bioluminescentes (+45 Energia, +30 HP). Buff: +20% Defesa por 3 min.',
      en: 'Creamy bioluminescent mushroom broth (+45 Energy, +30 HP). Buff: +20% Defense for 3 min.',
    },
    sellPrice: 135,
    energyRestore: 45,
  },
  food_torta_frutas: {
    id: 'food_torta_frutas',
    kind: 'food',
    names: { 'pt-BR': 'Torta de Frutas Silvestres', en: 'Wild Berry Pie' },
    descriptions: {
      'pt-BR': 'Torta dourada recheada com frutas frescas do vale (+50 Energia). Buff: +20% Velocidade por 3 min.',
      en: 'Golden pie packed with fresh valley berries (+50 Energy). Buff: +20% Movement Speed for 3 min.',
    },
    sellPrice: 140,
    energyRestore: 50,
  },
  food_maca_mel: {
    id: 'food_maca_mel',
    kind: 'food',
    names: { 'pt-BR': 'Maçã Assada com Mel', en: 'Honey-Baked Apple' },
    descriptions: {
      'pt-BR': 'Maçã caramelizada no mel dourado (+40 Energia). Buff: +15% Sorte em Colheita e Pesca por 3 min.',
      en: 'Caramelized orchard apple glazed with wild honey (+40 Energy). Buff: +15% Harvest & Fishing Luck for 3 min.',
    },
    sellPrice: 125,
    energyRestore: 40,
  },
  food_bolo_pinha: {
    id: 'food_bolo_pinha',
    kind: 'food',
    names: { 'pt-BR': 'Bolo de Pinha Dourada', en: 'Golden Pinecone Cake' },
    descriptions: {
      'pt-BR': 'Bolo aromático de festa de Cinzaverde (+70 Energia). Buff: +25% ganho de Amizade com NPCs pelo resto do dia.',
      en: 'Fragrant Cinzaverde celebration cake (+70 Energy). Buff: +25% NPC Friendship gain for the rest of the day.',
    },
    sellPrice: 210,
    energyRestore: 70,
  },
  food_peixe_grelhado: {
    id: 'food_peixe_grelhado',
    kind: 'food',
    names: { 'pt-BR': 'Peixe Grelhado', en: 'Grilled Fish' },
    descriptions: {
      'pt-BR': 'Filé fresco grelhado com ervas da bruma (+55 Energia, +25 HP). Buff: +25% Dano em Mineração e Combate por 3 min.',
      en: 'Fresh fillet flame-grilled with mist herbs (+55 Energy, +25 HP). Buff: +25% Mining & Combat Damage for 3 min.',
    },
    sellPrice: 155,
    energyRestore: 55,
  },
  food_cha_bruma: {
    id: 'food_cha_bruma',
    kind: 'food',
    names: { 'pt-BR': 'Chá da Bruma', en: 'Mist Tea' },
    descriptions: {
      'pt-BR': 'Infusão serena de ervas e pétalas do vale (+35 Energia). Buff: Regeneração suave de Energia por 4 min.',
      en: 'Serene infusion of valley herbs and petals (+35 Energy). Buff: Gentle Energy Regeneration for 4 min.',
    },
    sellPrice: 115,
    energyRestore: 35,
  },
  fish_truta_cachoeira: {
    id: 'fish_truta_cachoeira',
    kind: 'fish',
    names: { 'pt-BR': 'Truta da Cachoeira', en: 'Waterfall Trout' },
    descriptions: {
      'pt-BR': 'Truta prateada pescada nos rios e na Cachoeira durante a manhã e o dia.',
      en: 'Silvery trout caught in valley rivers and the Waterfall during morning and day.',
    },
    sellPrice: 18,
    energyRestore: 22,
  },
  fish_carpa_dourada: {
    id: 'fish_carpa_dourada',
    kind: 'fish',
    names: { 'pt-BR': 'Carpa Dourada', en: 'Golden Carp' },
    descriptions: {
      'pt-BR': 'Carpa brilhante de escamas douradas pescada nos rios em dias ensolarados.',
      en: 'Gleaming gold-scaled carp caught in valley rivers on sunny days.',
    },
    sellPrice: 28,
    energyRestore: 25,
  },
  fish_salmao_real: {
    id: 'fish_salmao_real',
    kind: 'fish',
    names: { 'pt-BR': 'Salmão Real', en: 'Royal Salmon' },
    descriptions: {
      'pt-BR': 'Salmão vigoroso apreciado em Cinzaverde, mais comum à tarde e no Outono.',
      en: 'Prized vigorous salmon of Cinzaverde, most common in afternoons and Autumn.',
    },
    sellPrice: 115,
    energyRestore: 34,
  },
  fish_esturjao_antigo: {
    id: 'fish_esturjao_antigo',
    kind: 'fish',
    names: { 'pt-BR': 'Esturjão Antigo', en: 'Ancient Sturgeon' },
    descriptions: {
      'pt-BR': 'Espécime fluvial raro e poderoso! Pode ser doado ao Museu de Cinzaverde.',
      en: 'Rare, mighty river specimen! Can be donated to the Cinzaverde Museum.',
    },
    sellPrice: 260,
    energyRestore: 45,
  },
  fish_bagre_pantano: {
    id: 'fish_bagre_pantano',
    kind: 'fish',
    names: { 'pt-BR': 'Bagre do Pântano', en: 'Swamp Catfish' },
    descriptions: {
      'pt-BR': 'Bagre robusto das águas turvas do Pântano da Bruma, ativo na chuva e à tarde.',
      en: 'Stout catfish from the murky waters of Mist Swamp, active in rain and afternoons.',
    },
    sellPrice: 35,
    energyRestore: 28,
  },
  fish_enguia_luminosa: {
    id: 'fish_enguia_luminosa',
    kind: 'fish',
    names: { 'pt-BR': 'Enguia Luminosa', en: 'Luminous Eel' },
    descriptions: {
      'pt-BR': 'Enguia bioluminescente rara do Pântano da Bruma à noite ou sob chuva. Aceita no Museu!',
      en: 'Rare bioluminescent eel from Mist Swamp at night or in rain. Accepted at the Museum!',
    },
    sellPrice: 220,
    energyRestore: 38,
  },
  fish_cavala_mar: {
    id: 'fish_cavala_mar',
    kind: 'fish',
    names: { 'pt-BR': 'Cavala do Mar', en: 'Sea Mackerel' },
    descriptions: {
      'pt-BR': 'Peixe ágil de águas abertas pescado no Cais e na Praia durante o dia.',
      en: 'Swift open-water fish caught at the Pier and Beach during daytime.',
    },
    sellPrice: 24,
    energyRestore: 24,
  },
  fish_peixe_lua_bruma: {
    id: 'fish_peixe_lua_bruma',
    kind: 'fish',
    names: { 'pt-BR': 'Peixe-Lua da Bruma', en: 'Mist Sunfish' },
    descriptions: {
      'pt-BR': 'Peixe místico raríssimo visto no Mar/Cais à noite ou na bruma. Espécime valioso para o Museu!',
      en: 'Extremely rare mystic fish found at the Sea/Pier at night or in mist. Prized Museum specimen!',
    },
    sellPrice: 310,
    energyRestore: 48,
  },
  machine_ore_furnace: {
    id: 'machine_ore_furnace',
    kind: 'processed',
    names: { 'pt-BR': 'Fornalha de Minérios', en: 'Ore Furnace' },
    descriptions: {
      'pt-BR': 'Posicione na Fazenda com [X]/[Espaço]! Transforma 3 Minérios + 1 Madeira em Barra de Metal com brasa e fumaça animadas.',
      en: 'Place on your Farm with [X]/[Space]! Smelts 3 Ores + 1 Wood into a Metal Bar with animated embers and smoke.',
    },
    sellPrice: 120,
    energyRestore: null,
  },
  machine_auto_sprinkler: {
    id: 'machine_auto_sprinkler',
    kind: 'processed',
    names: { 'pt-BR': 'Aspersor Automático', en: 'Automatic Sprinkler' },
    descriptions: {
      'pt-BR': 'Posicione na Fazenda com [X]/[Espaço]! Toda manhã rega automaticamente os 8 tiles ao redor (grade 3×3) com jatos d’água!',
      en: 'Place on your Farm with [X]/[Space]! Automatically waters all 8 surrounding tiles (3×3 grid) every morning with water jets!',
    },
    sellPrice: 160,
    energyRestore: null,
  },
  machine_cheese_jam_press: {
    id: 'machine_cheese_jam_press',
    kind: 'processed',
    names: { 'pt-BR': 'Prensa de Queijo e Geleia', en: 'Cheese & Jam Press' },
    descriptions: {
      'pt-BR': 'Posicione na Fazenda com [X]/[Espaço]! Transforma Leite em Queijo Artesanal ou Frutas em Geleia Artesanal (2,5× valor base!).',
      en: 'Place on your Farm with [X]/[Space]! Turns Milk into Artisan Cheese or Fruits into Artisan Jam (2.5× base value!).',
    },
    sellPrice: 180,
    energyRestore: null,
  },
  machine_mead_barrel: {
    id: 'machine_mead_barrel',
    kind: 'processed',
    names: { 'pt-BR': 'Barril de Hidromel', en: 'Mead Barrel' },
    descriptions: {
      'pt-BR': 'Posicione na Fazenda com [X]/[Espaço]! Fermenta Mel, Frutas ou Pinhas em Hidromel Real de altíssimo valor.',
      en: 'Place on your Farm with [X]/[Space]! Ferments Honey, Fruits, or Pinecones into prized Royal Mead.',
    },
    sellPrice: 200,
    energyRestore: null,
  },
  ...(Object.fromEntries(
    PLUSHIE_CATALOG.map((p) => [
      p.id,
      {
        id: p.id,
        kind: 'plushie' as const,
        names: p.names,
        descriptions: {
          'pt-BR': `${p.descriptions['pt-BR']} Decore o interior da sua Casa com [X]/[E] ou dê de presente a qualquer morador (grande bônus de amizade!).`,
          en: `${p.descriptions.en} Place inside your Farmhouse with [X]/[E] or gift to any villager for a huge friendship bonus!`,
        },
        sellPrice: 80,
        energyRestore: null,
      },
    ])
  ) as Record<PlushieItemId, ItemDefinition>),
  coal: {
    id: 'coal',
    kind: 'ore',
    names: { 'pt-BR': 'Carvão Mineral', en: 'Mineral Coal' },
    descriptions: {
      'pt-BR': 'Combustível denso extraído da Pedreira de Cinzaverde. Essencial em fornalhas e obras da Oficina.',
      en: 'Dense fuel mined from Cinzaverde Quarry. Essential for furnaces and Workshop upgrades.',
    },
    sellPrice: 28,
    energyRestore: null,
  },
  marble_block: {
    id: 'marble_block',
    kind: 'ore',
    names: { 'pt-BR': 'Bloco de Mármore', en: 'Marble Block' },
    descriptions: {
      'pt-BR': 'Bloco nobre esculpido da Pedreira de Cinzaverde. Usado nas reformas Nv. 3 do Engenheiro Marcos ou vendido por alto valor.',
      en: 'Fine marble slab quarried north of Cinzaverde. Used in Engineer Marcos Lv. 3 upgrades or sold for high gold.',
    },
    sellPrice: 135,
    energyRestore: null,
  },
  shadow_potion: {
    id: 'shadow_potion',
    kind: 'food',
    names: { 'pt-BR': 'Poção da Sombra', en: 'Shadow Potion' },
    descriptions: {
      'pt-BR': 'Elixir clandestino dos Esgotos. Restaura +80 Energia, +95 HP e desperta Fúria & Velocidade sombria!',
      en: 'Contraband sewer elixir. Restores +80 Energy, +95 HP, and triggers Shadow Speed & Damage buffs!',
    },
    sellPrice: 165,
    energyRestore: 80,
  },
  seed_forbidden_mist: {
    id: 'seed_forbidden_mist',
    kind: 'seed',
    cropId: 'forbidden_mist',
    names: { 'pt-BR': 'Semente Proibida da Bruma', en: 'Forbidden Mist Seed' },
    descriptions: {
      'pt-BR': 'Semente rara vendida pelo Mercador das Sombras. Germina em 6 dias numa flor violeta de altíssimo valor.',
      en: 'Rare contraband seed sold by the Shadow Merchant. Grows in 6 days into a prized violet mist bloom.',
    },
    sellPrice: 95,
    energyRestore: null,
  },
  crop_forbidden_mist: {
    id: 'crop_forbidden_mist',
    kind: 'crop',
    cropId: 'forbidden_mist',
    names: { 'pt-BR': 'Flor Proibida da Bruma', en: 'Forbidden Mist Bloom' },
    descriptions: {
      'pt-BR': 'Pétalas luminescentes cultivadas a partir das sementes dos Esgotos. Vale 440 Ouro e fascina ocultistas.',
      en: 'Luminescent petals grown from Sewer contraband seeds. Worth 440 Gold and treasured by occult scholars.',
    },
    sellPrice: 440,
    energyRestore: 55,
  },
  clandestine_relic: {
    id: 'clandestine_relic',
    kind: 'ore',
    names: { 'pt-BR': 'Relíquia Clandestina', en: 'Clandestine Relic' },
    descriptions: {
      'pt-BR': 'Artefato selado das galerias subterrâneas sob Cinzaverde. Muito procurado em investigações secretas.',
      en: 'Sealed artifact recovered from deep vaults beneath Cinzaverde. Prized in secret investigations.',
    },
    sellPrice: 380,
    energyRestore: null,
  },
  unlock_scroll: {
    id: 'unlock_scroll',
    kind: 'forage',
    names: { 'pt-BR': 'Pergaminho de Desbloqueio', en: 'Unlock Scroll' },
    descriptions: {
      'pt-BR': 'Pergaminho arcano do Mercador das Sombras. Use com [E]/[Espaço] para destravar o próximo andar do Elevador das Minas!',
      en: 'Arcane scroll from the Shadow Merchant. Use with [E]/[Space] to unlock the next Mine Elevator floor!',
    },
    sellPrice: 210,
    energyRestore: null,
  },
  gear_shadow_blade: {
    id: 'gear_shadow_blade',
    kind: 'gear',
    names: { 'pt-BR': 'Adaga das Sombras', en: 'Shadow Dagger' },
    descriptions: {
      'pt-BR': 'Adaga veloz vendida pelo Mercador das Sombras (recarga 0,32s, 35% chance de crítico, +34 ATQ, +10% Vel.).',
      en: 'Swift dagger sold by the Shadow Merchant (0.32s cooldown, 35% crit chance, +34 ATK, +10% Speed).',
    },
    sellPrice: 520,
    energyRestore: null,
  },
  gear_occult_amulet: {
    id: 'gear_occult_amulet',
    kind: 'gear',
    names: { 'pt-BR': 'Amuleto Oculto', en: 'Occult Amulet' },
    descriptions: {
      'pt-BR': 'Talismã secreto gravado com runas da Bruma (+6 DEF, +25 HP, +5 Sorte/Sabedoria). Brilho violeta no personagem!',
      en: 'Secret talisman etched with Mist runes (+6 DEF, +25 HP, +5 Luck/Wisdom). Shimmers with violet aura!',
    },
    sellPrice: 460,
    energyRestore: null,
  },
  gear_forest_bow: {
    id: 'gear_forest_bow',
    kind: 'gear',
    names: { 'pt-BR': 'Arco do Bosque', en: 'Forest Bow' },
    descriptions: {
      'pt-BR': 'Arma de longo alcance que dispara flechas esmeralda na direção do olhar (recarga 0,55s, +30% dano contra Morcegos, Espectros e Jacarés!).',
      en: 'Ranged bow firing emerald arrows where you face (0.55s cooldown, +30% damage vs Bats, Specters & Alligators!).',
    },
    sellPrice: 380,
    energyRestore: null,
  },
  gear_solar_sword: {
    id: 'gear_solar_sword',
    kind: 'gear',
    names: { 'pt-BR': 'Espada Solar Mítica', en: 'Mythic Solar Sword' },
    descriptions: {
      'pt-BR': 'Lâmina lendária radiante de alto dano (+46 ATQ, +12% Vel., +4 Sorte) com corte dourado brilhante.',
      en: 'Radiant mythic blade of high damage (+46 ATK, +12% Speed, +4 Luck) with a glowing golden arc.',
    },
    sellPrice: 820,
    energyRestore: null,
  },
  gear_leather_tunic: {
    id: 'gear_leather_tunic',
    kind: 'gear',
    names: { 'pt-BR': 'Túnica de Couro do Explorador', en: 'Explorer Leather Tunic' },
    descriptions: {
      'pt-BR': 'Traje resistente de viagem com fivelas de latão (+8 DEF, +15 HP, +5% Vel.). Visível no protagonista!',
      en: 'Sturdy traveler leather tunic with brass buckles (+8 DEF, +15 HP, +5% Speed). Visible on your character!',
    },
    sellPrice: 180,
    energyRestore: null,
  },
  gear_gothic_coat: {
    id: 'gear_gothic_coat',
    kind: 'gear',
    names: { 'pt-BR': 'Casaco Nobre Gótico', en: 'Gothic Noble Coat' },
    descriptions: {
      'pt-BR': 'Sobretudo aristocrático de Cinzaverde em veludo escuro e carmesim (+12 DEF, +20 HP, +3 Sorte/Sab.). Visível no avatar!',
      en: 'Aristocratic Cinzaverde overcoat in dark crimson velvet (+12 DEF, +20 HP, +3 Luck/Wis). Visible on your avatar!',
    },
    sellPrice: 280,
    energyRestore: null,
  },
  gear_crystal_armor: {
    id: 'gear_crystal_armor',
    kind: 'gear',
    names: { 'pt-BR': 'Armadura de Cristal da Bruma', en: 'Mist Crystal Armor' },
    descriptions: {
      'pt-BR': 'Placas forjadas com cristais esmeralda das minas profundas (+22 DEF, +45 HP, +4 Sorte/Sab.). Visível no personagem!',
      en: 'Plate forged with deep-mine emerald mist crystals (+22 DEF, +45 HP, +4 Luck/Wis). Visible on your character!',
    },
    sellPrice: 540,
    energyRestore: null,
  },
  gear_royal_gala: {
    id: 'gear_royal_gala',
    kind: 'gear',
    names: { 'pt-BR': 'Traje Real de Gala', en: 'Royal Gala Ensemble' },
    descriptions: {
      'pt-BR': 'Vestimenta cerimonial azul-real com bordados dourados (+10 DEF, +25 HP, +6 Sorte/Sab.). Visível no protagonista!',
      en: 'Ceremonial royal-blue gala ensemble with gold embroidery (+10 DEF, +25 HP, +6 Luck/Wis). Visible on your character!',
    },
    sellPrice: 440,
    energyRestore: null,
  },
  gear_straw_hat: {
    id: 'gear_straw_hat',
    kind: 'gear',
    names: { 'pt-BR': 'Chapéu de Palha do Fazendeiro', en: 'Farmer Straw Hat' },
    descriptions: {
      'pt-BR': 'Chapéu de palha trançada com fita artesanal (+4 DEF, +10 HP, +2 Sorte). Aparece na cabeça do personagem!',
      en: 'Handwoven straw hat with rustic ribbon (+4 DEF, +10 HP, +2 Luck). Appears on your character’s head!',
    },
    sellPrice: 95,
    energyRestore: null,
  },
  gear_witch_hat: {
    id: 'gear_witch_hat',
    kind: 'gear',
    names: { 'pt-BR': 'Chapéu de Bruxo da Bruma', en: 'Mist Witch Hat' },
    descriptions: {
      'pt-BR': 'Chapéu pontudo encantado pela Bruxa Vespera (+8 DEF, +15 HP, +5 Sorte/Sab.). Aparece na cabeça do avatar!',
      en: 'Pointed hat enchanted by Witch Vespera (+8 DEF, +15 HP, +5 Luck/Wis). Appears on your avatar’s head!',
    },
    sellPrice: 240,
    energyRestore: null,
  },
  gear_winged_boots: {
    id: 'gear_winged_boots',
    kind: 'gear',
    names: { 'pt-BR': 'Botas Aladas de Couro', en: 'Winged Leather Boots' },
    descriptions: {
      'pt-BR': 'Botas leves com asas douradas no calcanhar (+6 DEF, +15% Velocidade de movimento!). Visível no personagem.',
      en: 'Swift leather boots with golden heel wings (+6 DEF, +15% Movement Speed!). Visible on your character.',
    },
    sellPrice: 260,
    energyRestore: null,
  },
  gear_shadow_emerald_amulet: {
    id: 'gear_shadow_emerald_amulet',
    kind: 'gear',
    names: { 'pt-BR': 'Amuleto Esmeralda das Sombras', en: 'Shadow Emerald Amulet' },
    descriptions: {
      'pt-BR': 'Pingente raro de esmeralda sombria (+5 DEF, +25 HP, +7 Sorte/Sab.) que irradia brilho esmeralda no personagem!',
      en: 'Rare dark-emerald pendant (+5 DEF, +25 HP, +7 Luck/Wis) radiating an emerald aura on your character!',
    },
    sellPrice: 480,
    energyRestore: null,
  },
  // Paper-Doll Modular Gear (Headgear, Boots, Gloves & Weapons)
  hat_straw: {
    id: 'hat_straw',
    kind: 'gear',
    names: { 'pt-BR': 'Chapéu de Palha', en: 'Straw Hat' },
    descriptions: {
      'pt-BR': 'Chapéu leve de palha trançada com fita campestre (+3 DEF, +10 HP, +2 Sorte/Sab.). Aparece no seu personagem!',
      en: 'Light handwoven straw hat with a rustic ribbon (+3 DEF, +10 HP, +2 Luck/Wis). Appears on your character!',
    },
    sellPrice: 75,
    energyRestore: null,
  },
  hat_iron_helm: {
    id: 'hat_iron_helm',
    kind: 'gear',
    names: { 'pt-BR': 'Elmo de Ferro', en: 'Iron Helm' },
    descriptions: {
      'pt-BR': 'Elmo forjado em aço temperado com viseira protetora (+8 DEF, +15 HP). Visível no seu personagem!',
      en: 'Tempered iron helm with protective visor forged by Helena (+8 DEF, +15 HP). Visible on your character!',
    },
    sellPrice: 135,
    energyRestore: null,
  },
  hat_witch: {
    id: 'hat_witch',
    kind: 'gear',
    names: { 'pt-BR': 'Chapéu de Bruxa', en: 'Witch Hat' },
    descriptions: {
      'pt-BR': 'Chapéu pontudo de veludo sombrio abençoado por Vespera (+7 DEF, +15 HP, +5 Sorte/Sab.). Visível no seu personagem!',
      en: 'Pointed midnight-velvet hat enchanted by Vespera (+7 DEF, +15 HP, +5 Luck/Wis). Visible on your character!',
    },
    sellPrice: 195,
    energyRestore: null,
  },
  hat_crown: {
    id: 'hat_crown',
    kind: 'gear',
    names: { 'pt-BR': 'Coroa de Cinzaverde', en: 'Crown of Cinzaverde' },
    descriptions: {
      'pt-BR': 'Coroa dourada cravejada de esmeraldas concedida aos guardiões do vale (+12 DEF, +30 HP, +8 Sorte/Sab.).',
      en: 'Emerald-set golden crown awarded to champions of the valley (+12 DEF, +30 HP, +8 Luck/Wis).',
    },
    sellPrice: 450,
    energyRestore: null,
  },
  boots_leather: {
    id: 'boots_leather',
    kind: 'gear',
    names: { 'pt-BR': 'Botas de Couro', en: 'Leather Boots' },
    descriptions: {
      'pt-BR': 'Botas macias de couro curtido para longas caminhadas na fazenda (+4 DEF, +6% Vel.).',
      en: 'Supple tanned leather boots for long walks across the farm (+4 DEF, +6% Speed).',
    },
    sellPrice: 65,
    energyRestore: null,
  },
  boots_ranger: {
    id: 'boots_ranger',
    kind: 'gear',
    names: { 'pt-BR': 'Botas do Patrulheiro', en: 'Ranger Boots' },
    descriptions: {
      'pt-BR': 'Botas reforçadas de trilha com fivelas de bronze (+7 DEF, +10% Vel., +1 Sorte/Sab.).',
      en: 'Reinforced trail boots with bronze buckles (+7 DEF, +10% Speed, +1 Luck/Wis).',
    },
    sellPrice: 145,
    energyRestore: null,
  },
  boots_steel: {
    id: 'boots_steel',
    kind: 'gear',
    names: { 'pt-BR': 'Grevas de Aço', en: 'Steel Greaves' },
    descriptions: {
      'pt-BR': 'Botas blindadas forjadas para as profundezas das minas (+12 DEF, +20 HP, +8% Vel.).',
      en: 'Armored steel greaves built for the deepest mine floors (+12 DEF, +20 HP, +8% Speed).',
    },
    sellPrice: 240,
    energyRestore: null,
  },
  boots_mystic: {
    id: 'boots_mystic',
    kind: 'gear',
    names: { 'pt-BR': 'Botas Místicas da Bruma', en: 'Mystic Mist Boots' },
    descriptions: {
      'pt-BR': 'Botas leves bordadas com runas de bruma que aceleram seus passos (+6 DEF, +14% Vel., +4 Sorte/Sab.).',
      en: 'Light boots stitched with mist runes that hasten every step (+6 DEF, +14% Speed, +4 Luck/Wis).',
    },
    sellPrice: 185,
    energyRestore: null,
  },
  gloves_leather: {
    id: 'gloves_leather',
    kind: 'gear',
    names: { 'pt-BR': 'Luvas de Couro', en: 'Leather Gloves' },
    descriptions: {
      'pt-BR': 'Luvas firmes de trabalho rural que melhoram a pegada em ferramentas e armas (+3 ATQ, +3 DEF).',
      en: 'Sturdy leather work gloves that steady your grip on tools and weapons (+3 ATK, +3 DEF).',
    },
    sellPrice: 60,
    energyRestore: null,
  },
  gloves_archer: {
    id: 'gloves_archer',
    kind: 'gear',
    names: { 'pt-BR': 'Luvas do Arqueiro', en: 'Archer Gloves' },
    descriptions: {
      'pt-BR': 'Luvas de couro flexível com protetor de pulso (+7 ATQ, +4 DEF, +4% Vel.).',
      en: 'Supple leather shooting gloves with reinforced bracers (+7 ATK, +4 DEF, +4% Speed).',
    },
    sellPrice: 135,
    energyRestore: null,
  },
  gloves_iron: {
    id: 'gloves_iron',
    kind: 'gear',
    names: { 'pt-BR': 'Manoplas de Ferro', en: 'Iron Gauntlets' },
    descriptions: {
      'pt-BR': 'Manoplas articuladas de aço forjado para combate pesado (+9 ATQ, +8 DEF, +15 HP).',
      en: 'Articulated forged-iron gauntlets built for heavy dungeon combat (+9 ATK, +8 DEF, +15 HP).',
    },
    sellPrice: 220,
    energyRestore: null,
  },
  gloves_noble: {
    id: 'gloves_noble',
    kind: 'gear',
    names: { 'pt-BR': 'Luvas Nobres de Seda', en: 'Noble Silk Gloves' },
    descriptions: {
      'pt-BR': 'Luvas refinadas com fios dourados do Ateliê do Valentin (+4 ATQ, +5 DEF, +5 Sorte/Sab.).',
      en: 'Refined gold-threaded gloves tailored at Valentin’s Atelier (+4 ATK, +5 DEF, +5 Luck/Wis).',
    },
    sellPrice: 160,
    energyRestore: null,
  },
  weapon_oak_bow: {
    id: 'weapon_oak_bow',
    kind: 'gear',
    names: { 'pt-BR': 'Arco de Carvalho', en: 'Oak Bow' },
    descriptions: {
      'pt-BR': 'Arco recurvo entalhado em carvalho maduro com corda tensa (+20 ATQ, +6% Vel., +2 Sorte/Sab.).',
      en: 'Recurve bow carved from seasoned valley oak (+20 ATK, +6% Speed, +2 Luck/Wis).',
    },
    sellPrice: 175,
    energyRestore: null,
  },
  weapon_mystic_staff: {
    id: 'weapon_mystic_staff',
    kind: 'gear',
    names: { 'pt-BR': 'Cajado Místico', en: 'Mystic Staff' },
    descriptions: {
      'pt-BR': 'Cajado arcano coroado por uma gema esmeralda encantada por Vespera (+24 ATQ, +6 Sorte/Sab.).',
      en: 'Arcane staff crowned with an emerald crystal enchanted by Vespera (+24 ATK, +6 Luck/Wis).',
    },
    sellPrice: 270,
    energyRestore: null,
  },
  weapon_runic_sword: {
    id: 'weapon_runic_sword',
    kind: 'gear',
    names: { 'pt-BR': 'Espada Rúnica', en: 'Runic Sword' },
    descriptions: {
      'pt-BR': 'Relíquia lendária gravada com runas antigas do Vale (+42 ATQ, +4 DEF, +20 HP, +5 Sorte/Sab.).',
      en: 'Legendary blade etched with ancient valley runes (+42 ATK, +4 DEF, +20 HP, +5 Luck/Wis).',
    },
    sellPrice: 520,
    energyRestore: null,
  },
  weapon_obsidian_axe: {
    id: 'weapon_obsidian_axe',
    kind: 'gear',
    names: { 'pt-BR': 'Machado de Guerra de Obsidiana', en: 'Obsidian Battleaxe' },
    descriptions: {
      'pt-BR': 'Machado de batalha de lâmina vulcânica capaz de partir qualquer defesa (+48 ATQ, +4 DEF, +10% Vel.).',
      en: 'Volcanic-edged battleaxe forged to cleave through any foe (+48 ATK, +4 DEF, +10% Speed).',
    },
    sellPrice: 540,
    energyRestore: null,
  },
  engagement_amulet: {
    id: 'engagement_amulet',
    kind: 'forage',
    names: { 'pt-BR': 'Anel & Amuleto de Compromisso', en: 'Commitment Ring & Amulet' },
    descriptions: {
      'pt-BR':
        'Joia tradicional de Cinzaverde forjada em ouro e esmeralda. Presenteie um morador com 8+ corações (com a Casa Reformada Nv. 2) para celebrar o casamento!',
      en: 'Traditional Cinzaverde gold-and-emerald keepsake. Present to an eligible villager at 8+ hearts (with Upgraded House Lv. 2) to celebrate your wedding!',
    },
    sellPrice: 225,
    energyRestore: null,
  },
  meat_poultry: {
    id: 'meat_poultry',
    kind: 'food',
    names: { 'pt-BR': 'Carne de Ave', en: 'Poultry Meat' },
    descriptions: {
      'pt-BR': 'Carne fresca obtida ao caçar aves. Pode ser cozinhada na cozinha ou vendida.',
      en: 'Fresh meat obtained by hunting birds. Can be cooked in your kitchen or sold.',
    },
    sellPrice: 28,
    energyRestore: 14,
  },
  meat_beef: {
    id: 'meat_beef',
    kind: 'food',
    names: { 'pt-BR': 'Carne Bovina', en: 'Beef' },
    descriptions: {
      'pt-BR': 'Corte bovino obtido ao abater gado da fazenda. Utilizável na cozinha ou venda.',
      en: 'Rich beef cut obtained from slaughtering livestock. Usable in cooking or sold.',
    },
    sellPrice: 48,
    energyRestore: 18,
  },
  meat_pork: {
    id: 'meat_pork',
    kind: 'food',
    names: { 'pt-BR': 'Carne Suína', en: 'Pork' },
    descriptions: {
      'pt-BR': 'Corte suíno obtido ao abater porcos. Pode ser preparado no fogão ou vendido.',
      en: 'Fresh pork cut obtained from slaughtering pigs. Can be cooked at the stove or sold.',
    },
    sellPrice: 42,
    energyRestore: 16,
  },
  meat_game: {
    id: 'meat_game',
    kind: 'food',
    names: { 'pt-BR': 'Carne de Caça', en: 'Wild Game Meat' },
    descriptions: {
      'pt-BR': 'Carne silvestre obtida ao caçar animais do bosque. Muito nutritiva quando assada.',
      en: 'Wild game meat hunted in the woods. Hearty and nourishing when roasted.',
    },
    sellPrice: 36,
    energyRestore: 15,
  },
  food_assado_cacador: {
    id: 'food_assado_cacador',
    kind: 'food',
    names: { 'pt-BR': 'Assado do Caçador', en: "Hunter's Roast" },
    descriptions: {
      'pt-BR': 'Carne assada com ervas do vale (+65 Energia, +40 HP e +25% Dano por 3 min).',
      en: 'Herb-roasted meat platter (+65 Energy, +40 HP, and +25% Damage for 3 min).',
    },
    sellPrice: 95,
    energyRestore: 65,
  },
  valdir_pamphlet: {
    id: 'valdir_pamphlet',
    kind: 'drop',
    names: { 'pt-BR': 'Panfleto do Valdir', en: "Valdir's Pamphlet" },
    descriptions: {
      'pt-BR':
        'Folheto amarelo dobrado distribuído pelo Irmão Valdir na Praça Central. Use com [X]/[Espaço] para ler teorias hilárias!',
      en: 'Folded yellow flyer handed out by Brother Valdir in Central Square. Use with [X]/[Space] to read hilarious theories!',
    },
    sellPrice: 5,
    energyRestore: null,
  },
  seed_tree_common: {
    id: 'seed_tree_common',
    kind: 'seed',
    names: { 'pt-BR': 'Semente de Árvore Comum', en: 'Common Tree Seed' },
    descriptions: {
      'pt-BR':
        'Plante no solo da Fazenda. Cresce por dia sem precisar regar: Dia 0 semente, Dias 1–2 broto, Dias 3–4 árvore jovem e Dia 5+ árvore adulta cortável!',
      en: 'Plant on Farm soil. Grows daily without water: Day 0 seed, Days 1–2 sprout, Days 3–4 young tree, Day 5+ choppable adult tree!',
    },
    sellPrice: 12,
    energyRestore: null,
    weight: 0.05,
  },
  seed_tree_fruit: {
    id: 'seed_tree_fruit',
    kind: 'seed',
    names: { 'pt-BR': 'Semente de Árvore Frutífera', en: 'Fruit Tree Seed' },
    descriptions: {
      'pt-BR':
        'Plante no solo da Fazenda. Dia 0 semente, Dias 1–2 broto, Dias 3–4 jovem e Dia 5+ árvore adulta que produz maçãs!',
      en: 'Plant on Farm soil. Day 0 seed, Days 1–2 sprout, Days 3–4 young tree, and Day 5+ adult apple-bearing tree!',
    },
    sellPrice: 25,
    energyRestore: null,
    weight: 0.05,
  },
  machine_stone_mill: {
    id: 'machine_stone_mill',
    kind: 'processed',
    names: { 'pt-BR': 'Moinho de Pedra', en: 'Stone Mill' },
    descriptions: {
      'pt-BR':
        'Estação móvel para a Fazenda. Posicione em qualquer espaço livre para moer Trigo Dourado em Farinha! Pode ser recolhida e movida quando quiser.',
      en: 'Movable Farm station. Place on any open farm tile to grind Golden Wheat into Flour! Can be picked up and moved anytime.',
    },
    sellPrice: 120,
    energyRestore: null,
    weight: 2.5,
  },
  machine_rustic_oven: {
    id: 'machine_rustic_oven',
    kind: 'processed',
    names: { 'pt-BR': 'Forno Rústico', en: 'Rustic Oven' },
    descriptions: {
      'pt-BR':
        'Estação móvel para a Fazenda. Posicione onde preferir para assar Pão da Clara, Geleia, Queijo e Maionese. Pode ser recolhida e movida!',
      en: 'Movable Farm station. Place anywhere on your Farm to bake Clara Bread, Jam, Cheese, and Mayo. Can be picked up and moved anytime!',
    },
    sellPrice: 160,
    energyRestore: null,
    weight: 3.0,
  },
  machine_alchemy_bench: {
    id: 'machine_alchemy_bench',
    kind: 'processed',
    names: { 'pt-BR': 'Bancada de Alquimia', en: 'Alchemy & Compost Bench' },
    descriptions: {
      'pt-BR':
        'Estação móvel para a Fazenda. Produz Biofertilizante, Adubo Acelerador e itens artesanais. Pode ser recolhida e movida livremente!',
      en: 'Movable Farm station. Crafts Bio-Fertilizer, Accelerator Compost, and artisan formulas. Pick up and relocate anytime!',
    },
    sellPrice: 180,
    energyRestore: null,
    weight: 2.6,
  },
  machine_smelting_furnace: {
    id: 'machine_smelting_furnace',
    kind: 'processed',
    names: { 'pt-BR': 'Fornalha de Fundição', en: 'Smelting Furnace' },
    descriptions: {
      'pt-BR':
        'Estação móvel para a Fazenda. Funde minérios de Cobre, Ferro, Ouro e Cristal em barras puras. Pode ser recolhida e movida quando quiser!',
      en: 'Movable Farm station. Smelts Copper, Iron, Gold, and Crystal ore into pure bars. Pick up and relocate anytime!',
    },
    sellPrice: 210,
    energyRestore: null,
    weight: 3.5,
  },
  machine_campfire: {
    id: 'machine_campfire',
    kind: 'processed',
    names: { 'pt-BR': 'Fogueira de Acampamento', en: 'Outdoor Campfire' },
    descriptions: {
      'pt-BR':
        'Posicione ao ar livre na Fazenda para iluminar a noite e cozinhar pratos quentes! Apaga automaticamente na chuva — reacenda quando o tempo firmar.',
      en: 'Place outdoors on your Farm for warm night light and outdoor cooking! Automatically extinguishes in rain — relight once clear.',
    },
    sellPrice: 35,
    energyRestore: null,
    weight: 1.2,
  },
  food_caldo_abobora_nabo: {
    id: 'food_caldo_abobora_nabo',
    kind: 'food',
    names: { 'pt-BR': 'Caldo Cremoso do Vale', en: 'Creamy Valley Broth' },
    descriptions: {
      'pt-BR': 'Caldo aveludado de nabo da bruma com leite fresco e ervas. Restaura +72 Energia e +25 HP.',
      en: 'Velvety mist-turnip broth simmered with fresh milk and herbs. Restores +72 Energy and +25 HP.',
    },
    sellPrice: 95,
    energyRestore: 72,
  },
  food_pao_alho_ervas: {
    id: 'food_pao_alho_ervas',
    kind: 'food',
    names: { 'pt-BR': 'Pão de Ervas da Fazenda', en: 'Farmhouse Herb Bread' },
    descriptions: {
      'pt-BR': 'Pão dourado assado com erva-doce e ervas aromáticas. Restaura +64 Energia e reduz gasto de ferramentas.',
      en: 'Golden crusty loaf baked with ash fennel and fragrant herbs. Restores +64 Energy and boosts vitality.',
    },
    sellPrice: 88,
    energyRestore: 64,
  },
  food_pao_mel_dourado: {
    id: 'food_pao_mel_dourado',
    kind: 'food',
    names: { 'pt-BR': 'Pão de Mel Dourado', en: 'Golden Honey Loaf' },
    descriptions: {
      'pt-BR': 'Bolo-pão macio glaceado com mel silvestre e maçã. Restaura +88 Energia e +10% Carisma por 3 min.',
      en: 'Soft spiced honey loaf glazed with wild honey and apple. Restores +88 Energy and boosts Charisma.',
    },
    sellPrice: 125,
    energyRestore: 88,
  },
  food_cha_lavanda: {
    id: 'food_cha_lavanda',
    kind: 'food',
    names: { 'pt-BR': 'Chá Calmante de Lavanda', en: 'Soothing Lavender Tea' },
    descriptions: {
      'pt-BR': 'Infusão perfumada de lavanda cinza com mel. Restaura +58 Energia e acelera passos por 3 min.',
      en: 'Fragrant grey-lavender infusion sweetened with honey. Restores +58 Energy and quickens footsteps.',
    },
    sellPrice: 78,
    energyRestore: 58,
  },
  food_cha_frutas_quente: {
    id: 'food_cha_frutas_quente',
    kind: 'food',
    names: { 'pt-BR': 'Chá Quente de Frutas', en: 'Spiced Berry & Apple Tea' },
    descriptions: {
      'pt-BR': 'Bebida aromática de maçã e frutas silvestres servida fumegante. Restaura +68 Energia.',
      en: 'Steaming aromatic infusion of wild berries and orchard apple. Restores +68 Energy.',
    },
    sellPrice: 84,
    energyRestore: 68,
  },
  food_espetinho_fogueira: {
    id: 'food_espetinho_fogueira',
    kind: 'food',
    names: { 'pt-BR': 'Espetinho na Brasa', en: 'Campfire Ember Skewers' },
    descriptions: {
      'pt-BR': 'Espetinho suculento de carne e cogumelos assado na brasa viva. Restaura +92 Energia e +25% Dano por 3 min.',
      en: 'Juicy meat and mushroom skewers roasted over glowing embers. Restores +92 Energy and +25% Damage.',
    },
    sellPrice: 135,
    energyRestore: 92,
  },
  food_prato_mineiro: {
    id: 'food_prato_mineiro',
    kind: 'food',
    names: { 'pt-BR': 'Prato Reforçado do Mineiro', en: "Miner's Hearty Platter" },
    descriptions: {
      'pt-BR': 'Refeição completa com ovo, queijo artesanal, carne e pão rústico. Restaura +118 Energia e +45 HP!',
      en: 'Complete platter of egg, artisan cheese, meat, and rustic bread. Restores +118 Energy and +45 HP!',
    },
    sellPrice: 165,
    energyRestore: 118,
  },
};

const ITEM_WEIGHT_OVERRIDES: Partial<Record<ItemId, number>> = {
  marble_block: 4.5,
  gold_ore: 2.5,
  bar_gold: 2.4,
  bar_crystal: 2.2,
  iron_ore: 2.0,
  bar_iron: 1.9,
  copper_ore: 1.6,
  bar_copper: 1.5,
  stone: 1.5,
  coal: 1.0,
  hardwood: 1.2,
  wood: 0.8,
  mist_quartz: 1.1,
  emerald_crystal: 1.1,
  hay_bundle: 0.5,
  forage_pinecone: 0.15,
  forage_apple: 0.25,
  phosphor_mushroom: 0.2,
  forage_swamp_mushroom: 0.2,
  rare_herb: 0.12,
  forage_wild_berries: 0.12,
};

export function getItemUnitWeight(itemId: ItemId): number {
  const def = ITEM_CATALOG[itemId];
  if (!def) return 0.25;
  if (typeof def.weight === 'number') return def.weight;
  const override = ITEM_WEIGHT_OVERRIDES[itemId];
  if (typeof override === 'number') return override;
  switch (def.kind) {
    case 'tool':
      return 0.4;
    case 'seed':
      return 0.05;
    case 'fertilizer':
      return 0.3;
    case 'crop':
      return 0.35;
    case 'food':
      return 0.4;
    case 'processed':
      return 0.5;
    case 'fish':
      return 0.7;
    case 'ore':
      return 1.4;
    case 'forage':
      return 0.2;
    case 'drop':
      return 0.35;
    case 'gear':
      return 0.8;
    default:
      return 0.3;
  }
}

// Hydrate explicit numeric `weight` on every ITEM_CATALOG entry for direct UI & logic lookups
for (const key of Object.keys(ITEM_CATALOG) as ItemId[]) {
  ITEM_CATALOG[key].weight = getItemUnitWeight(key);
}

export interface InventorySlot {
  index: number;
  id: ItemId | null;
  kind: ItemKind | null;
  cropId?: CropId;
  quantity: number | null; // null for permanent tools or empty slots
}

export interface PlantedCrop {
  cropId: CropId;
  daysGrown: number;
  stage: 0 | 1 | 2 | 3 | 4;
  isRegrowing: boolean;
  regrowDaysLeft: number;
}

export interface ArableTileState {
  col: number;
  row: number;
  tilled: boolean;
  watered: boolean;
  fertilizer: FertilizerType;
  crop: PlantedCrop | null;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface FarmParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface PlantedTreeState {
  id: string;
  col: number;
  row: number;
  treeType: 'common' | 'fruit';
  daysGrown: number; // Day 0 = planted seed, Days 1-2 = sprout, Days 3-4 = young tree, Day 5+ = adult tree
  stage: 0 | 1 | 2 | 3 | 4;
  hasFruit: boolean;
  hp: number;
  stump: boolean;
  shakeTimer: number;
}

export function computePlantedTreeStage(daysGrown: number): 0 | 1 | 2 | 3 | 4 {
  if (daysGrown <= 0) return 0;
  if (daysGrown <= 2) return 1;
  if (daysGrown === 3) return 2;
  if (daysGrown === 4) return 3;
  return 4;
}

export interface FarmWeedState {
  col: number;
  row: number;
  size: 'small' | 'large';
}

export interface UseActionResult {
  performed: boolean;
  kind: 'till' | 'water' | 'plant' | 'eat' | 'fertilize' | 'weed' | 'plant_tree' | 'none';
  outOfEnergy: boolean;
  outOfWater?: boolean;
  alreadyFertilized?: boolean;
  blockedByWeed?: boolean;
  energyRestored?: number;
  col: number;
  row: number;
}

export interface HarvestResult {
  harvested: boolean;
  inventoryFull: boolean;
  cropId?: CropId;
  quantity: number;
  regrew: boolean;
  col: number;
  row: number;
}

export interface EatResult {
  ate: boolean;
  alreadyFull: boolean;
  restored: number;
  itemId?: ItemId;
}

export interface ShipResult {
  itemsShipped: number;
  goldEarned: number;
  bonusApplied: boolean;
}

export const ARABLE_BOUNDS = {
  MIN_COL: 6,
  MAX_COL: 18,
  MIN_ROW: 10,
  MAX_ROW: 15,
} as const;

/** Year-round climate-controlled soil bed inside interior_estufa.jpg (640x360 grid) */
export const GREENHOUSE_BOUNDS = {
  MIN_COL: 4,
  MAX_COL: 15,
  MIN_ROW: 5,
  MAX_ROW: 8,
} as const;

export class FarmingSystem {
  /** Expandable Backpack inventory: Small (12 slots) -> Medium (24 slots) -> Large Explorer (36 slots); slots 0..5 are the Quick Hotbar */
  public inventory: InventorySlot[] = [];
  /** Persistent 36-slot Farmhouse Storage Chest */
  public chest: InventorySlot[] = [];
  public backpackTier: BackpackTier = 1;
  public backpackUpgraded = false;
  public selectedSlot = 0;

  public gold = 100;
  public day = 1;
  public energy: number = ENERGY_CONFIG.MAX;
  public maxEnergy: number = ENERGY_CONFIG.MAX;

  public totalHarvested = 0;
  public dailyGoldEarned = 0;
  public pendingShippedGold = 0;
  public dailyHarvests = 0;
  public shippedItemsToday = 0;
  public harvestedCounts: Record<CropId, number> = {
    mist_turnip: 0,
    golden_wheat: 0,
    ash_fennel: 0,
    wall_strawberry: 0,
    eternal_pact_flower: 0,
    forbidden_mist: 0,
  };

  public tiles: Map<string, ArableTileState> = new Map();
  public sprinklers: PlacedSprinkler[] = [];
  public greenhouseTiles: Map<string, ArableTileState> = new Map();
  public greenhouseSprinklers: PlacedSprinkler[] = [];
  public plantedTrees: PlantedTreeState[] = [];
  public weeds: FarmWeedState[] = [];
  public sprinklerSprayTimer = 0;
  public wateringCanWater = 20;
  public shippedItemsLog: ShippedItemEntry[] = [];
  public floatingTexts: FloatingText[] = [];
  public particles: FarmParticle[] = [];

  public get plots(): Map<string, ArableTileState> {
    return this.tiles;
  }

  public getPlot(col: number, row: number): ArableTileState | null {
    return this.getTile(col, row, false);
  }

  public getWateringCanMaxWater(level: ToolLevel): number {
    const capacities: Record<ToolLevel, number> = {
      1: 20,
      2: 30,
      3: 45,
      4: 60,
      5: 80,
      6: 110,
    };
    return capacities[level] ?? 20;
  }

  public refillWateringCan(level: ToolLevel): number {
    const max = this.getWateringCanMaxWater(level);
    this.wateringCanWater = max;
    return max;
  }

  constructor() {
    this.reset();
  }

  public expandBackpack(targetTier: 2 | 3 | 4 = 2): boolean {
    if (this.backpackTier >= targetTier) return false;
    this.backpackTier = targetTier;
    this.backpackUpgraded = targetTier >= 2;
    const targetSlots = BACKPACK_TIER_SLOTS[targetTier];
    while (this.inventory.length < targetSlots) {
      this.inventory.push({
        index: this.inventory.length,
        id: null,
        kind: null,
        quantity: null,
      });
    }
    return true;
  }

  public hasItem(itemId: ItemId): boolean {
    return this.inventory.some(
      (s) => s.id === itemId && (s.quantity === null || s.quantity > 0)
    );
  }

  public reset(): void {
    this.selectedSlot = 0;
    this.backpackTier = 1;
    this.backpackUpgraded = false;
    this.gold = 100;
    this.day = 1;
    this.maxEnergy = ENERGY_CONFIG.MAX;
    this.energy = this.maxEnergy;
    this.totalHarvested = 0;
    this.dailyGoldEarned = 0;
    this.pendingShippedGold = 0;
    this.dailyHarvests = 0;
    this.shippedItemsToday = 0;
    this.shippedItemsLog = [];
    this.harvestedCounts = {
      mist_turnip: 0,
      golden_wheat: 0,
      ash_fennel: 0,
      wall_strawberry: 0,
      eternal_pact_flower: 0,
      forbidden_mist: 0,
    };

    // Starter kit: basic tools + 5 Turnip Seeds + 1 Iron Helmet & 1 Wooden Sword in Backpack for immediate visual equip testing!
    this.inventory = [
      { index: 0, id: 'hoe', kind: 'tool', quantity: null },
      { index: 1, id: 'watering_can', kind: 'tool', quantity: null },
      { index: 2, id: 'axe', kind: 'tool', quantity: null },
      { index: 3, id: 'iron_pickaxe', kind: 'tool', quantity: null },
      { index: 4, id: 'scythe', kind: 'tool', quantity: null },
      { index: 5, id: 'seed_mist_turnip', kind: 'seed', cropId: 'mist_turnip', quantity: 5 },
      { index: 6, id: 'gear_helmet_iron', kind: 'gear', quantity: 1 },
      { index: 7, id: 'rusty_sword', kind: 'tool', quantity: null },
      { index: 8, id: 'milk_pail', kind: 'tool', quantity: null },
      { index: 9, id: 'shears', kind: 'tool', quantity: null },
      { index: 10, id: 'shovel', kind: 'tool', quantity: null },
    ];
    const startSlots = BACKPACK_TIER_SLOTS[this.backpackTier];
    for (let i = this.inventory.length; i < startSlots; i++) {
      this.inventory.push({ index: i, id: null, kind: null, quantity: null });
    }

    this.chest = [];
    for (let i = 0; i < CHEST_SIZE; i++) {
      this.chest.push({ index: i, id: null, kind: null, quantity: null });
    }

    // Free-form Stardew-style Farm: players can till & plant on ANY open grass tile!
    this.tiles.clear();

    this.greenhouseTiles.clear();
    for (let r = GREENHOUSE_BOUNDS.MIN_ROW; r <= GREENHOUSE_BOUNDS.MAX_ROW; r++) {
      for (let c = GREENHOUSE_BOUNDS.MIN_COL; c <= GREENHOUSE_BOUNDS.MAX_COL; c++) {
        this.greenhouseTiles.set(this.key(c, r), {
          col: c,
          row: r,
          tilled: true, // Rich dark greenhouse soil ready for planting or watering!
          watered: false,
          fertilizer: 'none',
          crop: null,
        });
      }
    }

    this.sprinklers = [];
    this.greenhouseSprinklers = [];
    this.plantedTrees = [];
    this.weeds = [
      { col: 7, row: 11, size: 'small' },
      { col: 15, row: 12, size: 'large' },
      { col: 11, row: 14, size: 'small' },
    ];
    this.sprinklerSprayTimer = 0;
    this.wateringCanWater = 20;
    this.floatingTexts = [];
    this.particles = [];
  }

  public getWeedAt(col: number, row: number): FarmWeedState | null {
    return this.weeds.find((w) => w.col === col && w.row === row) ?? null;
  }

  public removeWeedAt(col: number, row: number): FarmWeedState | null {
    const idx = this.weeds.findIndex((w) => w.col === col && w.row === row);
    if (idx < 0) return null;
    const [removed] = this.weeds.splice(idx, 1);
    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 16;
    this.spawnBurst(cx, cy, '#4C7E56', '#76A962', 9);
    return removed;
  }

  /**
   * Spawns periodic weeds on free tiles inside or adjacent to farm plots each new morning.
   * Existing small weeds may also grow into large weeds if neglected.
   */
  public spawnDailyFarmWeeds(canPlaceOnTile: (col: number, row: number) => boolean): number {
    // Mature some existing small weeds into large weeds
    for (const w of this.weeds) {
      if (w.size === 'small' && Math.random() < 0.35) {
        w.size = 'large';
      }
    }

    const MAX_WEEDS = 18;
    if (this.weeds.length >= MAX_WEEDS) return 0;

    // Candidate pool: tiles inside ARABLE_BOUNDS + 1-tile border AND tiles adjacent to any planted crop
    const candidateKeys = new Set<string>();
    for (let r = ARABLE_BOUNDS.MIN_ROW - 1; r <= ARABLE_BOUNDS.MAX_ROW + 1; r++) {
      for (let c = ARABLE_BOUNDS.MIN_COL - 1; c <= ARABLE_BOUNDS.MAX_COL + 1; c++) {
        candidateKeys.add(`${c},${r}`);
      }
    }
    this.tiles.forEach((t) => {
      if (t.tilled || t.crop) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            candidateKeys.add(`${t.col + dc},${t.row + dr}`);
          }
        }
      }
    });

    const validSpots: Array<{ col: number; row: number }> = [];
    for (const key of candidateKeys) {
      const [cStr, rStr] = key.split(',');
      const col = Number(cStr);
      const row = Number(rStr);
      if (this.getWeedAt(col, row)) continue;
      if (this.getPlantedTreeAt(col, row)) continue;
      if (this.getSprinklerAt(col, row, false)) continue;
      const tile = this.getTile(col, row, false);
      // Do not overwrite an already growing mature crop tile; weeds spawn on free or empty tilled tiles adjacent to crops
      if (tile?.crop) continue;
      if (!canPlaceOnTile(col, row)) continue;
      validSpots.push({ col, row });
    }

    if (validSpots.length === 0) return 0;
    const shuffled = validSpots.sort(() => Math.random() - 0.5);
    const toSpawn = Math.min(MAX_WEEDS - this.weeds.length, 2 + Math.floor(Math.random() * 4)); // 2–5 weeds/day
    let spawned = 0;
    for (let i = 0; i < toSpawn && i < shuffled.length; i++) {
      const spot = shuffled[i];
      this.weeds.push({
        col: spot.col,
        row: spot.row,
        size: Math.random() < 0.32 ? 'large' : 'small',
      });
      spawned += 1;
    }
    return spawned;
  }

  public getPlantedTreeAt(col: number, row: number): PlantedTreeState | null {
    return this.plantedTrees.find((t) => t.col === col && t.row === row) ?? null;
  }

  public plantTreeSeed(col: number, row: number, treeType: 'common' | 'fruit'): boolean {
    if (this.getPlantedTreeAt(col, row)) return false;
    if (this.getWeedAt(col, row)) return false;
    if (this.getSprinklerAt(col, row, false)) return false;
    const tile = this.getTile(col, row, false);
    if (tile?.crop) return false;

    this.plantedTrees.push({
      id: `ptree-${col}-${row}-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      col,
      row,
      treeType,
      daysGrown: 0,
      stage: 0,
      hasFruit: false,
      hp: 1,
      stump: false,
      shakeTimer: 0.22,
    });
    this.consumeOneFromSlot(this.selectedSlot);
    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 16;
    this.spawnBurst(cx, cy, '#4C7E56', '#D9B45B', 10);
    return true;
  }

  public getPlantedTreeColliders(): Rect[] {
    const out: Rect[] = [];
    for (const t of this.plantedTrees) {
      // Only adult trees (Day 5+, stage 4) block movement with normal trunk collision
      if (t.stump || t.stage < 4) continue;
      const cx = t.col * WORLD.TILE_SIZE + 16;
      const baseY = t.row * WORLD.TILE_SIZE + 26;
      out.push({ x: cx - 8, y: baseY - 10, w: 16, h: 10 });
    }
    return out;
  }

  /**
   * Advances all player-planted farm trees by +1 day WITHOUT requiring water:
   * - Day 0: Planted seed (stage 0)
   * - Days 1-2: Sprout / small sapling (stage 1)
   * - Days 3-4: Young tree (stage 2 -> stage 3)
   * - Day 5+: Adult tree (stage 4, choppable + normal trunk collider + fruit rotation)
   */
  public advancePlantedTreesDay(): void {
    const matureFruitTrees: PlantedTreeState[] = [];
    for (const t of this.plantedTrees) {
      if (t.stump) continue;
      t.hasFruit = false;
      t.daysGrown = (typeof t.daysGrown === 'number' ? t.daysGrown : t.stage >= 4 ? 5 : t.stage) + 1;
      t.stage = computePlantedTreeStage(t.daysGrown);
      t.hp = t.stage === 4 ? 4 : t.stage >= 2 ? 2 : 1;
      if (t.stage === 4 && t.treeType === 'fruit') {
        matureFruitTrees.push(t);
      }
    }
    // ~15% daily fruit rotation across mature planted fruit trees
    for (const ft of matureFruitTrees) {
      if (Math.random() < 0.15) {
        ft.hasFruit = true;
      }
    }
  }

  public getSprinklerAt(col: number, row: number, inGreenhouse = false): PlacedSprinkler | null {
    const list = inGreenhouse ? this.greenhouseSprinklers : this.sprinklers;
    return list.find((s) => s.col === col && s.row === row) ?? null;
  }

  public placeSprinkler(col: number, row: number, tier: SprinklerTier, inGreenhouse = false): boolean {
    if (this.getSprinklerAt(col, row, inGreenhouse)) return false;
    const list = inGreenhouse ? this.greenhouseSprinklers : this.sprinklers;
    list.push({ col, row, tier });
    // Trigger an immediate brief watering preview & mist burst so the player sees it working right away!
    this.applySingleSprinklerWatering({ col, row, tier }, inGreenhouse);
    this.sprinklerSprayTimer = Math.max(this.sprinklerSprayTimer, 3.2);
    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 16;
    this.spawnBurst(
      cx,
      cy,
      tier === 'mist' ? '#3FE0A0' : '#6EC6E6',
      tier === 'quality' ? '#E8A849' : '#A6FFE0',
      12
    );
    return true;
  }

  public getSprinklerOffsets(tier: SprinklerTier): Array<{ dc: number; dr: number }> {
    const out: Array<{ dc: number; dr: number }> = [];
    if (tier === 'basic') {
      out.push({ dc: 0, dr: -1 }, { dc: 0, dr: 1 }, { dc: -1, dr: 0 }, { dc: 1, dr: 0 });
    } else if (tier === 'quality') {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dc === 0 && dr === 0) continue;
          out.push({ dc, dr });
        }
      }
    } else {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          if (dc === 0 && dr === 0) continue;
          out.push({ dc, dr });
        }
      }
    }
    return out;
  }

  private applySingleSprinklerWatering(sprinkler: PlacedSprinkler, inGreenhouse = false): number {
    let wateredCount = 0;
    for (const off of this.getSprinklerOffsets(sprinkler.tier)) {
      const tile = this.getTile(sprinkler.col + off.dc, sprinkler.row + off.dr, inGreenhouse);
      if (tile && tile.tilled) {
        tile.watered = true;
        wateredCount += 1;
      }
    }
    return wateredCount;
  }

  public waterAllGreenhouseTiles(): number {
    let count = 0;
    this.greenhouseTiles.forEach((t) => {
      if (t.tilled && !t.watered) {
        t.watered = true;
        count += 1;
      }
    });
    return count;
  }

  public getGreenhousePlantedCount(): number {
    let count = 0;
    this.greenhouseTiles.forEach((t) => {
      if (t.crop) count += 1;
    });
    return count;
  }

  public hasFloweringFarmCrop(): boolean {
    for (const tile of this.tiles.values()) {
      if (
        tile.crop &&
        tile.crop.stage >= 2 &&
        (tile.crop.cropId === 'ash_fennel' ||
          tile.crop.cropId === 'wall_strawberry' ||
          tile.crop.cropId === 'eternal_pact_flower')
      ) {
        return true;
      }
    }
    return false;
  }

  /**
   * Computes the target tile list for upgraded Hoe / Watering Can when charged:
   * - Lv 1: 1 tile
   * - Lv 2 (Copper): 3 tiles in a forward line
   * - Lv 3 (Iron): 5 tiles in a forward line
   * - Lv 4 (Gold) & Lv 5 (Emerald Mist): 3×3 = 9 tiles centered 1 tile ahead
   */
  public getAffectedTilesForTool(
    baseCol: number,
    baseRow: number,
    facing: Direction,
    level: ToolLevel,
    charged: boolean,
    maxCols: number = WORLD.EXPANDED_COLS,
    maxRows: number = WORLD.EXPANDED_ROWS
  ): Array<{ col: number; row: number }> {
    if (!charged || level <= 1) {
      return [{ col: baseCol, row: baseRow }];
    }
    const result: Array<{ col: number; row: number }> = [];
    const pushClamped = (c: number, r: number) => {
      if (c >= 0 && c < maxCols && r >= 0 && r < maxRows) {
        result.push({ col: c, row: r });
      }
    };

    const dc = facing === 'east' ? 1 : facing === 'west' ? -1 : 0;
    const dr = facing === 'south' ? 1 : facing === 'north' ? -1 : 0;

    if (level === 2 || level === 3) {
      const len = level === 2 ? 3 : 5;
      for (let i = 0; i < len; i++) {
        pushClamped(baseCol + dc * i, baseRow + dr * i);
      }
      return result;
    }

    // Level 4 & 5: 3×3 area centered 1 step forward from baseCol/baseRow
    const centerC = baseCol + dc;
    const centerR = baseRow + dr;
    for (let r = centerR - 1; r <= centerR + 1; r++) {
      for (let c = centerC - 1; c <= centerC + 1; c++) {
        pushClamped(c, r);
      }
    }
    return result;
  }

  /**
   * Applies charged multi-tile Hoe or Watering Can across a list of coordinates.
   */
  public useUpgradedToolOnTiles(
    toolId: 'hoe' | 'watering_can',
    coords: Array<{ col: number; row: number }>,
    level: ToolLevel,
    toolEnergyMultiplier = 1,
    inGreenhouse = false,
    canTillFarmTile?: (col: number, row: number) => boolean
  ): { performedCount: number; outOfEnergy: boolean; outOfWater?: boolean } {
    const baseCost = toolId === 'hoe' ? ENERGY_CONFIG.TILL_COST : ENERGY_CONFIG.WATER_COST;
    // Level 5 Emerald Mist halves energy cost; Lv 3-4 give 20-35% savings
    const levelMult = level === 5 ? 0.5 : level === 4 ? 0.65 : level === 3 ? 0.8 : 1;
    // Charged multi-tile action costs ~1.4x single tile rather than 9x, rewarding upgrades!
    const totalCost = Math.max(
      1,
      Math.round(baseCost * toolEnergyMultiplier * levelMult * (coords.length > 1 ? 1.4 : 1))
    );

    const eligible: ArableTileState[] = [];
    for (const pt of coords) {
      let tile = this.getTile(pt.col, pt.row, inGreenhouse);
      if (toolId === 'hoe') {
        if (this.getSprinklerAt(pt.col, pt.row, inGreenhouse)) continue;
        if (!inGreenhouse) {
          if (canTillFarmTile && !canTillFarmTile(pt.col, pt.row)) continue;
          if (!tile) {
            tile = this.ensureFarmTile(pt.col, pt.row);
          }
        }
        if (tile && !tile.tilled) {
          eligible.push(tile);
        }
      } else if (toolId === 'watering_can' && tile && tile.tilled && !tile.watered) {
        eligible.push(tile);
      }
    }

    if (eligible.length === 0) {
      return { performedCount: 0, outOfEnergy: false };
    }
    if (toolId === 'watering_can' && this.wateringCanWater <= 0) {
      return { performedCount: 0, outOfEnergy: false, outOfWater: true };
    }
    if (this.energy <= 0 || this.energy < totalCost) {
      return { performedCount: 0, outOfEnergy: true };
    }

    const activeTiles =
      toolId === 'watering_can' ? eligible.slice(0, this.wateringCanWater) : eligible;

    this.energy = Math.max(0, this.energy - totalCost);
    if (toolId === 'watering_can') {
      this.wateringCanWater = Math.max(0, this.wateringCanWater - activeTiles.length);
    }
    for (const tile of activeTiles) {
      const cx = tile.col * WORLD.TILE_SIZE + 16;
      const cy = tile.row * WORLD.TILE_SIZE + 16;
      if (toolId === 'hoe') {
        tile.tilled = true;
        tile.watered = false;
        this.spawnBurst(cx, cy, '#4A3528', level >= 4 ? '#E8A849' : '#604534', 6);
      } else {
        tile.watered = true;
        this.spawnBurst(cx, cy - 2, '#6EC6E6', level >= 4 ? '#3FE0A0' : '#A6FFE0', 7);
      }
    }
    return { performedCount: activeTiles.length, outOfEnergy: false };
  }

  public key(col: number, row: number): string {
    return `${col},${row}`;
  }

  public ensureFarmTile(col: number, row: number): ArableTileState {
    const k = this.key(col, row);
    let existing = this.tiles.get(k);
    if (!existing) {
      existing = {
        col,
        row,
        tilled: false,
        watered: false,
        fertilizer: 'none',
        crop: null,
      };
      this.tiles.set(k, existing);
    }
    return existing;
  }

  public isArable(
    col: number,
    row: number,
    inGreenhouse = false,
    canTillFarmTile?: (col: number, row: number) => boolean
  ): boolean {
    if (inGreenhouse) {
      const b = GREENHOUSE_BOUNDS;
      return col >= b.MIN_COL && col <= b.MAX_COL && row >= b.MIN_ROW && row <= b.MAX_ROW;
    }
    if (canTillFarmTile) {
      return canTillFarmTile(col, row);
    }
    return (
      col >= 2 &&
      col <= WORLD.EXPANDED_COLS - 3 &&
      row >= 3 &&
      row <= WORLD.EXPANDED_ROWS - 4
    );
  }

  public getTile(col: number, row: number, inGreenhouse = false): ArableTileState | null {
    const map = inGreenhouse ? this.greenhouseTiles : this.tiles;
    return map.get(this.key(col, row)) ?? null;
  }

  private clearSlot(slot: InventorySlot): void {
    slot.id = null;
    slot.kind = null;
    slot.cropId = undefined;
    slot.quantity = null;
  }

  /**
   * Purges any ghost non-tool slot with quantity <= 0 in both Backpack and House Chest.
   */
  public sanitizeAllSlots(): void {
    for (const slot of this.inventory) {
      if (slot.id !== null && slot.kind !== 'tool' && (slot.quantity === null || slot.quantity <= 0)) {
        this.clearSlot(slot);
      }
    }
    for (const slot of this.chest) {
      if (slot.id !== null && slot.kind !== 'tool' && (slot.quantity === null || slot.quantity <= 0)) {
        this.clearSlot(slot);
      }
    }
  }

  /**
   * Removes the first slot matching `itemId` (including permanent tools/weapons when shattered).
   */
  public removeItemById(itemId: ItemId): boolean {
    for (const slot of this.inventory) {
      if (slot.id === itemId) {
        this.clearSlot(slot);
        return true;
      }
    }
    for (const slot of this.chest) {
      if (slot.id === itemId) {
        this.clearSlot(slot);
        return true;
      }
    }
    return false;
  }

  public getHotbarSnapshots(): InventorySlotSnapshot[] {
    this.sanitizeAllSlots();
    return this.inventory.slice(0, HOTBAR_SIZE).map((s) => ({ ...s }));
  }

  public getInventorySnapshots(): InventorySlotSnapshot[] {
    this.sanitizeAllSlots();
    return this.inventory.map((s) => ({ ...s }));
  }

  public getChestSnapshots(): InventorySlotSnapshot[] {
    this.sanitizeAllSlots();
    return this.chest.map((s) => ({ ...s }));
  }

  /**
   * Moves an entire stack (or tool) from the player's Backpack slot into the 36-slot House Chest.
   * Strictly rejects empty or <= 0 quantity slots to prevent seed/item duplication.
   */
  public transferBagToChest(bagIndex: number): boolean {
    this.sanitizeAllSlots();
    const src = this.inventory[bagIndex];
    if (!src || !src.id) return false;
    const def = ITEM_CATALOG[src.id];
    if (!def) {
      this.clearSlot(src);
      return false;
    }
    if (src.kind !== 'tool') {
      if (src.quantity === null || src.quantity < 1) {
        this.clearSlot(src);
        return false;
      }
    }

    // Stackable items try to merge into an existing chest stack first
    if (src.quantity !== null) {
      if (src.quantity < 1) {
        this.clearSlot(src);
        return false;
      }
      const existing = this.chest.find(
        (s) => s.id === src.id && s.quantity !== null && s.quantity >= 1
      );
      if (existing && existing.quantity !== null) {
        existing.quantity += src.quantity;
        this.clearSlot(src);
        return true;
      }
    }

    const empty = this.chest.find((s) => s.id === null);
    if (!empty) return false;
    empty.id = src.id;
    empty.kind = src.kind;
    empty.cropId = src.cropId;
    empty.quantity = src.quantity;

    this.clearSlot(src);
    return true;
  }

  /**
   * Moves an entire stack (or tool) from the 36-slot House Chest back into the player's Backpack.
   * Strictly rejects empty or <= 0 quantity slots.
   */
  public transferChestToBag(chestIndex: number): boolean {
    this.sanitizeAllSlots();
    const src = this.chest[chestIndex];
    if (!src || !src.id) return false;
    const def = ITEM_CATALOG[src.id];
    if (!def) {
      this.clearSlot(src);
      return false;
    }
    if (src.kind !== 'tool') {
      if (src.quantity === null || src.quantity < 1) {
        this.clearSlot(src);
        return false;
      }
    }

    if (src.quantity !== null) {
      if (src.quantity < 1) {
        this.clearSlot(src);
        return false;
      }
      const existing = this.inventory.find(
        (s) => s.id === src.id && s.quantity !== null && s.quantity >= 1
      );
      if (existing && existing.quantity !== null) {
        existing.quantity += src.quantity;
        this.clearSlot(src);
        return true;
      }
    }

    const empty = this.inventory.find((s) => s.id === null);
    if (!empty) return false;
    empty.id = src.id;
    empty.kind = src.kind;
    empty.cropId = src.cropId;
    empty.quantity = src.quantity;

    this.clearSlot(src);
    return true;
  }

  public getEquippedSlot(): InventorySlot {
    if (this.selectedSlot < 0 || this.selectedSlot >= this.inventory.length) {
      return {
        index: -1,
        id: null,
        kind: null,
        quantity: 0,
      };
    }
    return this.inventory[this.selectedSlot];
  }

  public selectSlot(index: number): void {
    if (index === -1) {
      this.selectedSlot = -1;
      return;
    }
    this.selectedSlot = ((index % HOTBAR_SIZE) + HOTBAR_SIZE) % HOTBAR_SIZE;
  }

  public cycleSlot(delta: number): void {
    if (this.selectedSlot < 0) {
      this.selectedSlot = delta >= 0 ? 0 : HOTBAR_SIZE - 1;
      return;
    }
    this.selectSlot(this.selectedSlot + delta);
  }

  public restoreFullEnergy(bonus = 0): void {
    this.energy = this.maxEnergy + Math.max(0, bonus);
  }

  public addMaxEnergy(bonus: number): void {
    if (bonus <= 0) return;
    this.maxEnergy += bonus;
    this.energy = Math.min(this.maxEnergy + 15, this.energy + bonus);
  }

  /**
   * Swaps an inventory slot (0..11) into the currently active Quick Hotbar slot (0..5),
   * or selects it directly if it's already in the Quick Hotbar.
   */
  public equipOrSwapToActiveHotbar(inventoryIndex: number): boolean {
    if (inventoryIndex < 0 || inventoryIndex >= this.inventory.length) return false;

    if (inventoryIndex < HOTBAR_SIZE) {
      this.selectedSlot = inventoryIndex;
      return true;
    }

    const activeIdx = this.selectedSlot >= 0 && this.selectedSlot < HOTBAR_SIZE ? this.selectedSlot : 0;
    const targetSlot = this.inventory[inventoryIndex];
    const activeSlot = this.inventory[activeIdx];

    // Swap contents while preserving slot indices
    const temp = {
      id: activeSlot.id,
      kind: activeSlot.kind,
      cropId: activeSlot.cropId,
      quantity: activeSlot.quantity,
    };

    activeSlot.id = targetSlot.id;
    activeSlot.kind = targetSlot.kind;
    activeSlot.cropId = targetSlot.cropId;
    activeSlot.quantity = targetSlot.quantity;

    targetSlot.id = temp.id;
    targetSlot.kind = temp.kind;
    targetSlot.cropId = temp.cropId;
    targetSlot.quantity = temp.quantity;

    return true;
  }

  /**
   * Swaps ANY two inventory slots (between Hotbar 0..5 and Backpack 6..N, or within either).
   */
  public swapInventorySlots(idxA: number, idxB: number): boolean {
    if (
      idxA < 0 ||
      idxB < 0 ||
      idxA >= this.inventory.length ||
      idxB >= this.inventory.length ||
      idxA === idxB
    ) {
      return false;
    }
    const a = this.inventory[idxA];
    const b = this.inventory[idxB];
    const tmp = { id: a.id, kind: a.kind, cropId: a.cropId, quantity: a.quantity };
    a.id = b.id;
    a.kind = b.kind;
    a.cropId = b.cropId;
    a.quantity = b.quantity;
    b.id = tmp.id;
    b.kind = tmp.kind;
    b.cropId = tmp.cropId;
    b.quantity = tmp.quantity;
    return true;
  }

  /**
   * Discards an item from a specific inventory slot. Returns the discarded item info.
   */
  public discardInventorySlot(index: number): { id: ItemId; quantity: number } | null {
    if (index < 0 || index >= this.inventory.length) return null;
    const slot = this.inventory[index];
    if (!slot.id) return null;
    const removed = { id: slot.id, quantity: slot.quantity ?? 1 };
    slot.id = null;
    slot.kind = null;
    slot.cropId = undefined;
    slot.quantity = null;
    return removed;
  }

  /**
   * Clears ONLY Backpack slots (indices >= HOTBAR_SIZE), strictly protecting the 6 Quick Hotbar slots (0..5)!
   */
  public clearBackpackKeepingHotbar(): number {
    let cleared = 0;
    for (let i = HOTBAR_SIZE; i < this.inventory.length; i++) {
      const slot = this.inventory[i];
      if (slot.id && slot.kind !== 'tool') {
        slot.id = null;
        slot.kind = null;
        slot.cropId = undefined;
        slot.quantity = null;
        cleared += 1;
      }
    }
    return cleared;
  }

  /**
   * Interactive Shipping Box: ships a chosen quantity from a specific inventory slot.
   */
  public shipFromInventorySlot(
    slotIndex: number,
    requestedQty: number,
    priceMultiplier = 1
  ): { itemId: ItemId; quantity: number; goldEarned: number } | null {
    if (slotIndex < 0 || slotIndex >= this.inventory.length) return null;
    const slot = this.inventory[slotIndex];
    if (!slot.id || slot.kind === 'tool') return null;
    const def = ITEM_CATALOG[slot.id];
    if (!def || def.sellPrice === null || def.sellPrice <= 0) return null;
    const avail = slot.quantity ?? 1;
    const qty = Math.max(1, Math.min(avail, requestedQty));
    const unitPrice = Math.max(1, Math.round(def.sellPrice * priceMultiplier));
    const goldEarned = unitPrice * qty;

    if (slot.quantity !== null) {
      slot.quantity -= qty;
      if (slot.quantity <= 0) {
        slot.id = null;
        slot.kind = null;
        slot.cropId = undefined;
        slot.quantity = null;
      }
    } else {
      slot.id = null;
      slot.kind = null;
      slot.cropId = undefined;
      slot.quantity = null;
    }

    this.pendingShippedGold += goldEarned;
    this.shippedItemsToday += qty;
    const existing = this.shippedItemsLog.find((e) => e.itemId === def.id);
    if (existing) {
      existing.quantity += qty;
      existing.unitPrice = unitPrice;
    } else {
      this.shippedItemsLog.push({ itemId: def.id, quantity: qty, unitPrice });
    }
    return { itemId: def.id, quantity: qty, goldEarned };
  }

  /**
   * Interactive Shipping Box: retrieves 1 or all of an item queued for shipping back to inventory.
   */
  public unshipQueuedItem(itemId: ItemId, qty = 1): boolean {
    const idx = this.shippedItemsLog.findIndex((e) => e.itemId === itemId);
    if (idx < 0) return false;
    const entry = this.shippedItemsLog[idx];
    const take = Math.max(1, Math.min(entry.quantity, qty));
    if (!this.addItemToInventory(itemId, take)) return false;
    entry.quantity -= take;
    this.pendingShippedGold = Math.max(0, this.pendingShippedGold - entry.unitPrice * take);
    this.shippedItemsToday = Math.max(0, this.shippedItemsToday - take);
    if (entry.quantity <= 0) {
      this.shippedItemsLog.splice(idx, 1);
    }
    return true;
  }

  public getInventoryWeightKg(): number {
    let total = 0;
    for (const slot of this.inventory) {
      if (!slot.id) continue;
      const qty = slot.kind === 'tool' ? 1 : Math.max(0, slot.quantity ?? 0);
      total += getItemUnitWeight(slot.id) * qty;
    }
    return Math.round(total * 10) / 10;
  }

  public getMaxCarryWeightKg(strength = 1): number {
    const backpackBonus = (this.backpackTier - 1) * 15;
    const strengthBonus = Math.max(0, strength - 1) * 2.5;
    return Math.round((40 + backpackBonus + strengthBonus) * 10) / 10;
  }

  public canCarryAdditionalWeight(itemId: ItemId, quantity: number, maxWeightKg: number): boolean {
    if (quantity <= 0) return true;
    const unitW = getItemUnitWeight(itemId);
    return this.getInventoryWeightKg() + unitW * quantity <= maxWeightKg + 0.01;
  }

  public computeMaxFittableQuantity(
    itemId: ItemId,
    requestedQty: number,
    maxWeightKg: number
  ): number {
    if (requestedQty <= 0) return 0;
    const unitW = getItemUnitWeight(itemId);
    if (unitW <= 0) return requestedQty;
    const remaining = Math.max(0, maxWeightKg - this.getInventoryWeightKg() + 0.01);
    return Math.max(0, Math.min(requestedQty, Math.floor(remaining / unitW)));
  }

  /**
   * Adds stackable item (harvested crop or seed) to the inventory.
   * Prefers stacking onto an existing matching slot, otherwise uses the first empty slot.
   */
  public addItemToInventory(itemId: ItemId, quantity: number): boolean {
    if (quantity <= 0) return true;
    const def = ITEM_CATALOG[itemId];

    // Tools (e.g. Fishing Rods) are permanent non-stackable items
    if (def.kind === 'tool') {
      if (this.hasItem(itemId)) return false;
      for (let i = HOTBAR_SIZE; i < this.inventory.length; i++) {
        const slot = this.inventory[i];
        if (slot.id === null) {
          slot.id = def.id;
          slot.kind = 'tool';
          slot.cropId = undefined;
          slot.quantity = null;
          return true;
        }
      }
      for (let i = 0; i < HOTBAR_SIZE; i++) {
        const slot = this.inventory[i];
        if (slot.id === null) {
          slot.id = def.id;
          slot.kind = 'tool';
          slot.cropId = undefined;
          slot.quantity = null;
          return true;
        }
      }
      return false;
    }

    // 1. Try stacking on an existing slot with the same item
    for (const slot of this.inventory) {
      if (slot.id === itemId && slot.quantity !== null) {
        slot.quantity += quantity;
        return true;
      }
    }

    // 2. Place in first empty slot (prefer backpack slots 6..N first so starter hotbar stays tidy, then 0..5)
    for (let i = HOTBAR_SIZE; i < this.inventory.length; i++) {
      const slot = this.inventory[i];
      if (slot.id === null) {
        slot.id = def.id;
        slot.kind = def.kind;
        slot.cropId = def.cropId;
        slot.quantity = quantity;
        return true;
      }
    }
    for (let i = 0; i < HOTBAR_SIZE; i++) {
      const slot = this.inventory[i];
      if (slot.id === null) {
        slot.id = def.id;
        slot.kind = def.kind;
        slot.cropId = def.cropId;
        slot.quantity = quantity;
        return true;
      }
    }

    return false;
  }

  /**
   * Consumes 1 unit of an edible harvested crop or baked food from an inventory slot to restore energy.
   */
  public eatFromSlot(
    slotIndex: number,
    herbalistBonus = false,
    allowWhenEnergyFull = false
  ): EatResult {
    const slot = this.inventory[slotIndex];
    if (!slot || !slot.id || !isEdibleItem(slot.kind) || (slot.quantity ?? 0) <= 0) {
      return { ate: false, alreadyFull: false, restored: 0 };
    }

    const def = ITEM_CATALOG[slot.id];
    const baseRestore = def.energyRestore ?? 0;
    const restoreAmount = herbalistBonus ? Math.round(baseRestore * 1.2) : baseRestore;
    if (restoreAmount <= 0) {
      return { ate: false, alreadyFull: false, restored: 0 };
    }

    if (this.energy >= this.maxEnergy && !allowWhenEnergyFull) {
      return { ate: false, alreadyFull: true, restored: 0, itemId: slot.id };
    }

    const before = this.energy;
    this.energy = Math.min(this.maxEnergy, this.energy + restoreAmount);
    const restored = Math.max(this.energy - before, allowWhenEnergyFull ? restoreAmount : 0);

    this.consumeOneFromSlot(slotIndex);

    return { ate: true, alreadyFull: false, restored, itemId: def.id };
  }

  /**
   * Decrements 1 item from the given inventory slot (clears slot if stack reaches 0).
   */
  public consumeOneFromSlot(slotIndex: number): ItemId | null {
    const slot = this.inventory[slotIndex];
    if (!slot || !slot.id || (slot.quantity ?? 0) <= 0) return null;
    const itemId = slot.id;
    slot.quantity = (slot.quantity ?? 1) - 1;
    if (slot.quantity <= 0) {
      slot.id = null;
      slot.kind = null;
      slot.cropId = undefined;
      slot.quantity = null;
    }
    return itemId;
  }

  /**
   * Counts total quantity of a given itemId across all 12 inventory slots.
   */
  public getItemCount(itemId: ItemId): number {
    let total = 0;
    for (const slot of this.inventory) {
      if (slot.id === itemId && slot.quantity !== null) {
        total += slot.quantity;
      }
    }
    return total;
  }

  /**
   * Consumes `quantity` units of a given itemId across inventory slots.
   * Returns true if successful, false (with no changes) if player doesn't have enough.
   */
  public consumeItemsById(itemId: ItemId, quantity: number): boolean {
    if (quantity <= 0) return true;
    if (this.getItemCount(itemId) < quantity) return false;

    let remaining = quantity;
    // Prefer consuming from backpack slots (6..N) before hotbar (0..5)
    const order: number[] = [];
    for (let i = HOTBAR_SIZE; i < this.inventory.length; i++) order.push(i);
    for (let i = 0; i < HOTBAR_SIZE; i++) order.push(i);
    for (const idx of order) {
      if (remaining <= 0) break;
      const slot = this.inventory[idx];
      if (slot && slot.id === itemId && (slot.quantity ?? 0) > 0) {
        const take = Math.min(remaining, slot.quantity ?? 0);
        slot.quantity = (slot.quantity ?? 0) - take;
        remaining -= take;
        if (slot.quantity <= 0) {
          slot.id = null;
          slot.kind = null;
          slot.cropId = undefined;
          slot.quantity = null;
        }
      }
    }
    return true;
  }

  /**
   * Purchases 1 unit from Clara's Bakery & Seed Shop directly with gold.
   */
  public buyShopItem(
    itemId: ItemId,
    price: number
  ): { bought: boolean; reason?: 'no_gold' | 'inventory_full' } {
    if (this.gold < price) {
      return { bought: false, reason: 'no_gold' };
    }
    const added = this.addItemToInventory(itemId, 1);
    if (!added) {
      return { bought: false, reason: 'inventory_full' };
    }
    this.gold -= price;
    return { bought: true };
  }

  public computeSellUnitPrice(
    basePrice: number,
    kind: ItemKind | null,
    hasCard01Bonus: boolean,
    hasTillerProfession = false,
    hasArtisanProfession = false,
    hasFisherProfession = false
  ): number {
    let mult = 1;
    if (kind === 'crop') {
      if (hasCard01Bonus) mult += 0.1;
      if (hasTillerProfession) mult += 0.15;
    } else if (kind === 'processed' || kind === 'food') {
      if (hasArtisanProfession) mult += 0.25;
    } else if (kind === 'fish') {
      if (hasFisherProfession) mult += 0.25;
    }
    return Math.round(basePrice * mult);
  }

  /**
   * Sells 1 or all units of a sellable slot directly at the shop for immediate gold.
   */
  public sellInventorySlotDirect(
    slotIndex: number,
    sellAll: boolean,
    hasCard01Bonus: boolean,
    hasTillerProfession = false,
    hasArtisanProfession = false,
    hasFisherProfession = false
  ): { soldCount: number; goldEarned: number; itemId?: ItemId } {
    const slot = this.inventory[slotIndex];
    if (!slot || !slot.id || !isSellableGoodsKind(slot.kind) || (slot.quantity ?? 0) <= 0) {
      return { soldCount: 0, goldEarned: 0 };
    }
    const def = ITEM_CATALOG[slot.id];
    const baseUnitPrice = def.sellPrice ?? 0;
    if (baseUnitPrice <= 0) return { soldCount: 0, goldEarned: 0 };

    const unitPrice = this.computeSellUnitPrice(
      baseUnitPrice,
      slot.kind,
      hasCard01Bonus,
      hasTillerProfession,
      hasArtisanProfession,
      hasFisherProfession
    );
    const available = slot.quantity ?? 0;
    const soldCount = sellAll ? available : 1;
    const goldEarned = unitPrice * soldCount;
    const soldItemId = slot.id;

    slot.quantity = available - soldCount;
    if (slot.quantity <= 0) {
      slot.id = null;
      slot.kind = null;
      slot.cropId = undefined;
      slot.quantity = null;
    }

    this.gold += goldEarned;
    this.dailyGoldEarned += goldEarned;
    return { soldCount, goldEarned, itemId: soldItemId };
  }

  /**
   * Ships all harvested crops and processed goods currently in the inventory via the Shipping Box.
   */
  public shipAllHarvestedCrops(
    hasCard01Bonus: boolean,
    hasTillerProfession = false,
    hasArtisanProfession = false,
    hasFisherProfession = false
  ): ShipResult {
    let itemsShipped = 0;
    let totalGold = 0;
    let appliedCropBonus = false;

    for (const slot of this.inventory) {
      if (slot.id && isSellableGoodsKind(slot.kind) && (slot.quantity ?? 0) > 0) {
        const def = ITEM_CATALOG[slot.id];
        const qty = slot.quantity ?? 0;
        const basePrice = def.sellPrice ?? 0;
        const unitPrice = this.computeSellUnitPrice(
          basePrice,
          slot.kind,
          hasCard01Bonus,
          hasTillerProfession,
          hasArtisanProfession,
          hasFisherProfession
        );
        if (slot.kind === 'crop' && (hasCard01Bonus || hasTillerProfession)) {
          appliedCropBonus = true;
        }
        itemsShipped += qty;
        totalGold += unitPrice * qty;

        slot.id = null;
        slot.kind = null;
        slot.cropId = undefined;
        slot.quantity = null;
      }
    }

    if (itemsShipped <= 0) {
      return { itemsShipped: 0, goldEarned: 0, bonusApplied: false };
    }

    this.pendingShippedGold += totalGold;
    this.dailyGoldEarned += totalGold;
    this.shippedItemsToday += itemsShipped;

    return {
      itemsShipped,
      goldEarned: totalGold,
      bonusApplied: appliedCropBonus,
    };
  }

  /**
   * Computes the 32x32 tile immediately in front of the player's facing direction.
   */
  public getTargetTileAhead(
    playerX: number,
    playerY: number,
    facing: Direction,
    maxCols: number = WORLD.EXPANDED_COLS,
    maxRows: number = WORLD.EXPANDED_ROWS
  ): { col: number; row: number } {
    const baseCol = Math.floor(playerX / WORLD.TILE_SIZE);
    const baseRow = Math.floor((playerY - 6) / WORLD.TILE_SIZE);

    let dc = 0;
    let dr = 0;
    if (facing === 'north') dr = -1;
    else if (facing === 'south') dr = 1;
    else if (facing === 'west') dc = -1;
    else if (facing === 'east') dc = 1;

    return {
      col: Math.max(0, Math.min(maxCols - 1, baseCol + dc)),
      row: Math.max(0, Math.min(maxRows - 1, baseRow + dr)),
    };
  }

  /**
   * Uses the currently equipped tool, seed, or edible crop on the target tile (col, row).
   * Enforces Energy costs (Hoe: 4, Watering Can: 2). Blocks heavy tools when out of energy!
   */
  public useEquippedOnTile(
    col: number,
    row: number,
    toolEnergyMultiplier = 1,
    herbalistBonus = false,
    inGreenhouse = false,
    canTillFarmTile?: (col: number, row: number) => boolean
  ): UseActionResult {
    const slot = this.getEquippedSlot();

    // If an edible harvested crop or baked food was swapped into the hotbar, allow eating it directly!
    if (slot.id && isEdibleItem(slot.kind)) {
      const eat = this.eatFromSlot(this.selectedSlot, herbalistBonus);
      if (eat.ate) {
        return {
          performed: true,
          kind: 'eat',
          outOfEnergy: false,
          energyRestored: eat.restored,
          col,
          row,
        };
      }
      return { performed: false, kind: 'none', outOfEnergy: false, col, row };
    }

    if (!slot.id) {
      return { performed: false, kind: 'none', outOfEnergy: false, col, row };
    }

    let tile = this.getTile(col, row, inGreenhouse);
    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 16;

    const existingWeed = !inGreenhouse ? this.getWeedAt(col, row) : null;

    // Scythe clears weeds immediately (0 energy cost!)
    if (slot.id === 'scythe' && existingWeed) {
      this.removeWeedAt(col, row);
      return { performed: true, kind: 'weed', outOfEnergy: false, col, row };
    }

    // Tree Seeds: plant directly on Farm soil/grass without watering (blocked by weeds/crops/trees)
    if (
      !inGreenhouse &&
      (slot.id === 'seed_tree_common' || slot.id === 'seed_tree_fruit') &&
      (slot.quantity ?? 0) > 0
    ) {
      if (existingWeed) {
        return { performed: false, kind: 'none', blockedByWeed: true, outOfEnergy: false, col, row };
      }
      const allowed = canTillFarmTile ? canTillFarmTile(col, row) : this.isArable(col, row, false);
      if (allowed && this.plantTreeSeed(col, row, slot.id === 'seed_tree_fruit' ? 'fruit' : 'common')) {
        return { performed: true, kind: 'plant_tree', outOfEnergy: false, col, row };
      }
      return { performed: false, kind: 'none', outOfEnergy: false, col, row };
    }

    if (slot.id === 'hoe') {
      // Hoeing a tile with a weed removes the weed first!
      if (existingWeed) {
        const weedCost = Math.max(1, Math.round(1 * toolEnergyMultiplier));
        if (this.energy <= 0 || this.energy < weedCost) {
          return { performed: false, kind: 'none', outOfEnergy: true, col, row };
        }
        this.energy = Math.max(0, this.energy - weedCost);
        this.removeWeedAt(col, row);
        return { performed: true, kind: 'weed', outOfEnergy: false, col, row };
      }
      if (this.getSprinklerAt(col, row, inGreenhouse)) {
        return { performed: false, kind: 'none', outOfEnergy: false, col, row };
      }
      if (!inGreenhouse && this.getPlantedTreeAt(col, row)) {
        return { performed: false, kind: 'none', outOfEnergy: false, col, row };
      }
      if (!inGreenhouse) {
        const allowed = canTillFarmTile ? canTillFarmTile(col, row) : this.isArable(col, row, false);
        if (!allowed) {
          return { performed: false, kind: 'none', outOfEnergy: false, col, row };
        }
        if (!tile) {
          tile = this.ensureFarmTile(col, row);
        }
      }
      if (tile && !tile.tilled) {
        const tillCost = Math.max(1, Math.round(ENERGY_CONFIG.TILL_COST * toolEnergyMultiplier));
        if (this.energy <= 0 || this.energy < tillCost) {
          return { performed: false, kind: 'none', outOfEnergy: true, col, row };
        }
        this.energy = Math.max(0, this.energy - tillCost);
        tile.tilled = true;
        tile.watered = false;
        this.spawnBurst(cx, cy, '#4A3528', '#604534', 8);
        return { performed: true, kind: 'till', outOfEnergy: false, col, row };
      }
      return { performed: false, kind: 'none', outOfEnergy: false, col, row };
    }

    if (!tile) {
      return { performed: false, kind: 'none', outOfEnergy: false, col, row };
    }

    if (slot.id === 'watering_can') {
      if (tile.tilled && !tile.watered) {
        if (this.wateringCanWater <= 0) {
          return { performed: false, kind: 'none', outOfEnergy: false, outOfWater: true, col, row };
        }
        const waterCost = Math.max(1, Math.round(ENERGY_CONFIG.WATER_COST * toolEnergyMultiplier));
        if (this.energy <= 0 || this.energy < waterCost) {
          return { performed: false, kind: 'none', outOfEnergy: true, col, row };
        }
        this.energy = Math.max(0, this.energy - waterCost);
        this.wateringCanWater = Math.max(0, this.wateringCanWater - 1);
        tile.watered = true;
        this.spawnBurst(cx, cy - 2, '#6EC6E6', '#A6FFE0', 9);
        return { performed: true, kind: 'water', outOfEnergy: false, col, row };
      }
      return { performed: false, kind: 'none', outOfEnergy: false, col, row };
    }

    if (slot.kind === 'seed' && slot.cropId && (slot.quantity ?? 0) > 0) {
      if (existingWeed) {
        return { performed: false, kind: 'none', blockedByWeed: true, outOfEnergy: false, col, row };
      }
      if (!inGreenhouse && this.getPlantedTreeAt(col, row)) {
        return { performed: false, kind: 'none', outOfEnergy: false, col, row };
      }
      if (tile.tilled && !tile.crop) {
        tile.crop = {
          cropId: slot.cropId,
          daysGrown: 0,
          stage: 0,
          isRegrowing: false,
          regrowDaysLeft: 0,
        };
        this.consumeOneFromSlot(this.selectedSlot);
        this.spawnBurst(cx, cy, '#D9B45B', '#EFE4CE', 6);
        return { performed: true, kind: 'plant', outOfEnergy: false, col, row };
      }
    }

    if (slot.kind === 'fertilizer' && (slot.quantity ?? 0) > 0) {
      if (tile.tilled) {
        if (tile.fertilizer !== 'none') {
          return {
            performed: false,
            kind: 'none',
            outOfEnergy: false,
            alreadyFertilized: true,
            col,
            row,
          };
        }
        const def = ITEM_CATALOG[slot.id];
        const fertType = def.fertilizerType ?? 'organic';
        tile.fertilizer = fertType;
        this.consumeOneFromSlot(this.selectedSlot);
        if (fertType === 'corrosive') {
          this.spawnBurst(cx, cy, '#3FE0A0', '#E8A849', 10);
        } else {
          this.spawnBurst(cx, cy, '#4C7E56', '#D9B45B', 9);
        }
        return { performed: true, kind: 'fertilize', outOfEnergy: false, col, row };
      }
    }

    return { performed: false, kind: 'none', outOfEnergy: false, col, row };
  }

  /**
   * Harvests a Mature (Stage 4) crop on the target tile (0 energy cost).
   * Adds harvested items to the 12-slot Inventory so the player can eat, store, or ship them!
   */
  public harvestTile(col: number, row: number, language: Language, inGreenhouse = false): HarvestResult {
    const tile = this.getTile(col, row, inGreenhouse);
    if (!tile || !tile.crop || tile.crop.stage < 4) {
      return {
        harvested: false,
        inventoryFull: false,
        quantity: 0,
        regrew: false,
        col,
        row,
      };
    }

    const def = CROP_CATALOG[tile.crop.cropId];
    const quantity = def.harvestYield;

    const added = this.addItemToInventory(def.cropItemId, quantity);
    if (!added) {
      return {
        harvested: false,
        inventoryFull: true,
        cropId: def.id,
        quantity: 0,
        regrew: false,
        col,
        row,
      };
    }

    this.totalHarvested += quantity;
    this.dailyHarvests += quantity;
    this.harvestedCounts[def.id] += quantity;

    let regrew = false;
    if (def.regrowDays !== null) {
      tile.crop.stage = 2;
      tile.crop.isRegrowing = true;
      tile.crop.regrowDaysLeft = def.regrowDays;
      regrew = true;
    } else {
      tile.crop = null;
      tile.fertilizer = 'none';
    }

    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 8;
    const cropName = def.names[language];

    this.spawnFloatingText(cx, cy - 4, `+${quantity} ${cropName}`, '#3FE0A0');
    this.spawnBurst(cx, cy + 8, '#D9B45B', '#3FE0A0', 12);

    return {
      harvested: true,
      inventoryFull: false,
      cropId: def.id,
      quantity,
      regrew,
      col,
      row,
    };
  }

  /**
   * Deposits an item into the 36-slot Farmhouse Chest (used by autonomous Moss Golems),
   * falling back to the player's Backpack if the Chest is full.
   */
  public addItemToChestOrInventory(itemId: ItemId, quantity: number): boolean {
    if (quantity <= 0) return true;
    const def = ITEM_CATALOG[itemId];
    if (!def) return false;
    // Try stacking onto an existing Chest slot
    for (const slot of this.chest) {
      if (slot.id === itemId && slot.quantity !== null) {
        slot.quantity += quantity;
        return true;
      }
    }
    // Try first empty Chest slot
    for (const slot of this.chest) {
      if (slot.id === null) {
        slot.id = def.id;
        slot.kind = def.kind;
        slot.cropId = def.cropId;
        slot.quantity = def.kind === 'tool' ? null : quantity;
        return true;
      }
    }
    // Fallback to Backpack
    return this.addItemToInventory(itemId, quantity);
  }

  /**
   * Harvests a mature crop at (col, row) for autonomous helpers (Moss Golems).
   */
  public harvestMatureCropAtTile(
    col: number,
    row: number,
    skipInventoryAdd = false
  ): { harvested: boolean; cropItemId?: ItemId; cropId?: CropId; quantity: number } {
    const tile = this.getTile(col, row, false);
    if (!tile || !tile.crop || tile.crop.stage < 4) {
      return { harvested: false, quantity: 0 };
    }
    const def = CROP_CATALOG[tile.crop.cropId];
    const quantity = def.harvestYield;
    if (!skipInventoryAdd) {
      const added = this.addItemToInventory(def.cropItemId, quantity);
      if (!added) return { harvested: false, quantity: 0 };
    }
    this.totalHarvested += quantity;
    this.dailyHarvests += quantity;
    this.harvestedCounts[def.id] += quantity;
    if (def.regrowDays !== null) {
      tile.crop.stage = 2;
      tile.crop.isRegrowing = true;
      tile.crop.regrowDaysLeft = def.regrowDays;
    } else {
      tile.crop = null;
      tile.fertilizer = 'none';
    }
    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 10;
    this.spawnBurst(cx, cy, '#D9B45B', '#3FE0A0', 10);
    return { harvested: true, cropItemId: def.cropItemId, cropId: def.id, quantity };
  }

  /**
   * Called when waking up on a new morning:
   * - Pays out pending Shipping Box profit into player gold
   * - Restores Energy to 100/100
   * - Advances all watered crops by +1 day & dries soil
   * - Resets daily counters
   */
  public simulateNextDay(passiveGoldBonus = 0, spouseEnergyBonus = 0): number {
    this.day += 1;
    this.gold += this.pendingShippedGold + passiveGoldBonus;
    this.pendingShippedGold = 0;
    this.dailyGoldEarned = 0;
    this.dailyHarvests = 0;
    this.shippedItemsToday = 0;
    this.shippedItemsLog = [];
    this.restoreFullEnergy(spouseEnergyBonus);

    let grownCount = 0;

    const advanceTileMap = (map: Map<string, ArableTileState>, checkWeeds: boolean) => {
      map.forEach((tile) => {
        const hasWeed = checkWeeds && Boolean(this.getWeedAt(tile.col, tile.row));
        if (tile.watered && tile.crop && !hasWeed) {
          const crop = tile.crop;
          const def = CROP_CATALOG[crop.cropId];
          const extraDays =
            tile.fertilizer === 'corrosive' ? 2 : tile.fertilizer === 'organic' ? 1 : 0;
          const stepDays = 1 + extraDays;

          if (crop.stage < 4) {
            if (crop.isRegrowing && def.regrowDays !== null) {
              crop.regrowDaysLeft = Math.max(0, crop.regrowDaysLeft - stepDays);
              crop.stage = this.computeRegrowStage(crop.regrowDaysLeft, def.regrowDays);
            } else {
              crop.daysGrown += stepDays;
              crop.stage = this.computeGrowthStage(crop.daysGrown, def.daysToMature);
            }
            grownCount += 1;
          }
        }
        tile.watered = false;
      });
    };

    advanceTileMap(this.tiles, true);
    advanceTileMap(this.greenhouseTiles, false);
    this.advancePlantedTreesDay();

    // Stage 11B-2 / 11B-3: Morning Sprinkler Automation (Farm + Greenhouse)
    if (this.sprinklers.length > 0 || this.greenhouseSprinklers.length > 0) {
      for (const s of this.sprinklers) {
        this.applySingleSprinklerWatering(s, false);
      }
      for (const s of this.greenhouseSprinklers) {
        this.applySingleSprinklerWatering(s, true);
      }
      this.sprinklerSprayTimer = 8.0;
    }

    return grownCount;
  }

  /**
   * Stage 3A: Rain & Storm weather automatically waters 100% of outdoor tilled farm plots at dawn.
   */
  public waterAllFarmPlots(): number {
    let wateredCount = 0;
    this.tiles.forEach((tile) => {
      if (tile.tilled) {
        tile.watered = true;
        wateredCount += 1;
      }
    });
    return wateredCount;
  }

  private computeGrowthStage(daysGrown: number, daysToMature: number): 0 | 1 | 2 | 3 | 4 {
    if (daysGrown >= daysToMature) return 4;
    if (daysGrown <= 0) return 0;
    const ratio = daysGrown / daysToMature;
    if (ratio >= 0.72) return 3;
    if (ratio >= 0.44) return 2;
    return 1;
  }

  private computeRegrowStage(daysLeft: number, regrowDays: number): 2 | 3 | 4 {
    if (daysLeft <= 0) return 4;
    if (daysLeft <= Math.ceil(regrowDays * 0.5)) return 3;
    return 2;
  }

  public spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.45,
      maxLife: 1.45,
    });
  }

  public spawnBurst(
    x: number,
    y: number,
    colorA: string,
    colorB: string,
    count: number
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 18 + Math.random() * 28;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        color: i % 2 === 0 ? colorA : colorB,
        size: Math.random() > 0.45 ? 3 : 2,
        life: 0.42 + Math.random() * 0.22,
        maxLife: 0.64,
      });
    }
  }

  public exportPlots(): Array<{
    col: number;
    row: number;
    tilled: boolean;
    watered: boolean;
    fertilizer: FertilizerType;
    cropId: CropId | null;
    cropDaysGrown: number;
    cropMature: boolean;
    cropRegrowing: boolean;
  }> {
    const out: Array<{
      col: number;
      row: number;
      tilled: boolean;
      watered: boolean;
      fertilizer: FertilizerType;
      cropId: CropId | null;
      cropDaysGrown: number;
      cropMature: boolean;
      cropRegrowing: boolean;
    }> = [];
    this.tiles.forEach((t) => {
      if (!t.tilled && !t.crop) return;
      out.push({
        col: t.col,
        row: t.row,
        tilled: t.tilled,
        watered: t.watered,
        fertilizer: t.fertilizer,
        cropId: t.crop ? t.crop.cropId : null,
        cropDaysGrown: t.crop ? t.crop.daysGrown : 0,
        cropMature: t.crop ? t.crop.stage === 4 : false,
        cropRegrowing: t.crop ? t.crop.isRegrowing : false,
      });
    });
    return out;
  }

  public exportSprinklers(): PlacedSprinkler[] {
    return this.sprinklers.map((s) => ({ ...s }));
  }

  public exportGreenhousePlots(): Array<{
    col: number;
    row: number;
    tilled: boolean;
    watered: boolean;
    fertilizer: FertilizerType;
    cropId: CropId | null;
    cropDaysGrown: number;
    cropMature: boolean;
    cropRegrowing: boolean;
  }> {
    const out: Array<{
      col: number;
      row: number;
      tilled: boolean;
      watered: boolean;
      fertilizer: FertilizerType;
      cropId: CropId | null;
      cropDaysGrown: number;
      cropMature: boolean;
      cropRegrowing: boolean;
    }> = [];
    this.greenhouseTiles.forEach((t) => {
      out.push({
        col: t.col,
        row: t.row,
        tilled: t.tilled,
        watered: t.watered,
        fertilizer: t.fertilizer,
        cropId: t.crop ? t.crop.cropId : null,
        cropDaysGrown: t.crop ? t.crop.daysGrown : 0,
        cropMature: t.crop ? t.crop.stage === 4 : false,
        cropRegrowing: t.crop ? t.crop.isRegrowing : false,
      });
    });
    return out;
  }

  public exportGreenhouseSprinklers(): PlacedSprinkler[] {
    return this.greenhouseSprinklers.map((s) => ({ ...s }));
  }

  public exportPlantedTrees(): PlantedTreeState[] {
    return this.plantedTrees.map((t) => ({ ...t, shakeTimer: 0 }));
  }

  public exportWeeds(): FarmWeedState[] {
    return this.weeds.map((w) => ({ ...w }));
  }

  public restoreState(data: {
    gold: number;
    day: number;
    energy: number;
    maxEnergy: number;
    selectedSlot: number;
    backpackTier?: BackpackTier;
    backpackUpgraded: boolean;
    inventorySlots: InventorySlotSnapshot[];
    chestSlots?: InventorySlotSnapshot[];
    sprinklers?: PlacedSprinkler[];
    greenhouseSprinklers?: PlacedSprinkler[];
    plantedTrees?: PlantedTreeState[];
    farmWeeds?: FarmWeedState[];
    greenhousePlots?: Array<{
      col: number;
      row: number;
      tilled: boolean;
      watered: boolean;
      fertilizer: FertilizerType;
      cropId: CropId | null;
      cropDaysGrown: number;
      cropMature: boolean;
      cropRegrowing: boolean;
    }>;
    plots: Array<{
      col: number;
      row: number;
      tilled: boolean;
      watered: boolean;
      fertilizer: FertilizerType;
      cropId: CropId | null;
      cropDaysGrown: number;
      cropMature: boolean;
      cropRegrowing: boolean;
    }>;
  }): void {
    this.reset();
    this.gold = Math.max(0, Math.round(data.gold));
    this.day = Math.max(1, Math.round(data.day));
    this.maxEnergy = Math.max(ENERGY_CONFIG.MAX, Math.round(data.maxEnergy));
    this.energy = Math.max(0, Math.min(this.maxEnergy, Math.round(data.energy)));
    this.selectedSlot = Math.max(-1, Math.min(HOTBAR_SIZE - 1, data.selectedSlot));

    const inferredTier: BackpackTier =
      data.backpackTier === 1 ||
      data.backpackTier === 2 ||
      data.backpackTier === 3 ||
      data.backpackTier === 4
        ? data.backpackTier
        : data.backpackUpgraded
        ? 2
        : 1;
    this.backpackTier = inferredTier;
    this.backpackUpgraded = inferredTier >= 2;

    const slotCount = BACKPACK_TIER_SLOTS[this.backpackTier];
    this.inventory = [];
    for (let i = 0; i < slotCount; i++) {
      const saved = data.inventorySlots[i];
      if (saved && saved.id && ITEM_CATALOG[saved.id]) {
        const def = ITEM_CATALOG[saved.id];
        this.inventory.push({
          index: i,
          id: def.id,
          kind: def.kind,
          cropId: def.cropId,
          quantity: def.kind === 'tool' ? null : saved.quantity ?? 1,
        });
      } else {
        this.inventory.push({ index: i, id: null, kind: null, quantity: null });
      }
    }

    this.chest = [];
    const savedChest = data.chestSlots ?? [];
    for (let i = 0; i < CHEST_SIZE; i++) {
      const saved = savedChest[i];
      if (saved && saved.id && ITEM_CATALOG[saved.id]) {
        const def = ITEM_CATALOG[saved.id];
        this.chest.push({
          index: i,
          id: def.id,
          kind: def.kind,
          cropId: def.cropId,
          quantity: def.kind === 'tool' ? null : saved.quantity ?? 1,
        });
      } else {
        this.chest.push({ index: i, id: null, kind: null, quantity: null });
      }
    }

    for (const p of data.plots) {
      if (!p.tilled && !p.cropId) continue;
      const existing = this.ensureFarmTile(p.col, p.row);
      existing.tilled = p.tilled;
      existing.watered = p.watered;
      existing.fertilizer = p.fertilizer ?? 'none';
      if (p.cropId && CROP_CATALOG[p.cropId]) {
        const def = CROP_CATALOG[p.cropId];
        existing.crop = {
          cropId: p.cropId,
          daysGrown: p.cropDaysGrown ?? 0,
          stage: p.cropMature
            ? 4
            : this.computeGrowthStage(p.cropDaysGrown ?? 0, def.daysToMature),
          isRegrowing: Boolean(p.cropRegrowing),
          regrowDaysLeft: p.cropRegrowing && def.regrowDays ? def.regrowDays : 0,
        };
      } else {
        existing.crop = null;
      }
    }
    if (Array.isArray(data.sprinklers)) {
      this.sprinklers = data.sprinklers
        .filter(
          (s) =>
            typeof s.col === 'number' &&
            typeof s.row === 'number' &&
            (s.tier === 'basic' || s.tier === 'quality' || s.tier === 'mist')
        )
        .map((s) => ({ col: s.col, row: s.row, tier: s.tier }));
    }
    if (Array.isArray(data.greenhousePlots)) {
      for (const p of data.greenhousePlots) {
        const key = `${p.col},${p.row}`;
        const existing = this.greenhouseTiles.get(key);
        if (!existing) continue;
        existing.tilled = p.tilled;
        existing.watered = p.watered;
        existing.fertilizer = p.fertilizer ?? 'none';
        if (p.cropId && CROP_CATALOG[p.cropId]) {
          const def = CROP_CATALOG[p.cropId];
          existing.crop = {
            cropId: p.cropId,
            daysGrown: p.cropDaysGrown ?? 0,
            stage: p.cropMature
              ? 4
              : this.computeGrowthStage(p.cropDaysGrown ?? 0, def.daysToMature),
            isRegrowing: Boolean(p.cropRegrowing),
            regrowDaysLeft: p.cropRegrowing && def.regrowDays ? def.regrowDays : 0,
          };
        } else {
          existing.crop = null;
        }
      }
    }
    if (Array.isArray(data.greenhouseSprinklers)) {
      this.greenhouseSprinklers = data.greenhouseSprinklers
        .filter(
          (s) =>
            typeof s.col === 'number' &&
            typeof s.row === 'number' &&
            (s.tier === 'basic' || s.tier === 'quality' || s.tier === 'mist')
        )
        .map((s) => ({ col: s.col, row: s.row, tier: s.tier }));
    }
    if (Array.isArray(data.plantedTrees)) {
      this.plantedTrees = data.plantedTrees
        .filter(
          (t) =>
            typeof t.col === 'number' &&
            typeof t.row === 'number' &&
            (t.treeType === 'common' || t.treeType === 'fruit')
        )
        .map((t) => {
          const legacyStage = Math.max(0, Math.min(4, Math.round(t.stage ?? 0)));
          const daysGrown =
            typeof t.daysGrown === 'number'
              ? Math.max(0, Math.round(t.daysGrown))
              : legacyStage >= 4
              ? 5
              : legacyStage === 3
              ? 4
              : legacyStage === 2
              ? 3
              : legacyStage === 1
              ? 1
              : 0;
          const stage = computePlantedTreeStage(daysGrown);
          return {
            id: typeof t.id === 'string' ? t.id : `ptree-${t.col}-${t.row}`,
            col: t.col,
            row: t.row,
            treeType: t.treeType,
            daysGrown,
            stage,
            hasFruit: Boolean(t.hasFruit && t.treeType === 'fruit' && stage >= 4 && !t.stump),
            hp: typeof t.hp === 'number' ? t.hp : t.stump ? 2 : stage === 4 ? 4 : stage >= 2 ? 2 : 1,
            stump: Boolean(t.stump),
            shakeTimer: 0,
          };
        });
    }
    if (Array.isArray(data.farmWeeds)) {
      this.weeds = data.farmWeeds
        .filter((w) => typeof w.col === 'number' && typeof w.row === 'number')
        .map((w) => ({
          col: w.col,
          row: w.row,
          size: w.size === 'large' ? 'large' : 'small',
        }));
    }
  }

  public updateEffects(dt: number): void {
    for (const pt of this.plantedTrees) {
      if (pt.shakeTimer > 0) {
        pt.shakeTimer = Math.max(0, pt.shakeTimer - dt);
      }
    }
    if (this.sprinklerSprayTimer > 0) {
      this.sprinklerSprayTimer = Math.max(0, this.sprinklerSprayTimer - dt);
      // Emit gentle morning water droplet spray from every placed sprinkler
      if (this.sprinklers.length > 0 && Math.random() < dt * 14) {
        const s = this.sprinklers[Math.floor(Math.random() * this.sprinklers.length)];
        const cx = s.col * WORLD.TILE_SIZE + 16;
        const cy = s.row * WORLD.TILE_SIZE + 14;
        const angle = Math.random() * Math.PI * 2;
        const spd = s.tier === 'mist' ? 42 : s.tier === 'quality' ? 30 : 22;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 20,
          color: s.tier === 'mist' ? '#3FE0A0' : '#7FD8F5',
          size: 2,
          life: 0.45,
          maxLife: 0.45,
        });
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 16 * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 68 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }
}
