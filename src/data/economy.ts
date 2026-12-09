import type { Language } from '../game/config';
import type { ItemId } from '../game/farming';

/**
 * Centralized, Unity-ready JSON-serializable economic database for
 * "Aventura Mágica na Fazenda" / "Magical Farm Adventure".
 *
 * Consolidates processed goods, crafting bench recipes, Town Hall civic decrees,
 * and Cinzaverde public works (Benefactor vs. Tycoon).
 */

export type CraftingStationId = 'mill' | 'oven' | 'alchemy' | 'furnace';

export type DecreeId =
  | 'decree_initial_supply'
  | 'decree_bakery_flour'
  | 'decree_bread_against_mist';

export type CivicWorkId =
  | 'work_bakery_restoration'
  | 'work_mist_distillery'
  | 'work_capital_bridge_tax'
  | 'work_sanctuary_gate_tax'
  | 'work_mist_island_tax';

export interface ProcessedItemEconomyDef {
  id: ItemId;
  kind: 'processed' | 'food' | 'fertilizer';
  sellPrice: number;
  energyRestore: number | null;
  fertilizerType?: 'organic' | 'corrosive';
  growthBonusDays?: number;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
}

export interface RecipeIngredient {
  itemId: ItemId;
  quantity: number;
}

export interface CraftingRecipeDef {
  id: string;
  stationId: CraftingStationId;
  outputItemId: ItemId;
  outputQuantity: number;
  ingredients: RecipeIngredient[];
  durationMinutes: number; // In-game minutes (e.g., 120 = 2h)
  reputationEffect?: {
    benefactor?: number;
    tycoon?: number;
  };
}

export interface CraftingStationDef {
  id: CraftingStationId;
  names: Record<Language, string>;
  subtitles: Record<Language, string>;
}

export interface CivicDecreeDef {
  id: DecreeId;
  titles: Record<Language, string>;
  descriptions: Record<Language, string>;
  requiredItemId: ItemId;
  requiredQuantity: number;
  rewardGold: number;
  rewardSeals: number;
  rewardBenefactor?: number;
  rewardTycoon?: number;
}

export interface CivicWorkDef {
  id: CivicWorkId;
  path: 'benefactor' | 'tycoon';
  titles: Record<Language, string>;
  subtitles: Record<Language, string>;
  descriptions: Record<Language, string>;
  benefitsSummary: Record<Language, string>;
  costGold: number;
  costSeals: number;
  reputationEffect: {
    benefactor: number;
    tycoon: number;
  };
  shopDiscountRate?: number; // e.g., 0.15 = 15% permanent discount
  dailyPassiveGold?: number; // e.g., 80 gold at dawn in Day Summary
  unlocksExpansion?: 'capitalBridge' | 'sanctuaryGate' | 'mistIsland';
}

export interface EconomyDatabase {
  version: string;
  processedItems: ProcessedItemEconomyDef[];
  stations: CraftingStationDef[];
  recipes: CraftingRecipeDef[];
  decrees: CivicDecreeDef[];
  civicWorks: CivicWorkDef[];
}

