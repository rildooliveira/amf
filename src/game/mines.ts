import { Direction, WORLD } from './config';
import type { ItemId } from './farming';

export type MineEnemyKind = 'slime' | 'bat' | 'skeleton' | 'golem';

export type MineRockKind = 'stone' | 'copper' | 'iron' | 'gold' | 'quartz' | 'emerald' | 'card11';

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
  style?: 'sword' | 'hammer';
}

export interface MineFloorState {
  floor: number; // 1..10
  initialRockCount: number;
  rocksBrokenCount: number;
  rocks: MineRockEntity[];
  enemies: MineEnemyEntity[];
  bombs: ActiveMineBomb[];
  projectiles: MistProjectileEntity[];
  drops: MineDropEntity[];
  downLadder: { col: number; row: number; x: number; y: number } | null;
  upLadder: { x: number; y: number; radius: number };
  elevatorZone: { x: number; y: number; radius: number } | null;
  vaultZone: { x: number; y: number; radius: number; opened: boolean } | null;
}

export interface SwordSwingOutcome {
  hitCount: number;
  critCount: number;
  stunnedCount?: number;
  defeated: Array<{
    kind: MineEnemyKind;
    xp: number;
    dropItem: ItemId;
    bonusGold: number;
    x: number;
    y: number;
  }>;
}

export interface RockStrikeOutcome {
  hit: boolean;
  broken: boolean;
  x: number;
  y: number;
  dropItem: ItemId | null;
  dropQty: number;
  revealedLadder: boolean;
  foundCard11: boolean;
  miningXp: number;
}

export const MINE_CONFIG = {
  MAX_FLOOR: 10,
  MAX_HP: 100,
  SWING_COOLDOWN: 0.34,
  PICKAXE_ENERGY_BASE: 3,
} as const;

export const ELEVATOR_CHECKPOINTS: readonly number[] = [1, 3, 5, 7, 9];

