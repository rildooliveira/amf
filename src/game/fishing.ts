import type { Language } from './config';

export type FishItemId = 'fish_needle' | 'fish_catfish' | 'fish_ghost_salmon';

export interface FishSpeciesDef {
  id: FishItemId;
  names: Record<Language, string>;
  sellPrice: number;
  xpReward: number;
  difficulty: number; // 0.35 (easy) .. 0.85 (hard)
  nightOrSundayOnly?: boolean;
  color: string;
}

export const FISH_SPECIES: readonly FishSpeciesDef[] = [
  {
    id: 'fish_needle',
    names: { 'pt-BR': 'Peixe-Agulha do Cais', en: 'Pier Needlefish' },
    sellPrice: 65,
    xpReward: 24,
    difficulty: 0.34,
    color: '#9EC5D6',
  },
  {
    id: 'fish_catfish',
    names: { 'pt-BR': 'Bagre da Névoa', en: 'Mist Catfish' },
    sellPrice: 110,
    xpReward: 38,
    difficulty: 0.54,
    color: '#7A8C99',
  },
  {
    id: 'fish_ghost_salmon',
    names: { 'pt-BR': 'Salmão Fantasma da Bruma', en: 'Mist Ghost Salmon' },
    sellPrice: 260,
    xpReward: 68,
    difficulty: 0.74,
    nightOrSundayOnly: true,
    color: '#3FE0A0',
  },
];

export interface FishingMinigameSnapshot {
  active: boolean;
  fishId: FishItemId;
  isCard10Catch: boolean;
  barBottom: number; // 0..1 (0 = bottom, 1 = top)
  barHeight: number; // fraction of track height (0.24..0.52)
  fishPos: number; // 0..1
  progress: number; // 0..1
  inZone: boolean;
}

export interface FishingTickResult {
  finished: boolean;
  caught: boolean;
  fishId: FishItemId;
  isCard10Catch: boolean;
}

/**
 * Stardew-inspired vertical Gamepad-First Fishing Minigame.
 * Hold [A] (Xbox) / [Space] (Keyboard) / Mouse to lift the green catch bar
 * over the bobbing fish until the capture gauge reaches 100%.
 * Dexterity increases the catch bar height!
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

  public isActive(): boolean {
    return this.active;
  }

  public start(options: {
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

    // Select fish species weighted by time of day, weather (Fog boosts rare fish!) & bait
    if (options.catchingCard10) {
      this.fishDef = FISH_SPECIES[2];
    } else {
      const canCatchGhost =
        options.isEveningOrNight || options.isShadowDay || Boolean(options.isFoggy);
      const roll = Math.random();
      const ghostChance = options.isFoggy
        ? options.hasBait
          ? 0.48
          : 0.36
        : options.hasBait
        ? 0.34
        : 0.22;
      const catfishChance = options.isFoggy
        ? options.hasBait
          ? 0.84
          : 0.72
        : options.hasBait
        ? 0.72
        : 0.56;
      if (canCatchGhost && roll < ghostChance) {
        this.fishDef = FISH_SPECIES[2];
      } else if (roll < catfishChance) {
        this.fishDef = FISH_SPECIES[1];
      } else {
        this.fishDef = FISH_SPECIES[0];
      }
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

    // 1. Catch bar vertical physics (smooth gravity + responsive lift)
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

    // 2. Fish AI target darting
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

    // 3. Overlap check & progress fill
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
      return {
        finished: true,
        caught: true,
        fishId: this.fishDef.id,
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
