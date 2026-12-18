import type { ActiveFoodBuffId, Language } from '../game/config';
import type { FarmingSystem, ItemId } from '../game/farming';

export const WILD_FLOWER_IDS: readonly ItemId[] = [
  'flower_lirio_bruma',
  'flower_dente_ouro',
  'flower_lavanda_cinza',
  'flower_rosa_noturna',
  'flower_mist_lotus',
];

export const COOKABLE_FISH_IDS: readonly ItemId[] = [
  'fish_truta_cachoeira',
  'fish_carpa_dourada',
  'fish_salmao_real',
  'fish_esturjao_antigo',
  'fish_bagre_pantano',
  'fish_enguia_luminosa',
  'fish_cavala_mar',
  'fish_peixe_lua_bruma',
];

export const COOKABLE_HONEY_IDS: readonly ItemId[] = ['honey_wild', 'honey_mist'];
export const COOKABLE_MILK_IDS: readonly ItemId[] = ['animal_milk', 'animal_goat_milk'];
export const COOKABLE_MUSHROOM_IDS: readonly ItemId[] = [
  'forage_swamp_mushroom',
  'phosphor_mushroom',
];
export const COOKABLE_BERRY_IDS: readonly ItemId[] = [
  'forage_wild_berries',
  'crop_wall_strawberry',
];
export const COOKABLE_MEAT_IDS: readonly ItemId[] = [
  'meat_poultry',
  'meat_beef',
  'meat_pork',
  'meat_game',
];

export interface FireplaceIngredientRequirement {
  /** Allowed item IDs that satisfy this ingredient slot (e.g. any wild flower or any fish) */
  acceptedIds: readonly ItemId[];
  quantity: number;
  label: Record<Language, string>;
}

export interface FireplaceRecipeDef {
  id:
    | 'sopa_cogumelos'
    | 'torta_frutas'
    | 'maca_mel'
    | 'bolo_pinha'
    | 'peixe_grelhado'
    | 'cha_bruma'
    | 'queijo_artesanal'
    | 'hidromel_real'
    | 'assado_cacador'
    | 'caldo_abobora_nabo'
    | 'pao_alho_ervas'
    | 'pao_mel_dourado'
    | 'cha_lavanda'
    | 'cha_frutas_quente'
    | 'espetinho_fogueira'
    | 'prato_mineiro';
  outputItemId: ItemId;
  energyRestore: number;
  hpRestore?: number;
  buffId?: ActiveFoodBuffId;
  buffValuePct?: number;
  buffDurationSec?: number;
  buffUntilSleep?: boolean;
  buffLabel?: Record<Language, string>;
  /** Unlocked automatically when reaching 3 donations at the Cinzaverde Museum (also brewable in Mead Barrel) */
  requiresMuseumSecret?: boolean;
  /** Loved gift note shown in Cooking Book */
  lovedGiftNote?: Record<Language, string>;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  ingredients: FireplaceIngredientRequirement[];
}

/**
 * Full 8-Recipe Cooking Book (Phase 3C) usable at the Upgraded Farmhouse Kitchen Stove
 * (and classic hearth). Every cooked dish can be eaten for Energy/HP/Timed HUD Buffs,
 * sold in shops/shipping box, or gifted to NPCs!
 */
