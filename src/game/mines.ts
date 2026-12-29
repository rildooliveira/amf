import { Direction, Language, MineBossSnapshot, MineObjectiveSnapshot, WORLD } from './config';
import type { ItemId } from './farming';

export type MineEnemyKind =
  | 'slime'
  | 'bat'
  | 'skeleton'
  | 'golem'
  | 'iron_beetle'
  | 'ember_wraith'
  | 'magma_slime'
  | 'cave_spider'
  | 'slate_gargoyle'
  | 'obsidian_knight'
  | 'mist_herald'
  | 'boss_ember_golem'
  | 'boss_obsidian_sentinel'
  | 'boss_mist_sovereign';

export type MineRockKind =
  | 'stone'
  | 'copper'
  | 'iron'
  | 'gold'
  | 'quartz'
  | 'emerald'
  | 'obsidian'
  | 'card11';

export type MineBiomeId = 'stone_iron' | 'magma_basalt' | 'obsidian_mist';

export interface MineBiomeInfo {
  id: MineBiomeId;
  minFloor: number;
  maxFloor: number;
  names: Record<Language, string>;
  accentColor: string;
}

export const MINE_BIOMES: Record<MineBiomeId, MineBiomeInfo> = {
  stone_iron: {
    id: 'stone_iron',
    minFloor: 1,
    maxFloor: 10,
    names: { 'pt-BR': 'Pedra & Ferro', en: 'Stone & Iron' },
    accentColor: '#94A3B8',
  },
  magma_basalt: {
    id: 'magma_basalt',
    minFloor: 11,
    maxFloor: 20,
    names: { 'pt-BR': 'Magma & Basalto', en: 'Magma & Basalt' },
    accentColor: '#F97316',
  },
  obsidian_mist: {
    id: 'obsidian_mist',
    minFloor: 21,
    maxFloor: 30,
    names: { 'pt-BR': 'Obsidiana & Bruma', en: 'Obsidian & Mist' },
    accentColor: '#A855F7',
  },
};

export function getMineBiomeForFloor(floor: number): MineBiomeInfo {
  if (floor <= 10) return MINE_BIOMES.stone_iron;
  if (floor <= 20) return MINE_BIOMES.magma_basalt;
  return MINE_BIOMES.obsidian_mist;
}

export const BOSS_ELEVATOR_FLOORS: readonly number[] = [10, 20, 30];

export function isBossFloor(floor: number): boolean {
  return BOSS_ELEVATOR_FLOORS.includes(floor);
}

export function isBossEnemyKind(kind: MineEnemyKind): boolean {
  return (
    kind === 'boss_ember_golem' ||
    kind === 'boss_obsidian_sentinel' ||
    kind === 'boss_mist_sovereign'
  );
}

export interface MineEnemyCatalogEntry {
  kind: MineEnemyKind;
  assetKey: string;
  grid: '4x4' | '4x1';
  renderSize: number;
  isBoss?: boolean;
  bossFloor?: number;
  minFloor: number;
  maxFloor: number;
  names: Record<Language, string>;
  subtitle?: Record<Language, string>;
  auraColor: string;
}

export const MINE_ENEMY_CATALOG: Record<MineEnemyKind, MineEnemyCatalogEntry> = {
  slime: {
    kind: 'slime',
    assetKey: 'enemySlimeCristalSheet',
    grid: '4x4',
    renderSize: 48,
    minFloor: 1,
    maxFloor: 5,
    names: { 'pt-BR': 'Slime de Cristal', en: 'Crystal Slime' },
    auraColor: '#34D399',
  },
  bat: {
    kind: 'bat',
    assetKey: 'enemyMorcegoMinaSheet',
    grid: '4x4',
    renderSize: 52,
    minFloor: 2,
    maxFloor: 5,
    names: { 'pt-BR': 'Morcego Sombrio', en: 'Dark Bat' },
    auraColor: '#A855F7',
  },
  skeleton: {
    kind: 'skeleton',
    assetKey: 'enemySkeleton',
    grid: '4x4',
    renderSize: 48,
    minFloor: 3,
    maxFloor: 5,
    names: { 'pt-BR': 'Esqueleto Burocrata', en: 'Bureaucrat Skeleton' },
    auraColor: '#CBD5E1',
  },
  golem: {
    kind: 'golem',
    assetKey: 'enemyGolemPedraMinaSheet',
    grid: '4x4',
    renderSize: 70,
    minFloor: 4,
    maxFloor: 5,
    names: { 'pt-BR': 'Golem de Pedra', en: 'Stone Golem' },
    auraColor: '#F59E0B',
  },
  iron_beetle: {
    kind: 'iron_beetle',
    assetKey: 'enemyBesouroFerroSheet',
    grid: '4x1',
    renderSize: 56,
    minFloor: 6,
    maxFloor: 10,
    names: { 'pt-BR': 'Besouro de Ferro', en: 'Iron Beetle' },
    auraColor: '#94A3B8',
  },
  ember_wraith: {
    kind: 'ember_wraith',
    assetKey: 'enemyEspectroBrasaSheet',
    grid: '4x1',
    renderSize: 60,
    minFloor: 6,
    maxFloor: 12,
    names: { 'pt-BR': 'Espectro de Brasa', en: 'Ember Wraith' },
    auraColor: '#FB923C',
  },
  magma_slime: {
    kind: 'magma_slime',
    assetKey: 'enemySlimeMagmaSheet',
    grid: '4x1',
    renderSize: 56,
    minFloor: 8,
    maxFloor: 15,
    names: { 'pt-BR': 'Slime de Magma', en: 'Magma Slime' },
    auraColor: '#F97316',
  },
  cave_spider: {
    kind: 'cave_spider',
    assetKey: 'enemyAranhaCavernaSheet',
    grid: '4x1',
    renderSize: 58,
    minFloor: 11,
    maxFloor: 18,
    names: { 'pt-BR': 'Aranha das Cavernas', en: 'Cave Spider' },
    auraColor: '#EF4444',
  },
  slate_gargoyle: {
    kind: 'slate_gargoyle',
    assetKey: 'enemyGargulaArdosiaSheet',
    grid: '4x1',
    renderSize: 64,
    minFloor: 15,
    maxFloor: 22,
    names: { 'pt-BR': 'Gárgula de Ardósia', en: 'Slate Gargoyle' },
    auraColor: '#64748B',
  },
  obsidian_knight: {
    kind: 'obsidian_knight',
    assetKey: 'enemyCavaleiroObsidianaSheet',
    grid: '4x1',
    renderSize: 68,
    minFloor: 18,
    maxFloor: 26,
    names: { 'pt-BR': 'Cavaleiro de Obsidiana', en: 'Obsidian Knight' },
    auraColor: '#A855F7',
  },
  mist_herald: {
    kind: 'mist_herald',
    assetKey: 'enemyArautoBrumaSheet',
    grid: '4x1',
    renderSize: 66,
    minFloor: 22,
    maxFloor: 29,
    names: { 'pt-BR': 'Arauto da Bruma', en: 'Mist Herald' },
    auraColor: '#2DD4BF',
  },
  boss_ember_golem: {
    kind: 'boss_ember_golem',
    assetKey: 'bossAndar10ForjaSheet',
    grid: '4x1',
    renderSize: 102,
    isBoss: true,
    bossFloor: 10,
    minFloor: 10,
    maxFloor: 10,
    names: { 'pt-BR': 'Golem de Brasa', en: 'Ember Golem' },
    subtitle: { 'pt-BR': 'Chefão do Andar 10 • Guardião da Forja', en: 'Floor 10 Boss • Forge Guardian' },
    auraColor: '#F97316',
  },
  boss_obsidian_sentinel: {
    kind: 'boss_obsidian_sentinel',
    assetKey: 'bossAndar20ObsidianaSheet',
    grid: '4x1',
    renderSize: 108,
    isBoss: true,
    bossFloor: 20,
    minFloor: 20,
    maxFloor: 20,
    names: { 'pt-BR': 'Sentinela de Obsidiana', en: 'Obsidian Sentinel' },
    subtitle: { 'pt-BR': 'Chefão do Andar 20 • Colosso do Basalto', en: 'Floor 20 Boss • Basalt Colossus' },
    auraColor: '#C084FC',
  },
  boss_mist_sovereign: {
    kind: 'boss_mist_sovereign',
    assetKey: 'bossAndar30CoracaoBrumaSheet',
    grid: '4x1',
    renderSize: 114,
    isBoss: true,
    bossFloor: 30,
    minFloor: 30,
    maxFloor: 30,
    names: { 'pt-BR': 'Soberano da Bruma', en: 'Mist Sovereign' },
    subtitle: { 'pt-BR': 'Chefão Final do Andar 30 • Coração da Bruma', en: 'Floor 30 Final Boss • Heart of the Mist' },
    auraColor: '#2DD4BF',
  },
};

