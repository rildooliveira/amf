import type { Language } from './config';

export type AttributeId =
  | 'strength'
  | 'charisma'
  | 'endurance'
  | 'wisdom'
  | 'dexterity'
  | 'faith';

export type SkillId = 'farming' | 'mining' | 'fishing' | 'botany' | 'combat';

export type GymActivityId = 'weights' | 'bench_press' | 'punching_bag' | 'mirror' | 'ropes';

export type ProfessionId =
  | 'farming_tiller'
  | 'farming_artisan'
  | 'mining_miner'
  | 'mining_geologist'
  | 'fishing_fisher'
  | 'fishing_trapper'
  | 'botany_herbalist'
  | 'botany_gatherer'
  | 'combat_fighter'
  | 'combat_scout';

export interface ProfessionDef {
  id: ProfessionId;
  skillId: SkillId;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
}

export interface AttributeDef {
  id: AttributeId;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  effectSummary: (level: number, lang: Language) => string;
}

export interface SkillDef {
  id: SkillId;
  names: Record<Language, string>;
  professions: [ProfessionDef, ProfessionDef];
}

export interface SkillProgressSnapshot {
  id: SkillId;
  level: number;
  xp: number;
  xpToNext: number;
  professionId: ProfessionId | null;
}

export interface CharacterStatsSnapshot {
  attributes: Record<AttributeId, number>;
  skills: SkillProgressSnapshot[];
  workoutsToday: number;
  maxWorkoutsPerDay: number;
  extraWorkoutsToday: number;
  strengthXp: number;
  strengthXpToNext: number;
  strengthCarryBonusKg: number;
  hasLiftingBelt: boolean;
  liftingBeltBonusKg: number;
  proteinShakeBuffActive: boolean;
  churchCharityDoneToday: boolean;
  churchStudyDoneToday: boolean;
  mariaTaskDoneToday: boolean;
  pendingProfessionSkill: SkillId | null;
}

export const ATTRIBUTE_ORDER: readonly AttributeId[] = [
  'strength',
  'charisma',
  'endurance',
  'wisdom',
  'dexterity',
  'faith',
];

export const SKILL_ORDER: readonly SkillId[] = [
  'farming',
  'mining',
  'fishing',
  'botany',
  'combat',
];

export const MAX_STRENGTH = 20;
export const STRENGTH_CARRY_BASE_KG = 40;
export const STRENGTH_CARRY_PER_LEVEL_KG = 5;
export const LIFTING_BELT_BONUS_KG = 8;

export function getStrengthCarryBonusKg(strength: number): number {
  return Math.max(0, Math.floor(strength) - 1) * STRENGTH_CARRY_PER_LEVEL_KG;
}

export function strengthXpRequiredForLevel(level: number): number {
  return 40 + Math.max(0, Math.floor(level) - 1) * 15;
}

export interface GymActivityConfig {
  id: GymActivityId;
  energyCost: number;
  minutesCost: number;
  strengthXp: number;
  enduranceProgress: number; // 2 points = +1 Endurance level
  directCharisma: number;
  directEndurance: number;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
}

