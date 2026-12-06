import type { CraftingStationId } from '../data/economy';
import type { FurnitureId, ShopId } from '../data/shops';
import { NpcId } from '../relationships';
import type { GymActivityId } from './characterStats';
import { MapId, Rect, WORLD } from './config';

export enum TileType {
  Grass = 0,
  GrassWild = 1,
  Cobblestone = 2,
  Soil = 3,
  DarkForestFloor = 4,
  WoodFloor = 5,
  Water = 6,
}

export interface FarmPlotTile {
  col: number;
  row: number;
  tilled: boolean;
  watered: boolean;
  cropId: string | null;
}

export type PropKind =
  | 'house'
  | 'barn'
  | 'well'
  | 'gideon'
  | 'bartolomeu'
  | 'clara'
  | 'helena'
  | 'silas'
  | 'livia'
  | 'camila'
  | 'mateus'
  | 'tenorio'
  | 'maria_helena'
  | 'bruto'
  | 'lucas'
  | 'rafael'
  | 'beatriz'
  | 'sofia'
  | 'arthur'
  | 'tree'
  | 'fence-h'
  | 'fence-v'
  | 'gate-post'
  | 'lantern-post'
  | 'iron-lamp'
  | 'rock'
  | 'shipping-box'
  | 'town-hall'
  | 'notice-board'
  | 'clock-tower'
  | 'gazebo'
  | 'bakery'
  | 'bakery-counter'
  | 'fennel-planter'
  | 'hedge-wall'
  | 'station-mill'
  | 'station-oven'
  | 'station-alchemy'
  | 'helena-forge'
  | 'mist-distillery'
  // Stage 08B Props
  | 'chapel'
  | 'bell-tower'
  | 'stone-bench'
  | 'lily-planter'
  | 'chapel-lectern'
  | 'shop-general'
  | 'shop-furniture'
  | 'shop-tailor'
  | 'shop-beach'
  | 'gym-weights'
  | 'gym-mirror'
  | 'gym-ropes'
  | 'house-bed'
  | 'house-hearth'
  | 'house-rug'
  | 'house-bookshelf'
  | 'house-painting'
  | 'house-table-lamp'
  | 'house-crib'
  | 'house-crib-baby'
  | 'pier-bollard'
  // Stage 08C Props
  | 'gnarled-tree'
  | 'menhir-stone'
  | 'mine-torch';

export interface WorldProp {
  id: string;
  kind: PropKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Y coordinate used for painter's-algorithm depth sorting against the player */
  sortY: number;
  variant?: number;
}

export type NpcDirection = 'down' | 'left' | 'right' | 'up';

export interface NpcEntity {
  id: string;
  npcId: NpcId;
  nameKey:
    | 'npcGideonName'
    | 'npcBartolomeuName'
    | 'npcClaraName'
    | 'npcHelenaName'
    | 'npcSilasName'
    | 'npcLiviaName'
    | 'npcCamilaName'
    | 'npcMateusName'
    | 'npcTenorioName'
    | 'npcMariaHelenaName'
    | 'npcBrutoName'
    | 'npcLucasName'
    | 'npcRafaelName'
    | 'npcBeatrizName'
    | 'npcSofiaName'
    | 'npcArthurName';
  titleKey:
    | 'npcGideonTitle'
    | 'npcBartolomeuTitle'
    | 'npcClaraTitle'
    | 'npcHelenaTitle'
    | 'npcSilasTitle'
    | 'npcLiviaTitle'
    | 'npcCamilaTitle'
    | 'npcMateusTitle'
    | 'npcTenorioTitle'
    | 'npcMariaHelenaTitle'
    | 'npcBrutoTitle'
    | 'npcLucasTitle'
    | 'npcRafaelTitle'
    | 'npcBeatrizTitle'
    | 'npcSofiaTitle'
    | 'npcArthurTitle';
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  interactRadius: number;
  /** Asynchronous phase offset so NPCs look around and patrol naturally */
  phaseOffset: number;
  dir: NpcDirection;
  isMoving: boolean;
  animFrame: number;
  animTimer: number;
  lookAroundTimer: number;
  walkTimer: number;
  facingLeft: boolean;
  isExercising?: boolean;
  patrolWaypoints?: Array<{ x: number; y: number }>;
  patrolIndex: number;
  patrolWaitTimer: number;
  patrolSpeed: number;
  propRef?: WorldProp;
  colliderRef?: Rect;
}

export interface LightSource {
  x: number;
  y: number;
  radius: number;
  color: 'lamp' | 'rune';
  intensity: number;
  flickerSpeed: number;
  phase: number;
  /** When true, only ignites at twilight/night (minutes >= 17:00) */
  nightOnly?: boolean;
}

export interface ZonePoint {
  x: number;
  y: number;
  radius: number;
}

export interface CraftingStationZone {
  stationId: CraftingStationId;
  x: number;
  y: number;
  radius: number;
}

export interface ShopCounterZone {
  shopId: ShopId;
  x: number;
  y: number;
  radius: number;
}

export interface GymActivityZone {
  activityId: GymActivityId;
  x: number;
  y: number;
  radius: number;
}

export type ForageItemKind = 'hardwood' | 'phosphor_mushroom' | 'rare_herb';

export interface ForageNode {
  id: string;
  itemId: ForageItemKind;
  x: number;
  y: number;
  collected: boolean;
}

export interface FishingZone {
  x: number;
  y: number;
  w: number;
  h: number;
  waterX: number;
  waterY: number;
  isGhostShipSpot?: boolean;
}

export class GameMap {
  public readonly id: MapId;
  public readonly cols = WORLD.COLS;
  public readonly rows = WORLD.ROWS;
  public readonly tileSize = WORLD.TILE_SIZE;
  public readonly width = WORLD.WIDTH;
  public readonly height = WORLD.HEIGHT;

  public tiles: TileType[][] = [];
  public tileSeeds: number[][] = [];
  public colliders: Rect[] = [];
  public props: WorldProp[] = [];
  public npcs: NpcEntity[] = [];
  public lights: LightSource[] = [];
  public farmPlots: Map<string, FarmPlotTile> = new Map();
  public craftingZones: CraftingStationZone[] = [];
  public shopZones: ShopCounterZone[] = [];
  public gymZones: GymActivityZone[] = [];
  public forageNodes: ForageNode[] = [];
  public fishingZones: FishingZone[] = [];

  // Interactive zones (nullable when not on that map)
  public houseDoorZone: ZonePoint | null = null;
  public barnHatchZone: ZonePoint | null = null;
  public bedZone: ZonePoint | null = null;
  public shippingBoxZone: ZonePoint | null = null;
  public bakeryCounterZone: ZonePoint | null = null;
  public noticeBoardZone: ZonePoint | null = null;
  public chapelLecternZone: ZonePoint | null = null;
  public ghostShipWaterSpot: { x: number; y: number } | null = null;

  // Map transition exit trigger boxes
  public eastExitZone: Rect | null = null;
  public westExitZone: Rect | null = null;
  public northExitZone: Rect | null = null;
  public southExitZone: Rect | null = null;

  // Civic Works dynamic state on Cinzaverde Square
  private appliedBakeryLights = false;
  private appliedMistDistillery = false;

  constructor(mapId: MapId = 'farm') {
    this.id = mapId;
    if (mapId === 'farm') {
      this.buildDeepRootFarm();
    } else if (mapId === 'house') {
      this.buildHouseInterior();
    } else if (mapId === 'church') {
      this.buildChurchSquare();
    } else if (mapId === 'gym') {
      this.buildGym();
    } else if (mapId === 'beach') {
      this.buildBeachSquare();
    } else if (mapId === 'woods') {
      this.buildWhisperingWoods();
    } else if (mapId === 'mines') {
      this.buildMinesChamber();
    } else {
      this.buildCinzaverdeSquare();
    }
  }

  private hash2D(c: number, r: number): number {
    const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  private setTile(c: number, r: number, type: TileType): void {
    if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return;
    this.tiles[r][c] = type;
  }

  private fillRectTiles(c0: number, r0: number, w: number, h: number, type: TileType): void {
    for (let r = r0; r < r0 + h; r++) {
      for (let c = c0; c < c0 + w; c++) {
        this.setTile(c, r, type);
      }
    }
  }

  private initBlankGrid(baseTile: TileType): void {
    this.tiles = [];
    this.tileSeeds = [];
    for (let r = 0; r < this.rows; r++) {
      const rowTiles: TileType[] = [];
      const rowSeeds: number[] = [];
      for (let c = 0; c < this.cols; c++) {
        rowTiles.push(baseTile);
        rowSeeds.push(this.hash2D(c, r));
      }
      this.tiles.push(rowTiles);
      this.tileSeeds.push(rowSeeds);
    }
  }

  private buildDeepRootFarm(): void {
    const T = this.tileSize;

    this.houseDoorZone = { x: 11 * T, y: 7 * T + 8, radius: 44 };
    this.shippingBoxZone = { x: 14 * T + 16, y: 6 * T + 20, radius: 48 };
    this.eastExitZone = { x: 29 * T + 4, y: 10 * T - 6, w: 28, h: 2 * T + 12 };

    // 1. Initialize base grass & deterministic variation seeds
    this.tiles = [];
    this.tileSeeds = [];
    for (let r = 0; r < this.rows; r++) {
      const rowTiles: TileType[] = [];
      const rowSeeds: number[] = [];
      for (let c = 0; c < this.cols; c++) {
        const seed = this.hash2D(c, r);
        rowSeeds.push(seed);
        if (r <= 2) {
          rowTiles.push(TileType.DarkForestFloor);
        } else {
          rowTiles.push(seed > 0.78 ? TileType.GrassWild : TileType.Grass);
        }
      }
      this.tiles.push(rowTiles);
      this.tileSeeds.push(rowSeeds);
    }

    // 2. Central prepared fertile soil area (13x6 = 78 farmable plots)
    const soilStartC = 6;
    const soilStartR = 10;
    const soilW = 13;
    const soilH = 6;
    for (let r = soilStartR; r < soilStartR + soilH; r++) {
      for (let c = soilStartC; c < soilStartC + soilW; c++) {
        this.setTile(c, r, TileType.Soil);
        this.farmPlots.set(`${c},${r}`, {
          col: c,
          row: r,
          tilled: true,
          watered: false,
          cropId: null,
        });
      }
    }

    // 3. Cobblestone road network (#363D4A) + Craft Yard apron beside the Barn
    this.fillRectTiles(2, 8, 3, 4, TileType.Cobblestone);
    this.fillRectTiles(4, 7, 2, 2, TileType.Cobblestone);
    this.fillRectTiles(5, 8, 6, 1, TileType.Cobblestone);
    this.fillRectTiles(10, 7, 2, 2, TileType.Cobblestone);
    this.fillRectTiles(10, 8, 12, 1, TileType.Cobblestone);
    this.fillRectTiles(16, 7, 2, 1, TileType.Cobblestone);
    this.fillRectTiles(21, 8, 2, 4, TileType.Cobblestone);
    this.fillRectTiles(21, 10, 9, 2, TileType.Cobblestone);

    // 4. World boundary invisible safety colliders
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 }
    );

