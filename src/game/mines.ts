import { Direction, MineObjectiveSnapshot, WORLD } from './config';
import type { ItemId } from './farming';

export type MineEnemyKind = 'slime' | 'bat' | 'skeleton' | 'golem';

export type MineRockKind = 'stone' | 'copper' | 'iron' | 'gold' | 'quartz' | 'emerald' | 'card11';

export interface MineMechanismEntity {
  id: string;
  kind: 'lever' | 'rune';
  x: number;
  y: number;
  radius: number;
  activated: boolean;
}

export interface MineRockEntity {
  id: number;
  col: number;
  row: number;
  x: number;
  y: number;
  kind: MineRockKind;
  hp: number;
  maxHp: number;
  hasLadder: boolean;
  hitFlash: number;
}

export interface MineEnemyEntity {
  id: number;
  kind: MineEnemyKind;
  isElite?: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  moveVx: number;
  moveVy: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  xpReward: number;
  hitFlash: number;
  invulnTimer: number;
  aiTimer: number;
  hopPhase: number;
  walkTimer: number;
  facingLeft: boolean;
  facingDir: 0 | 1 | 2 | 3; // 0=south, 1=west, 2=east, 3=north (4x4 sheet)
  patrolAngle: number;
  patrolTimer: number;
  isMoving: boolean;
  lastStompStep: number;
  stunTimer: number;
  telegraphTimer?: number;
  defense?: number; // 0..0.5 damage reduction fraction
  shockwaveCooldown?: number;
  shockwaveChargeTimer?: number;
  shockwaveChargeMax?: number;
}

export interface MineShockwaveEntity {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  timer: number;
  duration: number;
  damage: number;
  hitPlayer: boolean;
}

export interface ActiveMineBomb {
  id: number;
  x: number;
  y: number;
  timer: number;
  maxTimer: number;
  radius: number;
}

export interface MistProjectileEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  life: number;
  kind?: 'mist_bolt' | 'forest_arrow';
}

export interface MineDropEntity {
  id: number;
  x: number;
  y: number;
  itemId: ItemId | null;
  qty: number;
  gold: number;
  age: number;
}

export interface SwordSlashEffect {
  x: number;
  y: number;
  facing: Direction;
  timer: number;
  duration: number;
  isCrit: boolean;
  style?: 'sword' | 'hammer' | 'dagger' | 'solar' | 'punch';
}

export interface MineFloorState {
  floor: number; // 1..5
  initialRockCount: number;
  rocksBrokenCount: number;
  copperMinedCount: number;
  batsDefeatedCount: number;
  golemsDefeatedCount: number;
  objectiveCompleted: boolean;
  mechanisms: MineMechanismEntity[];
  rocks: MineRockEntity[];
  enemies: MineEnemyEntity[];
  bombs: ActiveMineBomb[];
  projectiles: MistProjectileEntity[];
  shockwaves: MineShockwaveEntity[];
  drops: MineDropEntity[];
  downLadder: { col: number; row: number; x: number; y: number } | null;
  upLadder: { x: number; y: number; radius: number };
  elevatorZone: { x: number; y: number; radius: number } | null;
  brokenElevatorZone: { x: number; y: number; radius: number } | null;
  vaultZone: { x: number; y: number; radius: number; opened: boolean } | null;
}

export interface SwordSwingOutcome {
  hitCount: number;
  critCount: number;
  stunnedCount?: number;
  objectiveCompletedNow?: boolean;
  defeated: Array<{
    kind: MineEnemyKind;
    xp: number;
    dropItem: ItemId;
    dropQty: number;
    bonusGold: number;
    bonusFlowerItem?: ItemId;
    x: number;
    y: number;
  }>;
}

export interface RockStrikeOutcome {
  hit: boolean;
  broken: boolean;
  blockedByLevel?: boolean;
  requiredPickaxeLevel?: number;
  rockKind?: MineRockKind;
  x: number;
  y: number;
  damage: number;
  remainingHp: number;
  maxHp: number;
  dropItem: ItemId | null;
  dropQty: number;
  revealedLadder: boolean;
  foundCard11: boolean;
  miningXp: number;
}

export const MINE_CONFIG = {
  MAX_FLOOR: 5,
  MAX_HP: 100,
  SWING_COOLDOWN: 0.45,
  TOOL_STRIKE_COOLDOWN: 0.6,
  ENEMY_INVULN_DURATION: 0.35,
  ENEMY_TELEGRAPH_DURATION: 0.36,
  PICKAXE_ENERGY_BASE: 3,
} as const;

export const ELEVATOR_CHECKPOINTS: readonly number[] = [1, 2, 3, 4, 5];

/**
 * Procedural Municipal Catacombs / Mines System (Floors 1 to 5).
 * Manages floor generation, mineable ore rocks, real-time sword combat,
 * fair cooldowns & enemy hit/telegraph windows, and Floor 1–5 Elevator unlock.
 */
export class MinesSystem {
  public hp: number = MINE_CONFIG.MAX_HP;
  public maxHp: number = MINE_CONFIG.MAX_HP;
  public currentFloor = 1;
  public unlockedElevatorFloors = new Set<number>([1]);
  public floorState: MineFloorState | null = null;
  public activeSlash: SwordSlashEffect | null = null;
  public playerInvulnTimer = 0;
  public swingCooldown = 0;
  public swingCooldownMax: number = MINE_CONFIG.SWING_COOLDOWN;

  public static readonly GOLEM_FLOWER_COOLDOWN_SEASONS = 4;

  private nextEntityId = 1;
  private currentSeasonIndex = 0;
  private lastGolemFlowerDropSeason: number | null = null;

  public reset(): void {
    this.hp = MINE_CONFIG.MAX_HP;
    this.maxHp = MINE_CONFIG.MAX_HP;
    this.currentFloor = 1;
    this.unlockedElevatorFloors = new Set<number>([1]);
    this.floorState = null;
    this.activeSlash = null;
    this.playerInvulnTimer = 0;
    this.swingCooldown = 0;
    this.swingCooldownMax = MINE_CONFIG.SWING_COOLDOWN;
    this.nextEntityId = 1;
    this.currentSeasonIndex = 0;
    this.lastGolemFlowerDropSeason = null;
  }

  public setCurrentSeasonIndex(seasonIndex: number): void {
    this.currentSeasonIndex = Math.max(0, Math.floor(seasonIndex));
  }

  public getLastGolemFlowerDropSeason(): number | null {
    return this.lastGolemFlowerDropSeason;
  }

  public setLastGolemFlowerDropSeason(seasonIndex: number | null): void {
    this.lastGolemFlowerDropSeason =
      typeof seasonIndex === 'number' && Number.isFinite(seasonIndex)
        ? Math.max(0, Math.floor(seasonIndex))
        : null;
  }

  /** Mine Golem drops its rare flower item strictly once every 4 in-game seasons */
  public canDropGolemFlower(): boolean {
    return (
      this.lastGolemFlowerDropSeason === null ||
      this.currentSeasonIndex - this.lastGolemFlowerDropSeason >=
        MinesSystem.GOLEM_FLOWER_COOLDOWN_SEASONS
    );
  }

