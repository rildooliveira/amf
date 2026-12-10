import type { AssetKey } from '../assetManager';
import type { Language } from './config';
import type { SeasonId, WeatherId } from '../time';

export type FishingBiome = 'river' | 'swamp' | 'ocean';

export type FishItemId =
  | 'fish_truta_cachoeira'
  | 'fish_carpa_dourada'
  | 'fish_salmao_real'
  | 'fish_esturjao_antigo'
  | 'fish_bagre_pantano'
  | 'fish_enguia_luminosa'
  | 'fish_cavala_mar'
  | 'fish_peixe_lua_bruma';

export interface FishSpeciesDef {
  id: FishItemId;
  assetKey: AssetKey;
  biome: FishingBiome;
  names: Record<Language, string>;
  biomeLabels: Record<Language, string>;
  timeHint: Record<Language, string>;
  sellPrice: number;
  xpReward: number;
  difficulty: number; // 0.34 (easy) .. 0.82 (hard)
  minCm: number;
  maxCm: number;
  rare?: boolean;
  museumSpecimen?: boolean;
  color: string;
}

/**
 * Phase 3C — 8 Exclusive Fish Species organized by Biome, Time of Day, Season & Weather:
 * - River / Waterfall (4): Truta da Cachoeira, Carpa Dourada, Salmão Real, Esturjão Antigo
 * - Mist Swamp (2): Bagre do Pântano, Enguia Luminosa
 * - Sea / Pier (2): Cavala do Mar, Peixe-Lua da Bruma
 */
export const FISH_SPECIES: readonly FishSpeciesDef[] = [
  {
    id: 'fish_truta_cachoeira',
    assetKey: 'fishTrutaCachoeira',
    biome: 'river',
    names: { 'pt-BR': 'Truta da Cachoeira', en: 'Waterfall Trout' },
    biomeLabels: { 'pt-BR': 'Rio / Cachoeira', en: 'River / Waterfall' },
    timeHint: { 'pt-BR': 'Manhã e Dia', en: 'Morning & Day' },
    sellPrice: 75,
    xpReward: 26,
    difficulty: 0.34,
    minCm: 24,
    maxCm: 56,
    color: '#89C5D6',
  },
  {
    id: 'fish_carpa_dourada',
    assetKey: 'fishCarpaDourada',
    biome: 'river',
    names: { 'pt-BR': 'Carpa Dourada', en: 'Golden Carp' },
    biomeLabels: { 'pt-BR': 'Rio / Cachoeira', en: 'River / Waterfall' },
    timeHint: { 'pt-BR': 'Dia Ensolarado', en: 'Sunny Day' },
    sellPrice: 110,
    xpReward: 34,
    difficulty: 0.44,
    minCm: 32,
    maxCm: 72,
    color: '#E8B849',
  },
  {
    id: 'fish_salmao_real',
    assetKey: 'fishSalmaoReal',
    biome: 'river',
    names: { 'pt-BR': 'Salmão Real', en: 'Royal Salmon' },
    biomeLabels: { 'pt-BR': 'Rio / Cachoeira', en: 'River / Waterfall' },
    timeHint: { 'pt-BR': 'Tarde / Outono', en: 'Afternoon / Autumn' },
    sellPrice: 165,
    xpReward: 48,
    difficulty: 0.56,
    minCm: 48,
    maxCm: 96,
    color: '#D97365',
  },
  {
    id: 'fish_esturjao_antigo',
    assetKey: 'fishEsturjaoAntigo',
    biome: 'river',
    names: { 'pt-BR': 'Esturjão Antigo', en: 'Ancient Sturgeon' },
    biomeLabels: { 'pt-BR': 'Rio / Cachoeira', en: 'River / Waterfall' },
    timeHint: { 'pt-BR': 'Raro · Alta Dificuldade', en: 'Rare · High Difficulty' },
    sellPrice: 320,
    xpReward: 82,
    difficulty: 0.78,
    minCm: 88,
    maxCm: 175,
    rare: true,
    museumSpecimen: true,
    color: '#6C9EB0',
  },
  {
    id: 'fish_bagre_pantano',
    assetKey: 'fishBagrePantano',
    biome: 'swamp',
    names: { 'pt-BR': 'Bagre do Pântano', en: 'Swamp Catfish' },
    biomeLabels: { 'pt-BR': 'Pântano da Bruma', en: 'Mist Swamp' },
    timeHint: { 'pt-BR': 'Chuva / Tarde', en: 'Rain / Afternoon' },
    sellPrice: 130,
    xpReward: 42,
    difficulty: 0.52,
    minCm: 38,
    maxCm: 84,
    color: '#6F877B',
  },
  {
    id: 'fish_enguia_luminosa',
    assetKey: 'fishEnguiaLuminosa',
    biome: 'swamp',
    names: { 'pt-BR': 'Enguia Luminosa', en: 'Luminous Eel' },
    biomeLabels: { 'pt-BR': 'Pântano da Bruma', en: 'Mist Swamp' },
    timeHint: { 'pt-BR': 'Noite / Chuva', en: 'Night / Rain' },
    sellPrice: 285,
    xpReward: 74,
    difficulty: 0.72,
    minCm: 62,
    maxCm: 135,
    rare: true,
    museumSpecimen: true,
    color: '#3FE0A0',
  },
  {
    id: 'fish_cavala_mar',
    assetKey: 'fishCavalaMar',
    biome: 'ocean',
    names: { 'pt-BR': 'Cavala do Mar', en: 'Sea Mackerel' },
    biomeLabels: { 'pt-BR': 'Mar / Cais', en: 'Sea / Pier' },
    timeHint: { 'pt-BR': 'Dia', en: 'Daytime' },
    sellPrice: 95,
    xpReward: 32,
    difficulty: 0.42,
    minCm: 28,
    maxCm: 64,
    color: '#5B98C7',
  },
  {
    id: 'fish_peixe_lua_bruma',
    assetKey: 'fishPeixeLuaBruma',
    biome: 'ocean',
    names: { 'pt-BR': 'Peixe-Lua da Bruma', en: 'Mist Sunfish' },
    biomeLabels: { 'pt-BR': 'Mar / Cais', en: 'Sea / Pier' },
    timeHint: { 'pt-BR': 'Raro · Noite / Bruma', en: 'Rare · Night / Fog' },
    sellPrice: 360,
    xpReward: 92,
    difficulty: 0.76,
    minCm: 78,
    maxCm: 162,
    rare: true,
    museumSpecimen: true,
    color: '#B5C4F2',
  },
];

