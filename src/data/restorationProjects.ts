import type { Language } from '../game/config';
import type { ItemId } from '../game/farming';

export type ValleyProjectId =
  | 'shipyard_river'
  | 'valley_bridges_roads'
  | 'greenhouse_square'
  | 'mist_seal_lighthouse';

export interface ProjectRequirementSlot {
  slotId: string;
  label: Record<Language, string>;
  /** If 'gold', consumes gold directly; otherwise consumes any matching item ID from inventory */
  kind: 'item' | 'gold';
  acceptedItemIds?: readonly ItemId[];
  previewItemId?: ItemId;
  requiredAmount: number;
}

export interface ValleyRestorationProjectDef {
  id: ValleyProjectId;
  order: number;
  titles: Record<Language, string>;
  shortTitles: Record<Language, string>;
  descriptions: Record<Language, string>;
  rewardSummary: Record<Language, string>;
  villagerCelebrationQuote: {
    speaker: Record<Language, string>;
    text: Record<Language, string>;
  };
  requirements: ProjectRequirementSlot[];
}

export const SEASONAL_CROP_IDS: readonly ItemId[] = [
  'crop_mist_turnip',
  'crop_golden_wheat',
  'crop_ash_fennel',
  'crop_wall_strawberry',
  'crop_eternal_pact_flower',
  'crop_forbidden_mist',
];

export const COOKED_DISH_IDS: readonly ItemId[] = [
  'food_sopa_cogumelos',
  'food_torta_frutas',
  'food_maca_mel',
  'food_bolo_pinha',
  'food_peixe_grelhado',
  'food_cha_bruma',
  'proc_artisan_cheese',
  'food_royal_mead',
  'food_turnip_soup',
  'food_flower_tea',
  'food_fish_stew',
];

export const VALLEY_FLOWER_IDS: readonly ItemId[] = [
  'flower_lirio_bruma',
  'flower_dente_ouro',
  'flower_lavanda_cinza',
  'flower_rosa_noturna',
  'flower_mist_lotus',
];

export const RARE_FISH_IDS: readonly ItemId[] = [
  'fish_truta_cachoeira',
  'fish_salmao_real',
  'fish_esturjao_antigo',
  'fish_enguia_luminosa',
  'fish_cavala_mar',
  'fish_peixe_lua_bruma',
  'fish_ghost_salmon',
];

export const VALLEY_RELIC_IDS: readonly ItemId[] = [
  'ancient_relic',
  'relic_fossil_bruma',
  'relic_sol_antigo',
  'clandestine_relic',
];

/**
 * Phase 3D — 4 Community-Center-Style Valley Restoration Projects.
 * Each project permanently transforms Cinzaverde when all resource slots are delivered.
 */