export const GYM_CONFIG = {
  MAX_WORKOUTS_PER_DAY: 3,
  ENERGY_COST: 15,
  MINUTES_COST: 45,
  ENDURANCE_MAX_ENERGY_PER_LEVEL: 5,
  CHARISMA_DISCOUNT_PER_LEVEL: 0.02,
  CHARISMA_AFFINITY_BONUS_PER_LEVEL: 0.1,
  ACTIVITIES: {
    weights: {
      id: 'weights',
      energyCost: 15,
      minutesCost: 45,
      strengthXp: 25,
      enduranceProgress: 0,
      directCharisma: 0,
      directEndurance: 0,
      names: { 'pt-BR': 'Halteres', en: 'Dumbbells' },
      descriptions: {
        'pt-BR': '+25 XP de Força (-15 Energia)',
        en: '+25 Strength XP (-15 Energy)',
      },
    },
    bench_press: {
      id: 'bench_press',
      energyCost: 22,
      minutesCost: 60,
      strengthXp: 35,
      enduranceProgress: 0,
      directCharisma: 0,
      directEndurance: 0,
      names: { 'pt-BR': 'Supino', en: 'Bench Press' },
      descriptions: {
        'pt-BR': '+35 XP de Força · foco máximo (-22 Energia)',
        en: '+35 Strength XP · max strength focus (-22 Energy)',
      },
    },
    punching_bag: {
      id: 'punching_bag',
      energyCost: 18,
      minutesCost: 45,
      strengthXp: 22,
      enduranceProgress: 1,
      directCharisma: 0,
      directEndurance: 0,
      names: { 'pt-BR': 'Saco de Pancadas', en: 'Punching Bag' },
      descriptions: {
        'pt-BR': '+22 XP de Força + leve Resistência (-18 Energia)',
        en: '+22 Strength XP + slight Endurance (-18 Energy)',
      },
    },
    mirror: {
      id: 'mirror',
      energyCost: 12,
      minutesCost: 45,
      strengthXp: 0,
      enduranceProgress: 0,
      directCharisma: 1,
      directEndurance: 0,
      names: { 'pt-BR': 'Espelho de Postura', en: 'Posture Mirror' },
      descriptions: {
        'pt-BR': '+1 Carisma (-12 Energia)',
        en: '+1 Charisma (-12 Energy)',
      },
    },
    ropes: {
      id: 'ropes',
      energyCost: 16,
      minutesCost: 45,
      strengthXp: 0,
      enduranceProgress: 0,
      directCharisma: 0,
      directEndurance: 1,
      names: { 'pt-BR': 'Circuito de Cordas', en: 'Rope Circuit' },
      descriptions: {
        'pt-BR': '+1 Resistência / +5 Energia Máx. (-16 Energia)',
        en: '+1 Endurance / +5 Max Energy (-16 Energy)',
      },
    },
  } as Record<GymActivityId, GymActivityConfig>,
} as const;

export const ATTRIBUTE_CATALOG: Record<AttributeId, AttributeDef> = {
  strength: {
    id: 'strength',
    names: { 'pt-BR': 'Força', en: 'Strength' },
    descriptions: {
      'pt-BR': 'Treinada na Academia (e levemente no trabalho braçal). Aumenta +5 kg de carga por nível acima de 1, reduz gasto de energia e eleva o dano.',
      en: 'Trained at the Gym (and slightly through manual labor). Adds +5 kg carry capacity per level above 1, lowers tool energy drain, and boosts damage.',
    },
    effectSummary: (lvl, lang) => {
      const carryBonus = getStrengthCarryBonusKg(lvl);
      const energySave = Math.min(50, Math.max(0, lvl - 1) * 6);
      return lang === 'pt-BR'
        ? `+${carryBonus} kg pela Força · -${energySave}% energia · +${lvl * 2} dano`
        : `+${carryBonus} kg from Strength · -${energySave}% tool energy · +${lvl * 2} mine dmg`;
    },
  },
  charisma: {
    id: 'charisma',
    names: { 'pt-BR': 'Carisma', en: 'Charisma' },
    descriptions: {
      'pt-BR': 'Treinado no espelho da Academia. Concede desconto nas lojas e bônus de afinidade com moradores.',
      en: 'Trained at the Gym mirror. Grants shop discounts and extra villager affinity.',
    },
    effectSummary: (lvl, lang) =>
      lang === 'pt-BR'
        ? `-${Math.min(20, lvl * 2)}% preços nas lojas · +${lvl * 10}% afinidade`
        : `-${Math.min(20, lvl * 2)}% shop prices · +${lvl * 10}% affinity`,
  },
  endurance: {
    id: 'endurance',
    names: { 'pt-BR': 'Resistência', en: 'Endurance' },
    descriptions: {
      'pt-BR': 'Treinada no circuito de cordas. Aumenta permanentemente sua Energia Máxima e ritmo de passo.',
      en: 'Trained on the Gym rope circuit. Permanently raises Max Energy and movement pace.',
    },
    effectSummary: (lvl, lang) =>
      lang === 'pt-BR'
        ? `+${lvl * 5} Energia Máx. · +${Math.min(20, lvl * 3)}% velocidade`
        : `+${lvl * 5} Max Energy · +${Math.min(20, lvl * 3)}% move speed`,
  },
  wisdom: {
    id: 'wisdom',
    names: { 'pt-BR': 'Sabedoria / Arcano', en: 'Wisdom / Arcane' },
    descriptions: {
      'pt-BR': 'Elevada ao estudar manuscritos na Capela, usar a Mesa Alquímica ou encontrar as 12 Cartas.',
      en: 'Raised by studying Chapel manuscripts, using the Alchemy Bench, or discovering Legend Cards.',
    },
    effectSummary: (lvl, lang) =>
      lang === 'pt-BR'
        ? `+${lvl * 5}% afinidade arcana e descoberta`
        : `+${lvl * 5}% arcane insight & discovery`,
  },
  dexterity: {
    id: 'dexterity',
    names: { 'pt-BR': 'Destreza', en: 'Dexterity' },
    descriptions: {
      'pt-BR': 'Aprimorada ao fabricar nas bancadas de manufatura e durante a pesca no Cais.',
      en: 'Honed by crafting at farm benches and fishing along the Pier.',
    },
    effectSummary: (lvl, lang) =>
      lang === 'pt-BR'
        ? `+${lvl * 5}% precisão em manufatura e pesca`
        : `+${lvl * 5}% crafting & fishing precision`,
  },
  faith: {
    id: 'faith',
    names: { 'pt-BR': 'Espírito Comunitário / Fé', en: 'Community Spirit / Faith' },
    descriptions: {
      'pt-BR': 'Cresce em tarefas com Padre Tenório, Beata Maria Helena e obras comunitárias de Cinzaverde.',
      en: 'Grows through Padre Tenório & Maria Helena tasks and Cinzaverde community works.',
    },
    effectSummary: (lvl, lang) =>
      lang === 'pt-BR'
        ? `+${lvl * 10}% prestígio Benfeitor e bênçãos`
        : `+${lvl * 10}% Benefactor standing & blessings`,
  },
};

