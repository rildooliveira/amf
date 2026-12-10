import type { Language } from './config';

export type AchievementId =
  | 'first_harvest'
  | 'card_guardian'
  | 'cinzaverde_wedding'
  | 'new_generation'
  | 'claw_master'
  | 'master_angler'
  | 'museum_guardian';

export interface AchievementDef {
  id: AchievementId;
  gamerscore: number;
  titles: Record<Language, string>;
  descriptions: Record<Language, string>;
}

export interface AchievementBannerState {
  id: AchievementId;
  gamerscore: number;
}

export const ACHIEVEMENTS_CATALOG: readonly AchievementDef[] = [
  {
    id: 'first_harvest',
    gamerscore: 15,
    titles: {
      'pt-BR': 'Primeira Colheita',
      en: 'First Harvest',
    },
    descriptions: {
      'pt-BR': 'Colha sua primeira safra madura na Fazenda Raiz-Funda.',
      en: 'Harvest your very first ripe crop at Deep-Root Farm.',
    },
  },
  {
    id: 'card_guardian',
    gamerscore: 50,
    titles: {
      'pt-BR': 'Guardião das 12 Cartas',
      en: 'Keeper of the Twelve Cards',
    },
    descriptions: {
      'pt-BR': 'Reúna todas as 12 Cartas lendárias de Alistair Vane na sua Mochila.',
      en: "Gather all 12 of Alistair Vane's legendary Cards in your Backpack.",
    },
  },
  {
    id: 'cinzaverde_wedding',
    gamerscore: 30,
    titles: {
      'pt-BR': 'Casamento em Cinzaverde',
      en: 'Cinzaverde Wedding',
    },
    descriptions: {
      'pt-BR': 'Celebre seu casamento na Praça Central com um morador elegível.',
      en: 'Celebrate your wedding at Central Square with an eligible villager.',
    },
  },
  {
    id: 'new_generation',
    gamerscore: 40,
    titles: {
      'pt-BR': 'Nova Geração em Cinzaverde',
      en: 'New Generation in Cinzaverde',
    },
    descriptions: {
      'pt-BR': 'Prepare o berço na fazenda e conclua a missão de filho ou adoção com seu cônjuge.',
      en: 'Prepare the nursery crib at your farmhouse and complete the child or adoption quest with your spouse.',
    },
  },
  {
    id: 'claw_master',
    gamerscore: 50,
    titles: {
      'pt-BR': 'Mestre da Garra de Cinzaverde',
      en: 'Cinzaverde Claw Master',
    },
    descriptions: {
      'pt-BR': 'Conquiste todas as 20 pelúcias colecionáveis da Máquina de Garra no Fliperama.',
      en: 'Collect all 20 unique plushies from the Arcade Claw Machine.',
    },
  },
  {
    id: 'master_angler',
    gamerscore: 40,
    titles: {
      'pt-BR': 'Mestre Pescador de Cinzaverde',
      en: 'Master Angler of Cinzaverde',
    },
    descriptions: {
      'pt-BR': 'Capture todas as 8 espécies exclusivas do Álbum de Pesca do vale.',
      en: 'Catch all 8 exclusive fish species in the valley Fishing Album.',
    },
  },
  {
    id: 'museum_guardian',
    gamerscore: 50,
    titles: {
      'pt-BR': 'Guardião da História de Cinzaverde',
      en: 'Guardian of Cinzaverde History',
    },
    descriptions: {
      'pt-BR': 'Complete todas as 9 doações das vitrines do Museu de Cinzaverde.',
      en: 'Complete all 9 display donations at the Cinzaverde Museum.',
    },
  },
];

export function getAchievementDef(id: AchievementId): AchievementDef {
  return ACHIEVEMENTS_CATALOG.find((a) => a.id === id) ?? ACHIEVEMENTS_CATALOG[0];
}

/**
 * Tracks Xbox-style Achievements & manages the non-intrusive top-center Unlock Banner queue.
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

  public restoreUnlocked(ids: AchievementId[]): void {
    this.unlocked.clear();
    for (const id of ids) {
      this.unlocked.add(id);
    }
    this.queue = [];
    this.activeBanner = null;
    this.bannerTimer = 0;
  }

  /**
   * Unlocks an achievement once and enqueues the Xbox Achievement Unlock Banner.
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