  public heal(amount: number): number {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + Math.round(amount));
    return this.hp - before;
  }

  public setMaxHpBonus(bonus: number): void {
    const newMax = MINE_CONFIG.MAX_HP + Math.max(0, Math.round(bonus));
    const diff = newMax - this.maxHp;
    this.maxHp = newMax;
    if (diff > 0) {
      this.hp = Math.min(this.maxHp, this.hp + diff);
    } else {
      this.hp = Math.min(this.maxHp, this.hp);
    }
  }

  public restoreFullHp(): void {
    this.hp = this.maxHp;
  }

  public getUnlockedElevatorFloors(): number[] {
    return Array.from(this.unlockedElevatorFloors).sort((a, b) => a - b);
  }

  public restoreState(hp: number, elevatorFloors: number[]): void {
    this.hp = Math.max(10, Math.min(this.maxHp, Math.round(hp)));
    const valid = new Set<number>([1]);
    for (const f of elevatorFloors) {
      const clamped = Math.max(1, Math.min(MINE_CONFIG.MAX_FLOOR, Math.round(f)));
      if (ELEVATOR_CHECKPOINTS.includes(clamped)) valid.add(clamped);
    }
    this.unlockedElevatorFloors = valid;
  }

  public getSwingCooldownRatio(): number {
    if (this.swingCooldown <= 0 || this.swingCooldownMax <= 0) return 0;
    return Math.max(0, Math.min(1, this.swingCooldown / this.swingCooldownMax));
  }

  public getObjectiveSnapshot(): MineObjectiveSnapshot | null {
    const fl = this.floorState;
    if (!fl) return null;
    if (fl.floor === 1) {
      return {
        floor: 1,
        title: {
          'pt-BR': 'Desafio do Andar 1: Minere 4 veios de Cobre para revelar a escada',
          en: 'Floor 1 Challenge: Mine 4 Copper veins to reveal the stairs',
        },
        progress: Math.min(4, fl.copperMinedCount),
        target: 4,
        completed: fl.objectiveCompleted,
        isFinalFloor: false,
      };
    }
    if (fl.floor === 2) {
      const runeDone = fl.mechanisms.every((m) => m.activated) ? 1 : 0;
      const batsDone = Math.min(2, fl.batsDefeatedCount);
      return {
        floor: 2,
        title: {
          'pt-BR': 'Desafio do Andar 2: Derrote 2 Morcegos e acione a Runa da Caverna',
          en: 'Floor 2 Challenge: Defeat 2 Dark Bats & activate the Cavern Rune',
        },
        progress: batsDone + runeDone,
        target: 3,
        completed: fl.objectiveCompleted,
        isFinalFloor: false,
      };
    }
    if (fl.floor === 3) {
      const leversDone = fl.mechanisms.filter((m) => m.activated).length;
      return {
        floor: 3,
        title: {
          'pt-BR': 'Desafio do Andar 3: Acione as 2 Alavancas Seladas da galeria',
          en: 'Floor 3 Challenge: Activate both Sealed Levers in the cavern',
        },
        progress: leversDone,
        target: 2,
        completed: fl.objectiveCompleted,
        isFinalFloor: false,
      };
    }
    if (fl.floor === 4) {
      return {
        floor: 4,
        title: {
          'pt-BR': 'Desafio do Andar 4: Derrote o Golem de Pedra Guardião para abrir o 5º andar',
          en: 'Floor 4 Challenge: Defeat the Guardian Stone Golem to unseal Floor 5',
        },
        progress: Math.min(1, fl.golemsDefeatedCount),
        target: 1,
        completed: fl.objectiveCompleted,
        isFinalFloor: false,
      };
    }
    return {
      floor: 5,
      title: {
        'pt-BR': 'Andar 5 (Profundezas): Cristal da Bruma, Relíquias, Golem Elite & Elevador Quebrado',
        en: 'Floor 5 (Deepest Reach): Mist Crystal, Relics, Elite Golem & Broken Elevator',
      },
      progress: Math.min(1, fl.golemsDefeatedCount),
      target: 1,
      completed: fl.golemsDefeatedCount >= 1,
      isFinalFloor: true,
    };
  }

  public checkAndUnlockFloorExit(): boolean {
    const fl = this.floorState;
    if (!fl || fl.objectiveCompleted || fl.floor >= MINE_CONFIG.MAX_FLOOR) return false;

    let done = false;
    if (fl.floor === 1) {
      done = fl.copperMinedCount >= 4;
    } else if (fl.floor === 2) {
      done = fl.batsDefeatedCount >= 2 && fl.mechanisms.every((m) => m.activated);
    } else if (fl.floor === 3) {
      done = fl.mechanisms.length > 0 && fl.mechanisms.every((m) => m.activated);
    } else if (fl.floor === 4) {
      done = fl.golemsDefeatedCount >= 1;
    }

    if (!done) return false;
    fl.objectiveCompleted = true;
    const T = WORLD.TILE_SIZE;
    if (!fl.downLadder) {
      fl.downLadder = {
        col: 15,
        row: 14,
        x: 15 * T + 16,
        y: 14 * T + 16,
      };
    }
    // Automatically unlock next elevator stop in the elevator registry when player clears the floor
    if (fl.floor + 1 <= MINE_CONFIG.MAX_FLOOR) {
      this.unlockedElevatorFloors.add(fl.floor + 1);
    }
    return true;
  }

  public interactMechanismNear(
    px: number,
    py: number
  ): {
    activated: boolean;
    kind: 'lever' | 'rune';
    x: number;
    y: number;
    objectiveCompleted: boolean;
  } | null {
    const fl = this.floorState;
    if (!fl) return null;
    for (const mech of fl.mechanisms) {
      if (mech.activated) continue;
      if (Math.hypot(px - mech.x, py - mech.y) <= mech.radius) {
        mech.activated = true;
        const objectiveCompleted = this.checkAndUnlockFloorExit();
        return {
          activated: true,
          kind: mech.kind,
          x: mech.x,
          y: mech.y,
          objectiveCompleted,
        };
      }
    }
    return null;
  }

  /**
   * Generates a clean, walkable procedural Mines chamber for Floors 1..5 with themed ores,
   * floor challenges, interactive levers/runes, Elevators (1..5), and the Broken Elevator on Floor 5.
   */
  public enterFloor(
    floor: number,
    daySeed: number,
    card11Collected: boolean,
    card12Collected: boolean
  ): { newlyUnlockedElevator: number | null } {
    const clamped = Math.max(1, Math.min(MINE_CONFIG.MAX_FLOOR, floor));
    this.currentFloor = clamped;
    this.activeSlash = null;
    this.playerInvulnTimer = 0.6;

    let newlyUnlockedElevator: number | null = null;
    if (!this.unlockedElevatorFloors.has(clamped)) {
      this.unlockedElevatorFloors.add(clamped);
      newlyUnlockedElevator = clamped;
    }

    const T = WORLD.TILE_SIZE;
    const rocks: MineRockEntity[] = [];
    const enemies: MineEnemyEntity[] = [];
    const mechanisms: MineMechanismEntity[] = [];
    const occupied = new Set<string>();

    // Keep entrance area (cols 12..19, rows 3..6) clear for player spawn + ladder + Elevator
    for (let r = 3; r <= 6; r++) {
      for (let c = 12; c <= 19; c++) {
        occupied.add(`${c},${r}`);
      }
    }
    // Keep southern exit landing (cols 14..16, rows 13..15) clear for unlocked downLadder
    for (let r = 13; r <= 15; r++) {
      for (let c = 14; c <= 16; c++) {
        occupied.add(`${c},${r}`);
      }
    }

    // Deterministic seeded RNG per floor + day
    let s = (clamped * 7919 + daySeed * 104729 + 1337) >>> 0;
    const rand = (): number => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    // Floor 2: Cavern Rune pedestal
    if (clamped === 2) {
      const rx = 21 * T + 16;
      const ry = 10 * T + 16;
      occupied.add('21,10');
      mechanisms.push({
        id: 'floor2-rune',
        kind: 'rune',
        x: rx,
        y: ry,
        radius: 46,
        activated: false,
      });
    }

    // Floor 3: Two Sealed Levers guarded by rocks & enemies
    if (clamped === 3) {
      occupied.add('8,11');
      occupied.add('22,11');
      mechanisms.push(
        {
          id: 'floor3-lever-west',
          kind: 'lever',
          x: 8 * T + 16,
          y: 11 * T + 16,
          radius: 44,
          activated: false,
        },
        {
          id: 'floor3-lever-east',
          kind: 'lever',
          x: 22 * T + 16,
          y: 11 * T + 16,
          radius: 44,
          activated: false,
        }
      );
    }

    // Floor 5 Special: Glowing Card #11 rock (if uncollected) + Ancient Vault (Card #12) + Broken Elevator
    if (clamped === 5 && !card11Collected) {
      const c11 = 7;
      const r11 = 10;
      occupied.add(`${c11},${r11}`);
      rocks.push({
        id: this.nextEntityId++,
        col: c11,
        row: r11,
        x: c11 * T + 16,
        y: r11 * T + 16,
        kind: 'card11',
        hp: 2,
        maxHp: 2,
        hasLadder: false,
        hitFlash: 0,
      });
    }

    const vaultZone =
      clamped === 5
        ? {
            x: 10 * T + 16,
            y: 13 * T + 16,
            radius: 46,
            opened: card12Collected,
          }
        : null;

    const brokenElevatorZone =
      clamped === 5
        ? {
            x: 21 * T + 16,
            y: 13 * T + 16,
            radius: 52,
          }
        : null;

    if (vaultZone || brokenElevatorZone) {
      for (let r = 11; r <= 15; r++) {
        for (let c = 9; c <= 12; c++) occupied.add(`${c},${r}`);
        for (let c = 19; c <= 23; c++) occupied.add(`${c},${r}`);
      }
    }

    // Generate 18..24 mineable rocks tailored to Floors 1..5
    const rockCount = clamped === 5 ? 18 : 20 + Math.floor(rand() * 5);
    let copperGuaranteed = 0;
    for (let i = 0; i < rockCount * 3 && rocks.length < rockCount; i++) {
      const col = 5 + Math.floor(rand() * 20);
      const row = 5 + Math.floor(rand() * 11);
      const key = `${col},${row}`;
      if (occupied.has(key)) continue;
      occupied.add(key);

      const roll = rand();
      let kind: MineRockKind = 'stone';
      if (clamped === 1) {
        // Floor 1: Stone + guaranteed >= 8 Copper Ore veins so Challenge (4 Copper) is always crisp!
        kind = copperGuaranteed < 8 || roll < 0.55 ? 'copper' : 'stone';
        if (kind === 'copper') copperGuaranteed += 1;
      } else if (clamped === 2) {
        // Floor 2: Copper + Iron Ore
        if (roll < 0.52) kind = 'iron';
        else if (roll < 0.82) kind = 'copper';
        else kind = 'stone';
      } else if (clamped === 3) {
        // Floor 3: Iron + Gold Ore
        if (roll < 0.48) kind = 'gold';
        else if (roll < 0.82) kind = 'iron';
        else kind = 'stone';
      } else if (clamped === 4) {
        // Floor 4: Gold + Mist Crystal
        if (roll < 0.48) kind = 'emerald';
        else if (roll < 0.84) kind = 'gold';
        else kind = 'stone';
      } else {
        // Floor 5: Mist Crystal + Relics + Gold
        if (roll < 0.62) kind = 'emerald';
        else if (roll < 0.86) kind = 'gold';
        else kind = 'quartz';
      }

      const baseHp =
        kind === 'emerald' || kind === 'gold' ? 4 : kind === 'iron' || kind === 'quartz' ? 3 : 2;

      rocks.push({
        id: this.nextEntityId++,
        col,
        row,
        x: col * T + 16,
        y: row * T + 16,
        kind,
        hp: baseHp,
        maxHp: baseHp,
        hasLadder: false,
        hitFlash: 0,
      });
    }

    // Spawn floor-specific themed monsters!
    const spawnSpecs: Array<{ kind: MineEnemyKind; isElite?: boolean }> =
      clamped === 1
        ? [{ kind: 'slime' }, { kind: 'slime' }]
        : clamped === 2
        ? [{ kind: 'slime' }, { kind: 'bat' }, { kind: 'bat' }, { kind: 'bat' }]
        : clamped === 3
        ? [{ kind: 'slime' }, { kind: 'slime' }, { kind: 'bat' }, { kind: 'bat' }]
        : clamped === 4
        ? [{ kind: 'bat' }, { kind: 'bat' }, { kind: 'golem', isElite: false }]
        : [{ kind: 'slime' }, { kind: 'bat' }, { kind: 'golem', isElite: true }];

    for (const spawn of spawnSpecs) {
      let placed = false;
      for (let attempt = 0; attempt < 24 && !placed; attempt++) {
        const col = spawn.kind === 'golem' ? 14 + Math.floor(rand() * 4) : 6 + Math.floor(rand() * 18);
        const row = spawn.kind === 'golem' ? 9 + Math.floor(rand() * 3) : 7 + Math.floor(rand() * 8);
        const key = `${col},${row}`;
        if (occupied.has(key)) continue;
        occupied.add(key);
        placed = true;

        const kind = spawn.kind;
        const isElite = Boolean(spawn.isElite);
        const spec =
          kind === 'golem'
            ? isElite
              ? { hp: 290, speed: 40, dmg: 24, xp: 185, defense: 0.35 }
              : { hp: 125, speed: 34, dmg: 16, xp: 85, defense: 0.15 }
            : kind === 'bat'
            ? {
                hp: 32 + clamped * 5,
                speed: 82 + clamped * 4,
                dmg: 10 + clamped * 2,
                xp: 36 + clamped * 4,
                defense: 0,
              }
            : {
                hp: 30 + clamped * 6,
                speed: 44 + clamped * 3,
                dmg: 8 + clamped * 2,
                xp: 26 + clamped * 4,
                defense: 0,
              };

        enemies.push({
          id: this.nextEntityId++,
          kind,
          isElite,
          x: col * T + 16,
          y: row * T + 16,
          vx: 0,
          vy: 0,
          moveVx: 0,
          moveVy: 0,
          hp: spec.hp,
          maxHp: spec.hp,
          speed: spec.speed,
          damage: spec.dmg,
          xpReward: spec.xp,
          hitFlash: 0,
          invulnTimer: 0,
          aiTimer: rand() * 1.2,
          hopPhase: rand() * Math.PI * 2,
          walkTimer: rand() * Math.PI * 2,
          facingLeft: rand() > 0.5,
          facingDir: 0,
          patrolAngle: rand() * Math.PI * 2,
          patrolTimer: 1.2 + rand() * 2.0,
          isMoving: false,
          lastStompStep: 0,
          stunTimer: 0,
          defense: spec.defense,
          shockwaveCooldown: kind === 'golem' && isElite ? 2.6 : undefined,
          shockwaveChargeTimer: 0,
          shockwaveChargeMax: 0.85,
        });
      }
    }

    this.floorState = {
      floor: clamped,
      initialRockCount: rocks.length,
      rocksBrokenCount: 0,
      copperMinedCount: 0,
      batsDefeatedCount: 0,
      golemsDefeatedCount: 0,
      objectiveCompleted: false,
      mechanisms,
      rocks,
      enemies,
      bombs: [],
      projectiles: [],
      shockwaves: [],
      drops: [],
      downLadder: null,
      upLadder: { x: 13 * T + 16, y: 4 * T + 16, radius: 36 },
      elevatorZone: { x: 17 * T + 16, y: 4 * T + 16, radius: 44 },
      brokenElevatorZone,
      vaultZone,
    };

    return { newlyUnlockedElevator };
  }

  /**
   * Real-time sword swing with visible arc, knockback, Strength damage scaling & Dexterity crits.
   */
  public performSwordSwing(
    px: number,
    py: number,
    facing: Direction,
    strength: number,
    dexterity: number,
    hasFighterProf: boolean,
    hasScoutProf: boolean,
    equipmentAttackBonus = 0,
    customCooldown: number = MINE_CONFIG.SWING_COOLDOWN,
    critBonusChance = 0,
    slashStyle: 'sword' | 'dagger' | 'solar' = 'sword'
  ): SwordSwingOutcome | null {
    if (!this.floorState || this.swingCooldown > 0) return null;
    this.swingCooldown = customCooldown;
    this.swingCooldownMax = customCooldown;

    const range = slashStyle === 'solar' ? 58 : slashStyle === 'dagger' ? 46 : 50;
    const offset = {
      north: { x: 0, y: -24 },
      south: { x: 0, y: 20 },
      east: { x: 26, y: -2 },
      west: { x: -26, y: -2 },
    }[facing];

    const cx = px + offset.x;
    const cy = py + offset.y;

    const critChance = Math.min(0.8, 0.1 + dexterity * 0.03 + (hasScoutProf ? 0.15 : 0) + critBonusChance);
    const baseDmg = Math.round((18 + strength * 3 + Math.max(0, equipmentAttackBonus)) * (hasFighterProf ? 1.2 : 1));

    let hitCount = 0;
    let critCount = 0;
    const defeated: SwordSwingOutcome['defeated'] = [];

    for (let i = this.floorState.enemies.length - 1; i >= 0; i--) {
      const e = this.floorState.enemies[i];
      if (e.invulnTimer > 0) continue;
      const dist = Math.hypot(e.x - cx, e.y - cy);
      if (dist <= range) {
        const isCrit = Math.random() < critChance;
        const rawDmg = isCrit ? Math.round(baseDmg * 1.75) : baseDmg;
        const dmg = this.applyEnemyDefense(e, rawDmg);
        e.hp -= dmg;
        e.hitFlash = 0.24;
        e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
        e.telegraphTimer = 0;
        hitCount += 1;
        if (isCrit) critCount += 1;

        // Knockback away from player (heavy armor resists knockback on Elite Golem)
        const kbMult = e.kind === 'golem' && e.isElite ? 0.35 : 1;
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 185 * kbMult;
        e.vy = (dy / mag) * 185 * kbMult;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          if (e.kind === 'bat') this.floorState.batsDefeatedCount += 1;
          if (e.kind === 'golem') this.floorState.golemsDefeatedCount += 1;
          const drop = this.getEnemyDrop(e.kind);
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: drop.dropItem,
            dropQty: drop.dropQty,
            bonusGold: drop.bonusGold,
            bonusFlowerItem: drop.bonusFlowerItem,
            x: e.x,
            y: e.y,
          });
        }
      }
    }

    const objectiveCompletedNow = defeated.length > 0 ? this.checkAndUnlockFloorExit() : false;

    this.activeSlash = {
      x: cx,
      y: cy,
      facing,
      timer: slashStyle === 'dagger' ? 0.18 : 0.24,
      duration: slashStyle === 'dagger' ? 0.18 : 0.24,
      isCrit: critCount > 0,
      style: slashStyle,
    };

    return { hitCount, critCount, objectiveCompletedNow, defeated };
  }

  /**
   * Short-range unarmed punch when attacking without a weapon or tool equipped:
   * deals strictly minimal base damage (1 or 2) with zero tool/weapon multipliers or crits.
   */
  public performUnarmedPunch(
    px: number,
    py: number,
    facing: Direction
  ): (SwordSwingOutcome & { lastDamage: number; hitX: number; hitY: number }) | null {
    if (!this.floorState || this.swingCooldown > 0) return null;
    const punchCd = 0.3;
    this.swingCooldown = punchCd;
    this.swingCooldownMax = punchCd;

    const range = 32;
    const offset = {
      north: { x: 0, y: -18 },
      south: { x: 0, y: 15 },
      east: { x: 18, y: -2 },
      west: { x: -18, y: -2 },
    }[facing];

    const cx = px + offset.x;
    const cy = py + offset.y;

    let hitCount = 0;
    let lastDamage = 1;
    let hitX = cx;
    let hitY = cy;
    const defeated: SwordSwingOutcome['defeated'] = [];

    for (let i = this.floorState.enemies.length - 1; i >= 0; i--) {
      const e = this.floorState.enemies[i];
      if (e.invulnTimer > 0) continue;
      if (Math.hypot(e.x - cx, e.y - cy) <= range) {
        const dmg = Math.random() < 0.5 ? 1 : 2;
        lastDamage = dmg;
        hitX = e.x;
        hitY = e.y;
        e.hp -= dmg;
        e.hitFlash = 0.16;
        e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
        hitCount += 1;

        const kbMult = e.kind === 'golem' && e.isElite ? 0.15 : 0.45;
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 85 * kbMult;
        e.vy = (dy / mag) * 85 * kbMult;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          if (e.kind === 'bat') this.floorState.batsDefeatedCount += 1;
          if (e.kind === 'golem') this.floorState.golemsDefeatedCount += 1;
          const drop = this.getEnemyDrop(e.kind);
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: drop.dropItem,
            dropQty: drop.dropQty,
            bonusGold: drop.bonusGold,
            bonusFlowerItem: drop.bonusFlowerItem,
            x: e.x,
            y: e.y,
          });
        }
      }
    }

    const objectiveCompletedNow = defeated.length > 0 ? this.checkAndUnlockFloorExit() : false;

    this.activeSlash = {
      x: cx,
      y: cy,
      facing,
      timer: 0.14,
      duration: 0.14,
      isCrit: false,
      style: 'punch',
    };

    return { hitCount, critCount: 0, objectiveCompletedNow, defeated, lastDamage, hitX, hitY };
  }

  /**
   * Stage 3B: Pickaxe or Axe combat strike against Crystal Slimes & Mine enemies!
   * Base Pickaxe/Axe defeats Crystal Slimes in ~3 blows; Arcane Pickaxe (Lv.4+) deals 2x damage to Slimes.
   */
  public strikeEnemiesWithTool(
    px: number,
    py: number,
    facing: Direction,
    toolKind: 'pickaxe' | 'axe',
    toolLevel: number,
    strength: number
  ): SwordSwingOutcome | null {
    if (!this.floorState || this.swingCooldown > 0) return null;
    const range = 46;
    const offset = {
      north: { x: 0, y: -24 },
      south: { x: 0, y: 20 },
      east: { x: 26, y: -2 },
      west: { x: -26, y: -2 },
    }[facing];
    const cx = px + offset.x;
    const cy = py + offset.y;

    const baseDmg = Math.round(13 + strength * 1.5 + Math.max(0, toolLevel - 1) * 4);
    let hitCount = 0;
    const defeated: SwordSwingOutcome['defeated'] = [];

    for (let i = this.floorState.enemies.length - 1; i >= 0; i--) {
      const e = this.floorState.enemies[i];
      if (e.invulnTimer > 0) continue;
      if (Math.hypot(e.x - cx, e.y - cy) <= range) {
        // Arcane Pickaxe (Lv.4+) deals double damage to Crystal Slimes!
        const arcaneBonus = toolKind === 'pickaxe' && toolLevel >= 5 && e.kind === 'slime' ? 2 : 1;
        const dmg = this.applyEnemyDefense(e, baseDmg * arcaneBonus);
        e.hp -= dmg;
        e.hitFlash = 0.26;
        e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
        e.telegraphTimer = 0;
        hitCount += 1;

        const kbMult = e.kind === 'golem' && e.isElite ? 0.35 : 1;
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 200 * kbMult;
        e.vy = (dy / mag) * 200 * kbMult;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          if (e.kind === 'bat') this.floorState.batsDefeatedCount += 1;
          if (e.kind === 'golem') this.floorState.golemsDefeatedCount += 1;
          const drop = this.getEnemyDrop(e.kind);
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: drop.dropItem,
            dropQty: drop.dropQty,
            bonusGold: drop.bonusGold,
            bonusFlowerItem: drop.bonusFlowerItem,
            x: e.x,
            y: e.y,
          });
        }
      }
    }

    if (hitCount === 0) return null;
    const objectiveCompletedNow = defeated.length > 0 ? this.checkAndUnlockFloorExit() : false;
    this.swingCooldown = MINE_CONFIG.TOOL_STRIKE_COOLDOWN;
    this.swingCooldownMax = MINE_CONFIG.TOOL_STRIKE_COOLDOWN;
    this.activeSlash = {
      x: cx,
      y: cy,
      facing,
      timer: 0.24,
      duration: 0.24,
      isCrit: toolKind === 'pickaxe' && toolLevel >= 5,
    };
    return {
      hitCount,
      critCount: toolKind === 'pickaxe' && toolLevel >= 5 ? hitCount : 0,
      objectiveCompletedNow,
      defeated,
    };
  }

  /**
   * Stage 11B-2: War Hammer heavy shockwave slam — stuns Slate Golems & Skeletons for 1.5s!
   */
  public performWarHammerSwing(
    px: number,
    py: number,
    facing: Direction,
    strength: number,
    dexterity: number,
    hasFighterProf: boolean,
    hasScoutProf: boolean,
    equipmentAttackBonus = 0
  ): SwordSwingOutcome | null {
    if (!this.floorState || this.swingCooldown > 0) return null;
    this.swingCooldown = 0.56;
    this.swingCooldownMax = 0.56;

    const range = 60;
    const offset = {
      north: { x: 0, y: -24 },
      south: { x: 0, y: 20 },
      east: { x: 26, y: -2 },
      west: { x: -26, y: -2 },
    }[facing];
    const cx = px + offset.x;
    const cy = py + offset.y;

    const critChance = Math.min(0.65, 0.12 + dexterity * 0.03 + (hasScoutProf ? 0.15 : 0));
    const baseDmg = Math.round(
      (22 + strength * 3.5 + Math.max(0, equipmentAttackBonus)) * (hasFighterProf ? 1.2 : 1)
    );

    let hitCount = 0;
    let critCount = 0;
    let stunnedCount = 0;
    const defeated: SwordSwingOutcome['defeated'] = [];

    for (let i = this.floorState.enemies.length - 1; i >= 0; i--) {
      const e = this.floorState.enemies[i];
      if (e.invulnTimer > 0) continue;
      if (Math.hypot(e.x - cx, e.y - cy) <= range) {
        const isCrit = Math.random() < critChance;
        // War Hammer pierces half of armor defense and interrupts Golem shockwave charge!
        const rawDmg = isCrit ? Math.round(baseDmg * 1.75) : baseDmg;
        const dmg = this.applyEnemyDefense(e, rawDmg, 0.5);
        e.hp -= dmg;
        e.hitFlash = 0.26;
        e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
        e.telegraphTimer = 0;
        e.shockwaveChargeTimer = 0;
        e.stunTimer = Math.max(e.stunTimer, e.kind === 'golem' || e.kind === 'skeleton' ? 1.5 : 0.9);
        hitCount += 1;
        stunnedCount += 1;
        if (isCrit) critCount += 1;

        const kbMult = e.kind === 'golem' && e.isElite ? 0.45 : 1;
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 215 * kbMult;
        e.vy = (dy / mag) * 215 * kbMult;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          if (e.kind === 'bat') this.floorState.batsDefeatedCount += 1;
          if (e.kind === 'golem') this.floorState.golemsDefeatedCount += 1;
          const drop = this.getEnemyDrop(e.kind);
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: drop.dropItem,
            dropQty: drop.dropQty,
            bonusGold: drop.bonusGold,
            bonusFlowerItem: drop.bonusFlowerItem,
            x: e.x,
            y: e.y,
          });
        }
      }
    }

    const objectiveCompletedNow = defeated.length > 0 ? this.checkAndUnlockFloorExit() : false;

    this.activeSlash = {
      x: cx,
      y: cy,
      facing,
      timer: 0.24,
      duration: 0.24,
      isCrit: true,
      style: 'hammer',
    };

    return { hitCount, critCount, stunnedCount, objectiveCompletedNow, defeated };
  }

  /**
   * Stage 11B-2: Fires a glowing emerald Mist Staff arcane bolt scaling with Wisdom.
   */
  public fireMistStaff(
    px: number,
    py: number,
    facing: Direction,
    wisdom: number,
    equipmentAttackBonus = 0,
    hasFighterProf = false
  ): boolean {
    if (!this.floorState || this.swingCooldown > 0) return false;
    this.swingCooldown = MINE_CONFIG.SWING_COOLDOWN;
    this.swingCooldownMax = MINE_CONFIG.SWING_COOLDOWN;
    const speed = 260;
    const vx = facing === 'east' ? speed : facing === 'west' ? -speed : 0;
    const vy = facing === 'south' ? speed : facing === 'north' ? -speed : 0;
    const damage = Math.round(
      (16 + wisdom * 4.5 + Math.max(0, equipmentAttackBonus) * 0.85) * (hasFighterProf ? 1.15 : 1)
    );
    this.floorState.projectiles.push({
      id: this.nextEntityId++,
      x: px + (vx !== 0 ? Math.sign(vx) * 14 : 0),
      y: py - 6 + (vy !== 0 ? Math.sign(vy) * 14 : 0),
      vx,
      vy,
      damage,
      life: 1.4,
      kind: 'mist_bolt',
    });
    return true;
  }

  /**
   * Fires a high-velocity emerald Forest Bow arrow in the facing direction (0.55s cooldown).
   * Deals +30% bonus damage against flying Bats!
   */
  public fireForestBow(
    px: number,
    py: number,
    facing: Direction,
    dexterity: number,
    equipmentAttackBonus = 0,
    hasFighterProf = false
  ): boolean {
    if (!this.floorState || this.swingCooldown > 0) return false;
    this.swingCooldown = 0.55;
    this.swingCooldownMax = 0.55;
    const speed = 340;
    const vx = facing === 'east' ? speed : facing === 'west' ? -speed : 0;
    const vy = facing === 'south' ? speed : facing === 'north' ? -speed : 0;
    const damage = Math.round(
      (22 + dexterity * 3.5 + Math.max(0, equipmentAttackBonus) * 0.9) * (hasFighterProf ? 1.15 : 1)
    );
    this.floorState.projectiles.push({
      id: this.nextEntityId++,
      x: px + (vx !== 0 ? Math.sign(vx) * 14 : 0),
      y: py - 8 + (vy !== 0 ? Math.sign(vy) * 14 : 0),
      vx,
      vy,
      damage,
      life: 1.35,
      kind: 'forest_arrow',
    });
    return true;
  }

  /**
   * Stage 11B-2: Places a Mine Bomb on the chamber floor (1.5s fuse -> 3x3 blast).
   */
  public placeBomb(x: number, y: number): boolean {
    if (!this.floorState) return false;
    this.floorState.bombs.push({
      id: this.nextEntityId++,
      x,
      y,
      timer: 1.5,
      maxTimer: 1.5,
      radius: 68,
    });
    return true;
  }

  public spawnDrop(x: number, y: number, itemId: ItemId | null, qty: number, gold = 0): void {
    if (!this.floorState) return;
    this.floorState.drops.push({
      id: this.nextEntityId++,
      x: x + (Math.random() - 0.5) * 12,
      y: y + (Math.random() - 0.5) * 12,
      itemId,
      qty,
      gold,
      age: 0,
    });
  }

  private applyEnemyDefense(enemy: MineEnemyEntity, rawDamage: number, armorPierce = 0): number {
    const def = Math.max(0, Math.min(0.6, (enemy.defense ?? 0) * (1 - armorPierce)));
    return Math.max(2, Math.round(rawDamage * (1 - def)));
  }

  private getEnemyDrop(
    kind: MineEnemyKind
  ): { dropItem: ItemId; dropQty: number; bonusGold: number; bonusFlowerItem?: ItemId } {
    // Mine Golem drops a rare flower (Lótus da Névoa) strictly once every 4 seasons!
    let bonusFlowerItem: ItemId | undefined;
    if (kind === 'golem' && this.canDropGolemFlower()) {
      this.lastGolemFlowerDropSeason = this.currentSeasonIndex;
      bonusFlowerItem = 'flower_mist_lotus';
    }

    if (kind === 'golem' && this.currentFloor >= 5) {
      // Floor 5 Elite Golem: 8% rare Ancient Sun Relic; 92% 2-3 Mist Crystals or Iron Ore!
      if (Math.random() < 0.08) {
        return { dropItem: 'relic_sol_antigo', dropQty: 1, bonusGold: 110, bonusFlowerItem };
      }
      const oreItem: ItemId = Math.random() < 0.55 ? 'emerald_crystal' : 'iron_ore';
      const qty = 2 + Math.floor(Math.random() * 2); // 2..3
      return { dropItem: oreItem, dropQty: qty, bonusGold: 95, bonusFlowerItem };
    }
    const dropItem: ItemId =
      kind === 'slime'
        ? this.currentFloor >= 4
          ? 'emerald_crystal'
          : this.currentFloor >= 2
          ? 'iron_ore'
          : 'copper_ore'
        : kind === 'golem'
        ? 'emerald_crystal'
        : kind === 'skeleton'
        ? 'ancient_bone'
        : 'shadow_wing';
    const bonusGold =
      kind === 'golem'
        ? 60 + this.currentFloor * 12
        : kind === 'skeleton'
        ? 30 + this.currentFloor * 5
        : 16 + this.currentFloor * 5;
    return { dropItem, dropQty: 1, bonusGold, bonusFlowerItem };
  }

  private resolveRockBreakDrops(
    rock: MineRockEntity,
    hasMinerProf: boolean,
    hasGeologistProf: boolean
  ): {
    dropItem: ItemId;
    dropQty: number;
    revealedLadder: boolean;
    foundCard11: boolean;
    miningXp: number;
  } {
    let revealedLadder = false;
    if (this.floorState) {
      this.floorState.rocksBrokenCount += 1;
      if (rock.kind === 'copper') {
        this.floorState.copperMinedCount += 1;
      }
      if (this.checkAndUnlockFloorExit()) {
        revealedLadder = true;
      }
    }

    let dropItem: ItemId = 'stone';
    let dropQty = 1;
    let foundCard11 = false;

    if (rock.kind === 'card11') {
      foundCard11 = true;
      dropItem = 'emerald_crystal';
      dropQty = 2;
    } else if (this.currentFloor >= 5 && Math.random() < 0.04) {
      // Rare Floor 5 Ancient Relics (4% rock chance)
      dropItem = Math.random() < 0.65 ? 'relic_fossil_bruma' : 'relic_sol_antigo';
      dropQty = 1;
    } else if (rock.kind === 'copper') {
      dropItem = 'copper_ore';
      dropQty = hasMinerProf && Math.random() < 0.45 ? 2 : 1;
    } else if (rock.kind === 'iron') {
      dropItem = 'iron_ore';
      dropQty = hasMinerProf && Math.random() < 0.45 ? 2 : 1;
    } else if (rock.kind === 'gold') {
      dropItem = 'gold_ore';
      dropQty = hasMinerProf && Math.random() < 0.4 ? 2 : 1;
    } else if (rock.kind === 'quartz') {
      dropItem = 'mist_quartz';
      dropQty = hasGeologistProf && Math.random() < 0.5 ? 2 : 1;
    } else if (rock.kind === 'emerald') {
      dropItem = 'emerald_crystal';
      dropQty = hasGeologistProf && Math.random() < 0.45 ? 2 : 1;
    } else if (Math.random() < 0.35) {
      dropItem =
        this.currentFloor >= 4
          ? 'emerald_crystal'
          : this.currentFloor === 3
          ? 'gold_ore'
          : this.currentFloor === 2
          ? 'iron_ore'
          : 'copper_ore';
      dropQty = 1;
    } else {
      dropItem = 'stone';
      dropQty = hasMinerProf ? 2 : 1;
    }

    return {
      dropItem,
      dropQty,
      revealedLadder,
      foundCard11,
      miningXp:
        dropItem === 'relic_fossil_bruma' || dropItem === 'relic_sol_antigo'
          ? 45
          : rock.kind === 'emerald' || rock.kind === 'gold'
          ? 30
          : 18,
    };
  }

  /**
   * Pickaxe strike against the nearest mine rock in front of the player (or clicked point).
   * Arcane Pickaxe (Lv.4+) shatters even large Gold & Mist Crystal rocks in 1 single strike!
   */
  public strikeRock(
    targetX: number,
    targetY: number,
    strength: number,
    hasMinerProf: boolean,
    hasGeologistProf: boolean,
    pickaxeLevel = 1
  ): RockStrikeOutcome | null {
    if (!this.floorState) return null;

    let bestIdx = -1;
    let bestDist = 54;
    for (let i = 0; i < this.floorState.rocks.length; i++) {
      const r = this.floorState.rocks[i];
      const d = Math.hypot(r.x - targetX, r.y - targetY);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx < 0) return null;
    const rock = this.floorState.rocks[bestIdx];
    const requiredLevel = rock.hasLadder || rock.kind === 'card11'
      ? 1
      : rock.kind === 'emerald'
      ? 4
      : rock.kind === 'gold' || rock.kind === 'quartz'
      ? 3
      : rock.kind === 'iron'
      ? 2
      : 1;
    if (pickaxeLevel < requiredLevel) {
      rock.hitFlash = 0.16;
      return {
        hit: true,
        broken: false,
        blockedByLevel: true,
        requiredPickaxeLevel: requiredLevel,
        rockKind: rock.kind,
        x: rock.x,
        y: rock.y,
        damage: 0,
        remainingHp: rock.hp,
        maxHp: rock.maxHp,
        dropItem: null,
        dropQty: 0,
        revealedLadder: false,
        foundCard11: false,
        miningXp: 0,
      };
    }

    const power =
      pickaxeLevel >= 6
        ? 99 // Picareta Obsidiana/Cristal da Bruma breaks any rock in 1 blow!
        : 1 + Math.floor(strength / 3) + Math.max(0, pickaxeLevel - 1);
    const prevHp = rock.hp;
    rock.hp = Math.max(0, rock.hp - power);
    rock.hitFlash = 0.2;
    const appliedDamage = Math.max(1, prevHp - rock.hp);

    if (rock.hp > 0) {
      return {
        hit: true,
        broken: false,
        x: rock.x,
        y: rock.y,
        damage: appliedDamage,
        remainingHp: rock.hp,
        maxHp: rock.maxHp,
        dropItem: null,
        dropQty: 0,
        revealedLadder: false,
        foundCard11: false,
        miningXp: 4,
      };
    }

    // Rock broken!
    this.floorState.rocks.splice(bestIdx, 1);
    const resolved = this.resolveRockBreakDrops(rock, hasMinerProf, hasGeologistProf);

    return {
      hit: true,
      broken: true,
      x: rock.x,
      y: rock.y,
      damage: appliedDamage,
      remainingHp: 0,
      maxHp: rock.maxHp,
      dropItem: resolved.dropItem,
      dropQty: resolved.dropQty,
      revealedLadder: resolved.revealedLadder,
      foundCard11: resolved.foundCard11,
      miningXp: resolved.miningXp,
    };
  }

  public hasRockNear(targetX: number, targetY: number, radius = 54): boolean {
    if (!this.floorState) return false;
    for (const r of this.floorState.rocks) {
      if (Math.hypot(r.x - targetX, r.y - targetY) <= radius) return true;
    }
    return false;
  }

  /**
   * Advances enemy AI, knockback decay, slash animation, and player contact damage.
   * Returns damage taken by player this frame, cameraShake tremor (from Golem stomps / hits),
   * and stomp positions for dust bursts.
   */
  public update(
    dt: number,
    playerX: number,
    playerY: number,
    equipmentDefense = 0,
    magnetRadius = 42,
    hasMinerProf = false,
    hasGeologistProf = false
  ): {
    playerDamaged: number;
    playerDefeated: boolean;
    playerKnockbackX: number;
    playerKnockbackY: number;
    cameraShake: number;
    stompPoints: Array<{ x: number; y: number }>;
    bombExplosions: Array<{
      x: number;
      y: number;
      rocksBroken: number;
      revealedLadder: boolean;
      foundCard11: boolean;
      miningXp: number;
      combatXp: number;
      golemFlowerItem?: ItemId;
    }>;
    projectileHits: Array<{
      x: number;
      y: number;
      defeated: boolean;
      xp: number;
      golemFlowerItem?: ItemId;
    }>;
    collectedDrops: Array<{ itemId: ItemId | null; qty: number; gold: number; x: number; y: number }>;
  } {
    if (this.swingCooldown > 0) this.swingCooldown = Math.max(0, this.swingCooldown - dt);
    if (this.playerInvulnTimer > 0) this.playerInvulnTimer = Math.max(0, this.playerInvulnTimer - dt);

    if (this.activeSlash) {
      this.activeSlash.timer -= dt;
      if (this.activeSlash.timer <= 0) this.activeSlash = null;
    }

    if (!this.floorState) {
      return {
        playerDamaged: 0,
        playerDefeated: false,
        playerKnockbackX: 0,
        playerKnockbackY: 0,
        cameraShake: 0,
        stompPoints: [],
        bombExplosions: [],
        projectileHits: [],
        collectedDrops: [],
      };
    }

    for (const r of this.floorState.rocks) {
      if (r.hitFlash > 0) r.hitFlash = Math.max(0, r.hitFlash - dt);
    }

    const T = WORLD.TILE_SIZE;
    const minX = 4 * T + 20;
    const maxX = 25 * T - 20;
    const minY = 4 * T + 20;
    const maxY = 16 * T - 20;

    let playerDamaged = 0;
    let playerKnockbackX = 0;
    let playerKnockbackY = 0;
    let cameraShake = 0;
    const stompPoints: Array<{ x: number; y: number }> = [];
    const bombExplosions: Array<{
      x: number;
      y: number;
      rocksBroken: number;
      revealedLadder: boolean;
      foundCard11: boolean;
      miningXp: number;
      combatXp: number;
      golemFlowerItem?: ItemId;
    }> = [];
    const projectileHits: Array<{
      x: number;
      y: number;
      defeated: boolean;
      xp: number;
      golemFlowerItem?: ItemId;
    }> = [];
    const collectedDrops: Array<{
      itemId: ItemId | null;
      qty: number;
      gold: number;
      x: number;
      y: number;
    }> = [];

    // 1. Tick active Mine Bombs (1.5s fuse -> 3x3 blast)
    for (let i = this.floorState.bombs.length - 1; i >= 0; i--) {
      const b = this.floorState.bombs[i];
      b.timer -= dt;
      if (b.timer <= 0) {
        this.floorState.bombs.splice(i, 1);
        cameraShake = Math.max(cameraShake, 7.5);
        let rocksBroken = 0;
        let revealedLadder = false;
        let foundCard11 = false;
        let miningXp = 0;
        let combatXp = 0;
        let golemFlowerItem: ItemId | undefined;

        // Destroy rocks within 3x3 blast radius
        for (let ri = this.floorState.rocks.length - 1; ri >= 0; ri--) {
          const rock = this.floorState.rocks[ri];
          if (Math.hypot(rock.x - b.x, rock.y - b.y) <= b.radius) {
            this.floorState.rocks.splice(ri, 1);
            rocksBroken += 1;
            const res = this.resolveRockBreakDrops(rock, hasMinerProf, hasGeologistProf);
            if (res.revealedLadder) revealedLadder = true;
            if (res.foundCard11) foundCard11 = true;
            miningXp += res.miningXp;
            this.spawnDrop(rock.x, rock.y, res.dropItem, res.dropQty, 0);
          }
        }

        // Heavy AoE blast damage to enemies
        for (let ei = this.floorState.enemies.length - 1; ei >= 0; ei--) {
          const e = this.floorState.enemies[ei];
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d <= b.radius + 14) {
            e.hp -= this.applyEnemyDefense(e, 65, 0.35);
            e.hitFlash = 0.28;
            e.stunTimer = Math.max(e.stunTimer, 0.8);
            e.shockwaveChargeTimer = 0;
            const mag = Math.max(1, d);
            e.vx = ((e.x - b.x) / mag) * 240;
            e.vy = ((e.y - b.y) / mag) * 240;
            if (e.hp <= 0) {
              this.floorState.enemies.splice(ei, 1);
              if (e.kind === 'bat') this.floorState.batsDefeatedCount += 1;
              if (e.kind === 'golem') this.floorState.golemsDefeatedCount += 1;
              if (this.checkAndUnlockFloorExit()) revealedLadder = true;
              combatXp += e.xpReward;
              const drop = this.getEnemyDrop(e.kind);
              this.spawnDrop(e.x, e.y, drop.dropItem, drop.dropQty, drop.bonusGold);
              if (drop.bonusFlowerItem) {
                this.spawnDrop(e.x, e.y - 8, drop.bonusFlowerItem, 1, 0);
                golemFlowerItem = drop.bonusFlowerItem;
              }
            }
          }
        }

        bombExplosions.push({
          x: b.x,
          y: b.y,
          rocksBroken,
          revealedLadder,
          foundCard11,
          miningXp,
          combatXp,
          golemFlowerItem,
        });
      }
    }

    // 2. Tick Mist Staff arcane projectiles
    for (let i = this.floorState.projectiles.length - 1; i >= 0; i--) {
      const p = this.floorState.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x < minX || p.x > maxX || p.y < minY || p.y > maxY) {
        this.floorState.projectiles.splice(i, 1);
        continue;
      }
      let hit = false;
      for (let ei = this.floorState.enemies.length - 1; ei >= 0; ei--) {
        const e = this.floorState.enemies[ei];
        if (e.invulnTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) <= 24) {
          const bonusMult = p.kind === 'forest_arrow' && e.kind === 'bat' ? 1.3 : 1;
          e.hp -= this.applyEnemyDefense(e, Math.round(p.damage * bonusMult));
          e.hitFlash = 0.24;
          e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
          const mag = Math.max(1, Math.hypot(p.vx, p.vy));
          e.vx = (p.vx / mag) * 140;
          e.vy = (p.vy / mag) * 140;
          hit = true;
          if (e.hp <= 0) {
            this.floorState.enemies.splice(ei, 1);
            if (e.kind === 'bat') this.floorState.batsDefeatedCount += 1;
            if (e.kind === 'golem') this.floorState.golemsDefeatedCount += 1;
            this.checkAndUnlockFloorExit();
            const drop = this.getEnemyDrop(e.kind);
            this.spawnDrop(e.x, e.y, drop.dropItem, drop.dropQty, drop.bonusGold);
            if (drop.bonusFlowerItem) {
              this.spawnDrop(e.x, e.y - 8, drop.bonusFlowerItem, 1, 0);
            }
            projectileHits.push({
              x: e.x,
              y: e.y,
              defeated: true,
              xp: e.xpReward,
              golemFlowerItem: drop.bonusFlowerItem,
            });
          } else {
            projectileHits.push({ x: e.x, y: e.y, defeated: false, xp: 0 });
          }
          break;
        }
      }
      if (hit) {
        this.floorState.projectiles.splice(i, 1);
      }
    }

    // 3. Tick Mine Drops & Magnet Ring attraction
    for (let i = this.floorState.drops.length - 1; i >= 0; i--) {
      const d = this.floorState.drops[i];
      d.age += dt;
      const dx = playerX - d.x;
      const dy = playerY - d.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= magnetRadius && dist > 1) {
        const pullSpeed = magnetRadius > 100 ? 235 : 150;
        d.x += (dx / dist) * pullSpeed * dt;
        d.y += (dy / dist) * pullSpeed * dt;
      }
      if (Math.hypot(playerX - d.x, playerY - d.y) <= 18) {
        collectedDrops.push({ itemId: d.itemId, qty: d.qty, gold: d.gold, x: d.x, y: d.y });
        this.floorState.drops.splice(i, 1);
      }
    }

    // 4. Tick Enemies (respecting War Hammer stunTimer)
    for (const e of this.floorState.enemies) {
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.invulnTimer > 0) e.invulnTimer = Math.max(0, e.invulnTimer - dt);
      if (e.stunTimer > 0) e.stunTimer = Math.max(0, e.stunTimer - dt);

      const hopRate =
        e.kind === 'bat' ? 12.5 : e.kind === 'slime' ? 5.6 : e.kind === 'golem' ? 4.2 : 6.4;
      e.hopPhase += dt * hopRate;

      // Decay knockback velocity
      e.vx *= Math.pow(0.002, dt);
      e.vy *= Math.pow(0.002, dt);

      const dx = playerX - e.x;
      const dy = playerY - e.y;
      const dist = Math.max(1, Math.hypot(dx, dy));

      let moveX = 0;
      let moveY = 0;

      if (e.stunTimer <= 0) {
        if (e.kind === 'slime') {
          if (dist < 225) {
            // Smooth agile chase toward approaching player
            const lift = Math.sin(e.hopPhase);
            const hopBoost = lift > 0.08 ? 1.45 : 0.48;
            moveX = (dx / dist) * e.speed * hopBoost;
            moveY = (dy / dist) * e.speed * hopBoost;
          } else {
            // Gentle patrol across chamber
            e.patrolTimer -= dt;
            if (e.patrolTimer <= 0) {
              e.patrolTimer = 1.6 + Math.random() * 2.0;
              e.patrolAngle += (Math.random() - 0.5) * 2.2;
            }
            moveX = Math.cos(e.patrolAngle) * e.speed * 0.45;
            moveY = Math.sin(e.patrolAngle) * e.speed * 0.45;
          }
        } else if (e.kind === 'bat') {
          if (dist < 285) {
            const perpX = -dy / dist;
            const perpY = dx / dist;
            const sway = Math.sin(e.hopPhase * 0.65) * 0.52;
            moveX = (dx / dist + perpX * sway) * e.speed;
            moveY = (dy / dist + perpY * sway) * e.speed;
          }
        } else if (e.kind === 'golem') {
          if (e.isElite) {
            if ((e.shockwaveCooldown ?? 0) > 0) {
              e.shockwaveCooldown = Math.max(0, (e.shockwaveCooldown ?? 0) - dt);
            }
            if ((e.shockwaveChargeTimer ?? 0) > 0) {
              // Planted feet telegraphing Seismic Shockwave!
              e.shockwaveChargeTimer = Math.max(0, (e.shockwaveChargeTimer ?? 0) - dt);
              if (e.shockwaveChargeTimer <= 0) {
                this.floorState.shockwaves.push({
                  id: this.nextEntityId++,
                  x: e.x,
                  y: e.y + 4,
                  radius: 14,
                  maxRadius: 118,
                  timer: 0.45,
                  duration: 0.45,
                  damage: 28,
                  hitPlayer: false,
                });
                e.shockwaveCooldown = 4.6;
                cameraShake = Math.max(cameraShake, 8.2);
                stompPoints.push({ x: e.x, y: e.y + 6 });
              }
            } else if ((e.shockwaveCooldown ?? 0) <= 0 && dist < 175) {
              // Begin 0.85s telegraphed shockwave charge!
              e.shockwaveChargeMax = 0.85;
              e.shockwaveChargeTimer = 0.85;
              cameraShake = Math.max(cameraShake, 2.2);
            } else if (dist < 300) {
              const stride = 0.65 + 0.55 * Math.abs(Math.sin(e.walkTimer));
              moveX = (dx / dist) * e.speed * stride;
              moveY = (dy / dist) * e.speed * stride;
            }
          } else if (dist < 280) {
            const stride = 0.65 + 0.55 * Math.abs(Math.sin(e.walkTimer));
            moveX = (dx / dist) * e.speed * stride;
            moveY = (dy / dist) * e.speed * stride;
          }
        } else {
          if (dist < 290) {
            moveX = (dx / dist) * e.speed;
            moveY = (dy / dist) * e.speed;
          }
        }
      }

      const speedNow = Math.hypot(moveX, moveY);
      e.moveVx = moveX;
      e.moveVy = moveY;
      e.isMoving = speedNow > 3;

      if (e.isMoving) {
        const strideRate =
          e.kind === 'golem' ? 4.3 : e.kind === 'skeleton' ? 8.8 : e.kind === 'bat' ? 11 : 6.4;
        e.walkTimer += dt * strideRate;
        if (Math.abs(moveX) > 2) {
          e.facingLeft = moveX < 0;
        }
        // Update 4-direction row for 4x4 spritesheet (0=south, 1=west, 2=east, 3=north)
        if (Math.abs(moveX) >= Math.abs(moveY)) {
          e.facingDir = moveX < 0 ? 1 : 2;
        } else {
          e.facingDir = moveY < 0 ? 3 : 0;
        }

        if (e.kind === 'golem' && dist < 240) {
          const stepNum = Math.floor(e.walkTimer / Math.PI);
          if (stepNum > e.lastStompStep) {
            e.lastStompStep = stepNum;
            const falloff = Math.max(0.35, 1 - dist / 260);
            cameraShake = Math.max(cameraShake, 1.9 * falloff);
            stompPoints.push({ x: e.x, y: e.y + 6 });
          }
        }
      } else {
        e.lastStompStep = Math.floor(e.walkTimer / Math.PI);
      }

      const nextX = e.x + (moveX + e.vx) * dt;
      const nextY = e.y + (moveY + e.vy) * dt;
      if (nextX <= minX || nextX >= maxX) e.patrolAngle = Math.PI - e.patrolAngle;
      if (nextY <= minY || nextY >= maxY) e.patrolAngle = -e.patrolAngle;
      e.x = Math.max(minX, Math.min(maxX, nextX));
      e.y = Math.max(minY, Math.min(maxY, nextY));

      // Fair Telegraph + Contact damage to player (enemy winds up 0.36s in strike range before hitting)
      if (e.stunTimer <= 0 && this.playerInvulnTimer <= 0 && dist < 28) {
        e.telegraphTimer = (e.telegraphTimer ?? 0) + dt;
        if (e.telegraphTimer >= MINE_CONFIG.ENEMY_TELEGRAPH_DURATION && dist < 24) {
          const reducedDamage = Math.max(1, Math.round(e.damage - equipmentDefense * 0.45));
          this.hp = Math.max(0, this.hp - reducedDamage);
          playerDamaged = reducedDamage;
          playerKnockbackX = (dx / dist) * 28;
          playerKnockbackY = (dy / dist) * 28;
          this.playerInvulnTimer = 1.05;
          e.telegraphTimer = 0;
          cameraShake = Math.max(cameraShake, e.kind === 'golem' ? 4.8 : 3.2);
        }
      } else {
        e.telegraphTimer = Math.max(0, (e.telegraphTimer ?? 0) - dt * 2);
      }
    }

    // 5. Tick Floor 5 Elite Golem expanding seismic shockwaves
    for (let i = this.floorState.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.floorState.shockwaves[i];
      sw.timer -= dt;
      const progress = Math.max(0, Math.min(1, 1 - sw.timer / Math.max(0.01, sw.duration)));
      sw.radius = 14 + (sw.maxRadius - 14) * progress;

      if (!sw.hitPlayer && this.playerInvulnTimer <= 0) {
        const dx = playerX - sw.x;
        const dy = playerY - sw.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        if (Math.abs(dist - sw.radius) <= 20 && dist <= sw.maxRadius + 8) {
          sw.hitPlayer = true;
          const reducedDamage = Math.max(4, Math.round(sw.damage - equipmentDefense * 0.45));
          this.hp = Math.max(0, this.hp - reducedDamage);
          playerDamaged = Math.max(playerDamaged, reducedDamage);
          playerKnockbackX = (dx / dist) * 42;
          playerKnockbackY = (dy / dist) * 42;
          this.playerInvulnTimer = 1.1;
          cameraShake = Math.max(cameraShake, 7.2);
        }
      }

      if (sw.timer <= 0) {
        this.floorState.shockwaves.splice(i, 1);
      }
    }

    return {
      playerDamaged,
      playerDefeated: this.hp <= 0,
      playerKnockbackX,
      playerKnockbackY,
      cameraShake,
      stompPoints,
      bombExplosions,
      projectileHits,
      collectedDrops,
    };
  }
}
