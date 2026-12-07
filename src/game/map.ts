import type { CraftingStationId } from '../data/economy';
import type { FurnitureId, ShopId } from '../data/shops';
import type { ExpansionKey, UnlockedExpansions } from '../equipment';
import {
  BuildingDoorZone,
  getInteriorDefinition,
  getInteriorExitMatRect,
  INTERIOR_DEFINITIONS,
  isInteriorMap,
} from '../interiors';
import { NpcId } from '../relationships';
import type { GymActivityId } from './characterStats';
import { InteriorMapId, MapId, Rect, WORLD } from './config';

export enum TileType {
  Grass = 0,
  GrassWild = 1,
  Cobblestone = 2,
  Soil = 3,
  DarkForestFloor = 4,
  WoodFloor = 5,
  Water = 6,
  Sand = 7,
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
  | 'gym-building'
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
  | 'mine-torch'
  // Stage 11B Exterior & 11 Dedicated Interior Props
  | 'silas-dispensary'
  | 'interior-exit-mat'
  | 'house-window'
  | 'church-pew'
  | 'church-altar'
  | 'church-stained-window'
  | 'bakery-oven'
  | 'bakery-herb-shelf'
  | 'bakery-table'
  | 'townhall-desk'
  | 'townhall-banner'
  | 'townhall-decrees-stand'
  | 'shop-counter'
  | 'general-seed-shelf'
  | 'general-crate'
  | 'general-potted-plant'
  | 'carpentry-bench'
  | 'carpentry-lumber'
  | 'carpentry-display-chair'
  | 'tailor-mannequin'
  | 'tailor-fabric-rack'
  | 'tailor-mirror'
  | 'beach-net-wall'
  | 'beach-chart-table'
  | 'beach-rod-rack'
  | 'forge-furnace'
  | 'forge-anvil'
  | 'forge-gears-wall'
  | 'forge-blueprint-desk'
  | 'lab-flask-shelf'
  | 'lab-alchemy-table'
  | 'lab-med-cot'
  // Expansion Blockade Props (Capital Bridge, Sanctuary Gate, Mist Island Boat)
  | 'blockade-bridge'
  | 'blockade-gate'
  | 'blockade-boat'
  // Natural Solid Perimeter Borders (Victorian/Rustic Stone Walls & Rocky Cliffs)
  | 'border-stone-wall'
  | 'border-cliff';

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
  treeStyle?: 'oak' | 'pine';
  choppable?: boolean;
  breakable?: boolean;
  hp?: number;
  maxHp?: number;
  stump?: boolean;
  shakeTimer?: number;
  colliderRef?: Rect;
}

export type NpcDirection = 'down' | 'left' | 'right' | 'up';

export interface NpcEntity {
  id: string;
  npcId: NpcId;
  /** Strict environment ownership so NPCs can NEVER render or interact across maps/walls */
  mapId: MapId;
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

export interface ExpansionBlockadeZone {
  key: ExpansionKey;
  x: number;
  y: number;
  radius: number;
  propId: string;
  colliderRef: Rect;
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
  public doors: BuildingDoorZone[] = [];
  public expansionBlockades: ExpansionBlockadeZone[] = [];