export const FIREPLACE_RECIPES: readonly FireplaceRecipeDef[] = [
  {
    id: 'sopa_cogumelos',
    outputItemId: 'food_sopa_cogumelos',
    energyRestore: 45,
    hpRestore: 30,
    buffId: 'defense',
    buffValuePct: 20,
    buffDurationSec: 180,
    buffLabel: {
      'pt-BR': '+20% Defesa (3 min)',
      en: '+20% Defense (3 min)',
    },
    names: {
      'pt-BR': 'Sopa de Cogumelos do Pântano',
      en: 'Swamp Mushroom Soup',
    },
    descriptions: {
      'pt-BR': 'Caldo cremoso que fortalece a resistência nas Minas e Catacumbas.',
      en: 'Creamy broth that fortifies your defense in the Mines and Catacombs.',
    },
    ingredients: [
      {
        acceptedIds: COOKABLE_MUSHROOM_IDS,
        quantity: 2,
        label: { 'pt-BR': 'Cogumelo do Pântano', en: 'Swamp Mushroom' },
      },
      {
        acceptedIds: ['crop_mist_turnip', 'crop_ash_fennel'],
        quantity: 1,
        label: { 'pt-BR': 'Nabo ou Erva-Doce', en: 'Turnip or Fennel' },
      },
    ],
  },
  {
    id: 'torta_frutas',
    outputItemId: 'food_torta_frutas',
    energyRestore: 50,
    buffId: 'speed',
    buffValuePct: 20,
    buffDurationSec: 180,
    buffLabel: {
      'pt-BR': '+20% Velocidade (3 min)',
      en: '+20% Speed (3 min)',
    },
    names: {
      'pt-BR': 'Torta de Frutas Silvestres',
      en: 'Wild Berry Pie',
    },
    descriptions: {
      'pt-BR': 'Torta quente de massa folhada com frutas doces que acelera seus passos.',
      en: 'Warm flaky berry pie that puts an energized spring in your step.',
    },
    ingredients: [
      {
        acceptedIds: COOKABLE_BERRY_IDS,
        quantity: 2,
        label: { 'pt-BR': 'Frutas Silvestres / Morango', en: 'Wild Berries / Berry' },
      },
      {
        acceptedIds: ['crop_golden_wheat', 'proc_golden_flour'],
        quantity: 1,
        label: { 'pt-BR': 'Trigo ou Farinha', en: 'Wheat or Flour' },
      },
    ],
  },
  {
    id: 'maca_mel',
    outputItemId: 'food_maca_mel',
    energyRestore: 40,
    buffId: 'luck',
    buffValuePct: 15,
    buffDurationSec: 180,
    buffLabel: {
      'pt-BR': '+15% Sorte Colheita/Pesca (3 min)',
      en: '+15% Harvest & Fishing Luck (3 min)',
    },
    names: {
      'pt-BR': 'Maçã Assada com Mel',
      en: 'Honey-Baked Apple',
    },
    descriptions: {
      'pt-BR': 'Maçã assada com mel dourado que atrai colheitas extras e peixes raros.',
      en: 'Honey-glazed baked apple that draws bonus harvests and rarer catches.',
    },
    ingredients: [
      {
        acceptedIds: ['forage_apple'],
        quantity: 1,
        label: { 'pt-BR': 'Maçã', en: 'Apple' },
      },
      {
        acceptedIds: COOKABLE_HONEY_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Mel Silvestre / Bruma', en: 'Wild / Mist Honey' },
      },
    ],
  },
  {
    id: 'bolo_pinha',
    outputItemId: 'food_bolo_pinha',
    energyRestore: 70,
    buffId: 'friendship',
    buffValuePct: 25,
    buffDurationSec: 9999,
    buffUntilSleep: true,
    buffLabel: {
      'pt-BR': '+25% Amizade com NPCs (o dia todo)',
      en: '+25% NPC Friendship (all day)',
    },
    names: {
      'pt-BR': 'Bolo de Pinha Dourada',
      en: 'Golden Pinecone Cake',
    },
    descriptions: {
      'pt-BR': 'Bolo festivo aromático que aquece o coração de todos os moradores até o fim do dia.',
      en: 'Fragrant celebration cake that boosts every villager interaction for the rest of the day.',
    },
    ingredients: [
      {
        acceptedIds: ['forage_pinecone'],
        quantity: 2,
        label: { 'pt-BR': 'Pinha', en: 'Pinecone' },
      },
      {
        acceptedIds: ['crop_golden_wheat', 'proc_golden_flour'],
        quantity: 1,
        label: { 'pt-BR': 'Trigo ou Farinha', en: 'Wheat or Flour' },
      },
      {
        acceptedIds: ['animal_egg', 'animal_duck_egg'],
        quantity: 1,
        label: { 'pt-BR': 'Ovo', en: 'Egg' },
      },
    ],
  },
  {
    id: 'peixe_grelhado',
    outputItemId: 'food_peixe_grelhado',
    energyRestore: 55,
    hpRestore: 25,
    buffId: 'damage',
    buffValuePct: 25,
    buffDurationSec: 180,
    buffLabel: {
      'pt-BR': '+25% Dano Mineração/Combate (3 min)',
      en: '+25% Mining & Combat Damage (3 min)',
    },
    names: {
      'pt-BR': 'Peixe Grelhado',
      en: 'Grilled Fish',
    },
    descriptions: {
      'pt-BR': 'Peixe fresco grelhado na brasa que aumenta seu poder com picareta e armas.',
      en: 'Flame-grilled fresh catch that supercharges your pickaxe and combat strikes.',
    },
    ingredients: [
      {
        acceptedIds: COOKABLE_FISH_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Qualquer Peixe', en: 'Any Fish' },
      },
      {
        acceptedIds: ['crop_ash_fennel', 'rare_herb', 'crop_mist_turnip'],
        quantity: 1,
        label: { 'pt-BR': 'Erva ou Nabo', en: 'Herb or Turnip' },
      },
    ],
  },
  {
    id: 'cha_bruma',
    outputItemId: 'food_cha_bruma',
    energyRestore: 35,
    buffId: 'energy_regen',
    buffValuePct: 100,
    buffDurationSec: 240,
    buffLabel: {
      'pt-BR': 'Regen. Suave de Energia (4 min)',
      en: 'Gentle Energy Regen (4 min)',
    },
    names: {
      'pt-BR': 'Chá da Bruma',
      en: 'Mist Tea',
    },
    descriptions: {
      'pt-BR': 'Infusão aromática que recupera lentamente sua energia enquanto você trabalha.',
      en: 'Soothing valley tea that gently restores energy over time as you work.',
    },
    ingredients: [
      {
        acceptedIds: WILD_FLOWER_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Qualquer Flor', en: 'Any Flower' },
      },
      {
        acceptedIds: ['crop_ash_fennel', 'rare_herb'],
        quantity: 1,
        label: { 'pt-BR': 'Erva-Doce / Erva Rara', en: 'Ash-Fennel / Herb' },
      },
    ],
  },
  {
    id: 'queijo_artesanal',
    outputItemId: 'proc_artisan_cheese',
    energyRestore: 60,
    hpRestore: 40,
    names: {
      'pt-BR': 'Queijo Artesanal',
      en: 'Artisan Cheese',
    },
    descriptions: {
      'pt-BR': 'Queijo curado cremoso de leite fresco da fazenda (+60 Energia, +40 HP).',
      en: 'Creamy farmstead aged cheese from fresh milk (+60 Energy, +40 HP).',
    },
    ingredients: [
      {
        acceptedIds: COOKABLE_MILK_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Leite / Leite de Cabra', en: 'Milk / Goat Milk' },
      },
    ],
  },
  {
    id: 'hidromel_real',
    outputItemId: 'food_royal_mead',
    energyRestore: 80,
    requiresMuseumSecret: true,
    lovedGiftNote: {
      'pt-BR': 'Presente Amado pelos NPCs adultos!',
      en: 'Loved Gift by adult NPCs!',
    },
    names: {
      'pt-BR': 'Hidromel Real',
      en: 'Royal Mead',
    },
    descriptions: {
      'pt-BR': 'Receita real secreta do Museu de Cinzaverde! (+80 Energia e presente amado pela vila).',
      en: 'Secret royal recipe from the Cinzaverde Museum! (+80 Energy & loved gift across town).',
    },
    ingredients: [
      {
        acceptedIds: COOKABLE_HONEY_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Mel', en: 'Honey' },
      },
      {
        acceptedIds: [...COOKABLE_BERRY_IDS, 'forage_apple', 'forage_pinecone'],
        quantity: 1,
        label: { 'pt-BR': 'Fruta ou Pinha', en: 'Fruit or Pinecone' },
      },
    ],
  },
  {
    id: 'assado_cacador',
    outputItemId: 'food_assado_cacador',
    energyRestore: 65,
    hpRestore: 40,
    buffId: 'damage',
    buffValuePct: 25,
    buffDurationSec: 180,
    buffLabel: {
      'pt-BR': '+25% Dano Combate/Mineração (3 min)',
      en: '+25% Combat & Mining Damage (3 min)',
    },
    names: {
      'pt-BR': 'Assado do Caçador',
      en: "Hunter's Roast",
    },
    descriptions: {
      'pt-BR': 'Prato robusto de carne assada com ervas aromáticas do vale.',
      en: 'Hearty roasted meat dish seasoned with aromatic valley herbs.',
    },
    ingredients: [
      {
        acceptedIds: COOKABLE_MEAT_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Qualquer Carne', en: 'Any Meat' },
      },
      {
        acceptedIds: ['crop_ash_fennel', 'rare_herb', 'crop_mist_turnip'],
        quantity: 1,
        label: { 'pt-BR': 'Erva ou Nabo', en: 'Herb or Turnip' },
      },
    ],
  },
  {
    id: 'caldo_abobora_nabo',
    outputItemId: 'food_caldo_abobora_nabo',
    energyRestore: 72,
    hpRestore: 25,
    names: {
      'pt-BR': 'Caldo Cremoso do Vale',
      en: 'Creamy Valley Broth',
    },
    descriptions: {
      'pt-BR': 'Sopa aveludada de Nabo da Bruma cozida com leite fresco e ervas aromáticas.',
      en: 'Velvety Mist Turnip broth simmered with fresh farm milk and valley herbs.',
    },
    ingredients: [
      {
        acceptedIds: ['crop_mist_turnip'],
        quantity: 1,
        label: { 'pt-BR': 'Nabo da Bruma', en: 'Mist Turnip' },
      },
      {
        acceptedIds: COOKABLE_MILK_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Leite / Leite de Cabra', en: 'Milk / Goat Milk' },
      },
    ],
  },
  {
    id: 'pao_alho_ervas',
    outputItemId: 'food_pao_alho_ervas',
    energyRestore: 64,
    hpRestore: 15,
    names: {
      'pt-BR': 'Pão de Ervas da Fazenda',
      en: 'Farmhouse Herb Bread',
    },
    descriptions: {
      'pt-BR': 'Pão rústico crocante assado com farinha dourada e erva-doce do vale.',
      en: 'Golden crusty loaf baked with golden flour and fragrant ash fennel.',
    },
    ingredients: [
      {
        acceptedIds: ['proc_golden_flour', 'crop_golden_wheat'],
        quantity: 1,
        label: { 'pt-BR': 'Farinha ou Trigo Dourado', en: 'Golden Flour or Wheat' },
      },
      {
        acceptedIds: ['crop_ash_fennel', 'rare_herb'],
        quantity: 1,
        label: { 'pt-BR': 'Erva-Doce / Erva Rara', en: 'Ash-Fennel / Herb' },
      },
    ],
  },
  {
    id: 'pao_mel_dourado',
    outputItemId: 'food_pao_mel_dourado',
    energyRestore: 88,
    hpRestore: 20,
    buffId: 'energy_regen',
    buffValuePct: 100,
    buffDurationSec: 180,
    buffLabel: {
      'pt-BR': 'Vigor Doce (Regen. de Energia 3 min)',
      en: 'Sweet Vigor (Energy Regen 3 min)',
    },
    names: {
      'pt-BR': 'Pão de Mel Dourado',
      en: 'Golden Honey Loaf',
    },
    descriptions: {
      'pt-BR': 'Pão macio perfumado com mel silvestre, ótimo para dias longos na lavoura.',
      en: 'Soft fragrant loaf glazed with wild honey, ideal for long days in the fields.',
    },
    ingredients: [
      {
        acceptedIds: ['proc_golden_flour', 'crop_golden_wheat'],
        quantity: 1,
        label: { 'pt-BR': 'Farinha ou Trigo Dourado', en: 'Golden Flour or Wheat' },
      },
      {
        acceptedIds: COOKABLE_HONEY_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Mel', en: 'Honey' },
      },
    ],
  },
  {
    id: 'cha_lavanda',
    outputItemId: 'food_cha_lavanda',
    energyRestore: 58,
    buffId: 'speed',
    buffValuePct: 15,
    buffDurationSec: 180,
    buffLabel: {
      'pt-BR': '+15% Velocidade de Movimento (3 min)',
      en: '+15% Movement Speed (3 min)',
    },
    names: {
      'pt-BR': 'Chá Calmante de Lavanda',
      en: 'Soothing Lavender Tea',
    },
    descriptions: {
      'pt-BR': 'Infusão aromática de lavanda e mel que revigora e deixa seus passos mais leves.',
      en: 'Fragrant lavender and honey infusion that refreshes vigor and lightens your steps.',
    },
    ingredients: [
      {
        acceptedIds: WILD_FLOWER_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Lavanda ou Flor do Vale', en: 'Lavender or Wild Flower' },
      },
      {
        acceptedIds: [...COOKABLE_HONEY_IDS, ...COOKABLE_BERRY_IDS],
        quantity: 1,
        label: { 'pt-BR': 'Mel ou Frutas Silvestres', en: 'Honey or Wild Berries' },
      },
    ],
  },
  {
    id: 'cha_frutas_quente',
    outputItemId: 'food_cha_frutas_quente',
    energyRestore: 68,
    hpRestore: 20,
    names: {
      'pt-BR': 'Chá Quente de Frutas',
      en: 'Spiced Berry & Apple Tea',
    },
    descriptions: {
      'pt-BR': 'Bebida fumegante preparada com maçã fresca e frutas silvestres da fazenda.',
      en: 'Steaming fruity brew simmered with orchard apple and wild valley berries.',
    },
    ingredients: [
      {
        acceptedIds: ['forage_apple'],
        quantity: 1,
        label: { 'pt-BR': 'Maçã', en: 'Apple' },
      },
      {
        acceptedIds: COOKABLE_BERRY_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Frutas Silvestres / Morango', en: 'Wild Berries / Strawberry' },
      },
    ],
  },
  {
    id: 'espetinho_fogueira',
    outputItemId: 'food_espetinho_fogueira',
    energyRestore: 92,
    hpRestore: 35,
    buffId: 'damage',
    buffValuePct: 25,
    buffDurationSec: 180,
    buffLabel: {
      'pt-BR': '+25% Dano Combate/Mineração (3 min)',
      en: '+25% Combat & Mining Damage (3 min)',
    },
    names: {
      'pt-BR': 'Espetinho na Brasa',
      en: 'Campfire Ember Skewers',
    },
    descriptions: {
      'pt-BR': 'Carne suculenta com cogumelos dourados diretamente na brasa viva.',
      en: 'Juicy meat and forest mushrooms skewered and seared over glowing embers.',
    },
    ingredients: [
      {
        acceptedIds: COOKABLE_MEAT_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Qualquer Carne', en: 'Any Meat' },
      },
      {
        acceptedIds: ['phosphor_mushroom', 'forage_swamp_mushroom'],
        quantity: 1,
        label: { 'pt-BR': 'Cogumelo', en: 'Mushroom' },
      },
    ],
  },
  {
    id: 'prato_mineiro',
    outputItemId: 'food_prato_mineiro',
    energyRestore: 118,
    hpRestore: 45,
    buffId: 'speed',
    buffValuePct: 15,
    buffDurationSec: 240,
    buffLabel: {
      'pt-BR': '+15% Velocidade + Vigor Completo (4 min)',
      en: '+15% Speed + Full Vigor (4 min)',
    },
    names: {
      'pt-BR': 'Prato Reforçado do Mineiro',
      en: "Miner's Hearty Platter",
    },
    descriptions: {
      'pt-BR': 'Refeição energética com ovo, carne ou queijo e pão para encarar as minas profundas.',
      en: 'Hearty platter of egg, cheese or meat, and bread built for deep mine expeditions.',
    },
    ingredients: [
      {
        acceptedIds: ['animal_egg', 'animal_duck_egg'],
        quantity: 1,
        label: { 'pt-BR': 'Ovo Fresco / de Pato', en: 'Fresh / Duck Egg' },
      },
      {
        acceptedIds: ['proc_artisan_cheese', ...COOKABLE_MEAT_IDS],
        quantity: 1,
        label: { 'pt-BR': 'Queijo ou Carne', en: 'Cheese or Meat' },
      },
      {
        acceptedIds: ['food_clara_bread', 'food_pao_alho_ervas', 'crop_golden_wheat'],
        quantity: 1,
        label: { 'pt-BR': 'Pão ou Trigo', en: 'Bread or Wheat' },
      },
    ],
  },
];