export const SKILL_CATALOG: Record<SkillId, SkillDef> = {
  farming: {
    id: 'farming',
    names: { 'pt-BR': 'Agricultura', en: 'Farming' },
    professions: [
      {
        id: 'farming_tiller',
        skillId: 'farming',
        names: { 'pt-BR': 'Cultivador', en: 'Tiller' },
        descriptions: {
          'pt-BR': '+15% no valor de venda de todas as colheitas frescas.',
          en: '+15% sell value on all freshly harvested crops.',
        },
      },
      {
        id: 'farming_artisan',
        skillId: 'farming',
        names: { 'pt-BR': 'Artesão', en: 'Artisan' },
        descriptions: {
          'pt-BR': '+25% no valor de venda de farinhas, pães, compotas e itens manufaturados.',
          en: '+25% sell value on flour, loaves, jams, and manufactured goods.',
        },
      },
    ],
  },
  mining: {
    id: 'mining',
    names: { 'pt-BR': 'Mineração', en: 'Mining' },
    professions: [
      {
        id: 'mining_miner',
        skillId: 'mining',
        names: { 'pt-BR': 'Minerador', en: 'Miner' },
        descriptions: {
          'pt-BR': '+1 minério extra em cada veio extraído nas Minas.',
          en: '+1 extra ore from every vein mined in the Mines.',
        },
      },
      {
        id: 'mining_geologist',
        skillId: 'mining',
        names: { 'pt-BR': 'Geólogo', en: 'Geologist' },
        descriptions: {
          'pt-BR': '+25% de chance de encontrar gemas raras e relíquias subterrâneas.',
          en: '+25% chance to uncover rare gems and subterranean relics.',
        },
      },
    ],
  },
  fishing: {
    id: 'fishing',
    names: { 'pt-BR': 'Pesca', en: 'Fishing' },
    professions: [
      {
        id: 'fishing_fisher',
        skillId: 'fishing',
        names: { 'pt-BR': 'Pescador', en: 'Fisher' },
        descriptions: {
          'pt-BR': '+25% no valor de venda de todos os peixes pescados no Cais.',
          en: '+25% sell value on all fish caught at the Pier.',
        },
      },
      {
        id: 'fishing_trapper',
        skillId: 'fishing',
        names: { 'pt-BR': 'Armadilheiro', en: 'Trapper' },
        descriptions: {
          'pt-BR': 'Iscas e covos rendem mais capturas com menor desgaste.',
          en: 'Bait and crab pots yield more catches with less wear.',
        },
      },
    ],
  },
  botany: {
    id: 'botany',
    names: { 'pt-BR': 'Botânica', en: 'Botany' },
    professions: [
      {
        id: 'botany_herbalist',
        skillId: 'botany',
        names: { 'pt-BR': 'Herbalista', en: 'Herbalist' },
        descriptions: {
          'pt-BR': '+20% na restauração de energia ao consumir colheitas e ervas.',
          en: '+20% energy restored when eating harvested crops and herbs.',
        },
      },
      {
        id: 'botany_gatherer',
        skillId: 'botany',
        names: { 'pt-BR': 'Coletor', en: 'Gatherer' },
        descriptions: {
          'pt-BR': 'Chance de colheita dupla em flores e ervas aromáticas.',
          en: 'Chance for bonus yield when harvesting aromatic herbs.',
        },
      },
    ],
  },
  combat: {
    id: 'combat',
    names: { 'pt-BR': 'Combate', en: 'Combat' },
    professions: [
      {
        id: 'combat_fighter',
        skillId: 'combat',
        names: { 'pt-BR': 'Lutador', en: 'Fighter' },
        descriptions: {
          'pt-BR': '+15% de dano físico e +15 de vitalidade nas profundezas.',
          en: '+15% melee damage and +15 vitality in deep caverns.',
        },
      },
      {
        id: 'combat_scout',
        skillId: 'combat',
        names: { 'pt-BR': 'Explorador', en: 'Scout' },
        descriptions: {
          'pt-BR': '+15% de chance de acerto crítico contra criaturas da névoa.',
          en: '+15% critical hit chance against mist-born foes.',
        },
      },
    ],
  },
};

