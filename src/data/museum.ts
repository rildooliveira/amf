import type { Language } from '../game/config';
import type { ItemId } from '../game/farming';

export type MuseumCategory = 'relic' | 'mineral' | 'fish';

export interface MuseumDonationDef {
  itemId: ItemId;
  category: MuseumCategory;
  /** Showcase vitrine position inside interior_museum (640x360 scene coordinates) */
  pedestalX: number;
  pedestalY: number;
  glowColor: string;
  hint: Record<Language, string>;
}

export interface MuseumMilestoneDef {
  count: 3 | 6 | 9;
  goldReward: number;
  titles: Record<Language, string>;
  rewardSummary: Record<Language, string>;
}

/**
 * 9 Collectible Exhibits for the Cinzaverde Museum (Phase 3C):
 * - 2 Ancient Relics
 * - 4 Ores & Mist Crystals
 * - 3 Rare Fish Specimens
 */
export const MUSEUM_DONATIONS_CATALOG: readonly MuseumDonationDef[] = [
  // Row 1 (Left wing — Ancient Relics & Rare Minerals)
  {
    itemId: 'relic_fossil_bruma',
    category: 'relic',
    pedestalX: 126,
    pedestalY: 162,
    glowColor: '#3FE0A0',
    hint: {
      'pt-BR': 'Encontrado em minas profundas, pedreiras ou pontos de escavação.',
      en: 'Unearthed in deep mines, quarry rocks, or dig spots.',
    },
  },
  {
    itemId: 'relic_sol_antigo',
    category: 'relic',
    pedestalX: 204,
    pedestalY: 162,
    glowColor: '#E8A849',
    hint: {
      'pt-BR': 'Artefato solar raro das profundezas das Minas, Catacumbas ou escavações.',
      en: 'Rare solar artifact from deep Mines, Catacombs, or dig spots.',
    },
  },
  {
    itemId: 'copper_ore',
    category: 'mineral',
    pedestalX: 126,
    pedestalY: 228,
    glowColor: '#C87846',
    hint: {
      'pt-BR': 'Minerado na Pedreira do Norte ou nos andares 1–3 das Minas.',
      en: 'Mined in the Northern Quarry or Mine Floors 1–3.',
    },
  },
  {
    itemId: 'iron_ore',
    category: 'mineral',
    pedestalX: 204,
    pedestalY: 228,
    glowColor: '#A6B5C7',
    hint: {
      'pt-BR': 'Minerado nos andares intermediários das Minas de Cinzaverde.',
      en: 'Mined in the middle floors of the Cinzaverde Mines.',
    },
  },

  // Center-right wing — Gold & Mist Crystal
  {
    itemId: 'gold_ore',
    category: 'mineral',
    pedestalX: 436,
    pedestalY: 162,
    glowColor: '#F2C94C',
    hint: {
      'pt-BR': 'Minério precioso obtido nos andares fundos das Minas.',
      en: 'Precious ore mined in deeper Mine floors.',
    },
  },
  {
    itemId: 'emerald_crystal',
    category: 'mineral',
    pedestalX: 514,
    pedestalY: 162,
    glowColor: '#3FE0A0',
    hint: {
      'pt-BR': 'Cristal da Bruma obtido nos andares profundos e Slimes de Cristal.',
      en: 'Mist Crystal obtained on deep floors and from Crystal Slimes.',
    },
  },

  // Right wing — 3 Rare Fish Specimens
  {
    itemId: 'fish_esturjao_antigo',
    category: 'fish',
    pedestalX: 416,
    pedestalY: 232,
    glowColor: '#76B5C5',
    hint: {
      'pt-BR': 'Peixe raro pescado nos rios e na Cachoeira de Cinzaverde.',
      en: 'Rare fish caught in Cinzaverde rivers and Waterfall.',
    },
  },
  {
    itemId: 'fish_enguia_luminosa',
    category: 'fish',
    pedestalX: 476,
    pedestalY: 232,
    glowColor: '#3FE0A0',
    hint: {
      'pt-BR': 'Pescada no Pântano da Bruma à noite ou sob chuva.',
      en: 'Caught in Mist Swamp at night or during rain.',
    },
  },
  {
    itemId: 'fish_peixe_lua_bruma',
    category: 'fish',
    pedestalX: 536,
    pedestalY: 232,
    glowColor: '#B8C4F0',
    hint: {
      'pt-BR': 'Peixe raro pescado no Mar / Cais à noite ou na bruma.',
      en: 'Rare fish caught at the Sea / Pier at night or in mist.',
    },
  },
];

export const MUSEUM_MILESTONES: readonly MuseumMilestoneDef[] = [
  {
    count: 3,
    goldReward: 300,
    titles: { 'pt-BR': '3 Doações — Patrocinador Cultural', en: '3 Donations — Cultural Patron' },
    rewardSummary: {
      'pt-BR': '+300 Ouro + Receita Secreta (Hidromel Real)',
      en: '+300 Gold + Secret Recipe (Royal Mead)',
    },
  },
  {
    count: 6,
    goldReward: 600,
    titles: { 'pt-BR': '6 Doações — Curador Honorário', en: '6 Donations — Honorary Curator' },
    rewardSummary: {
      'pt-BR': '+600 Ouro + Traje Raro (Curador Real)',
      en: '+600 Gold + Rare Outfit (Royal Curator)',
    },
  },
  {
    count: 9,
    goldReward: 1500,
    titles: {
      'pt-BR': '9 Doações — Coleção Completa!',
      en: '9 Donations — Complete Collection!',
    },
    rewardSummary: {
      'pt-BR': '+1.500 Ouro + Troféu Guardião + Semente/Lótus Mítico',
      en: '+1,500 Gold + Guardian Trophy + Mythic Lotus & Relic',
    },
  },
];

export function isMuseumDonatableItem(itemId: ItemId): boolean {
  return MUSEUM_DONATIONS_CATALOG.some((d) => d.itemId === itemId);
}