export const COOKING_RECIPES = FIREPLACE_RECIPES;

export function getCookingRecipeByOutputItem(itemId: ItemId): FireplaceRecipeDef | null {
  return FIREPLACE_RECIPES.find((r) => r.outputItemId === itemId) ?? null;
}

export function countMatchingItems(
  farming: FarmingSystem,
  acceptedIds: readonly ItemId[]
): number {
  let total = 0;
  for (const id of acceptedIds) {
    total += farming.getItemCount(id);
  }
  return total;
}

export function canCookFireplaceRecipe(
  farming: FarmingSystem,
  recipe: FireplaceRecipeDef,
  secretUnlocked = true
): boolean {
  if (recipe.requiresMuseumSecret && !secretUnlocked) return false;
  return recipe.ingredients.every(
    (req) => countMatchingItems(farming, req.acceptedIds) >= req.quantity
  );
}

export function consumeFireplaceIngredients(
  farming: FarmingSystem,
  recipe: FireplaceRecipeDef,
  secretUnlocked = true
): boolean {
  if (!canCookFireplaceRecipe(farming, recipe, secretUnlocked)) return false;
  for (const req of recipe.ingredients) {
    let remaining = req.quantity;
    for (const id of req.acceptedIds) {
      if (remaining <= 0) break;
      const have = farming.getItemCount(id);
      if (have <= 0) continue;
      const take = Math.min(have, remaining);
      farming.consumeItemsById(id, take);
      remaining -= take;
    }
  }
  return true;
}