export function getProfessionDef(id: ProfessionId): ProfessionDef | null {
  for (const skillId of SKILL_ORDER) {
    const found = SKILL_CATALOG[skillId].professions.find((p) => p.id === id);
    if (found) return found;
  }
  return null;
}

export function xpRequiredForLevel(level: number): number {
  return 100 + (level - 1) * 60;
}

interface InternalSkillState {
  level: number;
  xp: number;
  professionId: ProfessionId | null;
}

export class CharacterStatsSystem {
  public attributes: Record<AttributeId, number> = {
    strength: 1,
    charisma: 0,
    endurance: 0,
    wisdom: 0,
    dexterity: 0,
    faith: 0,
  };

  private skills: Record<SkillId, InternalSkillState> = {
    farming: { level: 1, xp: 0, professionId: null },
    mining: { level: 1, xp: 0, professionId: null },
    fishing: { level: 1, xp: 0, professionId: null },
    botany: { level: 1, xp: 0, professionId: null },
    combat: { level: 1, xp: 0, professionId: null },
  };

  public workoutsToday = 0;
  public extraWorkoutsToday = 0;
  public strengthXp = 0;
  public enduranceProgress = 0;
  public hasLiftingBelt = false;
  public proteinShakeBuffActive = false;
  public churchCharityDoneToday = false;
  public churchStudyDoneToday = false;
  public mariaTaskDoneToday = false;
  public pendingProfessionQueue: SkillId[] = [];

  public reset(): void {
    this.attributes = {
      strength: 1,
      charisma: 0,
      endurance: 0,
      wisdom: 0,
      dexterity: 0,
      faith: 0,
    };
    this.skills = {
      farming: { level: 1, xp: 0, professionId: null },
      mining: { level: 1, xp: 0, professionId: null },
      fishing: { level: 1, xp: 0, professionId: null },
      botany: { level: 1, xp: 0, professionId: null },
      combat: { level: 1, xp: 0, professionId: null },
    };
    this.workoutsToday = 0;
    this.extraWorkoutsToday = 0;
    this.strengthXp = 0;
    this.enduranceProgress = 0;
    this.hasLiftingBelt = false;
    this.proteinShakeBuffActive = false;
    this.churchCharityDoneToday = false;
    this.churchStudyDoneToday = false;
    this.mariaTaskDoneToday = false;
    this.pendingProfessionQueue = [];
  }

  public resetDailyLimits(): void {
    this.workoutsToday = 0;
    this.extraWorkoutsToday = 0;
    this.proteinShakeBuffActive = false;
    this.churchCharityDoneToday = false;
    this.churchStudyDoneToday = false;
    this.mariaTaskDoneToday = false;
  }

  public getMaxWorkoutsPerDay(): number {
    return GYM_CONFIG.MAX_WORKOUTS_PER_DAY + this.extraWorkoutsToday;
  }