export function getBossEntryForFloor(floor: number): MineEnemyCatalogEntry | null {
  if (floor === 10) return MINE_ENEMY_CATALOG.boss_ember_golem;
  if (floor === 20) return MINE_ENEMY_CATALOG.boss_obsidian_sentinel;
  if (floor === 30) return MINE_ENEMY_CATALOG.boss_mist_sovereign;
  return null;
}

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
  isBoss?: boolean;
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
  stunImmunityTimer?: number;
  telegraphTimer?: number;
  defense?: number; // 0..0.5 damage reduction fraction
  shockwaveCooldown?: number;
  shockwaveChargeTimer?: number;
  shockwaveChargeMax?: number;
  shockwaveDamage?: number;
  shockwaveMaxRadius?: number;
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
  color?: string;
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
  floor: number; // 1..30
  biome: MineBiomeId;
  initialRockCount: number;
  rocksBrokenCount: number;
  copperMinedCount: number;
  obsidianMinedCount: number;
  batsDefeatedCount: number;
  golemsDefeatedCount: number;
  enemiesDefeatedCount: number;
  bossDefeatedOnThisRun: boolean;
  targetKills: number;
  targetRocks: number;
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
  brokenElevatorZone: { x: number; y: number; radius: number; floor: number; canRepair: boolean } | null;
  vaultZone: { x: number; y: number; radius: number; opened: boolean } | null;
}

export interface SwordSwingOutcome {
  hitCount: number;
  critCount: number;
  stunnedCount?: number;
  objectiveCompletedNow?: boolean;
  bossDefeatedFloor?: number | null;
  defeated: Array<{
    kind: MineEnemyKind;
    xp: number;
    dropItem: ItemId;
    dropQty: number;
    bonusGold: number;
    bonusFlowerItem?: ItemId;
    isBoss?: boolean;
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
  MAX_FLOOR: 30,
  MAX_HP: 100,
  SWING_COOLDOWN: 0.45,
  TOOL_STRIKE_COOLDOWN: 0.6,
  ENEMY_INVULN_DURATION: 0.35,
  ENEMY_TELEGRAPH_DURATION: 0.36,
  PICKAXE_ENERGY_BASE: 3,
} as const;

export const ELEVATOR_CHECKPOINTS: readonly number[] = [1, 2, 3, 4, 5, 10, 20, 30];

/**
 * Procedural Municipal Catacombs / Mines System (Floors 1 to 30).
 * Manages 3 visual biomes (Stone/Iron, Magma/Basalt, Obsidian/Mist), 10 new enemy sheets,
 * Floor 10/20/30 Boss chambers with Boss-gated repairable elevators, mineable ore veins (including Obsidian),
 * real-time combat, fair cooldowns & enemy hit/telegraph windows.
 */
export class MinesSystem {
  public hp: number = MINE_CONFIG.MAX_HP;
  public maxHp: number = MINE_CONFIG.MAX_HP;
  public currentFloor = 1;
  public unlockedElevatorFloors = new Set<number>([1]);
  public defeatedBossFloors = new Set<number>();
  public repairedElevatorFloors = new Set<number>();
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
    this.defeatedBossFloors = new Set<number>();
    this.repairedElevatorFloors = new Set<number>();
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

  public getDefeatedBossFloors(): number[] {
    return Array.from(this.defeatedBossFloors).sort((a, b) => a - b);
  }

  public getRepairedElevatorFloors(): number[] {
    return Array.from(this.repairedElevatorFloors).sort((a, b) => a - b);
  }

  public isBossDefeatedOnFloor(floor: number): boolean {
    return this.defeatedBossFloors.has(floor);
  }

  public isElevatorRepairedOnFloor(floor: number): boolean {
    return this.repairedElevatorFloors.has(floor);
  }

  /** Repairs the broken elevator on Floors 10, 20, or 30 strictly after defeating that floor's Boss */
  public repairElevatorAtFloor(floor: number): boolean {
    if (!isBossFloor(floor)) return false;
    if (!this.defeatedBossFloors.has(floor)) return false;
    if (this.repairedElevatorFloors.has(floor)) return false;
    this.repairedElevatorFloors.add(floor);
    this.unlockedElevatorFloors.add(floor);
    if (this.floorState && this.floorState.floor === floor) {
      const T = WORLD.TILE_SIZE;
      this.floorState.brokenElevatorZone = null;
      this.floorState.elevatorZone = { x: 17 * T + 16, y: 4 * T + 16, radius: 44 };
    }
    return true;
  }

  public getActiveBossSnapshot(): MineBossSnapshot | null {
    const fl = this.floorState;
    if (!fl) return null;
    const boss = fl.enemies.find((e) => e.isBoss && e.hp > 0);
    if (!boss) return null;
    const cat = MINE_ENEMY_CATALOG[boss.kind];
    return {
      floor: fl.floor,
      kind: boss.kind,
      name: cat.names,
      subtitle: cat.subtitle ?? {
        'pt-BR': `Chefão do Andar ${fl.floor}`,
        en: `Floor ${fl.floor} Boss`,
      },
      hp: Math.max(0, Math.round(boss.hp)),
      maxHp: Math.max(1, Math.round(boss.maxHp)),
      accentColor: cat.auraColor,
    };
  }

