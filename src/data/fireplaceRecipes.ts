import type { Language } from '../game/config';
import type { FarmingSystem, ItemId } from '../game/farming';

export const WILD_FLOWER_IDS: readonly ItemId[] = [
  'flower_lirio_bruma',
  'flower_dente_ouro',
  'flower_lavanda_cinza',
  'flower_rosa_noturna',
];

export const COOKABLE_FISH_IDS: readonly ItemId[] = [
  'fish_needle',
  'fish_catfish',
  'fish_ghost_salmon',
];

export interface FireplaceIngredientRequirement {
  /** Allowed item IDs that satisfy this ingredient slot (e.g. any wild flower or any fish) */
  acceptedIds: readonly ItemId[];
  quantity: number;
  label: Record<Language, string>;
}

export interface FireplaceRecipeDef {
  id: 'turnip_soup' | 'flower_tea' | 'fish_stew';
  outputItemId: 'food_turnip_soup' | 'food_flower_tea' | 'food_fish_stew';
  energyRestore: number;
  speedBuffPercent?: number;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  ingredients: FireplaceIngredientRequirement[];
}

export const FIREPLACE_RECIPES: readonly FireplaceRecipeDef[] = [
  {
    id: 'turnip_soup',
    outputItemId: 'food_turnip_soup',
    energyRestore: 60,
    names: {
      'pt-BR': 'Sopa de Nabo',
      en: 'Turnip Soup',
    },
    descriptions: {
      'pt-BR': 'Caldo quente e reconfortante na lareira (+60 Energia).',
      en: 'Warm, comforting hearth-simmered soup (+60 Energy).',
    },
    ingredients: [
      {
        acceptedIds: ['crop_mist_turnip'],
        quantity: 2,
        label: { 'pt-BR': 'Nabo da Bruma', en: 'Mist-Turnip' },
      },
    ],
  },
  {
    id: 'flower_tea',
    outputItemId: 'food_flower_tea',
    energyRestore: 55,
    names: {
      'pt-BR': 'Chá de Flores',
      en: 'Flower Tea',
    },
    descriptions: {
      'pt-BR': 'Infusão aromática de Erva-Doce e Flor silvestre (+55 Energia).',
      en: 'Fragrant Ash-Fennel and wildflower infusion (+55 Energy).',
    },
    ingredients: [
      {
        acceptedIds: ['crop_ash_fennel'],
        quantity: 1,
        label: { 'pt-BR': 'Erva-Doce', en: 'Ash-Fennel' },
      },
      {
        acceptedIds: WILD_FLOWER_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Qualquer Flor', en: 'Any Flower' },
      },
    ],
  },
  {
    id: 'fish_stew',
    outputItemId: 'food_fish_stew',
    energyRestore: 95,
    speedBuffPercent: 10,
    names: {
      'pt-BR': 'Ensopado de Peixe',
      en: 'Fish Stew',
    },
    descriptions: {
      'pt-BR': 'Ensopado reforçado (+95 Energia e +10% velocidade temporária).',
      en: 'Hearty iron-pot fish stew (+95 Energy & +10% temp speed).',
    },
    ingredients: [
      {
        acceptedIds: COOKABLE_FISH_IDS,
        quantity: 1,
        label: { 'pt-BR': 'Qualquer Peixe', en: 'Any Fish' },
      },
      {
        acceptedIds: ['crop_mist_turnip'],
        quantity: 1,
        label: { 'pt-BR': 'Nabo da Bruma', en: 'Mist-Turnip' },
      },
    ],
  },
];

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
  recipe: FireplaceRecipeDef
): boolean {
  return recipe.ingredients.every(
    (req) => countMatchingItems(farming, req.acceptedIds) >= req.quantity
  );
}

export function consumeFireplaceIngredients(
  farming: FarmingSystem,
  recipe: FireplaceRecipeDef
): boolean {
  if (!canCookFireplaceRecipe(farming, recipe)) return false;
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