export function getFishSpeciesById(id: string): FishSpeciesDef {
  return FISH_SPECIES.find((f) => f.id === id) ?? FISH_SPECIES[0];
}

export interface FishingMinigameSnapshot {
  active: boolean;
  fishId: FishItemId;
  isCard10Catch: boolean;
  barBottom: number; // 0..1 (0 = bottom, 1 = top)
  barHeight: number; // fraction of track height (0.24..0.54)
  fishPos: number; // 0..1
  progress: number; // 0..1
  inZone: boolean;
}

export interface FishingTickResult {
  finished: boolean;
  caught: boolean;
  fishId: FishItemId;
  lengthCm: number;
  isCard10Catch: boolean;
}

/**
 * Stardew-inspired vertical Gamepad-First Fishing Minigame (Phase 3C: 8 Biome Species + cm size).
 */
export class FishingMinigameSystem {
  private active = false;
  private fishDef: FishSpeciesDef = FISH_SPECIES[0];
  private isCard10Catch = false;

  private barBottom = 0.25;
  private barVel = 0;
  private barHeight = 0.28;

  private fishPos = 0.45;
  private fishTarget = 0.6;
  private fishTimer = 0.8;

  private progress = 0.26;
  private inZone = false;
  private rodSpeedBonus = 1;
  private luckBonus = 0;

  public isActive(): boolean {
    return this.active;
  }

  public start(options: {
    biome?: FishingBiome;
    hour?: number;
    season?: SeasonId;
    weather?: WeatherId;
    luckBonusPct?: number;
    dexterityLevel: number;
    hasFiberglassRod: boolean;
    hasFisherProfession: boolean;
    hasBait: boolean;
    isEveningOrNight: boolean;
    isShadowDay: boolean;
    isFoggy?: boolean;
    catchingCard10: boolean;
  }): void {
    this.active = true;
    this.isCard10Catch = options.catchingCard10;
    this.luckBonus = Math.max(0, (options.luckBonusPct ?? 0) / 100);

    const biome: FishingBiome = options.biome ?? 'ocean';
    const hour = options.hour ?? (options.isEveningOrNight ? 20 : 12);
    const weather: WeatherId = options.weather ?? (options.isFoggy ? 'fog' : 'sunny');
    const season: SeasonId = options.season ?? 'spring';

    const isMorning = hour < 12;
    const isAfternoon = hour >= 12 && hour < 18;
    const isNight = hour >= 18 || options.isEveningOrNight;
    const isRain = weather === 'rain';
    const isFog = weather === 'fog' || Boolean(options.isFoggy);
    const isSunny = weather === 'sunny';
    const rareMult =
      1 +
      (options.hasBait ? 0.5 : 0) +
      (options.hasFiberglassRod ? 0.25 : 0) +
      this.luckBonus * 2.2 +
      (options.isShadowDay ? 0.3 : 0);

    if (options.catchingCard10) {
      this.fishDef = getFishSpeciesById('fish_peixe_lua_bruma');
    } else {
      const pool = FISH_SPECIES.filter((f) => f.biome === biome);
      const weights = pool.map((f) => {
        let w = 1.0;
        switch (f.id) {
          case 'fish_truta_cachoeira':
            w = isMorning ? 3.2 : isAfternoon ? 2.0 : 1.0;
            break;
          case 'fish_carpa_dourada':
            w = isSunny && !isNight ? 2.8 : 1.2;
            break;
          case 'fish_salmao_real':
            w = (season === 'autumn' ? 3.0 : 1.4) + (isAfternoon ? 1.2 : 0);
            break;
          case 'fish_esturjao_antigo':
            w = 0.58 * rareMult;
            break;
          case 'fish_bagre_pantano':
            w = isRain || isAfternoon ? 3.0 : 1.8;
            break;
          case 'fish_enguia_luminosa':
            w = (isNight || isRain || isFog ? 1.65 : 0.45) * rareMult;
            break;
          case 'fish_cavala_mar':
            w = !isNight ? 3.2 : 1.3;
            break;
          case 'fish_peixe_lua_bruma':
            w = (isNight || isFog ? 1.55 : 0.42) * rareMult;
            break;
        }
        return Math.max(0.15, w);
      });

      const totalW = weights.reduce((acc, v) => acc + v, 0);
      let roll = Math.random() * totalW;
      let chosen = pool[0] ?? FISH_SPECIES[0];
      for (let i = 0; i < pool.length; i++) {
        roll -= weights[i];
        if (roll <= 0) {
          chosen = pool[i];
          break;
        }
      }
      this.fishDef = chosen;
    }

    // Dexterity visibly expands the green catch bar (0.26 base up to 0.54)
    const dexBonus = Math.min(0.2, options.dexterityLevel * 0.015);
    const rodBonus = options.hasFiberglassRod ? 0.06 : 0;
    this.barHeight = Math.min(0.54, 0.26 + dexBonus + rodBonus);
    this.rodSpeedBonus =
      (options.hasFiberglassRod ? 1.15 : 1) * (options.hasFisherProfession ? 1.15 : 1);

    this.barBottom = 0.24;
    this.barVel = 0;
    this.fishPos = 0.44;
    this.fishTarget = 0.58;
    this.fishTimer = 0.7;
    this.progress = 0.28;
    this.inZone = true;
  }