  public restoreState(
    hp: number,
    elevatorFloors: number[],
    defeatedBossFloors: number[] = [],
    repairedElevatorFloors: number[] = []
  ): void {
    this.hp = Math.max(10, Math.min(this.maxHp, Math.round(hp)));
    const validBosses = new Set<number>();
    for (const bf of defeatedBossFloors) {
      const rounded = Math.round(bf);
      if (isBossFloor(rounded)) validBosses.add(rounded);
    }
    const validRepaired = new Set<number>();
    for (const rf of repairedElevatorFloors) {
      const rounded = Math.round(rf);
      if (isBossFloor(rounded) && validBosses.has(rounded)) validRepaired.add(rounded);
    }
    this.defeatedBossFloors = validBosses;
    this.repairedElevatorFloors = validRepaired;

    const valid = new Set<number>([1]);
    for (const f of elevatorFloors) {
      const clamped = Math.max(1, Math.min(MINE_CONFIG.MAX_FLOOR, Math.round(f)));
      if (!ELEVATOR_CHECKPOINTS.includes(clamped)) continue;
      // Boss elevator stops (10, 20, 30) are strictly locked unless repaired!
      if (isBossFloor(clamped) && !validRepaired.has(clamped)) continue;
      valid.add(clamped);
    }
    for (const rf of validRepaired) {
      valid.add(rf);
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
    const biome = getMineBiomeForFloor(fl.floor);

    if (fl.floor === 1) {
      return {
        floor: 1,
        title: {
          'pt-BR': 'Andar 1 (Pedra & Ferro): Minere 4 veios de Cobre para revelar a escada',
          en: 'Floor 1 (Stone & Iron): Mine 4 Copper veins to reveal the stairs',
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
          'pt-BR': 'Andar 2: Derrote 2 Morcegos e acione a Runa da Caverna',
          en: 'Floor 2: Defeat 2 Dark Bats & activate the Cavern Rune',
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
          'pt-BR': 'Andar 3: Acione as 2 Alavancas Seladas da galeria',
          en: 'Floor 3: Activate both Sealed Levers in the cavern',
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
          'pt-BR': 'Andar 4: Derrote o Golem de Pedra Guardião para abrir o 5º andar',
          en: 'Floor 4: Defeat the Guardian Stone Golem to unseal Floor 5',
        },
        progress: Math.min(1, fl.golemsDefeatedCount),
        target: 1,
        completed: fl.objectiveCompleted,
        isFinalFloor: false,
      };
    }
    if (fl.floor === 5) {
      return {
        floor: 5,
        title: {
          'pt-BR': 'Andar 5: Derrote o Golem Elite para descer às Galerias Profundas (Andar 6+)',
          en: 'Floor 5: Defeat the Elite Golem to descend into the Deep Galleries (Floor 6+)',
        },
        progress: Math.min(1, fl.golemsDefeatedCount),
        target: 1,
        completed: fl.objectiveCompleted,
        isFinalFloor: false,
      };
    }

    if (isBossFloor(fl.floor)) {
      const bossEntry = getBossEntryForFloor(fl.floor)!;
      const bossDefeated = this.defeatedBossFloors.has(fl.floor);
      const elevRepaired = this.repairedElevatorFloors.has(fl.floor);
      const isFinal = fl.floor === MINE_CONFIG.MAX_FLOOR;

      if (!bossDefeated) {
        return {
          floor: fl.floor,
          title: {
            'pt-BR': `CHEFÃO DO ANDAR ${fl.floor}: Derrote ${bossEntry.names['pt-BR']} para liberar o conserto do Elevador!`,
            en: `FLOOR ${fl.floor} BOSS: Defeat ${bossEntry.names.en} to unlock Elevator Repair!`,
          },
          progress: 0,
          target: 1,
          completed: false,
          isFinalFloor: isFinal,
        };
      }
      if (!elevRepaired) {
        return {
          floor: fl.floor,
          title: {
            'pt-BR': `Andar ${fl.floor}: Chefão derrotado! Conserte o Elevador [E] perto da entrada`,
            en: `Floor ${fl.floor}: Boss defeated! Repair the Elevator [E] near the entrance`,
          },
          progress: 1,
          target: 2,
          completed: false,
          isFinalFloor: isFinal,
        };
      }
      return {
        floor: fl.floor,
        title: {
          'pt-BR': isFinal
            ? `Andar 30 (${biome.names['pt-BR']}): Soberano da Bruma vencido & Elevador 30 restaurado!`
            : `Andar ${fl.floor} (${biome.names['pt-BR']}): Elevador consertado! Desça ao Andar ${fl.floor + 1}`,
          en: isFinal
            ? `Floor 30 (${biome.names.en}): Mist Sovereign defeated & Floor 30 Elevator restored!`
            : `Floor ${fl.floor} (${biome.names.en}): Elevator repaired! Descend to Floor ${fl.floor + 1}`,
        },
        progress: 2,
        target: 2,
        completed: true,
        isFinalFloor: isFinal,
      };
    }

    // Floors 6..9, 11..19, 21..29
    const hasRune = fl.mechanisms.length > 0;
    const runeDone = hasRune && fl.mechanisms.every((m) => m.activated) ? 1 : 0;
    const killsDone = Math.min(fl.targetKills, fl.enemiesDefeatedCount);
    const totalTarget = fl.targetKills + (hasRune ? 1 : 0);

    if (hasRune) {
      return {
        floor: fl.floor,
        title: {
          'pt-BR': `Andar ${fl.floor} (${biome.names['pt-BR']}): Derrote ${fl.targetKills} guardiões e ative a Runa`,
          en: `Floor ${fl.floor} (${biome.names.en}): Defeat ${fl.targetKills} guardians & activate the Rune`,
        },
        progress: killsDone + runeDone,
        target: totalTarget,
        completed: fl.objectiveCompleted,
        isFinalFloor: false,
      };
    }

    return {
      floor: fl.floor,
      title: {
        'pt-BR': `Andar ${fl.floor} (${biome.names['pt-BR']}): Derrote ${fl.targetKills} inimigos para revelar a escada`,
        en: `Floor ${fl.floor} (${biome.names.en}): Defeat ${fl.targetKills} enemies to reveal the stairs`,
      },
      progress: killsDone,
      target: fl.targetKills,
      completed: fl.objectiveCompleted,
      isFinalFloor: false,
    };
  }

  public checkAndUnlockFloorExit(): boolean {
    const fl = this.floorState;
    if (!fl || fl.objectiveCompleted) return false;

    let done = false;
    if (fl.floor === 1) {
      done = fl.copperMinedCount >= 4;
    } else if (fl.floor === 2) {
      done = fl.batsDefeatedCount >= 2 && fl.mechanisms.every((m) => m.activated);
    } else if (fl.floor === 3) {
      done = fl.mechanisms.length > 0 && fl.mechanisms.every((m) => m.activated);
    } else if (fl.floor === 4 || fl.floor === 5) {
      done = fl.golemsDefeatedCount >= 1;
    } else if (isBossFloor(fl.floor)) {
      done = this.defeatedBossFloors.has(fl.floor);
    } else {
      const mechOk = fl.mechanisms.length === 0 || fl.mechanisms.every((m) => m.activated);
      done = fl.enemiesDefeatedCount >= fl.targetKills && mechOk;
    }

    if (!done) return false;
    fl.objectiveCompleted = true;
    const T = WORLD.TILE_SIZE;
    if (fl.floor < MINE_CONFIG.MAX_FLOOR && !fl.downLadder) {
      fl.downLadder = {
        col: 15,
        row: 14,
        x: 15 * T + 16,
        y: 14 * T + 16,
      };
    }
    // Automatically unlock next non-boss elevator checkpoint (Floors 2..5 only; 10/20/30 require boss defeat + repair!)
    const nextFloor = fl.floor + 1;
    if (
      nextFloor <= MINE_CONFIG.MAX_FLOOR &&
      ELEVATOR_CHECKPOINTS.includes(nextFloor) &&
      !isBossFloor(nextFloor)
    ) {
      this.unlockedElevatorFloors.add(nextFloor);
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

  private createScaledEnemySpec(
    kind: MineEnemyKind,
    floor: number,
    isElite = false
  ): {
    hp: number;
    speed: number;
    dmg: number;
    xp: number;
    defense: number;
    isBoss: boolean;
    shockwaveCooldown?: number;
    shockwaveDamage?: number;
    shockwaveMaxRadius?: number;
  } {
    // Legacy Floors 1..5 enemies
    if (kind === 'golem') {
      return isElite
        ? {
            hp: 290,
            speed: 40,
            dmg: 24,
            xp: 185,
            defense: 0.32,
            isBoss: false,
            shockwaveCooldown: 2.8,
            shockwaveDamage: 26,
            shockwaveMaxRadius: 115,
          }
        : { hp: 125, speed: 34, dmg: 16, xp: 85, defense: 0.15, isBoss: false };
    }
    if (kind === 'bat') {
      return {
        hp: 32 + floor * 5,
        speed: 82 + floor * 3,
        dmg: 10 + floor * 2,
        xp: 36 + floor * 4,
        defense: 0,
        isBoss: false,
      };
    }
    if (kind === 'slime') {
      return {
        hp: 30 + floor * 6,
        speed: 44 + floor * 3,
        dmg: 8 + floor * 2,
        xp: 26 + floor * 4,
        defense: 0,
        isBoss: false,
      };
    }
    if (kind === 'skeleton') {
      return {
        hp: 46 + floor * 7,
        speed: 56 + floor * 2,
        dmg: 12 + floor * 2,
        xp: 44 + floor * 5,
        defense: 0.08,
        isBoss: false,
      };
    }

    // 3 Decade Bosses (Floors 10, 20, 30)
    if (kind === 'boss_ember_golem') {
      return {
        hp: 480,
        speed: 44,
        dmg: 24,
        xp: 340,
        defense: 0.28,
        isBoss: true,
        shockwaveCooldown: 3.4,
        shockwaveDamage: 28,
        shockwaveMaxRadius: 130,
      };
    }
    if (kind === 'boss_obsidian_sentinel') {
      return {
        hp: 880,
        speed: 50,
        dmg: 34,
        xp: 580,
        defense: 0.34,
        isBoss: true,
        shockwaveCooldown: 3.0,
        shockwaveDamage: 38,
        shockwaveMaxRadius: 145,
      };
    }
    if (kind === 'boss_mist_sovereign') {
      return {
        hp: 1450,
        speed: 58,
        dmg: 46,
        xp: 980,
        defense: 0.38,
        isBoss: true,
        shockwaveCooldown: 2.6,
        shockwaveDamage: 48,
        shockwaveMaxRadius: 160,
      };
    }

    // 7 Regular Deep Enemies (Floors 6..29) — smooth progressive scaling per floor
    const depth = Math.max(0, floor - 6);
    switch (kind) {
      case 'iron_beetle':
        return {
          hp: Math.round(78 + depth * 12),
          speed: 52 + Math.min(18, depth * 1.5),
          dmg: Math.round(15 + depth * 1.4),
          xp: Math.round(52 + depth * 7),
          defense: 0.24,
          isBoss: false,
        };
      case 'ember_wraith':
        return {
          hp: Math.round(64 + depth * 10),
          speed: 78 + Math.min(24, depth * 1.8),
          dmg: Math.round(17 + depth * 1.5),
          xp: Math.round(58 + depth * 8),
          defense: 0.05,
          isBoss: false,
        };
      case 'magma_slime':
        return {
          hp: Math.round(86 + depth * 12),
          speed: 50 + Math.min(20, depth * 1.5),
          dmg: Math.round(18 + depth * 1.6),
          xp: Math.round(66 + depth * 8),
          defense: 0.12,
          isBoss: false,
        };
      case 'cave_spider':
        return {
          hp: Math.round(92 + depth * 11),
          speed: 92 + Math.min(26, depth * 1.6),
          dmg: Math.round(20 + depth * 1.6),
          xp: Math.round(78 + depth * 9),
          defense: 0.04,
          isBoss: false,
        };
      case 'slate_gargoyle':
        return {
          hp: Math.round(128 + depth * 13),
          speed: 74 + Math.min(22, depth * 1.4),
          dmg: Math.round(23 + depth * 1.7),
          xp: Math.round(102 + depth * 10),
          defense: 0.26,
          isBoss: false,
        };
      case 'obsidian_knight':
        return {
          hp: Math.round(165 + depth * 15),
          speed: 62 + Math.min(18, depth * 1.2),
          dmg: Math.round(26 + depth * 1.8),
          xp: Math.round(132 + depth * 11),
          defense: 0.32,
          isBoss: false,
        };
      case 'mist_herald':
      default:
        return {
          hp: Math.round(150 + depth * 14),
          speed: 86 + Math.min(24, depth * 1.5),
          dmg: Math.round(28 + depth * 1.9),
          xp: Math.round(158 + depth * 12),
          defense: 0.16,
          isBoss: false,
        };
    }
  }

  private getRegularPoolForFloor(floor: number): MineEnemyKind[] {
    const candidates: MineEnemyKind[] = [
      'iron_beetle',
      'ember_wraith',
      'magma_slime',
      'cave_spider',
      'slate_gargoyle',
      'obsidian_knight',
      'mist_herald',
    ];
    const matched = candidates.filter((k) => {
      const cat = MINE_ENEMY_CATALOG[k];
      return floor >= cat.minFloor && floor <= cat.maxFloor;
    });
    return matched.length > 0 ? matched : ['obsidian_knight', 'mist_herald'];
  }

  /**
   * Generates a clean, walkable procedural Mines chamber for Floors 1..30 with 3 visual biomes,
   * themed ores (including frequent Obsidian veins on Floors 11–30), 7 regular deep enemies,
   * Floor 10/20/30 Boss arenas, and Boss-gated repairable elevators.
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
    const biome = getMineBiomeForFloor(clamped);

    let newlyUnlockedElevator: number | null = null;
    // Only non-boss elevator checkpoints (1..5) auto-unlock on entry; Floors 10, 20, 30 require Boss defeat + repair!
    if (
      ELEVATOR_CHECKPOINTS.includes(clamped) &&
      !isBossFloor(clamped) &&
      !this.unlockedElevatorFloors.has(clamped)
    ) {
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
      occupied.add('21,10');
      mechanisms.push({
        id: 'floor2-rune',
        kind: 'rune',
        x: 21 * T + 16,
        y: 10 * T + 16,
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

    // Deep Rune floors (every 5th non-boss floor: 8, 13, 18, 23, 28) add an arcane cavern rune!
    if (clamped >= 6 && !isBossFloor(clamped) && clamped % 5 === 3) {
      const rCol = rand() > 0.5 ? 22 : 8;
      const rRow = 10;
      occupied.add(`${rCol},${rRow}`);
      mechanisms.push({
        id: `floor${clamped}-rune`,
        kind: 'rune',
        x: rCol * T + 16,
        y: rRow * T + 16,
        radius: 46,
        activated: false,
      });
    }

    // Floor 5 Special: Glowing Card #11 rock (if uncollected) + Ancient Vault (Card #12)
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

    if (vaultZone) {
      for (let r = 11; r <= 15; r++) {
        for (let c = 9; c <= 12; c++) occupied.add(`${c},${r}`);
      }
    }

    // Boss Chamber Elevator Logic (Floors 10, 20, 30):
    // Broken until Boss defeated + player repairs it! Non-boss checkpoint floors (1..5) have working elevator.
    // Intermediate floors (6..9, 11..19, 21..29) don't have an elevator platform (ascend via upLadder or push to the next Boss stop).
    const bossChamber = isBossFloor(clamped);
    let elevatorZone: { x: number; y: number; radius: number } | null = null;
    let brokenElevatorZone: {
      x: number;
      y: number;
      radius: number;
      floor: number;
      canRepair: boolean;
    } | null = null;

    if (bossChamber) {
      if (this.repairedElevatorFloors.has(clamped)) {
        elevatorZone = { x: 17 * T + 16, y: 4 * T + 16, radius: 44 };
      } else {
        brokenElevatorZone = {
          x: 17 * T + 16,
          y: 4 * T + 16,
          radius: 52,
          floor: clamped,
          canRepair: this.defeatedBossFloors.has(clamped),
        };
      }
      // Keep central boss arena clear (cols 11..19, rows 8..13)
      for (let r = 8; r <= 13; r++) {
        for (let c = 11; c <= 19; c++) {
          occupied.add(`${c},${r}`);
        }
      }
    } else if (clamped <= 5) {
      elevatorZone = { x: 17 * T + 16, y: 4 * T + 16, radius: 44 };
    }

    // Generate mineable rocks tailored to Floor 1..30 & Biome (Boss chambers keep fewer edge rocks for spacious combat)
    const rockCount = bossChamber ? 10 : clamped === 5 ? 18 : 19 + Math.floor(rand() * 6);
    let copperGuaranteed = 0;
    let obsidianGuaranteed = 0;
    const minObsidian = clamped >= 21 ? 8 : clamped >= 11 ? 6 : 0;

    for (let i = 0; i < rockCount * 4 && rocks.length < rockCount; i++) {
      const col = 5 + Math.floor(rand() * 20);
      const row = 5 + Math.floor(rand() * 11);
      const key = `${col},${row}`;
      if (occupied.has(key)) continue;
      occupied.add(key);

      const roll = rand();
      let kind: MineRockKind = 'stone';
      if (clamped === 1) {
        kind = copperGuaranteed < 8 || roll < 0.55 ? 'copper' : 'stone';
        if (kind === 'copper') copperGuaranteed += 1;
      } else if (clamped === 2) {
        if (roll < 0.52) kind = 'iron';
        else if (roll < 0.82) kind = 'copper';
        else kind = 'stone';
      } else if (clamped === 3) {
        if (roll < 0.48) kind = 'gold';
        else if (roll < 0.82) kind = 'iron';
        else kind = 'stone';
      } else if (clamped === 4) {
        if (roll < 0.48) kind = 'emerald';
        else if (roll < 0.84) kind = 'gold';
        else kind = 'stone';
      } else if (clamped <= 10) {
        // Floors 5..10 (Stone & Iron deep tier): Iron, Gold, Mist Crystal & early Obsidian veins!
        if (clamped >= 8 && roll < 0.22) kind = 'obsidian';
        else if (roll < 0.46) kind = 'emerald';
        else if (roll < 0.76) kind = 'gold';
        else if (roll < 0.92) kind = 'iron';
        else kind = 'quartz';
      } else if (clamped <= 20) {
        // Floors 11..20 (Magma & Basalt): Frequent Obsidian veins + Gold + Mist Crystal!
        if (obsidianGuaranteed < minObsidian || roll < 0.48) {
          kind = 'obsidian';
          obsidianGuaranteed += 1;
        } else if (roll < 0.74) kind = 'gold';
        else if (roll < 0.92) kind = 'emerald';
        else kind = 'quartz';
      } else {
        // Floors 21..30 (Obsidian & Mist): Abundant Obsidian + Mist Crystal + Quartz!
        if (obsidianGuaranteed < minObsidian || roll < 0.54) {
          kind = 'obsidian';
          obsidianGuaranteed += 1;
        } else if (roll < 0.84) kind = 'emerald';
        else kind = 'quartz';
      }

      const baseHp =
        kind === 'obsidian'
          ? clamped >= 21
            ? 6
            : 5
          : kind === 'emerald' || kind === 'gold'
          ? 4
          : kind === 'iron' || kind === 'quartz'
          ? 3
          : 2;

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

    // Spawn floor-specific themed monsters or Floor 10 / 20 / 30 Boss!
    const spawnSpecs: Array<{ kind: MineEnemyKind; isElite?: boolean; isBoss?: boolean }> = [];
    if (clamped === 1) {
      spawnSpecs.push({ kind: 'slime' }, { kind: 'slime' });
    } else if (clamped === 2) {
      spawnSpecs.push({ kind: 'slime' }, { kind: 'bat' }, { kind: 'bat' }, { kind: 'bat' });
    } else if (clamped === 3) {
      spawnSpecs.push({ kind: 'slime' }, { kind: 'slime' }, { kind: 'bat' }, { kind: 'bat' });
    } else if (clamped === 4) {
      spawnSpecs.push({ kind: 'bat' }, { kind: 'bat' }, { kind: 'golem', isElite: false });
    } else if (clamped === 5) {
      spawnSpecs.push({ kind: 'slime' }, { kind: 'bat' }, { kind: 'golem', isElite: true });
    } else if (clamped === 10) {
      spawnSpecs.push(
        { kind: 'boss_ember_golem', isBoss: true },
        { kind: 'iron_beetle' },
        { kind: 'ember_wraith' }
      );
    } else if (clamped === 20) {
      spawnSpecs.push(
        { kind: 'boss_obsidian_sentinel', isBoss: true },
        { kind: 'slate_gargoyle' },
        { kind: 'obsidian_knight' }
      );
    } else if (clamped === 30) {
      spawnSpecs.push(
        { kind: 'boss_mist_sovereign', isBoss: true },
        { kind: 'mist_herald' },
        { kind: 'obsidian_knight' }
      );
    } else {
      const pool = this.getRegularPoolForFloor(clamped);
      const count = clamped >= 21 ? 5 : clamped >= 11 ? 4 + (clamped % 2) : 4;
      for (let idx = 0; idx < count; idx++) {
        // Ensure diverse mix across all enemies eligible for this floor
        const chosen = pool[(idx + Math.floor(rand() * pool.length)) % pool.length];
        spawnSpecs.push({ kind: chosen });
      }
    }

    for (const spawn of spawnSpecs) {
      let placed = false;
      for (let attempt = 0; attempt < 30 && !placed; attempt++) {
        const col = spawn.isBoss
          ? 15
          : spawn.kind === 'golem'
          ? 14 + Math.floor(rand() * 4)
          : 6 + Math.floor(rand() * 18);
        const row = spawn.isBoss
          ? 10
          : spawn.kind === 'golem'
          ? 9 + Math.floor(rand() * 3)
          : 7 + Math.floor(rand() * 8);
        const key = `${col},${row}`;
        if (!spawn.isBoss && occupied.has(key)) continue;
        occupied.add(key);
        placed = true;

        const spec = this.createScaledEnemySpec(spawn.kind, clamped, Boolean(spawn.isElite));
        enemies.push({
          id: this.nextEntityId++,
          kind: spawn.kind,
          isElite: Boolean(spawn.isElite),
          isBoss: spec.isBoss,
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
          stunImmunityTimer: 0,
          defense: spec.defense,
          shockwaveCooldown: spec.shockwaveCooldown,
          shockwaveChargeTimer: 0,
          shockwaveChargeMax: spec.isBoss ? 0.9 : 0.85,
          shockwaveDamage: spec.shockwaveDamage,
          shockwaveMaxRadius: spec.shockwaveMaxRadius,
        });
      }
    }

    const targetKills =
      clamped >= 6 && !bossChamber ? Math.min(spawnSpecs.length, clamped >= 21 ? 4 : 3) : 1;
    const bossAlreadyBeat = bossChamber && this.defeatedBossFloors.has(clamped);

    this.floorState = {
      floor: clamped,
      biome: biome.id,
      initialRockCount: rocks.length,
      rocksBrokenCount: 0,
      copperMinedCount: 0,
      obsidianMinedCount: 0,
      batsDefeatedCount: 0,
      golemsDefeatedCount: 0,
      enemiesDefeatedCount: 0,
      bossDefeatedOnThisRun: false,
      targetKills,
      targetRocks: 0,
      objectiveCompleted: bossAlreadyBeat,
      mechanisms,
      rocks,
      enemies,
      bombs: [],
      projectiles: [],
      shockwaves: [],
      drops: [],
      downLadder:
        bossAlreadyBeat && clamped < MINE_CONFIG.MAX_FLOOR
          ? { col: 15, row: 14, x: 15 * T + 16, y: 14 * T + 16 }
          : null,
      upLadder: { x: 13 * T + 16, y: 4 * T + 16, radius: 36 },
      elevatorZone,
      brokenElevatorZone,
      vaultZone,
    };

    return { newlyUnlockedElevator };
  }

  /** Unified enemy-defeated handler called by sword, hammer, punch, tool strike, bomb, and projectiles */
  private onEnemyDefeated(e: MineEnemyEntity): {
    drop: { dropItem: ItemId; dropQty: number; bonusGold: number; bonusFlowerItem?: ItemId };
    bossDefeatedFloor: number | null;
  } {
    const fl = this.floorState;
    let bossDefeatedFloor: number | null = null;
    if (fl) {
      fl.enemiesDefeatedCount += 1;
      if (e.kind === 'bat') fl.batsDefeatedCount += 1;
      if (e.kind === 'golem') fl.golemsDefeatedCount += 1;
      if (e.isBoss && isBossFloor(fl.floor)) {
        fl.bossDefeatedOnThisRun = true;
        this.defeatedBossFloors.add(fl.floor);
        if (fl.brokenElevatorZone) {
          fl.brokenElevatorZone.canRepair = true;
        }
        bossDefeatedFloor = fl.floor;
      }
    }
    const drop = this.getEnemyDrop(e.kind);
    return { drop, bossDefeatedFloor };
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
    let bossDefeatedFloor: number | null = null;
    const defeated: SwordSwingOutcome['defeated'] = [];

    for (let i = this.floorState.enemies.length - 1; i >= 0; i--) {
      const e = this.floorState.enemies[i];
      if (e.invulnTimer > 0) continue;
      const hitRadius = e.isBoss ? range + 16 : range;
      const dist = Math.hypot(e.x - cx, e.y - cy);
      if (dist <= hitRadius) {
        const isCrit = Math.random() < critChance;
        const rawDmg = isCrit ? Math.round(baseDmg * 1.75) : baseDmg;
        const dmg = this.applyEnemyDefense(e, rawDmg);
        e.hp -= dmg;
        e.hitFlash = 0.24;
        e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
        e.telegraphTimer = 0;
        hitCount += 1;
        if (isCrit) critCount += 1;

        // Knockback away from player (Bosses & Elite Golems resist knockback)
        const kbMult = e.isBoss ? 0.22 : (e.kind === 'golem' && e.isElite) || e.kind === 'obsidian_knight' ? 0.38 : 1;
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 185 * kbMult;
        e.vy = (dy / mag) * 185 * kbMult;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          const res = this.onEnemyDefeated(e);
          if (res.bossDefeatedFloor) bossDefeatedFloor = res.bossDefeatedFloor;
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: res.drop.dropItem,
            dropQty: res.drop.dropQty,
            bonusGold: res.drop.bonusGold,
            bonusFlowerItem: res.drop.bonusFlowerItem,
            isBoss: Boolean(e.isBoss),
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

    return { hitCount, critCount, objectiveCompletedNow, bossDefeatedFloor, defeated };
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
    let bossDefeatedFloor: number | null = null;
    const defeated: SwordSwingOutcome['defeated'] = [];

    for (let i = this.floorState.enemies.length - 1; i >= 0; i--) {
      const e = this.floorState.enemies[i];
      if (e.invulnTimer > 0) continue;
      if (Math.hypot(e.x - cx, e.y - cy) <= (e.isBoss ? range + 14 : range)) {
        const dmg = Math.random() < 0.5 ? 1 : 2;
        lastDamage = dmg;
        hitX = e.x;
        hitY = e.y;
        e.hp -= dmg;
        e.hitFlash = 0.16;
        e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
        hitCount += 1;

        const kbMult = e.isBoss || (e.kind === 'golem' && e.isElite) ? 0.15 : 0.45;
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 85 * kbMult;
        e.vy = (dy / mag) * 85 * kbMult;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          const res = this.onEnemyDefeated(e);
          if (res.bossDefeatedFloor) bossDefeatedFloor = res.bossDefeatedFloor;
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: res.drop.dropItem,
            dropQty: res.drop.dropQty,
            bonusGold: res.drop.bonusGold,
            bonusFlowerItem: res.drop.bonusFlowerItem,
            isBoss: Boolean(e.isBoss),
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

    return { hitCount, critCount: 0, objectiveCompletedNow, bossDefeatedFloor, defeated, lastDamage, hitX, hitY };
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
    let bossDefeatedFloor: number | null = null;
    const defeated: SwordSwingOutcome['defeated'] = [];

    for (let i = this.floorState.enemies.length - 1; i >= 0; i--) {
      const e = this.floorState.enemies[i];
      if (e.invulnTimer > 0) continue;
      if (Math.hypot(e.x - cx, e.y - cy) <= (e.isBoss ? range + 16 : range)) {
        // Arcane Pickaxe (Lv.5+) deals double damage to Crystal & Magma Slimes!
        const arcaneBonus =
          toolKind === 'pickaxe' && toolLevel >= 5 && (e.kind === 'slime' || e.kind === 'magma_slime') ? 2 : 1;
        const dmg = this.applyEnemyDefense(e, baseDmg * arcaneBonus);
        e.hp -= dmg;
        e.hitFlash = 0.26;
        e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
        e.telegraphTimer = 0;
        hitCount += 1;

        const kbMult = e.isBoss ? 0.2 : e.kind === 'golem' && e.isElite ? 0.35 : 1;
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 200 * kbMult;
        e.vy = (dy / mag) * 200 * kbMult;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          const res = this.onEnemyDefeated(e);
          if (res.bossDefeatedFloor) bossDefeatedFloor = res.bossDefeatedFloor;
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: res.drop.dropItem,
            dropQty: res.drop.dropQty,
            bonusGold: res.drop.bonusGold,
            bonusFlowerItem: res.drop.bonusFlowerItem,
            isBoss: Boolean(e.isBoss),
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
      bossDefeatedFloor,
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
    this.swingCooldown = 1.15;
    this.swingCooldownMax = 1.15;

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
    let bossDefeatedFloor: number | null = null;
    const defeated: SwordSwingOutcome['defeated'] = [];

    for (let i = this.floorState.enemies.length - 1; i >= 0; i--) {
      const e = this.floorState.enemies[i];
      if (e.invulnTimer > 0) continue;
      if (Math.hypot(e.x - cx, e.y - cy) <= (e.isBoss ? range + 16 : range)) {
        const isCrit = Math.random() < critChance;
        // War Hammer pierces half of armor defense and interrupts shockwave charge!
        const rawDmg = isCrit ? Math.round(baseDmg * 1.75) : baseDmg;
        const dmg = this.applyEnemyDefense(e, rawDmg, 0.5);
        e.hp -= dmg;
        e.hitFlash = 0.26;
        e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
        e.telegraphTimer = 0;
        e.shockwaveChargeTimer = 0;
        if ((e.stunImmunityTimer ?? 0) <= 0) {
          e.stunTimer = Math.max(
            e.stunTimer,
            e.isBoss
              ? 0.55
              : e.kind === 'golem' || e.kind === 'skeleton' || e.kind === 'obsidian_knight' || e.kind === 'iron_beetle'
              ? 1.5
              : 0.9
          );
          stunnedCount += 1;
        }
        hitCount += 1;
        if (isCrit) critCount += 1;

        const kbMult = e.isBoss ? 0.25 : e.kind === 'golem' && e.isElite ? 0.45 : 1;
        const dx = e.x - px;
        const dy = e.y - py;
        const mag = Math.max(1, Math.hypot(dx, dy));
        e.vx = (dx / mag) * 215 * kbMult;
        e.vy = (dy / mag) * 215 * kbMult;

        if (e.hp <= 0) {
          this.floorState.enemies.splice(i, 1);
          const res = this.onEnemyDefeated(e);
          if (res.bossDefeatedFloor) bossDefeatedFloor = res.bossDefeatedFloor;
          defeated.push({
            kind: e.kind,
            xp: e.xpReward,
            dropItem: res.drop.dropItem,
            dropQty: res.drop.dropQty,
            bonusGold: res.drop.bonusGold,
            bonusFlowerItem: res.drop.bonusFlowerItem,
            isBoss: Boolean(e.isBoss),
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

    return { hitCount, critCount, stunnedCount, objectiveCompletedNow, bossDefeatedFloor, defeated };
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
    if ((kind === 'golem' || kind === 'boss_ember_golem') && this.canDropGolemFlower()) {
      this.lastGolemFlowerDropSeason = this.currentSeasonIndex;
      bonusFlowerItem = 'flower_mist_lotus';
    }

    // 3 Decade Bosses (generous gold + rare obsidian / mist essence / relics!)
    if (kind === 'boss_ember_golem') {
      return {
        dropItem: Math.random() < 0.25 ? 'relic_sol_antigo' : 'obsidiana',
        dropQty: Math.random() < 0.25 ? 1 : 4,
        bonusGold: 360,
        bonusFlowerItem,
      };
    }
    if (kind === 'boss_obsidian_sentinel') {
      return {
        dropItem: Math.random() < 0.35 ? 'mist_essence' : 'obsidiana',
        dropQty: 5,
        bonusGold: 680,
        bonusFlowerItem,
      };
    }
    if (kind === 'boss_mist_sovereign') {
      return {
        dropItem: Math.random() < 0.45 ? 'mist_essence' : 'relic_sol_antigo',
        dropQty: Math.random() < 0.45 ? 6 : 2,
        bonusGold: 1250,
        bonusFlowerItem,
      };
    }

    // 7 Regular Deep Enemies (Floors 6..29)
    if (kind === 'iron_beetle') {
      return {
        dropItem: Math.random() < 0.32 ? 'obsidiana' : 'iron_ore',
        dropQty: 2,
        bonusGold: 42 + this.currentFloor * 5,
      };
    }
    if (kind === 'ember_wraith') {
      return {
        dropItem: Math.random() < 0.4 ? 'mist_essence' : 'gold_ore',
        dropQty: 1 + (Math.random() < 0.35 ? 1 : 0),
        bonusGold: 48 + this.currentFloor * 6,
      };
    }
    if (kind === 'magma_slime') {
      return {
        dropItem: Math.random() < 0.5 ? 'obsidiana' : 'emerald_crystal',
        dropQty: 1 + (this.currentFloor >= 12 ? 1 : 0),
        bonusGold: 52 + this.currentFloor * 6,
      };
    }
    if (kind === 'cave_spider') {
      return {
        dropItem: Math.random() < 0.4 ? 'obsidiana' : 'shadow_wing',
        dropQty: 2,
        bonusGold: 62 + this.currentFloor * 7,
      };
    }
    if (kind === 'slate_gargoyle') {
      return {
        dropItem: Math.random() < 0.55 ? 'obsidiana' : 'mist_quartz',
        dropQty: 2,
        bonusGold: 78 + this.currentFloor * 8,
      };
    }
    if (kind === 'obsidian_knight') {
      return {
        dropItem: Math.random() < 0.14 ? 'relic_sol_antigo' : 'obsidiana',
        dropQty: Math.random() < 0.14 ? 1 : 2 + (Math.random() < 0.5 ? 1 : 0),
        bonusGold: 98 + this.currentFloor * 9,
      };
    }
    if (kind === 'mist_herald') {
      return {
        dropItem:
          Math.random() < 0.14
            ? 'relic_fossil_bruma'
            : Math.random() < 0.65
            ? 'mist_essence'
            : 'emerald_crystal',
        dropQty: Math.random() < 0.14 ? 1 : 2,
        bonusGold: 118 + this.currentFloor * 10,
      };
    }

    if (kind === 'golem' && this.currentFloor >= 5) {
      if (Math.random() < 0.08) {
        return { dropItem: 'relic_sol_antigo', dropQty: 1, bonusGold: 110, bonusFlowerItem };
      }
      const roll = Math.random();
      const oreItem: ItemId =
        roll < 0.45 ? 'obsidiana' : roll < 0.8 ? 'emerald_crystal' : 'iron_ore';
      const qty = 2 + Math.floor(Math.random() * 2);
      return { dropItem: oreItem, dropQty: qty, bonusGold: 95, bonusFlowerItem };
    }
    const dropItem: ItemId =
      kind === 'slime'
        ? this.currentFloor >= 4
          ? Math.random() < 0.35
            ? 'obsidiana'
            : 'emerald_crystal'
          : this.currentFloor >= 2
          ? 'iron_ore'
          : 'copper_ore'
        : kind === 'golem'
        ? this.currentFloor >= 4 && Math.random() < 0.45
          ? 'obsidiana'
          : 'emerald_crystal'
        : kind === 'skeleton'
        ? this.currentFloor >= 4 && Math.random() < 0.3
          ? 'mist_essence'
          : 'ancient_bone'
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
      if (rock.kind === 'obsidian') {
        this.floorState.obsidianMinedCount += 1;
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
    } else if (
      this.currentFloor >= 5 &&
      Math.random() < (this.currentFloor >= 21 ? 0.08 : this.currentFloor >= 11 ? 0.06 : 0.04)
    ) {
      // Rare deep Ancient Relics & Mist Essence
      const rareRoll = Math.random();
      if (this.currentFloor >= 21 && rareRoll < 0.45) {
        dropItem = 'mist_essence';
        dropQty = 1;
      } else {
        dropItem = rareRoll < 0.68 ? 'relic_fossil_bruma' : 'relic_sol_antigo';
        dropQty = 1;
      }
    } else if (rock.kind === 'obsidian') {
      dropItem = 'obsidiana';
      dropQty = (hasGeologistProf || hasMinerProf) && Math.random() < 0.5 ? 2 : 1;
      if (this.currentFloor >= 21 && Math.random() < 0.25) dropQty += 1;
    } else if (
      this.currentFloor >= 4 &&
      (rock.kind === 'emerald' || rock.kind === 'gold' || rock.kind === 'stone') &&
      Math.random() < (this.currentFloor >= 11 ? 0.4 : this.currentFloor >= 5 ? 0.34 : 0.22)
    ) {
      dropItem = 'obsidiana';
      dropQty = hasGeologistProf && Math.random() < 0.45 ? 2 : 1;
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
      dropItem = this.currentFloor >= 21 && Math.random() < 0.35 ? 'mist_essence' : 'mist_quartz';
      dropQty = hasGeologistProf && Math.random() < 0.5 ? 2 : 1;
    } else if (rock.kind === 'emerald') {
      dropItem = 'emerald_crystal';
      dropQty = hasGeologistProf && Math.random() < 0.45 ? 2 : 1;
    } else if (Math.random() < 0.35) {
      dropItem =
        this.currentFloor >= 11
          ? 'obsidiana'
          : this.currentFloor >= 4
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
          ? 50
          : rock.kind === 'obsidian'
          ? 38
          : rock.kind === 'emerald' || rock.kind === 'gold'
          ? 30
          : 18,
    };
  }

  /**
   * Pickaxe strike against the nearest mine rock in front of the player (or clicked point).
   * Arcane Pickaxe (Lv.6) shatters any vein in 1 single strike!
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
    const requiredLevel =
      rock.hasLadder || rock.kind === 'card11'
        ? 1
        : rock.kind === 'emerald' || rock.kind === 'obsidian'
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
      bossDefeatedFloor?: number | null;
    }>;
    projectileHits: Array<{
      x: number;
      y: number;
      defeated: boolean;
      xp: number;
      golemFlowerItem?: ItemId;
      bossDefeatedFloor?: number | null;
      revealedLadder?: boolean;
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
    // Exact Mines cavern floor bounds: cols 4..26 (x: 4T..26T), rows 4..17 (y: 4T..17T)
    // All non-Golem/non-Boss enemies can reach all corners including upper-right!
    const minX = 4 * T + 10;
    const maxX = 26 * T - 10;
    const minY = 4 * T + 10;
    const maxY = 17 * T - 10;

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
      bossDefeatedFloor?: number | null;
    }> = [];
    const projectileHits: Array<{
      x: number;
      y: number;
      defeated: boolean;
      xp: number;
      golemFlowerItem?: ItemId;
      bossDefeatedFloor?: number | null;
      revealedLadder?: boolean;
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
        let bossDefeatedFloor: number | null = null;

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

        for (let ei = this.floorState.enemies.length - 1; ei >= 0; ei--) {
          const e = this.floorState.enemies[ei];
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d <= b.radius + (e.isBoss ? 24 : 14)) {
            e.hp -= this.applyEnemyDefense(e, 75, 0.35);
            e.hitFlash = 0.28;
            if ((e.stunImmunityTimer ?? 0) <= 0) {
              e.stunTimer = Math.max(e.stunTimer, e.isBoss ? 0.35 : 0.8);
            }
            e.shockwaveChargeTimer = 0;
            const kbMult = e.isBoss ? 0.28 : 1;
            const mag = Math.max(1, d);
            e.vx = ((e.x - b.x) / mag) * 240 * kbMult;
            e.vy = ((e.y - b.y) / mag) * 240 * kbMult;
            if (e.hp <= 0) {
              this.floorState.enemies.splice(ei, 1);
              const res = this.onEnemyDefeated(e);
              if (res.bossDefeatedFloor) bossDefeatedFloor = res.bossDefeatedFloor;
              if (this.checkAndUnlockFloorExit()) revealedLadder = true;
              combatXp += e.xpReward;
              this.spawnDrop(e.x, e.y, res.drop.dropItem, res.drop.dropQty, res.drop.bonusGold);
              if (res.drop.bonusFlowerItem) {
                this.spawnDrop(e.x, e.y - 8, res.drop.bonusFlowerItem, 1, 0);
                golemFlowerItem = res.drop.bonusFlowerItem;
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
          bossDefeatedFloor,
        });
      }
    }

    // 2. Tick Mist Staff arcane projectiles & Forest Bow arrows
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
        const hitRad = e.isBoss ? 38 : 24;
        if (e.invulnTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) <= hitRad) {
          const isFlying =
            e.kind === 'bat' || e.kind === 'slate_gargoyle' || e.kind === 'ember_wraith' || e.kind === 'mist_herald';
          const bonusMult = p.kind === 'forest_arrow' && isFlying ? 1.3 : 1;
          e.hp -= this.applyEnemyDefense(e, Math.round(p.damage * bonusMult));
          e.hitFlash = 0.24;
          e.invulnTimer = MINE_CONFIG.ENEMY_INVULN_DURATION;
          const kbMult = e.isBoss ? 0.2 : 1;
          const mag = Math.max(1, Math.hypot(p.vx, p.vy));
          e.vx = (p.vx / mag) * 140 * kbMult;
          e.vy = (p.vy / mag) * 140 * kbMult;
          hit = true;
          if (e.hp <= 0) {
            this.floorState.enemies.splice(ei, 1);
            const res = this.onEnemyDefeated(e);
            const revealedLadder = this.checkAndUnlockFloorExit();
            this.spawnDrop(e.x, e.y, res.drop.dropItem, res.drop.dropQty, res.drop.bonusGold);
            if (res.drop.bonusFlowerItem) {
              this.spawnDrop(e.x, e.y - 8, res.drop.bonusFlowerItem, 1, 0);
            }
            projectileHits.push({
              x: e.x,
              y: e.y,
              defeated: true,
              xp: e.xpReward,
              golemFlowerItem: res.drop.bonusFlowerItem,
              bossDefeatedFloor: res.bossDefeatedFloor,
              revealedLadder,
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

    // 4. Tick Enemies & Bosses (respecting War Hammer stunTimer)
    for (const e of this.floorState.enemies) {
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.invulnTimer > 0) e.invulnTimer = Math.max(0, e.invulnTimer - dt);
      if ((e.stunImmunityTimer ?? 0) > 0) {
        e.stunImmunityTimer = Math.max(0, (e.stunImmunityTimer ?? 0) - dt);
      }
      if (e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - dt);
        if (e.stunTimer <= 0) {
          e.stunImmunityTimer = 2.0;
        }
      }

      const hopRate =
        e.kind === 'bat' || e.kind === 'cave_spider'
          ? 12.5
          : e.kind === 'slime' || e.kind === 'magma_slime'
          ? 5.8
          : e.kind === 'golem' || e.isBoss
          ? 4.4
          : 7.0;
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
        if (e.kind === 'slime' || e.kind === 'magma_slime') {
          if (dist < 320) {
            const lift = Math.sin(e.hopPhase);
            const hopBoost = lift > 0.08 ? 1.45 : 0.48;
            moveX = (dx / dist) * e.speed * hopBoost;
            moveY = (dy / dist) * e.speed * hopBoost;
          } else {
            e.patrolTimer -= dt;
            if (e.patrolTimer <= 0) {
              e.patrolTimer = 1.6 + Math.random() * 2.0;
              e.patrolAngle += (Math.random() - 0.5) * 2.2;
            }
            moveX = Math.cos(e.patrolAngle) * e.speed * 0.45;
            moveY = Math.sin(e.patrolAngle) * e.speed * 0.45;
          }
        } else if (
          e.kind === 'bat' ||
          e.kind === 'ember_wraith' ||
          e.kind === 'slate_gargoyle' ||
          e.kind === 'mist_herald'
        ) {
          // Swooping / weaving aerial or spectral pursuit across the full chamber
          if (dist < 420) {
            const perpX = -dy / dist;
            const perpY = dx / dist;
            const sway = Math.sin(e.hopPhase * 0.65) * (e.kind === 'mist_herald' ? 0.62 : 0.48);
            moveX = (dx / dist + perpX * sway) * e.speed;
            moveY = (dy / dist + perpY * sway) * e.speed;
          }
        } else if (e.kind === 'cave_spider') {
          // Agile darting bursts toward the player
          if (dist < 400) {
            const burst = Math.sin(e.hopPhase * 0.5) > 0.15 ? 1.38 : 0.62;
            moveX = (dx / dist) * e.speed * burst;
            moveY = (dy / dist) * e.speed * burst;
          }
        } else if (e.kind === 'golem' || e.isBoss) {
          const hasShockwave = e.isBoss || Boolean(e.isElite);
          if (hasShockwave) {
            if ((e.shockwaveCooldown ?? 0) > 0) {
              e.shockwaveCooldown = Math.max(0, (e.shockwaveCooldown ?? 0) - dt);
            }
            if ((e.shockwaveChargeTimer ?? 0) > 0) {
              e.shockwaveChargeTimer = Math.max(0, (e.shockwaveChargeTimer ?? 0) - dt);
              if (e.shockwaveChargeTimer <= 0) {
                const cat = MINE_ENEMY_CATALOG[e.kind];
                this.floorState.shockwaves.push({
                  id: this.nextEntityId++,
                  x: e.x,
                  y: e.y + 4,
                  radius: 16,
                  maxRadius: e.shockwaveMaxRadius ?? 120,
                  timer: 0.48,
                  duration: 0.48,
                  damage: e.shockwaveDamage ?? 28,
                  hitPlayer: false,
                  color: cat.auraColor,
                });
                e.shockwaveCooldown = e.isBoss
                  ? e.kind === 'boss_mist_sovereign'
                    ? 3.1
                    : e.kind === 'boss_obsidian_sentinel'
                    ? 3.6
                    : 4.1
                  : 4.6;
                cameraShake = Math.max(cameraShake, e.isBoss ? 9.2 : 8.2);
                stompPoints.push({ x: e.x, y: e.y + 8 });
              }
            } else if ((e.shockwaveCooldown ?? 0) <= 0 && dist < (e.isBoss ? 220 : 175)) {
              const charge = e.isBoss ? 0.9 : 0.85;
              e.shockwaveChargeMax = charge;
              e.shockwaveChargeTimer = charge;
              cameraShake = Math.max(cameraShake, 2.4);
            } else if (dist < (e.isBoss ? 520 : 320)) {
              const stride = 0.65 + 0.55 * Math.abs(Math.sin(e.walkTimer));
              moveX = (dx / dist) * e.speed * stride;
              moveY = (dy / dist) * e.speed * stride;
            }
          } else if (dist < 300) {
            const stride = 0.65 + 0.55 * Math.abs(Math.sin(e.walkTimer));
            moveX = (dx / dist) * e.speed * stride;
            moveY = (dy / dist) * e.speed * stride;
          }
        } else {
          // Iron Beetle, Obsidian Knight, Skeleton: steady relentless pursuit
          if (dist < 420) {
            const march = e.kind === 'iron_beetle' ? 0.8 + 0.4 * Math.abs(Math.sin(e.walkTimer)) : 1;
            moveX = (dx / dist) * e.speed * march;
            moveY = (dy / dist) * e.speed * march;
          }
        }
      }

      const speedNow = Math.hypot(moveX, moveY);
      e.moveVx = moveX;
      e.moveVy = moveY;
      e.isMoving = speedNow > 3;

      if (e.isMoving) {
        const strideRate =
          e.kind === 'golem' || e.isBoss
            ? 4.4
            : e.kind === 'skeleton' || e.kind === 'obsidian_knight'
            ? 8.2
            : e.kind === 'bat' || e.kind === 'cave_spider'
            ? 11
            : 6.8;
        e.walkTimer += dt * strideRate;
        if (Math.abs(moveX) > 2) {
          e.facingLeft = moveX < 0;
        }
        if (Math.abs(moveX) >= Math.abs(moveY)) {
          e.facingDir = moveX < 0 ? 1 : 2;
        } else {
          e.facingDir = moveY < 0 ? 3 : 0;
        }

        if ((e.kind === 'golem' || e.isBoss) && dist < 280) {
          const stepNum = Math.floor(e.walkTimer / Math.PI);
          if (stepNum > e.lastStompStep) {
            e.lastStompStep = stepNum;
            const falloff = Math.max(0.35, 1 - dist / 300);
            cameraShake = Math.max(cameraShake, (e.isBoss ? 2.6 : 1.9) * falloff);
            stompPoints.push({ x: e.x, y: e.y + 8 });
          }
        }
      } else {
        e.lastStompStep = Math.floor(e.walkTimer / Math.PI);
      }

      const isHeavyBody = e.kind === 'golem' || Boolean(e.isBoss);
      const eMinX = isHeavyBody ? 4 * T + 24 : minX;
      const eMaxX = isHeavyBody ? 26 * T - 24 : maxX;
      const eMinY = isHeavyBody ? 4 * T + 24 : minY;
      const eMaxY = isHeavyBody ? 17 * T - 24 : maxY;
      const nextX = e.x + (moveX + e.vx) * dt;
      const nextY = e.y + (moveY + e.vy) * dt;
      if (nextX <= eMinX || nextX >= eMaxX) e.patrolAngle = Math.PI - e.patrolAngle;
      if (nextY <= eMinY || nextY >= eMaxY) e.patrolAngle = -e.patrolAngle;
      e.x = Math.max(eMinX, Math.min(eMaxX, nextX));
      e.y = Math.max(eMinY, Math.min(eMaxY, nextY));

      // Fair Telegraph + Contact damage to player (clamped by minesMap.applySafeKnockback in main.ts)
      const contactRange = e.isBoss ? 40 : 28;
      const hitConfirmRange = e.isBoss ? 36 : 24;
      if (e.stunTimer <= 0 && this.playerInvulnTimer <= 0 && dist < contactRange) {
        e.telegraphTimer = (e.telegraphTimer ?? 0) + dt;
        if (e.telegraphTimer >= MINE_CONFIG.ENEMY_TELEGRAPH_DURATION && dist < hitConfirmRange) {
          const reducedDamage = Math.max(1, Math.round(e.damage - equipmentDefense * 0.45));
          this.hp = Math.max(0, this.hp - reducedDamage);
          playerDamaged = reducedDamage;
          const kbForce = e.isBoss ? 36 : 28;
          playerKnockbackX = (dx / dist) * kbForce;
          playerKnockbackY = (dy / dist) * kbForce;
          this.playerInvulnTimer = 1.05;
          e.telegraphTimer = 0;
          cameraShake = Math.max(cameraShake, e.isBoss ? 6.2 : e.kind === 'golem' ? 4.8 : 3.2);
        }
      } else {
        e.telegraphTimer = Math.max(0, (e.telegraphTimer ?? 0) - dt * 2);
      }
    }

    // 5. Tick Elite Golem & Floor 10/20/30 Boss expanding seismic shockwaves
    for (let i = this.floorState.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.floorState.shockwaves[i];
      sw.timer -= dt;
      const progress = Math.max(0, Math.min(1, 1 - sw.timer / Math.max(0.01, sw.duration)));
      sw.radius = 16 + (sw.maxRadius - 16) * progress;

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
          cameraShake = Math.max(cameraShake, 7.6);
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
