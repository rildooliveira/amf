import type { OutfitId } from '../data/shops';
import type { Language } from './config';
import type { ItemId } from './farming';

export type AchievementId =
  | 'cinzaverde_restart'
  | 'claw_master'
  | 'master_angler'
  | 'museum_guardian'
  | 'mine_depth_five'
  | 'farm_architect'
  | 'kitchen_master'
  | 'river_captain'
  | 'heart_of_cinzaverde'
  | 'true_home';

export interface AchievementRewardSpec {
  outfitIds?: OutfitId[];
  itemIds?: ItemId[];
  summary: Record<Language, string>;
}

export interface AchievementDef {
  id: AchievementId;
  gamerscore: number;
  titles: Record<Language, string>;
  descriptions: Record<Language, string>;
  rewards?: AchievementRewardSpec;
}

export interface AchievementBannerState {
  id: AchievementId;
  gamerscore: number;
}

export const MAX_GAMERSCORE = 1000;

/**
 * Full 1000G Xbox Achievement / Trophy Catalog (10 milestones summing to exactly 1000G).
 */
export const ACHIEVEMENTS_CATALOG: readonly AchievementDef[] = [
  {
    id: 'cinzaverde_restart',
    gamerscore: 50,
    titles: {
      'pt-BR': 'Recomeço em Cinzaverde',
      en: 'Fresh Start in Cinzaverde',
    },
    descriptions: {
      'pt-BR': 'Conclua a introdução e sobreviva à sua primeira semana na fazenda (Dia 7).',
      en: 'Complete the opening introduction and survive your first week on the farm (Day 7).',
    },
  },
  {
    id: 'claw_master',
    gamerscore: 100,
    titles: {
      'pt-BR': 'Mestre das Pelúcias',
      en: 'Plushie Master',
    },
    descriptions: {
      'pt-BR': 'Colete todas as 20 Pelúcias exclusivas na máquina de garra do Fliperama.',
      en: 'Collect all 20 unique Plushies from the Arcade Claw Machine.',
    },
  },
  {
    id: 'master_angler',
    gamerscore: 100,
    titles: {
      'pt-BR': 'Lenda da Vara de Pesca',
      en: 'Legend of the Fishing Rod',
    },
    descriptions: {
      'pt-BR': 'Capture todos os 8/8 peixes exclusivos do Álbum de Pesca de Cinzaverde.',
      en: 'Catch all 8/8 exclusive fish species in the Cinzaverde Fishing Album.',
    },
  },
  {
    id: 'museum_guardian',
    gamerscore: 100,
    titles: {
      'pt-BR': 'Guardião da História',
      en: 'Guardian of History',
    },
    descriptions: {
      'pt-BR': 'Complete todas as 9/9 doações nas vitrines do Museu de Cinzaverde.',
      en: 'Complete all 9/9 display donations at the Cinzaverde Museum.',
    },
    rewards: {
      itemIds: ['weapon_runic_sword', 'weapon_obsidian_axe'],
      summary: {
        'pt-BR': 'Espada Rúnica + Machado de Guerra de Obsidiana',
        en: 'Runic Sword + Obsidian Battleaxe',
      },
    },
  },
  {
    id: 'mine_depth_five',
    gamerscore: 100,
    titles: {
      'pt-BR': 'Fundo do Poço',
      en: 'Bottom of the Shaft',
    },
    descriptions: {
      'pt-BR': 'Chegue ao 5º andar das Minas e descubra o antigo Elevador Quebrado.',
      en: 'Reach Floor 5 of the Mines and uncover the Broken Elevator.',
    },
    rewards: {
      outfitIds: ['outfit_armor_plate'],
      itemIds: ['boots_steel', 'gloves_iron'],
      summary: {
        'pt-BR': 'Armadura de Placas + Grevas de Aço + Manoplas de Ferro',
        en: 'Abyssal Plate Armor + Steel Greaves + Iron Gauntlets',
      },
    },
  },
  {
    id: 'farm_architect',
    gamerscore: 100,
    titles: {
      'pt-BR': 'Arquiteto do Sítio',
      en: 'Farm Architect',
    },
    descriptions: {
      'pt-BR': 'Construa Galinheiro, Celeiro, Poço/Silo e reforme a Casa com o Engenheiro Marcos.',
      en: 'Build the Coop, Barn, Well/Silo, and renovate the Farmhouse with Engineer Marcos.',
    },
    rewards: {
      outfitIds: ['outfit_druid_tunic'],
      summary: {
        'pt-BR': 'Traje: Túnica do Druida',
        en: 'Outfit: Druid Tunic',
      },
    },
  },
  {
    id: 'kitchen_master',
    gamerscore: 75,
    titles: {
      'pt-BR': 'Mestre da Cozinha',
      en: 'Master of the Kitchen',
    },
    descriptions: {
      'pt-BR': 'Prepare todas as 8 receitas culinárias no fogão da fazenda.',
      en: 'Cook all 8 culinary recipes at the farmhouse stove.',
    },
  },
  {
    id: 'river_captain',
    gamerscore: 75,
    titles: {
      'pt-BR': 'Capitão do Rio',
      en: 'River Captain',
    },
    descriptions: {
      'pt-BR': 'Navegue de barco pelo curso do rio desde a Cachoeira do Norte até o Mar.',
      en: 'Sail by boat along the river course from the Northern Waterfall to the Sea.',
    },
    rewards: {
      outfitIds: ['outfit_neutral_shadow_garb'],
      summary: {
        'pt-BR': 'Traje Unissex: Traje das Sombras',
        en: 'Unisex Outfit: Shadow Garb',
      },
    },
  },
  {
    id: 'heart_of_cinzaverde',
    gamerscore: 150,
    titles: {
      'pt-BR': 'Coração de Cinzaverde',
      en: 'Heart of Cinzaverde',
    },
    descriptions: {
      'pt-BR': 'Conclua todos os 4 Projetos de Restauração do Vale na Prefeitura.',
      en: 'Complete all 4 Valley Restoration Projects at Town Hall.',
    },
    rewards: {
      outfitIds: ['outfit_cloak_noble'],
      itemIds: ['hat_crown'],
      summary: {
        'pt-BR': 'Manto Nobre + Coroa de Cinzaverde',
        en: 'Noble Cloak + Crown of Cinzaverde',
      },
    },
  },
  {
    id: 'true_home',
    gamerscore: 150,
    titles: {
      'pt-BR': 'Lar Verdadeiro',
      en: 'A True Home',
    },
    descriptions: {
      'pt-BR': 'Atinja o Ato 3 do vínculo com o sítio e forme família ou laço máximo com um morador.',
      en: 'Reach Act 3 of your bond with the farm and start a family or max bond with a villager.',
    },
    rewards: {
      outfitIds: ['outfit_neutral_festival_tunic'],
      summary: {
        'pt-BR': 'Traje Unissex: Túnica de Festival',
        en: 'Unisex Outfit: Festival Tunic',
      },
    },
  },
];