export const ECONOMY_DATA: EconomyDatabase = {
  version: '0.7.0',
  processedItems: [
    {
      id: 'proc_golden_flour',
      kind: 'processed',
      sellPrice: 115,
      energyRestore: null,
      names: {
        'pt-BR': 'Farinha de Trigo Dourado',
        en: 'Golden Wheat Flour',
      },
      descriptions: {
        'pt-BR':
          'Farinha fina moída em pedra com brilho amanteigado. Base essencial para os pães da vila ou ótima venda direta.',
        en: 'Finely stone-milled flour with a golden sheen. Essential for hearth loaves or brisk trade.',
      },
    },
    {
      id: 'food_clara_bread',
      kind: 'food',
      sellPrice: 310,
      energyRestore: 85,
      names: {
        'pt-BR': 'Pão de Infusão da Clara',
        en: "Clara's Herbal Bread",
      },
      descriptions: {
        'pt-BR':
          'Pão artesanal assado em forno de tijolos com farinha dourada e erva-doce. Restaura +85 de Energia e é muito querido.',
        en: 'Artisan hearth-baked loaf infused with golden flour and ash-fennel. Restores +85 Energy and makes a cherished gift.',
      },
    },
    {
      id: 'food_strawberry_jam',
      kind: 'food',
      sellPrice: 320,
      energyRestore: 60,
      names: {
        'pt-BR': 'Compota de Morango',
        en: 'Wall-Strawberry Jam',
      },
      descriptions: {
        'pt-BR':
          'Geleia rubi apurada lentamente no forno rústico. Restaura +60 de Energia e rende alto valor no mercado.',
        en: 'Ruby preserve slow-simmered in the rustic oven. Restores +60 Energy and fetches a handsome price.',
      },
    },
    {
      id: 'fert_organic_bio',
      kind: 'fertilizer',
      sellPrice: 120,
      energyRestore: null,
      fertilizerType: 'organic',
      growthBonusDays: 1,
      names: {
        'pt-BR': 'Biofertilizante Orgânico',
        en: 'Organic Bio-Fertilizer',
      },
      descriptions: {
        'pt-BR':
          'Composto natural feito de Nabo da Bruma. Aplique no solo arado com [X] para acelerar o crescimento em +1 dia extra ao dormir.',
        en: 'Natural compost brewed from Mist-Turnips. Apply to tilled soil with [X] for +1 extra growth day overnight.',
      },
    },
    {
      id: 'fert_corrosive_silas',
      kind: 'fertilizer',
      sellPrice: 340,
      energyRestore: null,
      fertilizerType: 'corrosive',
      growthBonusDays: 2,
      names: {
        'pt-BR': 'Adubo Corrosivo do Dr. Silas',
        en: "Dr. Silas's Corrosive Fertilizer",
      },
      descriptions: {
        'pt-BR':
          'Reagente alquímico controverso e potente. Aplique no solo arado com [X] para acelerar o crescimento em +2 dias extras ao dormir.',
        en: 'Controversial, high-potency alchemical reagent. Apply to tilled soil with [X] for +2 extra growth days overnight.',
      },
    },
  ],
  stations: [
    {
      id: 'mill',
      names: {
        'pt-BR': 'Moinho de Pedra',
        en: 'Stone Mill',
      },
      subtitles: {
        'pt-BR': 'Mói grãos da colheita em farinha artesanal.',
        en: 'Grinds harvested grain into artisan flour.',
      },
    },
    {
      id: 'oven',
      names: {
        'pt-BR': 'Forno Rústico',
        en: 'Rustic Oven',
      },
      subtitles: {
        'pt-BR': 'Assa pães aromáticos e apura compotas no calor da lenha.',
        en: 'Bakes fragrant loaves and simmers jams over wood embers.',
      },
    },
    {
      id: 'alchemy',
      names: {
        'pt-BR': 'Mesa Alquímica / Composteira',
        en: 'Alchemy & Compost Bench',
      },
      subtitles: {
        'pt-BR': 'Prepara compostos orgânicos ou adubos experimentais da névoa.',
        en: 'Brews organic compost or experimental mist fertilizers.',
      },
    },
    {
      id: 'furnace',
      names: {
        'pt-BR': 'Fornalha de Fundição',
        en: 'Smelting Furnace',
      },
      subtitles: {
        'pt-BR': 'Funde minérios das Catacumbas em barras metálicas e fabrica Aspersores.',
        en: 'Smelts Catacombs ore into metal bars and crafts automatic Sprinklers.',
      },
    },
  ],
  recipes: [
    {
      id: 'recipe_golden_flour',
      stationId: 'mill',
      outputItemId: 'proc_golden_flour',
      outputQuantity: 1,
      ingredients: [{ itemId: 'crop_golden_wheat', quantity: 2 }],
      durationMinutes: 120,
    },
    {
      id: 'recipe_clara_bread',
      stationId: 'oven',
      outputItemId: 'food_clara_bread',
      outputQuantity: 1,
      ingredients: [
        { itemId: 'proc_golden_flour', quantity: 1 },
        { itemId: 'crop_ash_fennel', quantity: 1 },
      ],
      durationMinutes: 180,
    },
    {
      id: 'recipe_strawberry_jam',
      stationId: 'oven',
      outputItemId: 'food_strawberry_jam',
      outputQuantity: 1,
      ingredients: [{ itemId: 'crop_wall_strawberry', quantity: 2 }],
      durationMinutes: 240,
    },
    {
      id: 'recipe_organic_bio',
      stationId: 'alchemy',
      outputItemId: 'fert_organic_bio',
      outputQuantity: 1,
      ingredients: [{ itemId: 'crop_mist_turnip', quantity: 2 }],
      durationMinutes: 120,
    },
    {
      id: 'recipe_corrosive_silas',
      stationId: 'alchemy',
      outputItemId: 'fert_corrosive_silas',
      outputQuantity: 1,
      ingredients: [
        { itemId: 'crop_ash_fennel', quantity: 1 },
        { itemId: 'crop_mist_turnip', quantity: 1 },
      ],
      durationMinutes: 120,
      reputationEffect: {
        tycoon: 5,
        benefactor: -5,
      },
    },
    {
      id: 'recipe_floral_bio',
      stationId: 'alchemy',
      outputItemId: 'fert_organic_bio',
      outputQuantity: 2,
      ingredients: [
        { itemId: 'flower_lirio_bruma', quantity: 1 },
        { itemId: 'flower_dente_ouro', quantity: 1 },
      ],
      durationMinutes: 90,
      reputationEffect: {
        benefactor: 3,
      },
    },
    // Stage 11B-2: Animal Product Processing on Farm Benches
    {
      id: 'recipe_mayonnaise',
      stationId: 'mill',
      outputItemId: 'proc_mayonnaise',
      outputQuantity: 1,
      ingredients: [{ itemId: 'animal_egg', quantity: 1 }],
      durationMinutes: 120,
    },
    {
      id: 'recipe_fine_fabric',
      stationId: 'mill',
      outputItemId: 'proc_fine_fabric',
      outputQuantity: 1,
      ingredients: [{ itemId: 'animal_wool', quantity: 1 }],
      durationMinutes: 180,
    },
    {
      id: 'recipe_artisan_cheese_cow',
      stationId: 'oven',
      outputItemId: 'proc_artisan_cheese',
      outputQuantity: 1,
      ingredients: [{ itemId: 'animal_milk', quantity: 1 }],
      durationMinutes: 150,
    },
    {
      id: 'recipe_artisan_cheese_goat',
      stationId: 'oven',
      outputItemId: 'proc_artisan_cheese',
      outputQuantity: 1,
      ingredients: [{ itemId: 'animal_goat_milk', quantity: 1 }],
      durationMinutes: 150,
    },
    // Stage 11B-2: Smelting Furnace (Bars & Sprinklers)
    {
      id: 'recipe_bar_copper',
      stationId: 'furnace',
      outputItemId: 'bar_copper',
      outputQuantity: 1,
      ingredients: [{ itemId: 'copper_ore', quantity: 3 }],
      durationMinutes: 120,
    },
    {
      id: 'recipe_bar_iron',
      stationId: 'furnace',
      outputItemId: 'bar_iron',
      outputQuantity: 1,
      ingredients: [{ itemId: 'iron_ore', quantity: 3 }],
      durationMinutes: 120,
    },
    {
      id: 'recipe_bar_gold',
      stationId: 'furnace',
      outputItemId: 'bar_gold',
      outputQuantity: 1,
      ingredients: [{ itemId: 'gold_ore', quantity: 3 }],
      durationMinutes: 120,
    },
    {
      id: 'recipe_sprinkler_basic',
      stationId: 'furnace',
      outputItemId: 'sprinkler_basic',
      outputQuantity: 1,
      ingredients: [
        { itemId: 'bar_copper', quantity: 1 },
        { itemId: 'bar_iron', quantity: 1 },
      ],
      durationMinutes: 90,
    },
    {
      id: 'recipe_sprinkler_quality',
      stationId: 'furnace',
      outputItemId: 'sprinkler_quality',
      outputQuantity: 1,
      ingredients: [
        { itemId: 'bar_iron', quantity: 1 },
        { itemId: 'bar_gold', quantity: 1 },
      ],
      durationMinutes: 120,
    },
    {
      id: 'recipe_sprinkler_mist',
      stationId: 'furnace',
      outputItemId: 'sprinkler_mist',
      outputQuantity: 1,
      ingredients: [
        { itemId: 'bar_gold', quantity: 1 },
        { itemId: 'emerald_crystal', quantity: 1 },
      ],
      durationMinutes: 150,
    },
  ],
  decrees: [
    {
      id: 'decree_initial_supply',
      titles: {
        'pt-BR': 'Abastecimento Inicial',
        en: 'Initial Provisioning',
      },
      descriptions: {
        'pt-BR': 'Entregar 3× Nabo da Bruma ao almoxarifado da Prefeitura.',
        en: 'Deliver 3× Mist-Turnip to the Town Hall provisions depot.',
      },
      requiredItemId: 'crop_mist_turnip',
      requiredQuantity: 3,
      rewardGold: 150,
      rewardSeals: 1,
    },
    {
      id: 'decree_bakery_flour',
      titles: {
        'pt-BR': 'Farinha para a Padaria',
        en: 'Flour for the Bakery',
      },
      descriptions: {
        'pt-BR': 'Entregar 2× Farinha de Trigo Dourado moída na fazenda.',
        en: 'Deliver 2× Golden Wheat Flour stone-milled on your farm.',
      },
      requiredItemId: 'proc_golden_flour',
      requiredQuantity: 2,
      rewardGold: 280,
      rewardSeals: 1,
    },
    {
      id: 'decree_bread_against_mist',
      titles: {
        'pt-BR': 'Pão Contra a Névoa',
        en: 'Bread Against the Mist',
      },
      descriptions: {
        'pt-BR': 'Entregar 1× Pão de Infusão da Clara para os vigias noturnos.',
        en: "Deliver 1× Clara's Herbal Bread for the night watchmen.",
      },
      requiredItemId: 'food_clara_bread',
      requiredQuantity: 1,
      rewardGold: 400,
      rewardSeals: 2,
      rewardBenefactor: 10,
    },
  ],
  civicWorks: [
    {
      id: 'work_bakery_restoration',
      path: 'benefactor',
      titles: {
        'pt-BR': 'Restauração da Padaria Central',
        en: 'Central Bakery Restoration',
      },
      subtitles: {
        'pt-BR': 'Via Comunitária · Benfeitor',
        en: 'Community Path · Benefactor',
      },
      descriptions: {
        'pt-BR':
          'Renova a fachada da Padaria da Dona Clara com floreiras, toldo festivo e lanternas extras que aquecem a Praça Central.',
        en: "Renovates Dona Clara's Bakery facade with flower boxes, a refreshed awning, and extra warm lanterns across the Square.",
      },
      benefitsSummary: {
        'pt-BR': 'Desconto permanente de 15% na Loja da Clara · +20 Benfeitor',
        en: "Permanent 15% discount at Clara's Shop · +20 Benefactor",
      },
      costGold: 400,
      costSeals: 1,
      reputationEffect: {
        benefactor: 20,
        tycoon: 0,
      },
      shopDiscountRate: 0.15,
    },
    {
      id: 'work_mist_distillery',
      path: 'tycoon',
      titles: {
        'pt-BR': 'Destilaria Experimental da Névoa',
        en: 'Experimental Mist Distillery',
      },
      subtitles: {
        'pt-BR': 'Via Pragmática / Sombria · Magnata',
        en: 'Pragmatic / Shadow Path · Tycoon',
      },
      descriptions: {
        'pt-BR':
          'Ergue no canto nordeste da Praça um condensador com tubos em Bruma Esmeralda que extrai essência rentável do nevoeiro.',
        en: 'Erects an emerald-mist condenser with glowing glass coils in the northeast corner of the Square to harvest profitable essence.',
      },
      benefitsSummary: {
        'pt-BR': '+80 Moedas passivas todo amanhecer · +25 Magnata / -10 Benfeitor',
        en: '+80 passive Gold every dawn · +25 Tycoon / -10 Benefactor',
      },
      costGold: 500,
      costSeals: 1,
      reputationEffect: {
        benefactor: -10,
        tycoon: 25,
      },
      dailyPassiveGold: 80,
    },
    {
      id: 'work_capital_bridge_tax',
      path: 'benefactor',
      titles: {
        'pt-BR': 'Fundo de Obras: Reforma da Ponte da Capital',
        en: 'Public Works Fund: Capital Bridge Repair',
      },
      subtitles: {
        'pt-BR': 'Taxa da Prefeitura · Liberação de Passagem',
        en: 'Town Hall Tax · Road Restoration',
      },
      descriptions: {
        'pt-BR':
          'Quita a Taxa de Obras da Prefeitura para restaurar a Ponte da Estrada da Capital (leste da Praça Central) e remover a barricada de interdição.',
        en: 'Pays the Town Hall Public Works Tax to repair the Capital Road Bridge (east of Central Square) and remove the construction barricade.',
      },
      benefitsSummary: {
        'pt-BR': 'Remove a barricada da Ponte da Capital e libera a passagem · +15 Benfeitor',
        en: 'Removes the Capital Bridge barricade and opens the passage · +15 Benefactor',
      },
      costGold: 600,
      costSeals: 0,
      reputationEffect: {
        benefactor: 15,
        tycoon: 0,
      },
      unlocksExpansion: 'capitalBridge',
    },
    {
      id: 'work_sanctuary_gate_tax',
      path: 'benefactor',
      titles: {
        'pt-BR': 'Fundo de Obras: Restauração do Portão do Santuário',
        en: 'Public Works Fund: Sanctuary Gate Restoration',
      },
      subtitles: {
        'pt-BR': 'Taxa da Prefeitura · Liberação de Passagem',
        en: 'Town Hall Tax · Forest Passage',
      },
      descriptions: {
        'pt-BR':
          'Financia a equipe da Prefeitura para desobstruir e reforçar o antigo Portão do Santuário ao norte da Floresta dos Sussurros.',
        en: 'Funds the Town Hall crew to clear and reinforce the Ancient Sanctuary Gate north of Whispering Woods.',
      },
      benefitsSummary: {
        'pt-BR': 'Remove a barricada do Santuário Antigo na Floresta · +15 Benfeitor',
        en: 'Removes the Ancient Sanctuary barricade in the Woods · +15 Benefactor',
      },
      costGold: 750,
      costSeals: 0,
      reputationEffect: {
        benefactor: 15,
        tycoon: 0,
      },
      unlocksExpansion: 'sanctuaryGate',
    },
    {
      id: 'work_mist_island_tax',
      path: 'benefactor',
      titles: {
        'pt-BR': 'Fundo de Obras: Reforma do Cais da Ilha da Névoa',
        en: 'Public Works Fund: Mist Island Pier Repair',
      },
      subtitles: {
        'pt-BR': 'Taxa da Prefeitura · Liberação do Cais',
        en: 'Town Hall Tax · Pier Restoration',
      },
      descriptions: {
        'pt-BR':
          'Contribui ao Fundo de Obras para consertar os ancoradouros e liberar o cais da travessia leste na Praia & Cais da Névoa.',
        en: 'Contributes to the Works Fund to repair the moorings and clear the eastern crossing pier at Mist Beach & Pier.',
      },
      benefitsSummary: {
        'pt-BR': 'Remove a interdição do Cais Leste na Praia · +15 Benfeitor',
        en: 'Removes the eastern pier blockade at the Beach · +15 Benefactor',
      },
      costGold: 900,
      costSeals: 0,
      reputationEffect: {
        benefactor: 15,
        tycoon: 0,
      },
      unlocksExpansion: 'mistIsland',
    },
  ],
};

export function getStationDef(stationId: CraftingStationId): CraftingStationDef {
  return (
    ECONOMY_DATA.stations.find((s) => s.id === stationId) ?? ECONOMY_DATA.stations[0]
  );
}

export function getRecipesForStation(stationId: CraftingStationId): CraftingRecipeDef[] {
  return ECONOMY_DATA.recipes.filter((r) => r.stationId === stationId);
}

export function getRecipeById(recipeId: string): CraftingRecipeDef | null {
  return ECONOMY_DATA.recipes.find((r) => r.id === recipeId) ?? null;
}