    // 5. Ancient Barn (Celeiro Antigo) + Stage 08C Catacombs Hatch
    const barnX = 2 * T;
    const barnY = 3 * T;
    const barnW = 5 * T;
    const barnH = 4 * T;
    this.barnHatchZone = { x: barnX + barnW * 0.5, y: barnY + barnH + 4, radius: 52 };
    this.props.push({
      id: 'ancient-barn',
      kind: 'barn',
      x: barnX,
      y: barnY,
      w: barnW,
      h: barnH,
      sortY: barnY + barnH - 4,
    });
    this.colliders.push({
      x: barnX + 8,
      y: barnY + 38,
      w: barnW - 16,
      h: barnH - 42,
    });
    this.lights.push({
      x: barnX + barnW * 0.5,
      y: barnY + barnH - 6,
      radius: 82,
      color: 'rune',
      intensity: 0.72,
      flickerSpeed: 2.2,
      phase: 0.4,
    });

    // 5b. Stage 07 — 3 Crafting Benches in the Workshop Yard south of the Ancient Barn
    // 1) Stone Mill ("Moinho de Pedra")
    const millX = 2 * T + 6;
    const millY = 8 * T + 4;
    this.props.push({
      id: 'station-mill',
      kind: 'station-mill',
      x: millX,
      y: millY,
      w: 36,
      h: 40,
      sortY: millY + 34,
    });
    this.colliders.push({ x: millX + 4, y: millY + 14, w: 28, h: 22 });
    this.craftingZones.push({
      stationId: 'mill',
      x: millX + 18,
      y: millY + 26,
      radius: 46,
    });

    // 2) Rustic Oven ("Forno Rústico")
    const ovenX = 3 * T + 26;
    const ovenY = 9 * T + 6;
    this.props.push({
      id: 'station-oven',
      kind: 'station-oven',
      x: ovenX,
      y: ovenY,
      w: 38,
      h: 40,
      sortY: ovenY + 34,
    });
    this.colliders.push({ x: ovenX + 4, y: ovenY + 14, w: 30, h: 22 });
    this.craftingZones.push({
      stationId: 'oven',
      x: ovenX + 19,
      y: ovenY + 26,
      radius: 46,
    });
    this.lights.push({
      x: ovenX + 19,
      y: ovenY + 24,
      radius: 46,
      color: 'lamp',
      intensity: 0.52,
      flickerSpeed: 4.8,
      phase: 1.3,
    });

    // 3) Alchemy & Compost Bench ("Mesa Alquímica / Composteira")
    const alchX = 2 * T + 10;
    const alchY = 11 * T + 2;
    this.props.push({
      id: 'station-alchemy',
      kind: 'station-alchemy',
      x: alchX,
      y: alchY,
      w: 40,
      h: 34,
      sortY: alchY + 30,
    });
    this.colliders.push({ x: alchX + 4, y: alchY + 12, w: 32, h: 20 });
    this.craftingZones.push({
      stationId: 'alchemy',
      x: alchX + 20,
      y: alchY + 22,
      radius: 46,
    });
    this.lights.push({
      x: alchX + 22,
      y: alchY + 12,
      radius: 38,
      color: 'rune',
      intensity: 0.42,
      flickerSpeed: 2.6,
      phase: 2.1,
    });

    // 6. Protagonist's House
    const houseX = 8 * T;
    const houseY = 3 * T;
    const houseW = 6 * T;
    const houseH = 4 * T + 22;
    this.props.push({
      id: 'protagonist-house',
      kind: 'house',
      x: houseX,
      y: houseY,
      w: houseW,
      h: houseH,
      sortY: houseY + 4 * T - 2,
    });
    this.colliders.push(
      {
        x: houseX + 6,
        y: houseY + 34,
        w: houseW - 12,
        h: 4 * T - 38,
      },
      {
        x: houseX + 26,
        y: houseY + 4 * T - 4,
        w: 36,
        h: 16,
      },
      {
        x: houseX + houseW - 62,
        y: houseY + 4 * T - 4,
        w: 36,
        h: 16,
      }
    );
    this.lights.push(
      {
        x: houseX + 42,
        y: houseY + 94,
        radius: 62,
        color: 'lamp',
        intensity: 0.55,
        flickerSpeed: 3.1,
        phase: 0.0,
      },
      {
        x: houseX + houseW - 42,
        y: houseY + 94,
        radius: 62,
        color: 'lamp',
        intensity: 0.55,
        flickerSpeed: 2.7,
        phase: 1.4,
      },
      {
        x: houseX + houseW * 0.5 + 24,
        y: houseY + 4 * T - 6,
        radius: 56,
        color: 'lamp',
        intensity: 0.62,
        flickerSpeed: 4.5,
        phase: 2.2,
      }
    );

    // 6b. Shipping Box
    const boxX = 14 * T + 2;
    const boxY = 6 * T + 2;
    this.props.push({
      id: 'shipping-box',
      kind: 'shipping-box',
      x: boxX,
      y: boxY,
      w: 28,
      h: 28,
      sortY: boxY + 26,
    });
    this.colliders.push({
      x: boxX + 2,
      y: boxY + 10,
      w: 24,
      h: 16,
    });

    // 7. Stone Well
    const wellX = 16 * T;
    const wellY = 4 * T + 18;
    const wellW = 2 * T;
    const wellH = 2 * T + 14;
    this.props.push({
      id: 'stone-well',
      kind: 'well',
      x: wellX,
      y: wellY,
      w: wellW,
      h: wellH,
      sortY: wellY + wellH - 12,
    });
    this.colliders.push({
      x: wellX + 10,
      y: wellY + 42,
      w: wellW - 20,
      h: 26,
    });

    // 8. NPC "Gideão" near the East Gate
    const gideonX = 24 * T + 16;
    const gideonY = 9 * T + 8;
    const gideonProp: WorldProp = {
      id: 'npc-gideon',
      kind: 'gideon',
      x: gideonX - 18,
      y: gideonY - 46,
      w: 36,
      h: 52,
      sortY: gideonY,
    };
    const gideonCol: Rect = {
      x: gideonX - 10,
      y: gideonY - 10,
      w: 20,
      h: 14,
    };
    this.props.push(gideonProp);
    this.colliders.push(gideonCol);
    this.npcs.push({
      id: 'npc-gideon',
      npcId: 'gideon',
      nameKey: 'npcGideonName',
      titleKey: 'npcGideonTitle',
      x: gideonX,
      y: gideonY,
      homeX: gideonX,
      homeY: gideonY,
      interactRadius: 58,
      phaseOffset: 0.42,
      dir: 'down',
      isMoving: false,
      animFrame: 0,
      animTimer: 0,
      lookAroundTimer: 0,
      walkTimer: 0,
      facingLeft: false,
      patrolIndex: 0,
      patrolWaitTimer: 0,
      patrolSpeed: 0,
      propRef: gideonProp,
      colliderRef: gideonCol,
    });
    this.lights.push({
      x: gideonX,
      y: gideonY - 27,
      radius: 28,
      color: 'lamp',
      intensity: 0.34,
      flickerSpeed: 1.8,
      phase: 0.9,
    });

    // 9. Wooden perimeter fences with open East Gate (col 27, rows 10..11) and North Woods Trail (cols 19..21)
    for (let r = 3; r <= 17; r++) this.addVerticalFence(1, r);
    for (let c = 1; c <= 27; c++) this.addHorizontalFence(c, 18);
    for (let c = 15; c <= 18; c++) this.addHorizontalFence(c, 3);
    for (let c = 22; c <= 27; c++) this.addHorizontalFence(c, 3);
    for (let r = 4; r <= 8; r++) this.addVerticalFence(27, r);
    for (let r = 13; r <= 17; r++) this.addVerticalFence(27, r);

    // Stage 08C: Cobblestone / forest trail north to Whispering Woods (cols 19..21, rows 0..8)
    this.fillRectTiles(19, 0, 3, 8, TileType.Cobblestone);
    this.northExitZone = { x: 19 * T, y: 0, w: 3 * T, h: 28 };
    this.addGatePost(18, 3);
    this.addGatePost(22, 3);

    this.addGatePost(27, 9);
    this.addGatePost(27, 12);
    this.addLanternPost(20, 9);
    this.addLanternPost(5, 10);

    this.addRock(23 * T + 6, 5 * T + 8, 0);
    this.addRock(24 * T + 10, 6 * T + 12, 1);
    this.addRock(3 * T + 8, 15 * T + 10, 1);

    // 10. Northern Dark Forest Border & perimeter pines (leaving cols 19..21 open for Whispering Woods!)
    for (let c = 0; c < this.cols; c += 2) {
      if (c >= 18 && c <= 22) continue;
      this.addTree(c * T + ((c % 4) * 3 - 4), 0 * T + 4, c % 3);
    }
    for (let c = 1; c < this.cols; c += 2) {
      if (c >= 18 && c <= 22) continue;
      this.addTree(c * T + ((c % 3) * 4 - 6), 1 * T + 6, (c + 1) % 3);
    }
    const foreTreeCols = [0, 1, 14, 16, 24, 26, 28, 29];
    for (const c of foreTreeCols) {
      this.addTree(c * T + 2, 2 * T + 2, (c * 2) % 3);
    }
    this.colliders.push(
      {
        x: 0,
        y: 0,
        w: 19 * T - 2,
        h: 3 * T - 12,
      },
      {
        x: 22 * T + 2,
        y: 0,
        w: this.width - (22 * T + 2),
        h: 3 * T - 12,
      }
    );

