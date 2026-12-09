import type { Language } from '../game/config';
import type { ItemId } from '../game/farming';

export type FarmBlueprintId = 'coop' | 'barn' | 'well_silo' | 'house_upgrade' | 'shipyard';

export interface BlueprintMaterialCost {
  itemId: ItemId;
  quantity: number;
}

export interface FarmBlueprintDef {
  id: FarmBlueprintId;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  benefitLabels: Record<Language, string>;
  costGold: number;
  materials: BlueprintMaterialCost[];
}

export const FARM_BLUEPRINTS_CATALOG: readonly FarmBlueprintDef[] = [
  {
    id: 'coop',
    names: {
      'pt-BR': 'Planta do Galinheiro',
      en: 'Chicken Coop Blueprint',
    },
    descriptions: {
      'pt-BR': 'Constrói o Galinheiro de madeira na sua Fazenda e prepara ninhos aquecidos.',
      en: 'Builds the wooden Chicken Coop on your Farm with warm nesting boxes.',
    },
    benefitLabels: {
      'pt-BR': 'Libera a compra e criação de Galinhas e Patos',
      en: 'Unlocks buying & raising Chickens and Ducks',
    },
    costGold: 500,
    materials: [
      { itemId: 'wood', quantity: 40 },
      { itemId: 'stone', quantity: 20 },
    ],
  },
  {
    id: 'barn',
    names: {
      'pt-BR': 'Planta do Celeiro / Estábulo',
      en: 'Barn & Stable Blueprint',
    },
    descriptions: {
      'pt-BR': 'Constrói um Estábulo amplo para animais de grande porte e baia de montaria.',
      en: 'Builds a spacious Barn & Stable for livestock and a horse stall.',
    },
    benefitLabels: {
      'pt-BR': 'Libera Vacas, Ovelhas, Porcos, Cabras e Cavalo',
      en: 'Unlocks Cows, Sheep, Pigs, Goats, and Horse',
    },
    costGold: 1200,
    materials: [
      { itemId: 'wood', quantity: 80 },
      { itemId: 'stone', quantity: 40 },
      { itemId: 'copper_ore', quantity: 5 },
    ],
  },
  {
    id: 'well_silo',
    names: {
      'pt-BR': 'Planta do Poço e Silo',
      en: 'Stone Well & Silo Blueprint',
    },
    descriptions: {
      'pt-BR': 'Ergue um Poço de Pedra com água cristalina e um Silo de ração perto da horta.',
      en: 'Constructs a Stone Well for fresh water and a Feed Silo beside your fields.',
    },
    benefitLabels: {
      'pt-BR': 'Recarga instantânea do Regador e ração automática para animais',
      en: 'Instant Watering Can refill & automatic animal feed storage',
    },
    costGold: 600,
    materials: [
      { itemId: 'stone', quantity: 30 },
      { itemId: 'wood', quantity: 20 },
    ],
  },
  {
    id: 'house_upgrade',
    names: {
      'pt-BR': 'Planta de Reforma da Casa (Cozinha + Berçário)',
      en: 'Farmhouse Expansion (Kitchen + Nursery)',
    },
    descriptions: {
      'pt-BR': 'Amplia a Casa Raiz-Funda com cozinha equipada, quarto aconchegante e berçário.',
      en: 'Expands Deep-Root Farmhouse with a fitted kitchen, cozy loft, and nursery.',
    },
    benefitLabels: {
      'pt-BR': 'Expande a Casa da Fazenda (+20 Energia Máx. e Berçário pronto)',
      en: 'Expands the Farmhouse (+20 Max Energy & Nursery ready)',
    },
    costGold: 2500,
    materials: [
      { itemId: 'wood', quantity: 100 },
      { itemId: 'stone', quantity: 50 },
      { itemId: 'iron_ore', quantity: 5 },
    ],
  },
  {
    id: 'shipyard',
    names: {
      'pt-BR': 'Planta do Estaleiro do Rio',
      en: 'River Shipyard Blueprint',
    },
    descriptions: {
      'pt-BR': 'Restaura o ancoradouro e constrói um barco de cedro nas águas de Cinzaverde.',
      en: 'Restores the riverside dockyard and crafts a cedar skiff for Cinzaverde waters.',
    },
    benefitLabels: {
      'pt-BR': 'Restaura o Estaleiro para navegação no rio e travessias rápidas',
      en: 'Restores the Shipyard for river navigation & scenic crossings',
    },
    costGold: 1500,
    materials: [
      { itemId: 'wood', quantity: 80 },
      { itemId: 'stone', quantity: 30 },
      { itemId: 'copper_ore', quantity: 5 },
    ],
  },
];

export function getBlueprintById(id: FarmBlueprintId): FarmBlueprintDef | null {
  return FARM_BLUEPRINTS_CATALOG.find((b) => b.id === id) ?? null;
}