  public getStrengthCarryBonusKg(): number {
    return getStrengthCarryBonusKg(this.attributes.strength);
  }

  public getLiftingBeltBonusKg(): number {
    return this.hasLiftingBelt ? LIFTING_BELT_BONUS_KG : 0;
  }

  public addAttribute(id: AttributeId, delta = 1): number {
    const minVal = id === 'strength' ? 1 : 0;
    this.attributes[id] = Math.min(20, Math.max(minVal, this.attributes[id] + delta));
    return this.attributes[id];
  }

  public addStrengthXp(
    baseAmount: number,
    options?: { fromGym?: boolean }
  ): {
    xpGained: number;
    leveledUp: boolean;
    levelsGained: number;
    newLevel: number;
    xp: number;
    xpToNext: number;
    carryBonusKg: number;
    buffConsumed: boolean;
  } {
    const raw = Math.max(0, Math.round(baseAmount));
    let buffConsumed = false;
    let xpGained = raw;
    if (options?.fromGym && this.proteinShakeBuffActive && raw > 0) {
      xpGained = raw * 2;
      this.proteinShakeBuffActive = false;
      buffConsumed = true;
    }

    if (this.attributes.strength >= 20) {
      this.strengthXp = 0;
      return {
        xpGained: 0,
        leveledUp: false,
        levelsGained: 0,
        newLevel: 20,
        xp: 0,
        xpToNext: strengthXpRequiredForLevel(20),
        carryBonusKg: this.getStrengthCarryBonusKg(),
        buffConsumed,
      };
    }

    this.strengthXp += xpGained;
    let levelsGained = 0;

    while (this.attributes.strength < 20) {
      const needed = strengthXpRequiredForLevel(this.attributes.strength);
      if (this.strengthXp < needed) break;
      this.strengthXp -= needed;
      this.attributes.strength += 1;
      levelsGained += 1;
    }

    if (this.attributes.strength >= 20) {
      this.strengthXp = 0;
    }

    return {
      xpGained,
      leveledUp: levelsGained > 0,
      levelsGained,
      newLevel: this.attributes.strength,
      xp: this.strengthXp,
      xpToNext: strengthXpRequiredForLevel(this.attributes.strength),
      carryBonusKg: this.getStrengthCarryBonusKg(),
      buffConsumed,
    };
  }

  public addEnduranceProgress(points = 1): { leveledUp: boolean; newLevel: number } {
    if (this.attributes.endurance >= 20) {
      this.enduranceProgress = 0;
      return { leveledUp: false, newLevel: 20 };
    }
    this.enduranceProgress += Math.max(0, Math.round(points));
    let leveledUp = false;
    while (this.enduranceProgress >= 2 && this.attributes.endurance < 20) {
      this.enduranceProgress -= 2;
      this.attributes.endurance += 1;
      leveledUp = true;
    }
    return { leveledUp, newLevel: this.attributes.endurance };
  }

  public getCharismaShopDiscount(): number {
    return Math.min(0.2, this.attributes.charisma * GYM_CONFIG.CHARISMA_DISCOUNT_PER_LEVEL);
  }

  public getCharismaAffinityMultiplier(): number {
    return 1 + this.attributes.charisma * GYM_CONFIG.CHARISMA_AFFINITY_BONUS_PER_LEVEL;
  }

  public getToolEnergyMultiplier(): number {
    return Math.max(0.5, 1 - Math.max(0, this.attributes.strength - 1) * 0.06);
  }

  public getMoveSpeedMultiplier(): number {
    return 1 + Math.min(0.2, this.attributes.endurance * 0.03);
  }

  public hasProfession(profId: ProfessionId): boolean {
    for (const skillId of SKILL_ORDER) {
      if (this.skills[skillId].professionId === profId) return true;
    }
    return false;
  }