  // Interactive zones (nullable when not on that map)
  public houseDoorZone: ZonePoint | null = null;
  public barnHatchZone: ZonePoint | null = null;
  public bedZone: ZonePoint | null = null;
  public shippingBoxZone: ZonePoint | null = null;
  public bakeryCounterZone: ZonePoint | null = null;
  public noticeBoardZone: ZonePoint | null = null;
  public chapelLecternZone: ZonePoint | null = null;
  public gymDoorZone: ZonePoint | null = null;
  public exitMatZone: Rect | null = null;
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
    } else if (mapId === 'interior_gym') {
      this.buildGymInterior();
    } else if (mapId === 'interior_church') {
      this.buildChurchInterior();
    } else if (mapId === 'interior_bakery') {
      this.buildBakeryInterior();
    } else if (mapId === 'interior_townhall') {
      this.buildTownHallInterior();
    } else if (mapId === 'interior_general') {
      this.buildGeneralInterior();
    } else if (mapId === 'interior_furniture') {
      this.buildFurnitureInterior();
    } else if (mapId === 'interior_tailor') {
      this.buildTailorInterior();
    } else if (mapId === 'interior_beach') {
      this.buildBeachInterior();
    } else if (mapId === 'interior_helena') {
      this.buildHelenaInterior();
    } else if (mapId === 'interior_silas') {
      this.buildSilasInterior();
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

    this.houseDoorZone = { x: 11 * T, y: 7 * T + 10, radius: 48 };
    this.doors.push({
      id: 'door-house',
      targetMap: 'house',
      x: 11 * T,
      y: 7 * T + 10,
      radius: 48,
      names: INTERIOR_DEFINITIONS.house.names,
    });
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
      mapId: this.id,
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

    // 9. Natural Solid Farm Borders:
    // - Animated flowing river along South edge (rows 18..19) & lower-West edge (cols 0..1, rows 8..19)
    // - Rustic stone retaining wall along East edge (leaving rows 10..11 East road to Square open)
    // - Dense pine/oak forest & rocky ridge along North edge (leaving cols 19..21 North trail to Woods open)
    this.fillRectTiles(0, 18, this.cols, 2, TileType.Water);
    this.fillRectTiles(0, 8, 2, 12, TileType.Water);
    // Solid river water colliders matching the exact river banks (zero invisible grass walls!)
    this.colliders.push(
      { x: 0, y: 18 * T - 2, w: this.width, h: 2 * T + 4 },
      { x: 0, y: 8 * T - 2, w: 2 * T - 2, h: 10 * T + 4 }
    );

    // Upper-west rustic stone wall + trees between Barn & river headwaters (rows 3..7)
    this.addBorderStoneWall(1 * T + 4, 3 * T + 4, 18, 5 * T - 6, 0);
    // North rustic stone wall flanking the North Woods Trail (cols 15..18 and 22..27)
    this.addBorderStoneWall(15 * T, 3 * T - 2, 3 * T + 18, 20, 0);
    this.addBorderStoneWall(22 * T + 14, 3 * T - 2, 5 * T + 18, 20, 0);
    // East rustic stone wall flanking the East Square Road (rows 3..8 and 13..17)
    this.addBorderStoneWall(27 * T + 8, 3 * T + 12, 20, 5 * T + 20, 0);
    this.addBorderStoneWall(27 * T + 8, 12 * T + 28, 20, 5 * T + 4, 0);

    // Stage 08C: Cobblestone / forest trail north to Whispering Woods (cols 19..21, rows 0..8)
    this.fillRectTiles(19, 0, 3, 8, TileType.Cobblestone);
    this.northExitZone = { x: 19 * T, y: 0, w: 3 * T, h: 28 };
    this.addGatePost(18, 3);
    this.addGatePost(22, 3);

    this.addGatePost(27, 9);
    this.addGatePost(27, 12);
    this.addLanternPost(20, 9);
    this.addLanternPost(5, 10);

    // Breakable farm rocks (require Iron Pickaxe to mine Stone & occasional Copper Ore)
    this.addRock(23 * T + 6, 5 * T + 8, 0, true);
    this.addRock(24 * T + 10, 6 * T + 12, 1, true);
    this.addRock(3 * T + 8, 15 * T + 10, 1, true);
    this.addRock(5 * T + 14, 16 * T + 6, 0, true);
    this.addRock(23 * T + 18, 15 * T + 14, 1, true);

    // Reachable choppable Oak & Pine trees inside Deep-Root Farm clearings (require Axe!)
    this.addTree(22 * T + 18, 6 * T + 22, 0, true, 'oak');
    this.addTree(25 * T + 10, 5 * T + 16, 1, true, 'pine');
    this.addTree(25 * T + 12, 14 * T + 14, 0, true, 'oak');
    this.addTree(23 * T + 6, 16 * T + 4, 2, true, 'pine');
    this.addTree(3 * T + 6, 13 * T + 4, 0, true, 'oak');
    this.addTree(6 * T + 14, 15 * T + 18, 1, true, 'pine');

    // 10. Dense Northern Forest & Cliff Border (leaving ONLY cols 19..21 open for Whispering Woods!)
    this.addBorderCliff(0, 2 * T - 6, 18 * T + 26, 26, 0);
    this.addBorderCliff(22 * T + 6, 2 * T - 6, 8 * T, 26, 0);
    for (let c = 0; c < this.cols; c += 2) {
      if (c >= 18 && c <= 22) continue;
      this.addTree(c * T + ((c % 4) * 3 - 4), 0 * T + 4, c % 3, false, c % 4 === 0 ? 'oak' : 'pine');
    }
    for (let c = 1; c < this.cols; c += 2) {
      if (c >= 18 && c <= 22) continue;
      this.addTree(c * T + ((c % 3) * 4 - 6), 1 * T + 6, (c + 1) % 3, false, 'pine');
    }
    const foreTreeCols = [0, 1, 14, 16, 24, 26, 28, 29];
    for (const c of foreTreeCols) {
      this.addTree(c * T + 2, 2 * T + 2, (c * 2) % 3, false, c % 2 === 0 ? 'pine' : 'oak');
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

    // Dense flanking trees behind the West river & East stone wall
    for (const r of [3, 5, 7, 10, 13, 16]) {
      this.addTree(-8, r * T - 6, r % 3, false, r % 2 === 0 ? 'oak' : 'pine');
    }
    for (const r of [4, 6, 8, 13, 15, 17]) {
      this.addTree(28 * T + 14, r * T - 6, (r + 1) % 3, false, r % 2 === 0 ? 'pine' : 'oak');
    }
    // Riverbank boulders along the south river
    this.addRock(4 * T + 8, 17 * T + 18, 0, false);
    this.addRock(13 * T + 4, 17 * T + 20, 1, false);
    this.addRock(22 * T + 10, 17 * T + 18, 0, false);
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

    // East Capital Bridge expansion road (cols 25..29, rows 15..16 — blocked by collapsed bridge rubble!)
    this.fillRectTiles(25, 15, 5, 2, TileType.Cobblestone);

    // 3. World boundaries (leaving North cols 11..12, East rows 10..11 + Capital Bridge rows 15..16, South cols 14..15, West rows 10..11 open!)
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
      // Eastern border trees split around Gym avenue (rows 10..11) and Capital Bridge (rows 15..16)
      { x: 28 * T + 6, y: 0, w: 2 * T, h: 10 * T - 2 },
      { x: 28 * T + 6, y: 12 * T + 2, w: 2 * T, h: 3 * T - 4 },
      { x: 28 * T + 6, y: 17 * T + 2, w: 2 * T, h: this.height - (17 * T + 2) }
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
    // Interactive front door into Prefeitura de Cinzaverde
    this.doors.push({
      id: 'door-townhall',
      targetMap: 'interior_townhall',
      x: hallX + hallW * 0.5,
      y: hallY + hallH + 4,
      radius: 52,
      names: INTERIOR_DEFINITIONS.interior_townhall.names,
    });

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

    // Interactive front door into Padaria da Dona Clara
    this.doors.push({
      id: 'door-bakery',
      targetMap: 'interior_bakery',
      x: bakX + bakW * 0.5,
      y: bakY + bakH + 6,
      radius: 54,
      names: INTERIOR_DEFINITIONS.interior_bakery.names,
    });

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

    // 7d. Helena's Forge & Workshop Building (NE Square, hiding Card #05 behind it!)
    const forgeX = 25 * T + 20;
    const forgeY = 3 * T + 14;
    this.props.push({
      id: 'helena-forge',
      kind: 'helena-forge',
      x: forgeX,
      y: forgeY,
      w: 66,
      h: 52,
      sortY: forgeY + 46,
    });
    // Collider leaves y: 76..126 open behind Helena's chimney/scrap for Card #05!
    this.colliders.push({
      x: forgeX + 6,
      y: forgeY + 18,
      w: 54,
      h: 28,
    });
    this.lights.push({
      x: forgeX + 26,
      y: forgeY + 30,
      radius: 48,
      color: 'lamp',
      intensity: 0.54,
      flickerSpeed: 4.2,
      phase: 1.9,
    });
    this.doors.push({
      id: 'door-helena',
      targetMap: 'interior_helena',
      x: forgeX + 34,
      y: forgeY + 52,
      radius: 52,
      names: INTERIOR_DEFINITIONS.interior_helena.names,
    });

    // 8b. 3 Urban Shop Buildings around Cinzaverde Square (each with an interactive front door!)
    // 1) Tailor Shop ("Alfaiataria da Beatriz") — SW-West (cols 3..5, rows 13..14)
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
    this.doors.push({
      id: 'door-tailor',
      targetMap: 'interior_tailor',
      x: tailorX + 46,
      y: tailorY + 64,
      radius: 52,
      names: INTERIOR_DEFINITIONS.interior_tailor.names,
    });

    // 2) General Store ("Loja Geral do Lucas") — South-West (cols 8..10, rows 15..16)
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
    this.doors.push({
      id: 'door-general',
      targetMap: 'interior_general',
      x: genX + 47,
      y: genY + 64,
      radius: 52,
      names: INTERIOR_DEFINITIONS.interior_general.names,
    });

    // 3) Furniture & Decor Shop ("Marcenaria do Rafael") — South-East (cols 21..24, rows 14..15)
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
    this.doors.push({
      id: 'door-furniture',
      targetMap: 'interior_furniture',
      x: furnX + 51,
      y: furnY + 66,
      radius: 52,
      names: INTERIOR_DEFINITIONS.interior_furniture.names,
    });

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

    // Expansion Blockade #1: Ponte Quebrada da Capital (East-South Road of Central Square)
    const brX = 27 * T - 4;
    const brY = 14 * T + 20;
    const brCol: Rect = { x: brX + 8, y: brY + 12, w: 54, h: 52 };
    this.props.push({
      id: 'blockade-capital-bridge',
      kind: 'blockade-bridge',
      x: brX,
      y: brY,
      w: 72,
      h: 72,
      sortY: brY + 62,
      colliderRef: brCol,
    });
    this.colliders.push(brCol);
    this.expansionBlockades.push({
      key: 'capitalBridge',
      x: brX + 18,
      y: brY + 38,
      radius: 62,
      propId: 'blockade-capital-bridge',
      colliderRef: brCol,
    });

    // 10. Solid Victorian Stone Walls, Rocky Cliffs & Framing Pines sealing all non-road edges
    // North cliff ridge flanking Church avenue (cols 11..12)
    this.addBorderCliff(0, 1 * T + 14, 11 * T - 2, 28, 1);
    this.addBorderCliff(13 * T + 2, 1 * T + 14, this.width - (13 * T + 2), 28, 1);
    // South Victorian low stone wall flanking Beach avenue (cols 14..15)
    this.addBorderStoneWall(0, 18 * T + 4, 14 * T - 2, 24, 1);
    this.addBorderStoneWall(16 * T + 2, 18 * T + 4, this.width - (16 * T + 2), 24, 1);
    // East Victorian stone wall flanking Gym avenue (rows 10..11) & Capital Bridge (rows 15..16)
    this.addBorderStoneWall(28 * T + 4, 2 * T + 6, 22, 7 * T + 24, 1);
    this.addBorderStoneWall(28 * T + 4, 12 * T + 4, 22, 2 * T + 24, 1);
    this.addBorderStoneWall(28 * T + 4, 17 * T + 2, 22, 2 * T, 1);
    // West Victorian stone wall flanking Farm road (rows 10..11)
    this.addBorderStoneWall(0 * T + 16, 2 * T + 8, 22, 7 * T + 20, 1);
    this.addBorderStoneWall(0 * T + 16, 12 * T + 6, 22, 6 * T + 4, 1);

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
    for (const r of [4, 7, 13, 18]) {
      this.addTree(28 * T + 10, r * T - 6, (r + 2) % 3);
    }
    for (let c = 2; c <= 27; c += 3) {
      if (c >= 13 && c <= 16) continue;
      this.addTree(c * T, 18 * T + 8, c % 3);
    }
    this.addRock(3 * T + 6, 16 * T + 16, 0);

    // Bartolomeu & Dona Clara greet the player physically in the Square ONLY before Scene 02 completes;
    // once Scene 02 finishes, setScene02OutdoorNpcs(false) moves them strictly indoors!
    this.setScene02OutdoorNpcs(true);
  }

  /**
   * Controls whether Bartolomeu & Dona Clara stand outdoors in Cinzaverde Square for Scene 02.
   * As soon as Scene 02 completes (or on loading a save with scene02Completed=true),
   * their outdoor Square sprites are removed so they reside strictly inside Town Hall & Bakery.
   */
  public setScene02OutdoorNpcs(visible: boolean): void {
    if (this.id !== 'square') return;
    const T = this.tileSize;
    const outdoorIds = ['npc-bartolomeu-sq', 'npc-clara-sq'];
    const existing = this.npcs.filter((n) => outdoorIds.includes(n.id));

    if (!visible) {
      if (existing.length === 0) return;
      for (const npc of existing) {
        this.props = this.props.filter((p) => p.id !== npc.id);
        if (npc.colliderRef) {
          const cIdx = this.colliders.indexOf(npc.colliderRef);
          if (cIdx !== -1) this.colliders.splice(cIdx, 1);
        }
      }
      this.npcs = this.npcs.filter((n) => !outdoorIds.includes(n.id));
      return;
    }

    if (existing.length === 2) return;
    if (!this.npcs.some((n) => n.id === 'npc-bartolomeu-sq')) {
      this.addNpcEntity(
        'npc-bartolomeu-sq',
        'bartolomeu',
        'bartolomeu',
        'npcBartolomeuName',
        'npcBartolomeuTitle',
        7 * T + 8,
        10 * T + 10,
        { interactRadius: 56 }
      );
    }
    if (!this.npcs.some((n) => n.id === 'npc-clara-sq')) {
      this.addNpcEntity(
        'npc-clara-sq',
        'clara',
        'clara',
        'npcClaraName',
        'npcClaraTitle',
        9 * T + 12,
        11 * T + 10,
        { interactRadius: 56 }
      );
    }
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
      interactRadius?: number;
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
      mapId: this.id,
      nameKey,
      titleKey,
      x,
      y,
      homeX: x,
      homeY: y,
      interactRadius: opts?.interactRadius ?? 58,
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
  /**
   * Shared Stardew-style interior room builder: centers the room inside the 30x20 grid
   * with dark #1B2A38 surroundings, solid wall colliders, south door threshold, and Exit Mat.
   */
  private setupInteriorShell(mapId: InteriorMapId): void {
    const T = this.tileSize;
    const def = INTERIOR_DEFINITIONS[mapId];
    this.initBlankGrid(TileType.DarkForestFloor);

    // Fill room floor tiles
    this.fillRectTiles(def.col0, def.row0, def.cols, def.rows, TileType.WoodFloor);
    // Doorway threshold (2 tiles wide at bottom center)
    const bottomRow = def.row0 + def.rows;
    this.fillRectTiles(def.doorCol, bottomRow - 1, 2, 2, TileType.WoodFloor);

    // Solid room wall colliders
    const leftX = def.col0 * T;
    const rightX = (def.col0 + def.cols) * T;
    const topY = def.row0 * T;
    const botY = bottomRow * T;

    this.colliders.push(
      // Top wall (leaves wall face visible above floor)
      { x: 0, y: 0, w: this.width, h: topY + 18 },
      // West & East walls
      { x: 0, y: 0, w: leftX + 6, h: this.height },
      { x: rightX - 6, y: 0, w: this.width - (rightX - 6), h: this.height },
      // South wall split around door threshold
      { x: 0, y: botY - 8, w: def.doorCol * T - 2, h: this.height },
      { x: (def.doorCol + 2) * T + 2, y: botY - 8, w: this.width, h: this.height },
      // Stop below exit mat
      { x: 0, y: botY + 26, w: this.width, h: 64 }
    );

    const matRect = getInteriorExitMatRect(def);
    this.exitMatZone = matRect;
    this.southExitZone = matRect;

    // Visible woven Exit Doormat on the south threshold
    this.props.push({
      id: 'interior-exit-mat',
      kind: 'interior-exit-mat',
      x: def.doorCol * T + 6,
      y: botY - 10,
      w: 2 * T - 12,
      h: 22,
      sortY: 2,
    });
  }

  /**
   * 1) Casa do Protagonista ("Protagonist's Farmhouse")
   * Warm timber planks, animated stone hearth, time-reactive window, cozy bed, and dynamic purchased furniture!
   */
  private buildHouseInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('house');

    // Warm base woven rug in the center of the living area (always cozy; upgrades when Rustic Rug is bought)
    this.props.push({
      id: 'house-base-rug',
      kind: 'house-rug',
      x: 13 * T + 8,
      y: 10 * T + 8,
      w: 112,
      h: 70,
      sortY: 1,
    });

    // Real Cozy Farmhouse Bed (bed.png) in the upper-left corner — [A]/[E] opens Sleep Prompt!
    const bedX = 9 * T + 10;
    const bedY = 6 * T + 12;
    this.props.push({
      id: 'house-bed',
      kind: 'house-bed',
      x: bedX,
      y: bedY,
      w: 58,
      h: 72,
      sortY: bedY + 64,
    });
    this.colliders.push({ x: bedX + 4, y: bedY + 14, w: 50, h: 52 });
    this.bedZone = { x: bedX + 46, y: bedY + 56, radius: 64 };

    // Real Lit Stone Fireplace (fireplace.png) centered on the North wall with animated warm amber glow
    const hearthX = 14 * T - 2;
    const hearthY = 5 * T + 14;
    this.props.push({
      id: 'house-hearth',
      kind: 'house-hearth',
      x: hearthX,
      y: hearthY,
      w: 68,
      h: 58,
      sortY: hearthY + 52,
    });
    this.colliders.push({ x: hearthX + 6, y: hearthY + 26, w: 56, h: 26 });
    this.lights.push({
      x: hearthX + 34,
      y: hearthY + 42,
      radius: 145,
      color: 'lamp',
      intensity: 0.88,
      flickerSpeed: 4.5,
      phase: 0.2,
    });

    // Two framed time-reactive windows flanking the north fireplace (dawn/day/twilight/night sky!)
    this.props.push(
      {
        id: 'house-window-north-west',
        kind: 'house-window',
        x: 11 * T + 22,
        y: 5 * T + 22,
        w: 44,
        h: 34,
        sortY: 6 * T + 4,
      },
      {
        id: 'house-window-north-east',
        kind: 'house-window',
        x: 17 * T + 4,
        y: 5 * T + 22,
        w: 44,
        h: 34,
        sortY: 6 * T + 4,
      }
    );
  }

  /**
   * 2) Academia Ferro & Vigor ("Iron & Vigor Gym")
   * Light wood + tatami mat, North mirror (Charisma), Dumbbell/Bench rack (Strength),
   * Punching bag & jump ropes (Endurance), with Mestre Bruto & Camila patrolling inside!
   */
  private buildGymInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_gym');

    // Large North Wall Mirror (Charisma training)
    const mirX = 14 * T;
    const mirY = 5 * T - 6;
    this.props.push({
      id: 'gym-mirror',
      kind: 'gym-mirror',
      x: mirX,
      y: mirY,
      w: 64,
      h: 58,
      sortY: mirY + 46,
    });
    this.colliders.push({ x: mirX + 4, y: mirY + 26, w: 56, h: 22 });
    this.gymZones.push({ activityId: 'mirror', x: mirX + 32, y: mirY + 58, radius: 56 });

    // Dumbbell Rack & Heavy Bench Press on West wing (Strength training)
    const wtX = 9 * T + 4;
    const wtY = 7 * T + 8;
    this.props.push({
      id: 'gym-weights',
      kind: 'gym-weights',
      x: wtX,
      y: wtY,
      w: 96,
      h: 48,
      sortY: wtY + 40,
    });
    this.colliders.push({ x: wtX + 6, y: wtY + 16, w: 84, h: 24 });
    this.gymZones.push({ activityId: 'weights', x: wtX + 48, y: wtY + 46, radius: 58 });

    // Heavy Punching Bag & Speed Ropes on East tatami wing (Endurance training)
    const rpX = 18 * T + 8;
    const rpY = 7 * T + 6;
    this.props.push({
      id: 'gym-ropes',
      kind: 'gym-ropes',
      x: rpX,
      y: rpY,
      w: 88,
      h: 54,
      sortY: rpY + 46,
    });
    this.colliders.push({ x: rpX + 10, y: rpY + 20, w: 68, h: 24 });
    this.gymZones.push({ activityId: 'ropes', x: rpX + 44, y: rpY + 52, radius: 58 });

    // Warm overhead gym wall sconces
    this.lights.push(
      { x: 10 * T + 16, y: 6 * T + 8, radius: 130, color: 'lamp', intensity: 0.7, flickerSpeed: 1.8, phase: 0.2 },
      { x: 19 * T + 16, y: 6 * T + 8, radius: 130, color: 'lamp', intensity: 0.7, flickerSpeed: 2.1, phase: 1.1 }
    );

    // Mestre Bruto Valente & Camila Ritmo training inside with 4x4 spritesheets!
    this.addNpcEntity(
      'npc-bruto',
      'bruto',
      'bruto',
      'npcBrutoName',
      'npcBrutoTitle',
      11 * T + 12,
      11 * T + 10,
      {
        patrolSpeed: 26,
        isExercising: true,
        patrolWaypoints: [
          { x: 11 * T + 12, y: 11 * T + 10 },
          { x: 13 * T + 8, y: 11 * T + 10 },
          { x: 11 * T + 20, y: 12 * T + 16 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-camila',
      'camila',
      'camila',
      'npcCamilaName',
      'npcCamilaTitle',
      18 * T + 10,
      11 * T + 10,
      {
        patrolSpeed: 34,
        isExercising: true,
        patrolWaypoints: [
          { x: 18 * T + 10, y: 11 * T + 10 },
          { x: 20 * T + 6, y: 11 * T + 12 },
          { x: 18 * T + 24, y: 12 * T + 16 },
        ],
      }
    );
  }

  /**
   * 3) Igreja de Cinzaverde ("Church of Cinzaverde")
   * Polished stone nave with crimson aisle carpet (#9E2A2B), 6 wooden pews, glowing stained glass,
   * candlelit altar, interactive manuscript lectern (+Wisdom/Arcane), Padre Tenório, Beata Maria Helena & Irmã Lívia!
   */
  private buildChurchInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_church');

    // 3 Stained Glass Windows along north wall casting colored light shafts onto the stone floor
    for (const col of [10, 14, 18]) {
      this.props.push({
        id: `church-stained-${col}`,
        kind: 'church-stained-window',
        x: col * T + 4,
        y: 4 * T + 20,
        w: 52,
        h: 44,
        sortY: 5 * T + 4,
        variant: col === 14 ? 1 : 0,
      });
    }

    // Candlelit Stone Altar at north center
    const altX = 13 * T + 10;
    const altY = 6 * T + 6;
    this.props.push({
      id: 'church-altar',
      kind: 'church-altar',
      x: altX,
      y: altY,
      w: 108,
      h: 44,
      sortY: altY + 38,
    });
    this.colliders.push({ x: altX + 6, y: altY + 14, w: 96, h: 24 });
    this.lights.push(
      { x: altX + 20, y: altY + 16, radius: 110, color: 'lamp', intensity: 0.78, flickerSpeed: 3.4, phase: 0.2 },
      { x: altX + 88, y: altY + 16, radius: 110, color: 'lamp', intensity: 0.78, flickerSpeed: 3.9, phase: 1.5 }
    );

    // Ancient Manuscript Lectern (interactive: Study +Wisdom / +Arcane)
    const lecX = 9 * T + 8;
    const lecY = 6 * T + 18;
    this.props.push({
      id: 'chapel-lectern-inside',
      kind: 'chapel-lectern',
      x: lecX,
      y: lecY,
      w: 32,
      h: 36,
      sortY: lecY + 30,
    });
    this.colliders.push({ x: lecX + 6, y: lecY + 16, w: 20, h: 16 });
    this.chapelLecternZone = { x: lecX + 16, y: lecY + 28, radius: 54 };

    // 6 Wooden Church Pews (3 left, 3 right of the crimson center aisle)
    const pewRows = [9, 11, 13];
    for (let i = 0; i < pewRows.length; i++) {
      const r = pewRows[i];
      // Left pew
      const lx = 9 * T + 10;
      const ly = r * T + 4;
      this.props.push({
        id: `church-pew-l-${i}`,
        kind: 'church-pew',
        x: lx,
        y: ly,
        w: 112,
        h: 24,
        sortY: ly + 20,
      });
      this.colliders.push({ x: lx + 4, y: ly + 8, w: 104, h: 12 });

      // Right pew
      const rx = 17 * T + 6;
      this.props.push({
        id: `church-pew-r-${i}`,
        kind: 'church-pew',
        x: rx,
        y: ly,
        w: 112,
        h: 24,
        sortY: ly + 20,
      });
      this.colliders.push({ x: rx + 4, y: ly + 8, w: 104, h: 12 });
    }

    // Padre Tenório, Beata Maria Helena & Irmã Lívia inside the Church!
    this.addNpcEntity(
      'npc-tenorio',
      'tenorio',
      'tenorio',
      'npcTenorioName',
      'npcTenorioTitle',
      15 * T,
      8 * T + 8,
      {
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 15 * T, y: 8 * T + 8 },
          { x: 13 * T + 20, y: 8 * T + 12 },
          { x: 16 * T + 12, y: 8 * T + 12 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-maria-helena',
      'maria_helena',
      'maria_helena',
      'npcMariaHelenaName',
      'npcMariaHelenaTitle',
      19 * T + 24,
      8 * T + 14,
      {
        patrolSpeed: 18,
        patrolWaypoints: [
          { x: 19 * T + 24, y: 8 * T + 14 },
          { x: 18 * T + 16, y: 8 * T + 18 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-livia',
      'livia',
      'livia',
      'npcLiviaName',
      'npcLiviaTitle',
      11 * T + 10,
      8 * T + 16,
      {
        patrolSpeed: 21,
        patrolWaypoints: [
          { x: 11 * T + 10, y: 8 * T + 16 },
          { x: 12 * T + 14, y: 8 * T + 12 },
        ],
      }
    );
  }

  /**
   * 4) Padaria da Dona Clara ("Dona Clara's Bakery")
   * Checkered floor, animated wood-fired oven, bread display counter, herb shelves,
   * 2 cafe tables, and Dona Clara tending behind the counter!
   */
  private buildBakeryInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_bakery');

    // Wood-fired brick oven at north-center with glowing embers
    const ovX = 14 * T - 6;
    const ovY = 5 * T + 22;
    this.props.push({
      id: 'bakery-oven',
      kind: 'bakery-oven',
      x: ovX,
      y: ovY,
      w: 76,
      h: 56,
      sortY: ovY + 50,
    });
    this.colliders.push({ x: ovX + 6, y: ovY + 26, w: 64, h: 24 });
    this.lights.push({
      x: ovX + 38,
      y: ovY + 40,
      radius: 145,
      color: 'lamp',
      intensity: 0.85,
      flickerSpeed: 4.8,
      phase: 0.4,
    });

    // Dried herb & flour shelves on north-left and north-right walls
    for (const [idx, col] of [
      [0, 10],
      [1, 18],
    ] as const) {
      const sx = col * T + 4;
      const sy = 6 * T + 2;
      this.props.push({
        id: `bakery-herb-shelf-${idx}`,
        kind: 'bakery-herb-shelf',
        x: sx,
        y: sy,
        w: 62,
        h: 40,
        sortY: sy + 34,
      });
      this.colliders.push({ x: sx + 4, y: sy + 18, w: 54, h: 18 });
    }

    // Wooden Bakery Display Counter with loaves (opens Bakery Shop!)
    const cntX = 12 * T + 12;
    const cntY = 9 * T + 6;
    this.props.push({
      id: 'bakery-counter-inside',
      kind: 'bakery-counter',
      x: cntX,
      y: cntY,
      w: 136,
      h: 32,
      sortY: cntY + 26,
    });
    this.colliders.push({ x: cntX + 4, y: cntY + 10, w: 128, h: 18 });
    this.bakeryCounterZone = { x: cntX + 68, y: cntY + 34, radius: 64 };

    // 2 Cozy Cafe Tables with Chairs
    for (const [idx, tx, ty] of [
      [0, 10 * T + 8, 12 * T + 4],
      [1, 18 * T + 10, 12 * T + 4],
    ] as const) {
      this.props.push({
        id: `bakery-table-${idx}`,
        kind: 'bakery-table',
        x: tx,
        y: ty,
        w: 56,
        h: 36,
        sortY: ty + 30,
      });
      this.colliders.push({ x: tx + 10, y: ty + 10, w: 36, h: 20 });
    }

    // Dona Clara behind the counter (interactable directly or via counter!)
    this.addNpcEntity(
      'npc-clara',
      'clara',
      'clara',
      'npcClaraName',
      'npcClaraTitle',
      14 * T + 24,
      8 * T + 28,
      {
        interactRadius: 68,
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 14 * T + 24, y: 8 * T + 28 },
          { x: 15 * T + 22, y: 8 * T + 28 },
        ],
      }
    );
  }

  /**
   * 5) Prefeitura de Cinzaverde ("Cinzaverde Town Hall")
   * Noble dark wood floor, municipal banners, Mayor Bartolomeu's paper-stacked desk & brass stamp,
   * and internal Decrees & Civic Works stand!
   */
  private buildTownHallInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_townhall');

    // Hanging Municipal Banners & Antique Portraits along north wall
    for (const [idx, col] of [
      [0, 10],
      [1, 14],
      [2, 18],
    ] as const) {
      this.props.push({
        id: `townhall-banner-${idx}`,
        kind: 'townhall-banner',
        x: col * T + 8,
        y: 4 * T + 22,
        w: 44,
        h: 42,
        sortY: 5 * T + 4,
        variant: idx,
      });
    }

    // Mayor Bartolomeu's Mahogany Bureaucratic Desk with stacked decrees & brass stamp
    const deskX = 12 * T + 18;
    const deskY = 8 * T + 6;
    this.props.push({
      id: 'townhall-desk',
      kind: 'townhall-desk',
      x: deskX,
      y: deskY,
      w: 148,
      h: 40,
      sortY: deskY + 34,
    });
    this.colliders.push({ x: deskX + 6, y: deskY + 12, w: 136, h: 22 });

    // Internal Decrees & Civic Works Ledger Stand (opens CivicBoardModal!)
    const decX = 9 * T + 14;
    const decY = 10 * T + 12;
    this.props.push({
      id: 'townhall-decrees-stand',
      kind: 'townhall-decrees-stand',
      x: decX,
      y: decY,
      w: 44,
      h: 42,
      sortY: decY + 36,
    });
    this.colliders.push({ x: decX + 6, y: decY + 18, w: 32, h: 18 });
    this.noticeBoardZone = { x: decX + 22, y: decY + 34, radius: 58 };

    // Tall Archive Bookshelf on East wall
    this.props.push({
      id: 'townhall-bookshelf',
      kind: 'house-bookshelf',
      x: 19 * T + 22,
      y: 6 * T + 6,
      w: 44,
      h: 44,
      sortY: 7 * T + 12,
    });
    this.colliders.push({ x: 19 * T + 26, y: 6 * T + 22, w: 36, h: 22 });

    this.lights.push(
      { x: 15 * T, y: 8 * T + 12, radius: 150, color: 'lamp', intensity: 0.78, flickerSpeed: 2.2, phase: 0.5 },
      { x: decX + 22, y: decY + 16, radius: 95, color: 'lamp', intensity: 0.65, flickerSpeed: 3.1, phase: 1.8 }
    );

    // Mayor Bartolomeu Vesper behind his desk!
    this.addNpcEntity(
      'npc-bartolomeu',
      'bartolomeu',
      'bartolomeu',
      'npcBartolomeuName',
      'npcBartolomeuTitle',
      15 * T,
      7 * T + 26,
      {
        interactRadius: 72,
        patrolSpeed: 18,
        patrolWaypoints: [
          { x: 15 * T, y: 7 * T + 26 },
          { x: 14 * T + 6, y: 7 * T + 26 },
          { x: 15 * T + 26, y: 7 * T + 26 },
        ],
      }
    );
  }

  /**
   * 6) Loja Geral do Lucas ("Lucas's General Store")
   * Colorful seed shelves, potted plants, wooden produce crates, counter & Lucas Vento-Sul!
   */
  private buildGeneralInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_general');

    // Colorful Seed Shelves along North & West walls
    for (const [idx, sx, sy] of [
      [0, 10 * T + 6, 6 * T + 2],
      [1, 14 * T + 2, 6 * T + 2],
      [2, 18 * T + 2, 6 * T + 2],
    ] as const) {
      this.props.push({
        id: `general-shelf-${idx}`,
        kind: 'general-seed-shelf',
        x: sx,
        y: sy,
        w: 64,
        h: 42,
        sortY: sy + 36,
        variant: idx,
      });
      this.colliders.push({ x: sx + 4, y: sy + 18, w: 56, h: 18 });
    }

    // Shop Counter
    const cntX = 12 * T + 16;
    const cntY = 9 * T + 10;
    this.props.push({
      id: 'general-counter',
      kind: 'shop-counter',
      x: cntX,
      y: cntY,
      w: 128,
      h: 32,
      sortY: cntY + 26,
      variant: 0,
    });
    this.colliders.push({ x: cntX + 4, y: cntY + 10, w: 120, h: 18 });
    this.shopZones.push({ shopId: 'general', x: cntX + 64, y: cntY + 34, radius: 64 });

    // Wooden Crates & Potted Plants
    for (const [idx, cx, cy] of [
      [0, 10 * T + 4, 11 * T + 18],
      [1, 19 * T + 4, 11 * T + 18],
    ] as const) {
      this.props.push({
        id: `general-crate-${idx}`,
        kind: 'general-crate',
        x: cx,
        y: cy,
        w: 36,
        h: 30,
        sortY: cy + 26,
      });
      this.colliders.push({ x: cx + 4, y: cy + 12, w: 28, h: 14 });
    }
    this.props.push(
      {
        id: 'general-plant-0',
        kind: 'general-potted-plant',
        x: 11 * T + 14,
        y: 12 * T + 12,
        w: 26,
        h: 32,
        sortY: 13 * T + 8,
      },
      {
        id: 'general-plant-1',
        kind: 'general-potted-plant',
        x: 18 * T + 2,
        y: 12 * T + 12,
        w: 26,
        h: 32,
        sortY: 13 * T + 8,
      }
    );

    this.lights.push({
      x: 15 * T,
      y: 8 * T + 16,
      radius: 160,
      color: 'lamp',
      intensity: 0.72,
      flickerSpeed: 2.0,
      phase: 0.7,
    });

    this.addNpcEntity(
      'npc-lucas',
      'lucas',
      'lucas',
      'npcLucasName',
      'npcLucasTitle',
      15 * T,
      8 * T + 28,
      {
        interactRadius: 68,
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 14 * T + 12, y: 8 * T + 28 },
          { x: 15 * T + 20, y: 8 * T + 28 },
        ],
      }
    );
  }

  /**
   * 7) Marcenaria e Decoração do Rafael ("Rafael's Carpentry & Decor")
   * Sawdust floor, carpentry workbench, stacked lumber planks, showcase Wooden Crib & furniture,
   * counter & Rafael Lenha-Forte!
   */
  private buildFurnitureInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_furniture');

    // Carpentry Workbench on North-West
    const wbX = 10 * T + 4;
    const wbY = 6 * T + 8;
    this.props.push({
      id: 'carpentry-bench',
      kind: 'carpentry-bench',
      x: wbX,
      y: wbY,
      w: 88,
      h: 40,
      sortY: wbY + 34,
    });
    this.colliders.push({ x: wbX + 4, y: wbY + 14, w: 80, h: 20 });

    // Stacked Lumber Planks on North-East
    const lbX = 17 * T + 14;
    const lbY = 6 * T + 12;
    this.props.push({
      id: 'carpentry-lumber',
      kind: 'carpentry-lumber',
      x: lbX,
      y: lbY,
      w: 76,
      h: 36,
      sortY: lbY + 30,
    });
    this.colliders.push({ x: lbX + 4, y: lbY + 12, w: 68, h: 20 });

    // Showcase Wooden Crib & Rustic Chair on display!
    const cribX = 10 * T + 4;
    const cribY = 11 * T + 10;
    this.props.push({
      id: 'carpentry-display-crib',
      kind: 'house-crib',
      x: cribX,
      y: cribY,
      w: 50,
      h: 44,
      sortY: cribY + 38,
    });
    this.colliders.push({ x: cribX + 6, y: cribY + 16, w: 38, h: 22 });

    const chairX = 18 * T + 14;
    const chairY = 11 * T + 12;
    this.props.push({
      id: 'carpentry-display-chair',
      kind: 'carpentry-display-chair',
      x: chairX,
      y: chairY,
      w: 52,
      h: 42,
      sortY: chairY + 36,
    });
    this.colliders.push({ x: chairX + 6, y: chairY + 16, w: 40, h: 20 });

    // Shop Counter
    const cntX = 12 * T + 20;
    const cntY = 9 * T + 10;
    this.props.push({
      id: 'furniture-counter',
      kind: 'shop-counter',
      x: cntX,
      y: cntY,
      w: 120,
      h: 32,
      sortY: cntY + 26,
      variant: 1,
    });
    this.colliders.push({ x: cntX + 4, y: cntY + 10, w: 112, h: 18 });
    this.shopZones.push({ shopId: 'furniture', x: cntX + 60, y: cntY + 34, radius: 64 });

    this.lights.push({
      x: 15 * T,
      y: 8 * T + 12,
      radius: 155,
      color: 'lamp',
      intensity: 0.74,
      flickerSpeed: 2.3,
      phase: 1.0,
    });

    this.addNpcEntity(
      'npc-rafael',
      'rafael',
      'rafael',
      'npcRafaelName',
      'npcRafaelTitle',
      15 * T,
      8 * T + 28,
      {
        interactRadius: 68,
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 14 * T + 14, y: 8 * T + 28 },
          { x: 15 * T + 22, y: 8 * T + 28 },
        ],
      }
    );
  }

  /**
   * 8) Alfaiataria da Beatriz ("Beatriz's Tailor Shop")
   * Plum carpet, 3 dressmaker mannequins displaying the outfits for sale,
   * fabric bolts rack, tall fitting mirror, counter & Beatriz Agulha-Dourada!
   */
  private buildTailorInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_tailor');

    // 3 Mannequins displaying Gothic Overcoat, Market Vest, and Navigator's Cloak!
    for (let i = 0; i < 3; i++) {
      const mx = 10 * T + 8 + i * 38;
      const my = 11 * T + 4;
      this.props.push({
        id: `tailor-mannequin-${i}`,
        kind: 'tailor-mannequin',
        x: mx,
        y: my,
        w: 30,
        h: 50,
        sortY: my + 44,
        variant: i,
      });
      this.colliders.push({ x: mx + 6, y: my + 28, w: 18, h: 16 });
    }

    // Colorful Fabric Bolts Rack on North-Left
    const fabX = 10 * T + 4;
    const fabY = 6 * T + 4;
    this.props.push({
      id: 'tailor-fabric-rack',
      kind: 'tailor-fabric-rack',
      x: fabX,
      y: fabY,
      w: 84,
      h: 42,
      sortY: fabY + 36,
    });
    this.colliders.push({ x: fabX + 4, y: fabY + 18, w: 76, h: 18 });

    // Tall Fitting Mirror on North-East
    const mirX = 18 * T + 8;
    const mirY = 6 * T;
    this.props.push({
      id: 'tailor-mirror',
      kind: 'tailor-mirror',
      x: mirX,
      y: mirY,
      w: 44,
      h: 56,
      sortY: mirY + 48,
    });
    this.colliders.push({ x: mirX + 6, y: mirY + 26, w: 32, h: 22 });

    // Tailor Shop Counter
    const cntX = 13 * T + 4;
    const cntY = 9 * T + 6;
    this.props.push({
      id: 'tailor-counter',
      kind: 'shop-counter',
      x: cntX,
      y: cntY,
      w: 120,
      h: 32,
      sortY: cntY + 26,
      variant: 2,
    });
    this.colliders.push({ x: cntX + 4, y: cntY + 10, w: 112, h: 18 });
    this.shopZones.push({ shopId: 'tailor', x: cntX + 60, y: cntY + 34, radius: 64 });

    this.lights.push(
      { x: 15 * T, y: 8 * T + 8, radius: 145, color: 'lamp', intensity: 0.76, flickerSpeed: 2.0, phase: 0.3 },
      { x: 11 * T + 20, y: 12 * T, radius: 90, color: 'lamp', intensity: 0.55, flickerSpeed: 2.5, phase: 1.6 }
    );

    this.addNpcEntity(
      'npc-beatriz',
      'beatriz',
      'beatriz',
      'npcBeatrizName',
      'npcBeatrizTitle',
      15 * T,
      8 * T + 26,
      {
        interactRadius: 68,
        patrolSpeed: 21,
        patrolWaypoints: [
          { x: 14 * T + 12, y: 8 * T + 26 },
          { x: 15 * T + 24, y: 8 * T + 26 },
        ],
      }
    );
  }

  /**
   * 9) Cabana da Praia da Sofia ("Sofia's Beach Shack")
   * Salt-weathered planks, hanging fishing nets, nautical chart table, displayed fishing rods,
   * tackle counter & Sofia Maré-Alta!
   */
  private buildBeachInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_beach');

    // Hanging Fishing Nets on North Wall
    this.props.push({
      id: 'beach-net-left',
      kind: 'beach-net-wall',
      x: 10 * T + 6,
      y: 5 * T + 22,
      w: 76,
      h: 40,
      sortY: 6 * T + 4,
    });

    // Displayed Fishing Rod Rack on North-East
    const rodX = 17 * T + 14;
    const rodY = 6 * T + 2;
    this.props.push({
      id: 'beach-rod-rack',
      kind: 'beach-rod-rack',
      x: rodX,
      y: rodY,
      w: 68,
      h: 46,
      sortY: rodY + 40,
    });
    this.colliders.push({ x: rodX + 6, y: rodY + 20, w: 56, h: 20 });

    // Nautical Chart Table on South-West
    const tblX = 10 * T + 4;
    const tblY = 11 * T + 12;
    this.props.push({
      id: 'beach-chart-table',
      kind: 'beach-chart-table',
      x: tblX,
      y: tblY,
      w: 74,
      h: 42,
      sortY: tblY + 36,
    });
    this.colliders.push({ x: tblX + 6, y: tblY + 12, w: 62, h: 24 });

    // Tackle Counter
    const cntX = 13 * T;
    const cntY = 9 * T + 8;
    this.props.push({
      id: 'beach-counter',
      kind: 'shop-counter',
      x: cntX,
      y: cntY,
      w: 120,
      h: 32,
      sortY: cntY + 26,
      variant: 3,
    });
    this.colliders.push({ x: cntX + 4, y: cntY + 10, w: 112, h: 18 });
    this.shopZones.push({ shopId: 'beach', x: cntX + 60, y: cntY + 34, radius: 64 });

    this.lights.push(
      { x: 15 * T, y: 8 * T + 12, radius: 135, color: 'lamp', intensity: 0.7, flickerSpeed: 2.7, phase: 0.5 },
      { x: tblX + 36, y: tblY + 16, radius: 80, color: 'rune', intensity: 0.42, flickerSpeed: 1.9, phase: 1.2 }
    );

    this.addNpcEntity(
      'npc-sofia',
      'sofia',
      'sofia',
      'npcSofiaName',
      'npcSofiaTitle',
      15 * T,
      8 * T + 26,
      {
        interactRadius: 68,
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 14 * T + 10, y: 8 * T + 26 },
          { x: 15 * T + 22, y: 8 * T + 26 },
        ],
      }
    );
  }

  /**
   * 10) Oficina / Casa da Helena ("Helena's Forge & Workshop")
   * Dark stone floor, roaring hearth forge with sparks, heavy iron anvil, brass gears on wall,
   * Automaton blueprint table, corner bed & Helena Ferro-Frio!
   */
  private buildHelenaInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_helena');

    // Roaring Forge Furnace at North-West
    const fnX = 10 * T + 4;
    const fnY = 5 * T + 20;
    this.props.push({
      id: 'forge-furnace',
      kind: 'forge-furnace',
      x: fnX,
      y: fnY,
      w: 74,
      h: 60,
      sortY: fnY + 54,
    });
    this.colliders.push({ x: fnX + 6, y: fnY + 26, w: 62, h: 28 });
    this.lights.push({
      x: fnX + 36,
      y: fnY + 42,
      radius: 155,
      color: 'lamp',
      intensity: 0.9,
      flickerSpeed: 5.2,
      phase: 0.1,
    });

    // Brass Gears mounted on North wall
    this.props.push({
      id: 'forge-gears-wall',
      kind: 'forge-gears-wall',
      x: 14 * T + 6,
      y: 5 * T + 22,
      w: 68,
      h: 38,
      sortY: 6 * T + 4,
    });

    // Heavy Iron Anvil near the Furnace
    const anvX = 10 * T + 10;
    const anvY = 9 * T + 12;
    this.props.push({
      id: 'forge-anvil',
      kind: 'forge-anvil',
      x: anvX,
      y: anvY,
      w: 44,
      h: 32,
      sortY: anvY + 26,
    });
    this.colliders.push({ x: anvX + 6, y: anvY + 10, w: 32, h: 18 });

    // Weapons & Armor Armory Shop Counter (uses real shop_counter.png) — opens Helena's Forge Shop!
    const cntX = 13 * T + 4;
    const cntY = 9 * T + 4;
    this.props.push({
      id: 'forge-shop-counter',
      kind: 'shop-counter',
      x: cntX,
      y: cntY,
      w: 112,
      h: 38,
      sortY: cntY + 30,
      variant: 4,
    });
    this.colliders.push({ x: cntX + 4, y: cntY + 10, w: 104, h: 24 });
    this.shopZones.push({ shopId: 'forge', x: cntX + 56, y: cntY + 38, radius: 66 });

    // Automaton Blueprint Drafting Desk in East corner
    const bpX = 17 * T + 22;
    const bpY = 10 * T + 22;
    this.props.push({
      id: 'forge-blueprint-desk',
      kind: 'forge-blueprint-desk',
      x: bpX,
      y: bpY,
      w: 76,
      h: 38,
      sortY: bpY + 32,
    });
    this.colliders.push({ x: bpX + 6, y: bpY + 12, w: 64, h: 20 });

    // Cozy Corner Bed in North-East corner
    const bedX = 18 * T + 18;
    const bedY = 6 * T + 12;
    this.props.push({
      id: 'helena-bed',
      kind: 'house-bed',
      x: bedX,
      y: bedY,
      w: 52,
      h: 64,
      sortY: bedY + 56,
    });
    this.colliders.push({ x: bedX + 4, y: bedY + 12, w: 44, h: 46 });

    // Helena Ferro-Frio behind her Weapons & Armor Forge counter!
    this.addNpcEntity(
      'npc-helena',
      'helena',
      'helena',
      'npcHelenaName',
      'npcHelenaTitle',
      14 * T + 24,
      8 * T + 22,
      {
        patrolSpeed: 22,
        interactRadius: 76,
        patrolWaypoints: [
          { x: 14 * T + 14, y: 8 * T + 22 },
          { x: 15 * T + 24, y: 8 * T + 22 },
        ],
      }
    );
  }

  /**
   * 11) Dispensário / Laboratório do Dr. Silas ("Dr. Silas's Apothecary & Lab")
   * Glowing Emerald Mist (#3FE0A0) flask shelves, bubbling alchemical table, medical cot,
   * tall bookcase & Dr. Silas Orvalho!
   */
  private buildSilasInterior(): void {
    const T = this.tileSize;
    this.setupInteriorShell('interior_silas');

    // Glowing Emerald Mist Flask Shelves on North wall
    for (const [idx, sx] of [
      [0, 10 * T + 6],
      [1, 14 * T + 2],
    ] as const) {
      const sy = 6 * T + 2;
      this.props.push({
        id: `lab-flask-shelf-${idx}`,
        kind: 'lab-flask-shelf',
        x: sx,
        y: sy,
        w: 72,
        h: 44,
        sortY: sy + 38,
        variant: idx,
      });
      this.colliders.push({ x: sx + 4, y: sy + 20, w: 64, h: 18 });
      this.lights.push({
        x: sx + 36,
        y: sy + 22,
        radius: 105,
        color: 'rune',
        intensity: 0.72,
        flickerSpeed: 2.2 + idx * 0.5,
        phase: idx * 1.3,
      });
    }

    // Tall Medical & Botanical Bookcase on North-East
    this.props.push({
      id: 'lab-bookshelf',
      kind: 'house-bookshelf',
      x: 18 * T + 14,
      y: 6 * T + 2,
      w: 44,
      h: 44,
      sortY: 7 * T + 8,
    });
    this.colliders.push({ x: 18 * T + 18, y: 6 * T + 18, w: 36, h: 22 });

    // Bubbling Alchemical Table in Center-Left
    const alcX = 11 * T + 4;
    const alcY = 9 * T + 10;
    this.props.push({
      id: 'lab-alchemy-table',
      kind: 'lab-alchemy-table',
      x: alcX,
      y: alcY,
      w: 92,
      h: 42,
      sortY: alcY + 36,
    });
    this.colliders.push({ x: alcX + 6, y: alcY + 14, w: 80, h: 22 });
    this.lights.push({
      x: alcX + 46,
      y: alcY + 16,
      radius: 120,
      color: 'rune',
      intensity: 0.78,
      flickerSpeed: 3.1,
      phase: 0.7,
    });

    // Medical Examination Cot on East Wing
    const cotX = 17 * T + 20;
    const cotY = 9 * T + 16;
    this.props.push({
      id: 'lab-med-cot',
      kind: 'lab-med-cot',
      x: cotX,
      y: cotY,
      w: 58,
      h: 44,
      sortY: cotY + 38,
    });
    this.colliders.push({ x: cotX + 6, y: cotY + 14, w: 46, h: 24 });

    // Dr. Silas Orvalho tending his emerald mist flasks!
    this.addNpcEntity(
      'npc-silas',
      'silas',
      'silas',
      'npcSilasName',
      'npcSilasTitle',
      13 * T + 14,
      11 * T + 22,
      {
        patrolSpeed: 21,
        patrolWaypoints: [
          { x: 13 * T + 14, y: 11 * T + 22 },
          { x: 16 * T + 8, y: 11 * T + 22 },
          { x: 15 * T, y: 8 * T + 20 },
        ],
      }
    );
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
      const bx = 18 * T + 18;
      const by = 6 * T + 6;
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
      const px = 16 * T + 4;
      const py = 5 * T + 22;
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
    // Interactive front door into Igreja de Cinzaverde
    this.doors.push({
      id: 'door-church',
      targetMap: 'interior_church',
      x: chapX + chapW * 0.5,
      y: chapY + chapH + 8,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_church.names,
    });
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

    // Arthur Sombrio keeps quiet vigil in the churchyard (Padre Tenório, Beata Maria Helena & Irmã Lívia are inside the Church!)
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

    // Solid Victorian Stone Walls, Rocky Cliffs & Dense Pines sealing all non-road edges of Church Square
    this.addBorderCliff(0, 1 * T + 14, 10 * T, 28, 1);
    this.addBorderCliff(21 * T, 1 * T + 14, 9 * T, 28, 1);
    this.addBorderStoneWall(2 * T - 4, 2 * T + 6, 22, 16 * T + 4, 1);
    this.addBorderStoneWall(27 * T + 14, 2 * T + 6, 22, 16 * T + 4, 1);
    this.addBorderStoneWall(2 * T - 4, 18 * T + 4, 11 * T + 2, 24, 1);
    this.addBorderStoneWall(17 * T + 2, 18 * T + 4, 11 * T, 24, 1);

    for (let c = 0; c < this.cols; c += 2) {
      if (c >= 9 && c <= 21) continue;
      this.addTree(c * T, 1 * T, c % 3);
    }
    for (const r of [4, 7, 10, 13, 16]) {
      this.addTree(0 * T + 14, r * T, r % 3);
      this.addTree(28 * T + 4, r * T, (r + 1) % 3);
    }
    for (let c = 2; c <= 26; c += 3) {
      if (c >= 12 && c <= 17) continue;
      this.addTree(c * T, 18 * T + 8, c % 3);
    }
  }

  /**
   * Stage 11A: Academia Ferro & Vigor — Exterior Courtyard ("Iron & Vigor Gym")
   * Accessible east from Cinzaverde Square. Closed exterior Cozy-Gothic brick & iron gym
   * building (gym.png) with base collision, clear front interactive door, and outdoor courtyard
   * where Mestre Bruto & Camila Ritmo patrol (dedicated interior arrives in Stage 11B!).
   */
  private buildGym(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.GrassWild);
    // Cobblestone road from Square & courtyard plaza in front of the closed Gym facade
    this.fillRectTiles(0, 9, 10, 3, TileType.Cobblestone);
    this.fillRectTiles(8, 8, 14, 8, TileType.Cobblestone);
    this.fillRectTiles(13, 6, 4, 4, TileType.Cobblestone);

    // Outer perimeter colliders leaving West exit (rows 9..11) open back to Square
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: 0, w: this.width, h: 3 * T + 12 },
      { x: 0, y: 17 * T, w: this.width, h: 3 * T },
      { x: 26 * T, y: 0, w: 4 * T, h: this.height },
      { x: 0, y: 0, w: 3 * T, h: 9 * T - 2 },
      { x: 0, y: 12 * T + 2, w: 3 * T, h: this.height }
    );
    this.westExitZone = { x: 0, y: 9 * T - 4, w: 24, h: 3 * T + 8 };

    // Closed exterior Academia Ferro & Vigor building (gym.png, 192x192)
    const gymX = 12 * T;
    const gymY = 3 * T + 10;
    const gymW = 192;
    const gymH = 192;
    this.props.push({
      id: 'gym-building',
      kind: 'gym-building',
      x: gymX,
      y: gymY,
      w: gymW,
      h: gymH,
      sortY: gymY + gymH - 18,
    });
    // Solid collision on the building base, keeping the front door path open
    this.colliders.push({ x: gymX + 18, y: gymY + 96, w: gymW - 36, h: 74 });
    // Clear interactive front door into dedicated Academia Ferro & Vigor interior
    this.gymDoorZone = { x: gymX + gymW * 0.5, y: gymY + gymH - 6, radius: 56 };
    this.doors.push({
      id: 'door-gym',
      targetMap: 'interior_gym',
      x: gymX + gymW * 0.5,
      y: gymY + gymH - 6,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_gym.names,
    });

    // Warm wrought-iron courtyard street lamps flanking the Gym facade
    this.addIronLamp(10, 9, 0);
    this.addIronLamp(19, 9, 1);
    this.addIronLamp(10, 14, 2);
    this.addIronLamp(19, 14, 3);
    this.lights.push({
      x: gymX + gymW * 0.5,
      y: gymY + gymH - 28,
      radius: 96,
      color: 'lamp',
      intensity: 0.68,
      flickerSpeed: 2.3,
      phase: 0.7,
    });

    // Solid Victorian Stone Walls & Dense Oak/Pine Treeline sealing Gym Courtyard (leaving West road rows 9..11 open)
    this.addBorderStoneWall(2 * T + 10, 3 * T - 4, 24 * T, 22, 1);
    this.addBorderStoneWall(2 * T + 10, 17 * T - 2, 24 * T, 22, 1);
    this.addBorderStoneWall(26 * T - 4, 3 * T + 8, 22, 14 * T, 1);
    this.addBorderStoneWall(2 * T + 10, 3 * T + 10, 22, 5 * T + 20, 1);
    this.addBorderStoneWall(2 * T + 10, 12 * T + 2, 22, 5 * T, 1);
    this.addGatePost(3, 8);
    this.addGatePost(3, 12);

    for (const c of [3, 6, 9, 20, 23, 26]) {
      this.addTree(c * T, 1 * T + 12, c % 3, false, c % 2 === 0 ? 'oak' : 'pine');
    }
    for (const r of [4, 7, 10, 13, 16]) {
      this.addTree(26 * T + 16, r * T, r % 3, false, r % 2 === 0 ? 'oak' : 'pine');
    }
    for (const r of [4, 6, 13, 16]) {
      this.addTree(0 * T + 14, r * T, (r + 1) % 3, false, 'pine');
    }
    for (const c of [4, 8, 12, 16, 20, 24]) {
      this.addTree(c * T, 17 * T + 12, c % 3, false, c % 2 === 0 ? 'pine' : 'oak');
    }
    // Mestre Bruto & Camila Ritmo now train inside the dedicated Gym interior!
  }

  /**
   * Stage 08B/08C/11A: Praia & Cais da Neblina ("Beach & Mist Pier")
   * Accessible south from Cinzaverde Square. Soft grass -> golden beach sand -> animated white
   * shoreline foam -> 3-depth-band teal ocean water + detailed timber pier boardwalk,
   * Sofia Maré-Alta's Beach Shack (beach_shack.png), Mateus das Docas, fishing jetties,
   * eastern abandoned pier (Card #09 after 17:00), and Ghost Ship shimmer (Card #10).
   */
  private buildBeachSquare(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.GrassWild);

    // Cobblestone road entering from Square (rows 0..3)
    this.fillRectTiles(13, 0, 4, 4, TileType.Cobblestone);
    // Golden textured beach sand sweeping smoothly from coastal grass down to the shore
    this.fillRectTiles(2, 4, 26, 10, TileType.Sand);
    // Detailed weathered timber boardwalk along the central & jetty piers (rows 11..13)
    this.fillRectTiles(4, 11, 22, 3, TileType.WoodFloor);
    // 3-depth-band misty coastal ocean water (rows 14..19)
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
    // Interactive front door into Cabana da Praia da Sofia
    this.doors.push({
      id: 'door-beach',
      targetMap: 'interior_beach',
      x: shX + 56,
      y: shY + 72,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_beach.names,
    });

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

    // Expansion Blockade #3: Mist Island Boat & Pier Signpost at the East Tip of Mist Pier
    const boatX = 25 * T + 10;
    const boatY = 14 * T + 2;
    const boatCol: Rect = { x: boatX + 10, y: boatY + 12, w: 54, h: 38 };
    this.props.push({
      id: 'blockade-mist-island',
      kind: 'blockade-boat',
      x: boatX,
      y: boatY,
      w: 74,
      h: 56,
      sortY: boatY + 48,
      colliderRef: boatCol,
    });
    this.colliders.push(boatCol);
    this.expansionBlockades.push({
      key: 'mistIsland',
      x: boatX + 14,
      y: boatY + 20,
      radius: 64,
      propId: 'blockade-mist-island',
      colliderRef: boatCol,
    });

    // Coastal Iron Lamps
    this.addIronLamp(5, 10, 0);
    this.addIronLamp(12, 10, 1);
    this.addIronLamp(17, 10, 2);
    this.addIronLamp(24, 10, 3);

    // Mateus das Docas tends the Mist Pier outside (Sofia tends her Beach Shack inside!)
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

    // Coastal Rocky Cliffs & Dense Pines sealing North (flanking cols 13..16), West & East sides; ocean seals South!
    this.addBorderCliff(0, 2 * T + 14, 13 * T - 2, 28, 0);
    this.addBorderCliff(17 * T + 2, 2 * T + 14, 13 * T, 28, 0);
    this.addBorderCliff(0, 3 * T + 12, 3 * T - 4, 10 * T + 18, 0);
    this.addBorderCliff(27 * T + 4, 3 * T + 12, 3 * T - 4, 10 * T + 18, 0);
    for (const c of [1, 3, 6, 9, 11, 18, 21, 24, 27]) {
      this.addTree(c * T, 1 * T + 8, c % 3, false, 'pine');
    }
    for (const r of [5, 8, 11]) {
      this.addTree(0 * T + 10, r * T, r % 3, false, 'pine');
      this.addTree(27 * T + 14, r * T, (r + 1) % 3, false, 'pine');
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

    // Mossy stone avenue heading North to the Sealed Ancient Gate (cols 13..16, rows 2..6)
    this.fillRectTiles(13, 2, 4, 4, TileType.Cobblestone);

    // World & forest perimeter colliders leaving South exit (cols 13..16) open back to Farm & North Gate alcove open
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: 0, w: 13 * T - 2, h: 3 * T },
      { x: 17 * T + 2, y: 0, w: this.width - (17 * T + 2), h: 3 * T },
      { x: 0, y: 0, w: 2 * T + 10, h: this.height },
      { x: 27 * T + 14, y: 0, w: 3 * T, h: this.height },
      { x: 0, y: 17 * T + 8, w: 13 * T - 2, h: 3 * T },
      { x: 17 * T + 2, y: 17 * T + 8, w: this.width, h: 3 * T }
    );
    this.southExitZone = { x: 13 * T, y: 19 * T + 4, w: 4 * T, h: 28 };

    // Expansion Blockade #2: Sealed Ancient Gate with Glowing Green Runes at Extreme North of Woods
    const gateX = 13 * T + 4;
    const gateY = 2 * T - 4;
    const gateCol: Rect = { x: gateX, y: gateY + 18, w: 120, h: 34 };
    this.props.push({
      id: 'blockade-sanctuary-gate',
      kind: 'blockade-gate',
      x: gateX,
      y: gateY,
      w: 120,
      h: 60,
      sortY: gateY + 52,
      colliderRef: gateCol,
    });
    this.colliders.push(gateCol);
    this.lights.push({
      x: gateX + 60,
      y: gateY + 30,
      radius: 86,
      color: 'rune',
      intensity: 0.72,
      flickerSpeed: 2.0,
      phase: 0.4,
    });
    this.expansionBlockades.push({
      key: 'sanctuaryGate',
      x: gateX + 60,
      y: gateY + 58,
      radius: 66,
      propId: 'blockade-sanctuary-gate',
      colliderRef: gateCol,
    });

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

    // Dr. Silas Orvalho's Apothecary & Lab Cottage in the NE clearing of Whispering Woods!
    this.fillRectTiles(20, 7, 4, 2, TileType.Cobblestone);
    const silasX = 20 * T + 10;
    const silasY = 3 * T + 14;
    this.props.push({
      id: 'silas-dispensary',
      kind: 'silas-dispensary',
      x: silasX,
      y: silasY,
      w: 112,
      h: 92,
      sortY: silasY + 86,
    });
    this.colliders.push({ x: silasX + 8, y: silasY + 34, w: 96, h: 52 });
    this.lights.push({
      x: silasX + 56,
      y: silasY + 64,
      radius: 82,
      color: 'rune',
      intensity: 0.72,
      flickerSpeed: 2.3,
      phase: 0.6,
    });
    this.doors.push({
      id: 'door-silas',
      targetMap: 'interior_silas',
      x: silasX + 56,
      y: silasY + 94,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_silas.names,
    });

    // Reachable choppable Oaks & Mossy Pines inside Whispering Woods clearings (require Axe!)
    this.addTree(7 * T + 8, 5 * T + 14, 1, true, 'pine');
    this.addTree(6 * T + 12, 13 * T + 8, 0, true, 'oak');
    this.addTree(10 * T + 16, 15 * T + 2, 1, true, 'pine');
    this.addTree(17 * T + 10, 4 * T + 10, 0, true, 'oak');
    this.addTree(24 * T + 12, 9 * T + 16, 1, true, 'pine');
    this.addTree(22 * T + 18, 14 * T + 8, 0, true, 'oak');

    // Solid Mossy Rocky Cliffs & Dense Ancient Pines sealing all sides of Whispering Woods (leaving South cols 13..16 open!)
    this.addBorderCliff(0, 2 * T - 2, 13 * T - 4, 32, 0);
    this.addBorderCliff(17 * T + 4, 2 * T - 2, 3 * T, 32, 0);
    this.addBorderCliff(24 * T + 16, 2 * T - 2, 6 * T, 32, 0);
    this.addBorderCliff(0, 17 * T + 4, 13 * T - 4, 32, 0);
    this.addBorderCliff(17 * T + 4, 17 * T + 4, 13 * T, 32, 0);

    for (let c = 1; c < 29; c += 2) {
      if ((c >= 12 && c <= 17) || (c >= 19 && c <= 25)) continue;
      this.addTree(c * T, 1 * T + 4, c % 3, false, 'pine');
    }
    for (let r = 3; r <= 17; r += 2) {
      this.addTree(0 * T + 6, r * T, r % 3, false, 'pine');
      this.addTree(1 * T + 10, r * T + 12, (r + 1) % 3, false, 'oak');
      this.addTree(27 * T + 16, r * T, (r + 1) % 3, false, 'pine');
      this.addTree(28 * T + 12, r * T + 12, r % 3, false, 'oak');
    }
    for (let c = 1; c <= 28; c += 2) {
      if (c >= 12 && c <= 17) continue;
      this.addTree(c * T, 17 * T + 8, c % 3, false, c % 4 === 0 ? 'oak' : 'pine');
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

  private addRock(x: number, y: number, variant: number, breakable = false): void {
    const col: Rect = {
      x: x + 3,
      y: y + 6,
      w: 18,
      h: 10,
    };
    this.props.push({
      id: `rock-${x}-${y}`,
      kind: 'rock',
      x,
      y,
      w: 24,
      h: 18,
      sortY: y + 14,
      variant,
      breakable,
      hp: breakable ? 2 : undefined,
      maxHp: breakable ? 2 : undefined,
      shakeTimer: 0,
      colliderRef: col,
    });
    this.colliders.push(col);
  }

  private addTree(
    x: number,
    y: number,
    variant: number,
    choppable = false,
    treeStyle?: 'oak' | 'pine'
  ): void {
    const resolvedStyle: 'oak' | 'pine' =
      treeStyle ?? (variant % 2 === 0 ? 'oak' : 'pine');
    let col: Rect | undefined;
    if (choppable) {
      // Compact trunk-base collider so the player walks smoothly BEHIND the canopy and IN FRONT of the trunk
      col = {
        x: x + 12,
        y: y + 16,
        w: 20,
        h: 13,
      };
      this.colliders.push(col);
    }
    this.props.push({
      id: `tree-${x}-${y}-${this.props.length}`,
      kind: 'tree',
      x,
      y: y - 26,
      w: 44,
      h: 58,
      sortY: y + 28,
      variant,
      treeStyle: resolvedStyle,
      choppable,
      hp: choppable ? 4 : undefined,
      maxHp: choppable ? 4 : undefined,
      stump: false,
      shakeTimer: 0,
      colliderRef: col,
    });
  }

  private addBorderStoneWall(x: number, y: number, w: number, h: number, variant = 0): void {
    const col: Rect = { x, y: y + 2, w, h: Math.max(8, h - 4) };
    this.colliders.push(col);
    this.props.push({
      id: `border-stone-wall-${x}-${y}-${this.props.length}`,
      kind: 'border-stone-wall',
      x,
      y,
      w,
      h,
      sortY: y + h - 2,
      variant,
      colliderRef: col,
    });
  }

  private addBorderCliff(x: number, y: number, w: number, h: number, variant = 0): void {
    const col: Rect = { x, y: y + 4, w, h: Math.max(10, h - 4) };
    this.colliders.push(col);
    this.props.push({
      id: `border-cliff-${x}-${y}-${this.props.length}`,
      kind: 'border-cliff',
      x,
      y,
      w,
      h,
      sortY: y + h - 2,
      variant,
      colliderRef: col,
    });
  }

  public updatePropShakes(dt: number): void {
    for (const p of this.props) {
      if (p.shakeTimer && p.shakeTimer > 0) {
        p.shakeTimer = Math.max(0, p.shakeTimer - dt);
      }
    }
  }

  public findTargetChoppableTree(
    px: number,
    py: number,
    facing: 'north' | 'south' | 'east' | 'west',
    explicitX?: number,
    explicitY?: number
  ): WorldProp | null {
    const offset =
      facing === 'north'
        ? { x: 0, y: -26 }
        : facing === 'south'
        ? { x: 0, y: 20 }
        : facing === 'west'
        ? { x: -26, y: -6 }
        : { x: 26, y: -6 };
    const tx = explicitX ?? px + offset.x;
    const ty = explicitY ?? py + offset.y;

    let best: WorldProp | null = null;
    let bestDist = Infinity;
    for (const p of this.props) {
      if (p.kind !== 'tree' || !p.choppable || p.stump) continue;
      const trunkX = p.x + 22;
      const trunkY = p.sortY - 4;
      const distToTarget = Math.hypot(tx - trunkX, ty - trunkY);
      const distToPlayer = Math.hypot(px - trunkX, py - trunkY);
      if (distToTarget <= 36 && distToPlayer <= 66 && distToTarget < bestDist) {
        best = p;
        bestDist = distToTarget;
      }
    }
    return best;
  }

  public findTargetBreakableRock(
    px: number,
    py: number,
    facing: 'north' | 'south' | 'east' | 'west',
    explicitX?: number,
    explicitY?: number
  ): WorldProp | null {
    const offset =
      facing === 'north'
        ? { x: 0, y: -22 }
        : facing === 'south'
        ? { x: 0, y: 18 }
        : facing === 'west'
        ? { x: -24, y: -4 }
        : { x: 24, y: -4 };
    const tx = explicitX ?? px + offset.x;
    const ty = explicitY ?? py + offset.y;

    let best: WorldProp | null = null;
    let bestDist = Infinity;
    for (const p of this.props) {
      if (p.kind !== 'rock' || !p.breakable) continue;
      const cx = p.x + 12;
      const cy = p.y + 10;
      const distToTarget = Math.hypot(tx - cx, ty - cy);
      const distToPlayer = Math.hypot(px - cx, py - cy);
      if (distToTarget <= 32 && distToPlayer <= 60 && distToTarget < bestDist) {
        best = p;
        bestDist = distToTarget;
      }
    }
    return best;
  }

  public fellTreeProp(prop: WorldProp): void {
    prop.stump = true;
    prop.choppable = false;
    prop.hp = 0;
    prop.shakeTimer = 0;
    if (prop.colliderRef) {
      // Shrink stump collider slightly so walking around it feels effortless
      prop.colliderRef.x += 3;
      prop.colliderRef.y += 3;
      prop.colliderRef.w = Math.max(8, prop.colliderRef.w - 6);
      prop.colliderRef.h = Math.max(6, prop.colliderRef.h - 4);
    }
  }

  public breakRockProp(prop: WorldProp): void {
    if (prop.colliderRef) {
      const cIdx = this.colliders.indexOf(prop.colliderRef);
      if (cIdx >= 0) this.colliders.splice(cIdx, 1);
    }
    const pIdx = this.props.indexOf(prop);
    if (pIdx >= 0) this.props.splice(pIdx, 1);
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
  public updateNpcs(
    dt: number,
    playerX: number,
    playerY: number,
    currentMap: MapId = this.id,
    frozen = false
  ): void {
    const lookDirs: readonly NpcDirection[] = ['down', 'left', 'down', 'right'];

    for (const npc of this.npcs) {
      // Strict same-environment rule: never update or orient an NPC belonging to another map
      if (npc.mapId !== currentMap) continue;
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

  public getNearestDoor(px: number, py: number): BuildingDoorZone | null {
    let best: BuildingDoorZone | null = null;
    let bestDist = Infinity;
    for (const d of this.doors) {
      const dist = Math.hypot(px - d.x, py - d.y);
      if (dist <= d.radius && dist < bestDist) {
        best = d;
        bestDist = dist;
      }
    }
    return best;
  }

  public isInterior(): boolean {
    return isInteriorMap(this.id);
  }

  public getInteriorDef() {
    return getInteriorDefinition(this.id);
  }

  public getSurfaceAt(px: number, py: number): 'grass' | 'soil' | 'stone' | 'wood' | 'sand' {
    const def = getInteriorDefinition(this.id);
    if (def) {
      if (
        def.floorTheme === 'church_stone' ||
        def.floorTheme === 'forge_stone' ||
        def.floorTheme === 'lab_stone'
      ) {
        return 'stone';
      }
      return 'wood';
    }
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

  public applyExpansionUnlocks(unlocked: UnlockedExpansions): void {
    for (const b of this.expansionBlockades) {
      const isOpen = unlocked[b.key];
      const prop = this.props.find((p) => p.id === b.propId);
      if (isOpen) {
        if (prop) {
          this.props = this.props.filter((p) => p.id !== b.propId);
        }
        const cIdx = this.colliders.indexOf(b.colliderRef);
        if (cIdx !== -1) this.colliders.splice(cIdx, 1);
      }
    }
  }

  public getNearestExpansionBlockade(
    px: number,
    py: number,
    unlocked: UnlockedExpansions
  ): ExpansionBlockadeZone | null {
    let best: ExpansionBlockadeZone | null = null;
    let bestDist = Infinity;
    for (const b of this.expansionBlockades) {
      if (unlocked[b.key]) continue;
      const dist = Math.hypot(px - b.x, py - b.y);
      if (dist <= b.radius && dist < bestDist) {
        best = b;
        bestDist = dist;
      }
    }
    return best;
  }

  public getNearestNpc(px: number, py: number, currentMap: MapId = this.id): NpcEntity | null {
    let best: NpcEntity | null = null;
    let bestDist = Infinity;
    for (const npc of this.npcs) {
      // Strict same-environment rule: an indoor NPC can NEVER interact with an outdoor player (and vice versa)
      if (npc.mapId !== currentMap) continue;
      const dist = Math.hypot(px - npc.x, py - npc.y);
      if (dist <= npc.interactRadius && dist < bestDist) {
        best = npc;
        bestDist = dist;
      }
    }
    return best;
  }
}