    const westEdgeRows = [4, 7, 10, 13, 16, 19];
    for (const r of westEdgeRows) this.addTree(-8, r * T - 8, r % 3);
    const eastEdgeRows = [4, 6, 8, 13, 15, 17, 19];
    for (const r of eastEdgeRows) this.addTree(28 * T + 18, r * T - 6, (r + 1) % 3);
    const southEdgeCols = [2, 5, 23, 26];
    for (const c of southEdgeCols) this.addTree(c * T, 19 * T + 4, c % 3);
  }

  /**
   * Stage 06: Praça Central de Cinzaverde ("Cinzaverde Square") — 30x20 tiles (960x640)
   * Damp cobblestones (#363D4A), central ivy gazebo (#3E6B48), crooked clock tower,
   * colonial Town Hall + Notice Board + rear secret alley (Card #03),
   * cozy Bakery of Dona Clara + Shop Counter + rear ash-fennel planters (Card #04),
   * and 5 wrought-iron street lamps igniting automatically at dusk/night (#E8A849).
   */
  private buildCinzaverdeSquare(): void {
    const T = this.tileSize;

    // West path return trigger back to Deep-Root Farm
    this.westExitZone = { x: 0, y: 10 * T - 6, w: 22, h: 2 * T + 12 };

    // 1. Initialize lush mossy perimeter grass + dark northern forest fringe
    this.tiles = [];
    this.tileSeeds = [];
    for (let r = 0; r < this.rows; r++) {
      const rowTiles: TileType[] = [];
      const rowSeeds: number[] = [];
      for (let c = 0; c < this.cols; c++) {
        const seed = this.hash2D(c, r);
        rowSeeds.push(seed);
        if (r <= 1) {
          rowTiles.push(TileType.DarkForestFloor);
        } else {
          rowTiles.push(seed > 0.74 ? TileType.GrassWild : TileType.Grass);
        }
      }
      this.tiles.push(rowTiles);
      this.tileSeeds.push(rowSeeds);
    }

    // 2. Damp cobblestone plaza & pathways (#363D4A)
    // West entrance avenue from Deep-Root Farm
    this.fillRectTiles(0, 10, 6, 2, TileType.Cobblestone);
    // North avenue to Church Square (cols 11..12, rows 0..6)
    this.fillRectTiles(11, 0, 2, 6, TileType.Cobblestone);
    // East avenue to Iron & Vigor Gym (cols 25..29, rows 10..11)
    this.fillRectTiles(25, 10, 5, 2, TileType.Cobblestone);
    // South avenue to Beach Square & Pier (cols 14..15, rows 16..19)
    this.fillRectTiles(14, 16, 2, 4, TileType.Cobblestone);
    // Main grand Central Square plaza
    this.fillRectTiles(4, 6, 22, 11, TileType.Cobblestone);
    // Secret damp alley behind Town Hall (cols 2..11, rows 3..5) -> Card #03!
    this.fillRectTiles(2, 3, 10, 3, TileType.Cobblestone);
    this.fillRectTiles(2, 6, 2, 4, TileType.Cobblestone);
    // Clock Tower forecourt & rear passage
    this.fillRectTiles(12, 5, 6, 2, TileType.Cobblestone);
    // Rear herb garden path behind Dona Clara's Bakery (cols 19..27, rows 3..5) -> Card #04!
    this.fillRectTiles(19, 3, 9, 3, TileType.Cobblestone);
    this.fillRectTiles(26, 6, 2, 5, TileType.Cobblestone);
    // Mossy planter strip around the Gazebo corners for cozy greenery contrast
    this.setTile(12, 10, TileType.GrassWild);
    this.setTile(17, 10, TileType.GrassWild);
    this.setTile(12, 13, TileType.GrassWild);
    this.setTile(17, 13, TileType.GrassWild);

    // 3. World boundaries (leaving North cols 11..12, East rows 10..11, South cols 14..15, West rows 10..11 open!)
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      // Northern treeline wall split around Church avenue (cols 11..12)
      { x: 0, y: 0, w: 11 * T - 2, h: 2 * T + 12 },
      { x: 13 * T + 2, y: 0, w: this.width - (13 * T + 2), h: 2 * T + 12 },
      // Southern stone curb & trees split around Beach avenue (cols 14..15)
      { x: 0, y: 18 * T + 6, w: 14 * T - 2, h: 2 * T },
      { x: 16 * T + 2, y: 18 * T + 6, w: this.width - (16 * T + 2), h: 2 * T },
      // Eastern border trees split around Gym avenue (rows 10..11)
      { x: 28 * T + 6, y: 0, w: 2 * T, h: 10 * T - 2 },
      { x: 28 * T + 6, y: 12 * T + 2, w: 2 * T, h: this.height - (12 * T + 2) }
    );

    // Exits from Cinzaverde Square
    this.northExitZone = { x: 11 * T, y: 0, w: 2 * T, h: 28 };
    this.eastExitZone = { x: this.width - 24, y: 10 * T - 4, w: 24, h: 2 * T + 8 };
    this.southExitZone = { x: 14 * T - 4, y: this.height - 24, w: 2 * T + 8, h: 24 };

    // West entrance perimeter walls (leaving rows 10..11 open to return to Farm!)
    for (let r = 3; r <= 8; r++) {
      this.addHedgeWall(1, r);
    }
    for (let r = 13; r <= 17; r++) {
      this.addHedgeWall(1, r);
    }
    this.addGatePost(1, 9);
    this.addGatePost(1, 12);
    // East Gym entrance gateposts
    this.addGatePost(28, 9);
    this.addGatePost(28, 12);

    // 4. Colonial Town Hall ("Prefeitura") — Upper-Left (cols 3..9, rows 4..7)
    const hallX = 3 * T;
    const hallY = 4 * T;
    const hallW = 7 * T; // 224 px
    const hallH = 4 * T; // 128 px
    this.props.push({
      id: 'town-hall',
      kind: 'town-hall',
      x: hallX,
      y: hallY,
      w: hallW,
      h: hallH,
      sortY: hallY + hallH - 4,
    });
    // Collider leaves y: 76..158 completely open behind Town Hall for Card #03!
    this.colliders.push({
      x: hallX + 6,
      y: hallY + 30,
      w: hallW - 12,
      h: hallH - 34,
    });
    // Warm municipal windows on Town Hall
    this.lights.push(
      {
        x: hallX + 46,
        y: hallY + 86,
        radius: 56,
        color: 'lamp',
        intensity: 0.5,
        flickerSpeed: 2.5,
        phase: 0.3,
      },
      {
        x: hallX + hallW - 46,
        y: hallY + 86,
        radius: 56,
        color: 'lamp',
        intensity: 0.5,
        flickerSpeed: 2.9,
        phase: 1.7,
      }
    );

    // 4b. Notice Board ("Mural de Avisos") in front of Town Hall (col 4, row 8)
    const boardX = 4 * T + 2;
    const boardY = 8 * T + 4;
    this.props.push({
      id: 'notice-board',
      kind: 'notice-board',
      x: boardX,
      y: boardY,
      w: 36,
      h: 34,
      sortY: boardY + 30,
    });
    this.colliders.push({
      x: boardX + 4,
      y: boardY + 14,
      w: 28,
      h: 16,
    });
    this.noticeBoardZone = { x: boardX + 18, y: boardY + 28, radius: 48 };

    // 5. Crooked Clock Tower ("Torre do Relógio Torta") — Center-North (cols 13..16, rows 2..6)
    const towerX = 13 * T;
    const towerY = 2 * T - 10;
    const towerW = 4 * T; // 128 px
    const towerH = 5 * T + 10; // 170 px
    this.props.push({
      id: 'clock-tower',
      kind: 'clock-tower',
      x: towerX,
      y: towerY,
      w: towerW,
      h: towerH,
      sortY: towerY + towerH - 6,
    });
    this.colliders.push({
      x: towerX + 20,
      y: 5 * T + 4,
      w: towerW - 40,
      h: 2 * T - 8,
    });
    // Warm clock-face dial glow
    this.lights.push({
      x: towerX + towerW * 0.5 + 2,
      y: towerY + 56,
      radius: 68,
      color: 'lamp',
      intensity: 0.58,
      flickerSpeed: 1.6,
      phase: 0.5,
    });

    // 6. Central Ivy-Draped Gazebo ("Coreto Central com Hera") — Center (cols 13..16, rows 10..13)
    const gazX = 13 * T;
    const gazY = 10 * T - 12;
    const gazW = 4 * T; // 128 px
    const gazH = 4 * T + 12; // 140 px
    this.props.push({
      id: 'central-gazebo',
      kind: 'gazebo',
      x: gazX,
      y: gazY,
      w: gazW,
      h: gazH,
      sortY: gazY + gazH - 8,
    });
    this.colliders.push({
      x: gazX + 14,
      y: 11 * T + 4,
      w: gazW - 28,
      h: 2 * T + 18,
    });

    // 7. Cozy Bakery of Dona Clara ("Padaria da Dona Clara") — Right (cols 19..24, rows 5..8)
    const bakX = 19 * T;
    const bakY = 5 * T;
    const bakW = 6 * T; // 192 px
    const bakH = 4 * T; // 128 px
    this.props.push({
      id: 'clara-bakery',
      kind: 'bakery',
      x: bakX,
      y: bakY,
      w: bakW,
      h: bakH,
      sortY: bakY + bakH - 4,
    });
    // Collider starts at y = 190 so rear herb-garden path (y: 76..190) stays open for Card #04!
    this.colliders.push({
      x: bakX + 6,
      y: bakY + 30,
      w: bakW - 12,
      h: bakH - 34,
    });
    // Warm golden bakery windows (#E8A849)
    this.lights.push(
      {
        x: bakX + 38,
        y: bakY + 90,
        radius: 68,
        color: 'lamp',
        intensity: 0.68,
        flickerSpeed: 3.4,
        phase: 0.8,
      },
      {
        x: bakX + bakW - 38,
        y: bakY + 90,
        radius: 68,
        color: 'lamp',
        intensity: 0.68,
        flickerSpeed: 2.8,
        phase: 2.1,
      }
    );

    // 7b. Interactive Bakery Counter ("Balcão da Padaria") in front of Bakery
    const cntX = 20 * T + 18;
    const cntY = 9 * T + 4;
    this.props.push({
      id: 'bakery-counter',
      kind: 'bakery-counter',
      x: cntX,
      y: cntY,
      w: 84,
      h: 28,
      sortY: cntY + 24,
    });
    this.colliders.push({
      x: cntX + 4,
      y: cntY + 10,
      w: 76,
      h: 14,
    });
    this.bakeryCounterZone = { x: cntX + 42, y: cntY + 22, radius: 56 };

    // 7c. Lush Ash-Fennel Planters behind Dona Clara's Bakery (hiding Card #04 at 21*T+16, 4*T+8)
    const planterPositions = [
      { col: 20, row: 4 },
      { col: 21, row: 4 },
      { col: 23, row: 4 },
    ];
    for (let i = 0; i < planterPositions.length; i++) {
      const p = planterPositions[i];
      const px = p.col * T + 2;
      const py = p.row * T + 18;
      this.props.push({
        id: `fennel-planter-${i}`,
        kind: 'fennel-planter',
        x: px,
        y: py,
        w: 36,
        h: 26,
        sortY: py + 22,
        variant: i,
      });
    }

    // 7d. Stage 07 — Helena's Forge Chimney & Scrap Pile (NE Square, hiding Card #05 behind it!)
    const forgeX = 26 * T - 2; // 830
    const forgeY = 3 * T + 14; // 110
    this.props.push({
      id: 'helena-forge',
      kind: 'helena-forge',
      x: forgeX,
      y: forgeY,
      w: 52,
      h: 46,
      sortY: forgeY + 40,
    });
    // Collider leaves y: 76..126 open behind Helena's chimney/scrap for Card #05!
    this.colliders.push({
      x: forgeX + 4,
      y: forgeY + 18,
      w: 44,
      h: 24,
    });
    this.lights.push({
      x: forgeX + 18,
      y: forgeY + 26,
      radius: 44,
      color: 'lamp',
      intensity: 0.48,
      flickerSpeed: 4.2,
      phase: 1.9,
    });

    // 8. NPCs in Cinzaverde Square: Mayor Bartolomeu & Dona Clara
    const bartX = 7 * T + 16;
    const bartY = 9 * T + 10;
    this.addNpcEntity(
      'npc-bartolomeu',
      'bartolomeu',
      'bartolomeu',
      'npcBartolomeuName',
      'npcBartolomeuTitle',
      bartX,
      bartY,
      {
        patrolSpeed: 24,
        patrolWaypoints: [
          { x: bartX, y: bartY },
          { x: 5 * T + 22, y: 9 * T + 14 },
          { x: 9 * T + 6, y: 9 * T + 12 },
        ],
      }
    );

    const claraX = 19 * T + 10;
    const claraY = 9 * T + 18;
    this.addNpcEntity(
      'npc-clara',
      'clara',
      'clara',
      'npcClaraName',
      'npcClaraTitle',
      claraX,
      claraY,
      {
        patrolSpeed: 28,
        patrolWaypoints: [
          { x: claraX, y: claraY },
          { x: 22 * T + 4, y: 9 * T + 20 },
          { x: 20 * T + 22, y: 10 * T + 8 },
        ],
      }
    );

    // 8b. Stage 08B — 3 Urban Shop Pavilions around Cinzaverde Square
    // 1) Tailor Shop ("Alfaiataria Agulha-Dourada") — SW-West (cols 3..5, rows 13..14)
    const tailorX = 3 * T + 4;
    const tailorY = 13 * T + 6;
    this.props.push({
      id: 'shop-tailor',
      kind: 'shop-tailor',
      x: tailorX,
      y: tailorY,
      w: 92,
      h: 64,
      sortY: tailorY + 58,
    });
    this.colliders.push({ x: tailorX + 6, y: tailorY + 26, w: 80, h: 32 });
    this.shopZones.push({ shopId: 'tailor', x: tailorX + 46, y: tailorY + 64, radius: 52 });

    // 2) General Store ("Loja Geral Vento-Sul") — South-West (cols 8..10, rows 15..16)
    const genX = 8 * T + 2;
    const genY = 14 * T + 26;
    this.props.push({
      id: 'shop-general',
      kind: 'shop-general',
      x: genX,
      y: genY,
      w: 94,
      h: 64,
      sortY: genY + 58,
    });
    this.colliders.push({ x: genX + 6, y: genY + 26, w: 82, h: 32 });
    this.shopZones.push({ shopId: 'general', x: genX + 47, y: genY + 20, radius: 54 });

    // 3) Furniture & Decor Shop ("Marcenaria Lenha-Forte") — South-East (cols 21..24, rows 14..15)
    const furnX = 21 * T + 4;
    const furnY = 14 * T + 8;
    this.props.push({
      id: 'shop-furniture',
      kind: 'shop-furniture',
      x: furnX,
      y: furnY,
      w: 102,
      h: 66,
      sortY: furnY + 60,
    });
    this.colliders.push({ x: furnX + 6, y: furnY + 26, w: 90, h: 34 });
    this.shopZones.push({ shopId: 'furniture', x: furnX + 51, y: furnY + 18, radius: 54 });

    // 8c. Romanceable Townsfolk across Cinzaverde Square (Helena, Silas, Livia + Shopkeepers Lucas, Rafael, Beatriz)
    const romancePlacements: Array<{
      id: string;
      npcId: NpcId;
      kind: PropKind;
      nameKey: NpcEntity['nameKey'];
      titleKey: NpcEntity['titleKey'];
      x: number;
      y: number;
    }> = [
      {
        id: 'npc-helena',
        npcId: 'helena',
        kind: 'helena',
        nameKey: 'npcHelenaName',
        titleKey: 'npcHelenaTitle',
        x: 25 * T + 12,
        y: 5 * T + 18,
      },
      {
        id: 'npc-silas',
        npcId: 'silas',
        kind: 'silas',
        nameKey: 'npcSilasName',
        titleKey: 'npcSilasTitle',
        x: 10 * T + 8,
        y: 5 * T + 16,
      },
      {
        id: 'npc-livia',
        npcId: 'livia',
        kind: 'livia',
        nameKey: 'npcLiviaName',
        titleKey: 'npcLiviaTitle',
        x: 11 * T + 24,
        y: 12 * T + 12,
      },
      {
        id: 'npc-beatriz',
        npcId: 'beatriz',
        kind: 'beatriz',
        nameKey: 'npcBeatrizName',
        titleKey: 'npcBeatrizTitle',
        x: 6 * T + 16,
        y: 14 * T + 26,
      },
      {
        id: 'npc-lucas',
        npcId: 'lucas',
        kind: 'lucas',
        nameKey: 'npcLucasName',
        titleKey: 'npcLucasTitle',
        x: 11 * T + 18,
        y: 16 * T + 10,
      },
      {
        id: 'npc-rafael',
        npcId: 'rafael',
        kind: 'rafael',
        nameKey: 'npcRafaelName',
        titleKey: 'npcRafaelTitle',
        x: 20 * T + 6,
        y: 15 * T + 18,
      },
    ];

    for (const p of romancePlacements) {
      let patrolWaypoints: Array<{ x: number; y: number }> | undefined;
      if (p.npcId === 'livia') {
        patrolWaypoints = [
          { x: p.x, y: p.y },
          { x: p.x - 24, y: p.y + 18 },
          { x: p.x + 14, y: p.y + 24 },
        ];
      } else if (p.npcId === 'silas') {
        patrolWaypoints = [
          { x: p.x, y: p.y },
          { x: p.x + 34, y: p.y + 6 },
        ];
      } else if (p.npcId === 'lucas') {
        patrolWaypoints = [
          { x: p.x, y: p.y },
          { x: p.x + 34, y: p.y - 4 },
        ];
      } else if (p.npcId === 'helena') {
        patrolWaypoints = [
          { x: p.x, y: p.y },
          { x: p.x - 28, y: p.y + 12 },
          { x: p.x + 12, y: p.y + 18 },
        ];
      } else if (p.npcId === 'beatriz') {
        patrolWaypoints = [
          { x: p.x, y: p.y },
          { x: p.x + 28, y: p.y + 4 },
          { x: p.x + 12, y: p.y - 10 },
        ];
      } else if (p.npcId === 'rafael') {
        patrolWaypoints = [
          { x: p.x, y: p.y },
          { x: p.x + 32, y: p.y },
          { x: p.x + 16, y: p.y + 12 },
        ];
      }
      this.addNpcEntity(p.id, p.npcId, p.kind, p.nameKey, p.titleKey, p.x, p.y, {
        patrolWaypoints,
        patrolSpeed: 23,
      });
    }

    // 9. 5 Wrought-Iron Street Lamps that automatically ignite at twilight/night (#E8A849)
    const ironLamps = [
      { col: 5, row: 9 },
      { col: 10, row: 7 },
      { col: 18, row: 7 },
      { col: 12, row: 16 },
      { col: 18, row: 16 },
    ];
    for (let i = 0; i < ironLamps.length; i++) {
      this.addIronLamp(ironLamps[i].col, ironLamps[i].row, i);
    }

    // 10. Framing Cozy-Gothic Pines leaving North (cols 11..12), East (rows 10..11), and South (cols 14..15) avenues open
    for (let c = 0; c < this.cols; c += 2) {
      if (c >= 10 && c <= 13) continue;
      this.addTree(c * T + ((c % 3) * 3 - 4), 0 * T + 2, c % 3);
    }
    for (const c of [0, 1, 2, 18, 28, 29]) {
      this.addTree(c * T + 2, 1 * T + 6, (c + 1) % 3);
    }
    for (const r of [4, 7, 13, 16, 18]) {
      this.addTree(-8, r * T - 6, r % 3);
    }
    for (const r of [4, 7, 13, 16, 18]) {
      this.addTree(28 * T + 10, r * T - 6, (r + 2) % 3);
    }
    for (let c = 2; c <= 27; c += 3) {
      if (c >= 13 && c <= 16) continue;
      this.addTree(c * T, 18 * T + 4, c % 3);
    }
    this.addRock(3 * T + 6, 16 * T + 16, 0);
    this.addRock(26 * T + 4, 15 * T + 10, 1);
  }

  private addNpcEntity(
    id: string,
    npcId: NpcId,
    kind: PropKind,
    nameKey: NpcEntity['nameKey'],
    titleKey: NpcEntity['titleKey'],
    x: number,
    y: number,
    opts?: {
      patrolWaypoints?: Array<{ x: number; y: number }>;
      patrolSpeed?: number;
      isExercising?: boolean;
    }
  ): void {
    const prop: WorldProp = {
      id,
      kind,
      x: x - 18,
      y: y - 46,
      w: 36,
      h: 52,
      sortY: y,
    };
    const col: Rect = {
      x: x - 10,
      y: y - 10,
      w: 20,
      h: 14,
    };
    this.props.push(prop);
    this.colliders.push(col);

    // Deterministic unique phase per NPC so breathing is always organic & asynchronous
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = (hash * 31 + id.charCodeAt(i)) % 360;
    }
    const phaseOffset = (hash / 360) * Math.PI * 2;

    this.npcs.push({
      id,
      npcId,
      nameKey,
      titleKey,
      x,
      y,
      homeX: x,
      homeY: y,
      interactRadius: 58,
      phaseOffset,
      dir: 'down',
      isMoving: false,
      animFrame: 0,
      animTimer: 0,
      lookAroundTimer: 1.4 + (hash % 18) * 0.1,
      walkTimer: 0,
      facingLeft: false,
      isExercising: opts?.isExercising,
      patrolWaypoints: opts?.patrolWaypoints,
      patrolIndex: 0,
      patrolWaitTimer: 0.8 + (hash % 24) * 0.1,
      patrolSpeed: opts?.patrolSpeed ?? 24,
      propRef: prop,
      colliderRef: col,
    });
  }

  /**
   * Stage 08B: Visitable Farmhouse Interior ("Interior da Casa")
   * Cozy warm timber room with Bed (sleep prompt), Stone Hearth, and dynamic purchased furniture!
   */
  private buildHouseInterior(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DarkForestFloor);
    this.fillRectTiles(9, 6, 12, 9, TileType.WoodFloor);
    this.fillRectTiles(14, 14, 2, 2, TileType.WoodFloor);

    // Room wall colliders (room spans cols 9..20, rows 6..14)
    this.colliders.push(
      { x: 0, y: 0, w: this.width, h: 6 * T + 16 },
      { x: 0, y: 0, w: 9 * T + 6, h: this.height },
      { x: 21 * T - 6, y: 0, w: this.width - (21 * T - 6), h: this.height },
      // South wall split around door (cols 14..15)
      { x: 0, y: 14 * T + 22, w: 14 * T - 2, h: this.height },
      { x: 16 * T + 2, y: 14 * T + 22, w: this.width, h: this.height },
      { x: 0, y: 15 * T + 26, w: this.width, h: 64 }
    );

    // South door exit back to Deep-Root Farm
    this.southExitZone = { x: 14 * T, y: 15 * T + 4, w: 2 * T, h: 24 };

    // Warm stone hearth at upper center
    const hearthX = 13 * T + 4;
    const hearthY = 6 * T - 10;
    this.props.push({
      id: 'house-hearth',
      kind: 'house-hearth',
      x: hearthX,
      y: hearthY,
      w: 58,
      h: 48,
      sortY: hearthY + 42,
    });
    this.colliders.push({ x: hearthX + 4, y: hearthY + 20, w: 50, h: 24 });
    this.lights.push({
      x: hearthX + 29,
      y: hearthY + 32,
      radius: 115,
      color: 'lamp',
      intensity: 0.78,
      flickerSpeed: 4.5,
      phase: 0.2,
    });

    // Cozy Farmhouse Bed on West wall (interactable to open Sleep Prompt!)
    const bedX = 9 * T + 14;
    const bedY = 8 * T + 6;
    this.props.push({
      id: 'house-bed',
      kind: 'house-bed',
      x: bedX,
      y: bedY,
      w: 48,
      h: 64,
      sortY: bedY + 56,
    });
    this.colliders.push({ x: bedX + 4, y: bedY + 12, w: 40, h: 46 });
    this.bedZone = { x: bedX + 48, y: bedY + 36, radius: 58 };
  }

  /**
   * Updates visible furniture pieces inside the Farmhouse Interior when purchased at Rafael's shop.
   */
  public applyHouseFurniture(ownedFurniture: FurnitureId[], hasChild: boolean): void {
    if (this.id !== 'house') return;
    const T = this.tileSize;
    // Remove previous dynamic furniture props & table-lamp light
    this.props = this.props.filter((p) => !p.id.startsWith('dyn-furn-'));
    this.lights = this.lights.slice(0, 1); // Keep base hearth light

    if (ownedFurniture.includes('rug_rustic')) {
      this.props.push({
        id: 'dyn-furn-rug',
        kind: 'house-rug',
        x: 13 * T + 8,
        y: 10 * T + 12,
        w: 112,
        h: 72,
        sortY: 1, // Always beneath player feet
      });
    }

    if (ownedFurniture.includes('bookshelf')) {
      const bx = 10 * T + 26;
      const by = 6 * T + 4;
      this.props.push({
        id: 'dyn-furn-bookshelf',
        kind: 'house-bookshelf',
        x: bx,
        y: by,
        w: 44,
        h: 44,
        sortY: by + 38,
      });
    }

    if (ownedFurniture.includes('painting_cinzaverde')) {
      const px = 16 * T + 6;
      const py = 5 * T + 26;
      this.props.push({
        id: 'dyn-furn-painting',
        kind: 'house-painting',
        x: px,
        y: py,
        w: 46,
        h: 34,
        sortY: py + 24,
      });
    }

    if (ownedFurniture.includes('table_lamp')) {
      const lx = 18 * T + 16;
      const ly = 8 * T + 4;
      this.props.push({
        id: 'dyn-furn-lamp',
        kind: 'house-table-lamp',
        x: lx,
        y: ly,
        w: 32,
        h: 40,
        sortY: ly + 34,
      });
      this.lights.push({
        x: lx + 16,
        y: ly + 12,
        radius: 105,
        color: 'lamp',
        intensity: 0.72,
        flickerSpeed: 3.2,
        phase: 1.4,
      });
    }

    if (ownedFurniture.includes('wooden_crib')) {
      const cx = 18 * T + 8;
      const cy = 11 * T + 6;
      this.props.push({
        id: 'dyn-furn-crib',
        kind: hasChild ? 'house-crib-baby' : 'house-crib',
        x: cx,
        y: cy,
        w: 50,
        h: 44,
        sortY: cy + 38,
      });
      if (hasChild) {
        this.lights.push({
          x: cx + 25,
          y: cy + 20,
          radius: 56,
          color: 'rune',
          intensity: 0.45,
          flickerSpeed: 2.2,
          phase: 0.9,
        });
      }
    }
  }

  /**
   * Stage 08B: Praça da Igreja ("Church Square")
   * Accessible north from Cinzaverde Square. Ancient stone chapel with illuminated stained glass,
   * bell tower, stone benches (Card #08 hidden under the farthest east bench!), lily planters,
   * Padre Tenório, Beata Maria Helena, and Arthur Sombrio.
   */
  private buildChurchSquare(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.Grass);

    // Soft wild-grass perimeter
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (r < 3 || r > 17 || c < 3 || c > 26) {
          this.setTile(c, r, TileType.GrassWild);
        }
      }
    }

    // Cobblestone churchyard courtyard & south entrance road back to Cinzaverde Square
    this.fillRectTiles(13, 15, 4, 5, TileType.Cobblestone);
    this.fillRectTiles(5, 8, 20, 8, TileType.Cobblestone);
    this.fillRectTiles(10, 6, 10, 3, TileType.Cobblestone);
    this.fillRectTiles(24, 11, 3, 3, TileType.Cobblestone);

    // Boundaries leaving South exit (cols 13..16) open back to Square
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      { x: 0, y: 0, w: this.width, h: 2 * T + 12 },
      { x: 0, y: 0, w: 2 * T + 8, h: this.height },
      { x: 27 * T + 20, y: 0, w: 3 * T, h: this.height },
      { x: 0, y: 18 * T + 8, w: 13 * T - 2, h: 2 * T },
      { x: 17 * T + 2, y: 18 * T + 8, w: this.width, h: 2 * T }
    );
    this.southExitZone = { x: 13 * T, y: this.height - 24, w: 4 * T, h: 24 };

    // Ancient Stone Chapel (cols 10..19, rows 2..7)
    const chapX = 10 * T;
    const chapY = 2 * T + 4;
    const chapW = 8 * T; // 256px
    const chapH = 5 * T; // 160px
    this.props.push({
      id: 'ancient-chapel',
      kind: 'chapel',
      x: chapX,
      y: chapY,
      w: chapW,
      h: chapH,
      sortY: chapY + chapH - 4,
    });
    this.colliders.push({ x: chapX + 8, y: chapY + 42, w: chapW - 16, h: chapH - 46 });
    // Stained glass windows glowing #E8A849 at night
    this.lights.push(
      {
        x: chapX + 58,
        y: chapY + 96,
        radius: 86,
        color: 'lamp',
        intensity: 0.9,
        flickerSpeed: 1.8,
        phase: 0.3,
        nightOnly: true,
      },
      {
        x: chapX + chapW - 58,
        y: chapY + 96,
        radius: 86,
        color: 'lamp',
        intensity: 0.9,
        flickerSpeed: 2.0,
        phase: 1.6,
        nightOnly: true,
      },
      {
        x: chapX + chapW / 2,
        y: chapY + 62,
        radius: 95,
        color: 'lamp',
        intensity: 0.85,
        flickerSpeed: 1.4,
        phase: 0.9,
        nightOnly: true,
      }
    );

    // Tall Stone Bell Tower right beside Chapel (cols 18..20, rows 1..6)
    const bellX = 18 * T + 6;
    const bellY = 1 * T + 8;
    this.props.push({
      id: 'bell-tower',
      kind: 'bell-tower',
      x: bellX,
      y: bellY,
      w: 84,
      h: 172,
      sortY: bellY + 166,
    });
    this.colliders.push({ x: bellX + 10, y: bellY + 112, w: 64, h: 52 });

    // Manuscript Lectern beside chapel arch for daily Wisdom/Arcane study
    const lecX = 9 * T - 6;
    const lecY = 7 * T + 10;
    this.props.push({
      id: 'chapel-lectern',
      kind: 'chapel-lectern',
      x: lecX,
      y: lecY,
      w: 32,
      h: 36,
      sortY: lecY + 30,
    });
    this.colliders.push({ x: lecX + 6, y: lecY + 16, w: 20, h: 16 });
    this.chapelLecternZone = { x: lecX + 16, y: lecY + 26, radius: 50 };

    // 4 Stone Benches in the churchyard — Farthest East bench (col 25, row 12) hides Card #08!
    const benches = [
      { col: 7, row: 11 },
      { col: 7, row: 14 },
      { col: 21, row: 14 },
      { col: 25, row: 12 }, // Farthest stone bench -> Card #08!
    ];
    benches.forEach((b, i) => {
      const bx = b.col * T - 8;
      const by = b.row * T;
      this.props.push({
        id: `stone-bench-${i}`,
        kind: 'stone-bench',
        x: bx,
        y: by,
        w: 52,
        h: 24,
        sortY: by + 20,
      });
      this.colliders.push({ x: bx + 4, y: by + 8, w: 44, h: 12 });
    });

    // Lily Planters flanking the churchyard
    const lilies = [
      { col: 11, row: 8 },
      { col: 17, row: 8 },
      { col: 11, row: 14 },
      { col: 18, row: 14 },
    ];
    lilies.forEach((l, i) => {
      const lx = l.col * T;
      const ly = l.row * T;
      this.props.push({
        id: `lily-planter-${i}`,
        kind: 'lily-planter',
        x: lx,
        y: ly,
        w: 32,
        h: 26,
        sortY: ly + 22,
      });
      this.colliders.push({ x: lx + 4, y: ly + 10, w: 24, h: 12 });
    });

    // Iron Street Lamps
    this.addIronLamp(9, 10, 0);
    this.addIronLamp(20, 10, 1);
    this.addIronLamp(12, 16, 2);
    this.addIronLamp(17, 16, 3);

    // NPCs: Padre Tenório, Beata Maria Helena, and Arthur Sombrio (with calm churchyard patrols)
    this.addNpcEntity(
      'npc-tenorio',
      'tenorio',
      'tenorio',
      'npcTenorioName',
      'npcTenorioTitle',
      14 * T + 16,
      9 * T + 10,
      {
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 14 * T + 16, y: 9 * T + 10 },
          { x: 12 * T + 22, y: 9 * T + 14 },
          { x: 16 * T + 6, y: 9 * T + 14 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-maria-helena',
      'maria_helena',
      'maria_helena',
      'npcMariaHelenaName',
      'npcMariaHelenaTitle',
      17 * T + 18,
      11 * T + 14,
      {
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 17 * T + 18, y: 11 * T + 14 },
          { x: 18 * T + 18, y: 12 * T + 16 },
          { x: 16 * T + 10, y: 12 * T + 14 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-arthur',
      'arthur',
      'arthur',
      'npcArthurName',
      'npcArthurTitle',
      8 * T + 28,
      12 * T + 16,
      {
        patrolSpeed: 23,
        patrolWaypoints: [
          { x: 8 * T + 28, y: 12 * T + 16 },
          { x: 9 * T + 16, y: 14 * T + 4 },
        ],
      }
    );

    // Framing Pines around Churchyard
    for (let c = 0; c < this.cols; c += 2) {
      if (c >= 9 && c <= 21) continue;
      this.addTree(c * T, 1 * T, c % 3);
    }
    for (const r of [4, 7, 10, 13, 16]) {
      this.addTree(1 * T - 6, r * T, r % 3);
      this.addTree(27 * T + 12, r * T, (r + 1) % 3);
    }
    for (let c = 2; c <= 26; c += 3) {
      if (c >= 12 && c <= 17) continue;
      this.addTree(c * T, 18 * T + 4, c % 3);
    }
  }

  /**
   * Stage 08B: Academia Ferro & Vigor ("Iron & Vigor Gym")
   * Accessible east from Cinzaverde Square. Victorian timber & cast-iron gym hall with
   * Weights (Strength), Mirror (Charisma), Rope Circuit (Endurance), Mestre Bruto & Camila Ritmo.
   */
  private buildGym(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DarkForestFloor);
    this.fillRectTiles(4, 4, 22, 12, TileType.WoodFloor);
    this.fillRectTiles(0, 9, 5, 3, TileType.Cobblestone);

    // Colliders leaving West exit (rows 9..11) open back to Square
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: 0, w: this.width, h: 4 * T + 12 },
      { x: 0, y: 16 * T - 4, w: this.width, h: 4 * T },
      { x: 26 * T - 4, y: 0, w: 4 * T, h: this.height },
      { x: 0, y: 0, w: 4 * T + 4, h: 9 * T - 2 },
      { x: 0, y: 12 * T + 2, w: 4 * T + 4, h: this.height }
    );
    this.westExitZone = { x: 0, y: 9 * T - 4, w: 24, h: 3 * T + 8 };

    // Warm Victorian brass gym lights
    this.lights.push(
      { x: 9 * T, y: 6 * T, radius: 130, color: 'lamp', intensity: 0.72, flickerSpeed: 2.2, phase: 0.2 },
      { x: 15 * T, y: 6 * T, radius: 130, color: 'lamp', intensity: 0.72, flickerSpeed: 2.5, phase: 1.3 },
      { x: 21 * T, y: 6 * T, radius: 130, color: 'lamp', intensity: 0.72, flickerSpeed: 2.1, phase: 2.4 }
    );

    // 1. Cast-Iron Weights & Barbell Rack (Strength)
    const wtX = 7 * T + 8;
    const wtY = 6 * T + 10;
    this.props.push({
      id: 'gym-weights',
      kind: 'gym-weights',
      x: wtX,
      y: wtY,
      w: 84,
      h: 48,
      sortY: wtY + 40,
    });
    this.colliders.push({ x: wtX + 6, y: wtY + 18, w: 72, h: 24 });
    this.gymZones.push({ activityId: 'weights', x: wtX + 42, y: wtY + 46, radius: 56 });

    // 2. Victorian Posture & Oratory Mirror (Charisma)
    const mirX = 14 * T;
    const mirY = 5 * T + 8;
    this.props.push({
      id: 'gym-mirror',
      kind: 'gym-mirror',
      x: mirX,
      y: mirY,
      w: 68,
      h: 64,
      sortY: mirY + 56,
    });
    this.colliders.push({ x: mirX + 6, y: mirY + 34, w: 56, h: 24 });
    this.gymZones.push({ activityId: 'mirror', x: mirX + 34, y: mirY + 62, radius: 56 });

    // 3. Heavy Battle-Rope & Stamina Circuit (Endurance)
    const ropeX = 20 * T + 8;
    const ropeY = 6 * T + 12;
    this.props.push({
      id: 'gym-ropes',
      kind: 'gym-ropes',
      x: ropeX,
      y: ropeY,
      w: 88,
      h: 52,
      sortY: ropeY + 44,
    });
    this.colliders.push({ x: ropeX + 6, y: ropeY + 20, w: 76, h: 26 });
    this.gymZones.push({ activityId: 'ropes', x: ropeX + 44, y: ropeY + 50, radius: 56 });

    // 2 Gym NPCs: Mestre Bruto Valente & Camila Ritmo actively training & patrolling the gym floor
    this.addNpcEntity(
      'npc-bruto',
      'bruto',
      'bruto',
      'npcBrutoName',
      'npcBrutoTitle',
      9 * T + 10,
      12 * T + 12,
      {
        patrolSpeed: 28,
        isExercising: true,
        patrolWaypoints: [
          { x: 9 * T + 10, y: 12 * T + 12 },
          { x: 12 * T + 12, y: 12 * T + 12 },
          { x: 10 * T + 16, y: 13 * T + 14 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-camila',
      'camila',
      'camila',
      'npcCamilaName',
      'npcCamilaTitle',
      17 * T + 12,
      12 * T + 12,
      {
        patrolSpeed: 40,
        isExercising: true,
        patrolWaypoints: [
          { x: 17 * T + 12, y: 12 * T + 12 },
          { x: 21 * T + 16, y: 12 * T + 12 },
          { x: 19 * T + 8, y: 13 * T + 16 },
        ],
      }
    );
  }

  /**
   * Stage 08B/08C: Praia & Cais da Neblina ("Beach & Mist Pier")
   * Accessible south from Cinzaverde Square. Coastal boardwalk, misty dark ocean water,
   * Sofia Maré-Alta's Tackle Shop, Mateus das Docas, fishing piers (Stardew-style Fishing),
   * eastern abandoned pier (Card #09 after 17:00), and glowing Ghost Ship water spot (Card #10).
   */
  private buildBeachSquare(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.GrassWild);

    // Coastal cobblestone plaza (rows 2..10), timber pier boardwalk (rows 11..13), misty ocean (rows 14..19)
    this.fillRectTiles(13, 0, 4, 4, TileType.Cobblestone);
    this.fillRectTiles(4, 4, 22, 7, TileType.Cobblestone);
    this.fillRectTiles(3, 11, 24, 3, TileType.WoodFloor);
    this.fillRectTiles(0, 14, 30, 6, TileType.Water);
    // Main central fishing pier jetty (cols 12..17, rows 14..16)
    this.fillRectTiles(12, 14, 6, 3, TileType.WoodFloor);
    // Western fishing jetty (cols 5..7, rows 14..15)
    this.fillRectTiles(5, 14, 3, 2, TileType.WoodFloor);
    // Abandoned eastern jetty (cols 22..26, rows 14..15) — Card #09 hides at the east tip!
    this.fillRectTiles(22, 14, 5, 2, TileType.WoodFloor);

    // Colliders leaving North exit (cols 13..16) open back to Square & allowing full pier walkability
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: 0, w: 13 * T - 2, h: 3 * T + 12 },
      { x: 17 * T + 2, y: 0, w: this.width, h: 3 * T + 12 },
      { x: 0, y: 0, w: 3 * T, h: this.height },
      { x: 27 * T, y: 0, w: 3 * T, h: this.height },
      // Water edge colliders flanking the three jetties
      { x: 0, y: 14 * T - 2, w: 5 * T, h: 6 * T },
      { x: 5 * T, y: 16 * T - 4, w: 3 * T, h: 4 * T },
      { x: 8 * T, y: 14 * T - 2, w: 4 * T, h: 6 * T },
      { x: 12 * T, y: 17 * T - 4, w: 6 * T, h: 3 * T },
      { x: 18 * T, y: 14 * T - 2, w: 4 * T, h: 6 * T },
      { x: 22 * T, y: 16 * T - 4, w: 5 * T, h: 4 * T },
      { x: 27 * T, y: 14 * T - 2, w: 3 * T, h: 6 * T }
    );
    this.northExitZone = { x: 13 * T, y: 0, w: 4 * T, h: 28 };

    // Fishable pier edge zones (stand anywhere along the boardwalk / jetties facing water!)
    this.fishingZones.push(
      // Main central jetty edge (includes Ghost Ship Card #10 shimmer water right in front)
      {
        x: 11 * T + 16,
        y: 15 * T,
        w: 7 * T,
        h: 2 * T + 12,
        waterX: 15 * T,
        waterY: 17 * T + 22,
        isGhostShipSpot: true,
      },
      // Western boardwalk & jetty
      {
        x: 3 * T,
        y: 12 * T + 12,
        w: 9 * T,
        h: 4 * T,
        waterX: 6 * T + 16,
        waterY: 16 * T + 24,
      },
      // Eastern boardwalk & abandoned pier
      {
        x: 18 * T,
        y: 12 * T + 12,
        w: 9 * T,
        h: 4 * T,
        waterX: 24 * T,
        waterY: 16 * T + 24,
      }
    );
    this.ghostShipWaterSpot = { x: 15 * T, y: 17 * T + 22 };

    // Sofia Maré-Alta's Beach & Pier Tackle Shop
    const shX = 6 * T + 8;
    const shY = 5 * T + 4;
    this.props.push({
      id: 'shop-beach',
      kind: 'shop-beach',
      x: shX,
      y: shY,
      w: 112,
      h: 72,
      sortY: shY + 64,
    });
    this.colliders.push({ x: shX + 6, y: shY + 26, w: 100, h: 38 });
    this.shopZones.push({ shopId: 'beach', x: shX + 56, y: shY + 72, radius: 58 });

    // Pier wooden bollards along the boardwalk
    for (const col of [4, 11, 18, 21, 26]) {
      this.props.push({
        id: `pier-bollard-${col}`,
        kind: 'pier-bollard',
        x: col * T + 8,
        y: 13 * T + 8,
        w: 16,
        h: 22,
        sortY: 13 * T + 26,
      });
    }

    // Coastal Iron Lamps
    this.addIronLamp(5, 10, 0);
    this.addIronLamp(12, 10, 1);
    this.addIronLamp(17, 10, 2);
    this.addIronLamp(24, 10, 3);

    // NPCs: Sofia Maré-Alta (Beach Shopkeeper, romanceable) & Mateus das Docas (Shipwright, romanceable)
    this.addNpcEntity(
      'npc-sofia',
      'sofia',
      'sofia',
      'npcSofiaName',
      'npcSofiaTitle',
      10 * T + 18,
      8 * T + 10,
      {
        patrolSpeed: 23,
        patrolWaypoints: [
          { x: 10 * T + 18, y: 8 * T + 10 },
          { x: 11 * T + 22, y: 8 * T + 14 },
          { x: 10 * T + 6, y: 9 * T + 4 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-mateus',
      'mateus',
      'mateus',
      'npcMateusName',
      'npcMateusTitle',
      13 * T + 16,
      14 * T + 12,
      {
        patrolSpeed: 25,
        patrolWaypoints: [
          { x: 13 * T + 16, y: 14 * T + 12 },
          { x: 16 * T + 8, y: 14 * T + 12 },
        ],
      }
    );

    // Coastal Pines along upper edges
    for (const c of [1, 3, 6, 9, 19, 22, 25, 28]) {
      this.addTree(c * T, 1 * T + 8, c % 3);
    }
  }

  /**
   * Stage 08C: Bosque dos Sussurros ("Whispering Woods") — 30x20 tiles
   * Accessible north from Deep-Root Farm. Cozy-Gothic shadowed grove with gnarled western tree
   * (Card #06), central ancient Menhir circle (Card #07), and daily forageable Hardwood,
   * bioluminescent Phosphor Mushrooms (#3FE0A0), and Rare Herbs.
   */
  private buildWhisperingWoods(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DarkForestFloor);

    // Mossy forest trails & central Menhir clearing
    this.fillRectTiles(13, 13, 4, 7, TileType.GrassWild);
    this.fillRectTiles(10, 6, 11, 8, TileType.Grass);
    this.fillRectTiles(4, 7, 7, 4, TileType.GrassWild);
    this.fillRectTiles(20, 7, 6, 5, TileType.GrassWild);

    // World & forest perimeter colliders leaving South exit (cols 13..16) open back to Farm
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: 0, w: this.width, h: 3 * T },
      { x: 0, y: 0, w: 2 * T + 10, h: this.height },
      { x: 27 * T + 14, y: 0, w: 3 * T, h: this.height },
      { x: 0, y: 17 * T + 8, w: 13 * T - 2, h: 3 * T },
      { x: 17 * T + 2, y: 17 * T + 8, w: this.width, h: 3 * T }
    );
    this.southExitZone = { x: 13 * T, y: 19 * T + 4, w: 4 * T, h: 28 };

    // Gnarled Ancient Hollow Tree (West Grove — hides Card #06!)
    const gTreeX = 3 * T + 10;
    const gTreeY = 6 * T + 2;
    this.props.push({
      id: 'woods-gnarled-tree',
      kind: 'gnarled-tree',
      x: gTreeX,
      y: gTreeY,
      w: 64,
      h: 76,
      sortY: gTreeY + 62,
    });
    this.colliders.push({ x: gTreeX + 16, y: gTreeY + 38, w: 32, h: 22 });
    this.lights.push({
      x: gTreeX + 32,
      y: gTreeY + 48,
      radius: 62,
      color: 'rune',
      intensity: 0.45,
      flickerSpeed: 2.1,
      phase: 0.3,
    });

    // Central Ancient Menhir Standing-Stone Circle (Card #07 in the exact center!)
    const centerX = 15 * T + 16;
    const centerY = 9 * T + 16;
    const stoneCount = 8;
    const ringRadius = 78;
    for (let i = 0; i < stoneCount; i++) {
      const ang = (Math.PI * 2 * i) / stoneCount;
      // Leave slight south gap so player walks effortlessly into the circle
      if (i === 2) continue;
      const sx = Math.round(centerX + Math.cos(ang) * ringRadius - 14);
      const sy = Math.round(centerY + Math.sin(ang) * (ringRadius * 0.78) - 24);
      this.props.push({
        id: `menhir-${i}`,
        kind: 'menhir-stone',
        x: sx,
        y: sy,
        w: 28,
        h: 42,
        sortY: sy + 36,
        variant: i % 3,
      });
      this.colliders.push({ x: sx + 5, y: sy + 22, w: 18, h: 14 });
    }
    this.lights.push({
      x: centerX,
      y: centerY,
      radius: 96,
      color: 'rune',
      intensity: 0.65,
      flickerSpeed: 1.9,
      phase: 1.1,
    });

    // Dense perimeter pines
    for (let c = 1; c < 29; c += 2) {
      this.addTree(c * T, 1 * T + 4, c % 3);
    }
    for (let r = 4; r <= 16; r += 3) {
      this.addTree(0 * T + 8, r * T, r % 3);
      this.addTree(27 * T + 22, r * T, (r + 1) % 3);
    }
    for (const c of [3, 6, 9, 19, 22, 25]) {
      this.addTree(c * T, 17 * T + 4, c % 3);
    }

    // Spawn daily forageable nodes
    this.respawnWoodsForage();
  }

  public respawnWoodsForage(): void {
    if (this.id !== 'woods') return;
    const T = this.tileSize;
    this.forageNodes = [
      { id: 'forage-hw-1', itemId: 'hardwood', x: 7 * T + 16, y: 12 * T + 16, collected: false },
      { id: 'forage-hw-2', itemId: 'hardwood', x: 22 * T + 16, y: 6 * T + 16, collected: false },
      { id: 'forage-hw-3', itemId: 'hardwood', x: 24 * T + 10, y: 13 * T + 16, collected: false },
      { id: 'forage-pm-1', itemId: 'phosphor_mushroom', x: 6 * T + 16, y: 6 * T + 18, collected: false },
      { id: 'forage-pm-2', itemId: 'phosphor_mushroom', x: 11 * T + 12, y: 14 * T + 10, collected: false },
      { id: 'forage-pm-3', itemId: 'phosphor_mushroom', x: 21 * T + 16, y: 10 * T + 16, collected: false },
      { id: 'forage-rh-1', itemId: 'rare_herb', x: 9 * T + 20, y: 8 * T + 16, collected: false },
      { id: 'forage-rh-2', itemId: 'rare_herb', x: 19 * T + 22, y: 12 * T + 18, collected: false },
      { id: 'forage-rh-3', itemId: 'rare_herb', x: 25 * T + 8, y: 8 * T + 20, collected: false },
    ];
  }

  public getNearestForageNode(px: number, py: number): ForageNode | null {
    let best: ForageNode | null = null;
    let bestDist = 42;
    for (const node of this.forageNodes) {
      if (node.collected) continue;
      const d = Math.hypot(px - node.x, py - node.y);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  public getFishingZoneAt(px: number, py: number): FishingZone | null {
    for (const z of this.fishingZones) {
      if (px >= z.x && px <= z.x + z.w && py >= z.y && py <= z.y + z.h) {
        return z;
      }
    }
    return null;
  }

  /**
   * Stage 08C: Minas / Catacumbas Municipais ("Municipal Catacombs")
   * Stone dungeon chamber (cols 4..25, rows 4..16 walkable) lit by warm amber torches
   * and faint emerald mist veins. Rocks, ladders, elevator, and enemies are managed live by MinesSystem.
   */
  private buildMinesChamber(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DarkForestFloor);
    this.fillRectTiles(4, 4, 22, 13, TileType.Cobblestone);

    // Outer cavern stone wall colliders
    this.colliders.push(
      { x: 0, y: 0, w: this.width, h: 4 * T },
      { x: 0, y: 17 * T, w: this.width, h: 3 * T },
      { x: 0, y: 0, w: 4 * T, h: this.height },
      { x: 26 * T, y: 0, w: 4 * T, h: this.height }
    );

    // Wall torches & subtle emerald catacomb veins
    const torchCoords: Array<[number, number]> = [
      [7, 4],
      [14, 4],
      [21, 4],
      [7, 16],
      [21, 16],
    ];
    torchCoords.forEach(([c, r], idx) => {
      this.props.push({
        id: `mine-torch-${idx}`,
        kind: 'mine-torch',
        x: c * T + 8,
        y: r * T - 8,
        w: 16,
        h: 28,
        sortY: r * T + 12,
      });
      this.lights.push({
        x: c * T + 16,
        y: r * T + 4,
        radius: 108,
        color: idx === 1 ? 'rune' : 'lamp',
        intensity: 0.78,
        flickerSpeed: 3.8 + idx * 0.4,
        phase: idx * 1.1,
      });
    });
  }

  private addHedgeWall(col: number, row: number): void {
    const T = this.tileSize;
    const x = col * T;
    const y = row * T;
    this.props.push({
      id: `hedge-${col}-${row}`,
      kind: 'hedge-wall',
      x,
      y,
      w: T,
      h: T,
      sortY: y + 26,
    });
    this.colliders.push({
      x: x + 6,
      y: y + 2,
      w: 20,
      h: T - 4,
    });
  }

  private addIronLamp(col: number, row: number, index: number): void {
    const T = this.tileSize;
    const x = col * T;
    const y = row * T;
    this.props.push({
      id: `iron-lamp-${index}`,
      kind: 'iron-lamp',
      x,
      y: y - 24,
      w: T,
      h: T + 24,
      sortY: y + 22,
      variant: index,
    });
    this.colliders.push({
      x: x + 11,
      y: y + 12,
      w: 10,
      h: 12,
    });
    this.lights.push({
      x: x + 16,
      y: y - 14,
      radius: 88,
      color: 'lamp',
      intensity: 0.85,
      flickerSpeed: 3.4 + index * 0.3,
      phase: index * 1.15,
      nightOnly: true,
    });
  }

  private addHorizontalFence(col: number, row: number): void {
    const T = this.tileSize;
    const x = col * T;
    const y = row * T;
    this.props.push({
      id: `fence-h-${col}-${row}`,
      kind: 'fence-h',
      x,
      y,
      w: T,
      h: T,
      sortY: y + 22,
    });
    this.colliders.push({
      x: x + 1,
      y: y + 12,
      w: T - 2,
      h: 14,
    });
  }

  private addVerticalFence(col: number, row: number): void {
    const T = this.tileSize;
    const x = col * T;
    const y = row * T;
    this.props.push({
      id: `fence-v-${col}-${row}`,
      kind: 'fence-v',
      x,
      y,
      w: T,
      h: T,
      sortY: y + 26,
    });
    this.colliders.push({
      x: x + 10,
      y: y + 2,
      w: 12,
      h: T - 4,
    });
  }

  private addGatePost(col: number, row: number): void {
    const T = this.tileSize;
    const x = col * T;
    const y = row * T;
    this.props.push({
      id: `gate-post-${col}-${row}`,
      kind: 'gate-post',
      x,
      y: y - 12,
      w: T,
      h: T + 12,
      sortY: y + 24,
    });
    this.colliders.push({
      x: x + 6,
      y: y + 6,
      w: 20,
      h: 20,
    });
    this.lights.push({
      x: x + 16,
      y: y - 2,
      radius: 54,
      color: 'lamp',
      intensity: 0.6,
      flickerSpeed: 3.8,
      phase: row * 1.1,
    });
  }

  private addLanternPost(col: number, row: number): void {
    const T = this.tileSize;
    const x = col * T;
    const y = row * T;
    this.props.push({
      id: `lantern-${col}-${row}`,
      kind: 'lantern-post',
      x,
      y: y - 16,
      w: T,
      h: T + 16,
      sortY: y + 22,
    });
    this.colliders.push({
      x: x + 11,
      y: y + 12,
      w: 10,
      h: 12,
    });
    this.lights.push({
      x: x + 16,
      y: y - 6,
      radius: 58,
      color: 'lamp',
      intensity: 0.56,
      flickerSpeed: 4.1,
      phase: col * 0.7,
    });
  }

  private addRock(x: number, y: number, variant: number): void {
    this.props.push({
      id: `rock-${x}-${y}`,
      kind: 'rock',
      x,
      y,
      w: 24,
      h: 18,
      sortY: y + 14,
      variant,
    });
    this.colliders.push({
      x: x + 3,
      y: y + 6,
      w: 18,
      h: 10,
    });
  }

  private addTree(x: number, y: number, variant: number): void {
    this.props.push({
      id: `tree-${x}-${y}`,
      kind: 'tree',
      x,
      y: y - 26,
      w: 44,
      h: 58,
      sortY: y + 28,
      variant,
    });
  }

  /**
   * Dynamically applies completed Civic Works to Cinzaverde Square (extra festive bakery lights
   * and/or the glowing Experimental Mist Distillery machine in the northeast terrace).
   */
  public applyCivicWorks(bakeryRestored: boolean, mistDistilleryBuilt: boolean): void {
    if (this.id !== 'square') return;
    const T = this.tileSize;

    if (bakeryRestored && !this.appliedBakeryLights) {
      this.appliedBakeryLights = true;
      const bakX = 19 * T;
      const bakY = 5 * T;
      this.lights.push(
        {
          x: bakX + 24,
          y: bakY + 62,
          radius: 56,
          color: 'lamp',
          intensity: 0.72,
          flickerSpeed: 3.1,
          phase: 0.4,
        },
        {
          x: bakX + 96,
          y: bakY + 62,
          radius: 62,
          color: 'lamp',
          intensity: 0.74,
          flickerSpeed: 2.9,
          phase: 1.5,
        },
        {
          x: bakX + 168,
          y: bakY + 62,
          radius: 56,
          color: 'lamp',
          intensity: 0.72,
          flickerSpeed: 3.5,
          phase: 2.6,
        }
      );
    }

    if (mistDistilleryBuilt && !this.appliedMistDistillery) {
      this.appliedMistDistillery = true;
      const distX = 25 * T + 22; // 822
      const distY = 6 * T + 8; // 200
      this.props.push({
        id: 'mist-distillery',
        kind: 'mist-distillery',
        x: distX,
        y: distY,
        w: 54,
        h: 58,
        sortY: distY + 52,
      });
      this.colliders.push({
        x: distX + 4,
        y: distY + 24,
        w: 46,
        h: 30,
      });
      this.lights.push({
        x: distX + 27,
        y: distY + 22,
        radius: 86,
        color: 'rune',
        intensity: 0.88,
        flickerSpeed: 2.8,
        phase: 0.7,
      });
    }
  }

  public getNearestCraftingStation(px: number, py: number): CraftingStationZone | null {
    let best: CraftingStationZone | null = null;
    let bestDist = Infinity;
    for (const zone of this.craftingZones) {
      const dist = Math.hypot(px - zone.x, py - zone.y);
      if (dist <= zone.radius && dist < bestDist) {
        best = zone;
        bestDist = dist;
      }
    }
    return best;
  }

  public getNearestShopZone(px: number, py: number): ShopCounterZone | null {
    let best: ShopCounterZone | null = null;
    let bestDist = Infinity;
    for (const zone of this.shopZones) {
      const dist = Math.hypot(px - zone.x, py - zone.y);
      if (dist <= zone.radius && dist < bestDist) {
        best = zone;
        bestDist = dist;
      }
    }
    return best;
  }

  public getNearestGymZone(px: number, py: number): GymActivityZone | null {
    let best: GymActivityZone | null = null;
    let bestDist = Infinity;
    for (const zone of this.gymZones) {
      const dist = Math.hypot(px - zone.x, py - zone.y);
      if (dist <= zone.radius && dist < bestDist) {
        best = zone;
        bestDist = dist;
      }
    }
    return best;
  }

  /**
   * Halts an NPC immediately and faces them toward the given world position in 4 directions
   * ('down' | 'left' | 'right' | 'up'), snapping to idle frame 0.
   */
  public faceNpcToward(npc: NpcEntity, targetX: number, targetY: number): void {
    npc.isMoving = false;
    npc.animFrame = 0;
    npc.animTimer = 0;

    const dx = targetX - npc.x;
    const dy = targetY - npc.y;
    if (Math.hypot(dx, dy) > 2) {
      if (Math.abs(dx) > Math.abs(dy)) {
        npc.dir = dx < 0 ? 'left' : 'right';
      } else {
        npc.dir = dy < 0 ? 'up' : 'down';
      }
      npc.facingLeft = npc.dir === 'left';
    }
  }

  /**
   * Advances local NPC patrols, 4-directional facing, ~6.5 FPS frame-by-frame walk cycles,
   * and attentive look-at-player behavior. Gideon stays at his farm post and turns toward
   * the protagonist when approached.
   */
  public updateNpcs(dt: number, playerX: number, playerY: number, frozen = false): void {
    const lookDirs: readonly NpcDirection[] = ['down', 'left', 'down', 'right'];

    for (const npc of this.npcs) {
      const distToPlayer = Math.hypot(playerX - npc.x, playerY - npc.y);
      const nearPlayer = distToPlayer <= 74;

      if (nearPlayer) {
        // Pause politely, snap to column 0, and face the protagonist accurately in 4 directions
        this.faceNpcToward(npc, playerX, playerY);
        continue;
      }

      if (frozen) {
        npc.isMoving = false;
        npc.animFrame = 0;
        npc.animTimer = 0;
        continue;
      }

      if (!npc.patrolWaypoints || npc.patrolWaypoints.length < 2) {
        // Stationary NPC (e.g. Gideon at his farm post): stand upright facing down when alone
        npc.isMoving = false;
        npc.animFrame = 0;
        npc.animTimer = 0;
        npc.dir = 'down';
        npc.facingLeft = false;
        continue;
      }

      if (npc.patrolWaitTimer > 0) {
        npc.patrolWaitTimer -= dt;
        npc.isMoving = false;
        npc.animFrame = 0;
        npc.animTimer = 0;

        // Calmly glance around while paused between patrol legs
        npc.lookAroundTimer -= dt;
        if (npc.lookAroundTimer <= 0) {
          npc.lookAroundTimer = 1.35 + ((npc.phaseOffset * 0.37) % 0.9);
          const idx = Math.floor((npc.patrolIndex + npc.patrolWaitTimer + npc.phaseOffset) * 2) % lookDirs.length;
          npc.dir = lookDirs[Math.abs(idx)];
          npc.facingLeft = npc.dir === 'left';
        }
        continue;
      }

      const target = npc.patrolWaypoints[npc.patrolIndex % npc.patrolWaypoints.length];
      const dx = target.x - npc.x;
      const dy = target.y - npc.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 3) {
        npc.patrolIndex = (npc.patrolIndex + 1) % npc.patrolWaypoints.length;
        npc.patrolWaitTimer = npc.isExercising
          ? 1.1 + ((npc.patrolIndex * 0.5) % 1.0)
          : 2.2 + ((npc.patrolIndex * 0.9 + npc.phaseOffset) % 2.4);
        npc.lookAroundTimer = 1.1;
        npc.isMoving = false;
        npc.animFrame = 0;
        npc.animTimer = 0;
        continue;
      }

      const step = Math.min(dist, npc.patrolSpeed * dt);
      const nx = npc.x + (dx / dist) * step;
      const ny = npc.y + (dy / dist) * step;

      // Never walk directly onto the player's feet
      if (Math.hypot(playerX - nx, playerY - ny) < 28) {
        this.faceNpcToward(npc, playerX, playerY);
        continue;
      }

      npc.x = nx;
      npc.y = ny;
      npc.isMoving = true;

      // Set 4-way facing direction from dominant displacement vector
      if (Math.abs(dx) >= Math.abs(dy)) {
        npc.dir = dx < 0 ? 'left' : 'right';
      } else {
        npc.dir = dy < 0 ? 'up' : 'down';
      }
      npc.facingLeft = npc.dir === 'left';

      // Advance 4x4 spritesheet walk cycle smoothly at ~6.5 FPS (frames 0 -> 1 -> 2 -> 3)
      npc.animTimer += dt * 6.5;
      npc.animFrame = Math.floor(npc.animTimer) % 4;
      npc.walkTimer = npc.animTimer;

      if (npc.propRef) {
        npc.propRef.x = npc.x - 18;
        npc.propRef.y = npc.y - 46;
        npc.propRef.sortY = npc.y;
      }
      if (npc.colliderRef) {
        npc.colliderRef.x = npc.x - 10;
        npc.colliderRef.y = npc.y - 10;
      }
    }
  }

  public getSurfaceAt(px: number, py: number): 'grass' | 'soil' | 'stone' | 'wood' | 'sand' {
    const col = Math.max(0, Math.min(this.cols - 1, Math.floor(px / this.tileSize)));
    const row = Math.max(0, Math.min(this.rows - 1, Math.floor(py / this.tileSize)));
    const tile = this.tiles[row]?.[col] ?? TileType.Grass;
    if (tile === TileType.Soil) return 'soil';
    if (tile === TileType.Cobblestone) return 'stone';
    if (tile === TileType.WoodFloor) return 'wood';
    if (this.id === 'beach') return 'sand';
    if (this.id === 'mines') return 'stone';
    return 'grass';
  }

  public getNearestNpc(px: number, py: number): NpcEntity | null {
    let best: NpcEntity | null = null;
    let bestDist = Infinity;
    for (const npc of this.npcs) {
      const dist = Math.hypot(px - npc.x, py - npc.y);
      if (dist <= npc.interactRadius && dist < bestDist) {
        best = npc;
        bestDist = dist;
      }
    }
    return best;
  }
}