  public addSkillXp(
    skillId: SkillId,
    amount: number
  ): { leveledUp: boolean; newLevel: number; triggeredProfession: boolean } {
    const sk = this.skills[skillId];
    if (sk.level >= 10) {
      return { leveledUp: false, newLevel: 10, triggeredProfession: false };
    }

    sk.xp += amount;
    let leveledUp = false;
    let triggeredProfession = false;

    while (sk.level < 10) {
      const needed = xpRequiredForLevel(sk.level);
      if (sk.xp < needed) break;
      sk.xp -= needed;
      sk.level += 1;
      leveledUp = true;
      if (
        sk.level === 5 &&
        sk.professionId === null &&
        !this.pendingProfessionQueue.includes(skillId)
      ) {
        this.pendingProfessionQueue.push(skillId);
        triggeredProfession = true;
      }
    }

    if (sk.level >= 10) {
      sk.xp = 0;
    }

    return { leveledUp, newLevel: sk.level, triggeredProfession };
  }

  public getPendingProfessionSkill(): SkillId | null {
    return this.pendingProfessionQueue[0] ?? null;
  }

  public chooseProfession(skillId: SkillId, professionId: ProfessionId): boolean {
    const sk = this.skills[skillId];
    const valid = SKILL_CATALOG[skillId].professions.some((p) => p.id === professionId);
    if (!valid) return false;
    sk.professionId = professionId;
    this.pendingProfessionQueue = this.pendingProfessionQueue.filter((id) => id !== skillId);
    return true;
  }

  public getSnapshot(): CharacterStatsSnapshot {
    return {
      attributes: { ...this.attributes },
      skills: SKILL_ORDER.map((id) => ({
        id,
        level: this.skills[id].level,
        xp: this.skills[id].xp,
        xpToNext: xpRequiredForLevel(this.skills[id].level),
        professionId: this.skills[id].professionId,
      })),
      workoutsToday: this.workoutsToday,
      maxWorkoutsPerDay: this.getMaxWorkoutsPerDay(),
      extraWorkoutsToday: this.extraWorkoutsToday,
      strengthXp: this.strengthXp,
      strengthXpToNext: strengthXpRequiredForLevel(this.attributes.strength),
      strengthCarryBonusKg: this.getStrengthCarryBonusKg(),
      hasLiftingBelt: this.hasLiftingBelt,
      liftingBeltBonusKg: this.getLiftingBeltBonusKg(),
      proteinShakeBuffActive: this.proteinShakeBuffActive,
      churchCharityDoneToday: this.churchCharityDoneToday,
      churchStudyDoneToday: this.churchStudyDoneToday,
      mariaTaskDoneToday: this.mariaTaskDoneToday,
      pendingProfessionSkill: this.getPendingProfessionSkill(),
    };
  }

  public restoreState(data: {
    attributes: Record<AttributeId, number>;
    skills: Array<{ id: SkillId; level: number; xp: number; professionId: ProfessionId | null }>;
    workoutsToday: number;
    extraWorkoutsToday?: number;
    strengthXp?: number;
    enduranceProgress?: number;
    hasLiftingBelt?: boolean;
    proteinShakeBuffActive?: boolean;
    churchCharityDoneToday: boolean;
    churchStudyDoneToday: boolean;
    mariaTaskDoneToday: boolean;
  }): void {
    this.reset();
    for (const id of ATTRIBUTE_ORDER) {
      const minVal = id === 'strength' ? 1 : 0;
      this.attributes[id] = Math.max(minVal, Math.min(20, Math.round(data.attributes[id] ?? minVal)));
    }
    for (const sk of data.skills) {
      if (!this.skills[sk.id]) continue;
      this.skills[sk.id] = {
        level: Math.max(1, Math.min(10, Math.round(sk.level))),
        xp: Math.max(0, Math.round(sk.xp)),
        professionId: sk.professionId ?? null,
      };
    }
    this.workoutsToday = Math.max(0, Math.round(data.workoutsToday ?? 0));
    this.extraWorkoutsToday = Math.max(0, Math.round(data.extraWorkoutsToday ?? 0));
    this.strengthXp = Math.max(0, Math.round(data.strengthXp ?? 0));
    this.enduranceProgress = Math.max(0, Math.round(data.enduranceProgress ?? 0));
    this.hasLiftingBelt = Boolean(data.hasLiftingBelt);
    this.proteinShakeBuffActive = Boolean(data.proteinShakeBuffActive);
    this.churchCharityDoneToday = Boolean(data.churchCharityDoneToday);
    this.churchStudyDoneToday = Boolean(data.churchStudyDoneToday);
    this.mariaTaskDoneToday = Boolean(data.mariaTaskDoneToday);
    this.pendingProfessionQueue = [];
  }
}