const VALID_ACHIEVEMENT_IDS = new Set<string>(ACHIEVEMENTS_CATALOG.map((a) => a.id));

export function getAchievementDef(id: AchievementId): AchievementDef {
  return ACHIEVEMENTS_CATALOG.find((a) => a.id === id) ?? ACHIEVEMENTS_CATALOG[0];
}

export function computeTotalGamerscore(unlockedIds: readonly AchievementId[]): number {
  let sum = 0;
  for (const id of unlockedIds) {
    const def = ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
    if (def) sum += def.gamerscore;
  }
  return sum;
}

/**
 * Tracks 1000G Xbox-style Achievements & manages the golden bottom-safe-area Unlock Toast queue.
 */
export class AchievementsSystem {
  private unlocked = new Set<AchievementId>();
  private queue: AchievementId[] = [];
  private activeBanner: AchievementId | null = null;
  private bannerTimer = 0;

  private readonly BANNER_DURATION = 5.4;

  public reset(): void {
    this.unlocked.clear();
    this.queue = [];
    this.activeBanner = null;
    this.bannerTimer = 0;
  }

  public isUnlocked(id: AchievementId): boolean {
    return this.unlocked.has(id);
  }

  public getUnlockedIds(): AchievementId[] {
    return Array.from(this.unlocked);
  }

  public getTotalGamerscore(): number {
    return computeTotalGamerscore(this.getUnlockedIds());
  }

  public restoreUnlocked(ids: readonly string[]): void {
    this.unlocked.clear();
    for (const rawId of ids) {
      if (VALID_ACHIEVEMENT_IDS.has(rawId)) {
        this.unlocked.add(rawId as AchievementId);
      }
    }
    this.queue = [];
    this.activeBanner = null;
    this.bannerTimer = 0;
  }

  /**
   * Unlocks an achievement once and enqueues the Xbox Achievement Unlock Toast.
   * Returns true if newly unlocked.
   */
  public unlock(id: AchievementId): boolean {
    if (this.unlocked.has(id)) return false;
    this.unlocked.add(id);
    if (this.activeBanner === null) {
      this.activeBanner = id;
      this.bannerTimer = this.BANNER_DURATION;
    } else {
      this.queue.push(id);
    }
    return true;
  }

  public update(dt: number): void {
    if (this.activeBanner === null) return;
    this.bannerTimer -= dt;
    if (this.bannerTimer <= 0) {
      const next = this.queue.shift() ?? null;
      this.activeBanner = next;
      this.bannerTimer = next ? this.BANNER_DURATION : 0;
    }
  }

  public getActiveBanner(): AchievementBannerState | null {
    if (!this.activeBanner) return null;
    const def = getAchievementDef(this.activeBanner);
    return {
      id: def.id,
      gamerscore: def.gamerscore,
    };
  }
}