/**
 * Procedural Municipal Catacombs / Mines System (Floors 1 to 10).
 * Manages floor generation, mineable ore rocks, real-time sword combat,
 * 3 themed enemies, HP/damage/invulnerability, Floor 5 & 10 Elevator unlock,
 * Card #11 (Floor 5) and Card #12 Vault (Floor 10).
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

  private nextEntityId = 1;

  public reset(): void {
    this.hp = MINE_CONFIG.MAX_HP;
    this.maxHp = MINE_CONFIG.MAX_HP;
    this.currentFloor = 1;
    this.unlockedElevatorFloors = new Set<number>([1]);
    this.floorState = null;
    this.activeSlash = null;
    this.playerInvulnTimer = 0;
    this.swingCooldown = 0;
    this.nextEntityId = 1;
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
      if (ELEVATOR_CHECKPOINTS.includes(f)) valid.add(f);
      if (f === 10) {
        valid.add(3);
        valid.add(5);
        valid.add(7);
        valid.add(9);
      }
    }
    this.unlockedElevatorFloors = valid;
  }

  /**
   * Generates a clean, walkable procedural chamber for Floors 1..10.
   * Unlocks elevator checkpoints every 2 floors (1, 3, 5, 7, 9).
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
    for (const cp of ELEVATOR_CHECKPOINTS) {
      if (clamped >= cp && !this.unlockedElevatorFloors.has(cp)) {
        this.unlockedElevatorFloors.add(cp);
        newlyUnlockedElevator = cp;
      }
    }

    const T = WORLD.TILE_SIZE;
    const rocks: MineRockEntity[] = [];
    const enemies: MineEnemyEntity[] = [];
    const occupied = new Set<string>();

    // Keep entrance area (cols 12..17, rows 3..6) clear for player spawn + ladders + elevator
    for (let r = 3; r <= 6; r++) {
      for (let c = 12; c <= 17; c++) {
        occupied.add(`${c},${r}`);
      }
    }

    // Deterministic seeded RNG per floor + day
    let s = (clamped * 7919 + daySeed * 104729 + 1337) >>> 0;
    const rand = (): number => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    // Floor 5 Special: Glowing Card #11 rock in eastern alcove if not yet collected
    if (clamped === 5 && !card11Collected) {
      const c11 = 22;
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

    // Floor 10 Special: Ancient Vault chamber center-south for Card #12
    const vaultZone =
      clamped === 10
        ? {
            x: 15 * T,
            y: 12 * T + 16,
            radius: 46,
            opened: card12Collected,
          }
        : null;

    if (vaultZone) {
      for (let r = 10; r <= 14; r++) {
        for (let c = 13; c <= 17; c++) {
          occupied.add(`${c},${r}`);
        }
      }
    }

    // Generate 18..26 mineable rocks inside playable chamber (cols 5..24, rows 5..15)
    const rockCount = clamped === 10 ? 16 : 20 + Math.floor(rand() * 7);
    for (let i = 0; i < rockCount * 3 && rocks.length < rockCount; i++) {
      const col = 5 + Math.floor(rand() * 20);
      const row = 5 + Math.floor(rand() * 11);
      const key = `${col},${row}`;
      if (occupied.has(key)) continue;
      occupied.add(key);

      const roll = rand();
      let kind: MineRockKind = 'stone';
      if (clamped <= 3) {
        // Floors 1-3: Stone + Copper Ore
        kind = roll < 0.56 ? 'copper' : 'stone';
      } else if (clamped <= 6) {
        // Floors 4-6: Iron Ore + Stone/Quartz
        if (roll < 0.56) kind = 'iron';
        else if (roll < 0.7) kind = 'quartz';
        else if (roll < 0.82) kind = 'copper';
        else kind = 'stone';
      } else if (clamped <= 8) {
        // Floors 7-8: Gold Ore + Iron + Stone
        if (roll < 0.56) kind = 'gold';
        else if (roll < 0.78) kind = 'iron';
        else kind = 'stone';
      } else {
        // Floors 9-10: Mist Crystal + Gold + rare ancient relics on break
        if (roll < 0.58) kind = 'emerald';
        else if (roll < 0.8) kind = 'gold';
        else kind = 'stone';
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

    // Guarantee a hidden ladder under one of the rocks (or at 50% broken!) on floors 1..9
    let downLadder: MineFloorState['downLadder'] = null;
    if (clamped < MINE_CONFIG.MAX_FLOOR) {
      const normalRocks = rocks.filter((r) => r.kind !== 'card11');
      if (normalRocks.length > 0) {
        const chosen = normalRocks[Math.floor(rand() * Math.min(8, normalRocks.length))];
        chosen.hasLadder = true;
      } else {
        downLadder = { col: 15, row: 14, x: 15 * T + 16, y: 14 * T + 16 };
      }
    }

    // Spawn 2..4 patrolling Crystal Slimes starting from Floor 2 (stronger on deeper floors),
    // plus occasional classic catacomb guardians on deeper floors
    const crystalSlimeCount = clamped >= 2 ? Math.min(4, 2 + Math.floor((clamped - 2) / 3)) : 0;
    const extraGuardianCount = clamped >= 5 ? 1 : 0;
    const totalEnemies = crystalSlimeCount + extraGuardianCount;

    for (let i = 0; i < totalEnemies * 4 && enemies.length < totalEnemies; i++) {
      const col = 6 + Math.floor(rand() * 18);
      const row = 7 + Math.floor(rand() * 9);
      const key = `${col},${row}`;
      if (occupied.has(key)) continue;
      occupied.add(key);

      let kind: MineEnemyKind = 'slime';
      if (enemies.length >= crystalSlimeCount) {
        const eRoll = rand();
        kind = clamped >= 7 && eRoll < 0.5 ? 'golem' : clamped >= 5 && eRoll < 0.8 ? 'skeleton' : 'bat';
      }

      const hpScale = 1 + Math.max(0, clamped - 2) * 0.14;
      const spec =
        kind === 'golem'
          ? { hp: Math.round(72 * hpScale), speed: 34, dmg: 16, xp: 60 }
          : kind === 'skeleton'
          ? { hp: Math.round(52 * hpScale), speed: 56, dmg: 14, xp: 48 }
          : kind === 'bat'
          ? { hp: Math.round(36 * hpScale), speed: 74, dmg: 11, xp: 32 }
          : // Crystal Slime: tuned so base pickaxe/axe defeats it in ~3 strikes, scaling on deeper floors
            {
              hp: Math.round(36 * hpScale),
              speed: 42 + Math.min(20, (clamped - 2) * 2.5),
              dmg: 9 + Math.floor((clamped - 1) * 1.4),
              xp: 26 + clamped * 4,
            };

      enemies.push({
        id: this.nextEntityId++,
        kind,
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
      });
    }

    this.floorState = {
      floor: clamped,
      initialRockCount: rocks.length,
      rocksBrokenCount: 0,
      rocks,
      enemies,
      bombs: [],
      projectiles: [],
      drops: [],
      downLadder,
      upLadder: { x: 14 * T + 16, y: 4 * T + 16, radius: 36 },
      elevatorZone:
        ELEVATOR_CHECKPOINTS.includes(clamped) || clamped === 10
          ? { x: 17 * T + 16, y: 4 * T + 16, radius: 38 }
          : null,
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
    equipmentAttackBonus = 0
  ): SwordSwingOutcome | null {
    if (!this.floorState || this.swingCooldown > 0) return null;
    this.swingCooldown = MINE_CONFIG.SWING_COOLDOWN;

    const range = 48;
    const offset = {
      north: { x: 0, y: -24 },
      south: { x: 0, y: 20 },
      east: { x: 26, y: -2 },
      west: { x: -26, y: -2 },
    }[facing];

    const cx = px + offset.x;
    const cy = py + offset.y;

    const critChance = Math.min(0.65, 0.1 + dexterity * 0.03 + (hasScoutProf ? 0.15 : 0));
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
        const dmg = isCrit ? Math.round(baseDmg * 1.75) : baseDmg;
        e.hp -= dmg;
        e.hitFlash = 0.22;
        e.invulnTimer = 0.24;
        hitCount += 1;
        if (isCrit) critCount += 1;

        // Knockback away from player
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 185;
        e.vy = (dy / mag) * 185;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          const drop = this.getEnemyDrop(e.kind);
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: drop.dropItem,
            bonusGold: drop.bonusGold,
            x: e.x,
            y: e.y,
          });
        }
      }
    }

    this.activeSlash = {
      x: cx,
      y: cy,
      facing,
      timer: 0.18,
      duration: 0.18,
      isCrit: critCount > 0,
    };

    return { hitCount, critCount, defeated };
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
        const arcaneBonus = toolKind === 'pickaxe' && toolLevel >= 4 && e.kind === 'slime' ? 2 : 1;
        const dmg = baseDmg * arcaneBonus;
        e.hp -= dmg;
        e.hitFlash = 0.24;
        e.invulnTimer = 0.24;
        hitCount += 1;

        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 200;
        e.vy = (dy / mag) * 200;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          const drop = this.getEnemyDrop(e.kind);
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: drop.dropItem,
            bonusGold: drop.bonusGold,
            x: e.x,
            y: e.y,
          });
        }
      }
    }

    if (hitCount === 0) return null;
    this.swingCooldown = 0.3;
    this.activeSlash = {
      x: cx,
      y: cy,
      facing,
      timer: 0.16,
      duration: 0.16,
      isCrit: toolKind === 'pickaxe' && toolLevel >= 4,
    };
    return { hitCount, critCount: toolKind === 'pickaxe' && toolLevel >= 4 ? hitCount : 0, defeated };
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
    this.swingCooldown = 0.44;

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
        const dmg = isCrit ? Math.round(baseDmg * 1.75) : baseDmg;
        e.hp -= dmg;
        e.hitFlash = 0.25;
        e.invulnTimer = 0.25;
        e.stunTimer = Math.max(e.stunTimer, e.kind === 'golem' || e.kind === 'skeleton' ? 1.5 : 0.9);
        hitCount += 1;
        stunnedCount += 1;
        if (isCrit) critCount += 1;

        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 215;
        e.vy = (dy / mag) * 215;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          const drop = this.getEnemyDrop(e.kind);
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: drop.dropItem,
            bonusGold: drop.bonusGold,
            x: e.x,
            y: e.y,
          });
        }
      }
    }

    this.activeSlash = {
      x: cx,
      y: cy,
      facing,
      timer: 0.24,
      duration: 0.24,
      isCrit: true,
      style: 'hammer',
    };

    return { hitCount, critCount, stunnedCount, defeated };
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
    this.swingCooldown = 0.28;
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

  private getEnemyDrop(kind: MineEnemyKind): { dropItem: ItemId; bonusGold: number } {
    const dropItem: ItemId =
      kind === 'slime'
        ? this.currentFloor >= 7 || Math.random() < 0.55
          ? 'emerald_crystal'
          : this.currentFloor >= 4
          ? 'iron_ore'
          : 'copper_ore'
        : kind === 'golem'
        ? this.currentFloor >= 6
          ? 'emerald_crystal'
          : 'gold_ore'
        : kind === 'skeleton'
        ? 'ancient_bone'
        : 'shadow_wing';
    const bonusGold =
      kind === 'golem'
        ? 35 + this.currentFloor * 5
        : kind === 'skeleton'
        ? 25 + this.currentFloor * 4
        : 14 + this.currentFloor * 3;
    return { dropItem, bonusGold };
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
      const reachedHalfway =
        this.floorState.initialRockCount > 0 &&
        this.floorState.rocksBrokenCount >= Math.ceil(this.floorState.initialRockCount * 0.5);
      if (
        this.currentFloor < MINE_CONFIG.MAX_FLOOR &&
        !this.floorState.downLadder &&
        (rock.hasLadder || reachedHalfway || this.floorState.rocks.length <= 2)
      ) {
        this.floorState.downLadder = {
          col: rock.col,
          row: rock.row,
          x: rock.x,
          y: rock.y,
        };
        revealedLadder = true;
      }
    }

    let dropItem: ItemId = 'stone';
    let dropQty = 1;
    let foundCard11 = false;

    if (rock.kind === 'card11') {
      foundCard11 = true;
      dropItem = 'iron_ore';
      dropQty = 2;
    } else if (this.currentFloor >= 9 && Math.random() < 0.18) {
      // Floors 9-10 rare ancient relics!
      dropItem = Math.random() < 0.55 ? 'relic_fossil_bruma' : 'relic_sol_antigo';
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
        this.currentFloor >= 9
          ? 'emerald_crystal'
          : this.currentFloor >= 7
          ? 'gold_ore'
          : this.currentFloor >= 4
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
          ? 42
          : rock.kind === 'emerald' || rock.kind === 'gold'
          ? 28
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
    let bestDist = 42;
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
    const power =
      pickaxeLevel >= 4
        ? 99 // Picareta Arcana breaks any Gold/Crystal/large stone in 1 blow!
        : 1 + Math.floor(strength / 3) + Math.max(0, pickaxeLevel - 1);
    rock.hp -= power;
    rock.hitFlash = 0.2;

    if (rock.hp > 0) {
      return {
        hit: true,
        broken: false,
        x: rock.x,
        y: rock.y,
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
      dropItem: resolved.dropItem,
      dropQty: resolved.dropQty,
      revealedLadder: resolved.revealedLadder,
      foundCard11: resolved.foundCard11,
      miningXp: resolved.miningXp,
    };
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
    }>;
    projectileHits: Array<{ x: number; y: number; defeated: boolean; xp: number }>;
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
    }> = [];
    const projectileHits: Array<{ x: number; y: number; defeated: boolean; xp: number }> = [];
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
            e.hp -= 65;
            e.hitFlash = 0.28;
            e.stunTimer = Math.max(e.stunTimer, 0.8);
            const mag = Math.max(1, d);
            e.vx = ((e.x - b.x) / mag) * 240;
            e.vy = ((e.y - b.y) / mag) * 240;
            if (e.hp <= 0) {
              this.floorState.enemies.splice(ei, 1);
              combatXp += e.xpReward;
              const drop = this.getEnemyDrop(e.kind);
              this.spawnDrop(e.x, e.y, drop.dropItem, 1, drop.bonusGold);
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
        if (Math.hypot(e.x - p.x, e.y - p.y) <= 22) {
          e.hp -= p.damage;
          e.hitFlash = 0.22;
          const mag = Math.max(1, Math.hypot(p.vx, p.vy));
          e.vx = (p.vx / mag) * 140;
          e.vy = (p.vy / mag) * 140;
          hit = true;
          if (e.hp <= 0) {
            this.floorState.enemies.splice(ei, 1);
            const drop = this.getEnemyDrop(e.kind);
            this.spawnDrop(e.x, e.y, drop.dropItem, 1, drop.bonusGold);
            projectileHits.push({ x: e.x, y: e.y, defeated: true, xp: e.xpReward });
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
          if (dist < 280) {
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

      // Contact damage to player (1.0s invulnerability + smooth knockback away from enemy)
      if (e.stunTimer <= 0 && this.playerInvulnTimer <= 0 && dist < 22) {
        const reducedDamage = Math.max(1, Math.round(e.damage - equipmentDefense * 0.45));
        this.hp = Math.max(0, this.hp - reducedDamage);
        playerDamaged = reducedDamage;
        playerKnockbackX = (dx / dist) * 28;
        playerKnockbackY = (dy / dist) * 28;
        this.playerInvulnTimer = 1.0;
        cameraShake = Math.max(cameraShake, e.kind === 'golem' ? 4.8 : 3.2);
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