  public cancel(): void {
    this.active = false;
  }

  public update(dt: number, holdLift: boolean): FishingTickResult | null {
    if (!this.active) return null;

    const accel = holdLift ? 2.45 : -2.15;
    this.barVel += accel * dt;
    this.barVel = Math.max(-1.45, Math.min(1.45, this.barVel));
    this.barBottom += this.barVel * dt;

    if (this.barBottom < 0) {
      this.barBottom = 0;
      this.barVel = Math.abs(this.barVel) * 0.28;
    } else if (this.barBottom + this.barHeight > 1) {
      this.barBottom = 1 - this.barHeight;
      this.barVel = -Math.abs(this.barVel) * 0.2;
    }

    this.fishTimer -= dt;
    if (this.fishTimer <= 0) {
      const diff = this.isCard10Catch ? 0.52 : this.fishDef.difficulty;
      this.fishTimer = Math.max(0.42, 1.35 - diff * 0.85 + Math.random() * 0.55);
      const maxJump = 0.22 + diff * 0.45;
      const delta = (Math.random() * 2 - 1) * maxJump;
      this.fishTarget = Math.max(0.08, Math.min(0.92, this.fishPos + delta));
    }

    const fishMoveSpeed = 0.55 + (this.isCard10Catch ? 0.5 : this.fishDef.difficulty) * 0.9;
    const toTarget = this.fishTarget - this.fishPos;
    if (Math.abs(toTarget) > 0.005) {
      this.fishPos += Math.sign(toTarget) * Math.min(Math.abs(toTarget), fishMoveSpeed * dt);
    }

    const barTop = this.barBottom + this.barHeight;
    this.inZone = this.fishPos >= this.barBottom - 0.025 && this.fishPos <= barTop + 0.025;

    if (this.inZone) {
      this.progress += dt * 0.34 * this.rodSpeedBonus;
    } else {
      this.progress -= dt * 0.19;
    }

    if (this.progress >= 1) {
      this.progress = 1;
      this.active = false;
      const span = this.fishDef.maxCm - this.fishDef.minCm;
      const luckSkew = Math.min(0.98, Math.pow(Math.random(), Math.max(0.65, 1 - this.luckBonus)));
      const lengthCm = Math.round(this.fishDef.minCm + span * luckSkew);
      return {
        finished: true,
        caught: true,
        fishId: this.fishDef.id,
        lengthCm,
        isCard10Catch: this.isCard10Catch,
      };
    }

    if (this.progress <= 0) {
      this.progress = 0;
      this.active = false;
      return {
        finished: true,
        caught: false,
        fishId: this.fishDef.id,
        lengthCm: 0,
        isCard10Catch: this.isCard10Catch,
      };
    }

    return null;
  }

  public getSnapshot(): FishingMinigameSnapshot | null {
    if (!this.active) return null;
    return {
      active: true,
      fishId: this.fishDef.id,
      isCard10Catch: this.isCard10Catch,
      barBottom: Math.round(this.barBottom * 1000) / 1000,
      barHeight: Math.round(this.barHeight * 1000) / 1000,
      fishPos: Math.round(this.fishPos * 1000) / 1000,
      progress: Math.round(this.progress * 1000) / 1000,
      inZone: this.inZone,
    };
  }
}