export const VALLEY_RESTORATION_PROJECTS: readonly ValleyRestorationProjectDef[] = [
  {
    id: 'shipyard_river',
    order: 1,
    titles: {
      'pt-BR': 'Restauração do Estaleiro do Rio',
      en: 'River Shipyard Restoration',
    },
    shortTitles: {
      'pt-BR': 'Estaleiro do Rio',
      en: 'River Shipyard',
    },
    descriptions: {
      'pt-BR':
        'Reconstrói o Estaleiro de cedro na margem do rio e lança à água o barco navegável de Cinzaverde.',
      en: 'Rebuilds the cedar River Shipyard on the bank and launches Cinzaverde’s navigable wooden boat.',
    },
    rewardSummary: {
      'pt-BR': 'Ativa o Estaleiro do Rio e desbloqueia o Barco Navegável (Cachoeira → Mar)!',
      en: 'Activates the River Shipyard and unlocks the Navigable Boat (Waterfall → Sea)!',
    },
    villagerCelebrationQuote: {
      speaker: { 'pt-BR': 'Engenheiro Marcos', en: 'Engineer Marcos' },
      text: {
        'pt-BR':
          '"O casco de cedro flutuou perfeito! Agora você pode navegar da Cachoeira até o Mar aberto!"',
        en: '"The cedar hull floats like a dream! Now you can sail from the Waterfall all the way to the Sea!"',
      },
    },
    requirements: [
      {
        slotId: 'wood',
        label: { 'pt-BR': 'Madeira', en: 'Wood' },
        kind: 'item',
        acceptedItemIds: ['wood', 'hardwood'],
        previewItemId: 'wood',
        requiredAmount: 20,
      },
      {
        slotId: 'stone',
        label: { 'pt-BR': 'Pedra', en: 'Stone' },
        kind: 'item',
        acceptedItemIds: ['stone'],
        previewItemId: 'stone',
        requiredAmount: 15,
      },
      {
        slotId: 'copper',
        label: { 'pt-BR': 'Cobre (Minério/Barra)', en: 'Copper (Ore/Bar)' },
        kind: 'item',
        acceptedItemIds: ['copper_ore', 'bar_copper'],
        previewItemId: 'copper_ore',
        requiredAmount: 8,
      },
      {
        slotId: 'gold_fee',
        label: { 'pt-BR': 'Fundo do Estaleiro', en: 'Shipyard Fund' },
        kind: 'gold',
        requiredAmount: 350,
      },
    ],
  },
  {
    id: 'valley_bridges_roads',
    order: 2,
    titles: {
      'pt-BR': 'Reforma da Ponte e Estradas do Vale',
      en: 'Valley Bridge & Roads Renewal',
    },
    shortTitles: {
      'pt-BR': 'Ponte & Estradas',
      en: 'Bridge & Roads',
    },
    descriptions: {
      'pt-BR':
        'Remove todas as barricadas interditadas da Prefeitura, libera atalhos diretos e ilumina as estradas à noite.',
      en: 'Clears every restricted barricade, unlocks fast valley shortcuts, and illuminates the roads at night.',
    },
    rewardSummary: {
      'pt-BR': 'Libera 100% das pontes, atalhos Fazenda ↔ Pântano ↔ Pedreira e luminárias noturnas!',
      en: 'Opens 100% of bridges, Farm ↔ Swamp ↔ Quarry shortcuts, and glowing night road lanterns!',
    },
    villagerCelebrationQuote: {
      speaker: { 'pt-BR': 'Prefeito Bartolomeu', en: 'Mayor Bartolomeu' },
      text: {
        'pt-BR':
          '"Nenhuma barricada de pé! As estradas de Cinzaverde brilham sob as lanternas como nos anos dourados!"',
        en: '"Not a single barricade left! Cinzaverde’s roads glow under the lanterns just like the golden years!"',
      },
    },
    requirements: [
      {
        slotId: 'wood',
        label: { 'pt-BR': 'Madeira Estrutural', en: 'Timber Planks' },
        kind: 'item',
        acceptedItemIds: ['wood', 'hardwood'],
        previewItemId: 'wood',
        requiredAmount: 20,
      },
      {
        slotId: 'marble',
        label: { 'pt-BR': 'Mármore da Pedreira', en: 'Quarry Marble' },
        kind: 'item',
        acceptedItemIds: ['marble_block', 'stone'],
        previewItemId: 'marble_block',
        requiredAmount: 6,
      },
      {
        slotId: 'municipal_tax',
        label: { 'pt-BR': 'Taxa Municipal', en: 'Municipal Fee' },
        kind: 'gold',
        requiredAmount: 400,
      },
    ],
  },
  {
    id: 'greenhouse_square',
    order: 3,
    titles: {
      'pt-BR': 'Revitalização da Estufa e Praça Central',
      en: 'Greenhouse & Square Revitalization',
    },
    shortTitles: {
      'pt-BR': 'Estufa & Praça',
      en: 'Greenhouse & Square',
    },
    descriptions: {
      'pt-BR':
        'Restaura o microclima da Estufa da Fazenda para cultivo nas 4 estações e enfeita a Praça Central com bandeirinhas e lanternas.',
      en: 'Restores the Farmhouse Greenhouse for year-round 4-season farming and adorns Central Square with bunting and lanterns.',
    },
    rewardSummary: {
      'pt-BR': 'Estufa livre o ano inteiro + bandeirinhas e lanternas festivas permanentes na Praça!',
      en: 'Year-round Greenhouse planting + permanent festive bunting & glowing lanterns in Central Square!',
    },
    villagerCelebrationQuote: {
      speaker: { 'pt-BR': 'Dona Clara', en: 'Dona Clara' },
      text: {
        'pt-BR':
          '"Olha essas bandeirinhas na Praça e o perfume da Estufa! O vale voltou a sorrir graças a você!"',
        en: '"Look at those flags in the Square and the warmth in the Greenhouse! The valley smiles again thanks to you!"',
      },
    },
    requirements: [
      {
        slotId: 'crops',
        label: { 'pt-BR': 'Colheitas do Vale', en: 'Valley Harvests' },
        kind: 'item',
        acceptedItemIds: SEASONAL_CROP_IDS,
        previewItemId: 'crop_wall_strawberry',
        requiredAmount: 4,
      },
      {
        slotId: 'dishes',
        label: { 'pt-BR': 'Pratos Cozinhados', en: 'Cooked Dishes' },
        kind: 'item',
        acceptedItemIds: COOKED_DISH_IDS,
        previewItemId: 'food_torta_frutas',
        requiredAmount: 2,
      },
      {
        slotId: 'flowers',
        label: { 'pt-BR': 'Flores Silvestres', en: 'Wild Flowers' },
        kind: 'item',
        acceptedItemIds: VALLEY_FLOWER_IDS,
        previewItemId: 'flower_lirio_bruma',
        requiredAmount: 4,
      },
    ],
  },
  {
    id: 'mist_seal_lighthouse',
    order: 4,
    titles: {
      'pt-BR': 'Selo da Bruma e Farol do Cais',
      en: 'Mist Seal & Pier Lighthouse',
    },
    shortTitles: {
      'pt-BR': 'Farol do Cais',
      en: 'Pier Lighthouse',
    },
    descriptions: {
      'pt-BR':
        'Reacende o lendário Farol do Cais, trazendo barcos mercantes ao porto e celebrando o Festival da Renascença de Cinzaverde.',
      en: 'Relights the legendary Pier Lighthouse, welcoming merchant ships and triggering the Cinzaverde Renaissance Festival.',
    },
    rewardSummary: {
      'pt-BR': 'Farol do Cais aceso + +20% preço na Caixa de Envio + Festival da Renascença!',
      en: 'Lit Pier Lighthouse + +20% Shipping Box sell value + Cinzaverde Renaissance Festival!',
    },
    villagerCelebrationQuote: {
      speaker: { 'pt-BR': 'Bruxa Vespera', en: 'Witch Vespera' },
      text: {
        'pt-BR':
          '"O Farol rasgou a bruma antiga! Os navios mercantes voltaram — e toda Cinzaverde celebra a sua Renascença!"',
        en: '"The Lighthouse pierced the ancient mist! Merchant vessels have returned — and all Cinzaverde celebrates your Renaissance!"',
      },
    },
    requirements: [
      {
        slotId: 'crystals',
        label: { 'pt-BR': 'Cristais da Bruma', en: 'Mist Crystals' },
        kind: 'item',
        acceptedItemIds: ['emerald_crystal', 'mist_quartz'],
        previewItemId: 'emerald_crystal',
        requiredAmount: 3,
      },
      {
        slotId: 'rare_fish',
        label: { 'pt-BR': 'Peixes Raros', en: 'Rare Fish' },
        kind: 'item',
        acceptedItemIds: RARE_FISH_IDS,
        previewItemId: 'fish_salmao_real',
        requiredAmount: 2,
      },
      {
        slotId: 'relics',
        label: { 'pt-BR': 'Relíquias do Vale', en: 'Valley Relics' },
        kind: 'item',
        acceptedItemIds: VALLEY_RELIC_IDS,
        previewItemId: 'ancient_relic',
        requiredAmount: 2,
      },
    ],
  },
];

export function getValleyProjectById(id: ValleyProjectId): ValleyRestorationProjectDef | undefined {
  return VALLEY_RESTORATION_PROJECTS.find((p) => p.id === id);
}

export function isProjectFullyDelivered(
  project: ValleyRestorationProjectDef,
  progress: Record<string, number> | undefined
): boolean {
  if (!progress) return false;
  return project.requirements.every((req) => (progress[req.slotId] ?? 0) >= req.requiredAmount);
}
