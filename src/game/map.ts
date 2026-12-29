import type { AssetKey } from '../assetManager';
import type { FarmBlueprintId } from '../data/blueprints';
import type { CraftingStationId } from '../data/economy';
import type { FurnitureId, ShopId } from '../data/shops';
import type { ExpansionKey, UnlockedExpansions } from '../equipment';
import {
  BuildingDoorZone,
  FamilyInteriorMapId,
  getInteriorDefinition,
  getInteriorExitMatRect,
  INTERIOR_DEFINITIONS,
  isFamilyInterior,
  isInteriorMap,
  isInteriorOpenAt,
} from '../interiors';
import {
  canNpcEnterChurch,
  CharacterAgeGroup,
  FAMILY_HOUSES_METADATA,
  NpcId,
} from '../relationships';
import type { WeatherId } from '../time';
import type { GymActivityId } from './characterStats';
import { ConstructionOrder, InteriorMapId, Language, MapId, OwnedPetState, Rect, WORLD } from './config';
import type { ItemId } from './farming';

export enum TileType {
  Grass = 0,
  GrassWild = 1,
  Cobblestone = 2,
  Soil = 3,
  DarkForestFloor = 4,
  WoodFloor = 5,
  Water = 6,
  Sand = 7,
  Sidewalk = 8,
  DirtTrail = 9,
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
  | 'farm-twig'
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
  | 'station-furnace'
  | 'beehive'
  | 'helena-forge'
  | 'mist-distillery'
  // Stage 08B Props
  | 'chapel'
  | 'museu-cinzaverde'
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
  | 'house-wardrobe'
  | 'house-stove'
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
  // Natural Solid Perimeter Borders & Stage 11B-1 Organic Nature Props
  | 'border-stone-wall'
  | 'border-cliff'
  | 'mountain-rock'
  | 'dense-bush'
  | 'flower-vase'
  // Stage 11B-3 & HD Expansion Props
  | 'valentin'
  | 'taberna'
  | 'atelie'
  | 'estufa'
  | 'galinheiro'
  | 'estabulo'
  | 'cripta-alistair'
  | 'lapide-quebrada'
  | 'graveyard-iron-fence'
  | 'graveyard-iron-gate'
  | 'bueiro-esgoto'
  | 'estacao-diligencia'
  | 'shadow-merchant'
  | 'atelier-painting-mist'
  | 'atelier-painting-valley'
  // 3 New Social Hubs Props (Salon, Arcade, Samira, Arcade Prizes) + Stage 2B Medical Clinic
  | 'samira'
  | 'salao'
  | 'fliperama'
  | 'plush-mist-slime'
  | 'trophy-gamer'
  | 'clinica'
  | 'henrique'
  | 'joselia'
  // Stage 2C: Bento, Witch Vespera, Swamp Hut, River Sewer Outfall & Swamp Mushroom
  | 'bento'
  | 'vespera'
  | 'cabana-bruxa'
  | 'esgoto-saida-rio'
  | 'tampa-bueiro-esgoto'
  | 'cogumelo-pantano'
  // Stage 3B: Mountain Mine Shaft Entrance
  | 'mine-entrance'
  // Strategic Update: Engineer Marcos, Workshop, Catacomb Tombs, Blueprint Plots & Shipyard
  | 'oficina-engenheiro'
  | 'marcos'
  | 'tumba-catacumba'
  | 'build-plot'
  | 'shipyard-dock'
  // Pre-3C: Cinzaverde Pet Shop & Interactive Pet Displays
  | 'loja-pets'
  | 'pet-display-dog'
  | 'pet-display-cat'
  | 'pet-display-parrot'
  // Morality, Secret Cult & Evangelical Church Props
  | 'portao-pentagrama'
  | 'igreja-evangelica'
  | 'cult-hooded-figure'
  | 'valdir'
  | 'house-tv'
  // Bloco 4: 6 Residential Family Houses & 19 Family Residents
  | 'casa-alencar'
  | 'casa-nogueira'
  | 'casa-vasconcelos'
  | 'casa-ferraz'
  | 'casa-moreira'
  | 'casa-fernandes'
  | 'otavio_alencar'
  | 'cecilia_alencar'
  | 'marina_alencar'
  | 'pastor_jonas'
  | 'ester_nogueira'
  | 'gabriel_nogueira'
  | 'vitor_vasconcelos'
  | 'monica_vasconcelos'
  | 'isabela_vasconcelos'
  | 'pedrinho_vasconcelos'
  | 'tereza_ferraz'
  | 'caua_ferraz'
  | 'bia_ferraz'
  | 'raimundo_moreira'
  | 'lucia_moreira'
  | 'taina_moreira'
  | 'rildo_fernandes'
  | 'samuel_fernandes'
  | 'matheus_henrique'
  // Prompt E: Living City Kit Urban Props (8 HD assets)
  | 'urban-retaining-wall'
  | 'urban-wood-fence'
  | 'urban-hedge'
  | 'urban-flowerbed'
  | 'urban-mailbox'
  | 'urban-pergola'
  | 'urban-crates'
  | 'dance-mat'
  | 'arm-wrestle-table'
  | 'heitor'
  | 'construction-site'
  | 'workshop-away-sign';

export interface CultHallRitualMemberConfig {
  npcId: 'bartolomeu' | 'valdir' | 'tenorio' | 'maria_helena';
  propKind: 'bartolomeu' | 'valdir' | 'tenorio' | 'maria_helena';
  slot: 'upper-left' | 'lower-left' | 'upper-right' | 'lower-right';
  x: number;
  y: number;
  facing: 'right' | 'left';
  nameKey: 'npcBartolomeuName' | 'npcValdirName' | 'npcTenorioName' | 'npcMariaHelenaName';
  titleKey: 'npcBartolomeuTitle' | 'npcValdirTitle' | 'npcTenorioTitle' | 'npcMariaHelenaTitle';
}

/**
 * Explicit, strictly curated roster of the 4 adult villagers participating in the Secret Cult Ritual Hall.
 * Teens, children, and Witch Vespera are strictly excluded.
 */
export const CULT_HALL_RITUAL_MEMBERS: readonly CultHallRitualMemberConfig[] = [
  {
    npcId: 'bartolomeu',
    propKind: 'bartolomeu',
    slot: 'upper-left',
    x: 138,
    y: 178,
    facing: 'right',
    nameKey: 'npcBartolomeuName',
    titleKey: 'npcBartolomeuTitle',
  },
  {
    npcId: 'valdir',
    propKind: 'valdir',
    slot: 'lower-left',
    x: 138,
    y: 244,
    facing: 'right',
    nameKey: 'npcValdirName',
    titleKey: 'npcValdirTitle',
  },
  {
    npcId: 'tenorio',
    propKind: 'tenorio',
    slot: 'upper-right',
    x: 502,
    y: 178,
    facing: 'left',
    nameKey: 'npcTenorioName',
    titleKey: 'npcTenorioTitle',
  },
  {
    npcId: 'maria_helena',
    propKind: 'maria_helena',
    slot: 'lower-right',
    x: 502,
    y: 244,
    facing: 'left',
    nameKey: 'npcMariaHelenaName',
    titleKey: 'npcMariaHelenaTitle',
  },
] as const;

export interface WorldArrowEntity {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  life: number;
  kind?: 'forest_arrow' | 'mist_bolt';
}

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
  blueprintId?: FarmBlueprintId;
  treeStyle?: 'oak' | 'pine' | 'pinecone' | 'apple' | 'willow' | 'cypress';
  /** 1=sapling/bush, 2=small, 3=medium, 4=mature full tree (only stage 4 bears fruit) */
  treeGrowthStage?: 1 | 2 | 3 | 4;
  harvestKind?: 'berries' | 'pinecone' | 'apple' | 'swamp_mushroom';
  harvested?: boolean;
  regrowDaysLeft?: number;
  choppable?: boolean;
  breakable?: boolean;
  oreKind?: 'stone' | 'copper' | 'iron' | 'gold' | 'coal' | 'marble';
  /** True when aligned 1:1 over a hand-painted mineable boulder in cenario_pedreira_hd.jpg */
  paintedBgRock?: boolean;
  restored?: boolean;
  hp?: number;
  maxHp?: number;
  stump?: boolean;
  shakeTimer?: number;
  colliderRef?: Rect;
  /** True when Engineer Marcos is actively constructing/upgrading this site */
  underConstruction?: boolean;
  /** Bilingual label displayed above active construction scaffolding */
  constructionLabel?: Record<Language, string>;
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
    | 'npcArthurName'
    | 'npcValentinName'
    | 'npcSamiraName'
    | 'npcHenriqueName'
    | 'npcJoseliaName'
    | 'npcBentoName'
    | 'npcVesperaName'
    | 'npcMarcosName'
    | 'npcValdirName'
    | 'npcOtavioName'
    | 'npcCeciliaName'
    | 'npcMarinaName'
    | 'npcPastorJonasName'
    | 'npcEsterName'
    | 'npcGabrielName'
    | 'npcVitorName'
    | 'npcMonicaName'
    | 'npcIsabelaName'
    | 'npcPedrinhoName'
    | 'npcTerezaName'
    | 'npcCauaName'
    | 'npcBiaName'
    | 'npcRaimundoName'
    | 'npcLuciaName'
    | 'npcTainaName'
    | 'npcRildoName'
    | 'npcSamuelName'
    | 'npcMatheusHenriqueName'
    | 'npcHeitorName';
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
    | 'npcArthurTitle'
    | 'npcValentinTitle'
    | 'npcSamiraTitle'
    | 'npcHenriqueTitle'
    | 'npcJoseliaTitle'
    | 'npcBentoTitle'
    | 'npcVesperaTitle'
    | 'npcMarcosTitle'
    | 'npcValdirTitle'
    | 'npcOtavioTitle'
    | 'npcCeciliaTitle'
    | 'npcMarinaTitle'
    | 'npcPastorJonasTitle'
    | 'npcEsterTitle'
    | 'npcGabrielTitle'
    | 'npcVitorTitle'
    | 'npcMonicaTitle'
    | 'npcIsabelaTitle'
    | 'npcPedrinhoTitle'
    | 'npcTerezaTitle'
    | 'npcCauaTitle'
    | 'npcBiaTitle'
    | 'npcRaimundoTitle'
    | 'npcLuciaTitle'
    | 'npcTainaTitle'
    | 'npcRildoTitle'
    | 'npcSamuelTitle'
    | 'npcMatheusHenriqueTitle'
    | 'npcHeitorTitle';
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
  /** Anti-stuck pathfinding state */
  stuckTimer?: number;
  lastCheckX?: number;
  lastCheckY?: number;
  bypassTarget?: { x: number; y: number } | null;
  routineState?: 'idle' | 'walkingToDoor' | 'walking_home' | 'inside';
  doorPath?: Array<{ x: number; y: number }>;
  doorPathIndex?: number;
  targetInteriorMapId?: InteriorMapId;
  walkHomeSpeedScale?: number;
  propRef?: WorldProp;
  colliderRef?: Rect;
  /** True when Engineer Marcos is actively hammering/working next to an active construction site */
  workingOnConstruction?: boolean;
  /** Active project name shown in Marcos's contextual on-site bubble */
  constructionTaskLabel?: Record<Language, string>;
  /** True for the 4 explicit ritual members rendered in interior_cult_hall */
  cultRitualMember?: boolean;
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

export type ForageItemKind = 'hardwood' | 'phosphor_mushroom' | 'rare_herb' | 'ancient_bone';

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

export type WildFlowerItemId =
  | 'flower_lirio_bruma'
  | 'flower_dente_ouro'
  | 'flower_lavanda_cinza'
  | 'flower_rosa_noturna';

export interface WildFlowerNode {
  id: string;
  itemId: WildFlowerItemId;
  assetKey: AssetKey;
  x: number;
  y: number;
  collected: boolean;
  phase: number;
}

export interface TallGrassNode {
  id: string;
  x: number;
  y: number;
  cut: boolean;
  seed: number;
}

export type DigSpotLootKind = 'relic' | 'bait' | 'ore' | 'gold';

export interface DigSpotNode {
  id: string;
  x: number;
  y: number;
  dug: boolean;
  phase: number;
  lootKind: DigSpotLootKind;
}

export type AnimalSpecies =
  | 'gato'
  | 'cachorro'
  | 'papagaio'
  | 'cavalo'
  | 'galinha'
  | 'pato'
  | 'vaca'
  | 'cabra'
  | 'ovelha'
  | 'porco'
  | 'coelho'
  | 'cervo'
  | 'gaivota'
  | 'corvo'
  | 'sapo'
  | 'jacare'
  | 'garca'
  | 'raposa'
  | 'esquilo'
  | 'passaro_azul'
  | 'pato_rio'
  | 'gato_vila'
  | 'cao_caramelo';

export type AnimalRole = 'pet' | 'mount' | 'livestock' | 'wildlife';

export interface WorldAnimalEntity {
  id: string;
  species: AnimalSpecies;
  role: AnimalRole;
  assetKey: AssetKey;
  sheetAssetKey?: AssetKey;
  /** True for single-frame HD fauna PNGs drawn facing LEFT natively (flipped when moving right) */
  spriteFacesLeft?: boolean;
  /** True when wild/urban fauna shelter during rain, storm, or night */
  shelteredHidden?: boolean;
  names: Record<Language, string>;
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  targetX: number;
  targetY: number;
  waitTimer: number;
  speed: number;
  dir: NpcDirection;
  facingLeft: boolean;
  isMoving: boolean;
  animFrame: number;
  animTimer: number;
  animTime: number;
  size: number;
  interactRadius: number;
  produceItemId?: ItemId;
  altProduceItemId?: ItemId;
  pettedToday: boolean;
  collectedToday: boolean;
  mountedHidden?: boolean;
  /** Pre-3C Pet Shop 2-stage growth metadata */
  petId?: string;
  petStage?: 'baby' | 'adult';
  petDaysCared?: number;
  petFriendship?: number;
  /** Hunting / Morality system combat state */
  hp: number;
  maxHp: number;
  hitFlashTimer: number;
  invulnTimer: number;
  hunted: boolean;
  /** Periodic bird flight state (gaivota, corvo, passaro_azul, papagaio) */
  isFlying?: boolean;
  altitude?: number;
  flightTimer?: number;
  flightDuration?: number;
  flightPeakAlt?: number;
  flightCooldown?: number;
}

export interface HostileCreatureEntity {
  id: string;
  kind: 'espectro' | 'jacare' | 'graveyard_spirit';
  sheetAssetKey: AssetKey;
  names: Record<Language, string>;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  targetX: number;
  targetY: number;
  waitTimer: number;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  chaseSpeed: number;
  aggroRadius: number;
  attackRadius: number;
  dir: NpcDirection;
  isMoving: boolean;
  animFrame: number;
  animTimer: number;
  animTime: number;
  alertTimer: number;
  hitFlashTimer: number;
  invulnTimer: number;
  telegraphTimer: number;
  attackCooldown: number;
  size: number;
  defeated: boolean;
  fadeAlpha?: number;
  fadingOut?: boolean;
  /** Lateral steering memory so swamp alligators smoothly round corners instead of jittering */
  steerSign?: 1 | -1;
  steerAxis?: 'x' | 'y';
  steerTimer?: number;
  stuckAnchorX?: number;
  stuckAnchorY?: number;
  stuckTimer?: number;
  retreatTimer?: number;
}

const ANIMAL_SHEET_KEYS: Partial<Record<AnimalSpecies, AssetKey>> = {
  galinha: 'animalGalinhaSheet',
  vaca: 'animalVacaSheet',
  ovelha: 'animalOvelhaSheet',
  cavalo: 'animalCavaloSheet',
  porco: 'animalPorcoSheet',
  cachorro: 'animalCachorroSheet',
  cao_caramelo: 'animalCachorroSheet',
  gato: 'animalGatoSheet',
  gato_vila: 'animalGatoSheet',
  papagaio: 'animalPassaroAzulPixelSheet',
  pato: 'animalPatoSheet',
  pato_rio: 'animalPatoSheet',
  cabra: 'animalCabraSheet',
  coelho: 'animalCoelhoSheet',
  raposa: 'animalRaposaSheet',
  cervo: 'animalCervoSheet',
  gaivota: 'animalGaivotaSheet',
  corvo: 'animalCorvoSheet',
  sapo: 'animalSapoSheet',
  jacare: 'animalJacareSheet',
  garca: 'animalGarcaSheet',
};

export interface TownCitizenEntity {
  id: string;
  names: Record<Language, string>;
  sheetKey: AssetKey;
  portraitNpcId: NpcId;
  portraitAssetKey?: AssetKey;
  /** Uniform sprite scale group: 'adult' (1.0), 'teen' (0.85), 'child' (0.70) */
  ageGroup?: CharacterAgeGroup;
  tintHex: string;
  x: number;
  y: number;
  dir: NpcDirection;
  isMoving: boolean;
  animFrame: number;
  animTimer: number;
  patrolWaypoints: Array<{ x: number; y: number }>;
  patrolIndex: number;
  patrolWaitTimer: number;
  patrolSpeed: number;
  interactRadius: number;
  lines: Array<Record<Language, string>>;
  nextLineIndex: number;
  stuckTimer?: number;
  lastCheckX?: number;
  lastCheckY?: number;
  bypassTarget?: { x: number; y: number } | null;
  walkingHome?: boolean;
  sheltered?: boolean;
  homeDoorTarget?: { x: number; y: number } | null;
}

const EXPANDED_OUTDOOR_MAPS = new Set<MapId>(['farm', 'square', 'church', 'woods', 'beach', 'swamp']);

export class GameMap {
  public readonly id: MapId;
  public readonly cols: number;
  public readonly rows: number;
  public readonly tileSize = WORLD.TILE_SIZE;
  public readonly width: number;
  public readonly height: number;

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
  public flowerNodes: WildFlowerNode[] = [];
  public tallGrassNodes: TallGrassNode[] = [];
  public digSpots: DigSpotNode[] = [];
  public animals: WorldAnimalEntity[] = [];
  public hostiles: HostileCreatureEntity[] = [];
  public citizens: TownCitizenEntity[] = [];
  public fishingZones: FishingZone[] = [];
  public doors: BuildingDoorZone[] = [];
  public expansionBlockades: ExpansionBlockadeZone[] = [];

  // Interactive zones (nullable when not on that map)
  public houseDoorZone: ZonePoint | null = null;
  public barnHatchZone: ZonePoint | null = null;
  public beehiveZone: ZonePoint | null = null;
  public bedZone: ZonePoint | null = null;
  public wardrobeZone: ZonePoint | null = null;
  public tvZone: ZonePoint | null = null;
  public chestZones: ZonePoint[] = [];
  public fireplaceZone: ZonePoint | null = null;
  public felledTreeIds: Set<string> = new Set();
  public stumpTreeIds: Set<string> = new Set();
  /** Broken hand-painted Quarry boulders covered with quarry-earth rubble patches until next respawn */
  public quarryDepletedPatches: Array<{
    x: number;
    y: number;
    w: number;
    h: number;
    oreKind: 'stone' | 'copper' | 'iron' | 'gold' | 'coal' | 'marble';
  }> = [];
  public kitchenStoveZone: ZonePoint | null = null;
  public plushieShelfZone: ZonePoint | null = null;
  public nurseryCribZone: ZonePoint | null = null;
  public museumCounterZone: ZonePoint | null = null;
  public houseUpgraded = false;
  public shippingBoxZone: ZonePoint | null = null;
  public bakeryCounterZone: ZonePoint | null = null;
  public noticeBoardZone: ZonePoint | null = null;
  public chapelLecternZone: ZonePoint | null = null;
  public gymDoorZone: ZonePoint | null = null;
  public danceMatZone: ZonePoint | null = null;
  public armWrestleZone: ZonePoint | null = null;
  public exitMatZone: Rect | null = null;
  public ghostShipWaterSpot: { x: number; y: number } | null = null;
  private graveyardSpiritsSpawnedTonight = false;

  // Stage 11B-3 & HD Expansion interactive zones
  public salonMirrorZone: ZonePoint | null = null;
  public jukeboxZone: ZonePoint | null = null;
  public greenhouseFountainZone: ZonePoint | null = null;
  public barnAlistairHatchZone: ZonePoint | null = null;
  public barnMistBenchZone: ZonePoint | null = null;
  public barnStableRestZone: ZonePoint | null = null;
  public coopZone: ZonePoint | null = null;
  public barnLivestockZone: ZonePoint | null = null;
  public cryptZone: ZonePoint | null = null;
  public tombstoneZones: Array<{ id: string; x: number; y: number; radius: number; propRef: WorldProp }> = [];
  public stagecoachZone: ZonePoint | null = null;
  public waterfallOverlookZone: ZonePoint | null = null;
  public waterfallChestZone: ZonePoint | null = null;
  public boatPiers: Array<{
    id: string;
    x: number;
    y: number;
    waterX: number;
    waterY: number;
    landX: number;
    landY: number;
    label: Record<Language, string>;
  }> = [];
  public sewerEntranceZone: ZonePoint | null = null;
  public shadowMerchantZone: ZonePoint | null = null;
  public pentagramGateZone: ZonePoint | null = null;
  public cultAltarZone: ZonePoint | null = null;
  public cultMemberZones: Array<{
    id: string;
    npcId: 'bartolomeu' | 'valdir' | 'tenorio' | 'maria_helena';
    x: number;
    y: number;
    radius: number;
    lineIndex: number;
  }> = [];
  public evangelicalPewZones: Array<{ id: string; x: number; y: number; seatX: number; seatY: number; radius: number }> = [];
  public evangelicalPulpitZone: ZonePoint | null = null;
  public mineEntranceZone: ZonePoint | null = null;
  public engineerBlueprintsZone: ZonePoint | null = null;
  public catacombExitZone: ZonePoint | null = null;
  public catacombTombZones: Array<{
    id: string;
    x: number;
    y: number;
    radius: number;
    title: Record<Language, string>;
    inscription: Record<Language, string>;
    inspected: boolean;
  }> = [];
  public catacombChestZones: Array<{
    id: string;
    x: number;
    y: number;
    radius: number;
    opened: boolean;
    rewardGold: number;
    rewardItemId: ItemId;
    rewardQty: number;
  }> = [];
  public builtBlueprints: Set<FarmBlueprintId> = new Set();
  private blueprintDynamicColliders: Rect[] = [];

  // 3 Social Hubs Interactive Zones (Samira's Salon Chairs, Tavern 3 Games, Arcade 2.0 6 Machines + Claw + Prizes)
  public salonChairZones: ZonePoint[] = [];
  public dartboardZone: ZonePoint | null = null;
  public poolTableZone: ZonePoint | null = null;
  public pokerTableZone: ZonePoint | null = null;
  public arcadeShooterZone: ZonePoint | null = null;
  public arcadeSnakeZone: ZonePoint | null = null;
  public arcadeBreakoutZone: ZonePoint | null = null;
  public arcadeFishingZone: ZonePoint | null = null;
  public arcadeRacingZone: ZonePoint | null = null;
  public arcadeMemoryZone: ZonePoint | null = null;
  public arcadeClawZone: ZonePoint | null = null;
  public arcadePrizeZone: ZonePoint | null = null;

  /** Bloco 4: Locked upper bedrooms inside the 6 family residential interiors (unlock at 4♥ with owner) */
  public familyBedroomDoors: Array<{
    id: 'left' | 'right';
    ownerNpcId: NpcId;
    requiredHearts: number;
    doorX: number;
    doorY: number;
    radius: number;
    blockerCollider: Rect;
    unlocked: boolean;
    objectX: number;
    objectY: number;
    objectRadius: number;
    roomTitle: Record<Language, string>;
    objectName: Record<Language, string>;
    diaryExcerpt: Record<Language, string>;
  }> = [];

  // Map transition exit trigger boxes
  public eastExitZone: Rect | null = null;
  public westExitZone: Rect | null = null;
  public northExitZone: Rect | null = null;
  public northeastExitZone: Rect | null = null;
  public southExitZone: Rect | null = null;
  public swampExitZone: Rect | null = null;
  /** Walkable transparent river bridges spanning over continuous TileType.Water */
  public bridgeZones: Rect[] = [];
  /** Marks static ground canvas dirty when dynamic ground works (e.g., Farm Stone Road) finish */
  public groundDirty = false;
  /** Ranged Forest Bow emerald arrows flying across Catacombs / Swamp / Overworld */
  public worldArrows: WorldArrowEntity[] = [];
  private nextWorldArrowId = 1;

  // Civic Works dynamic state on Cinzaverde Square
  private appliedBakeryLights = false;
  private appliedMistDistillery = false;

  constructor(mapId: MapId = 'farm') {
    this.id = mapId;
    const isExpanded = EXPANDED_OUTDOOR_MAPS.has(mapId);
    this.cols = isExpanded ? WORLD.EXPANDED_COLS : WORLD.COLS;
    this.rows = isExpanded ? WORLD.EXPANDED_ROWS : WORLD.ROWS;
    this.width = this.cols * this.tileSize;
    this.height = this.rows * this.tileSize;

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
    } else if (mapId === 'interior_tavern') {
      this.buildTavernInterior();
    } else if (mapId === 'interior_greenhouse') {
      this.buildGreenhouseInterior();
    } else if (mapId === 'interior_barn') {
      this.buildBarnInterior();
    } else if (mapId === 'interior_atelier') {
      this.buildAtelierInterior();
    } else if (mapId === 'interior_salon') {
      this.buildSalonInterior();
    } else if (mapId === 'interior_arcade') {
      this.buildArcadeInterior();
    } else if (mapId === 'interior_clinic') {
      this.buildClinicInterior();
    } else if (mapId === 'interior_witch') {
      this.buildWitchInterior();
    } else if (mapId === 'interior_museum') {
      this.buildMuseumInterior();
    } else if (mapId === 'interior_engineer') {
      this.buildEngineerInterior();
    } else if (mapId === 'interior_petshop') {
      this.buildPetShopInterior();
    } else if (mapId === 'interior_cult_hall') {
      this.buildCultHallInterior();
    } else if (mapId === 'interior_evangelical_church') {
      this.buildEvangelicalChurchInterior();
    } else if (isFamilyInterior(mapId)) {
      this.buildFamilyHouseInterior(mapId);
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
    } else if (mapId === 'catacombs') {
      this.buildCatacombsChamber();
    } else if (mapId === 'graveyard') {
      this.buildGraveyard();
    } else if (mapId === 'quarry') {
      this.buildQuarry();
    } else if (mapId === 'waterfall') {
      this.buildWaterfall();
    } else if (mapId === 'sewers') {
      this.buildSewers();
    } else if (mapId === 'swamp') {
      this.buildSwamp();
    } else {
      this.buildCinzaverdeSquare();
    }

    if (isExpanded) {
      this.respawnDailyFlowers();
      this.respawnDailyTallGrass();
      this.respawnDailyDigSpots();
      this.rollDailyFruitScarcity();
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
    // East exit spans the expanded 48-col eastern border road to Cinzaverde Square
    this.eastExitZone = { x: (this.cols - 1) * T + 4, y: 10 * T - 6, w: 28, h: 2 * T + 12 };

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

    // 2. Open Stardew-style Farm Meadow (players can hoe & plant on ANY unobstructed grass tile!)
    // A clean 6x6 grass clearing (cols 8..13, rows 8..13) stays obstacle-free in front of the Farmhouse door.

    // 3. Natural dirt farm trails at start (upgradable to paid Stone Road via Engineer Marcos!)
    this.applyFarmStoneRoad(false);

    // 4. World boundary invisible safety colliders
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 }
    );

    // 5. Ancient Barn (Celeiro Antigo — enterable farm barn with emerald mist lore & Alistair's sealed hatch)
    const barnX = 2 * T;
    const barnY = 3 * T;
    const barnW = 5 * T;
    const barnH = 4 * T;
    this.barnHatchZone = {
      x: barnX + barnW * 0.5,
      y: barnY + barnH + 8,
      radius: 58,
    };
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
      x: barnX + 10,
      y: barnY + 56,
      w: barnW - 20,
      h: barnH - 60,
    });

    // 5b. Farm crafting stations (Stone Mill, Rustic Oven, Alchemy Bench, Smelting Furnace, Campfire)
    // are no longer pre-built on the road — players buy/craft them, place them on any free Farm tile,
    // and can pick up & relocate them anytime via FarmAutomationSystem!

    // 5) Stage 11B-2: Farm Beehive ("Colmeia") beside the sunny flower edge of the crop plot
    const hiveX = 19 * T + 18;
    const hiveY = 12 * T + 6;
    this.props.push({
      id: 'farm-beehive',
      kind: 'beehive',
      x: hiveX,
      y: hiveY,
      w: 44,
      h: 48,
      sortY: hiveY + 42,
    });
    this.colliders.push({ x: hiveX + 8, y: hiveY + 20, w: 28, h: 22 });
    this.beehiveZone = { x: hiveX + 22, y: hiveY + 30, radius: 52 };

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
    // Tight physical wall-base footprint only (allows walking behind upper roof & eliminates invisible porch bumps)
    this.colliders.push({
      x: houseX + 10,
      y: houseY + 54,
      w: houseW - 20,
      h: 4 * T - 58,
    });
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

    // 7. Stone Well / Silo, Coop, Barn & Shipyard are built dynamically via Engineer Marcos blueprints!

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

    // 9. Organic Natural Farm Borders (48x34 Stardew-scale meadow — smooth uninterrupted southern river):
    // - Smooth flowing river along South edge (rows 31..33) with zero 90° cut-off corners!
    // - North trail to Whispering Woods open at cols 19..21
    // - East road to Cinzaverde Square open at rows 10..11
    this.fillRectTiles(0, 31, this.cols, 3, TileType.Water);
    // Wooden River Shipyard embark/disembark pier on the southern riverbank
    this.boatPiers.push({
      id: 'farm-shipyard-pier',
      x: 21 * T,
      y: 30 * T + 12,
      waterX: 21 * T,
      waterY: 32 * T + 6,
      landX: 21 * T,
      landY: 29 * T,
      label: { 'pt-BR': 'Píer do Estaleiro', en: 'Shipyard Pier' },
    });
    this.colliders.push(
      { x: 0, y: 31 * T - 2, w: this.width, h: 3 * T + 4 },
      // West organic forest/fence barrier tightly matched to visual trees/bushes/fences (rows 3..30)
      { x: 0, y: 3 * T, w: 1 * T + 4, h: 28 * T },
      // East organic forest/rock barrier flanking the East road (rows 10..11)
      { x: 46 * T + 4, y: 0, w: 2 * T, h: 10 * T - 2 },
      { x: 46 * T + 4, y: 12 * T + 2, w: 2 * T, h: this.height - (12 * T + 2) }
    );

    // Natural dirt trail north to Whispering Woods (paved to Cobblestone when Farm Stone Road is built!)
    this.fillRectTiles(19, 0, 3, 8, TileType.DirtTrail);
    this.northExitZone = { x: 19 * T, y: 0, w: 3 * T, h: 28 };
    this.addGatePost(18, 3);
    this.addGatePost(22, 3);

    this.addGatePost(45, 9);
    this.addGatePost(45, 12);
    this.addIronLamp(20, 9, 0);
    this.addIronLamp(28, 9, 1);
    this.addIronLamp(38, 9, 2);
    this.addLanternPost(5, 10);

    // 9c. Glass Greenhouse (estufa.png); Coop, Barn/Stable, Well/Silo & Shipyard are unlocked via Marcos Blueprints!
    const ghX = 23 * T;
    const ghY = 4 * T;
    const ghW = 5 * T;
    const ghH = 4 * T + 6;
    this.props.push({
      id: 'farm-greenhouse',
      kind: 'estufa',
      x: ghX,
      y: ghY,
      w: ghW,
      h: ghH,
      sortY: ghY + ghH - 4,
    });
    this.colliders.push({ x: ghX + 10, y: ghY + 58, w: ghW - 20, h: ghH - 64 });
    this.doors.push({
      id: 'door-greenhouse',
      targetMap: 'interior_greenhouse',
      x: 25.5 * T,
      y: 8.8 * T,
      radius: 54,
      names: INTERIOR_DEFINITIONS.interior_greenhouse.names,
    });
    this.lights.push({
      x: ghX + ghW * 0.5,
      y: ghY + ghH * 0.55,
      radius: 82,
      color: 'rune',
      intensity: 0.45,
      flickerSpeed: 2.2,
      phase: 1.1,
    });

    // Initialize buildable Farm structures (start as empty surveyor plots until constructed via Engineer Marcos!)
    this.syncFarmBlueprints(this.builtBlueprints);

    // Breakable Stardew-style Farm Rocks (pedra_fazenda.png — 2 Pickaxe hits -> +2 Stone & sparks)
    // Strictly outside the 6x6 Farmhouse door clearing (cols 8..13, rows 8..13) & roads
    const farmRocks: Array<[number, number, number]> = [
      [3, 15, 1],
      [5, 16, 0],
      [7, 15, 1],
      [15, 13, 0],
      [17, 16, 1],
      [23, 15, 1],
      [10, 23, 0],
      [18, 26, 1],
      [28, 26, 0],
      [32, 16, 1],
      [36, 19, 0],
      [39, 14, 1],
      [34, 23, 0],
      [15, 20, 1],
    ];
    for (const [rc, rr, rv] of farmRocks) {
      this.addRock(rc * T + 4, rr * T + 6, rv, true);
    }

    // Breakable Stardew-style Farm Twigs & Stumps (galhos_toco_fazenda.png — 2 Axe hits -> +2 Wood)
    const farmTwigs: Array<[number, number, number]> = [
      [6, 14, 0],
      [14, 15, 1],
      [16, 12, 0],
      [19, 16, 1],
      [8, 19, 0],
      [12, 20, 1],
      [21, 18, 0],
      [26, 22, 1],
      [31, 14, 0],
      [35, 16, 1],
      [38, 21, 0],
      [41, 15, 1],
      [15, 25, 0],
      [25, 27, 1],
    ];
    for (const [tc, tr, tv] of farmTwigs) {
      this.addFarmTwig(tc * T + 4, tr * T + 4, tv);
    }

    // Reachable choppable Oak, Pine & Fruit trees inside Deep-Root Farm clearings (dense lush valley!)
    this.addTree(25 * T + 12, 14 * T + 14, 0, true, 'apple');
    this.addTree(23 * T + 6, 16 * T + 4, 2, true, 'pinecone');
    this.addTree(3 * T + 6, 13 * T + 4, 0, true, 'oak');
    this.addTree(6 * T + 14, 19 * T + 18, 1, true, 'pine');
    this.addTree(14 * T + 10, 22 * T + 12, 0, true, 'apple');
    this.addTree(22 * T + 14, 25 * T + 8, 1, true, 'pinecone');
    this.addTree(32 * T + 16, 27 * T + 10, 0, true, 'oak');
    this.addTree(42 * T + 6, 6 * T + 14, 1, true, 'pine');
    this.addTree(4 * T + 10, 24 * T + 8, 2, true, 'pinecone');
    this.addTree(8 * T + 12, 27 * T + 6, 0, true, 'apple');
    this.addTree(18 * T + 8, 28 * T + 4, 1, true, 'pine');
    this.addTree(28 * T + 10, 24 * T + 12, 2, true, 'apple');
    this.addTree(36 * T + 12, 26 * T + 8, 0, true, 'pinecone');
    this.addTree(40 * T + 10, 24 * T + 14, 1, true, 'oak');
    this.addTree(43 * T + 6, 17 * T + 8, 2, true, 'apple');
    this.addTree(38 * T + 8, 4 * T + 12, 0, true, 'pinecone');

    // Reachable harvestable Wild Berry Bushes across Farm meadow clearings
    this.addDenseBush(5 * T + 8, 18 * T + 6, 0, true, true);
    this.addDenseBush(11 * T + 10, 21 * T + 4, 1, true, true);
    this.addDenseBush(21 * T + 8, 22 * T + 6, 0, true, true);
    this.addDenseBush(27 * T + 6, 20 * T + 10, 1, true, true);

    // 10. Dense Northern Forest, Mountain Rocks & Bushes Border (leaving ONLY cols 19..21 open for Woods!)
    for (let c = 0; c < this.cols; c += 3) {
      if (c >= 18 && c <= 22) continue;
      this.addMountainRock(c * T - 6, 1 * T + 4, c % 3, false);
    }
    for (let c = 1; c < this.cols; c += 2) {
      if (c >= 18 && c <= 22) continue;
      this.addTree(c * T + ((c % 4) * 3 - 4), 0 * T + 6, c % 3, false, c % 4 === 0 ? 'oak' : 'pine');
      if (c % 4 === 1) {
        this.addDenseBush(c * T + 4, 2 * T + 4, c % 2, false);
      }
    }
    for (const c of [0, 14, 16, 24, 27, 30, 34, 38, 42, 45]) {
      this.addTree(c * T + 2, 2 * T + 4, (c * 2) % 3, false, c % 2 === 0 ? 'pine' : 'oak');
    }
    this.colliders.push(
      {
        x: 0,
        y: 0,
        w: 19 * T - 2,
        h: 3 * T - 10,
      },
      {
        x: 22 * T + 2,
        y: 0,
        w: this.width - (22 * T + 2),
        h: 3 * T - 10,
      }
    );

    // Organic West & East treeline, mountain rocks & dense bushes (keep Barn left wall r=3..5 clean!)
    for (let r = 6; r <= 29; r += 2) {
      this.addTree(-4, r * T - 4, r % 3, false, r % 2 === 0 ? 'oak' : 'pine');
      if (r % 2 === 1) this.addDenseBush(6, r * T + 10, r % 2, false);
    }
    this.addDenseBush(17 * T + 14, 2 * T + 6, 0, false);
    this.addDenseBush(22 * T + 14, 2 * T + 6, 1, false);
    for (let r = 3; r <= 28; r += 2) {
      if (r >= 9 && r <= 12) continue;
      this.addTree(46 * T + 10, r * T - 6, (r + 1) % 3, false, r % 2 === 0 ? 'pine' : 'oak');
      if (r % 4 === 0) this.addMountainRock(45 * T + 18, r * T + 2, r % 3, false);
      else this.addDenseBush(45 * T + 16, r * T + 12, r % 2, false);
    }
    // Scenic riverbank bushes & rocks along the southern river
    for (let c = 3; c <= 41; c += 5) {
      if (c % 2 === 0) this.addDenseBush(c * T, 30 * T + 6, c % 2, false);
      else this.addRock(c * T + 6, 30 * T + 14, c % 2, false);
    }

    // Continuous visual barriers sealing all non-exit Farm borders (including west strip beside Barn — zero invisible walls!)
    this.sealBorderVisuals('horizontal', 2.0 * T, 0.5, 46.5, 'rural', [[18.5, 22.3]], 'farm-n');
    this.sealBorderVisuals('vertical', 0.55 * T, 2.6, 29.8, 'rural', [], 'farm-w');
    this.sealBorderVisuals('vertical', 45.6 * T, 3.0, 29.8, 'rural', [[9.4, 12.6]], 'farm-e');

    // 11. Live Farm Animals: 2 Pets (Cat & Dog), 1 Mountable Horse, 6 Corral Livestock & 1 Meadow Crow!
    this.populateFarmAnimals();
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

    // 2. Damp cobblestone plaza & pathways (#363D4A) across expanded 48x34 Cinzaverde Square
    // West entrance avenue from Deep-Root Farm
    this.fillRectTiles(0, 10, 6, 2, TileType.Cobblestone);
    // North avenue to Church Square (cols 11..14, rows 0..6 — matches 4-tile cobblestone avenue in Church Square!)
    this.fillRectTiles(11, 0, 4, 6, TileType.Cobblestone);
    // East avenue extending all the way to Iron & Vigor Gym (cols 25..47, rows 10..11)
    this.fillRectTiles(25, 10, 23, 2, TileType.Cobblestone);
    // South avenue extending all the way to Beach Square & Pier (cols 13..16, rows 16..33 — matches Beach north Cobblestone!)
    this.fillRectTiles(13, 16, 4, 18, TileType.Cobblestone);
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
    // Expanded Southern Town Promenade & Botanical Park paths (rows 18..29) — cohesive urbanism linking blocks & pier!
    this.fillRectTiles(6, 20, 34, 2, TileType.Cobblestone);
    this.fillRectTiles(34, 12, 2, 15, TileType.Cobblestone);
    this.fillRectTiles(14, 25, 25, 2, TileType.Cobblestone);
    // Cross-block sidewalks linking Pet Shop, Marcos's Workshop, Central Bandstand & River Pier
    this.fillRectTiles(5, 17, 2, 7, TileType.Cobblestone);
    this.fillRectTiles(24, 17, 2, 8, TileType.Cobblestone);
    this.fillRectTiles(36, 19, 5, 2, TileType.Cobblestone);
    // Southeast rural dirt trail along the riverbank heading directly to Mist Swamp (cols 36..38, rows 27..33)
    this.fillRectTiles(36, 27, 3, 7, TileType.DirtTrail);
    // Rural dirt approach from Farm (west gate) & pier footpath
    this.fillRectTiles(0, 10, 3, 2, TileType.DirtTrail);
    this.fillRectTiles(37, 19, 4, 2, TileType.DirtTrail);
    // Stage 2C: Continuous Navigable East River flowing north -> south along the east edge (cols 42..46)
    // Keep TileType.Water uninterrupted underneath both transparent wooden bridges so river current flows under the arches!
    this.fillRectTiles(42, 0, 5, 34, TileType.Water);
    // Cobblestone bridge approaches on west (col 41) & east (col 47) banks only — never painting gray tiles over water!
    this.fillRectTiles(41, 10, 1, 2, TileType.Cobblestone);
    this.fillRectTiles(47, 10, 1, 2, TileType.Cobblestone);
    this.fillRectTiles(25, 15, 17, 2, TileType.Cobblestone);
    this.fillRectTiles(47, 15, 1, 2, TileType.Cobblestone);
    this.bridgeZones.push(
      { x: 42 * T - 4, y: 10 * T + 6, w: 6 * T + 4, h: 36 },
      { x: 42 * T - 4, y: 15 * T + 6, w: 6 * T + 4, h: 36 }
    );
    // Wooden river pier along Central Square's eastern riverbank
    this.boatPiers.push({
      id: 'square-river-pier',
      x: 41 * T + 12,
      y: 20 * T,
      waterX: 44 * T,
      waterY: 20 * T,
      landX: 39 * T + 16,
      landY: 20 * T,
      label: { 'pt-BR': 'Píer da Praça Central', en: 'Central Square Pier' },
    });
    // Mossy planter strip around the Gazebo corners for cozy greenery contrast
    this.setTile(12, 10, TileType.GrassWild);
    this.setTile(17, 10, TileType.GrassWild);
    this.setTile(12, 13, TileType.GrassWild);
    this.setTile(17, 13, TileType.GrassWild);

    // 3. World boundaries (leaving North cols 11..12, East rows 10..11, South Beach cols 14..15, SE Swamp cols 36..38, West rows 10..11 open!)
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      // Northern organic cliff/forest border split around Church avenue (cols 11..14)
      { x: 0, y: 0, w: 11 * T - 2, h: 2 * T + 12 },
      { x: 15 * T + 2, y: 0, w: this.width - (15 * T + 2), h: 2 * T + 12 },
      // Southern organic treeline split around Beach avenue (cols 13..16) AND Swamp trail (cols 36..38)
      { x: 0, y: 31 * T + 4, w: 13 * T - 2, h: 3 * T },
      { x: 17 * T + 2, y: 31 * T + 4, w: 19 * T - 4, h: 3 * T },
      { x: 39 * T + 2, y: 31 * T + 4, w: this.width - (39 * T + 2), h: 3 * T },
      // West organic treeline split around Farm road (rows 10..11)
      { x: 0, y: 0, w: 1 * T + 26, h: 10 * T - 2 },
      { x: 0, y: 12 * T + 2, w: 1 * T + 26, h: this.height - (12 * T + 2) },
      // Continuous East River & strict bridge handrail colliders:
      // Player feet stay strictly inside the wooden plank decks (Gym bridge y: 334..362, Capital bridge y: 494..522)
      { x: 42 * T - 4, y: 0, w: 6 * T + 4, h: 10 * T + 2 },
      { x: 42 * T - 4, y: 11 * T + 10, w: 6 * T + 4, h: 15 * T + 2 - (11 * T + 10) },
      { x: 42 * T - 4, y: 16 * T + 10, w: 6 * T + 4, h: this.height - (16 * T + 10) }
    );

    // Exits from Cinzaverde Square
    this.northExitZone = { x: 11 * T, y: 0, w: 4 * T, h: 28 };
    this.eastExitZone = { x: this.width - 24, y: 10 * T - 4, w: 24, h: 2 * T + 8 };
    this.southExitZone = { x: 13 * T, y: this.height - 24, w: 4 * T, h: 24 };
    this.swampExitZone = { x: 36 * T - 4, y: this.height - 26, w: 3 * T + 8, h: 26 };

    this.addGatePost(1, 9);
    this.addGatePost(1, 12);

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
    // Base footprint only so player walks smoothly behind the Town Hall roof for Card #03!
    this.colliders.push({
      x: hallX + 8,
      y: hallY + 52,
      w: hallW - 16,
      h: hallH - 56,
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
      x: gazX + 16,
      y: 11 * T + 14,
      w: gazW - 32,
      h: 2 * T + 8,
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
    // Base footprint only so rear herb-garden path & bakery roof overhang stay open for Card #04!
    this.colliders.push({
      x: bakX + 8,
      y: bakY + 52,
      w: bakW - 16,
      h: bakH - 56,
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

    // 7c. Ornamental Flower Vases (vaso_flores.png) behind Dona Clara's Bakery (hiding Card #04 at 21*T+16, 4*T+8)
    const planterPositions = [
      { col: 20, row: 4 },
      { col: 22, row: 4 },
      { col: 23, row: 4 },
    ];
    for (let i = 0; i < planterPositions.length; i++) {
      const p = planterPositions[i];
      this.addFlowerVase(p.col * T, p.row * T + 10, i, false);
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
    // Base footprint only so player walks cleanly behind Helena's chimney/roof for Card #05!
    this.colliders.push({
      x: forgeX + 6,
      y: forgeY + 24,
      w: 54,
      h: 22,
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
    this.colliders.push({ x: tailorX + 6, y: tailorY + 34, w: 80, h: 24 });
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
    this.colliders.push({ x: genX + 6, y: genY + 34, w: 82, h: 24 });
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
    this.colliders.push({ x: furnX + 6, y: furnY + 34, w: 90, h: 26 });
    this.doors.push({
      id: 'door-furniture',
      targetMap: 'interior_furniture',
      x: furnX + 51,
      y: furnY + 66,
      radius: 52,
      names: INTERIOR_DEFINITIONS.interior_furniture.names,
    });

    // 4) Tavern "O Lampião Torto" (taberna.png) — East-Central Square (cols 30..34, rows 12..15)
    this.fillRectTiles(29, 12, 7, 6, TileType.Cobblestone);
    const tavX = 30 * T;
    const tavY = 12 * T;
    const tavW = 5 * T;
    const tavH = 4 * T;
    this.props.push({
      id: 'building-tavern',
      kind: 'taberna',
      x: tavX,
      y: tavY,
      w: tavW,
      h: tavH,
      sortY: tavY + tavH - 4,
    });
    this.colliders.push({ x: tavX + 10, y: tavY + 58, w: tavW - 20, h: tavH - 62 });
    this.doors.push({
      id: 'door-tavern',
      targetMap: 'interior_tavern',
      x: 32.5 * T,
      y: 16.5 * T,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_tavern.names,
    });
    this.lights.push({
      x: tavX + tavW * 0.5,
      y: tavY + tavH - 12,
      radius: 96,
      color: 'lamp',
      intensity: 0.78,
      flickerSpeed: 3.4,
      phase: 0.8,
    });

    // 5) Ateliê "Pincel & Seda" (atelie.png) — North-East Square (cols 34..38, rows 5..9)
    this.fillRectTiles(33, 6, 7, 5, TileType.Cobblestone);
    const ateX = 34 * T;
    const ateY = 5 * T + 16;
    const ateW = 5 * T;
    const ateH = 4 * T;
    this.props.push({
      id: 'building-atelier',
      kind: 'atelie',
      x: ateX,
      y: ateY,
      w: ateW,
      h: ateH,
      sortY: ateY + ateH - 4,
    });
    this.colliders.push({ x: ateX + 10, y: ateY + 58, w: ateW - 20, h: ateH - 62 });
    this.doors.push({
      id: 'door-atelier',
      targetMap: 'interior_atelier',
      x: 36.5 * T,
      y: 9.8 * T,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_atelier.names,
    });
    this.lights.push({
      x: ateX + ateW * 0.5,
      y: ateY + ateH - 12,
      radius: 74,
      color: 'lamp',
      intensity: 0.58,
      flickerSpeed: 2.6,
      phase: 1.5,
    });

    // 6) Salão de Beleza "Brilho da Bruma" da Samira (salao.png) — South-East Promenade (cols 29..33, rows 19..22)
    this.fillRectTiles(28, 19, 7, 6, TileType.Cobblestone);
    const salX = 29 * T;
    const salY = 19 * T;
    const salW = 5 * T;
    const salH = 4 * T;
    this.props.push({
      id: 'building-salon',
      kind: 'salao',
      x: salX,
      y: salY,
      w: salW,
      h: salH,
      sortY: salY + salH - 4,
    });
    this.colliders.push({ x: salX + 10, y: salY + 58, w: salW - 20, h: salH - 62 });
    this.doors.push({
      id: 'door-salon',
      targetMap: 'interior_salon',
      x: 31.5 * T,
      y: 23.2 * T,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_salon.names,
    });
    this.lights.push({
      x: salX + salW * 0.5,
      y: salY + salH - 12,
      radius: 82,
      color: 'lamp',
      intensity: 0.64,
      flickerSpeed: 2.3,
      phase: 1.1,
    });

    // 7) Fliperama "Pixel & Vapor" (fliperama.png) — South-Central Promenade (cols 16..20, rows 19..22)
    this.fillRectTiles(15, 19, 7, 6, TileType.Cobblestone);
    const arcX = 16 * T;
    const arcY = 19 * T;
    const arcW = 5 * T;
    const arcH = 4 * T;
    this.props.push({
      id: 'building-arcade',
      kind: 'fliperama',
      x: arcX,
      y: arcY,
      w: arcW,
      h: arcH,
      sortY: arcY + arcH - 4,
    });
    this.colliders.push({ x: arcX + 10, y: arcY + 58, w: arcW - 20, h: arcH - 62 });
    this.doors.push({
      id: 'door-arcade',
      targetMap: 'interior_arcade',
      x: 18.5 * T,
      y: 23.2 * T,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_arcade.names,
    });
    this.lights.push({
      x: arcX + arcW * 0.5,
      y: arcY + arcH - 12,
      radius: 84,
      color: 'rune',
      intensity: 0.68,
      flickerSpeed: 3.1,
      phase: 0.4,
    });

    // 7b) Clínica Médica de Cinzaverde (clinica.png) — South-West Promenade (cols 9..13, rows 19..22)
    this.fillRectTiles(8, 19, 7, 6, TileType.Cobblestone);
    const cliX = 9 * T;
    const cliY = 19 * T;
    const cliW = 5 * T;
    const cliH = 4 * T;
    this.props.push({
      id: 'building-clinic',
      kind: 'clinica',
      x: cliX,
      y: cliY,
      w: cliW,
      h: cliH,
      sortY: cliY + cliH - 4,
    });
    this.colliders.push({ x: cliX + 10, y: cliY + 58, w: cliW - 20, h: cliH - 62 });
    this.doors.push({
      id: 'door-clinic',
      targetMap: 'interior_clinic',
      x: 11.5 * T,
      y: 23.2 * T,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_clinic.names,
    });
    this.lights.push({
      x: cliX + cliW * 0.5,
      y: cliY + cliH - 12,
      radius: 82,
      color: 'lamp',
      intensity: 0.68,
      flickerSpeed: 2.0,
      phase: 1.9,
    });

    // 7c-pre) Loja de Pets de Cinzaverde (loja_pets.png) — Far South-West Promenade (cols 3..7, rows 19..22)
    this.fillRectTiles(2, 19, 6, 6, TileType.Cobblestone);
    const petShopX = 3 * T;
    const petShopY = 19 * T;
    const petShopW = 5 * T;
    const petShopH = 4 * T;
    this.props.push({
      id: 'building-pet-shop',
      kind: 'loja-pets',
      x: petShopX,
      y: petShopY,
      w: petShopW,
      h: petShopH,
      sortY: petShopY + petShopH - 4,
    });
    this.colliders.push({ x: petShopX + 10, y: petShopY + 58, w: petShopW - 20, h: petShopH - 62 });
    this.doors.push({
      id: 'door-pet-shop',
      targetMap: 'interior_petshop',
      x: 5.5 * T,
      y: 23.3 * T,
      radius: 62,
      names: INTERIOR_DEFINITIONS.interior_petshop.names,
    });
    this.lights.push({
      x: petShopX + petShopW * 0.5,
      y: petShopY + petShopH - 12,
      radius: 84,
      color: 'lamp',
      intensity: 0.68,
      flickerSpeed: 2.4,
      phase: 1.5,
    });

    // 8) Flat Ground Sewer Manhole Cover (`tampa_bueiro_esgoto.png`) set into the flat cobblestone street
    // Leaves the east riverbank completely clean & natural; player can walk over it and press [E] to descend!
    const manholeCx = 35 * T;
    const manholeCy = 25.5 * T;
    const manholeSize = 48;
    this.props.push({
      id: 'square-sewer-manhole',
      kind: 'tampa-bueiro-esgoto',
      x: manholeCx - manholeSize * 0.5,
      y: manholeCy - manholeSize * 0.5,
      w: manholeSize,
      h: manholeSize,
      sortY: 1, // flat ground decal rendered beneath characters so player walks cleanly over it
    });
    this.sewerEntranceZone = { x: manholeCx, y: manholeCy, radius: 52 };
    this.lights.push({
      x: manholeCx,
      y: manholeCy,
      radius: 56,
      color: 'rune',
      intensity: 0.44,
      flickerSpeed: 2.0,
      phase: 2.2,
    });

    // 9. Wrought-Iron Street Lamps (poste_lampiao.png) + Flower Vases & Park Benches across 48x34 Square
    const ironLamps = [
      { col: 5, row: 9 },
      { col: 10, row: 7 },
      { col: 18, row: 7 },
      { col: 12, row: 16 },
      { col: 18, row: 16 },
      { col: 32, row: 9 },
      { col: 40, row: 9 },
      { col: 8, row: 23 },
      { col: 24, row: 22 },
      { col: 34, row: 22 },
      { col: 12, row: 28 },
    ];
    for (let i = 0; i < ironLamps.length; i++) {
      this.addIronLamp(ironLamps[i].col, ironLamps[i].row, i);
    }
    const sqVases = [
      { col: 11, row: 10 },
      { col: 18, row: 10 },
      { col: 18, row: 14 },
      { col: 12, row: 23 },
      { col: 17, row: 23 },
      { col: 33, row: 19 },
    ];
    sqVases.forEach((v, i) => this.addFlowerVase(v.col * T, v.row * T, i, true));

    // 7c) Oficina do Engenheiro Marcos (oficina_engenheiro.png) — South-Central Promenade (cols 22..26, rows 19..22)
    this.fillRectTiles(21, 19, 7, 6, TileType.Cobblestone);
    const engX = 22 * T;
    const engY = 19 * T;
    const engW = 5 * T;
    const engH = 4 * T;
    this.props.push({
      id: 'building-engineer-workshop',
      kind: 'oficina-engenheiro',
      x: engX,
      y: engY,
      w: engW,
      h: engH,
      sortY: engY + engH - 4,
    });
    this.colliders.push({ x: engX + 10, y: engY + 58, w: engW - 20, h: engH - 62 });
    this.doors.push({
      id: 'door-engineer-workshop',
      targetMap: 'interior_engineer',
      x: 24.5 * T,
      y: 23.2 * T,
      radius: 60,
      names: INTERIOR_DEFINITIONS.interior_engineer.names,
    });
    this.lights.push({
      x: engX + engW * 0.5,
      y: engY + engH - 12,
      radius: 82,
      color: 'lamp',
      intensity: 0.66,
      flickerSpeed: 2.5,
      phase: 0.7,
    });

    // Engenheiro Marcos outside his workshop drafting table
    this.addNpcEntity(
      'npc-marcos',
      'marcos',
      'marcos',
      'npcMarcosName',
      'npcMarcosTitle',
      27.3 * T,
      23.2 * T,
      {
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 27.3 * T, y: 23.2 * T },
          { x: 26.2 * T, y: 24.8 * T },
          { x: 23.0 * T, y: 24.8 * T },
          { x: 27.3 * T, y: 23.2 * T },
        ],
      }
    );

    // Park benches in open southern promenade pockets (strictly clear of houses, pergolas & roads!)
    for (const [bIdx, b] of [
      { col: 3, row: 24 },
      { col: 31, row: 24 },
      { col: 34, row: 28 },
    ].entries()) {
      const bx = b.col * T;
      const by = b.row * T;
      this.props.push({
        id: `sq-bench-${bIdx}`,
        kind: 'stone-bench',
        x: bx,
        y: by,
        w: 52,
        h: 24,
        sortY: by + 20,
      });
      this.colliders.push({ x: bx + 4, y: by + 8, w: 44, h: 12 });
    }

    // Expansion Blockade #1: Ponte Interditada da Capital (centered on the transparent wooden bridge deck)
    const brX = 43 * T + 4;
    const brY = 14 * T + 16;
    const brCol: Rect = { x: brX + 6, y: 15 * T + 2, w: 68, h: 48 };
    this.props.push({
      id: 'blockade-capital-bridge',
      kind: 'blockade-bridge',
      x: brX,
      y: brY,
      w: 80,
      h: 68,
      sortY: brY + 58,
      colliderRef: brCol,
    });
    this.colliders.push(brCol);
    this.expansionBlockades.push({
      key: 'capitalBridge',
      x: brX + 20,
      y: brY + 42,
      radius: 68,
      propId: 'blockade-capital-bridge',
      colliderRef: brCol,
    });

    // 10. Organic Natural Borders (Mountain Rocks, Dense Bushes & Framing Pines/Oaks — ZERO gray stone walls!)
    for (let c = 0; c < this.cols; c += 3) {
      if (c >= 10 && c <= 15) continue;
      this.addMountainRock(c * T - 4, 1 * T + 4, c % 3, false);
    }
    for (let c = 0; c < this.cols; c += 2) {
      if (c >= 10 && c <= 15) continue;
      this.addTree(c * T + ((c % 3) * 3 - 4), 0 * T + 4, c % 3, false, c % 4 === 0 ? 'oak' : 'pine');
    }
    for (const c of [0, 1, 2, 18, 29, 33, 37, 41, 45]) {
      this.addTree(c * T + 2, 1 * T + 12, (c + 1) % 3, false, c % 2 === 0 ? 'oak' : 'pine');
    }
    // West border organic trees & bushes flanking Farm road (rows 10..11)
    for (let r = 3; r <= 30; r += 2) {
      if (r >= 9 && r <= 12) continue;
      this.addTree(-6, r * T - 4, r % 3, false, r % 2 === 0 ? 'oak' : 'pine');
      this.addDenseBush(18, r * T + 6, r % 2, false);
    }
    // East border organic rocks, bushes & trees flanking Gym road (rows 10..11) & Capital Bridge (rows 15..16)
    for (let r = 3; r <= 30; r += 2) {
      if ((r >= 9 && r <= 12) || (r >= 13 && r <= 18)) continue;
      this.addTree(46 * T + 8, r * T - 4, (r + 1) % 3, false, r % 2 === 0 ? 'pine' : 'oak');
      if (r % 4 === 1) this.addMountainRock(45 * T + 12, r * T + 6, r % 3, false);
      else this.addDenseBush(45 * T + 14, r * T + 10, r % 2, false);
    }
    // South border organic trees, bushes & mountain rocks flanking Beach road (cols 14..15) & Swamp trail (cols 36..38)
    for (let c = 1; c < this.cols - 1; c += 2) {
      if ((c >= 13 && c <= 16) || (c >= 35 && c <= 39)) continue;
      this.addTree(c * T, 31 * T + 8, c % 3, false, c % 3 === 0 ? 'oak' : 'pine');
      if (c % 4 === 1) this.addDenseBush(c * T + 6, 30 * T + 16, c % 2, false);
      else if (c % 6 === 3) this.addMountainRock(c * T - 6, 31 * T + 2, c % 3, false);
    }
    // Lush dense choppable & harvestable fruit/pine trees flanking Square parks and riverbank!
    this.addTree(30 * T, 5 * T, 0, true, 'apple');
    this.addTree(39 * T, 5 * T, 1, true, 'pinecone');
    this.addTree(4 * T, 25 * T, 2, true, 'apple');
    this.addTree(32 * T, 28 * T, 0, true, 'oak');
    this.addTree(39 * T, 19 * T, 1, true, 'pinecone');
    this.addTree(40 * T, 28 * T, 2, true, 'apple');
    this.addTree(3 * T, 28 * T, 0, true, 'pine');

    // Reachable harvestable Berry Bushes in Square park corners
    this.addDenseBush(5 * T + 8, 27 * T + 8, 0, true, true);
    this.addDenseBush(27 * T + 8, 28 * T + 6, 1, true, true);
    this.addDenseBush(39 * T + 4, 18 * T + 12, 0, true, true);
    this.addRock(3 * T + 6, 16 * T + 16, 0);

    // ===== Bloco 4: 2 Residential Family Houses in Cinzaverde Square =====
    // 1) Casa da Família Fernandes — Rua da Clínica (cols 7..12, rows 25.2..29.3)
    this.fillRectTiles(6, 24, 8, 7, TileType.Cobblestone);
    const fernX = 7 * T;
    const fernY = 25.2 * T;
    const fernW = 5 * T;
    const fernH = 4.1 * T;
    this.props.push({
      id: 'building-casa-fernandes',
      kind: 'casa-fernandes',
      x: fernX,
      y: fernY,
      w: fernW,
      h: fernH,
      sortY: fernY + fernH - 4,
    });
    this.colliders.push({ x: fernX + 10, y: fernY + 58, w: fernW - 20, h: fernH - 62 });
    this.doors.push({
      id: 'door-casa-fernandes',
      targetMap: 'interior_casa_fernandes',
      x: 9.5 * T,
      y: 29.4 * T,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_casa_fernandes.names,
    });
    this.lights.push({
      x: fernX + fernW * 0.5,
      y: fernY + fernH - 14,
      radius: 86,
      color: 'lamp',
      intensity: 0.68,
      flickerSpeed: 2.0,
      phase: 0.8,
      nightOnly: true,
    });

    // 2) Casa da Família Vasconcelos — Largo do Relógio (cols 20..25, rows 25.2..29.3)
    this.fillRectTiles(19, 24, 8, 7, TileType.Cobblestone);
    const vascX = 20 * T;
    const vascY = 25.2 * T;
    const vascW = 5 * T;
    const vascH = 4.1 * T;
    this.props.push({
      id: 'building-casa-vasconcelos',
      kind: 'casa-vasconcelos',
      x: vascX,
      y: vascY,
      w: vascW,
      h: vascH,
      sortY: vascY + vascH - 4,
    });
    this.colliders.push({ x: vascX + 10, y: vascY + 58, w: vascW - 20, h: vascH - 62 });
    this.doors.push({
      id: 'door-casa-vasconcelos',
      targetMap: 'interior_casa_vasconcelos',
      x: 22.5 * T,
      y: 29.4 * T,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_casa_vasconcelos.names,
    });
    this.lights.push({
      x: vascX + vascW * 0.5,
      y: vascY + vascH - 14,
      radius: 86,
      color: 'lamp',
      intensity: 0.66,
      flickerSpeed: 1.9,
      phase: 1.6,
      nightOnly: true,
    });

    // ===== Prompt E: Living City Sidewalks (calcada_meio_fio) & 8 Cohesive Urban Props =====
    // Crisp stone sidewalks framing storefronts, Town Hall, Promenade, and Family Homes
    this.fillRectTiles(3, 8, 7, 1, TileType.Sidewalk); // Town Hall frontage
    this.fillRectTiles(19, 9, 6, 1, TileType.Sidewalk); // Dona Clara's Bakery frontage
    this.fillRectTiles(3, 15, 3, 1, TileType.Sidewalk); // Tailor Shop frontage
    this.fillRectTiles(8, 17, 3, 1, TileType.Sidewalk); // General Store frontage
    this.fillRectTiles(21, 16, 4, 1, TileType.Sidewalk); // Carpentry Shop frontage
    this.fillRectTiles(30, 16, 5, 1, TileType.Sidewalk); // Tavern frontage
    this.fillRectTiles(34, 9, 5, 1, TileType.Sidewalk); // Atelier frontage
    this.fillRectTiles(3, 23, 32, 1, TileType.Sidewalk); // Southern Promenade (Pets, Clinic, Arcade, Marcos, Salon)
    this.fillRectTiles(7, 29, 6, 1, TileType.Sidewalk); // Casa Fernandes sidewalk
    this.fillRectTiles(20, 29, 6, 1, TileType.Sidewalk); // Casa Vasconcelos sidewalk

    // Central plaza open cobblestone corridor (fountain completely removed for free walking)

    // 2) Retaining Wall with Stone Stairs (muro_arrimo_escada.png) on northeast terrace (clear of Town Hall rear alley & Clock Tower)
    for (const [idx, rw] of [
      { col: 30, row: 3 },
    ].entries()) {
      const x = rw.col * T;
      const y = rw.row * T;
      this.props.push({
        id: `sq-retaining-${idx}`,
        kind: 'urban-retaining-wall',
        x,
        y,
        w: 76,
        h: 48,
        sortY: y + 40,
      });
      this.colliders.push({ x: x + 6, y: y + 22, w: 64, h: 18 });
    }

    // 3) Trimmed Living Hedges (cerca_viva_sebe.png) framing outer yards & park corners (central cobblestone corridors kept completely open)
    for (const [idx, hg] of [
      { col: 2, row: 18 },
      { col: 17.5, row: 27 },
      { col: 27, row: 18 },
    ].entries()) {
      const x = hg.col * T;
      const y = hg.row * T;
      this.props.push({
        id: `sq-hedge-${idx}`,
        kind: 'urban-hedge',
        x,
        y,
        w: 44,
        h: 34,
        sortY: y + 30,
      });
      this.colliders.push({ x: x + 6, y: y + 18, w: 32, h: 12 });
    }

    // 4) Village Wood Fences (cerca_madeira.png) along rural farm entrance & residential side lots
    for (const [idx, wf] of [
      { col: 2, row: 9 },
      { col: 2, row: 12 },
      { col: 6, row: 26 },
      { col: 26, row: 26 },
    ].entries()) {
      const x = wf.col * T;
      const y = wf.row * T;
      this.props.push({
        id: `sq-wood-fence-${idx}`,
        kind: 'urban-wood-fence',
        x,
        y,
        w: 44,
        h: 34,
        sortY: y + 30,
      });
      this.colliders.push({ x: x + 6, y: y + 18, w: 32, h: 12 });
    }

    // 5) Colorful Urban Flowerbeds (canteiro_jardim.png) around Clock Tower, Gazebo east side & Homes (clear of General Store corridor)
    for (const [idx, fb] of [
      { col: 12, row: 6 },
      { col: 17, row: 6 },
      { col: 18, row: 12 },
      { col: 18, row: 26 },
      { col: 36, row: 17 },
    ].entries()) {
      const x = fb.col * T;
      const y = fb.row * T;
      this.props.push({
        id: `sq-flowerbed-${idx}`,
        kind: 'urban-flowerbed',
        x,
        y,
        w: 42,
        h: 34,
        sortY: y + 28,
      });
      this.colliders.push({ x: x + 5, y: y + 14, w: 32, h: 14 });
    }

    // 6) Classic Village Mailboxes (caixa_correio_vila.png) beside residential homes & Town Hall (clear of shop corridor)
    for (const [idx, mb] of [
      { col: 10, row: 8 },
      { col: 6, row: 28 },
      { col: 19, row: 28 },
    ].entries()) {
      const x = mb.col * T + 4;
      const y = mb.row * T - 2;
      this.props.push({
        id: `sq-mailbox-${idx}`,
        kind: 'urban-mailbox',
        x,
        y,
        w: 28,
        h: 36,
        sortY: y + 32,
      });
      this.colliders.push({ x: x + 6, y: y + 20, w: 16, h: 12 });
    }

    // 7) Shaded Pergola Benches (pergolado_banco.png) in scenic park pockets
    for (const [idx, pg] of [
      { col: 37, row: 12 },
      { col: 28, row: 27 },
    ].entries()) {
      const x = pg.col * T;
      const y = pg.row * T;
      this.props.push({
        id: `sq-pergola-${idx}`,
        kind: 'urban-pergola',
        x,
        y,
        w: 68,
        h: 58,
        sortY: y + 50,
      });
      this.colliders.push({ x: x + 8, y: y + 26, w: 52, h: 24 });
    }

    // 8) Commercial Crates & Barrels (barris_caixotes_comercio.png) beside Bakery, Tavern & Workshop (clear of General Store sprite)
    for (const [idx, cr] of [
      { col: 25, row: 8 },
      { col: 35, row: 14 },
      { col: 27, row: 20 },
    ].entries()) {
      const x = cr.col * T;
      const y = cr.row * T;
      this.props.push({
        id: `sq-crates-${idx}`,
        kind: 'urban-crates',
        x,
        y,
        w: 40,
        h: 36,
        sortY: y + 30,
      });
      this.colliders.push({ x: x + 5, y: y + 14, w: 30, h: 16 });
    }

    // Stage 2C: Jardineiro Bento (unique NPC with bento_sheet.png) tending the Square botanical garden!
    this.addNpcEntity(
      'npc-bento',
      'bento',
      'bento',
      'npcBentoName',
      'npcBentoTitle',
      17 * T,
      25 * T + 12,
      {
        patrolSpeed: 24,
        patrolWaypoints: [
          { x: 15 * T, y: 25 * T + 16 },
          { x: 18 * T, y: 25 * T + 16 },
          { x: 28 * T, y: 25 * T + 16 },
          { x: 34 * T, y: 21 * T },
        ],
      }
    );

    // ===== Bloco 4: Outdoor Square Routines for Residential Family NPCs =====
    // Rildo Fernandes (strolls Square late afternoon after EAD work hours)
    this.addNpcEntity(
      'npc-rildo-sq',
      'rildo_fernandes',
      'rildo_fernandes',
      'npcRildoName',
      'npcRildoTitle',
      11.5 * T,
      24.4 * T,
      {
        patrolSpeed: 24,
        patrolWaypoints: [
          { x: 11.5 * T, y: 24.4 * T },
          { x: 16.5 * T, y: 24.4 * T },
          { x: 15.5 * T, y: 17.5 * T },
        ],
      }
    );
    // Samuel Fernandes (hangs around Square before 13:00; inside Arcade 13:00–20:30)
    this.addNpcEntity(
      'npc-samuel-sq',
      'samuel_fernandes',
      'samuel_fernandes',
      'npcSamuelName',
      'npcSamuelTitle',
      17.2 * T,
      24.2 * T,
      {
        patrolSpeed: 28,
        patrolWaypoints: [
          { x: 17.2 * T, y: 24.2 * T },
          { x: 13.8 * T, y: 24.2 * T },
          { x: 18.5 * T, y: 24.4 * T },
        ],
      }
    );
    // Matheus Henrique Fernandes (7yo child, 0.70 scale, strolls near Clinic & Square)
    this.addNpcEntity(
      'npc-matheus-henrique-sq',
      'matheus_henrique',
      'matheus_henrique',
      'npcMatheusHenriqueName',
      'npcMatheusHenriqueTitle',
      9.8 * T,
      24.2 * T,
      {
        patrolSpeed: 26,
        patrolWaypoints: [
          { x: 9.8 * T, y: 24.2 * T },
          { x: 13.0 * T, y: 24.2 * T },
          { x: 12.2 * T, y: 30.0 * T },
        ],
      }
    );
    // Vitor Vasconcelos (municipal accountant; secret cult infiltrator who lurks near manhole at night)
    this.addNpcEntity(
      'npc-vitor-sq',
      'vitor_vasconcelos',
      'vitor_vasconcelos',
      'npcVitorName',
      'npcVitorTitle',
      24.5 * T,
      30.0 * T,
      {
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 24.5 * T, y: 30.0 * T },
          { x: 28.5 * T, y: 26.0 * T },
          { x: 33.8 * T, y: 25.5 * T },
        ],
      }
    );
    // Mônica Vasconcelos (antiques collector near Clock Square)
    this.addNpcEntity(
      'npc-monica-sq',
      'monica_vasconcelos',
      'monica_vasconcelos',
      'npcMonicaName',
      'npcMonicaTitle',
      19.8 * T,
      30.0 * T,
      {
        patrolSpeed: 21,
        patrolWaypoints: [
          { x: 19.8 * T, y: 30.0 * T },
          { x: 16.5 * T, y: 29.8 * T },
          { x: 16.5 * T, y: 24.8 * T },
        ],
      }
    );
    // Isabela Vasconcelos (Romanceable gothic novelist near Clock Square & Riverbank)
    this.addNpcEntity(
      'npc-isabela-sq',
      'isabela_vasconcelos',
      'isabela_vasconcelos',
      'npcIsabelaName',
      'npcIsabelaTitle',
      33.5 * T,
      15.5 * T,
      {
        patrolSpeed: 23,
        patrolWaypoints: [
          { x: 33.5 * T, y: 15.5 * T },
          { x: 34.5 * T, y: 21.5 * T },
          { x: 38.5 * T, y: 20.5 * T },
        ],
      }
    );
    // João Pedro Vasconcelos (8yo child, 0.70 scale, plays near Central Square fountain/gazebo & Arcade)
    this.addNpcEntity(
      'npc-pedrinho-sq',
      'pedrinho_vasconcelos',
      'pedrinho_vasconcelos',
      'npcPedrinhoName',
      'npcPedrinhoTitle',
      15.5 * T,
      15.8 * T,
      {
        patrolSpeed: 30,
        patrolWaypoints: [
          { x: 13.5 * T, y: 15.8 * T },
          { x: 18.0 * T, y: 15.8 * T },
          { x: 18.0 * T, y: 12.2 * T },
          { x: 13.5 * T, y: 12.2 * T },
        ],
      }
    );
    // Marina Alencar (Romanceable botanist photographing Mist flora around Square)
    this.addNpcEntity(
      'npc-marina-sq',
      'marina_alencar',
      'marina_alencar',
      'npcMarinaName',
      'npcMarinaTitle',
      21.5 * T,
      11.5 * T,
      {
        patrolSpeed: 23,
        patrolWaypoints: [
          { x: 19.5 * T, y: 11.5 * T },
          { x: 26.5 * T, y: 11.5 * T },
          { x: 26.5 * T, y: 15.2 * T },
        ],
      }
    );
    // Cauã Ferraz (Romanceable trail guide patrolling Square west park & woods trail)
    this.addNpcEntity(
      'npc-caua-sq',
      'caua_ferraz',
      'caua_ferraz',
      'npcCauaName',
      'npcCauaTitle',
      9.2 * T,
      15.2 * T,
      {
        patrolSpeed: 27,
        patrolWaypoints: [
          { x: 8.2 * T, y: 15.2 * T },
          { x: 14.5 * T, y: 15.2 * T },
          { x: 14.5 * T, y: 11.2 * T },
        ],
      }
    );

    // Continuous civic stone walls, living hedges & fences sealing all non-exit Square borders (strictly aligned to exit gaps!)
    this.sealBorderVisuals('horizontal', 1.65 * T, 0.8, 41.2, 'civic', [[10.5, 15.1]], 'sq-n');
    this.sealBorderVisuals('vertical', 1.05 * T, 1.8, 30.8, 'civic', [[9.4, 12.6]], 'sq-w');
    this.sealBorderVisuals(
      'horizontal',
      30.75 * T,
      0.8,
      41.2,
      'civic',
      [
        [12.6, 17.2],
        [35.5, 39.2],
      ],
      'sq-s'
    );

    // Welcome NPCs (Bartolomeu, Dona Clara, Beatriz, Lucas & Helena) begin outdoors near their buildings
    this.syncSquareWelcomeNpcs(new Set());
    // Populate unique non-cloned Town Citizens & Urban Fauna strolling Cinzaverde Square
    this.populateSquareCitizens();
    this.populateSquareAnimals();
  }

  private getSquareWelcomeConfig(npcId: NpcId): {
    entityId: string;
    propKind: PropKind;
    nameKey: NpcEntity['nameKey'];
    titleKey: NpcEntity['titleKey'];
    x: number;
    y: number;
    targetInterior: InteriorMapId;
    doorPath: Array<{ x: number; y: number }>;
  } | null {
    const T = this.tileSize;
    switch (npcId) {
      case 'bartolomeu':
        return {
          entityId: 'npc-bartolomeu-sq',
          propKind: 'bartolomeu',
          nameKey: 'npcBartolomeuName',
          titleKey: 'npcBartolomeuTitle',
          x: 7 * T + 8,
          y: 10 * T + 8,
          targetInterior: 'interior_townhall',
          doorPath: [
            { x: 6.5 * T, y: 9.2 * T },
            { x: 6.5 * T, y: 8 * T + 4 },
          ],
        };
      case 'clara':
        return {
          entityId: 'npc-clara-sq',
          propKind: 'clara',
          nameKey: 'npcClaraName',
          titleKey: 'npcClaraTitle',
          x: 9 * T + 12,
          y: 10 * T + 28,
          targetInterior: 'interior_bakery',
          doorPath: [
            { x: 11 * T, y: 9.1 * T },
            { x: 18 * T + 12, y: 9.1 * T },
            { x: 22 * T, y: 9.4 * T },
            { x: 22 * T, y: 9 * T + 6 },
          ],
        };
      case 'beatriz':
        return {
          entityId: 'npc-beatriz-sq',
          propKind: 'beatriz',
          nameKey: 'npcBeatrizName',
          titleKey: 'npcBeatrizTitle',
          x: 3 * T + 50,
          y: 15 * T + 26,
          targetInterior: 'interior_tailor',
          doorPath: [{ x: 3 * T + 50, y: 13 * T + 70 }],
        };
      case 'lucas':
        return {
          entityId: 'npc-lucas-sq',
          propKind: 'lucas',
          nameKey: 'npcLucasName',
          titleKey: 'npcLucasTitle',
          x: 8 * T + 49,
          y: 17 * T + 18,
          targetInterior: 'interior_general',
          doorPath: [{ x: 8 * T + 49, y: 14 * T + 90 }],
        };
      case 'helena':
        return {
          entityId: 'npc-helena-sq',
          propKind: 'helena',
          nameKey: 'npcHelenaName',
          titleKey: 'npcHelenaTitle',
          x: 25 * T + 54,
          y: 6 * T + 6,
          targetInterior: 'interior_helena',
          doorPath: [{ x: 25 * T + 54, y: 3 * T + 66 }],
        };
      case 'valentin':
        return {
          entityId: 'npc-valentin-sq',
          propKind: 'valentin',
          nameKey: 'npcValentinName',
          titleKey: 'npcValentinTitle',
          // Positioned 2.3 tiles east of the Atelier doorway so he NEVER blocks [A]/[E] Entrar
          x: 38.8 * T,
          y: 10.5 * T,
          targetInterior: 'interior_atelier',
          doorPath: [
            { x: 36.5 * T, y: 10.5 * T },
            { x: 36.5 * T, y: 9.6 * T },
          ],
        };
      default:
        return null;
    }
  }

  private removeNpcByEntityId(entityId: string): void {
    const npc = this.npcs.find((n) => n.id === entityId);
    if (!npc) return;
    this.props = this.props.filter((p) => p.id !== entityId);
    if (npc.colliderRef) {
      const cIdx = this.colliders.indexOf(npc.colliderRef);
      if (cIdx !== -1) this.colliders.splice(cIdx, 1);
    }
    this.npcs = this.npcs.filter((n) => n.id !== entityId);
  }

  /**
   * Synchronizes the 6 outdoor welcome NPCs on Cinzaverde Square according to who has already
   * walked inside their establishment.
   */
  public syncSquareWelcomeNpcs(enteredBuildingNpcs: Set<NpcId>): void {
    if (this.id !== 'square') return;
    const welcomeIds: readonly NpcId[] = [
      'bartolomeu',
      'clara',
      'beatriz',
      'lucas',
      'helena',
      'valentin',
    ];
    for (const npcId of welcomeIds) {
      const cfg = this.getSquareWelcomeConfig(npcId);
      if (!cfg) continue;
      const shouldBeOutside = !enteredBuildingNpcs.has(npcId);
      const existing = this.npcs.find((n) => n.id === cfg.entityId);

      if (!shouldBeOutside) {
        if (existing) this.removeNpcByEntityId(cfg.entityId);
        continue;
      }

      if (!existing) {
        this.addNpcEntity(
          cfg.entityId,
          npcId,
          cfg.propKind,
          cfg.nameKey,
          cfg.titleKey,
          cfg.x,
          cfg.y,
          { interactRadius: 58 }
        );
        const added = this.npcs.find((n) => n.id === cfg.entityId);
        if (added) {
          added.routineState = 'idle';
          added.targetInteriorMapId = cfg.targetInterior;
          added.doorPath = cfg.doorPath.map((pt) => ({ ...pt }));
          added.doorPathIndex = 0;
        }
      }
    }
  }

  /**
   * Transitions an outdoor Square welcome NPC into `walkingToDoor` so they visibly walk
   * with their 4x4 spritesheet straight to their building door and enter inside.
   */
  public startNpcWalkToDoor(npcId: NpcId): boolean {
    if (this.id !== 'square') return false;
    const cfg = this.getSquareWelcomeConfig(npcId);
    if (!cfg) return false;
    const npc = this.npcs.find((n) => n.id === cfg.entityId);
    if (!npc || npc.routineState === 'walkingToDoor' || npc.routineState === 'inside') {
      return false;
    }
    npc.routineState = 'walkingToDoor';
    npc.doorPath = cfg.doorPath.map((pt) => ({ ...pt }));
    npc.doorPathIndex = 0;
    npc.targetInteriorMapId = cfg.targetInterior;
    npc.patrolWaitTimer = 0;
    npc.patrolSpeed = 58;
    // Remove solid collider while walking to door so the player cannot accidentally jam them
    if (npc.colliderRef) {
      const cIdx = this.colliders.indexOf(npc.colliderRef);
      if (cIdx !== -1) this.colliders.splice(cIdx, 1);
      npc.colliderRef = undefined;
    }
    return true;
  }

  /**
   * Completes any in-progress walkingToDoor routines immediately (e.g., if the player enters a door
   * or changes map while an NPC is still walking toward their entrance).
   */
  public finalizeWalkingNpcs(): Array<{ npcId: NpcId; targetInterior: InteriorMapId }> {
    const completed: Array<{ npcId: NpcId; targetInterior: InteriorMapId }> = [];
    const walking = this.npcs.filter(
      (n) => n.routineState === 'walkingToDoor' && n.targetInteriorMapId
    );
    for (const npc of walking) {
      const targetInterior = npc.targetInteriorMapId!;
      npc.routineState = 'inside';
      npc.mapId = targetInterior;
      this.removeNpcByEntityId(npc.id);
      completed.push({ npcId: npc.npcId, targetInterior });
    }
    return completed;
  }

  /**
   * Strict room-ownership sync for interior NPCs: an NPC only exists inside their building
   * once they are indoors (`present === true`). While outdoors welcoming the player, `mapId` is `'square'`.
   */
  public setInteriorNpcPresent(npcId: NpcId, present: boolean): void {
    for (const npc of this.npcs) {
      if (npc.npcId === npcId) {
        npc.mapId = present ? this.id : 'square';
        npc.routineState = present ? 'inside' : 'idle';
      }
    }
  }

  public setScene02OutdoorNpcs(visible: boolean): void {
    if (this.id !== 'square') return;
    if (!visible) {
      this.removeNpcByEntityId('npc-bartolomeu-sq');
      this.removeNpcByEntityId('npc-clara-sq');
    } else {
      const entered = new Set<NpcId>(['beatriz', 'lucas', 'helena']);
      const existingOutside = new Set(this.npcs.map((n) => n.npcId));
      for (const id of ['beatriz', 'lucas', 'helena'] as const) {
        if (existingOutside.has(id)) entered.delete(id);
      }
      this.syncSquareWelcomeNpcs(entered);
    }
  }

  /**
   * Validates any spawn or waypoint coordinate so no NPC or citizen ever spawns
   * inside a building, bench, flower vase, river, or tree trunk.
   */
  public findSafeWalkablePoint(
    x: number,
    y: number,
    excludeCollider?: Rect
  ): { x: number; y: number } {
    if (!this.collidesWithWorld(x, y, 10, 12, excludeCollider)) {
      return { x, y };
    }
    for (let radius = 16; radius <= 128; radius += 16) {
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
        const tx = Math.max(24, Math.min(this.width - 24, x + Math.cos(angle) * radius));
        const ty = Math.max(24, Math.min(this.height - 24, y + Math.sin(angle) * radius));
        if (!this.collidesWithWorld(tx, ty, 10, 12, excludeCollider)) {
          return { x: Math.round(tx), y: Math.round(ty) };
        }
      }
    }
    return { x, y };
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
  ): NpcEntity {
    const safePos = this.findSafeWalkablePoint(x, y);
    const sx = safePos.x;
    const sy = safePos.y;
    const safeWaypoints = opts?.patrolWaypoints?.map((wp) => this.findSafeWalkablePoint(wp.x, wp.y));

    const prop: WorldProp = {
      id,
      kind,
      x: sx - 18,
      y: sy - 46,
      w: 36,
      h: 52,
      sortY: sy,
    };
    const col: Rect = {
      x: sx - 10,
      y: sy - 10,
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

    const npcEntity: NpcEntity = {
      id,
      npcId,
      mapId: this.id,
      nameKey,
      titleKey,
      x: sx,
      y: sy,
      homeX: sx,
      homeY: sy,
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
      patrolWaypoints: safeWaypoints,
      patrolIndex: 0,
      patrolWaitTimer: 0.8 + (hash % 24) * 0.1,
      patrolSpeed: opts?.patrolSpeed ?? 24,
      stuckTimer: 0,
      lastCheckX: sx,
      lastCheckY: sy,
      bypassTarget: null,
      propRef: prop,
      colliderRef: col,
    };
    this.npcs.push(npcEntity);
    return npcEntity;
  }

  /**
   * Stage 08B: Visitable Farmhouse Interior ("Interior da Casa")
   * Cozy warm timber room with Bed (sleep prompt), Stone Hearth, and dynamic purchased furniture!
   */
  /**
   * Shared 640x360 pixel-art interior shell: sets invisible perimeter wall colliders
   * around the real JPG artwork and registers the invisible Exit Doormat trigger zone.
   * Zero procedural fillRect walls, floors, or exit-mat props are generated.
   */
  private setupInteriorShell(
    mapId: InteriorMapId,
    bounds: { left: number; right: number; top: number; bottom: number }
  ): void {
    const def = INTERIOR_DEFINITIONS[mapId];
    this.initBlankGrid(TileType.WoodFloor);

    const matRect = getInteriorExitMatRect(def);
    this.exitMatZone = matRect;
    this.southExitZone = matRect;

    const doorLeft = matRect.x - 2;
    const doorRight = matRect.x + matRect.w + 2;

    // Invisible outer wall colliders matched strictly to the 640x360 pixel-art scene
    this.colliders.push(
      // North wall
      { x: 0, y: 0, w: 640, h: bounds.top },
      // West & East walls
      { x: 0, y: 0, w: bounds.left, h: 360 },
      { x: bounds.right, y: 0, w: 640 - bounds.right, h: 360 },
      // South wall split cleanly around the doormat entrance
      { x: 0, y: bounds.bottom, w: doorLeft, h: 360 - bounds.bottom },
      { x: doorRight, y: bounds.bottom, w: 640 - doorRight, h: 360 - bounds.bottom },
      // Floor stop directly beneath exit mat
      { x: 0, y: matRect.y + matRect.h + 2, w: 640, h: 48 }
    );
  }

  /**
   * 1) Casa do Protagonista (public/assets/interiors/interior_casa.jpg)
   * Pure pixel-art scene with invisible colliders, Bed sleep zone, Fireplace glow,
   * and optional Wooden Crib PNG (crib.png) placed in the open upper-right floor corner when purchased.
   */
  private buildHouseInterior(): void {
    this.setupInteriorShell('house', { left: 74, right: 566, top: 138, bottom: 302 });

    // Invisible furniture colliders aligned directly to interior_casa.jpg
    this.colliders.push(
      // Bed (upper-left)
      { x: 74, y: 94, w: 98, h: 114 },
      // Fireplace hearth protrusion (north-center)
      { x: 244, y: 116, w: 174, h: 32 },
      // Chest & bookshelf (north-right)
      { x: 450, y: 112, w: 116, h: 42 },
      // Left plant table & bucket
      { x: 74, y: 204, w: 66, h: 66 },
      // Bottom-left barrels, crate & chest
      { x: 74, y: 266, w: 184, h: 40 },
      // Right writing desk
      { x: 526, y: 158, w: 40, h: 52 },
      // Dining table & chairs (lower-right)
      { x: 422, y: 186, w: 118, h: 108 }
    );

    // Invisible Sleep prompt zone aligned right beside the painted bed
    this.bedZone = { x: 168, y: 184, radius: 64 };

    // Farmhouse Wardrobe furniture (guarda_roupa_casa.png) — ONLY place to change owned outfits & styles!
    this.props.push({
      id: 'house-wardrobe',
      kind: 'house-wardrobe',
      x: 194,
      y: 92,
      w: 54,
      h: 64,
      sortY: 152,
    });
    this.wardrobeZone = { x: 221, y: 158, radius: 52 };

    // Farmhouse Interactive TV (tv_casa_fazenda.png) — 4 daily channels (Weather, Seasons, Fitness, Almanac)
    this.props.push({
      id: 'house-tv',
      kind: 'house-tv',
      x: 396,
      y: 98,
      w: 48,
      h: 52,
      sortY: 148,
    });
    this.tvZone = { x: 420, y: 160, radius: 48 };

    // Invisible 36-Slot Chest prompt zones aligned to the upper-right and bottom-left painted chests
    this.chestZones = [
      { x: 478, y: 166, radius: 50 },
      { x: 228, y: 266, radius: 52 },
    ];

    // Invisible Home Cooking Fireplace prompt zone aligned in front of the north-center fireplace
    this.fireplaceZone = { x: 320, y: 158, radius: 58 };

    // Subtle animated hearth firelight over the painted fireplace
    this.lights.push({
      x: 320,
      y: 120,
      radius: 130,
      color: 'lamp',
      intensity: 0.42,
      flickerSpeed: 4.5,
      phase: 0.2,
    });
  }

  /**
   * Phase 3C: Applies or reverts the Farmhouse Renovation Blueprint (Kitchen Stove,
   * 20-Plushie Collection Shelf & Master Bedroom / Nursery Crib).
   */
  public setHouseUpgraded(upgraded: boolean): void {
    if (this.id !== 'house') return;
    if (this.houseUpgraded === upgraded) return;
    this.houseUpgraded = upgraded;

    if (!upgraded) {
      this.kitchenStoveZone = null;
      this.plushieShelfZone = null;
      this.nurseryCribZone = null;
      return;
    }

    // Expanded walkable shell for interior_casa_upgrade.jpg (Kitchen left, Shelf center, Bedroom/Nursery right)
    this.colliders = [];
    this.lights = [];
    this.setupInteriorShell('house', { left: 54, right: 586, top: 132, bottom: 306 });

    this.colliders.push(
      // Left Kitchen Counter & Stove
      { x: 54, y: 108, w: 152, h: 52 },
      // Center-North Wall Plushie Display Shelf & Hearth
      { x: 236, y: 108, w: 168, h: 36 },
      // Right Master Bed (upper-right alcove)
      { x: 454, y: 112, w: 132, h: 74 },
      // Lower-Right Nursery Crib Corner
      { x: 486, y: 214, w: 96, h: 66 },
      // Lower-Left Kitchen Dining Table
      { x: 64, y: 230, w: 104, h: 54 }
    );

    // Reposition Farmhouse Wardrobe & TV neatly inside the upgraded Farmhouse
    this.props = this.props.filter((p) => p.id !== 'house-wardrobe' && p.id !== 'house-tv');
    this.props.push({
      id: 'house-wardrobe',
      kind: 'house-wardrobe',
      x: 396,
      y: 94,
      w: 52,
      h: 64,
      sortY: 154,
    });
    this.wardrobeZone = { x: 422, y: 162, radius: 54 };

    this.props.push({
      id: 'house-tv',
      kind: 'house-tv',
      x: 204,
      y: 98,
      w: 48,
      h: 52,
      sortY: 150,
    });
    this.tvZone = { x: 228, y: 162, radius: 48 };

    // Interactive Zones for Upgraded Farmhouse
    this.kitchenStoveZone = { x: 134, y: 174, radius: 66 };
    this.fireplaceZone = { x: 134, y: 174, radius: 66 };
    this.plushieShelfZone = { x: 320, y: 160, radius: 66 };
    this.bedZone = { x: 446, y: 192, radius: 68 };
    this.nurseryCribZone = { x: 472, y: 256, radius: 64 };
    this.chestZones = [
      { x: 266, y: 170, radius: 44 },
      { x: 178, y: 266, radius: 52 },
    ];

    this.lights.push(
      { x: 126, y: 138, radius: 132, color: 'lamp', intensity: 0.46, flickerSpeed: 4.2, phase: 0.1 },
      { x: 320, y: 122, radius: 124, color: 'lamp', intensity: 0.36, flickerSpeed: 2.0, phase: 1.2 },
      { x: 518, y: 154, radius: 116, color: 'lamp', intensity: 0.34, flickerSpeed: 1.6, phase: 2.1 }
    );
  }

  /**
   * Phase 3C + HD Upgrade: Museu de Cinzaverde Interior (public/assets/interiors/interior_museu.jpg)
   * Colliders & illuminated vitrines aligned cleanly to the checkered marble walkways
   * and the central fossil skeleton centerpiece.
   */
  private buildMuseumInterior(): void {
    this.setupInteriorShell('interior_museum', { left: 48, right: 592, top: 124, bottom: 314 });

    this.colliders.push(
      // North-center Curator Reception Counter
      { x: 266, y: 108, w: 108, h: 34 },
      // Central Fossil Skeleton Display Pedestal (walkable marble aisles all around it!)
      { x: 268, y: 186, w: 104, h: 40 },
      // Left-wing showcase vitrine pedestals aligned along the west marble corridor
      { x: 76, y: 144, w: 132, h: 24 },
      { x: 76, y: 226, w: 132, h: 24 },
      // Right-wing showcase vitrine pedestals aligned along the east marble corridor
      { x: 432, y: 144, w: 132, h: 24 },
      { x: 406, y: 226, w: 162, h: 24 }
    );

    // Interactive Museum Donation Counter
    this.museumCounterZone = { x: 320, y: 158, radius: 68 };

    // Warm gallery spotlights over the display vitrines & central fossil skeleton
    this.lights.push(
      { x: 142, y: 156, radius: 108, color: 'lamp', intensity: 0.36, flickerSpeed: 1.5, phase: 0.2 },
      { x: 142, y: 238, radius: 104, color: 'lamp', intensity: 0.32, flickerSpeed: 1.7, phase: 1.1 },
      { x: 320, y: 204, radius: 134, color: 'lamp', intensity: 0.42, flickerSpeed: 1.2, phase: 0.7 },
      { x: 498, y: 156, radius: 110, color: 'rune', intensity: 0.34, flickerSpeed: 1.8, phase: 1.6 },
      { x: 488, y: 238, radius: 112, color: 'rune', intensity: 0.34, flickerSpeed: 2.1, phase: 2.4 }
    );

    // Prof. Heitor — Resident Archaeologist & Curator of Museu de Cinzaverde
    this.addNpcEntity(
      'npc-heitor',
      'heitor',
      'heitor',
      'npcHeitorName',
      'npcHeitorTitle',
      320,
      154,
      {
        interactRadius: 68,
        patrolSpeed: 18,
        patrolWaypoints: [
          { x: 256, y: 156 },
          { x: 320, y: 154 },
          { x: 386, y: 156 },
          { x: 386, y: 196 },
        ],
      }
    );
  }

  /**
   * Secret Cult Sanctuary Interior (public/assets/interiors/interior_seita_demonio_hd.jpg)
   * Accessible through the Pentagram Gate in the Sewers once Shadow Merchant friendship is 100%
   * and hidden morality > 80. Features the giant Demon altar, central crimson pentagram,
   * and rows of hooded cultists.
   */
  private buildCultHallInterior(): void {
    this.setupInteriorShell('interior_cult_hall', { left: 64, right: 576, top: 138, bottom: 314 });

    this.colliders.push(
      // Giant Demon Obsidian Altar (north-center)
      { x: 246, y: 104, w: 148, h: 52 }
    );

    this.cultAltarZone = { x: 320, y: 176, radius: 74 };

    // Render ONLY the 4 explicitly chosen adult ritual members (Bartolomeu, Valdir, Tenório, Maria Helena)
    // using their real spritesheets facing the crimson pentagram — zero generic hooded figures.
    this.cultMemberZones = [];
    CULT_HALL_RITUAL_MEMBERS.forEach((member, idx) => {
      const entity = this.addNpcEntity(
        `cult-ritual-${member.npcId}`,
        member.npcId,
        member.propKind,
        member.nameKey,
        member.titleKey,
        member.x,
        member.y,
        {
          interactRadius: 56,
        }
      );
      entity.dir = member.facing;
      entity.facingLeft = member.facing === 'left';
      entity.cultRitualMember = true;

      this.cultMemberZones.push({
        id: `cult-talk-${member.npcId}`,
        npcId: member.npcId,
        x: member.x,
        y: member.y,
        radius: 56,
        lineIndex: idx,
      });
    });

    this.lights.push(
      { x: 320, y: 132, radius: 150, color: 'lamp', intensity: 0.56, flickerSpeed: 3.1, phase: 0.2 },
      { x: 320, y: 230, radius: 120, color: 'lamp', intensity: 0.44, flickerSpeed: 2.4, phase: 1.4 },
      { x: 138, y: 210, radius: 96, color: 'lamp', intensity: 0.42, flickerSpeed: 3.3, phase: 0.9 },
      { x: 502, y: 210, radius: 96, color: 'lamp', intensity: 0.42, flickerSpeed: 3.0, phase: 2.1 }
    );
  }

  /**
   * Evangelical Church Interior (public/assets/interiors/interior_igreja_evangelica_hd.jpg)
   * Warm wooden pews ([E] Sit & Pray / Listen to Message), welcoming pulpit, and visiting townspeople.
   */
  private buildEvangelicalChurchInterior(): void {
    this.setupInteriorShell('interior_evangelical_church', { left: 60, right: 580, top: 126, bottom: 312 });

    this.colliders.push(
      // Welcoming Wooden Pulpit Platform (north-center)
      { x: 270, y: 106, w: 100, h: 40 },
      // Left-side wooden pews (2 rows)
      { x: 96, y: 176, w: 152, h: 24 },
      { x: 96, y: 234, w: 152, h: 24 },
      // Right-side wooden pews (2 rows)
      { x: 392, y: 176, w: 152, h: 24 },
      { x: 392, y: 234, w: 152, h: 24 }
    );

    this.evangelicalPulpitZone = { x: 320, y: 162, radius: 64 };
    this.evangelicalPewZones = [
      { id: 'ev-pew-l1', x: 172, y: 204, seatX: 172, seatY: 186, radius: 66 },
      { id: 'ev-pew-l2', x: 172, y: 262, seatX: 172, seatY: 244, radius: 66 },
      { id: 'ev-pew-r1', x: 468, y: 204, seatX: 468, seatY: 186, radius: 66 },
      { id: 'ev-pew-r2', x: 468, y: 262, seatX: 468, seatY: 244, radius: 66 },
    ];

    this.lights.push(
      { x: 320, y: 118, radius: 148, color: 'lamp', intensity: 0.44, flickerSpeed: 1.2, phase: 0.1 },
      { x: 172, y: 204, radius: 115, color: 'lamp', intensity: 0.34, flickerSpeed: 1.5, phase: 0.8 },
      { x: 468, y: 204, radius: 115, color: 'lamp', intensity: 0.34, flickerSpeed: 1.6, phase: 1.7 }
    );

    // Pastor Jonas Nogueira — Serene Evangelical Church leader beside the wooden pulpit
    this.addNpcEntity(
      'npc-pastor-jonas-church',
      'pastor_jonas',
      'pastor_jonas',
      'npcPastorJonasName',
      'npcPastorJonasTitle',
      388,
      154,
      {
        interactRadius: 68,
        patrolSpeed: 12,
        patrolWaypoints: [
          { x: 388, y: 154 },
          { x: 364, y: 162 },
        ],
      }
    );

    // Pre-register Brother Valdir inside Evangelical Church (morning pamphlet prep & evening/post-tantrum prayer)
    this.addNpcEntity(
      'npc-valdir-church',
      'valdir',
      'valdir',
      'npcValdirName',
      'npcValdirTitle',
      236,
      160,
      {
        patrolSpeed: 14,
        patrolWaypoints: [
          { x: 236, y: 160 },
          { x: 266, y: 162 },
          { x: 224, y: 166 },
        ],
      }
    );
  }

  /**
   * Bloco 4: Builds any of the 6 family residential interiors using interior_casa_familia.jpg (640x360).
   * Features a central living/kitchen/dining room plus 2 upper locked bedrooms (unlock at 4♥ with owner),
   * each containing an interactive exclusive narrative diary/object!
   */
  private buildFamilyHouseInterior(interiorId: FamilyInteriorMapId): void {
    this.setupInteriorShell(interiorId, { left: 46, right: 594, top: 82, bottom: 322 });
    const meta = FAMILY_HOUSES_METADATA[interiorId];

    // Structural walls aligned precisely to interior_casa_familia.jpg (640x360)
    this.colliders.push(
      // Upper-left & upper-right dark voids above kitchen & dining room
      { x: 0, y: 0, w: 128, h: 160 },
      { x: 514, y: 0, w: 130, h: 160 },
      // Vertical partition between Top-Left and Top-Right bedrooms
      { x: 312, y: 50, w: 16, h: 112 },
      // Horizontal dividing wall between Upper Bedrooms & Lower Hall (gaps at x=204..242 and x=442..480 for bedroom doors!)
      { x: 46, y: 152, w: 158, h: 70 },
      { x: 242, y: 152, w: 200, h: 72 },
      { x: 480, y: 152, w: 118, h: 70 },
      // Vertical partition between Kitchen & Living Room (open doorway y=260..322)
      { x: 160, y: 152, w: 14, h: 108 },
      // Kitchen stove & counter colliders
      { x: 46, y: 196, w: 34, h: 124 },
      { x: 76, y: 196, w: 84, h: 34 },
      // Living room coffee table
      { x: 252, y: 266, w: 46, h: 22 },
      // Dining room table
      { x: 478, y: 256, w: 84, h: 36 },
      // Top-left bedroom bed
      { x: 132, y: 80, w: 58, h: 52 },
      // Top-right bedroom bed
      { x: 432, y: 74, w: 56, h: 64 }
    );

    // 2 Upper Locked Bedroom Doors (locked until 4♥ with bedroom owner)
    const [leftBed, rightBed] = meta.bedrooms;
    const leftBlocker: Rect = { x: 204, y: 154, w: 38, h: 68 };
    const rightBlocker: Rect = { x: 442, y: 154, w: 38, h: 68 };
    this.colliders.push(leftBlocker, rightBlocker);
    this.familyBedroomDoors = [
      {
        id: 'left',
        ownerNpcId: leftBed.ownerNpcId,
        requiredHearts: leftBed.requiredHearts,
        doorX: 223,
        doorY: 224,
        radius: 44,
        blockerCollider: leftBlocker,
        unlocked: false,
        objectX: 286,
        objectY: 128,
        objectRadius: 46,
        roomTitle: leftBed.roomTitle,
        objectName: leftBed.objectName,
        diaryExcerpt: leftBed.diaryExcerpt,
      },
      {
        id: 'right',
        ownerNpcId: rightBed.ownerNpcId,
        requiredHearts: rightBed.requiredHearts,
        doorX: 461,
        doorY: 224,
        radius: 44,
        blockerCollider: rightBlocker,
        unlocked: false,
        objectX: 374,
        objectY: 112,
        objectRadius: 46,
        roomTitle: rightBed.roomTitle,
        objectName: rightBed.objectName,
        diaryExcerpt: rightBed.diaryExcerpt,
      },
    ];

    // Warm fireplace & lantern lighting
    this.lights.push(
      { x: 384, y: 214, radius: 135, color: 'lamp', intensity: 0.56, flickerSpeed: 3.1, phase: 0.4 },
      { x: 110, y: 206, radius: 96, color: 'lamp', intensity: 0.36, flickerSpeed: 2.0, phase: 1.2 },
      { x: 520, y: 244, radius: 108, color: 'lamp', intensity: 0.4, flickerSpeed: 1.8, phase: 2.1 }
    );

    // Spawn family residents comfortably inside their living room / kitchen / dining area
    const npcNameMap: Partial<Record<NpcId, { prop: PropKind; nameKey: NpcEntity['nameKey']; titleKey: NpcEntity['titleKey'] }>> = {
      otavio_alencar: { prop: 'otavio_alencar', nameKey: 'npcOtavioName', titleKey: 'npcOtavioTitle' },
      cecilia_alencar: { prop: 'cecilia_alencar', nameKey: 'npcCeciliaName', titleKey: 'npcCeciliaTitle' },
      marina_alencar: { prop: 'marina_alencar', nameKey: 'npcMarinaName', titleKey: 'npcMarinaTitle' },
      pastor_jonas: { prop: 'pastor_jonas', nameKey: 'npcPastorJonasName', titleKey: 'npcPastorJonasTitle' },
      ester_nogueira: { prop: 'ester_nogueira', nameKey: 'npcEsterName', titleKey: 'npcEsterTitle' },
      gabriel_nogueira: { prop: 'gabriel_nogueira', nameKey: 'npcGabrielName', titleKey: 'npcGabrielTitle' },
      vitor_vasconcelos: { prop: 'vitor_vasconcelos', nameKey: 'npcVitorName', titleKey: 'npcVitorTitle' },
      monica_vasconcelos: { prop: 'monica_vasconcelos', nameKey: 'npcMonicaName', titleKey: 'npcMonicaTitle' },
      isabela_vasconcelos: { prop: 'isabela_vasconcelos', nameKey: 'npcIsabelaName', titleKey: 'npcIsabelaTitle' },
      pedrinho_vasconcelos: { prop: 'pedrinho_vasconcelos', nameKey: 'npcPedrinhoName', titleKey: 'npcPedrinhoTitle' },
      tereza_ferraz: { prop: 'tereza_ferraz', nameKey: 'npcTerezaName', titleKey: 'npcTerezaTitle' },
      caua_ferraz: { prop: 'caua_ferraz', nameKey: 'npcCauaName', titleKey: 'npcCauaTitle' },
      bia_ferraz: { prop: 'bia_ferraz', nameKey: 'npcBiaName', titleKey: 'npcBiaTitle' },
      raimundo_moreira: { prop: 'raimundo_moreira', nameKey: 'npcRaimundoName', titleKey: 'npcRaimundoTitle' },
      lucia_moreira: { prop: 'lucia_moreira', nameKey: 'npcLuciaName', titleKey: 'npcLuciaTitle' },
      taina_moreira: { prop: 'taina_moreira', nameKey: 'npcTainaName', titleKey: 'npcTainaTitle' },
      rildo_fernandes: { prop: 'rildo_fernandes', nameKey: 'npcRildoName', titleKey: 'npcRildoTitle' },
      joselia: { prop: 'joselia', nameKey: 'npcJoseliaName', titleKey: 'npcJoseliaTitle' },
      samuel_fernandes: { prop: 'samuel_fernandes', nameKey: 'npcSamuelName', titleKey: 'npcSamuelTitle' },
      matheus_henrique: { prop: 'matheus_henrique', nameKey: 'npcMatheusHenriqueName', titleKey: 'npcMatheusHenriqueTitle' },
    };
    const spots = [
      { x: 214, y: 288, wp: [{ x: 214, y: 288 }, { x: 244, y: 244 }] },
      { x: 118, y: 274, wp: [{ x: 118, y: 274 }, { x: 142, y: 292 }] },
      { x: 438, y: 278, wp: [{ x: 438, y: 278 }, { x: 422, y: 244 }] },
      { x: 332, y: 256, wp: [{ x: 332, y: 256 }, { x: 356, y: 256 }] },
    ];
    meta.residentIds.forEach((npcId, idx) => {
      const cfg = npcNameMap[npcId];
      if (!cfg) return;
      const spot = spots[idx % spots.length];
      this.addNpcEntity(
        `npc-home-${interiorId}-${npcId}`,
        npcId,
        cfg.prop,
        cfg.nameKey,
        cfg.titleKey,
        spot.x,
        spot.y,
        {
          interactRadius: 62,
          patrolSpeed: 16,
          patrolWaypoints: spot.wp,
        }
      );
    });
  }

  /**
   * Synchronizes locked/unlocked states of upper bedroom doors inside family houses.
   * Removes active collision blocker once the player reaches 4♥ with that bedroom's owner.
   */
  public syncFamilyBedroomLocks(
    getHearts: (npcId: NpcId) => number
  ): Array<(typeof this.familyBedroomDoors)[number]> {
    const newlyUnlocked: Array<(typeof this.familyBedroomDoors)[number]> = [];
    for (const door of this.familyBedroomDoors) {
      const shouldUnlock = getHearts(door.ownerNpcId) >= door.requiredHearts;
      if (shouldUnlock && !door.unlocked) {
        door.unlocked = true;
        const idx = this.colliders.indexOf(door.blockerCollider);
        if (idx !== -1) this.colliders.splice(idx, 1);
        newlyUnlocked.push(door);
      } else if (!shouldUnlock && door.unlocked) {
        door.unlocked = false;
        if (!this.colliders.includes(door.blockerCollider)) {
          this.colliders.push(door.blockerCollider);
        }
      }
    }
    return newlyUnlocked;
  }

  public getNearestFamilyBedroomDoor(px: number, py: number) {
    let best: (typeof this.familyBedroomDoors)[number] | null = null;
    let bestDist = Infinity;
    for (const door of this.familyBedroomDoors) {
      const d = Math.hypot(px - door.doorX, py - door.doorY);
      if (d <= door.radius && d < bestDist) {
        best = door;
        bestDist = d;
      }
    }
    return best;
  }

  public getNearestFamilyBedroomObject(px: number, py: number) {
    let best: (typeof this.familyBedroomDoors)[number] | null = null;
    let bestDist = Infinity;
    for (const door of this.familyBedroomDoors) {
      if (!door.unlocked) continue;
      const d = Math.hypot(px - door.objectX, py - door.objectY);
      if (d <= door.objectRadius && d < bestDist) {
        best = door;
        bestDist = d;
      }
    }
    return best;
  }

  public syncValdirInChurch(present: boolean): void {
    if (this.id !== 'interior_evangelical_church') return;
    for (const npc of this.npcs) {
      if (npc.npcId === 'valdir') {
        npc.mapId = present ? 'interior_evangelical_church' : 'square';
        npc.routineState = present ? 'inside' : 'idle';
      }
    }
  }

  public syncValdirInSquare(shouldBeInSquare: boolean, startWalkingAway = false): void {
    if (this.id !== 'square') return;
    const T = this.tileSize;
    const existing = this.npcs.find((n) => n.id === 'npc-valdir-square');

    if (startWalkingAway) {
      if (!existing || existing.routineState === 'walkingToDoor' || existing.routineState === 'inside') {
        return;
      }
      existing.routineState = 'walkingToDoor';
      existing.targetInteriorMapId = 'interior_evangelical_church';
      existing.doorPath = [
        { x: Math.max(existing.x, 19 * T), y: 15.2 * T },
        { x: 28 * T, y: 15.2 * T },
        { x: 35.4 * T, y: 15.2 * T },
      ];
      existing.doorPathIndex = 0;
      existing.patrolWaitTimer = 0;
      existing.patrolSpeed = 62;
      if (existing.colliderRef) {
        const cIdx = this.colliders.indexOf(existing.colliderRef);
        if (cIdx !== -1) this.colliders.splice(cIdx, 1);
        existing.colliderRef = undefined;
      }
      return;
    }

    if (shouldBeInSquare) {
      if (!existing) {
        // Spawn Valdir circulating near the central plaza gazebo & benches handing out yellow pamphlets!
        this.addNpcEntity(
          'npc-valdir-square',
          'valdir',
          'valdir',
          'npcValdirName',
          'npcValdirTitle',
          15.2 * T,
          15.0 * T,
          {
            patrolSpeed: 22,
            interactRadius: 62,
            patrolWaypoints: [
              { x: 15.2 * T, y: 15.0 * T },
              { x: 17.8 * T, y: 15.2 * T },
              { x: 16.5 * T, y: 16.4 * T },
              { x: 12.6 * T, y: 15.4 * T },
            ],
          }
        );
      }
    } else if (existing && existing.routineState !== 'walkingToDoor') {
      this.removeNpcByEntityId('npc-valdir-square');
    }
  }

  public getValdirEntity(): NpcEntity | null {
    return this.npcs.find((n) => n.npcId === 'valdir' && n.mapId === this.id) ?? null;
  }

  public syncEvangelicalVisitors(showVisitors: boolean): void {
    if (this.id !== 'interior_evangelical_church') return;
    this.citizens = [];
    if (!showVisitors) return;
    // STRICT EXCLUSIVE RELIGIOUS RULE: ONLY Evangelical villagers ever enter the Evangelical Church!
    // (Catholic villagers like Dona Clara NEVER enter here; Nurse Josélia attends with her husband Rildo & son Samuel + Rafael)
    const evangelicalCandidates: Array<{ npcId?: NpcId; citizen: TownCitizenEntity }> = [
      {
        citizen: {
          id: 'ev-visitor-rildo',
          names: { 'pt-BR': 'Rildo Fernandes', en: 'Rildo Fernandes' },
          sheetKey: 'citizenRildoSheet',
          portraitNpcId: 'joselia',
          ageGroup: 'adult',
          tintHex: '',
          x: 146,
          y: 190,
          dir: 'up',
          isMoving: false,
          animFrame: 0,
          animTimer: 0,
          patrolWaypoints: [{ x: 146, y: 190 }],
          patrolIndex: 0,
          patrolWaitTimer: 99,
          patrolSpeed: 0,
          interactRadius: 56,
          lines: [
            {
              'pt-BR': 'Eu, a Josélia e o Samuel não perdemos o culto! É o nosso momento de paz e gratidão em família.',
              en: 'Josélia, Samuel, and I never miss service! It is our moment of peace and gratitude together.',
            },
            {
              'pt-BR': 'Sente-se em um dos bancos e ouça a mensagem, vizinho. Faz bem para o coração!',
              en: 'Take a seat on one of the pews and listen to the message, neighbor. It heals the heart!',
            },
          ],
          nextLineIndex: 0,
        },
      },
      {
        citizen: {
          id: 'ev-visitor-samuel',
          names: { 'pt-BR': 'Samuel Fernandes', en: 'Samuel Fernandes' },
          sheetKey: 'citizenSamuelSheet',
          portraitNpcId: 'joselia',
          ageGroup: 'teen',
          tintHex: '',
          x: 192,
          y: 196,
          dir: 'up',
          isMoving: false,
          animFrame: 0,
          animTimer: 0,
          patrolWaypoints: [{ x: 192, y: 196 }],
          patrolIndex: 0,
          patrolWaitTimer: 99,
          patrolSpeed: 0,
          interactRadius: 56,
          lines: [
            {
              'pt-BR': 'Tirei o fone de ouvido pro culto! O Irmão Valdir sempre canta mais alto que todo mundo aqui.',
              en: 'Took my headphones off for service! Brother Valdir always sings louder than everyone else here.',
            },
          ],
          nextLineIndex: 0,
        },
      },
      {
        npcId: 'rafael',
        citizen: {
          id: 'ev-visitor-rafael',
          names: { 'pt-BR': 'Rafael Lenha-Forte', en: 'Rafael Strong-Wood' },
          sheetKey: 'rafaelSheet',
          portraitNpcId: 'rafael',
          ageGroup: 'adult',
          tintHex: '',
          x: 444,
          y: 190,
          dir: 'up',
          isMoving: false,
          animFrame: 0,
          animTimer: 0,
          patrolWaypoints: [{ x: 444, y: 190 }],
          patrolIndex: 0,
          patrolWaitTimer: 99,
          patrolSpeed: 0,
          interactRadius: 56,
          lines: [
            {
              'pt-BR': 'Ajudei a talhar estes bancos de cedro. Sempre venho agradecer pelas bênçãos na marcenaria.',
              en: 'I helped carve these cedar pews. I always come give thanks for the blessings at the workshop.',
            },
          ],
          nextLineIndex: 0,
        },
      },
      {
        npcId: 'joselia',
        citizen: {
          id: 'ev-visitor-joselia',
          names: { 'pt-BR': 'Enfermeira Josélia Fernandes', en: 'Nurse Josélia Fernandes' },
          sheetKey: 'joseliaSheet',
          portraitNpcId: 'joselia',
          ageGroup: 'adult',
          tintHex: '',
          x: 492,
          y: 248,
          dir: 'up',
          isMoving: false,
          animFrame: 0,
          animTimer: 0,
          patrolWaypoints: [{ x: 492, y: 248 }],
          patrolIndex: 0,
          patrolWaitTimer: 99,
          patrolSpeed: 0,
          interactRadius: 56,
          lines: [
            {
              'pt-BR': 'Cuidar do corpo na clínica é importante, mas a fé aqui na igreja acalma o coração nos dias difíceis.',
              en: 'Caring for the body at the clinic matters, but faith here at church calms the heart on hard days.',
            },
          ],
          nextLineIndex: 0,
        },
      },
    ];
    for (const entry of evangelicalCandidates) {
      if (entry.npcId && !canNpcEnterChurch(entry.npcId, 'interior_evangelical_church')) {
        continue;
      }
      this.citizens.push(entry.citizen);
    }
  }

  /**
   * 2) Academia Ferro & Vigor (public/assets/interiors/interior_academia.jpg)
   * Invisible colliders & training zones over the painted dumbbells, north gold mirror,
   * and tatami ropes/punching bag, with Mestre Bruto & Camila exercising on the floor.
   */
  private buildGymInterior(): void {
    this.setupInteriorShell('interior_gym', { left: 56, right: 584, top: 126, bottom: 292 });

    this.colliders.push(
      // Dumbbell racks (north-west)
      { x: 74, y: 98, w: 164, h: 46 },
      // Weight bench (mid-west)
      { x: 80, y: 146, w: 76, h: 42 },
      // Hanging punching bag base (north-east)
      { x: 522, y: 112, w: 28, h: 40 }
    );

    // Training zones aligned with the gym equipment:
    // Dumbbells (north-west rack), Bench Press (mid-west bench), Mirror (north center),
    // Ropes (east tatami), Punching Bag (north-east hanging bag)
    this.gymZones.push(
      { activityId: 'weights', x: 206, y: 152, radius: 52 },
      { activityId: 'bench_press', x: 118, y: 204, radius: 52 },
      { activityId: 'mirror', x: 320, y: 144, radius: 50 },
      { activityId: 'ropes', x: 446, y: 164, radius: 52 },
      { activityId: 'punching_bag', x: 534, y: 168, radius: 52 }
    );

    // Functional Gym Counter / Reception Shop (south-center-left, clear of south exit door)
    this.shopZones.push({ shopId: 'gym', x: 320, y: 242, radius: 54 });

    // Camila Ritmo's Rhythm Dance Mat (east floor — flat, fully walkable interactive mat)
    this.props.push({
      id: 'prop-gym-dance-mat',
      kind: 'dance-mat',
      x: 458,
      y: 232,
      w: 72,
      h: 48,
      sortY: 120, // flat floor mat drawn beneath characters
    });
    this.danceMatZone = { x: 494, y: 256, radius: 54 };

    // Mestre Bruto's Arm-Wrestling Table (south-west floor near Bruto)
    const armTableCol: Rect = { x: 112, y: 244, w: 46, h: 24 };
    this.colliders.push(armTableCol);
    this.props.push({
      id: 'prop-gym-arm-wrestle-table',
      kind: 'arm-wrestle-table',
      x: 106,
      y: 226,
      w: 58,
      h: 44,
      sortY: 266,
      colliderRef: armTableCol,
    });
    this.armWrestleZone = { x: 135, y: 256, radius: 56 };

    this.lights.push(
      { x: 250, y: 78, radius: 96, color: 'lamp', intensity: 0.28, flickerSpeed: 1.8, phase: 0.2 },
      { x: 390, y: 78, radius: 96, color: 'lamp', intensity: 0.28, flickerSpeed: 2.1, phase: 1.1 }
    );

    // Mestre Bruto Valente & Camila Ritmo exercising cleanly on the painted gym floor
    this.addNpcEntity(
      'npc-bruto',
      'bruto',
      'bruto',
      'npcBrutoName',
      'npcBrutoTitle',
      188,
      228,
      {
        patrolSpeed: 26,
        isExercising: true,
        patrolWaypoints: [
          { x: 188, y: 228 },
          { x: 248, y: 228 },
          { x: 214, y: 254 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-camila',
      'camila',
      'camila',
      'npcCamilaName',
      'npcCamilaTitle',
      456,
      214,
      {
        patrolSpeed: 34,
        isExercising: true,
        patrolWaypoints: [
          { x: 456, y: 214 },
          { x: 512, y: 214 },
          { x: 478, y: 252 },
        ],
      }
    );
  }

  /**
   * 3) Igreja de Cinzaverde (public/assets/interiors/interior_igreja.jpg)
   * Invisible colliders aligned to the altar, columns, baptismal font, manuscript bookshelves,
   * and wooden pews, with Padre Tenório, Beata Maria Helena & Irmã Lívia inside.
   */
  private buildChurchInterior(): void {
    this.setupInteriorShell('interior_church', { left: 74, right: 566, top: 126, bottom: 292 });

    this.colliders.push(
      // Baptismal font (north-west)
      { x: 84, y: 80, w: 78, h: 66 },
      // Left & right nave stone columns
      { x: 174, y: 118, w: 26, h: 52 },
      { x: 440, y: 118, w: 26, h: 52 },
      // Pulpit & central raised altar
      { x: 222, y: 88, w: 28, h: 36 },
      { x: 256, y: 80, w: 128, h: 58 },
      // Manuscript bookshelves & study desk (north-east)
      { x: 462, y: 66, w: 100, h: 86 },
      // Far-left pews
      { x: 118, y: 196, w: 68, h: 20 },
      { x: 118, y: 230, w: 68, h: 20 },
      { x: 118, y: 264, w: 68, h: 20 },
      // Mid-left pews
      { x: 212, y: 166, w: 66, h: 20 },
      { x: 212, y: 198, w: 66, h: 20 },
      { x: 212, y: 230, w: 66, h: 20 },
      { x: 212, y: 264, w: 66, h: 20 },
      // Mid-right pews
      { x: 362, y: 166, w: 66, h: 20 },
      { x: 362, y: 198, w: 66, h: 20 },
      { x: 362, y: 230, w: 66, h: 20 },
      { x: 362, y: 264, w: 66, h: 20 },
      // Far-right pews
      { x: 454, y: 196, w: 68, h: 20 },
      { x: 454, y: 230, w: 68, h: 20 },
      { x: 454, y: 264, w: 68, h: 20 }
    );

    // Invisible interactive zone over the painted Manuscript Bookshelf & Study Desk (north-east)
    this.chapelLecternZone = { x: 492, y: 164, radius: 64 };

    this.lights.push(
      { x: 320, y: 84, radius: 115, color: 'lamp', intensity: 0.34, flickerSpeed: 3.4, phase: 0.2 },
      { x: 506, y: 116, radius: 90, color: 'lamp', intensity: 0.28, flickerSpeed: 3.9, phase: 1.5 }
    );

    this.addNpcEntity(
      'npc-tenorio',
      'tenorio',
      'tenorio',
      'npcTenorioName',
      'npcTenorioTitle',
      320,
      158,
      {
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 320, y: 158 },
          { x: 300, y: 162 },
          { x: 340, y: 162 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-maria-helena',
      'maria_helena',
      'maria_helena',
      'npcMariaHelenaName',
      'npcMariaHelenaTitle',
      478,
      178,
      {
        patrolSpeed: 18,
        patrolWaypoints: [
          { x: 478, y: 178 },
          { x: 460, y: 182 },
        ],
      }
    );
    this.addNpcEntity(
      'npc-livia',
      'livia',
      'livia',
      'npcLiviaName',
      'npcLiviaTitle',
      146,
      172,
      {
        patrolSpeed: 21,
        patrolWaypoints: [
          { x: 146, y: 172 },
          { x: 162, y: 176 },
        ],
      }
    );
  }

  /**
   * 4) Padaria da Dona Clara (public/assets/interiors/interior_padaria.jpg)
   * Invisible colliders aligned to the brick oven, bread counters, and cafe tables.
   */
  private buildBakeryInterior(): void {
    this.setupInteriorShell('interior_bakery', { left: 74, right: 566, top: 154, bottom: 302 });

    this.colliders.push(
      // Left bread display counter
      { x: 74, y: 164, w: 236, h: 52 },
      // Right pastry display counter
      { x: 396, y: 164, w: 170, h: 52 },
      // Flour sacks on west side
      { x: 74, y: 214, w: 62, h: 28 },
      // Left & right cafe tables
      { x: 78, y: 248, w: 116, h: 52 },
      { x: 452, y: 248, w: 112, h: 52 }
    );

    // Invisible Bakery Shop Counter trigger zone directly in front of the bread counter
    this.bakeryCounterZone = { x: 256, y: 232, radius: 74 };

    this.lights.push({
      x: 320,
      y: 118,
      radius: 130,
      color: 'lamp',
      intensity: 0.36,
      flickerSpeed: 4.8,
      phase: 0.4,
    });

    this.addNpcEntity(
      'npc-clara',
      'clara',
      'clara',
      'npcClaraName',
      'npcClaraTitle',
      332,
      188,
      {
        interactRadius: 84,
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 332, y: 188 },
          { x: 364, y: 188 },
        ],
      }
    );
  }

  /**
   * 5) Prefeitura de Cinzaverde (public/assets/interiors/interior_prefeitura.jpg)
   * Invisible colliders aligned to Mayor Bartolomeu's central desk, notice board, and seating area.
   */
  private buildTownHallInterior(): void {
    this.setupInteriorShell('interior_townhall', { left: 74, right: 566, top: 146, bottom: 302 });

    this.colliders.push(
      // Notice board (mid-left)
      { x: 88, y: 142, w: 88, h: 66 },
      // Mayor's mahogany desk (center)
      { x: 268, y: 150, w: 104, h: 56 },
      // Bottom-left archive chests & coat rack
      { x: 74, y: 264, w: 194, h: 42 },
      // Bottom-right meeting table & green armchairs
      { x: 416, y: 196, w: 132, h: 102 },
      // East side writing desk
      { x: 516, y: 158, w: 50, h: 54 }
    );

    // Invisible Civic Decrees & Works Board trigger over the painted wall notice board
    this.noticeBoardZone = { x: 132, y: 222, radius: 66 };

    this.lights.push({
      x: 320,
      y: 114,
      radius: 135,
      color: 'lamp',
      intensity: 0.32,
      flickerSpeed: 2.4,
      phase: 0.5,
    });

    this.addNpcEntity(
      'npc-bartolomeu',
      'bartolomeu',
      'bartolomeu',
      'npcBartolomeuName',
      'npcBartolomeuTitle',
      320,
      154,
      {
        interactRadius: 88,
        patrolSpeed: 16,
        patrolWaypoints: [
          { x: 320, y: 154 },
          { x: 298, y: 154 },
          { x: 342, y: 154 },
        ],
      }
    );
  }

  /**
   * Shared invisible collision & counter setup for the 4 Boutique/Shop interiors using interior_loja.jpg
   * (Loja Geral do Lucas, Marcenaria do Rafael, Alfaiataria da Beatriz, Cabana da Praia da Sofia).
   */
  private setupSharedShopInterior(mapId: InteriorMapId, shopId: ShopId): void {
    this.setupInteriorShell(mapId, { left: 46, right: 594, top: 136, bottom: 312 });

    this.colliders.push(
      // Central wooden counter
      { x: 218, y: 132, w: 204, h: 58 },
      // Left workbench, mannequin & plants
      { x: 46, y: 138, w: 68, h: 174 },
      // Right shelves & mannequin
      { x: 508, y: 152, w: 86, h: 160 },
      // Bottom-left crates
      { x: 46, y: 274, w: 106, h: 40 },
      // Bottom-right jars & potted plant
      { x: 478, y: 276, w: 116, h: 38 }
    );

    // Invisible shop counter trigger right in front of the painted central counter
    this.shopZones.push({ shopId, x: 320, y: 208, radius: 74 });

    this.lights.push(
      { x: 256, y: 68, radius: 110, color: 'lamp', intensity: 0.28, flickerSpeed: 2.0, phase: 0.3 },
      { x: 384, y: 68, radius: 110, color: 'lamp', intensity: 0.28, flickerSpeed: 2.3, phase: 1.2 }
    );
  }

  /**
   * 6) Loja Geral do Lucas (public/assets/interiors/interior_loja.jpg)
   */
  private buildGeneralInterior(): void {
    this.setupSharedShopInterior('interior_general', 'general');
    this.addNpcEntity(
      'npc-lucas',
      'lucas',
      'lucas',
      'npcLucasName',
      'npcLucasTitle',
      320,
      146,
      {
        interactRadius: 86,
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 292, y: 146 },
          { x: 348, y: 146 },
        ],
      }
    );
  }

  /**
   * 7) Marcenaria e Decoração do Rafael (public/assets/interiors/interior_loja.jpg)
   */
  private buildFurnitureInterior(): void {
    this.setupSharedShopInterior('interior_furniture', 'furniture');
    this.addNpcEntity(
      'npc-rafael',
      'rafael',
      'rafael',
      'npcRafaelName',
      'npcRafaelTitle',
      320,
      146,
      {
        interactRadius: 86,
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 292, y: 146 },
          { x: 348, y: 146 },
        ],
      }
    );
  }

  /**
   * 8) Alfaiataria da Beatriz (public/assets/interiors/interior_loja.jpg)
   */
  private buildTailorInterior(): void {
    this.setupSharedShopInterior('interior_tailor', 'tailor');
    this.addNpcEntity(
      'npc-beatriz',
      'beatriz',
      'beatriz',
      'npcBeatrizName',
      'npcBeatrizTitle',
      320,
      146,
      {
        interactRadius: 86,
        patrolSpeed: 21,
        patrolWaypoints: [
          { x: 292, y: 146 },
          { x: 348, y: 146 },
        ],
      }
    );
  }

  /**
   * 9) Cabana da Praia da Sofia (public/assets/interiors/interior_loja.jpg)
   */
  private buildBeachInterior(): void {
    this.setupSharedShopInterior('interior_beach', 'beach');
    this.addNpcEntity(
      'npc-sofia',
      'sofia',
      'sofia',
      'npcSofiaName',
      'npcSofiaTitle',
      320,
      146,
      {
        interactRadius: 86,
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 292, y: 146 },
          { x: 348, y: 146 },
        ],
      }
    );
  }

  /**
   * 10) Oficina / Forja da Helena (public/assets/interiors/interior_forja.jpg)
   * Invisible colliders aligned to the roaring furnace, anvil, L-shaped blueprint counter & crates.
   */
  private buildHelenaInterior(): void {
    this.setupInteriorShell('interior_helena', { left: 58, right: 582, top: 136, bottom: 290 });

    this.colliders.push(
      // Stone forge furnace & coal sacks (north-west)
      { x: 58, y: 60, w: 184, h: 112 },
      // Heavy iron anvil (mid-west)
      { x: 206, y: 174, w: 48, h: 50 },
      // L-shaped armory counter (mid-east)
      { x: 382, y: 120, w: 34, h: 104 },
      { x: 382, y: 182, w: 152, h: 48 },
      // Left workbench & bottom-left coal bins/crates
      { x: 52, y: 154, w: 30, h: 74 },
      { x: 56, y: 234, w: 186, h: 58 },
      // Bottom-right weapons display bench & crates
      { x: 398, y: 230, w: 184, h: 60 }
    );

    // Invisible Weapons & Armor Shop trigger in front of Helena's L-shaped counter
    this.shopZones.push({ shopId: 'forge', x: 454, y: 244, radius: 74 });

    this.lights.push({
      x: 134,
      y: 126,
      radius: 140,
      color: 'lamp',
      intensity: 0.42,
      flickerSpeed: 5.2,
      phase: 0.1,
    });

    this.addNpcEntity(
      'npc-helena',
      'helena',
      'helena',
      'npcHelenaName',
      'npcHelenaTitle',
      454,
      174,
      {
        interactRadius: 90,
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 432, y: 174 },
          { x: 478, y: 174 },
        ],
      }
    );
  }

  /**
   * 11) Dispensário / Laboratório do Dr. Silas (public/assets/interiors/interior_alquimia.jpg)
   * Invisible colliders aligned to the emerald alchemy bench, medical cot & privacy screen, and apothecary desks.
   */
  private buildSilasInterior(): void {
    this.setupInteriorShell('interior_silas', { left: 74, right: 566, top: 148, bottom: 302 });

    this.colliders.push(
      // Bubbling alchemical bench (north-center)
      { x: 256, y: 118, w: 126, h: 58 },
      // Medical cot & privacy screen (south-west)
      { x: 76, y: 154, w: 142, h: 146 },
      // Apothecary study desk (north-east)
      { x: 452, y: 108, w: 78, h: 52 },
      // East mortar table & shelf
      { x: 518, y: 162, w: 48, h: 140 }
    );

    this.lights.push({
      x: 318,
      y: 134,
      radius: 125,
      color: 'rune',
      intensity: 0.36,
      flickerSpeed: 3.1,
      phase: 0.7,
    });

    this.addNpcEntity(
      'npc-silas',
      'silas',
      'silas',
      'npcSilasName',
      'npcSilasTitle',
      336,
      218,
      {
        patrolSpeed: 21,
        patrolWaypoints: [
          { x: 336, y: 218 },
          { x: 416, y: 218 },
          { x: 372, y: 252 },
        ],
      }
    );
  }

  /**
   * 12) Taberna "O Lampião Torto" (public/assets/interiors/interior_taberna.jpg)
   * Cozy evening gathering hall with Tavern Counter shop, Vitrola/Jukebox on top-right wall,
   * and 5 evening guests (Helena, Mateus, Bruto, Bartolomeu & Camila) arriving after 18:00 or Saturday.
   */
  private buildTavernInterior(): void {
    this.setupInteriorShell('interior_tavern', { left: 66, right: 574, top: 146, bottom: 304 });

    this.colliders.push(
      // Main wooden tavern bar counter + front bar stools (north-west / center)
      { x: 96, y: 112, w: 280, h: 52 },
      // Left drinking / poker table & surrounding chairs
      { x: 96, y: 208, w: 84, h: 48 },
      // Right pool / drinking table & surrounding stools
      { x: 446, y: 206, w: 88, h: 48 },
      // Vintage Jukebox / Vitrola stand (north-east)
      { x: 496, y: 116, w: 50, h: 42 },
      // Side barrels & fireplace hearth props along east/west walls
      { x: 66, y: 262, w: 46, h: 42 },
      { x: 528, y: 262, w: 46, h: 42 }
    );

    this.shopZones.push({ shopId: 'tavern', x: 236, y: 170, radius: 74 });
    this.jukeboxZone = { x: 520, y: 162, radius: 46 };
    // 3 Playable Tavern Bar Minigames (Darts on upper-right wall, Pool & Poker tables)
    this.dartboardZone = { x: 438, y: 158, radius: 52 };
    this.poolTableZone = { x: 492, y: 248, radius: 66 };
    this.pokerTableZone = { x: 138, y: 248, radius: 66 };

    this.lights.push(
      { x: 220, y: 126, radius: 130, color: 'lamp', intensity: 0.44, flickerSpeed: 3.6, phase: 0.2 },
      { x: 430, y: 132, radius: 120, color: 'lamp', intensity: 0.4, flickerSpeed: 4.1, phase: 1.4 }
    );

    // Pre-register the 5 tavern evening regulars (visibility controlled live by syncTavernEveningGuests)
    this.addNpcEntity(
      'npc-tavern-helena',
      'helena',
      'helena',
      'npcHelenaName',
      'npcHelenaTitle',
      188,
      236,
      { patrolSpeed: 16, patrolWaypoints: [{ x: 188, y: 236 }, { x: 210, y: 240 }] }
    );
    this.addNpcEntity(
      'npc-tavern-mateus',
      'mateus',
      'mateus',
      'npcMateusName',
      'npcMateusTitle',
      422,
      234,
      { patrolSpeed: 18, patrolWaypoints: [{ x: 422, y: 234 }, { x: 398, y: 242 }] }
    );
    this.addNpcEntity(
      'npc-tavern-bruto',
      'bruto',
      'bruto',
      'npcBrutoName',
      'npcBrutoTitle',
      146,
      188,
      { patrolSpeed: 16, patrolWaypoints: [{ x: 146, y: 188 }, { x: 176, y: 188 }] }
    );
    this.addNpcEntity(
      'npc-tavern-bartolomeu',
      'bartolomeu',
      'bartolomeu',
      'npcBartolomeuName',
      'npcBartolomeuTitle',
      332,
      194,
      { patrolSpeed: 15, patrolWaypoints: [{ x: 332, y: 194 }, { x: 364, y: 196 }] }
    );
    this.addNpcEntity(
      'npc-tavern-camila',
      'camila',
      'camila',
      'npcCamilaName',
      'npcCamilaTitle',
      478,
      184,
      { patrolSpeed: 22, patrolWaypoints: [{ x: 478, y: 184 }, { x: 454, y: 192 }] }
    );
    this.syncTavernEveningGuests(false);

    // Permanent daytime & evening Tavern Host so "O Lampião Torto" is NEVER empty!
    this.citizens.push({
      id: 'citizen-tavern-keeper',
      names: { 'pt-BR': 'Aldo (Taverneiro)', en: 'Aldo (Tavern Keeper)' },
      sheetKey: 'mateusSheet',
      portraitNpcId: 'mateus',
      tintHex: '#7A4B2A',
      x: 236,
      y: 176,
      dir: 'down',
      isMoving: false,
      animFrame: 0,
      animTimer: 0,
      patrolWaypoints: [
        { x: 190, y: 176 },
        { x: 236, y: 176 },
        { x: 294, y: 176 },
      ],
      patrolIndex: 1,
      patrolWaitTimer: 2.8,
      patrolSpeed: 18,
      interactRadius: 58,
      lines: [
        {
          'pt-BR': 'Bem-vindo ao Lampião Torto! Durante o dia preparo os barris e tiro o pó da vitrola; depois das 18h a vila inteira aparece para prosear.',
          en: 'Welcome to the Crooked Lantern! By day I prep the casks and dust the jukebox; after 18:00 half the village drops in for stories.',
        },
        {
          'pt-BR': 'Quer apostar uma ficha? O alvo de dardos, a sinuca e a mesa de pôquer estão liberados a qualquer hora do dia!',
          en: 'Fancy a friendly game? The dartboard, pool table, and poker table are open any hour of the day!',
        },
        {
          'pt-BR': 'Se o trabalho na Fazenda Raiz-Funda cansou os ombros, um caldo quente ou uma caneca de cidra de cinza no balcão renovam o ânimo.',
          en: 'If work on Deep-Root Farm wore your shoulders out, a hot stew or mug of ash cider at the counter will set you right.',
        },
      ],
      nextLineIndex: 0,
    });
  }

  public syncTavernEveningGuests(isEveningOrSaturday: boolean): void {
    if (this.id !== 'interior_tavern') return;
    for (const npc of this.npcs) {
      npc.mapId = isEveningOrSaturday ? 'interior_tavern' : 'square';
      npc.routineState = isEveningOrSaturday ? 'inside' : 'idle';
    }
  }

  /**
   * 13) Estufa de Vidro da Fazenda (public/assets/interiors/interior_estufa.jpg)
   * Central year-round arable soil bed (cols 4..15, rows 5..8) + north-center Water Fountain.
   */
  private buildGreenhouseInterior(): void {
    this.setupInteriorShell('interior_greenhouse', { left: 56, right: 584, top: 120, bottom: 316 });

    this.colliders.push(
      // North-center Water Fountain basin
      { x: 286, y: 98, w: 68, h: 36 }
    );

    this.greenhouseFountainZone = { x: 320, y: 142, radius: 56 };

    this.lights.push(
      { x: 220, y: 160, radius: 145, color: 'rune', intensity: 0.24, flickerSpeed: 1.5, phase: 0.3 },
      { x: 420, y: 160, radius: 145, color: 'rune', intensity: 0.24, flickerSpeed: 1.7, phase: 1.2 }
    );
  }

  /**
   * 13b) Celeiro Antigo de Alistair (public/assets/interiors/interior_barn_nv2.jpg)
   * Cozy-gothic barn interior with emerald mist beams, Alistair's runic chest/hatch,
   * mist-seed compost bench, and warm hay stalls.
   */
  private buildBarnInterior(): void {
    this.setupInteriorShell('interior_barn', { left: 44, right: 596, top: 96, bottom: 332 });

    this.colliders.push(
      // Upper-center hay trough, bales & grain sacks
      { x: 226, y: 42, w: 188, h: 62 },
      // Upper-left fenced hay stall
      { x: 44, y: 42, w: 152, h: 98 },
      // Upper-right fenced hay stall
      { x: 444, y: 42, w: 152, h: 98 },
      // Lower-left fenced hay stalls & barrel corner
      { x: 44, y: 182, w: 154, h: 144 },
      // Lower-right fenced hay stalls & milk can corner
      { x: 442, y: 182, w: 154, h: 144 }
    );

    // 1) Alistair's Sealed Hatch & Storage Chest (Lore from Cards #001 & #011 + Chest access)
    this.barnAlistairHatchZone = { x: 254, y: 122, radius: 52 };
    // 2) Emerald-Mist Seed & Compost Bench (daily mist compost/seed study)
    this.barnMistBenchZone = { x: 386, y: 122, radius: 52 };
    // 3) Cozy Hay Stalls & Rest / Livestock corner
    this.barnStableRestZone = { x: 154, y: 162, radius: 54 };

    this.lights.push(
      // Warm hanging barn lanterns
      { x: 224, y: 124, radius: 95, color: 'lamp', intensity: 0.34, flickerSpeed: 2.3, phase: 0.2 },
      { x: 416, y: 124, radius: 95, color: 'lamp', intensity: 0.34, flickerSpeed: 2.5, phase: 1.4 },
      { x: 224, y: 204, radius: 90, color: 'lamp', intensity: 0.30, flickerSpeed: 2.1, phase: 0.9 },
      { x: 416, y: 204, radius: 90, color: 'lamp', intensity: 0.30, flickerSpeed: 2.4, phase: 2.1 },
      // Subtle emerald mist glow from Alistair's runic hatch and bottom door threshold
      { x: 254, y: 118, radius: 85, color: 'rune', intensity: 0.26, flickerSpeed: 1.6, phase: 0.6 },
      { x: 320, y: 318, radius: 92, color: 'rune', intensity: 0.22, flickerSpeed: 1.4, phase: 1.9 }
    );
  }

  /**
   * 14) Ateliê "Pincel & Seda" (public/assets/interiors/interior_atelie.jpg)
   * Valentin Pincel-Fino's fine art studio & Golden Mirror Hair Salon.
   */
  private buildAtelierInterior(): void {
    this.setupInteriorShell('interior_atelier', { left: 68, right: 572, top: 142, bottom: 304 });

    this.colliders.push(
      // Golden Salon Mirror & Vanity + stool (north-west)
      { x: 82, y: 108, w: 90, h: 50 },
      // Central art & silk counter
      { x: 234, y: 114, w: 172, h: 48 },
      // Painter's easel, canvases & supply table (north-east)
      { x: 458, y: 110, w: 98, h: 56 },
      // Corner decor / fabric baskets
      { x: 68, y: 256, w: 52, h: 48 },
      { x: 520, y: 256, w: 52, h: 48 }
    );

    this.salonMirrorZone = { x: 128, y: 164, radius: 58 };
    this.shopZones.push({ shopId: 'atelier', x: 320, y: 170, radius: 68 });

    this.lights.push(
      { x: 132, y: 122, radius: 105, color: 'lamp', intensity: 0.38, flickerSpeed: 2.2, phase: 0.4 },
      { x: 320, y: 128, radius: 120, color: 'lamp', intensity: 0.36, flickerSpeed: 2.5, phase: 1.3 }
    );

    this.addNpcEntity(
      'npc-valentin',
      'valentin',
      'valentin',
      'npcValentinName',
      'npcValentinTitle',
      388,
      204,
      {
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 388, y: 204 },
          { x: 442, y: 214 },
          { x: 356, y: 232 },
        ],
      }
    );
  }

  /**
   * 15) Salão de Beleza & Cabeleireiro "Brilho da Bruma" (interior_salao.jpg)
   * Samira (18th Main NPC), 3 friendly salon attendants, and 4 interactive emerald velvet chairs.
   */
  private buildSalonInterior(): void {
    this.setupInteriorShell('interior_salon', { left: 68, right: 572, top: 144, bottom: 304 });

    this.colliders.push(
      // Reception vanity desk (north-center)
      { x: 258, y: 106, w: 124, h: 46 },
      // 4 Emerald Velvet Styling Stations + chairs (2 left, 2 right)
      { x: 88, y: 162, w: 76, h: 38 },
      { x: 88, y: 224, w: 76, h: 38 },
      { x: 476, y: 162, w: 76, h: 38 },
      { x: 476, y: 224, w: 76, h: 38 },
      // Waiting plants & side beauty carts
      { x: 68, y: 274, w: 58, h: 30 },
      { x: 514, y: 274, w: 58, h: 30 }
    );

    // 4 Interactive Emerald Velvet Chairs (all open Samira's Hair & +5 Charisma Glow Modal)
    this.salonChairZones = [
      { x: 168, y: 186, radius: 52 },
      { x: 168, y: 246, radius: 52 },
      { x: 472, y: 186, radius: 52 },
      { x: 472, y: 246, radius: 52 },
    ];

    this.lights.push(
      { x: 150, y: 146, radius: 118, color: 'lamp', intensity: 0.4, flickerSpeed: 2.0, phase: 0.2 },
      { x: 320, y: 132, radius: 130, color: 'lamp', intensity: 0.44, flickerSpeed: 1.8, phase: 1.1 },
      { x: 490, y: 146, radius: 118, color: 'lamp', intensity: 0.4, flickerSpeed: 2.2, phase: 2.0 }
    );

    // Samira — Salon Owner & Stylist (drawn at 74x74 indoors)
    this.addNpcEntity(
      'npc-samira',
      'samira',
      'samira',
      'npcSamiraName',
      'npcSamiraTitle',
      320,
      190,
      {
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 320, y: 190 },
          { x: 266, y: 204 },
          { x: 374, y: 204 },
        ],
      }
    );

    // Stage 2C: Zero cloned NPCs inside Samira's Salon — Samira hosts personally!
    this.citizens = [];
  }

  /**
   * 16) Fliperama "Pixel & Vapor" (interior_fliperama.jpg)
   * 4 excited kids/youth figurantes + Caça-Névoa (Shooter), Corrida do Nabo (Snake),
   * Máquina de Garra (Claw Machine) and Balcão de Prêmios (Ticket Redemption).
   */
  private buildArcadeInterior(): void {
    this.setupInteriorShell('interior_arcade', { left: 40, right: 604, top: 138, bottom: 322 });

    // Pixel-aligned solid colliders for the updated stool-free interior_fliperama.jpg:
    // Zero invisible stool colliders in front of the 6 arcade machines!
    this.colliders.push(
      // Left wall angled arcade cabinets (Front: Cobra da Bruma, Back: Chuva de Meteoros)
      { x: 14, y: 184, w: 66, h: 104 },
      { x: 40, y: 138, w: 62, h: 92 },
      // Bottom-left potted plant
      { x: 8, y: 288, w: 42, h: 42 },
      // Top bank of 4 arcade cabinets (Back 1..4 — stool-free front lane!)
      { x: 112, y: 80, w: 272, h: 76 },
      // Upper-right Prize Counter + wooden barrel beside it
      { x: 404, y: 102, w: 196, h: 76 },
      // Right-wall Capsule Claw Machine + dispenser
      { x: 542, y: 148, w: 84, h: 138 },
      // Bottom-left & bottom-right tables + stools
      { x: 106, y: 288, w: 124, h: 46 },
      { x: 422, y: 288, w: 126, h: 46 },
      // Bottom-right barrels
      { x: 566, y: 294, w: 64, h: 46 }
    );

    // All 6 Distinct Playable Arcade Machines (1 Gold each) + Capsule Claw Machine (1 Gold) + Prize Counter
    this.arcadeSnakeZone = { x: 96, y: 248, radius: 46 }; // 1. Left-Front (Green): Cobra da Bruma
    this.arcadeShooterZone = { x: 116, y: 196, radius: 44 }; // 2. Left-Back (Orange): Chuva de Meteoros
    this.arcadeBreakoutZone = { x: 144, y: 168, radius: 38 }; // 3. Back 1 (Green): Quebra-Blocos Arcano
    this.arcadeFishingZone = { x: 210, y: 168, radius: 38 }; // 4. Back 2 (Blue): Pesca Relâmpago
    this.arcadeRacingZone = { x: 286, y: 168, radius: 38 }; // 5. Back 3 (Amber): Corrida de Carroças
    this.arcadeMemoryZone = { x: 356, y: 168, radius: 40 }; // 6. Back 4 (Purple): Memória das Runas
    this.arcadePrizeZone = { x: 486, y: 192, radius: 56 }; // Prize Counter
    this.arcadeClawZone = { x: 524, y: 238, radius: 54 }; // Capsule Claw Machine (20 Plushies)

    this.lights.push(
      { x: 144, y: 130, radius: 110, color: 'rune', intensity: 0.42, flickerSpeed: 3.8, phase: 0.3 },
      { x: 286, y: 130, radius: 110, color: 'lamp', intensity: 0.38, flickerSpeed: 3.1, phase: 1.4 },
      { x: 542, y: 214, radius: 125, color: 'rune', intensity: 0.46, flickerSpeed: 2.9, phase: 2.2 }
    );

    // Stage 2C: Unique non-cloned Arcade Champion Bruno (bruno_sheet.png + bruno_neutral.png)
    this.citizens.push({
      id: 'citizen-arcade-bruno',
      names: { 'pt-BR': 'Bruno (Campeão do Fliperama)', en: 'Bruno (Arcade Champ)' },
      sheetKey: 'brunoSheet',
      portraitNpcId: 'gideon',
      portraitAssetKey: 'brunoNeutral',
      tintHex: '',
      x: 268,
      y: 216,
      dir: 'up',
      isMoving: false,
      animFrame: 0,
      animTimer: 0,
      patrolWaypoints: [
        { x: 216, y: 216 },
        { x: 344, y: 216 },
        { x: 424, y: 236 },
      ],
      patrolIndex: 0,
      patrolWaitTimer: 2.2,
      patrolSpeed: 24,
      interactRadius: 52,
      lines: [
        {
          'pt-BR': 'Todas as 6 máquinas e a Máquina de Garra custam só 1 Moeda! Já pegou alguma das 20 pelúcias colecionáveis?',
          en: 'All 6 arcade cabinets and the Claw Machine cost just 1 Gold! Have you collected any of the 20 plushies yet?',
        },
        {
          'pt-BR': 'Dica de campeão: junte Tickets nas 6 máquinas para resgatar o Troféu Gamer e o Anel da Sorte ali no balcão!',
          en: 'Champ tip: rack up Tickets across all 6 machines to claim the Gamer Trophy and Lucky Ring at the counter!',
        },
        {
          'pt-BR': 'Qualquer pelúcia que você pescar na Garra pode decorar sua casa ou virar um presente inesquecível!',
          en: 'Every plushie you grab from the Claw can decorate your house or become an unforgettable gift!',
        },
      ],
      nextLineIndex: 0,
    });

    // Bloco 4: Samuel Fernandes (13yo gamer, 0.85 scale) — daily afternoon/early-evening routine inside Pixel & Vapor!
    this.addNpcEntity(
      'npc-samuel-arcade',
      'samuel_fernandes',
      'samuel_fernandes',
      'npcSamuelName',
      'npcSamuelTitle',
      178,
      208,
      {
        interactRadius: 62,
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 178, y: 208 },
          { x: 292, y: 208 },
          { x: 478, y: 232 },
        ],
      }
    );
  }

  public syncSamuelInArcade(present: boolean): void {
    if (this.id !== 'interior_arcade') return;
    for (const npc of this.npcs) {
      if (npc.npcId === 'samuel_fernandes') {
        npc.mapId = present ? 'interior_arcade' : 'square';
        npc.routineState = present ? 'inside' : 'idle';
      }
    }
  }

  /**
   * Places the purchased Wooden Crib PNG (crib.png) and Valentin's exclusive wall paintings cleanly
   * inside interior_casa.jpg without overlaying blocky procedural furniture on top of the pixel-art scene.
   */
  public applyHouseFurniture(ownedFurniture: FurnitureId[], hasChild: boolean): void {
    if (this.id !== 'house') return;
    this.props = this.props.filter((p) => !p.id.startsWith('dyn-furn-'));
    this.lights = this.lights.slice(0, 1); // Keep subtle hearth firelight

    if (ownedFurniture.includes('wooden_crib')) {
      const cx = 408;
      const cy = 148;
      this.props.push({
        id: 'dyn-furn-crib',
        kind: hasChild ? 'house-crib-baby' : 'house-crib',
        x: cx,
        y: cy,
        w: 44,
        h: 42,
        sortY: cy + 36,
      });
      if (hasChild) {
        this.lights.push({
          x: cx + 22,
          y: cy + 20,
          radius: 56,
          color: 'rune',
          intensity: 0.38,
          flickerSpeed: 2.2,
          phase: 0.9,
        });
      }
    }

    if (ownedFurniture.includes('atelier_painting_mist')) {
      this.props.push({
        id: 'dyn-furn-painting-mist',
        kind: 'atelier-painting-mist',
        x: 184,
        y: 66,
        w: 48,
        h: 36,
        sortY: 96,
      });
    }

    if (ownedFurniture.includes('atelier_painting_valley')) {
      this.props.push({
        id: 'dyn-furn-painting-valley',
        kind: 'atelier-painting-valley',
        x: 410,
        y: 66,
        w: 48,
        h: 36,
        sortY: 96,
      });
    }

    if (ownedFurniture.includes('plush_mist_slime')) {
      this.props.push({
        id: 'dyn-furn-plush-slime',
        kind: 'plush-mist-slime',
        x: 196,
        y: 192,
        w: 28,
        h: 26,
        sortY: 214,
      });
    }

    if (ownedFurniture.includes('trophy_gamer_cinzaverde')) {
      this.props.push({
        id: 'dyn-furn-trophy-gamer',
        kind: 'trophy-gamer',
        x: 244,
        y: 136,
        w: 26,
        h: 34,
        sortY: 166,
      });
    }

    // Buyable Kitchen Wood Stove installed inside the Farmhouse (enables full stove cooking even at Lv. 1!)
    if (ownedFurniture.includes('kitchen_stove')) {
      if (!this.houseUpgraded) {
        const sx = 152;
        const sy = 122;
        this.props.push({
          id: 'dyn-furn-kitchen-stove',
          kind: 'house-stove',
          x: sx,
          y: sy,
          w: 44,
          h: 48,
          sortY: sy + 44,
        });
        this.kitchenStoveZone = { x: sx + 22, y: sy + 52, radius: 62 };
        this.lights.push({
          x: sx + 22,
          y: sy + 28,
          radius: 76,
          color: 'lamp',
          intensity: 0.44,
          flickerSpeed: 4.6,
          phase: 0.5,
        });
      }
    } else if (!this.houseUpgraded) {
      this.kitchenStoveZone = null;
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

    // Soft wild-grass perimeter across expanded 48x34 hilltop churchyard
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (r < 3 || r > 30 || c < 3 || c > 44) {
          this.setTile(c, r, TileType.GrassWild);
        }
      }
    }

    // Cobblestone churchyard courtyard & south entrance road back to Cinzaverde Square
    this.fillRectTiles(13, 15, 4, 19, TileType.Cobblestone);
    this.fillRectTiles(5, 8, 20, 8, TileType.Cobblestone);
    this.fillRectTiles(10, 6, 10, 3, TileType.Cobblestone);
    this.fillRectTiles(24, 11, 24, 3, TileType.Cobblestone);
    // North-East stone trail leading to Northern Quarry (cols 35..38, rows 0..11)
    this.fillRectTiles(35, 0, 4, 12, TileType.Cobblestone);
    // Serene eastern meditation garden & southern overlook walkways + wooden bridge across the river
    this.fillRectTiles(34, 14, 3, 13, TileType.Cobblestone);
    this.fillRectTiles(16, 24, 26, 2, TileType.Cobblestone);
    this.fillRectTiles(46, 24, 2, 2, TileType.Cobblestone);
    // Continuous flowing Museum & Church Square Stream aligned 1:1 with Central Square's northern river (cols 42..46):
    // Rises naturally from a mossy eastern spring (cols 42..45, rows 16..18 — enclosed inside the map, never cut flat against Graveyard!),
    // widens organically (cols 41..46, rows 18..22), flows beneath the wooden bridge (rows 24..25), and exits south at cols 42..46 into Central Square!
    this.fillRectTiles(42, 16, 4, 3, TileType.Water);
    this.fillRectTiles(41, 18, 6, 4, TileType.Water);
    this.fillRectTiles(42, 22, 5, 12, TileType.Water);
    // Wooden pedestrian bridge over the Museum Square stream (rows 24..25)
    this.bridgeZones.push({ x: 41 * T + 12, y: 24 * T + 8, w: 5 * T + 16, h: 42 });
    // Scenic riverbank fishing spot beside the meditation garden
    this.fishingZones.push({
      x: 39 * T,
      y: 19 * T,
      w: 2 * T,
      h: 4 * T,
      waterX: 43 * T + 16,
      waterY: 20 * T + 16,
    });

    // Boundaries leaving South exit (cols 13..16), East Graveyard exit (rows 11..13) & NE Quarry exit (cols 35..38) open
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      { x: 0, y: 0, w: 35 * T - 2, h: 2 * T + 10 },
      { x: 39 * T + 2, y: 0, w: this.width - (39 * T + 2), h: 2 * T + 10 },
      // West border tightly aligned with visual treeline
      { x: 0, y: 0, w: 1 * T + 22, h: this.height },
      // East border flanking Graveyard road (rows 11..13) & capping eastern bridge end cleanly at col 46.6
      { x: 45 * T + 12, y: 0, w: 3 * T, h: 11 * T - 2 },
      { x: 45 * T + 12, y: 14 * T + 2, w: 3 * T, h: 10 * T - 2 },
      { x: 46 * T + 20, y: 24 * T, w: 2 * T, h: 2 * T },
      { x: 45 * T + 12, y: 26 * T, w: 3 * T, h: this.height - 26 * T },
      // South border flanking Central Square avenue (cols 13..16)
      { x: 0, y: 31 * T + 8, w: 13 * T - 2, h: 3 * T },
      { x: 17 * T + 2, y: 31 * T + 8, w: this.width, h: 3 * T },
      // Continuous River water colliders (leaving the wooden bridge deck at y: 24*T+6 .. 25*T+20 walkable!)
      { x: 42 * T, y: 16 * T, w: 4 * T, h: 3 * T },
      { x: 41 * T, y: 18 * T, w: 6 * T, h: 4 * T },
      { x: 42 * T, y: 22 * T, w: 5 * T, h: 2 * T + 4 },
      { x: 42 * T, y: 25 * T + 22, w: 5 * T, h: 9 * T }
    );
    this.southExitZone = { x: 13 * T, y: this.height - 24, w: 4 * T, h: 24 };
    this.eastExitZone = { x: this.width - 26, y: 11 * T - 4, w: 26, h: 3 * T + 8 };
    this.northeastExitZone = { x: 35 * T, y: 0, w: 4 * T, h: 28 };

    // Ancient Stone Chapel (church.png — NO old rectangular bell-tower beside it!)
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
    this.colliders.push({ x: chapX + 10, y: chapY + 66, w: chapW - 20, h: chapH - 70 });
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

    // Phase 3C: Museu de Cinzaverde (museu_cinzaverde.png) in the village Cultural Promenade beside the Chapel
    this.fillRectTiles(22, 8, 10, 4, TileType.Cobblestone);
    const musX = 22.5 * T;
    const musY = 2.4 * T;
    const musW = 8 * T; // 256px
    const musH = 5.4 * T; // ~173px
    this.props.push({
      id: 'museu-cinzaverde',
      kind: 'museu-cinzaverde',
      x: musX,
      y: musY,
      w: musW,
      h: musH,
      sortY: musY + musH - 4,
    });
    this.colliders.push({ x: musX + 10, y: musY + 72, w: musW - 20, h: musH - 76 });
    this.doors.push({
      id: 'door-museum',
      targetMap: 'interior_museum',
      x: musX + musW * 0.5,
      y: musY + musH + 10,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_museum.names,
    });
    this.lights.push(
      {
        x: musX + 64,
        y: musY + musH - 26,
        radius: 82,
        color: 'lamp',
        intensity: 0.72,
        flickerSpeed: 1.6,
        phase: 0.4,
        nightOnly: true,
      },
      {
        x: musX + musW - 64,
        y: musY + musH - 26,
        radius: 82,
        color: 'lamp',
        intensity: 0.72,
        flickerSpeed: 1.8,
        phase: 1.5,
        nightOnly: true,
      }
    );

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

    // Stone Benches in the churchyard — col 25, row 12 hides Card #08!
    const benches = [
      { col: 7, row: 11 },
      { col: 7, row: 14 },
      { col: 21, row: 14 },
      { col: 25, row: 12 }, // Card #08 hides beneath this stone bench!
      { col: 32, row: 10 },
      { col: 24, row: 23 },
      { col: 31, row: 23 },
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

    // Ornamental Flower Vases (vaso_flores.png) replacing the old square lily planters
    const vases = [
      { col: 11, row: 8 },
      { col: 17, row: 8 },
      { col: 11, row: 14 },
      { col: 18, row: 14 },
      { col: 12, row: 23 },
      { col: 17, row: 23 },
      { col: 33, row: 14 },
      { col: 37, row: 14 },
    ];
    vases.forEach((v, i) => this.addFlowerVase(v.col * T, v.row * T, i, true));

    // Iron Street Lamps (poste_lampiao.png)
    this.addIronLamp(9, 10, 0);
    this.addIronLamp(20, 10, 1);
    this.addIronLamp(12, 16, 2);
    this.addIronLamp(17, 16, 3);
    this.addIronLamp(12, 26, 4);
    this.addIronLamp(17, 26, 5);
    this.addIronLamp(33, 23, 6);

    // Arthur Sombrio keeps quiet vigil in the churchyard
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

    // Organic Natural Hilltop Borders (every inch of border collider backed by visible rocks/hedges/trees!)
    for (let c = 0; c < this.cols; c += 3) {
      if ((c >= 10 && c <= 18) || (c >= 22 && c <= 30) || (c >= 35 && c <= 38)) continue;
      this.addMountainRock(c * T - 6, 1 * T + 4, c % 3, false);
    }
    for (let c = 0; c < this.cols; c += 2) {
      if ((c >= 10 && c <= 18) || (c >= 22 && c <= 30) || (c >= 35 && c <= 38)) continue;
      this.addTree(c * T, 1 * T, c % 3, false, c % 3 === 0 ? 'oak' : 'pine');
    }
    // Visual stone/hedge seals in the narrow northern pockets between Chapel, Museum & Quarry trail
    this.addDenseBush(19 * T + 4, 1 * T + 18, 0, false);
    this.addDenseBush(20 * T + 14, 1 * T + 18, 1, false);
    this.addDenseBush(31 * T + 10, 1 * T + 18, 0, false);
    this.addDenseBush(33 * T + 2, 1 * T + 18, 1, false);

    for (let r = 3; r <= 30; r += 2) {
      this.addTree(0 * T + 4, r * T, r % 3, false, r % 2 === 0 ? 'pine' : 'oak');
      if (r % 2 === 1) this.addDenseBush(1 * T + 2, r * T + 8, r % 2, false);
      // Leave Graveyard road (rows 10..14) open; frame eastern spring (rows 16..20) with rocks & trees!
      if (r >= 10 && r <= 14) continue;
      this.addTree(45 * T + 12, r * T, (r + 1) % 3, false, r % 2 === 0 ? 'oak' : 'pine');
      if (r >= 15 && r <= 20) {
        this.addMountainRock(45 * T + 8, r * T + 4, r % 3, false);
      } else if (r % 4 === 3) {
        this.addMountainRock(44 * T + 14, r * T + 4, r % 3, false);
      } else {
        this.addDenseBush(44 * T + 16, r * T + 10, r % 2, false);
      }
    }
    for (let c = 2; c < this.cols - 2; c += 2) {
      // Leave South Square avenue (cols 12..17) AND Southern river outflow (cols 41..47) completely open
      if ((c >= 12 && c <= 17) || (c >= 41 && c <= 47)) continue;
      this.addTree(c * T, 31 * T + 8, c % 3, false, c % 4 === 0 ? 'oak' : 'pine');
      if (c % 4 === 0) this.addDenseBush(c * T + 6, 30 * T + 14, c % 2, false);
    }
    // Peaceful river-overlook stone bench on the dry western bank beside the wooden bridge
    this.props.push({
      id: 'stone-bench-river-overlook',
      kind: 'stone-bench',
      x: 39 * T + 10,
      y: 23 * T,
      w: 52,
      h: 24,
      sortY: 23 * T + 20,
    });
    this.colliders.push({ x: 39 * T + 14, y: 23 * T + 10, w: 44, h: 10 });
    // Visible wooden end-rail fencing capping the far east end of the river bridge (col 46.6, rows 24..25)
    this.props.push(
      {
        id: 'ch-bridge-end-rail-n',
        kind: 'urban-wood-fence',
        x: 46 * T + 14,
        y: 23 * T + 26,
        w: 36,
        h: 32,
        sortY: 24 * T + 24,
      },
      {
        id: 'ch-bridge-end-rail-s',
        kind: 'urban-wood-fence',
        x: 46 * T + 14,
        y: 24 * T + 24,
        w: 36,
        h: 32,
        sortY: 25 * T + 22,
      }
    );
    // Riverbank ornamental stones & reeds framing the stream entry/bend
    this.addMountainRock(43 * T + 10, 14 * T + 26, 1, false);
    this.addDenseBush(37 * T + 8, 16 * T + 10, 0, false);
    this.addDenseBush(37 * T + 8, 26 * T + 16, 1, false);
    // Serene garden trees inside expanded east & south lawns (clear of Museum facade & river!)
    for (const [tc, tr] of [
      [32, 7],
      [9, 27],
      [23, 28],
      [35, 28],
    ]) {
      this.addTree(tc * T, tr * T, (tc + tr) % 3, false, (tc + tr) % 2 === 0 ? 'oak' : 'pine');
    }

    // ===== Bloco 4: Casa da Família Alencar (Bairro Residencial Norte) & Casa da Família Ferraz (Estrada da Pedreira) =====
    // 1) Casa da Família Alencar — Bairro Residencial Norte (cols 4.5..9.5, rows 18..22.1)
    this.fillRectTiles(4, 21, 10, 3, TileType.Cobblestone);
    const alenX = 4.5 * T;
    const alenY = 18 * T;
    const alenW = 5 * T;
    const alenH = 4.1 * T;
    this.props.push({
      id: 'building-casa-alencar',
      kind: 'casa-alencar',
      x: alenX,
      y: alenY,
      w: alenW,
      h: alenH,
      sortY: alenY + alenH - 4,
    });
    this.colliders.push({ x: alenX + 10, y: alenY + 58, w: alenW - 20, h: alenH - 62 });
    this.doors.push({
      id: 'door-casa-alencar',
      targetMap: 'interior_casa_alencar',
      x: 7 * T,
      y: 22.3 * T,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_casa_alencar.names,
    });
    this.lights.push({
      x: alenX + alenW * 0.5,
      y: alenY + alenH - 14,
      radius: 86,
      color: 'lamp',
      intensity: 0.68,
      flickerSpeed: 1.9,
      phase: 0.5,
      nightOnly: true,
    });

    // 2) Casa da Família Ferraz — Estrada da Pedreira (cols 39.2..44.2, rows 4.6..8.7)
    this.fillRectTiles(38, 8, 7, 3, TileType.Cobblestone);
    const ferrX = 39.2 * T;
    const ferrY = 4.6 * T;
    const ferrW = 5 * T;
    const ferrH = 4.1 * T;
    this.props.push({
      id: 'building-casa-ferraz',
      kind: 'casa-ferraz',
      x: ferrX,
      y: ferrY,
      w: ferrW,
      h: ferrH,
      sortY: ferrY + ferrH - 4,
    });
    this.colliders.push({ x: ferrX + 10, y: ferrY + 58, w: ferrW - 20, h: ferrH - 62 });
    this.doors.push({
      id: 'door-casa-ferraz',
      targetMap: 'interior_casa_ferraz',
      x: 41.7 * T,
      y: 8.8 * T,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_casa_ferraz.names,
    });
    this.lights.push({
      x: ferrX + ferrW * 0.5,
      y: ferrY + ferrH - 14,
      radius: 86,
      color: 'lamp',
      intensity: 0.66,
      flickerSpeed: 2.1,
      phase: 1.3,
      nightOnly: true,
    });

    // Outdoor Alencar & Ferraz Family Residents
    this.addNpcEntity(
      'npc-otavio-church',
      'otavio_alencar',
      'otavio_alencar',
      'npcOtavioName',
      'npcOtavioTitle',
      9.2 * T,
      23.2 * T,
      {
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 6.5 * T, y: 23.2 * T },
          { x: 11.8 * T, y: 23.2 * T },
        ],
      }
    );
    this.addNpcEntity(
      'npc-cecilia-church',
      'cecilia_alencar',
      'cecilia_alencar',
      'npcCeciliaName',
      'npcCeciliaTitle',
      10.8 * T,
      22.6 * T,
      {
        patrolSpeed: 21,
        patrolWaypoints: [
          { x: 10.8 * T, y: 22.6 * T },
          { x: 13.6 * T, y: 18.6 * T },
        ],
      }
    );
    this.addNpcEntity(
      'npc-tereza-church',
      'tereza_ferraz',
      'tereza_ferraz',
      'npcTerezaName',
      'npcTerezaTitle',
      38.5 * T,
      9.6 * T,
      {
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 37.2 * T, y: 9.6 * T },
          { x: 42.5 * T, y: 9.8 * T },
        ],
      }
    );
    this.addNpcEntity(
      'npc-bia-church',
      'bia_ferraz',
      'bia_ferraz',
      'npcBiaName',
      'npcBiaTitle',
      36.2 * T,
      11.5 * T,
      {
        patrolSpeed: 27,
        patrolWaypoints: [
          { x: 35.5 * T, y: 11.5 * T },
          { x: 40.5 * T, y: 11.5 * T },
          { x: 35.5 * T, y: 15.5 * T },
        ],
      }
    );

    // Continuous civic hedges, stone walls & cypresses sealing all non-exit Church Square borders
    // Leaves ONLY NE Quarry trail (cols 35..38), South Square exit (cols 13..16), East Graveyard exit (rows 11..13), Chapel & Museum open!
    this.sealBorderVisuals(
      'horizontal',
      1.75 * T,
      2.0,
      45.2,
      'civic',
      [
        [9.6, 18.4],
        [22.1, 30.9],
        [34.6, 39.2],
      ],
      'ch-n'
    );
    this.sealBorderVisuals('vertical', 1.55 * T, 2.4, 30.8, 'civic', [], 'ch-w');
    // Only seal dry eastern land north of the river spring (never stamp fences/hedges inside water or across the bridge!)
    this.sealBorderVisuals('vertical', 44.8 * T, 2.4, 15.6, 'civic', [[10.5, 14.3]], 'ch-e');
    // Organic mossy boulder & fern spring-head framing the river source (cols 41..46, rows 15..17) so water never starts flat in grass
    this.addMountainRock(41 * T + 6, 15 * T + 6, 0, false);
    this.addMountainRock(43 * T + 4, 15 * T + 2, 1, false);
    this.addMountainRock(45 * T + 4, 15 * T + 8, 2, false);
    this.addDenseBush(40 * T + 12, 16 * T + 4, 0, false);
    this.addDenseBush(46 * T + 4, 16 * T + 8, 1, false);
    this.sealBorderVisuals(
      'horizontal',
      30.85 * T,
      2.0,
      44.8,
      'civic',
      [
        [12.6, 17.3],
        [41.0, 46.5],
      ],
      'ch-s'
    );

    this.populateChurchAnimals();
    this.populateChurchCitizens();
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
    // Cobblestone road from Square & wide shared promenade linking Academia Ferro & Vigor + Igreja Evangélica
    this.fillRectTiles(0, 9, 10, 3, TileType.Cobblestone);
    this.fillRectTiles(5, 8, 20, 7, TileType.Cobblestone);
    this.fillRectTiles(8, 6, 4, 4, TileType.Cobblestone);
    this.fillRectTiles(19, 6, 4, 4, TileType.Cobblestone);

    // Outer perimeter colliders leaving West exit (rows 9..11) open back to Square
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: 0, w: this.width, h: 3 * T + 12 },
      { x: 0, y: 17 * T, w: this.width, h: 3 * T },
      { x: 26 * T + 12, y: 0, w: 4 * T, h: this.height },
      { x: 0, y: 0, w: 3 * T, h: 9 * T - 2 },
      { x: 0, y: 12 * T + 2, w: 3 * T, h: this.height }
    );
    this.westExitZone = { x: 0, y: 9 * T - 4, w: 24, h: 3 * T + 8 };

    // 1) Academia Ferro & Vigor (west side of sector, gym.png, 192x192)
    const gymX = 6 * T;
    const gymY = 3 * T + 8;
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
    this.colliders.push({ x: gymX + 18, y: gymY + 96, w: gymW - 36, h: 74 });
    this.gymDoorZone = { x: gymX + gymW * 0.5, y: gymY + gymH - 6, radius: 56 };
    this.doors.push({
      id: 'door-gym',
      targetMap: 'interior_gym',
      x: gymX + gymW * 0.5,
      y: gymY + gymH - 6,
      radius: 56,
      names: INTERIOR_DEFINITIONS.interior_gym.names,
    });

    // 2) Nova Igreja Evangélica (east side of same sector, assets/buildings/igreja_evangelica.png)
    const evX = 17 * T;
    const evY = 2 * T + 24;
    const evW = 216;
    const evH = 208;
    this.props.push({
      id: 'evangelical-church-building',
      kind: 'igreja-evangelica',
      x: evX,
      y: evY,
      w: evW,
      h: evH,
      sortY: evY + evH - 18,
    });
    this.colliders.push({ x: evX + 20, y: evY + 104, w: evW - 40, h: 80 });
    this.doors.push({
      id: 'door-evangelical-church',
      targetMap: 'interior_evangelical_church',
      x: evX + evW * 0.5,
      y: evY + evH - 6,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_evangelical_church.names,
    });

    // Warm wrought-iron courtyard street lamps flanking both buildings
    this.addIronLamp(5, 9, 0);
    this.addIronLamp(14, 9, 1);
    this.addIronLamp(24, 9, 2);
    this.addIronLamp(14, 14, 3);
    this.lights.push(
      {
        x: gymX + gymW * 0.5,
        y: gymY + gymH - 26,
        radius: 96,
        color: 'lamp',
        intensity: 0.68,
        flickerSpeed: 2.3,
        phase: 0.7,
      },
      {
        x: evX + evW * 0.5,
        y: evY + evH - 26,
        radius: 112,
        color: 'lamp',
        intensity: 0.74,
        flickerSpeed: 1.8,
        phase: 1.4,
      }
    );

    // ===== Bloco 4: Casa da Família Nogueira — Alameda das Lanternas (próximo à Igreja Evangélica) =====
    this.fillRectTiles(17, 15, 7, 3, TileType.Cobblestone);
    const nogX = 18 * T;
    const nogY = 11.8 * T;
    const nogW = 5 * T;
    const nogH = 4.0 * T;
    this.props.push({
      id: 'building-casa-nogueira',
      kind: 'casa-nogueira',
      x: nogX,
      y: nogY,
      w: nogW,
      h: nogH,
      sortY: nogY + nogH - 4,
    });
    this.colliders.push({ x: nogX + 10, y: nogY + 58, w: nogW - 20, h: nogH - 62 });
    this.doors.push({
      id: 'door-casa-nogueira',
      targetMap: 'interior_casa_nogueira',
      x: 20.5 * T,
      y: 15.9 * T,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_casa_nogueira.names,
    });
    this.lights.push({
      x: nogX + nogW * 0.5,
      y: nogY + nogH - 14,
      radius: 88,
      color: 'lamp',
      intensity: 0.7,
      flickerSpeed: 1.9,
      phase: 1.1,
      nightOnly: true,
    });

    // Nogueira Family Outdoor Residents along Alameda das Lanternas
    this.addNpcEntity(
      'npc-ester-gym',
      'ester_nogueira',
      'ester_nogueira',
      'npcEsterName',
      'npcEsterTitle',
      15.5 * T,
      11.6 * T,
      {
        patrolSpeed: 22,
        patrolWaypoints: [
          { x: 14.2 * T, y: 11.6 * T },
          { x: 16.5 * T, y: 15.2 * T },
          { x: 10.5 * T, y: 13.5 * T },
        ],
      }
    );
    this.addNpcEntity(
      'npc-gabriel-gym',
      'gabriel_nogueira',
      'gabriel_nogueira',
      'npcGabrielName',
      'npcGabrielTitle',
      13.2 * T,
      10.2 * T,
      {
        patrolSpeed: 23,
        patrolWaypoints: [
          { x: 12.2 * T, y: 10.2 * T },
          { x: 16.4 * T, y: 10.2 * T },
          { x: 16.4 * T, y: 13.8 * T },
        ],
      }
    );

    // Organic Mountain Rocks, Dense Bushes & Oaks/Pines sealing the sector cleanly
    this.addGatePost(3, 8);
    this.addGatePost(3, 12);
    for (let c = 2; c <= 26; c += 3) {
      this.addMountainRock(c * T, 2 * T - 4, c % 3, false);
      if (c < 17 || c > 23) {
        this.addDenseBush(c * T + 8, 16 * T + 20, c % 2, false);
      }
    }
    for (const c of [3, 14, 26]) {
      this.addTree(c * T, 1 * T + 12, c % 3, false, c % 2 === 0 ? 'oak' : 'pine');
    }
    for (const r of [4, 7, 10, 13, 16]) {
      this.addTree(27 * T + 4, r * T, r % 3, false, r % 2 === 0 ? 'oak' : 'pine');
      this.addDenseBush(26 * T + 8, r * T + 10, r % 2, false);
    }
    for (const r of [4, 6, 13, 16]) {
      this.addTree(0 * T + 14, r * T, (r + 1) % 3, false, 'pine');
      this.addDenseBush(2 * T + 2, r * T + 12, r % 2, false);
    }
    for (const c of [4, 8, 12, 16, 20, 24]) {
      this.addTree(c * T, 17 * T + 12, c % 3, false, c % 2 === 0 ? 'pine' : 'oak');
    }
    // Continuous civic hedges, stone walls & fences sealing all non-exit Gym/Evangelical Church borders
    this.sealBorderVisuals(
      'horizontal',
      2.65 * T,
      2.6,
      26.2,
      'civic',
      [
        [5.6, 12.4],
        [16.6, 24.1],
      ],
      'gym-n'
    );
    this.sealBorderVisuals('vertical', 2.25 * T, 3.2, 16.8, 'civic', [[8.5, 12.3]], 'gym-w');
    this.sealBorderVisuals('vertical', 25.9 * T, 3.2, 16.8, 'civic', [], 'gym-e');
    this.sealBorderVisuals('horizontal', 16.65 * T, 2.6, 26.0, 'civic', [], 'gym-s');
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

    // Cobblestone road entering from Square (cols 13..16, rows 0..3)
    this.fillRectTiles(13, 0, 4, 4, TileType.Cobblestone);
    // Golden textured beach sand sweeping smoothly across expanded 48-col coast (cols 2..45, rows 4..13)
    this.fillRectTiles(2, 4, 44, 10, TileType.Sand);
    // Detailed weathered timber boardwalk along the central & expanded east shore (rows 11..13)
    this.fillRectTiles(4, 11, 39, 3, TileType.WoodFloor);
    // Wide 3-depth-band misty coastal ocean water filling rows 14..33 across full 48 columns
    this.fillRectTiles(0, 14, this.cols, this.rows - 14, TileType.Water);
    // Stage 2C: Wide navigable river mouth pouring down the east shore into the sea (cols 42..46, rows 0..14)
    this.fillRectTiles(42, 0, 5, 14, TileType.Water);
    // Transparent wooden footbridge approaches on west/east banks only — river flows uninterrupted under bridge arch!
    this.fillRectTiles(41, 7, 1, 3, TileType.WoodFloor);
    this.fillRectTiles(47, 7, 1, 3, TileType.WoodFloor);
    this.bridgeZones.push({ x: 42 * T - 4, y: 7 * T + 16, w: 6 * T + 4, h: 40 });
    // Main central fishing pier jetty (cols 12..17, rows 14..16)
    this.fillRectTiles(12, 14, 6, 3, TileType.WoodFloor);
    // Western fishing jetty (cols 5..7, rows 14..15)
    this.fillRectTiles(5, 14, 3, 2, TileType.WoodFloor);
    // Abandoned eastern jetty (cols 22..26, rows 14..15) — Card #09 hides at the east tip!
    this.fillRectTiles(22, 14, 5, 2, TileType.WoodFloor);
    // Far-east Sunset Lookout Pier (cols 35..40, rows 14..17) leading to Mist Island Boat!
    this.fillRectTiles(35, 14, 6, 4, TileType.WoodFloor);
    // Wooden boat piers at the river mouth & main coastal sea pier
    this.boatPiers.push(
      {
        id: 'beach-river-pier',
        x: 41 * T + 8,
        y: 12 * T + 8,
        waterX: 44 * T,
        waterY: 12 * T + 8,
        landX: 39 * T + 16,
        landY: 12 * T + 8,
        label: { 'pt-BR': 'Cais da Foz do Rio', en: 'River Mouth Pier' },
      },
      {
        id: 'beach-sea-pier',
        x: 15 * T,
        y: 16 * T + 12,
        waterX: 15 * T,
        waterY: 18 * T + 8,
        landX: 15 * T,
        landY: 15 * T,
        label: { 'pt-BR': 'Píer do Cais do Sul', en: 'Southern Sea Pier' },
      }
    );

    // Colliders leaving North exit (cols 13..16) & East Swamp bridge wooden planks strictly open!
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: 0, w: 13 * T - 2, h: 3 * T + 12 },
      { x: 17 * T + 2, y: 0, w: this.width, h: 3 * T + 12 },
      { x: 0, y: 0, w: 3 * T, h: this.height },
      // East river mouth & strict wooden bridge handrail colliders (walkable planks y: 252..280)
      { x: 42 * T - 4, y: 0, w: 6 * T + 4, h: 7 * T + 16 },
      { x: 42 * T - 4, y: 8 * T + 24, w: 6 * T + 4, h: 14 * T - (8 * T + 24) },
      // Water edge colliders flanking the four jetties
      { x: 0, y: 14 * T - 2, w: 5 * T, h: 20 * T },
      { x: 5 * T, y: 16 * T - 4, w: 3 * T, h: 18 * T },
      { x: 8 * T, y: 14 * T - 2, w: 4 * T, h: 20 * T },
      { x: 12 * T, y: 17 * T - 4, w: 6 * T, h: 17 * T },
      { x: 18 * T, y: 14 * T - 2, w: 4 * T, h: 20 * T },
      { x: 22 * T, y: 16 * T - 4, w: 5 * T, h: 18 * T },
      { x: 27 * T, y: 14 * T - 2, w: 8 * T, h: 20 * T },
      { x: 35 * T, y: 18 * T - 4, w: 6 * T, h: 16 * T },
      { x: 41 * T, y: 14 * T - 2, w: 7 * T, h: 20 * T }
    );
    this.northExitZone = { x: 13 * T, y: 0, w: 4 * T, h: 28 };
    this.eastExitZone = { x: this.width - 26, y: 7 * T - 4, w: 26, h: 3 * T + 8 };

    // Fishable pier edge zones
    this.fishingZones.push(
      {
        x: 11 * T + 16,
        y: 15 * T,
        w: 7 * T,
        h: 2 * T + 12,
        waterX: 15 * T,
        waterY: 17 * T + 22,
        isGhostShipSpot: true,
      },
      {
        x: 3 * T,
        y: 12 * T + 12,
        w: 9 * T,
        h: 4 * T,
        waterX: 6 * T + 16,
        waterY: 16 * T + 24,
      },
      {
        x: 18 * T,
        y: 12 * T + 12,
        w: 10 * T,
        h: 4 * T,
        waterX: 24 * T,
        waterY: 16 * T + 24,
      },
      {
        x: 34 * T,
        y: 15 * T,
        w: 8 * T,
        h: 3 * T + 12,
        waterX: 38 * T,
        waterY: 18 * T + 24,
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
    this.colliders.push({ x: shX + 6, y: shY + 34, w: 100, h: 30 });
    this.doors.push({
      id: 'door-beach',
      targetMap: 'interior_beach',
      x: shX + 56,
      y: shY + 72,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_beach.names,
    });

    // Pier wooden bollards along the expanded boardwalk
    for (const col of [4, 11, 18, 21, 26, 31, 34, 41]) {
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

    // Expansion Blockade #3: Mist Island Boat & Pier Signpost at the Far-East Lookout Pier
    const boatX = 38 * T + 10;
    const boatY = 16 * T + 2;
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

    // Coastal Iron Lamps (poste_lampiao.png)
    this.addIronLamp(5, 10, 0);
    this.addIronLamp(12, 10, 1);
    this.addIronLamp(17, 10, 2);
    this.addIronLamp(24, 10, 3);
    this.addIronLamp(33, 10, 4);
    this.addIronLamp(41, 10, 5);

    // Mateus das Docas tends the Mist Pier outside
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

    // Organic Coastal Mountain Boulders, Bushes & Pines sealing North, West & East (ZERO gray walls!)
    for (let c = 0; c < this.cols; c += 3) {
      if (c >= 12 && c <= 17) continue;
      this.addMountainRock(c * T - 4, 2 * T + 2, c % 3, false);
    }
    for (let c = 1; c < this.cols - 1; c += 3) {
      if (c >= 12 && c <= 17) continue;
      this.addTree(c * T, 1 * T + 8, c % 3, false, 'pine');
      if (c % 2 === 0) this.addDenseBush(c * T + 10, 3 * T + 6, c % 2, false);
    }
    for (const r of [4, 7, 10, 12]) {
      this.addMountainRock(0 * T + 6, r * T, r % 3, false);
      this.addTree(1 * T + 8, r * T, r % 3, false, 'pine');
    }
    // ===== Bloco 4: Casa da Família Moreira — Vila do Cais / Praia =====
    this.fillRectTiles(20, 8, 7, 4, TileType.Cobblestone);
    const morX = 21 * T;
    const morY = 4.8 * T;
    const morW = 5 * T;
    const morH = 4.1 * T;
    this.props.push({
      id: 'building-casa-moreira',
      kind: 'casa-moreira',
      x: morX,
      y: morY,
      w: morW,
      h: morH,
      sortY: morY + morH - 4,
    });
    this.colliders.push({ x: morX + 10, y: morY + 58, w: morW - 20, h: morH - 62 });
    this.doors.push({
      id: 'door-casa-moreira',
      targetMap: 'interior_casa_moreira',
      x: 23.5 * T,
      y: 9.0 * T,
      radius: 58,
      names: INTERIOR_DEFINITIONS.interior_casa_moreira.names,
    });
    this.lights.push({
      x: morX + morW * 0.5,
      y: morY + morH - 14,
      radius: 86,
      color: 'lamp',
      intensity: 0.68,
      flickerSpeed: 2.0,
      phase: 1.7,
      nightOnly: true,
    });

    // Moreira Family Outdoor Residents along Vila do Cais / Beach
    this.addNpcEntity(
      'npc-raimundo-beach',
      'raimundo_moreira',
      'raimundo_moreira',
      'npcRaimundoName',
      'npcRaimundoTitle',
      22.5 * T,
      12.4 * T,
      {
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 20.5 * T, y: 12.4 * T },
          { x: 26.5 * T, y: 12.4 * T },
        ],
      }
    );
    this.addNpcEntity(
      'npc-lucia-beach',
      'lucia_moreira',
      'lucia_moreira',
      'npcLuciaName',
      'npcLuciaTitle',
      25.5 * T,
      9.8 * T,
      {
        patrolSpeed: 20,
        patrolWaypoints: [
          { x: 21.5 * T, y: 10.2 * T },
          { x: 27.2 * T, y: 10.2 * T },
        ],
      }
    );
    this.addNpcEntity(
      'npc-taina-beach',
      'taina_moreira',
      'taina_moreira',
      'npcTainaName',
      'npcTainaTitle',
      17.5 * T,
      9.6 * T,
      {
        patrolSpeed: 24,
        patrolWaypoints: [
          { x: 16.5 * T, y: 9.6 * T },
          { x: 22.0 * T, y: 11.2 * T },
          { x: 30.5 * T, y: 11.2 * T },
        ],
      }
    );

    // Scenic coastal choppable pines, apple trees & sand-dune bushes along the wide beach
    this.addTree(18 * T + 4, 5 * T + 4, 0, true, 'pinecone');
    this.addTree(28 * T + 8, 5 * T + 6, 1, true, 'apple');
    this.addTree(34 * T + 6, 4 * T + 12, 2, true, 'pine');
    this.addTree(39 * T + 6, 5 * T + 4, 0, true, 'pinecone');
    this.addRock(30 * T + 10, 6 * T + 8, 0, false);
    this.addDenseBush(37 * T + 6, 5 * T + 14, 1, false);
    this.addRock(40 * T + 4, 11 * T + 10, 1, false);

    // Continuous coastal fences, rocks & dunes sealing North & West Beach borders (leaving cols 13..16 open)
    this.sealBorderVisuals('horizontal', 2.65 * T, 2.6, 41.2, 'rural', [[12.6, 17.3]], 'beach-n');
    this.sealBorderVisuals('vertical', 2.25 * T, 3.2, 13.4, 'rural', [], 'beach-w');

    this.populateBeachAnimals();
    this.populateBeachCitizens();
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

    // Mossy forest trails, central Menhir clearing & expanded 48x34 deep glades
    this.fillRectTiles(13, 13, 4, 21, TileType.GrassWild);
    this.fillRectTiles(10, 6, 11, 8, TileType.Grass);
    this.fillRectTiles(4, 7, 7, 4, TileType.GrassWild);
    this.fillRectTiles(20, 7, 22, 6, TileType.GrassWild);
    this.fillRectTiles(24, 12, 18, 14, TileType.Grass);
    this.fillRectTiles(6, 18, 18, 9, TileType.GrassWild);

    // Stage 2C: Continuous flowing East River channel from north edge to south edge (no flat cutoff!)
    this.fillRectTiles(40, 0, 5, 34, TileType.Water);
    this.boatPiers.push({
      id: 'woods-river-pier',
      x: 39 * T + 12,
      y: 12 * T,
      waterX: 42 * T + 8,
      waterY: 12 * T,
      landX: 38 * T,
      landY: 12 * T,
      label: { 'pt-BR': 'Píer do Bosque', en: 'Whispering Woods Pier' },
    });

    // Mossy stone avenue heading North to the Sealed Ancient Gate (cols 13..16, rows 2..6)
    this.fillRectTiles(13, 2, 4, 4, TileType.Cobblestone);
    // Continuous dirt trails aligning seamlessly with Farm's north trail (cols 13..16) & Waterfall's east trail (rows 14..16)
    this.fillRectTiles(13, 25, 4, 9, TileType.DirtTrail);
    this.fillRectTiles(0, 14, 8, 3, TileType.DirtTrail);

    // World & forest perimeter colliders leaving South exit (cols 13..16) & West Waterfall exit (rows 14..16) open
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: 0, w: 13 * T - 2, h: 3 * T },
      { x: 17 * T + 2, y: 0, w: this.width - (17 * T + 2), h: 3 * T },
      { x: 0, y: 0, w: 2 * T + 10, h: 14 * T - 2 },
      { x: 0, y: 17 * T + 2, w: 2 * T + 10, h: this.height - (17 * T + 2) },
      { x: 45 * T + 14, y: 0, w: 3 * T, h: this.height },
      { x: 0, y: 31 * T + 4, w: 13 * T - 2, h: 3 * T },
      { x: 17 * T + 2, y: 31 * T + 4, w: this.width, h: 3 * T },
      // Continuous east river collider along entire channel
      { x: 40 * T, y: 0, w: 5 * T, h: this.height }
    );
    this.southExitZone = { x: 13 * T, y: this.height - 28, w: 4 * T, h: 28 };
    this.westExitZone = { x: 0, y: 14 * T - 4, w: 26, h: 3 * T + 8 };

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
    this.colliders.push({ x: gTreeX + 18, y: gTreeY + 44, w: 28, h: 16 });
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
    this.colliders.push({ x: silasX + 8, y: silasY + 46, w: 96, h: 40 });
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

    // Dense reachable choppable Oaks, Mossy Pines, Pinecones & Apple Trees across expanded 48x34 Whispering Woods
    this.addTree(7 * T + 8, 5 * T + 14, 1, true, 'pinecone');
    this.addTree(6 * T + 12, 13 * T + 8, 0, true, 'apple');
    this.addTree(10 * T + 16, 15 * T + 2, 1, true, 'pine');
    this.addTree(17 * T + 10, 4 * T + 10, 0, true, 'oak');
    this.addTree(24 * T + 12, 9 * T + 16, 1, true, 'pinecone');
    this.addTree(22 * T + 18, 14 * T + 8, 0, true, 'apple');
    this.addTree(29 * T + 8, 7 * T + 10, 1, true, 'pine');
    this.addTree(34 * T + 10, 10 * T + 12, 0, true, 'oak');
    this.addTree(27 * T + 12, 22 * T + 8, 1, true, 'pinecone');
    this.addTree(9 * T + 10, 23 * T + 12, 0, true, 'apple');
    this.addTree(33 * T + 14, 26 * T + 8, 1, true, 'pine');
    this.addTree(5 * T + 8, 20 * T + 12, 2, true, 'pinecone');
    this.addTree(18 * T + 10, 25 * T + 10, 0, true, 'oak');
    this.addTree(23 * T + 6, 27 * T + 6, 1, true, 'apple');
    this.addTree(36 * T + 10, 15 * T + 8, 2, true, 'pinecone');
    this.addTree(37 * T + 8, 22 * T + 12, 0, true, 'oak');
    this.addTree(35 * T + 12, 6 * T + 8, 1, true, 'apple');
    this.addTree(12 * T + 8, 28 * T + 6, 2, true, 'pine');

    // Reachable harvestable Wild Berry Bushes across Whispering Woods
    this.addDenseBush(8 * T + 6, 10 * T + 8, 0, true, true);
    this.addDenseBush(19 * T + 12, 12 * T + 10, 1, true, true);
    this.addDenseBush(26 * T + 6, 16 * T + 8, 0, true, true);
    this.addDenseBush(14 * T + 8, 22 * T + 10, 1, true, true);
    this.addDenseBush(31 * T + 10, 19 * T + 8, 0, true, true);

    // Organic Mountain Rocks, Dense Bushes & Ancient Pines sealing all edges (ZERO gray walls!)
    for (let c = 1; c < this.cols - 1; c += 3) {
      if ((c >= 12 && c <= 17) || (c >= 19 && c <= 24)) continue;
      this.addMountainRock(c * T - 6, 1 * T + 10, c % 3, false);
    }
    for (let c = 1; c < this.cols - 1; c += 2) {
      if ((c >= 12 && c <= 17) || (c >= 19 && c <= 25)) continue;
      this.addTree(c * T, 1 * T + 4, c % 3, false, 'pine');
    }
    for (let r = 3; r <= 30; r += 2) {
      if (r < 13 || r > 17) {
        this.addTree(0 * T + 6, r * T, r % 3, false, 'pine');
        this.addTree(1 * T + 10, r * T + 12, (r + 1) % 3, false, 'oak');
        if (r % 4 === 0) this.addDenseBush(2 * T, r * T + 10, r % 2, false);
      }
      this.addTree(45 * T + 16, r * T, (r + 1) % 3, false, 'pine');
      this.addTree(46 * T + 12, r * T + 12, r % 3, false, 'oak');
      if (r % 4 === 2) this.addMountainRock(44 * T + 12, r * T + 4, r % 3, false);
    }
    for (let c = 1; c < this.cols - 1; c += 2) {
      if (c >= 12 && c <= 17) continue;
      this.addTree(c * T, 31 * T + 6, c % 3, false, c % 4 === 0 ? 'oak' : 'pine');
      if (c % 4 === 1) this.addDenseBush(c * T + 4, 30 * T + 12, c % 2, false);
    }

    // Continuous woodland rocks, bushes & pines sealing all non-exit Whispering Woods borders
    // (narrow skip behind Silas's roof so zero invisible wall gap exists flanking his cottage!)
    this.sealBorderVisuals(
      'horizontal',
      2.35 * T,
      2.0,
      39.6,
      'rural',
      [
        [12.4, 17.4],
        [20.4, 23.6],
      ],
      'woods-n'
    );
    this.sealBorderVisuals('vertical', 1.65 * T, 3.0, 30.6, 'rural', [[13.5, 17.3]], 'woods-w');
    this.sealBorderVisuals('vertical', 45.0 * T, 2.6, 30.6, 'rural', [], 'woods-e');
    this.sealBorderVisuals('horizontal', 30.75 * T, 2.0, 39.6, 'rural', [[12.6, 17.3]], 'woods-s');
    // Natural rocky cliff & pine framing at the north & south mouths of the East River (cols 39..45)
    this.addMountainRock(39 * T + 4, 1 * T + 6, 0, false);
    this.addMountainRock(44 * T + 14, 1 * T + 8, 2, false);
    this.addMountainRock(39 * T + 4, 31 * T + 2, 1, false);
    this.addMountainRock(44 * T + 14, 31 * T + 4, 0, false);

    // Spawn daily forageable nodes & wildlife (Woodland Rabbits + Mist Deer)
    this.respawnWoodsForage();
    this.populateWoodsAnimals();
  }

  /**
   * Stage 11B-3 / Item 6: Cemitério Antigo & Cripta de Alistair ("Ancient Graveyard") — 30x20 tiles
   * Cozy-gothic sanctuary accessible east from Church Square:
   * - Unbroken continuous stone avenue from West iron archway straight to Alistair's Crypt + branch walkways
   * - Low wrought-iron perimeter fence & mossy stone wall (zero invisible walls)
   * - 8 varied weathered tombstones in tidy rows (read bilingual epitaphs + restorable for rewards)
   * - Gnarled corner trees, flickering iron lanterns, flying crows, night flowers & ancient bone relics
   */
  private buildGraveyard(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DarkForestFloor);

    // Solemn wild-grass burial lawns flanking the central stone avenue
    this.fillRectTiles(4, 5, 22, 11, TileType.GrassWild);
    // Unbroken continuous cobblestone main avenue from West Gate (cols 0..16, rows 9..11)
    this.fillRectTiles(0, 9, 17, 3, TileType.Cobblestone);
    // Unbroken central cobblestone promenade leading North straight into Alistair's Crypt (cols 13..16, rows 6..16)
    this.fillRectTiles(13, 6, 4, 11, TileType.Cobblestone);
    // Tidy lateral stone walkway spurs serving North & South tombstone rows (keeping all burial rows legible & navigable)
    this.fillRectTiles(5, 8, 20, 1, TileType.Cobblestone);
    this.fillRectTiles(5, 14, 20, 1, TileType.Cobblestone);
    // Cobblestone terrace directly beneath Alistair's Crypt entrance
    this.fillRectTiles(12, 5, 6, 2, TileType.Cobblestone);

    // Perimeter colliders aligned 1:1 with the wrought-iron perimeter fence & mossy stone wall (leaving West gate rows 9..11 open)
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      { x: 0, y: 0, w: this.width, h: 2 * T + 8 },
      { x: 0, y: 17 * T + 8, w: this.width, h: 3 * T },
      { x: 27 * T + 8, y: 0, w: 3 * T, h: this.height },
      { x: 0, y: 0, w: 2 * T, h: 9 * T - 2 },
      { x: 0, y: 12 * T + 2, w: 2 * T, h: this.height - (12 * T + 2) }
    );
    this.westExitZone = { x: 0, y: 9 * T - 4, w: 26, h: 3 * T + 8 };

    // Ornate open wrought-iron archway gate welcoming visitors at West Entrance (col 2, rows 9..11)
    this.props.push({
      id: 'graveyard-west-iron-gate',
      kind: 'graveyard-iron-gate',
      x: 2 * T - 6,
      y: 8 * T + 12,
      w: 24,
      h: 3 * T + 22,
      sortY: 12 * T + 4,
    });

    // Low wrought-iron fence & stone-plinth perimeter lining North, South, East & West boundaries
    for (let c = 2; c <= 26; c += 2) {
      if (c >= 11 && c <= 17) continue; // Alistair's Crypt occupies North Center
      this.props.push({
        id: `grave-fence-n-${c}`,
        kind: 'graveyard-iron-fence',
        x: c * T,
        y: 2 * T - 10,
        w: 2 * T,
        h: 26,
        sortY: 2 * T + 12,
        variant: 0, // horizontal
      });
    }
    for (let c = 2; c <= 26; c += 2) {
      this.props.push({
        id: `grave-fence-s-${c}`,
        kind: 'graveyard-iron-fence',
        x: c * T,
        y: 17 * T - 4,
        w: 2 * T,
        h: 26,
        sortY: 17 * T + 16,
        variant: 0, // horizontal
      });
    }
    for (let r = 3; r <= 16; r += 2) {
      this.props.push({
        id: `grave-fence-e-${r}`,
        kind: 'graveyard-iron-fence',
        x: 27 * T + 2,
        y: r * T,
        w: 18,
        h: 2 * T,
        sortY: (r + 2) * T - 4,
        variant: 1, // vertical
      });
      if (r < 8 || r > 11) {
        this.props.push({
          id: `grave-fence-w-${r}`,
          kind: 'graveyard-iron-fence',
          x: 2 * T - 10,
          y: r * T,
          w: 18,
          h: 2 * T,
          sortY: (r + 2) * T - 4,
          variant: 1, // vertical
        });
      }
    }

    // Alistair's Crypt (cripta_alistair.png) — North Center Hero Landmark with atmospheric lighting
    const cryptX = 12 * T;
    const cryptY = 2 * T + 2;
    const cryptW = 6 * T;
    const cryptH = 4 * T + 8;
    this.props.push({
      id: 'graveyard-crypt-alistair',
      kind: 'cripta-alistair',
      x: cryptX,
      y: cryptY,
      w: cryptW,
      h: cryptH,
      sortY: cryptY + cryptH - 4,
    });
    this.colliders.push({ x: cryptX + 12, y: cryptY + 64, w: cryptW - 24, h: cryptH - 70 });
    this.cryptZone = { x: cryptX + cryptW * 0.5, y: cryptY + cryptH + 10, radius: 66 };
    this.lights.push(
      {
        x: cryptX + cryptW * 0.5,
        y: cryptY + cryptH - 14,
        radius: 132,
        color: 'rune',
        intensity: 0.78,
        flickerSpeed: 1.9,
        phase: 0.5,
      },
      {
        x: cryptX + 26,
        y: cryptY + cryptH - 18,
        radius: 76,
        color: 'lamp',
        intensity: 0.54,
        flickerSpeed: 3.1,
        phase: 1.4,
      },
      {
        x: cryptX + cryptW - 26,
        y: cryptY + cryptH - 18,
        radius: 76,
        color: 'lamp',
        intensity: 0.54,
        flickerSpeed: 2.9,
        phase: 2.6,
      }
    );

    // 8 Varied Weathered Tombstones in Two Tidy Rows (read bilingual epitaphs + restorable with 1 Stone + 1 Flower!)
    // Carefully positioned to keep all 4 Graveyard Card pickup tiles ((9,10), (18,8), (14,15), (22,14)) 100% clear!
    const tombCoords: Array<[string, number, number, number]> = [
      ['tomb_1', 6, 6, 0],
      ['tomb_2', 9, 6, 1],
      ['tomb_3', 20, 6, 2],
      ['tomb_4', 23, 6, 3],
      ['tomb_5', 6, 12, 3],
      ['tomb_6', 9, 12, 0],
      ['tomb_7', 20, 12, 1],
      ['tomb_8', 23, 12, 2],
    ];
    this.tombstoneZones = [];
    for (const [id, col, row, variant] of tombCoords) {
      const tx = col * T;
      const ty = row * T;
      const prop: WorldProp = {
        id: `prop-${id}`,
        kind: 'lapide-quebrada',
        x: tx,
        y: ty,
        w: 44,
        h: 48,
        sortY: ty + 42,
        variant,
        restored: false,
      };
      this.props.push(prop);
      this.colliders.push({ x: tx + 10, y: ty + 24, w: 24, h: 18 });
      this.tombstoneZones.push({
        id,
        x: tx + 22,
        y: ty + 38,
        radius: 52,
        propRef: prop,
      });
    }

    // 4 Gnarled Gothic Corner Trees (grounded base contact shadows, tucked out of walkways)
    const gnarledSpots: Array<[number, number]> = [
      [3 * T + 6, 3 * T + 2],
      [24 * T + 10, 3 * T + 2],
      [3 * T + 6, 14 * T + 18],
      [24 * T + 10, 14 * T + 18],
    ];
    gnarledSpots.forEach(([gx, gy], idx) => {
      this.props.push({
        id: `graveyard-gnarled-${idx}`,
        kind: 'gnarled-tree',
        x: gx,
        y: gy,
        w: 62,
        h: 74,
        sortY: gy + 60,
        variant: idx % 2,
      });
      this.colliders.push({ x: gx + 18, y: gy + 44, w: 26, h: 16 });
    });

    // Flickering Wrought-Iron Lanterns lining the West Gate, Alistair's Crypt & South Promenade
    this.addIronLamp(3, 8, 0);
    this.addIronLamp(3, 12, 1);
    this.addIronLamp(11, 7, 2);
    this.addIronLamp(18, 7, 3);
    this.addIronLamp(11, 13, 4);
    this.addIronLamp(18, 13, 5);

    // Outer cypress/pine backdrop behind the wrought-iron perimeter fence
    for (let c = 1; c < this.cols - 1; c += 3) {
      if (c >= 11 && c <= 19) continue;
      this.addTree(c * T, 0 * T + 16, c % 3, false, 'cypress');
      this.addTree(c * T, 17 * T + 12, (c + 1) % 3, false, 'pine');
    }
    for (let r = 3; r <= 16; r += 3) {
      this.addTree(27 * T + 18, r * T, r % 3, false, 'cypress');
      if (r < 8 || r > 12) this.addTree(0 * T + 2, r * T, r % 3, false, 'cypress');
    }

    // Populate Graveyard atmospheric flying crows, discreet night flowers & ancient bone relics
    this.populateGraveyardAnimals();
    this.respawnDailyFlowers();
    this.respawnGraveyardForage();
  }

  public syncRestoredTombstones(restoredIds: Set<string>): void {
    if (this.id !== 'graveyard') return;
    for (const tz of this.tombstoneZones) {
      tz.propRef.restored = restoredIds.has(tz.id);
    }
  }

  /**
   * Stage 11B-3: Pedreira do Norte ("Northern Quarry") — 30x20 tiles
   * Accessible northeast from Church Square. Safe ore-mining rocks (Stone/Copper/Iron/Gold — ZERO enemies),
   * fishable Alpine Lake, and Capital Stagecoach Stop (estacao_diligencia.png).
   */
  private buildQuarry(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DirtTrail);

    // Crushed stone quarry yard floor (aligned cleanly to cenario_pedreira_hd.jpg — NO pasted blue water rectangle!)
    this.fillRectTiles(5, 8, 22, 10, TileType.Cobblestone);
    this.fillRectTiles(13, 16, 5, 4, TileType.Cobblestone);

    // Solid colliders mapped strictly to outer rock cliffs & quarry boundaries in cenario_pedreira_hd.jpg (30x20 tiles).
    // All mid-yard painted prop colliders (tracks, stone piles, crates, carts) removed so player walks freely along tracks & yard!
    this.colliders.push(
      // Outer world safety bounds
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      // Upper-left rock cliff & crane terrace (trimmed to visible cliff base)
      { x: 0, y: 0, w: 13.0 * T, h: 9.8 * T },
      // Center-north rock cliff wall
      { x: 13.0 * T, y: 0, w: 8.2 * T, h: 8.6 * T },
      // Top frame directly above the real painted mine entrance mouth
      { x: 21.2 * T, y: 0, w: 2.8 * T, h: 7.9 * T },
      // Upper-right rock cliff wall (trimmed so upper-right dirt pocket & rails stay walkable)
      { x: 24.0 * T, y: 0, w: 6.0 * T, h: 9.6 * T },
      // Left lower quarry cliff face
      { x: 0, y: 9.8 * T, w: 5.4 * T, h: 10.2 * T },
      // East cliff wall
      { x: 27.2 * T, y: 0, w: 2.8 * T, h: this.height },
      // South cliff & fence flanking south exit road (cols 13.6..17.6 open)
      { x: 0, y: 18.6 * T, w: 13.6 * T, h: 1.6 * T },
      { x: 17.6 * T, y: 18.6 * T, w: 12.4 * T, h: 1.6 * T }
    );
    this.southExitZone = { x: 13.5 * T, y: this.height - 26, w: 4.2 * T, h: 26 };

    // Real Painted Mine Entrance in cenario_pedreira_hd.jpg (cols 21.3..24.0, rows 6.0..8.8) — NO duplicate fake mine prop!
    this.mineEntranceZone = {
      x: 22.6 * T,
      y: 8.9 * T,
      radius: 58,
    };
    this.lights.push(
      {
        x: 21.4 * T,
        y: 7.4 * T,
        radius: 92,
        color: 'lamp',
        intensity: 0.75,
        flickerSpeed: 3.2,
        phase: 0.6,
      },
      {
        x: 22.6 * T,
        y: 8.4 * T,
        radius: 82,
        color: 'rune',
        intensity: 0.55,
        flickerSpeed: 2.4,
        phase: 1.5,
      }
    );

    // Capital Stagecoach travel stop neatly positioned at the southern quarry road edge (doesn't cover painted cliff)
    this.stagecoachZone = { x: 19.4 * T, y: 17.0 * T, radius: 52 };
    this.addGatePost(19, 16);
    this.addIronLamp(13, 17, 0);
    this.addIronLamp(18, 17, 1);

    this.respawnQuarryRocks();
  }

  public respawnQuarryRocks(): void {
    if (this.id !== 'quarry') return;
    // Clear previously spawned quarry rocks, their colliders, and depleted rubble patches
    for (const p of this.props) {
      if (p.id.startsWith('quarry-ore-') && p.colliderRef) {
        const idx = this.colliders.indexOf(p.colliderRef);
        if (idx !== -1) this.colliders.splice(idx, 1);
      }
    }
    this.props = this.props.filter((p) => !p.id.startsWith('quarry-ore-'));
    this.quarryDepletedPatches = [];

    const T = this.tileSize;
    let oreIdx = 0;

    // 1) 8 hand-painted mineable boulders already visible on the walkable floor of cenario_pedreira_hd.jpg:
    // aligned 1:1 with real solid colliders, golden pickaxe highlight, cracks, and rubble-patch clearing on break
    // (ZERO visual duplication while intact, and they genuinely disappear into rubble when broken!)
    const paintedFloorNodes: Array<{
      col: number;
      row: number;
      w: number;
      h: number;
      oreKind: 'stone' | 'copper' | 'iron' | 'gold' | 'coal' | 'marble';
    }> = [
      // Bright white marble block #1 (lower-right floor)
      { col: 21.1, row: 14.9, w: 38, h: 36, oreKind: 'marble' },
      // Bright white marble block #2 (south-central floor beside south rails)
      { col: 16.65, row: 17.55, w: 36, h: 32, oreKind: 'marble' },
      // Copper-vein boulder #1 (upper-center floor below workbench)
      { col: 17.0, row: 10.9, w: 38, h: 34, oreKind: 'copper' },
      // Copper-vein boulder #2 (center floor left of diagonal track bend)
      { col: 14.15, row: 13.1, w: 38, h: 36, oreKind: 'copper' },
      // Gold/amber ore boulder (southeast floor below gravel pile)
      { col: 22.9, row: 16.2, w: 38, h: 34, oreKind: 'gold' },
      // Black coal cluster #1 (south-central floor)
      { col: 17.9, row: 15.8, w: 38, h: 34, oreKind: 'coal' },
      // Black coal cluster #2 (southwest floor below horizontal rails)
      { col: 9.3, row: 16.9, w: 38, h: 34, oreKind: 'coal' },
      // Grey stone boulder (southeast of rail bend, left of white marble #1)
      { col: 19.1, row: 14.1, w: 34, h: 32, oreKind: 'stone' },
    ];
    for (const node of paintedFloorNodes) {
      const x = Math.round(node.col * T);
      const y = Math.round(node.row * T);
      const colRect: Rect = {
        x: x + 5,
        y: y + Math.round(node.h * 0.42),
        w: node.w - 10,
        h: Math.round(node.h * 0.46),
      };
      const maxHp =
        node.oreKind === 'marble' ? 4 : node.oreKind === 'gold' || node.oreKind === 'iron' ? 3 : 2;
      this.props.push({
        id: `quarry-ore-${oreIdx}`,
        kind: 'rock',
        x,
        y,
        w: node.w,
        h: node.h,
        sortY: y + node.h - 4,
        variant: oreIdx % 2,
        breakable: true,
        paintedBgRock: true,
        oreKind: node.oreKind,
        hp: maxHp,
        maxHp,
        shakeTimer: 0,
        colliderRef: colRect,
      });
      this.colliders.push(colRect);
      oreIdx += 1;
    }

    // 2) 6 freestanding ore nodes placed strictly on open, clear walkable quarry dirt pockets
    // (verified clear of cliffs, rails, minecarts, gravel piles, workbench, crates, and painted boulders!)
    const openFloorSpots: Array<[number, number, 'stone' | 'copper' | 'iron' | 'gold' | 'coal' | 'marble']> = [
      // Open dirt below tool rack & north of horizontal track
      [8.4, 13.85, 'stone'],
      // Open dirt between tool rack & carved stone cubes, north of double minecarts
      [10.55, 13.7, 'iron'],
      // Open stone yard between carved stone cubes & upper copper boulder
      [15.45, 11.75, 'iron'],
      // Open warm dirt directly below workbench & north of east-bound rail
      [19.65, 11.65, 'marble'],
      // Open eastern sandy pocket below eastern wheelbarrow & north of right minecart
      [24.1, 11.25, 'gold'],
      // Open southern dirt clearing between white marble #1 and coal #1
      [20.35, 17.25, 'iron'],
    ];
    for (const [col, row, oreKind] of openFloorSpots) {
      const x = Math.round(col * T);
      const y = Math.round(row * T);
      const colRect: Rect = { x: x + 3, y: y + 6, w: 18, h: 10 };
      const maxHp =
        oreKind === 'marble' ? 4 : oreKind === 'gold' || oreKind === 'iron' ? 3 : 2;
      this.props.push({
        id: `quarry-ore-${oreIdx}`,
        kind: 'rock',
        x,
        y,
        w: 26,
        h: 20,
        sortY: y + 16,
        variant: oreIdx % 2,
        breakable: true,
        oreKind,
        hp: maxHp,
        maxHp,
        shakeTimer: 0,
        colliderRef: colRect,
      });
      this.colliders.push(colRect);
      oreIdx += 1;
    }

    this.populateQuarryAnimals();
  }

  /**
   * Stage 11B-3: Cachoeira Escondida ("Hidden Waterfall") — 30x20 tiles
   * Accessible west from Whispering Woods. Shimmering cascading waterfall pool, rare fishing spot,
   * wild Mist Lilies, and a romantic Scenic Overlook inviting the player's dating partner or spouse.
   */
  private buildWaterfall(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.Grass);

    // Emerald-moss clearing, sparkling waterfall basin, and organically rounded eastern rocky cove
    this.fillRectTiles(8, 3, 14, 7, TileType.Water);
    this.fillRectTiles(22, 6, 4, 4, TileType.Water);
    this.fillRectTiles(26, 7, 1, 2, TileType.Water);
    this.fillRectTiles(11, 10, 8, 2, TileType.Sand);
    this.fillRectTiles(19, 12, 11, 3, TileType.DirtTrail);
    this.fillRectTiles(8, 12, 12, 5, TileType.Grass);

    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      { x: 0, y: 0, w: this.width, h: 3 * T },
      { x: 0, y: 0, w: 3 * T, h: this.height },
      { x: 0, y: 17 * T + 8, w: this.width, h: 3 * T },
      { x: 27 * T + 12, y: 0, w: 3 * T, h: 12 * T - 2 },
      { x: 27 * T + 12, y: 15 * T + 2, w: 3 * T, h: this.height - (15 * T + 2) },
      { x: 8 * T, y: 3 * T, w: 14 * T, h: 7 * T },
      // Solid water collider over eastern rocky cove (enclosed cleanly by mossy boulders before east forest border)
      { x: 22 * T, y: 6 * T, w: 5 * T, h: 4 * T }
    );
    this.eastExitZone = { x: this.width - 26, y: 12 * T - 4, w: 26, h: 3 * T + 8 };

    // Rare Fishing Zone along the crystalline waterfall shore
    this.fishingZones.push({
      x: 11 * T,
      y: 10 * T - 4,
      w: 8 * T,
      h: 52,
      waterX: 15 * T,
      waterY: 8 * T,
    });

    // Scenic Romantic Overlook stone bench overlooking the falls
    const ovX = 5 * T + 12;
    const ovY = 12 * T + 8;
    this.props.push({
      id: 'waterfall-overlook-bench',
      kind: 'stone-bench',
      x: ovX,
      y: ovY,
      w: 52,
      h: 24,
      sortY: ovY + 20,
    });
    this.colliders.push({ x: ovX + 4, y: ovY + 8, w: 44, h: 12 });
    this.waterfallOverlookZone = { x: ovX + 26, y: ovY + 26, radius: 60 };
    // Secret Waterfall Boat Pier & Hidden Treasure Chest beside the emerald falls
    this.boatPiers.push({
      id: 'waterfall-pier',
      x: 15 * T,
      y: 10 * T + 4,
      waterX: 15 * T,
      waterY: 8 * T + 8,
      landX: 15 * T,
      landY: 11 * T + 4,
      label: { 'pt-BR': 'Píer da Cachoeira', en: 'Waterfall Pier' },
    });
    this.waterfallChestZone = { x: 6 * T + 16, y: 9 * T + 16, radius: 48 };

    // Shimmering waterfall lights
    this.lights.push(
      { x: 15 * T, y: 6 * T, radius: 130, color: 'rune', intensity: 0.56, flickerSpeed: 2.3, phase: 0.4 },
      { x: ovX + 26, y: ovY + 8, radius: 74, color: 'lamp', intensity: 0.48, flickerSpeed: 2.0, phase: 1.1 }
    );

    // Wild Mist Lilies blooming beside the falls
    const lilySpots: Array<[number, number]> = [
      [5, 9],
      [7, 14],
      [21, 10],
      [23, 15],
    ];
    this.flowerNodes = lilySpots.map(([c, r], idx) => ({
      id: `wf-lily-${idx}`,
      itemId: 'flower_lirio_bruma',
      assetKey: 'flowerLirioBruma',
      x: c * T + 16,
      y: r * T + 16,
      collected: false,
      phase: idx * 1.1,
    }));

    // Framing cliffs & ancient grove trees
    for (let c = 1; c < this.cols - 1; c += 3) {
      this.addMountainRock(c * T, 1 * T + 8, c % 3, false);
    }
    for (let r = 3; r <= 16; r += 3) {
      this.addTree(1 * T, r * T, r % 3, false, 'oak');
      if (r < 11 || r > 15) this.addTree(27 * T + 4, r * T, (r + 1) % 3, false, 'pine');
    }
    for (let c = 3; c <= 25; c += 3) {
      this.addTree(c * T, 17 * T + 4, c % 3, false, c % 2 === 0 ? 'oak' : 'pine');
    }
    // Continuous cliffs, dense bushes & woodland pines sealing all non-exit Waterfall borders
    this.sealBorderVisuals('horizontal', 2.25 * T, 2.4, 27.0, 'rural', [[7.8, 22.2]], 'wf-n');
    this.sealBorderVisuals('vertical', 2.25 * T, 3.0, 16.8, 'rural', [], 'wf-w');
    this.sealBorderVisuals(
      'vertical',
      26.9 * T,
      3.0,
      16.8,
      'rural',
      [[11.5, 15.3]],
      'wf-e'
    );
    // Natural mossy boulders & dense ferns enclosing the eastern waterfall cove organically (zero straight river edge cutoff!)
    this.addMountainRock(25 * T + 18, 5 * T + 8, 0, false);
    this.addMountainRock(26 * T + 10, 6 * T + 18, 1, false);
    this.addMountainRock(26 * T + 10, 8 * T + 10, 2, false);
    this.addDenseBush(25 * T + 6, 9 * T + 12, 0, false);
    this.sealBorderVisuals('horizontal', 16.85 * T, 2.4, 27.0, 'rural', [], 'wf-s');

    this.populateWaterfallAnimals();
  }

  /**
   * Stage 11B-3: Esgotos Urbanos de Cinzaverde ("Urban Sewers") — 30x20 tiles
   * Accessed via the manhole in Southeast Square. Emerald-mist subterranean stone vault
   * housing the Mysterious Shadow Merchant (open after 18:00!).
   */
  private buildSewers(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DarkForestFloor);

    // Aligned to HD interior_esgoto_hd.jpg: vaulted stone walkways flanking central/side drainage channels & stone bridge!
    this.fillRectTiles(3, 4, 24, 13, TileType.Cobblestone);
    // Drainage channels along mid-left and mid-right leaving a wide central stone bridge (cols 12..17) and upper walkway (rows 4..7)
    this.fillRectTiles(4, 10, 8, 3, TileType.Water);
    this.fillRectTiles(18, 10, 8, 3, TileType.Water);
    this.fillRectTiles(13, 2, 4, 4, TileType.Cobblestone);

    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      { x: 0, y: 0, w: 13 * T - 2, h: 4 * T },
      { x: 17 * T + 2, y: 0, w: this.width - (17 * T + 2), h: 4 * T },
      { x: 0, y: 0, w: 3 * T, h: this.height },
      { x: 27 * T, y: 0, w: 3 * T, h: this.height },
      { x: 0, y: 17 * T, w: this.width, h: 3 * T },
      // Water channel colliders (respecting central bridge cols 12..17)
      { x: 4 * T, y: 10 * T + 4, w: 8 * T, h: 3 * T - 8 },
      { x: 18 * T, y: 10 * T + 4, w: 8 * T, h: 3 * T - 8 }
    );
    // North exit climbs ladder back up to Cinzaverde Square manhole
    this.northExitZone = { x: 13 * T, y: 2 * T, w: 4 * T, h: 30 };

    // Shadow Merchant (Mercador das Sombras) stationed behind his secret upper-left stone arch stall!
    const merX = 6 * T + 12;
    const merY = 4 * T + 16;
    this.props.push({
      id: 'sewer-shadow-merchant',
      kind: 'shadow-merchant',
      x: merX,
      y: merY,
      w: 56,
      h: 62,
      sortY: merY + 54,
    });
    this.colliders.push({ x: merX + 6, y: merY + 34, w: 44, h: 18 });
    this.shadowMerchantZone = { x: merX + 28, y: merY + 56, radius: 74 };

    // Secret Iron Pentagram Gate near the Shadow Merchant's stall (assets/props/portao_pentagrama.png)
    const gateX = 19 * T + 16;
    const gateY = 3 * T + 24;
    this.props.push({
      id: 'sewer-pentagram-gate',
      kind: 'portao-pentagrama',
      x: gateX,
      y: gateY,
      w: 96,
      h: 96,
      sortY: gateY + 84,
    });
    this.colliders.push({ x: gateX + 8, y: gateY + 52, w: 80, h: 30 });
    this.pentagramGateZone = { x: gateX + 48, y: gateY + 96, radius: 68 };

    // Eerie emerald mist lights & warm subterranean wall torches + subtle crimson pentagram glow
    this.lights.push(
      { x: 15 * T, y: 4 * T, radius: 108, color: 'lamp', intensity: 0.68, flickerSpeed: 3.6, phase: 0.1 },
      { x: 8 * T, y: 11.5 * T, radius: 115, color: 'rune', intensity: 0.72, flickerSpeed: 2.1, phase: 0.7 },
      { x: 22 * T, y: 11.5 * T, radius: 115, color: 'rune', intensity: 0.72, flickerSpeed: 2.4, phase: 1.8 },
      { x: merX + 28, y: merY + 26, radius: 126, color: 'rune', intensity: 0.82, flickerSpeed: 2.7, phase: 1.2 },
      { x: gateX + 48, y: gateY + 48, radius: 118, color: 'lamp', intensity: 0.58, flickerSpeed: 2.2, phase: 2.4 }
    );
  }

  public respawnWoodsForage(): void {
    // Clear all unharvested previous-day woods forage before rolling scarce daily spawns
    this.forageNodes = [];
    if (this.id !== 'woods') return;
    const T = this.tileSize;
    const pool: ForageNode[] = [
      { id: 'forage-hw-1', itemId: 'hardwood', x: 7 * T + 16, y: 12 * T + 16, collected: false },
      { id: 'forage-hw-2', itemId: 'hardwood', x: 22 * T + 16, y: 6 * T + 16, collected: false },
      { id: 'forage-hw-3', itemId: 'hardwood', x: 24 * T + 10, y: 13 * T + 16, collected: false },
      { id: 'forage-hw-4', itemId: 'hardwood', x: 31 * T + 12, y: 20 * T + 16, collected: false },
      { id: 'forage-pm-1', itemId: 'phosphor_mushroom', x: 6 * T + 16, y: 6 * T + 18, collected: false },
      { id: 'forage-pm-2', itemId: 'phosphor_mushroom', x: 11 * T + 12, y: 14 * T + 10, collected: false },
      { id: 'forage-pm-3', itemId: 'phosphor_mushroom', x: 21 * T + 16, y: 10 * T + 16, collected: false },
      { id: 'forage-pm-4', itemId: 'phosphor_mushroom', x: 36 * T + 10, y: 17 * T + 12, collected: false },
      { id: 'forage-rh-1', itemId: 'rare_herb', x: 9 * T + 20, y: 8 * T + 16, collected: false },
      { id: 'forage-rh-2', itemId: 'rare_herb', x: 19 * T + 22, y: 12 * T + 18, collected: false },
      { id: 'forage-rh-3', itemId: 'rare_herb', x: 25 * T + 8, y: 8 * T + 20, collected: false },
      { id: 'forage-rh-4', itemId: 'rare_herb', x: 10 * T + 18, y: 25 * T + 14, collected: false },
    ];
    const targetCount = 5 + Math.floor(Math.random() * 3); // 5 to 7 scarce daily nodes
    this.forageNodes = pool.sort(() => Math.random() - 0.5).slice(0, targetCount);
  }

  public respawnGraveyardForage(): void {
    if (this.id !== 'graveyard') return;
    this.forageNodes = [];
    const T = this.tileSize;
    // Discreet ancient bone relics tucked beside side alcoves without blocking any stone walkway
    const pool: ForageNode[] = [
      { id: 'grave-relic-1', itemId: 'ancient_bone', x: 5 * T + 14, y: 7 * T + 16, collected: false },
      { id: 'grave-relic-2', itemId: 'ancient_bone', x: 24 * T + 18, y: 7 * T + 16, collected: false },
      { id: 'grave-relic-3', itemId: 'ancient_bone', x: 5 * T + 14, y: 13 * T + 14, collected: false },
      { id: 'grave-relic-4', itemId: 'ancient_bone', x: 24 * T + 18, y: 13 * T + 14, collected: false },
      { id: 'grave-relic-5', itemId: 'ancient_bone', x: 19 * T + 16, y: 16 * T + 8, collected: false },
    ];
    this.forageNodes = pool.sort(() => Math.random() - 0.5).slice(0, 3);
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

  /**
   * Strategic Update: Catacumbas de Cinzaverde (100% separated from Mines — ZERO elevators!)
   * Ancient funereal crypts decorated with carved sarcophagi (tumba_catacumba.png), spectral
   * torches, and examinable ancestral inscriptions.
   */
  private buildCatacombsChamber(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DarkForestFloor);
    this.fillRectTiles(4, 4, 22, 13, TileType.Cobblestone);
    // Central funereal runner aisle
    this.fillRectTiles(13, 4, 4, 13, TileType.WoodFloor);

    // Outer crypt masonry colliders
    this.colliders.push(
      { x: 0, y: 0, w: this.width, h: 4 * T },
      { x: 0, y: 17 * T, w: this.width, h: 3 * T },
      { x: 0, y: 0, w: 4 * T, h: this.height },
      { x: 26 * T, y: 0, w: 4 * T, h: this.height }
    );

    // Northern stone stairwell back to the surface (Farm Barn Hatch or Alistair's Crypt)
    this.catacombExitZone = { x: 15 * T, y: 4 * T + 22, radius: 52 };

    // 6 Carved Stone Tombs (tumba_catacumba.png) flanking the funereal hall
    const tombDefs: Array<{
      id: string;
      col: number;
      row: number;
      title: Record<Language, string>;
      inscription: Record<Language, string>;
    }> = [
      {
        id: 'tomb-founder-1',
        col: 6,
        row: 6,
        title: { 'pt-BR': 'Tumba do Primeiro Semeador', en: 'Tomb of the First Sower' },
        inscription: {
          'pt-BR':
            '"Aqui repousa Alaric Raiz-Funda, que domou a primeira bruma com sementes de nabo e ferro forjado."',
          en: '"Here lies Alaric Deep-Root, who tamed the first mist with turnip seeds and forged iron."',
        },
      },
      {
        id: 'tomb-founder-2',
        col: 6,
        row: 11,
        title: { 'pt-BR': 'Sarcófago da Tecelã da Névoa', en: 'Sarcophagus of the Mist Weaver' },
        inscription: {
          'pt-BR':
            '"Onde as raízes tocam as águas antigas, a floresta lembra o nome de quem cuida do vale."',
          en: '"Where roots touch the ancient waters, the forest remembers those who tend the valley."',
        },
      },
      {
        id: 'tomb-alistair',
        col: 14,
        row: 13,
        title: { 'pt-BR': 'Altar Memorial de Alistair', en: "Alistair's Memorial Altar" },
        inscription: {
          'pt-BR':
            '"Para meu herdeiro: as Catacumbas guardam nossa memória, enquanto as Minas ao norte guardam o minério para reconstruir o vale."',
          en: '"To my heir: the Catacombs keep our memory, while the Northern Mines hold the ore to rebuild the valley."',
        },
      },
      {
        id: 'tomb-alchemist',
        col: 20,
        row: 6,
        title: { 'pt-BR': 'Cripta do Boticário Antigo', en: 'Crypt of the Ancient Apothecary' },
        inscription: {
          'pt-BR':
            '"Cinco andares nas Minas da Pedreira selam o coração de cristal; abaixo do quinto andar, o poço desabou há décadas."',
          en: '"Five floors in the Quarry Mines seal the crystal heart; below the fifth floor, the shaft collapsed decades ago."',
        },
      },
      {
        id: 'tomb-navigator',
        col: 20,
        row: 11,
        title: { 'pt-BR': 'Tumba do Navegador do Rio', en: 'Tomb of the River Navigator' },
        inscription: {
          'pt-BR':
            '"Quando o Estaleiro do Rio for reconstruído, os barcos voltarão a cantar nas margens de Cinzaverde."',
          en: '"When the River Shipyard is rebuilt, skiffs shall sing along the banks of Cinzaverde once again."',
        },
      },
    ];

    this.catacombTombZones = [];
    for (const td of tombDefs) {
      const tx = td.col * T;
      const ty = td.row * T;
      const tw = 96;
      const th = 72;
      this.props.push({
        id: td.id,
        kind: 'tumba-catacumba',
        x: tx,
        y: ty,
        w: tw,
        h: th,
        sortY: ty + th - 8,
      });
      this.colliders.push({ x: tx + 14, y: ty + 32, w: tw - 28, h: th - 38 });
      this.catacombTombZones.push({
        id: td.id,
        x: tx + tw * 0.5,
        y: ty + th + 10,
        radius: 64,
        title: td.title,
        inscription: td.inscription,
        inspected: false,
      });
      this.lights.push({
        x: tx + tw * 0.5,
        y: ty + 18,
        radius: 92,
        color: 'rune',
        intensity: 0.62,
        flickerSpeed: 2.1,
        phase: td.col * 0.4,
      });
    }

    // Spectral crypt torches flanking the staircase & hall
    for (const [idx, [c, r]] of (
      [
        [12, 4],
        [17, 4],
        [5, 9],
        [24, 9],
        [12, 16],
        [17, 16],
      ] as Array<[number, number]>
    ).entries()) {
      this.props.push({
        id: `catacomb-torch-${idx}`,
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
        radius: 102,
        color: idx < 2 ? 'lamp' : 'rune',
        intensity: 0.72,
        flickerSpeed: 3.0 + idx * 0.3,
        phase: idx * 0.9,
      });
    }

    // Ancient Catacomb Treasure Chests tucked beside the crypt alcoves (no elevator!)
    this.catacombChestZones = [
      {
        id: 'catacomb-chest-west',
        x: 5.2 * T,
        y: 14.5 * T,
        radius: 48,
        opened: false,
        rewardGold: 160,
        rewardItemId: 'clandestine_relic',
        rewardQty: 1,
      },
      {
        id: 'catacomb-chest-east',
        x: 24.5 * T,
        y: 14.5 * T,
        radius: 48,
        opened: false,
        rewardGold: 220,
        rewardItemId: 'ancient_relic',
        rewardQty: 1,
      },
      {
        id: 'catacomb-chest-north',
        x: 23.2 * T,
        y: 5.4 * T,
        radius: 48,
        opened: false,
        rewardGold: 180,
        rewardItemId: 'shadow_potion',
        rewardQty: 1,
      },
    ];

    // Pre-3C: 3 Patrolling Hostile Catacomb Specters (espectro_catacumba_sheet.png) guarding the tombs!
    this.hostiles = [
      this.createHostile(
        'hostile-catacomb-specter-1',
        'espectro',
        'enemyEspectroCatacumbaSheet',
        { 'pt-BR': 'Espectro das Catacumbas', en: 'Catacomb Specter' },
        10.5 * T,
        9.5 * T,
        { minX: 5.5 * T, maxX: 13.5 * T, minY: 5.5 * T, maxY: 15.5 * T },
        { hp: 55, damage: 11, speed: 34, chaseSpeed: 68, aggroRadius: 155, attackRadius: 28, size: 54 }
      ),
      this.createHostile(
        'hostile-catacomb-specter-2',
        'espectro',
        'enemyEspectroCatacumbaSheet',
        { 'pt-BR': 'Espectro da Cripta', en: 'Crypt Specter' },
        19.5 * T,
        9.5 * T,
        { minX: 15.5 * T, maxX: 24.5 * T, minY: 5.5 * T, maxY: 15.5 * T },
        { hp: 60, damage: 12, speed: 36, chaseSpeed: 70, aggroRadius: 155, attackRadius: 28, size: 54 }
      ),
      this.createHostile(
        'hostile-catacomb-specter-3',
        'espectro',
        'enemyEspectroCatacumbaSheet',
        { 'pt-BR': 'Guardião Espectral', en: 'Spectral Guardian' },
        15 * T,
        11.2 * T,
        { minX: 11 * T, maxX: 19 * T, minY: 8 * T, maxY: 15.5 * T },
        { hp: 70, damage: 14, speed: 38, chaseSpeed: 74, aggroRadius: 165, attackRadius: 30, size: 58 }
      ),
    ];
  }

  public getNearestBuildPlot(px: number, py: number): WorldProp | null {
    let best: WorldProp | null = null;
    let bestDist = Infinity;
    for (const prop of this.props) {
      if (prop.kind !== 'build-plot') continue;
      const cx = prop.x + prop.w * 0.5;
      const cy = prop.y + prop.h * 0.5;
      const d = Math.hypot(px - cx, py - cy);
      if (d <= Math.max(66, prop.w * 0.65) && d < bestDist) {
        best = prop;
        bestDist = d;
      }
    }
    return best;
  }

  /**
   * Synchronizes dynamically built Farm structures (Well/Silo, Coop, Barn/Stable, River Shipyard)
   * purchased from Engineer Marcos. Unbuilt sites show wooden surveyor plots.
   */
  public syncFarmBlueprints(
    built: Iterable<FarmBlueprintId>,
    activeQueue: ConstructionOrder[] = []
  ): void {
    if (this.id !== 'farm') return;
    const T = this.tileSize;
    this.builtBlueprints = new Set(built);

    const findOrder = (structureId: string): ConstructionOrder | undefined =>
      activeQueue.find((q) => q.structureId === structureId);

    // Remove previous dynamic blueprint & construction site props/colliders cleanly
    const dynamicIds = new Set([
      'stone-well',
      'plot-well-silo',
      'farm-coop',
      'plot-coop',
      'farm-stable',
      'plot-barn',
      'farm-shipyard',
      'plot-shipyard',
      'construction-site-house',
      'construction-site-well_silo',
      'construction-site-coop',
      'construction-site-barn',
      'construction-site-shipyard',
      'construction-site-farm_stone_road',
    ]);
    this.props = this.props.filter((p) => !dynamicIds.has(p.id));
    this.applyFarmStoneRoad(this.builtBlueprints.has('farm_stone_road'));
    for (const col of this.blueprintDynamicColliders) {
      const idx = this.colliders.indexOf(col);
      if (idx !== -1) this.colliders.splice(idx, 1);
    }
    this.blueprintDynamicColliders = [];
    this.coopZone = null;
    this.barnLivestockZone = null;

    const addDynCol = (r: Rect): void => {
      this.colliders.push(r);
      this.blueprintDynamicColliders.push(r);
    };

    const addOverlaySite = (
      id: string,
      x: number,
      y: number,
      w: number,
      h: number,
      order: ConstructionOrder
    ): void => {
      this.props.push({
        id,
        kind: 'construction-site',
        x,
        y,
        w,
        h,
        sortY: y + h + 4,
        underConstruction: true,
        constructionLabel: order.names,
      });
    };

    // 0) Farmhouse renovation scaffolding if house upgrade is queued
    const houseOrder = findOrder('house');
    if (houseOrder) {
      addOverlaySite('construction-site-house', 8 * T + 4, 3 * T + 20, 6 * T - 8, 3.6 * T, houseOrder);
    }

    // 1) Well & Silo (cols 16..17, rows 4..6)
    const wellX = 16 * T;
    const wellY = 4 * T + 18;
    const wellW = 2 * T;
    const wellH = 2 * T + 14;
    const wellOrder = findOrder('well_silo');
    if (this.builtBlueprints.has('well_silo')) {
      this.props.push({
        id: 'stone-well',
        kind: 'well',
        x: wellX,
        y: wellY,
        w: wellW,
        h: wellH,
        sortY: wellY + wellH - 12,
      });
      addDynCol({ x: wellX + 10, y: wellY + 42, w: wellW - 20, h: 26 });
      if (wellOrder) {
        addOverlaySite('construction-site-well_silo', wellX - 4, wellY + 12, wellW + 8, 56, wellOrder);
      }
    } else {
      this.props.push({
        id: 'plot-well-silo',
        kind: 'build-plot',
        blueprintId: 'well_silo',
        x: wellX,
        y: wellY + 18,
        w: wellW,
        h: 48,
        sortY: wellY + 60,
        underConstruction: Boolean(wellOrder),
        constructionLabel: wellOrder?.names,
      });
    }

    // 2) Chicken Coop (cols 31..34, rows 5..9)
    const coopX = 31 * T;
    const coopY = 5 * T + 18;
    const coopW = 4 * T;
    const coopH = 3.5 * T;
    const coopOrder = findOrder('coop');
    if (this.builtBlueprints.has('coop')) {
      this.props.push({
        id: 'farm-coop',
        kind: 'galinheiro',
        x: coopX,
        y: coopY,
        w: coopW,
        h: coopH,
        sortY: coopY + coopH - 4,
      });
      addDynCol({ x: coopX + 10, y: coopY + 50, w: coopW - 20, h: coopH - 56 });
      this.coopZone = { x: coopX + coopW * 0.5, y: coopY + coopH + 10, radius: 56 };
      if (coopOrder) {
        addOverlaySite('construction-site-coop', coopX + 4, coopY + 20, coopW - 8, coopH - 22, coopOrder);
      }
    } else {
      this.props.push({
        id: 'plot-coop',
        kind: 'build-plot',
        blueprintId: 'coop',
        x: coopX + 8,
        y: coopY + 26,
        w: coopW - 16,
        h: coopH - 34,
        sortY: coopY + coopH - 8,
        underConstruction: Boolean(coopOrder),
        constructionLabel: coopOrder?.names,
      });
    }

    // 3) Livestock Barn / Stable (cols 36..41, rows 5..9)
    const stabX = 36 * T + 16;
    const stabY = 5 * T + 8;
    const stabW = 5 * T;
    const stabH = 4 * T;
    const barnOrder = findOrder('barn');
    if (this.builtBlueprints.has('barn')) {
      this.props.push({
        id: 'farm-stable',
        kind: 'estabulo',
        x: stabX,
        y: stabY,
        w: stabW,
        h: stabH,
        sortY: stabY + stabH - 4,
      });
      addDynCol({ x: stabX + 12, y: stabY + 58, w: stabW - 24, h: stabH - 64 });
      this.barnLivestockZone = { x: stabX + stabW * 0.5, y: stabY + stabH + 10, radius: 58 };
      if (barnOrder) {
        addOverlaySite('construction-site-barn', stabX + 6, stabY + 24, stabW - 12, stabH - 26, barnOrder);
      }
    } else {
      this.props.push({
        id: 'plot-barn',
        kind: 'build-plot',
        blueprintId: 'barn',
        x: stabX + 10,
        y: stabY + 34,
        w: stabW - 20,
        h: stabH - 42,
        sortY: stabY + stabH - 8,
        underConstruction: Boolean(barnOrder),
        constructionLabel: barnOrder?.names,
      });
    }

    // 4) River Shipyard Dock along southern riverbank (cols 19..23, row 29..31)
    const dockX = 19 * T;
    const dockY = 29 * T + 10;
    const dockW = 4 * T;
    const dockH = 2.4 * T;
    const shipOrder = findOrder('shipyard');
    if (this.builtBlueprints.has('shipyard')) {
      this.props.push({
        id: 'farm-shipyard',
        kind: 'shipyard-dock',
        x: dockX,
        y: dockY,
        w: dockW,
        h: dockH,
        sortY: dockY + 28,
      });
      if (shipOrder) {
        addOverlaySite('construction-site-shipyard', dockX + 6, dockY - 12, dockW - 12, 52, shipOrder);
      }
    } else {
      this.props.push({
        id: 'plot-shipyard',
        kind: 'build-plot',
        blueprintId: 'shipyard',
        x: dockX + 8,
        y: dockY - 8,
        w: dockW - 16,
        h: 44,
        sortY: dockY + 30,
        underConstruction: Boolean(shipOrder),
        constructionLabel: shipOrder?.names,
      });
    }

    // 5) Farm Stone Road construction banner while Engineer Marcos is paving the road
    const roadOrder = findOrder('farm_stone_road');
    if (roadOrder && !this.builtBlueprints.has('farm_stone_road')) {
      addOverlaySite(
        'construction-site-farm_stone_road',
        21 * T,
        9 * T + 12,
        5 * T,
        2.5 * T,
        roadOrder
      );
    }
  }

  /**
   * Switches the Farm's main roads between natural DirtTrail (default) and paved Cobblestone
   * (once Engineer Marcos finishes the paid "Estrada de Pedra da Fazenda" construction project).
   */
  public applyFarmStoneRoad(built: boolean): void {
    if (this.id !== 'farm') return;
    const roadTile = built ? TileType.Cobblestone : TileType.DirtTrail;
    this.fillRectTiles(2, 8, 3, 4, roadTile);
    this.fillRectTiles(4, 7, 2, 2, roadTile);
    this.fillRectTiles(5, 8, 6, 1, roadTile);
    this.fillRectTiles(10, 7, 2, 2, roadTile);
    this.fillRectTiles(10, 8, 12, 1, roadTile);
    this.fillRectTiles(16, 7, 2, 1, roadTile);
    this.fillRectTiles(21, 8, 2, 4, roadTile);
    this.fillRectTiles(21, 10, 27, 2, roadTile);
    this.fillRectTiles(26, 12, 3, 6, roadTile);
    this.fillRectTiles(28, 17, 3, 2, roadTile);
    this.fillRectTiles(19, 0, 3, 8, roadTile);
    this.groundDirty = true;
  }

  /**
   * Synchronizes visual construction sites (scaffolding, hazard signs & banners) for queued
   * village upgrades in Cinzaverde Square and Church/Museum Square immediately when hired!
   */
  public syncVillageConstructionSites(activeQueue: ConstructionOrder[]): void {
    if (this.id !== 'square' && this.id !== 'church') return;
    const T = this.tileSize;
    this.props = this.props.filter((p) => !p.id.startsWith('village-construction-'));

    const addSite = (key: string, x: number, y: number, w: number, h: number, order: ConstructionOrder) => {
      this.props.push({
        id: `village-construction-${key}`,
        kind: 'construction-site',
        x,
        y,
        w,
        h,
        sortY: y + h + 6,
        underConstruction: true,
        constructionLabel: order.names,
      });
    };

    for (const order of activeQueue) {
      if (this.id === 'square') {
        if (order.structureId === 'clock_tower') {
          addSite('clock_tower', 13 * T, 2.5 * T, 4 * T, 4 * T, order);
        } else if (order.structureId === 'bandstand') {
          addSite('bandstand', 13 * T, 10 * T, 4 * T, 3.6 * T, order);
        } else if (order.structureId === 'workshop') {
          addSite('workshop', 22 * T, 18.6 * T, 5 * T, 4 * T, order);
        } else if (order.structureId === 'village_shops') {
          addSite('shops-bakery', 19 * T, 5 * T, 6 * T, 4 * T, order);
          addSite('shops-general', 7 * T, 13 * T, 4 * T, 3.8 * T, order);
        } else if (order.structureId === 'civic_buildings') {
          addSite('civic-townhall', 3 * T, 4 * T, 7 * T, 4 * T, order);
          addSite('civic-clinic', 9 * T, 18.4 * T, 5 * T, 4 * T, order);
        }
      } else if (this.id === 'church') {
        if (order.structureId === 'civic_buildings') {
          addSite('civic-museum', 22.5 * T, 2.6 * T, 8 * T, 5.2 * T, order);
          addSite('civic-chapel', 10 * T, 2.4 * T, 8 * T, 4.8 * T, order);
        }
      }
    }
  }

  /**
   * Moves Engineer Marcos physically onto the active construction site during work hours
   * (farm or village square), removing him from his workshop counter & posting an "Em obra" sign
   * inside interior_engineer until the project finishes at 06:00 next morning.
   */
  public syncMarcosOnSiteWorker(activeQueue: ConstructionOrder[], isWorkHours: boolean): void {
    const T = this.tileSize;
    const activeOrder = activeQueue.length > 0 ? activeQueue[0] : null;
    const isWorking = Boolean(activeOrder) && isWorkHours;

    // 1) Remove any previously spawned on-site Marcos entity or away sign on this map
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const n = this.npcs[i];
      if (n.id === 'npc-marcos-onsite') {
        if (n.propRef) {
          const pi = this.props.indexOf(n.propRef);
          if (pi !== -1) this.props.splice(pi, 1);
        }
        if (n.colliderRef) {
          const ci = this.colliders.indexOf(n.colliderRef);
          if (ci !== -1) this.colliders.splice(ci, 1);
        }
        this.npcs.splice(i, 1);
      }
    }
    this.props = this.props.filter((p) => p.id !== 'marcos-workshop-away-sign');

    // 2) Inside Engineer Workshop: hide Marcos behind counter and post "Em obra na fazenda/vila" sign
    if (this.id === 'interior_engineer') {
      const existing = this.npcs.find((n) => n.id === 'npc-marcos-interior');
      if (isWorking && activeOrder) {
        if (existing) {
          if (existing.propRef) {
            const pi = this.props.indexOf(existing.propRef);
            if (pi !== -1) this.props.splice(pi, 1);
          }
          if (existing.colliderRef) {
            const ci = this.colliders.indexOf(existing.colliderRef);
            if (ci !== -1) this.colliders.splice(ci, 1);
          }
          const ni = this.npcs.indexOf(existing);
          if (ni !== -1) this.npcs.splice(ni, 1);
        }
        const isFarmBuild =
          activeOrder.structureId === 'house' ||
          activeOrder.structureId === 'well_silo' ||
          activeOrder.structureId === 'coop' ||
          activeOrder.structureId === 'barn' ||
          activeOrder.structureId === 'shipyard';
        this.props.push({
          id: 'marcos-workshop-away-sign',
          kind: 'workshop-away-sign',
          x: 266,
          y: 138,
          w: 108,
          h: 48,
          sortY: 196,
          underConstruction: true,
          constructionLabel: isFarmBuild
            ? {
                'pt-BR': `Em obra na Fazenda (${activeOrder.names['pt-BR']})`,
                en: `Working at Farm (${activeOrder.names.en})`,
              }
            : {
                'pt-BR': `Em obra na Vila (${activeOrder.names['pt-BR']})`,
                en: `Working in Village (${activeOrder.names.en})`,
              },
        });
      } else if (!existing) {
        this.addNpcEntity(
          'npc-marcos-interior',
          'marcos',
          'marcos',
          'npcMarcosName',
          'npcMarcosTitle',
          320,
          176,
          { interactRadius: 88 }
        );
      }
      return;
    }

    // 3) Determine target map & coordinates beside the active scaffolding
    let targetMap: 'farm' | 'square' | null = null;
    let siteX = 0;
    let siteY = 0;
    let facing: NpcDirection = 'right';
    if (isWorking && activeOrder) {
      switch (activeOrder.structureId) {
        case 'house':
          targetMap = 'farm';
          siteX = 14 * T + 14;
          siteY = 6 * T + 18;
          facing = 'left';
          break;
        case 'well_silo':
          targetMap = 'farm';
          siteX = 18 * T + 12;
          siteY = 6 * T + 8;
          facing = 'left';
          break;
        case 'coop':
          targetMap = 'farm';
          siteX = 30 * T + 8;
          siteY = 8 * T + 6;
          facing = 'right';
          break;
        case 'barn':
          targetMap = 'farm';
          siteX = 35 * T + 22;
          siteY = 8 * T + 14;
          facing = 'right';
          break;
        case 'shipyard':
          targetMap = 'farm';
          siteX = 18 * T + 8;
          siteY = 29 * T + 12;
          facing = 'right';
          break;
        case 'clock_tower':
          targetMap = 'square';
          siteX = 12 * T + 10;
          siteY = 6 * T + 12;
          facing = 'right';
          break;
        case 'bandstand':
          targetMap = 'square';
          siteX = 12 * T + 10;
          siteY = 13 * T + 12;
          facing = 'right';
          break;
        case 'workshop':
          targetMap = 'square';
          siteX = 21 * T + 10;
          siteY = 22 * T + 10;
          facing = 'right';
          break;
        case 'village_shops':
          targetMap = 'square';
          siteX = 18 * T + 10;
          siteY = 8 * T + 22;
          facing = 'right';
          break;
        case 'civic_buildings':
          targetMap = 'square';
          siteX = 10 * T + 10;
          siteY = 7 * T + 24;
          facing = 'left';
          break;
      }
    }

    // 4) On Square: hide regular idle Marcos outside his workshop whenever he's working on ANY site
    if (this.id === 'square') {
      const regularMarcos = this.npcs.find((n) => n.id === 'npc-marcos');
      if (isWorking) {
        if (regularMarcos) {
          if (regularMarcos.propRef) {
            const pi = this.props.indexOf(regularMarcos.propRef);
            if (pi !== -1) this.props.splice(pi, 1);
          }
          if (regularMarcos.colliderRef) {
            const ci = this.colliders.indexOf(regularMarcos.colliderRef);
            if (ci !== -1) this.colliders.splice(ci, 1);
          }
          const ni = this.npcs.indexOf(regularMarcos);
          if (ni !== -1) this.npcs.splice(ni, 1);
        }
      } else if (!regularMarcos) {
        this.addNpcEntity(
          'npc-marcos',
          'marcos',
          'marcos',
          'npcMarcosName',
          'npcMarcosTitle',
          27.3 * T,
          23.2 * T,
          {
            patrolSpeed: 22,
            patrolWaypoints: [
              { x: 27.3 * T, y: 23.2 * T },
              { x: 26.2 * T, y: 24.8 * T },
              { x: 23.0 * T, y: 24.8 * T },
              { x: 27.3 * T, y: 23.2 * T },
            ],
          }
        );
      }
    }

    // 5) Spawn Engineer Marcos visibly hammering next to the active construction site!
    if (isWorking && activeOrder && targetMap === this.id) {
      const worker = this.addNpcEntity(
        'npc-marcos-onsite',
        'marcos',
        'marcos',
        'npcMarcosName',
        'npcMarcosTitle',
        siteX,
        siteY,
        { interactRadius: 68 }
      );
      worker.dir = facing;
      worker.facingLeft = facing === 'left';
      worker.workingOnConstruction = true;
      worker.constructionTaskLabel = activeOrder.names;
    }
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
      sortY: y + 28,
    });
    this.colliders.push({
      x: x + 5,
      y: y + 14,
      w: 22,
      h: 14,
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

  /**
   * Strict water/riverbank/bridge guard preventing any tree, bush, rock, or debris
   * from ever spawning inside river water, ocean waves, wooden bridges, or river edges.
   */
  private isTileNearWaterOrBridge(col: number, row: number, checkNeighbors: boolean): boolean {
    const tile = this.tiles[row]?.[col];
    if (tile === TileType.Water || tile === TileType.WoodFloor) return true;
    if (checkNeighbors) {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (const [dc, dr] of dirs) {
        const nt = this.tiles[row + dr]?.[col + dc];
        if (nt === TileType.Water) return true;
      }
    }
    return false;
  }

  private addRock(x: number, y: number, variant: number, breakable = false): void {
    const tc = Math.floor((x + 12) / this.tileSize);
    const tr = Math.floor((y + 10) / this.tileSize);
    if (this.isTileNearWaterOrBridge(tc, tr, true)) return;

    const col: Rect = {
      x: x + 3,
      y: y + 6,
      w: 18,
      h: 10,
    };
    this.props.push({
      id: `rock-${x}-${y}-${this.props.length}`,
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

  private addFarmTwig(x: number, y: number, variant: number): void {
    const tc = Math.floor((x + 14) / this.tileSize);
    const tr = Math.floor((y + 14) / this.tileSize);
    if (this.isTileNearWaterOrBridge(tc, tr, true)) return;

    const col: Rect = {
      x: x + 4,
      y: y + 8,
      w: 20,
      h: 12,
    };
    this.props.push({
      id: `twig-${x}-${y}-${this.props.length}`,
      kind: 'farm-twig',
      x,
      y,
      w: 28,
      h: 24,
      sortY: y + 18,
      variant,
      breakable: true,
      hp: 2,
      maxHp: 2,
      shakeTimer: 0,
      colliderRef: col,
    });
    this.colliders.push(col);
  }

  private addTree(
    x: number,
    y: number,
    variant: number,
    _choppable = true,
    treeStyle?: 'oak' | 'pine' | 'pinecone' | 'apple' | 'willow' | 'cypress'
  ): void {
    // Strict river/sea/bridge check on trunk tile AND its 4 orthogonal neighbors
    const trunkCol = Math.floor((x + 22) / this.tileSize);
    const trunkRow = Math.floor((y + 22) / this.tileSize);
    if (this.isTileNearWaterOrBridge(trunkCol, trunkRow, true)) return;

    const resolvedStyle: 'oak' | 'pine' | 'pinecone' | 'apple' | 'willow' | 'cypress' =
      treeStyle ?? (variant % 2 === 0 ? 'oak' : 'pine');
    // EVERY tree has a solid compact trunk-base collider matching the physical trunk,
    // while Y-sorting (sortY = y + 28) lets players walk naturally behind leafy canopies!
    const col: Rect = {
      x: x + 14,
      y: y + 18,
      w: 16,
      h: 10,
    };
    this.colliders.push(col);

    const isFruitTree = resolvedStyle === 'pinecone' || resolvedStyle === 'apple';
    // Global Axe Rule: EVERY tree across all outdoor maps is choppable (4 hits -> stump -> 2 hits remove stump)!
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
      treeGrowthStage: 4,
      harvestKind: isFruitTree ? resolvedStyle : undefined,
      harvested: isFruitTree ? false : undefined,
      regrowDaysLeft: isFruitTree ? 0 : undefined,
      choppable: true,
      hp: 4,
      maxHp: 4,
      stump: false,
      shakeTimer: 0,
      colliderRef: col,
    });
  }

  private addSwampMushroom(x: number, y: number, variant = 0): void {
    const tc = Math.floor((x + 18) / this.tileSize);
    const tr = Math.floor((y + 18) / this.tileSize);
    if (this.isTileNearWaterOrBridge(tc, tr, false)) return;

    this.props.push({
      id: `swamp-mush-${x}-${y}-${this.props.length}`,
      kind: 'cogumelo-pantano',
      x,
      y,
      w: 38,
      h: 36,
      sortY: y + 28,
      variant,
      harvestKind: 'swamp_mushroom',
      harvested: false,
      regrowDaysLeft: 0,
      shakeTimer: 0,
    });
  }

  private addMountainRock(x: number, y: number, variant = 0, solid = false): void {
    let col: Rect | undefined;
    if (solid) {
      col = { x: x + 12, y: y + 28, w: 60, h: 32 };
      this.colliders.push(col);
    }
    this.props.push({
      id: `mrock-${x}-${y}-${this.props.length}`,
      kind: 'mountain-rock',
      x,
      y,
      w: 84,
      h: 72,
      sortY: y + 60,
      variant,
      colliderRef: col,
    });
  }

  private buildClinicInterior(): void {
    this.setupInteriorShell('interior_clinic', { left: 48, right: 592, top: 146, bottom: 316 });

    // Pixel-aligned colliders for interior_clinica.jpg
    this.colliders.push(
      // Left reception desk
      { x: 48, y: 132, w: 138, h: 82 },
      // Back wall medicine cabinet, baskets & wood stove
      { x: 194, y: 118, w: 212, h: 38 },
      // Left hospital bed
      { x: 428, y: 126, w: 62, h: 82 },
      // Nightstand + right hospital bed
      { x: 492, y: 126, w: 96, h: 82 },
      // Bottom-left waiting bench + plant + table
      { x: 52, y: 268, w: 204, h: 48 },
      // Bottom-right towel rack, washbasin, chest & scale
      { x: 386, y: 268, w: 204, h: 48 }
    );

    // Reception counter opens Dr. Henrique's Medical Clinic Tonic & Elixir Shop
    this.shopZones.push({ shopId: 'clinic', x: 126, y: 228, radius: 66 });

    // Dr. Henrique Calmo (Chief Physician) beside the central examination lane
    this.addNpcEntity(
      'npc-henrique',
      'henrique',
      'henrique',
      'npcHenriqueName',
      'npcHenriqueTitle',
      258,
      152,
      {
        interactRadius: 68,
        patrolWaypoints: [
          { x: 258, y: 152 },
          { x: 324, y: 162 },
          { x: 282, y: 192 },
        ],
      }
    );

    // Enfermeira Josélia Fernandes (Head Nurse — happily married to Rildo Fernandes, NOT romanceable!)
    this.addNpcEntity(
      'npc-joselia',
      'joselia',
      'joselia',
      'npcJoseliaName',
      'npcJoseliaTitle',
      382,
      188,
      {
        interactRadius: 72,
        patrolWaypoints: [
          { x: 382, y: 188 },
          { x: 444, y: 202 },
          { x: 344, y: 214 },
        ],
      }
    );

    // Matheus Henrique Fernandes (7yo son of Josélia & Rildo, loves visiting his mom at the Clinic!)
    this.addNpcEntity(
      'npc-matheus-henrique-clinic',
      'matheus_henrique',
      'matheus_henrique',
      'npcMatheusHenriqueName',
      'npcMatheusHenriqueTitle',
      454,
      238,
      {
        interactRadius: 62,
        patrolSpeed: 18,
        patrolWaypoints: [
          { x: 454, y: 238 },
          { x: 416, y: 244 },
        ],
      }
    );

    this.lights.push(
      { x: 126, y: 168, radius: 120, color: 'lamp', intensity: 0.45, flickerSpeed: 1.8, phase: 0.4 },
      { x: 318, y: 154, radius: 130, color: 'lamp', intensity: 0.5, flickerSpeed: 2.1, phase: 1.2 },
      { x: 488, y: 176, radius: 118, color: 'lamp', intensity: 0.42, flickerSpeed: 1.9, phase: 2.3 }
    );
  }

  private buildEngineerInterior(): void {
    this.setupInteriorShell('interior_engineer', { left: 48, right: 592, top: 148, bottom: 320 });

    // Colliders matching interior_oficina_engenheiro.jpg (drafting counter, timber shelves, blueprint desk)
    this.colliders.push(
      // Main center-back architectural counter & blueprint wall
      { x: 140, y: 126, w: 360, h: 68 },
      // Left lumber rack & carpenter workbench
      { x: 48, y: 130, w: 86, h: 148 },
      // Right drafting table & tool cabinets
      { x: 504, y: 130, w: 88, h: 148 }
    );

    // Interactive blueprints drafting counter right in front of Marcos
    this.engineerBlueprintsZone = {
      x: 320,
      y: 212,
      radius: 76,
    };

    // Engineer Marcos stationed behind the drafting counter!
    this.addNpcEntity(
      'npc-marcos-interior',
      'marcos',
      'marcos',
      'npcMarcosName',
      'npcMarcosTitle',
      320,
      176,
      {
        interactRadius: 88,
      }
    );

    this.lights.push(
      { x: 196, y: 158, radius: 135, color: 'lamp', intensity: 0.52, flickerSpeed: 1.9, phase: 0.5 },
      { x: 320, y: 172, radius: 145, color: 'lamp', intensity: 0.56, flickerSpeed: 2.2, phase: 1.3 },
      { x: 452, y: 164, radius: 128, color: 'lamp', intensity: 0.48, flickerSpeed: 2.0, phase: 2.1 }
    );
  }

  private buildPetShopInterior(): void {
    this.setupInteriorShell('interior_petshop', { left: 48, right: 592, top: 152, bottom: 320 });

    // Colliders matching interior_loja_pets.jpg (adoption counter + puppy/kitten/parrot pens)
    this.colliders.push(
      // Back adoption reception counter
      { x: 196, y: 126, w: 248, h: 62 },
      // Left cozy pet cushions & shelves
      { x: 48, y: 136, w: 120, h: 128 },
      // Right bird perch & pet food racks
      { x: 472, y: 136, w: 120, h: 128 }
    );

    // Reception counter & adoption display zones open the Pet Adoption Shop ('pets')
    this.shopZones.push(
      { shopId: 'pets', x: 320, y: 212, radius: 84 },
      { shopId: 'pets', x: 196, y: 242, radius: 66 },
      { shopId: 'pets', x: 444, y: 242, radius: 66 }
    );

    // Live adorable Puppy, Kitten & Emerald Parrot displays ready for adoption inside the shop!
    this.props.push(
      {
        id: 'petshop-puppy-display',
        kind: 'pet-display-dog',
        x: 178,
        y: 204,
        w: 44,
        h: 44,
        sortY: 238,
      },
      {
        id: 'petshop-kitten-display',
        kind: 'pet-display-cat',
        x: 256,
        y: 210,
        w: 44,
        h: 44,
        sortY: 242,
      },
      {
        id: 'petshop-parrot-display',
        kind: 'pet-display-parrot',
        x: 424,
        y: 198,
        w: 44,
        h: 44,
        sortY: 236,
      }
    );

    // Bento welcoming players behind the Pet Shop reception counter
    this.addNpcEntity(
      'npc-bento-petshop',
      'bento',
      'bento',
      'npcBentoName',
      'npcBentoTitle',
      320,
      174,
      {
        interactRadius: 88,
      }
    );

    this.lights.push(
      { x: 188, y: 186, radius: 130, color: 'lamp', intensity: 0.46, flickerSpeed: 1.7, phase: 0.2 },
      { x: 320, y: 168, radius: 145, color: 'lamp', intensity: 0.52, flickerSpeed: 2.0, phase: 1.1 },
      { x: 452, y: 184, radius: 130, color: 'lamp', intensity: 0.46, flickerSpeed: 1.8, phase: 2.4 }
    );
  }

  /**
   * Stage 2C: Pântano da Bruma ("Mist Swamp") — 48x34 tiles
   * Accessible south-east from Cinzaverde Square & east across the river bridge from Beach.
   * Bathed by the widened greenish river, wooden boardwalks, fireflies, weeping willows & cypresses,
   * harvestable Swamp Mushrooms, Witch Vespera's Hut, and 3 animated 4x4 silent swamp animals!
   */
  private buildSwamp(): void {
    const T = this.tileSize;
    this.initBlankGrid(TileType.DarkForestFloor);

    // Lush mossy swamp islands & continuous North DirtTrail aligned with Square's SE swamp trail (cols 36..38)
    this.fillRectTiles(11, 2, 34, 29, TileType.GrassWild);
    this.fillRectTiles(15, 0, 5, 16, TileType.Grass);
    this.fillRectTiles(16, 0, 3, 14, TileType.DirtTrail);
    this.fillRectTiles(20, 12, 16, 12, TileType.Grass);

    // Wide greenish-emerald navigable river along the western side (cols 4..10, rows 0..33)
    // plus organic stepped marsh lagoons in the east & south (no sharp boxy rectangles!)
    this.fillRectTiles(4, 0, 7, 34, TileType.Water);
    // Organic eastern lagoon contour
    this.fillRectTiles(37, 22, 6, 8, TileType.Water);
    this.fillRectTiles(36, 23, 8, 6, TileType.Water);
    this.fillRectTiles(38, 21, 4, 1, TileType.Water);
    // Organic southern marsh backwater contour
    this.fillRectTiles(15, 24, 9, 5, TileType.Water);
    this.fillRectTiles(14, 25, 11, 3, TileType.Water);

    // Weathered wooden boardwalk approaches on west/east riverbanks only — river flows freely under transparent bridge!
    this.fillRectTiles(0, 13, 4, 3, TileType.WoodFloor);
    this.fillRectTiles(11, 13, 4, 3, TileType.WoodFloor);
    this.bridgeZones.push({ x: 4 * T - 4, y: 13 * T + 14, w: 7 * T + 8, h: 46 });
    this.fillRectTiles(17, 23, 3, 7, TileType.WoodFloor);
    this.fillRectTiles(26, 17, 7, 2, TileType.WoodFloor);
    this.fillRectTiles(32, 18, 4, 8, TileType.WoodFloor);

    // Perimeter & water colliders (leaving North Square trail cols 15..19 and West Beach bridge wooden planks open!)
    this.colliders.push(
      { x: -16, y: 0, w: 16, h: this.height },
      { x: this.width, y: 0, w: 16, h: this.height },
      { x: 0, y: -16, w: this.width, h: 16 },
      { x: 0, y: this.height, w: this.width, h: 16 },
      // North edge split around Square trail (cols 15..19)
      { x: 0, y: 0, w: 15 * T - 2, h: 2 * T + 8 },
      { x: 20 * T + 2, y: 0, w: this.width - (20 * T + 2), h: 2 * T + 8 },
      // South marsh treeline
      { x: 0, y: 31 * T + 4, w: this.width, h: 3 * T },
      // East cypress border
      { x: 45 * T + 4, y: 0, w: 3 * T, h: this.height },
      // West river & strict wooden bridge handrail colliders (walkable planks y: 442..476)
      { x: 4 * T - 4, y: 0, w: 7 * T + 8, h: 13 * T + 14 },
      { x: 4 * T - 4, y: 14 * T + 28, w: 7 * T + 8, h: this.height - (14 * T + 28) },
      { x: 0, y: 0, w: 4 * T, h: 13 * T + 14 },
      { x: 0, y: 14 * T + 28, w: 4 * T, h: this.height - (14 * T + 28) },
      // Marsh pool colliders matched strictly to organic water tile contours (zero dry-grass invisible corners!)
      { x: 15 * T, y: 24 * T, w: 2 * T - 2, h: 5 * T },
      { x: 14 * T, y: 25 * T, w: 1 * T, h: 3 * T },
      { x: 20 * T + 2, y: 24 * T, w: 4 * T - 2, h: 5 * T },
      { x: 24 * T, y: 25 * T, w: 1 * T, h: 3 * T },
      { x: 37 * T, y: 22 * T, w: 6 * T, h: 8 * T },
      { x: 36 * T, y: 23 * T, w: 8 * T, h: 6 * T },
      { x: 38 * T, y: 21 * T + 4, w: 4 * T, h: 1 * T }
    );

    this.northExitZone = { x: 15 * T, y: 0, w: 5 * T, h: 28 };
    this.westExitZone = { x: 0, y: 13 * T - 4, w: 26, h: 3 * T + 8 };

    // Fishing zones along the swamp boardwalk & greenish river
    this.fishingZones.push(
      { x: 10 * T, y: 12 * T, w: 4 * T, h: 5 * T, waterX: 8 * T, waterY: 11 * T },
      { x: 16 * T, y: 24 * T, w: 5 * T, h: 5 * T, waterX: 22 * T, waterY: 26 * T }
    );
    this.boatPiers.push({
      id: 'swamp-river-pier',
      x: 11 * T + 6,
      y: 18 * T,
      waterX: 8 * T,
      waterY: 18 * T,
      landX: 12 * T + 12,
      landY: 18 * T,
      label: { 'pt-BR': 'Píer do Pântano da Bruma', en: 'Mist Swamp Pier' },
    });

    // Cabana da Bruxa Vespera (cabana_bruxa.png) on the central mossy knoll
    const hutX = 27 * T;
    const hutY = 9 * T + 8;
    const hutW = 192;
    const hutH = 192;
    this.props.push({
      id: 'building-witch-hut',
      kind: 'cabana-bruxa',
      x: hutX,
      y: hutY,
      w: hutW,
      h: hutH,
      sortY: hutY + hutH - 12,
    });
    this.colliders.push({ x: hutX + 18, y: hutY + 96, w: hutW - 36, h: hutH - 106 });
    this.doors.push({
      id: 'door-witch',
      targetMap: 'interior_witch',
      x: 30 * T,
      y: 15.6 * T,
      radius: 60,
      names: INTERIOR_DEFINITIONS.interior_witch.names,
    });

    // Magical emerald & firefly glow lanterns across the swamp
    this.lights.push(
      { x: hutX + hutW * 0.5, y: hutY + hutH - 30, radius: 112, color: 'rune', intensity: 0.72, flickerSpeed: 2.2, phase: 0.3 },
      { x: 13 * T, y: 14 * T, radius: 74, color: 'lamp', intensity: 0.52, flickerSpeed: 2.6, phase: 1.1 },
      { x: 22 * T, y: 19 * T, radius: 66, color: 'rune', intensity: 0.48, flickerSpeed: 3.1, phase: 1.9 },
      { x: 35 * T, y: 17 * T, radius: 68, color: 'rune', intensity: 0.5, flickerSpeed: 2.9, phase: 2.7 },
      { x: 18 * T, y: 27 * T, radius: 70, color: 'rune', intensity: 0.46, flickerSpeed: 3.4, phase: 0.8 }
    );

    // Lush choppable Weeping Willows (salgueiro_pantano.png) & Swamp Cypresses (cipreste_pantano.png)!
    const swampTrees: Array<[number, number, 'willow' | 'cypress']> = [
      [13, 6, 'willow'],
      [22, 5, 'cypress'],
      [25, 7, 'willow'],
      [35, 6, 'cypress'],
      [40, 7, 'willow'],
      [14, 18, 'cypress'],
      [22, 18, 'willow'],
      [25, 22, 'cypress'],
      [38, 13, 'willow'],
      [41, 17, 'cypress'],
      [13, 29, 'willow'],
      [27, 28, 'cypress'],
      [32, 27, 'willow'],
      [42, 11, 'cypress'],
      [19, 10, 'willow'],
    ];
    swampTrees.forEach(([c, r, style], idx) => {
      this.addTree(c * T + 4, r * T + 4, idx % 3, true, style);
    });

    // Framing perimeter cypresses & willows
    for (let c = 11; c < this.cols - 2; c += 3) {
      if (c >= 14 && c <= 20) continue;
      this.addTree(c * T, 1 * T + 4, c % 3, false, c % 2 === 0 ? 'cypress' : 'willow');
      this.addTree(c * T, 31 * T + 4, (c + 1) % 3, false, c % 2 === 0 ? 'willow' : 'cypress');
    }
    for (let r = 3; r <= 29; r += 3) {
      this.addTree(45 * T + 6, r * T, r % 3, false, r % 2 === 0 ? 'cypress' : 'willow');
    }
    // Continuous swamp cypresses, dense bushes, rocks & wooden fences sealing all non-exit Swamp borders
    // Including the western bank flanking the wooden Beach bridge approach (cols 0..3) so zero invisible walls exist!
    this.sealBorderVisuals('horizontal', 1.85 * T, 11.2, 44.8, 'rural', [[14.6, 20.3]], 'swamp-n');
    this.sealBorderVisuals('vertical', 44.6 * T, 2.4, 30.8, 'rural', [], 'swamp-e');
    this.sealBorderVisuals('horizontal', 30.75 * T, 11.2, 44.8, 'rural', [], 'swamp-s');
    this.sealBorderVisuals('horizontal', 12.6 * T, 0.2, 3.2, 'rural', [], 'swamp-w-bridge-n');
    this.sealBorderVisuals('horizontal', 15.1 * T, 0.2, 3.2, 'rural', [], 'swamp-w-bridge-s');
    for (let r = 3; r <= 11; r += 3) {
      this.addTree(1 * T, r * T, r % 3, false, r % 2 === 0 ? 'cypress' : 'willow');
    }
    for (let r = 17; r <= 29; r += 3) {
      this.addTree(1 * T, r * T, (r + 1) % 3, false, r % 2 === 0 ? 'willow' : 'cypress');
    }
    // Natural rocky bank & cypress framing at northern & southern mouths of the Swamp western river (cols 3..11)
    this.addMountainRock(3 * T + 6, 1 * T + 4, 0, false);
    this.addMountainRock(11 * T + 2, 1 * T + 6, 2, false);
    this.addMountainRock(3 * T + 6, 31 * T + 4, 1, false);
    this.addMountainRock(11 * T + 2, 31 * T + 4, 0, false);

    // 8 Harvestable Swamp Mushrooms (cogumelo_pantano.png -> forage_swamp_mushroom)
    const mushSpots: Array<[number, number]> = [
      [14, 9],
      [21, 9],
      [24, 15],
      [35, 11],
      [39, 16],
      [23, 21],
      [30, 22],
      [16, 21],
    ];
    mushSpots.forEach(([c, r], idx) => this.addSwampMushroom(c * T + 6, r * T + 6, idx % 3));

    // Berry bushes on dry swamp hummocks
    this.addDenseBush(16 * T + 8, 7 * T + 6, 0, true, true);
    this.addDenseBush(34 * T + 8, 15 * T + 6, 1, true, true);
    this.addDenseBush(29 * T + 6, 25 * T + 6, 0, true, true);

    // Peaceful Swamp Wildlife (Frog & Heron remain friendly; Alligators are now Territorial Hostiles!)
    this.animals = [
      this.createAnimal(
        'animal-swamp-sapo',
        'sapo',
        'wildlife',
        'animalSapoSheet',
        { 'pt-BR': 'Sapo do Pântano', en: 'Swamp Frog' },
        15 * T + 12,
        17 * T + 8,
        { minX: 12 * T, maxX: 21 * T, minY: 16 * T, maxY: 22 * T },
        { speed: 22, size: 38, interactRadius: 48 }
      ),
      this.createAnimal(
        'animal-swamp-garca',
        'garca',
        'wildlife',
        'animalGarcaSheet',
        { 'pt-BR': 'Garça da Bruma', en: 'Mist Heron' },
        35 * T + 10,
        13 * T + 12,
        { minX: 33 * T, maxX: 43 * T, minY: 8 * T, maxY: 20 * T },
        { speed: 24, size: 46, interactRadius: 50 }
      ),
    ];

    // Pre-3C: Territorial Hostile Marsh Alligators (jacare_pantano_sheet.png) patrolling the swamp pools!
    this.hostiles = [
      this.createHostile(
        'hostile-swamp-jacare-1',
        'jacare',
        'animalJacareSheet',
        { 'pt-BR': 'Jacaré do Pântano', en: 'Swamp Alligator' },
        28 * T + 8,
        24 * T + 10,
        { minX: 24 * T, maxX: 35 * T, minY: 19 * T, maxY: 29 * T },
        { hp: 65, damage: 13, speed: 22, chaseSpeed: 76, aggroRadius: 150, attackRadius: 30, size: 56 }
      ),
      this.createHostile(
        'hostile-swamp-jacare-2',
        'jacare',
        'animalJacareSheet',
        { 'pt-BR': 'Jacaré Territorial', en: 'Territorial Alligator' },
        19 * T + 10,
        20 * T + 10,
        { minX: 13 * T, maxX: 25 * T, minY: 17 * T, maxY: 23.5 * T },
        { hp: 65, damage: 13, speed: 22, chaseSpeed: 74, aggroRadius: 145, attackRadius: 30, size: 56 }
      ),
    ];
  }

  /**
   * Stage 2C: Cabana da Bruxa Vespera (interior_bruxa.jpg, 16:9 640x360)
   * Cozy-gothic witch sanctuary with solid colliders on cauldron, alchemy desk, bed & cabinets,
   * housing Bruxa Vespera (secret love interest #3!) and her Cauldron Trade/Shop!
   */
  private buildWitchInterior(): void {
    this.setupInteriorShell('interior_witch', { left: 48, right: 592, top: 150, bottom: 314 });

    // Pixel-aligned solid colliders matching public/assets/interiors/interior_bruxa.jpg
    this.colliders.push(
      // Center fireplace + bubbling green cauldron
      { x: 256, y: 112, w: 128, h: 66 },
      // Left alchemy table + crystal ball
      { x: 48, y: 180, w: 136, h: 74 },
      // Bottom-left barrels & bench
      { x: 48, y: 266, w: 138, h: 48 },
      // Right witch bed + chest
      { x: 492, y: 124, w: 100, h: 102 },
      // Bottom-right cabinet, rocking chair & coat rack
      { x: 444, y: 246, w: 146, h: 66 }
    );

    // Cauldron Trade & Potion Shop right in front of the glowing green cauldron
    this.shopZones.push({ shopId: 'witch', x: 320, y: 196, radius: 68 });

    // Bruxa Vespera (unique NPC — bruxa_vespera_sheet.png + bruxa_vespera_neutral.png)
    this.addNpcEntity(
      'npc-vespera',
      'vespera',
      'vespera',
      'npcVesperaName',
      'npcVesperaTitle',
      298,
      204,
      {
        interactRadius: 72,
        patrolWaypoints: [
          { x: 298, y: 204 },
          { x: 356, y: 204 },
          { x: 320, y: 238 },
        ],
      }
    );

    this.lights.push(
      { x: 320, y: 162, radius: 140, color: 'rune', intensity: 0.56, flickerSpeed: 2.5, phase: 0.4 },
      { x: 118, y: 206, radius: 104, color: 'lamp', intensity: 0.44, flickerSpeed: 2.0, phase: 1.5 },
      { x: 468, y: 180, radius: 96, color: 'lamp', intensity: 0.36, flickerSpeed: 1.8, phase: 2.4 }
    );
  }

  /**
   * Stamps continuous, scenario-coherent visual border barriers strictly over blocked map edges
   * (excluding open transition intervals & building footprints) so players never bump into invisible walls.
   */
  private sealBorderVisuals(
    orientation: 'horizontal' | 'vertical',
    fixedCoordPx: number,
    startTile: number,
    endTile: number,
    style: 'civic' | 'rural',
    openIntervals: Array<[number, number]>,
    prefix: string
  ): void {
    const T = this.tileSize;
    const step = style === 'civic' ? 1.25 : 1.35;
    let idx = 0;

    for (let pos = startTile; pos <= endTile; pos += step) {
      let skipped = false;
      for (const [a, b] of openIntervals) {
        if (pos >= a && pos <= b) {
          skipped = true;
          break;
        }
      }
      if (skipped) {
        idx += 1;
        continue;
      }

      const x = orientation === 'horizontal' ? Math.round(pos * T) : Math.round(fixedCoordPx);
      const y = orientation === 'horizontal' ? Math.round(fixedCoordPx) : Math.round(pos * T);

      if (style === 'civic') {
        if (orientation === 'horizontal' && idx % 3 === 0) {
          this.props.push({
            id: `border-${prefix}-rw-${idx}`,
            kind: 'urban-retaining-wall',
            x: x - 6,
            y: y - 10,
            w: 56,
            h: 36,
            sortY: y + 22,
          });
        } else if (idx % 2 === 0) {
          this.props.push({
            id: `border-${prefix}-hg-${idx}`,
            kind: 'urban-hedge',
            x: x - 4,
            y: y - 6,
            w: 44,
            h: 34,
            sortY: y + 24,
          });
        } else {
          this.props.push({
            id: `border-${prefix}-wf-${idx}`,
            kind: 'urban-wood-fence',
            x: x - 4,
            y: y - 6,
            w: 44,
            h: 34,
            sortY: y + 24,
          });
        }
      } else {
        if (idx % 3 === 0) {
          this.addMountainRock(x - 6, y - 8, idx % 3, false);
        } else if (idx % 3 === 1) {
          this.props.push({
            id: `border-${prefix}-wf-${idx}`,
            kind: 'urban-wood-fence',
            x: x - 4,
            y: y - 6,
            w: 44,
            h: 34,
            sortY: y + 24,
          });
        } else {
          this.addDenseBush(x - 2, y - 4, idx % 2, false);
        }
      }
      idx += 1;
    }
  }

  private addDenseBush(
    x: number,
    y: number,
    variant = 0,
    solid = false,
    _harvestable = true
  ): void {
    // Strict river/sea/bridge guard so bushes never invade water
    const tc = Math.floor((x + 28) / this.tileSize);
    const tr = Math.floor((y + 26) / this.tileSize);
    if (this.isTileNearWaterOrBridge(tc, tr, true)) return;

    // Stage 2B: 100% of ALL berry bushes across every map are harvestable!
    let col: Rect | undefined;
    if (solid) {
      col = { x: x + 12, y: y + 22, w: 32, h: 14 };
      this.colliders.push(col);
    }
    this.props.push({
      id: `dbush-${x}-${y}-${this.props.length}`,
      kind: 'dense-bush',
      x,
      y,
      w: 56,
      h: 44,
      sortY: y + 36,
      variant,
      harvestKind: 'berries',
      harvested: false,
      regrowDaysLeft: 0,
      shakeTimer: 0,
      colliderRef: col,
    });
  }

  public getNearestHarvestableProp(px: number, py: number): WorldProp | null {
    let best: WorldProp | null = null;
    let bestDist = Infinity;
    for (const p of this.props) {
      if (!p.harvestKind || p.harvested || p.stump) continue;
      const cx = p.x + p.w * 0.5;
      const cy = p.sortY - 6;
      const dist = Math.hypot(px - cx, py - cy);
      const reach = p.kind === 'tree' ? 54 : 48;
      if (dist <= reach && dist < bestDist) {
        best = p;
        bestDist = dist;
      }
    }
    return best;
  }

  /**
   * Daily ~10% fruit rotation across mature (stage 4) fruit trees & berry bushes:
   * Prevents easy foraging exploits by bearing fruit on only ~10% of mature plants each day.
   */
  public rollDailyFruitScarcity(): void {
    const fruitProps = this.props.filter((p) => {
      if (!p.harvestKind || p.harvestKind === 'swamp_mushroom' || p.stump) return false;
      const stage = p.kind === 'tree' ? (p.treeGrowthStage ?? 4) : 4;
      return stage >= 4;
    });
    if (fruitProps.length === 0) return;

    if (fruitProps.length >= 8) {
      const targetCount = Math.max(1, Math.round(fruitProps.length * 0.1));
      const shuffled = [...fruitProps].sort(() => Math.random() - 0.5);
      shuffled.forEach((p, idx) => {
        if (idx < targetCount) {
          p.harvested = false;
          p.regrowDaysLeft = 0;
        } else {
          p.harvested = true;
          p.regrowDaysLeft = 1;
        }
      });
    } else {
      // Smaller maps roll independent ~10% probability per mature bush/tree
      for (const p of fruitProps) {
        if (Math.random() < 0.1) {
          p.harvested = false;
          p.regrowDaysLeft = 0;
        } else {
          p.harvested = true;
          p.regrowDaysLeft = 1;
        }
      }
    }
  }

  public advanceHarvestRegrowthDay(): void {
    // 1. Strictly CLEAR all unharvested wild fruits, apples, pinecones, berries, and mushrooms from yesterday first!
    //    Also advance any growing wild trees (stage 1..3 -> +1 stage/day, never regrowing chopped stumps!).
    const mushroomProps: WorldProp[] = [];
    for (const p of this.props) {
      if (p.kind === 'tree' && !p.stump && p.treeGrowthStage !== undefined && p.treeGrowthStage < 4) {
        p.treeGrowthStage = (p.treeGrowthStage + 1) as 1 | 2 | 3 | 4;
      }
      if (!p.harvestKind || p.stump) continue;
      p.harvested = true;
      p.regrowDaysLeft = 1;
      if (p.harvestKind === 'swamp_mushroom') {
        mushroomProps.push(p);
      }
    }
    // 2. Roll fresh scarce daily spawns for swamp mushrooms (35%–55%)
    if (mushroomProps.length > 0) {
      const mRatio = 0.35 + Math.random() * 0.2;
      const mTarget = Math.max(1, Math.round(mushroomProps.length * mRatio));
      const mShuffled = [...mushroomProps].sort(() => Math.random() - 0.5);
      for (let i = 0; i < mTarget; i++) {
        mShuffled[i].harvested = false;
        mShuffled[i].regrowDaysLeft = 0;
      }
    }
    // 3. Roll fresh ~10% daily fruit rotation across mature (stage 4) fruit trees & berry bushes
    this.rollDailyFruitScarcity();
  }

  /**
   * Stage 3A: Dense Fog mornings bloom all Swamp Mushrooms immediately for extra foraging!
   */
  public bloomFogSwampMushrooms(): number {
    let bloomed = 0;
    for (const p of this.props) {
      if (p.harvestKind === 'swamp_mushroom') {
        p.harvested = false;
        p.regrowDaysLeft = 0;
        bloomed += 1;
      }
    }
    return bloomed;
  }

  private addFlowerVase(x: number, y: number, variant = 0, solid = true): void {
    let col: Rect | undefined;
    if (solid) {
      col = { x: x + 6, y: y + 14, w: 22, h: 14 };
      this.colliders.push(col);
    }
    this.props.push({
      id: `fvase-${x}-${y}-${this.props.length}`,
      kind: 'flower-vase',
      x,
      y: y - 6,
      w: 34,
      h: 36,
      sortY: y + 26,
      variant,
      colliderRef: col,
    });
  }

  public getNearestChestZone(px: number, py: number): ZonePoint | null {
    let best: ZonePoint | null = null;
    let bestDist = Infinity;
    for (const z of this.chestZones) {
      const dist = Math.hypot(px - z.x, py - z.y);
      if (dist <= z.radius && dist < bestDist) {
        best = z;
        bestDist = dist;
      }
    }
    return best;
  }

  /**
   * Dynamically spawns daily wild flowers in varied randomized positions across each outdoor map
   * from curated clearings so flowers never appear in the exact same coordinates every day.
   */
  public respawnDailyFlowers(): void {
    // Always wipe yesterday's unharvested flowers first so they never accumulate across days
    this.flowerNodes = [];
    const T = this.tileSize;
    const allSpecies: readonly WildFlowerItemId[] = [
      'flower_dente_ouro',
      'flower_lirio_bruma',
      'flower_lavanda_cinza',
      'flower_rosa_noturna',
    ];
    const makeFlower = (
      idx: number,
      itemId: WildFlowerItemId,
      col: number,
      row: number
    ): WildFlowerNode => {
      const assetKey: AssetKey =
        itemId === 'flower_lirio_bruma'
          ? 'flowerLirioBruma'
          : itemId === 'flower_dente_ouro'
          ? 'flowerDenteOuro'
          : itemId === 'flower_lavanda_cinza'
          ? 'flowerLavandaCinza'
          : 'flowerRosaNoturna';
      return {
        id: `flower-${this.id}-${idx}`,
        itemId,
        assetKey,
        x: col * T + 16,
        y: row * T + 16,
        collected: false,
        phase: idx * 1.13 + Math.random() * 2,
      };
    };

    const pickRandomSpots = (
      pool: Array<[number, number]>,
      count: number
    ): WildFlowerNode[] => {
      const shuffled = [...pool].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, count).map(([c, r], idx) => {
        const species = allSpecies[Math.floor(Math.random() * allSpecies.length)];
        return makeFlower(idx, species, c, r);
      });
    };

    if (this.id === 'farm') {
      this.flowerNodes = pickRandomSpots(
        [
          [9, 19], [12, 22], [17, 24], [21, 20], [26, 23],
          [32, 18], [35, 7], [29, 9], [14, 15], [8, 25],
        ],
        4
      );
    } else if (this.id === 'square') {
      this.flowerNodes = pickRandomSpots(
        [
          [8, 25], [12, 28], [29, 7], [34, 9], [37, 19],
          [30, 28], [22, 27], [15, 29], [39, 14], [10, 18],
        ],
        4
      );
    } else if (this.id === 'church') {
      this.flowerNodes = pickRandomSpots(
        [
          [28, 10], [36, 11], [8, 23], [26, 27], [19, 25],
          [33, 21], [12, 18], [39, 16], [23, 12],
        ],
        4
      );
    } else if (this.id === 'woods') {
      this.flowerNodes = pickRandomSpots(
        [
          [7, 10], [18, 15], [29, 13], [11, 22], [34, 21],
          [14, 9], [24, 19], [38, 15], [9, 26], [27, 25], [16, 12],
        ],
        5
      );
    } else if (this.id === 'beach') {
      this.flowerNodes = pickRandomSpots(
        [
          [22, 6], [32, 7], [40, 8], [16, 7], [27, 6], [36, 8],
        ],
        3
      );
    } else if (this.id === 'graveyard') {
      // Discreet nocturnal blooms (Night Roses & Grey Lavender) tucked along quiet cemetery borders
      const graveSpots: Array<[number, number]> = [
        [4, 8], [25, 8], [4, 14], [25, 14], [11, 16], [18, 16], [10, 5], [19, 5],
      ];
      const shuffled = [...graveSpots].sort(() => Math.random() - 0.5).slice(0, 4);
      this.flowerNodes = shuffled.map(([c, r], idx) =>
        makeFlower(idx, idx < 3 ? 'flower_rosa_noturna' : 'flower_lavanda_cinza', c, r)
      );
    } else {
      this.flowerNodes = [];
    }
  }

  public getNearestFlowerNode(px: number, py: number): WildFlowerNode | null {
    let best: WildFlowerNode | null = null;
    let bestDist = 42;
    for (const node of this.flowerNodes) {
      if (node.collected) continue;
      const d = Math.hypot(px - node.x, py - node.y);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    return best;
  }

  private createAnimal(
    id: string,
    species: AnimalSpecies,
    role: AnimalRole,
    assetKey: AssetKey,
    names: Record<Language, string>,
    x: number,
    y: number,
    bounds: { minX: number; maxX: number; minY: number; maxY: number },
    opts?: {
      speed?: number;
      size?: number;
      interactRadius?: number;
      produceItemId?: ItemId;
      altProduceItemId?: ItemId;
      useSingleFrameHd?: boolean;
      spriteFacesLeft?: boolean;
    }
  ): WorldAnimalEntity {
    return {
      id,
      species,
      role,
      assetKey,
      sheetAssetKey: opts?.useSingleFrameHd ? undefined : ANIMAL_SHEET_KEYS[species],
      spriteFacesLeft: opts?.spriteFacesLeft ?? false,
      shelteredHidden: false,
      names,
      x,
      y,
      vx: 0,
      vy: 0,
      homeX: x,
      homeY: y,
      bounds,
      targetX: x,
      targetY: y,
      waitTimer: 1.0 + Math.random() * 2.2,
      speed: opts?.speed ?? 24,
      dir: 'down',
      facingLeft: false,
      isMoving: false,
      animFrame: 0,
      animTimer: 0,
      animTime: Math.random() * 6,
      size: opts?.size ?? 38,
      interactRadius: opts?.interactRadius ?? 48,
      produceItemId: opts?.produceItemId,
      altProduceItemId: opts?.altProduceItemId,
      pettedToday: false,
      collectedToday: false,
      hp:
        species === 'vaca' || species === 'cavalo'
          ? 70
          : species === 'porco' || species === 'ovelha' || species === 'cabra' || species === 'cervo'
          ? 52
          : 34,
      maxHp:
        species === 'vaca' || species === 'cavalo'
          ? 70
          : species === 'porco' || species === 'ovelha' || species === 'cabra' || species === 'cervo'
          ? 52
          : 34,
      hitFlashTimer: 0,
      invulnTimer: 0,
      hunted: false,
      isFlying: false,
      altitude: 0,
      flightTimer: 0,
      flightDuration: 0,
      flightPeakAlt: 22,
      flightCooldown: 2.2 + Math.random() * 4.5,
    };
  }

  public addAdoptedFarmAnimal(
    species: 'chicken' | 'duck' | 'cow' | 'goat' | 'sheep' | 'pig' | 'horse'
  ): void {
    if (this.id !== 'farm') return;
    const T = this.tileSize;
    const corralBounds = {
      minX: 31 * T + 20,
      maxX: 42 * T + 12,
      minY: 14 * T + 24,
      maxY: 24 * T + 10,
    };
    const count = this.animals.length;
    const sx = 32 * T + ((count * 53) % (9 * T));
    const sy = 15 * T + ((count * 41) % (8 * T));
    if (species === 'horse') {
      this.animals.push(
        this.createAnimal(
          `animal-adopted-horse-${count}`,
          'cavalo',
          'mount',
          'animalCavaloSheet',
          { 'pt-BR': 'Cavalo do Vale', en: 'Valley Horse' },
          35 * T + 16,
          13 * T + 16,
          { minX: 31 * T, maxX: 40 * T, minY: 12 * T, maxY: 17 * T },
          { speed: 20, size: 54, interactRadius: 56 }
        )
      );
      return;
    }
    if (species === 'chicken') {
      this.animals.push(
        this.createAnimal(
          `animal-adopted-chicken-${count}`,
          'galinha',
          'livestock',
          'animalGalinhaSheet',
          { 'pt-BR': 'Galinha Caipira', en: 'Farm Hen' },
          sx,
          sy,
          corralBounds,
          { speed: 22, size: 32, produceItemId: 'animal_egg' }
        )
      );
    } else if (species === 'duck') {
      this.animals.push(
        this.createAnimal(
          `animal-adopted-duck-${count}`,
          'pato',
          'livestock',
          'animalPatoSheet',
          { 'pt-BR': 'Pato do Riacho', en: 'Brook Duck' },
          sx,
          sy,
          corralBounds,
          {
            speed: 22,
            size: 32,
            produceItemId: 'animal_duck_egg',
            altProduceItemId: 'animal_duck_feather',
          }
        )
      );
    } else if (species === 'goat') {
      this.animals.push(
        this.createAnimal(
          `animal-adopted-goat-${count}`,
          'cabra',
          'livestock',
          'animalCabraSheet',
          { 'pt-BR': 'Cabra Serrana', en: 'Hill Goat' },
          sx,
          sy,
          corralBounds,
          { speed: 19, size: 44, produceItemId: 'animal_goat_milk' }
        )
      );
    } else if (species === 'cow') {
      this.animals.push(
        this.createAnimal(
          `animal-adopted-cow-${count}`,
          'vaca',
          'livestock',
          'animalVacaSheet',
          { 'pt-BR': 'Vaca Malhada', en: 'Dairy Cow' },
          sx,
          sy,
          corralBounds,
          { speed: 16, size: 54, interactRadius: 54, produceItemId: 'animal_milk' }
        )
      );
    } else if (species === 'sheep') {
      this.animals.push(
        this.createAnimal(
          `animal-adopted-sheep-${count}`,
          'ovelha',
          'livestock',
          'animalOvelhaSheet',
          { 'pt-BR': 'Ovelha da Bruma', en: 'Mist Sheep' },
          sx,
          sy,
          corralBounds,
          { speed: 18, size: 44, produceItemId: 'animal_wool' }
        )
      );
    } else {
      this.animals.push(
        this.createAnimal(
          `animal-adopted-pig-${count}`,
          'porco',
          'livestock',
          'animalPorcoSheet',
          { 'pt-BR': 'Porco Trufeiro', en: 'Truffle Pig' },
          sx,
          sy,
          corralBounds,
          { speed: 20, size: 44, produceItemId: 'animal_mist_truffle' }
        )
      );
    }
  }

  public syncOwnedFarmAnimals(
    owned: Array<'chicken' | 'duck' | 'cow' | 'goat' | 'sheep' | 'pig' | 'horse'>
  ): void {
    if (this.id !== 'farm') return;
    // Preserve adopted Pets while rebuilding Livestock/Mount
    const existingPets = this.animals.filter((a) => a.role === 'pet');
    this.animals = [...existingPets];
    for (const sp of owned) {
      this.addAdoptedFarmAnimal(sp);
    }
  }

  /**
   * Pre-3C: Syncs player-adopted Pets (Dog, Cat, Parrot) onto the Farm yard with 2-stage
   * visual scale (Filhote ~68% vs Adulto 100%) and preserves daily petted state.
   */
  public syncOwnedPets(pets: OwnedPetState[]): void {
    if (this.id !== 'farm') return;
    const T = this.tileSize;
    const prevById = new Map(this.animals.filter((a) => a.petId).map((a) => [a.petId!, a]));
    this.animals = this.animals.filter((a) => a.role !== 'pet');

    const yardBounds = { minX: 6 * T, maxX: 22 * T, minY: 8.5 * T, maxY: 15.5 * T };
    pets.forEach((pet, idx) => {
      const prev = prevById.get(pet.id);
      const isBaby = pet.stage === 'baby';
      const baseSize = pet.species === 'papagaio' ? 36 : 44;
      const scaledSize = isBaby ? Math.round(baseSize * 0.68) : baseSize;
      const sx = prev ? prev.x : (9 + (idx % 4) * 2.4) * T;
      const sy = prev ? prev.y : (10.5 + Math.floor(idx / 4) * 2) * T;
      const assetKey: AssetKey =
        pet.species === 'cachorro'
          ? 'animalCachorroSheet'
          : pet.species === 'gato'
          ? 'animalGatoSheet'
          : 'animalPassaroAzulPixelSheet';
      const stageSuffixPt = isBaby ? ' (Filhote)' : ' (Adulto)';
      const stageSuffixEn = isBaby ? ' (Baby)' : ' (Adult)';
      const entity = this.createAnimal(
        `pet-${pet.id}`,
        pet.species,
        'pet',
        assetKey,
        { 'pt-BR': `${pet.name}${stageSuffixPt}`, en: `${pet.name}${stageSuffixEn}` },
        sx,
        sy,
        yardBounds,
        {
          speed: isBaby ? 30 : 25,
          size: scaledSize,
          interactRadius: 52,
          spriteFacesLeft: false,
        }
      );
      entity.petId = pet.id;
      entity.petStage = pet.stage;
      entity.petDaysCared = pet.daysCared;
      entity.petFriendship = pet.friendship;
      entity.pettedToday = pet.caredToday;
      this.animals.push(entity);
    });
  }

  private createHostile(
    id: string,
    kind: 'espectro' | 'jacare',
    sheetAssetKey: AssetKey,
    names: Record<Language, string>,
    x: number,
    y: number,
    bounds: { minX: number; maxX: number; minY: number; maxY: number },
    opts: {
      hp: number;
      damage: number;
      speed: number;
      chaseSpeed: number;
      aggroRadius: number;
      attackRadius: number;
      size: number;
    }
  ): HostileCreatureEntity {
    return {
      id,
      kind,
      sheetAssetKey,
      names,
      x,
      y,
      homeX: x,
      homeY: y,
      vx: 0,
      vy: 0,
      bounds,
      targetX: x,
      targetY: y,
      waitTimer: 0.8 + Math.random() * 1.4,
      hp: opts.hp,
      maxHp: opts.hp,
      damage: opts.damage,
      speed: opts.speed,
      chaseSpeed: opts.chaseSpeed,
      aggroRadius: opts.aggroRadius,
      attackRadius: opts.attackRadius,
      dir: 'down',
      isMoving: false,
      animFrame: 0,
      animTimer: 0,
      animTime: Math.random() * 6,
      alertTimer: 0,
      hitFlashTimer: 0,
      invulnTimer: 0,
      telegraphTimer: 0,
      attackCooldown: 0,
      size: opts.size,
      defeated: false,
    };
  }

  public resetGraveyardNightSpawns(): void {
    this.graveyardSpiritsSpawnedTonight = false;
  }

  /**
   * Spawns nighttime Graveyard Spirits (19:00 until dawn 06:00) using the 4x1
   * `enemyEspiritoCemiterioSheet` spritesheet, and smoothly fades them out at dawn.
   */
  public syncGraveyardSpirits(minutes: number, dt: number): void {
    if (this.id !== 'graveyard') return;
    const safeDt = Math.min(Math.max(dt, 0), 0.05);
    const isNight = minutes >= 19 * 60 || minutes < 6 * 60;
    const T = this.tileSize;

    if (isNight) {
      // Cancel fade-out if night returned
      for (const h of this.hostiles) {
        if (h.kind === 'graveyard_spirit' && !h.defeated) {
          h.fadingOut = false;
          h.fadeAlpha = Math.min(1, (h.fadeAlpha ?? 0.2) + safeDt * 1.1);
        }
      }

      if (!this.graveyardSpiritsSpawnedTonight) {
        this.graveyardSpiritsSpawnedTonight = true;
        // Clear any old defeated spirits before spawning tonight's restless wave
        this.hostiles = this.hostiles.filter((h) => h.kind !== 'graveyard_spirit');
        const spawnSpots: Array<{
          id: string;
          col: number;
          row: number;
          minCol: number;
          maxCol: number;
          minRow: number;
          maxRow: number;
        }> = [
          { id: 'graveyard-spirit-nw', col: 7.5, row: 9.0, minCol: 4.5, maxCol: 12, minRow: 6, maxRow: 12.5 },
          { id: 'graveyard-spirit-ne', col: 21.5, row: 8.5, minCol: 17, maxCol: 25.5, minRow: 6, maxRow: 12.5 },
          { id: 'graveyard-spirit-sw', col: 8.5, row: 15.0, minCol: 4.5, maxCol: 13.5, minRow: 12, maxRow: 16.2 },
          { id: 'graveyard-spirit-se', col: 21.0, row: 15.0, minCol: 16.5, maxCol: 25.5, minRow: 12, maxRow: 16.2 },
        ];
        for (const s of spawnSpots) {
          const sx = s.col * T;
          const sy = s.row * T;
          this.hostiles.push({
            id: s.id,
            kind: 'graveyard_spirit',
            sheetAssetKey: 'enemyEspiritoCemiterioSheet',
            names: {
              'pt-BR': 'Espírito do Cemitério',
              en: 'Graveyard Spirit',
            },
            x: sx,
            y: sy,
            homeX: sx,
            homeY: sy,
            vx: 0,
            vy: 0,
            bounds: {
              minX: s.minCol * T,
              maxX: s.maxCol * T,
              minY: s.minRow * T,
              maxY: s.maxRow * T,
            },
            targetX: sx + 28,
            targetY: sy - 16,
            waitTimer: 0.4 + Math.random() * 0.9,
            hp: 48,
            maxHp: 48,
            damage: 14,
            speed: 38,
            chaseSpeed: 64,
            aggroRadius: 175,
            attackRadius: 28,
            dir: Math.random() < 0.5 ? 'left' : 'right',
            isMoving: true,
            animFrame: 0,
            animTimer: 0,
            animTime: Math.random() * 5,
            alertTimer: 0,
            hitFlashTimer: 0,
            invulnTimer: 0,
            telegraphTimer: 0,
            attackCooldown: 0.4,
            size: 42,
            defeated: false,
            fadeAlpha: 0.05,
            fadingOut: false,
          });
        }
      }
    } else {
      // Dawn / Daytime: smoothly fade out all lingering spirits and reset flag for next night
      this.graveyardSpiritsSpawnedTonight = false;
      for (const h of this.hostiles) {
        if (h.kind === 'graveyard_spirit' && !h.defeated) {
          h.fadingOut = true;
          h.telegraphTimer = 0;
          h.alertTimer = 0;
          h.fadeAlpha = Math.max(0, (h.fadeAlpha ?? 1) - safeDt * 0.75);
          if (h.fadeAlpha <= 0.01) {
            h.defeated = true;
          }
        }
      }
      this.hostiles = this.hostiles.filter((h) => !(h.kind === 'graveyard_spirit' && h.defeated));
    }
  }

  public updateHostiles(
    dt: number,
    playerX: number,
    playerY: number,
    frozen = false
  ): {
    playerHit: boolean;
    damage: number;
    knockX: number;
    knockY: number;
    attackerName: Record<Language, string> | null;
  } {
    const safeDt = Math.min(Math.max(dt, 0), 0.05);
    const result: {
      playerHit: boolean;
      damage: number;
      knockX: number;
      knockY: number;
      attackerName: Record<Language, string> | null;
    } = { playerHit: false, damage: 0, knockX: 0, knockY: 0, attackerName: null };

    for (const h of this.hostiles) {
      if (h.defeated) continue;
      h.animTime += safeDt;
      if (h.hitFlashTimer > 0) h.hitFlashTimer = Math.max(0, h.hitFlashTimer - safeDt);
      if (h.invulnTimer > 0) h.invulnTimer = Math.max(0, h.invulnTimer - safeDt);
      if (h.attackCooldown > 0) h.attackCooldown = Math.max(0, h.attackCooldown - safeDt);
      if (frozen || h.fadingOut) {
        h.isMoving = false;
        h.telegraphTimer = 0;
        continue;
      }

      const isFloating = h.kind === 'espectro' || h.kind === 'graveyard_spirit';

      // Apply knockback velocity decay
      if (Math.hypot(h.vx, h.vy) > 4) {
        const kx = h.x + h.vx * safeDt;
        const ky = h.y + h.vy * safeDt;
        if (isFloating || !this.collidesWithWorld(kx, h.y, 10, 12)) {
          h.x = Math.max(3.5 * this.tileSize, Math.min(this.width - 3.5 * this.tileSize, kx));
        }
        if (isFloating || !this.collidesWithWorld(h.x, ky, 10, 12)) {
          h.y = Math.max(3.5 * this.tileSize, Math.min(this.height - 3.0 * this.tileSize, ky));
        }
        h.vx *= Math.pow(0.06, safeDt);
        h.vy *= Math.pow(0.06, safeDt);
      }

      const toPlayerX = playerX - h.x;
      const toPlayerY = playerY - h.y;
      const distPlayer = Math.hypot(toPlayerX, toPlayerY);
      const distHome = Math.hypot(h.x - h.homeX, h.y - h.homeY);

      if (distPlayer <= h.aggroRadius && distHome < 320) {
        // Territorial alert & pursuit with fair 0.38s attack telegraph windup!
        h.alertTimer = Math.min(1.5, h.alertTimer + safeDt * 3.5);
        if (h.telegraphTimer > 0) {
          h.telegraphTimer -= safeDt;
          h.isMoving = false;
          if (h.telegraphTimer <= 0) {
            h.telegraphTimer = 0;
            h.attackCooldown = 1.2;
            if (distPlayer <= h.attackRadius + 14) {
              result.playerHit = true;
              result.damage = Math.max(result.damage, h.damage);
              const nx = distPlayer > 0.1 ? toPlayerX / distPlayer : 0;
              const ny = distPlayer > 0.1 ? toPlayerY / distPlayer : 1;
              result.knockX = nx * 24;
              result.knockY = ny * 24;
              result.attackerName = h.names;
            }
          }
          continue;
        }
        if (distPlayer <= h.attackRadius && h.attackCooldown <= 0) {
          h.telegraphTimer = 0.38;
          h.isMoving = false;
          continue;
        }
        if (distPlayer > 14) {
          const step = h.chaseSpeed * safeDt;
          const oldX = h.x;
          const oldY = h.y;
          const dirX = toPlayerX / distPlayer;
          const dirY = toPlayerY / distPlayer;
          const minBoundX = 3.5 * this.tileSize;
          const maxBoundX = this.width - 3.5 * this.tileSize;
          const minBoundY = 3.5 * this.tileSize;
          const maxBoundY = this.height - 3.0 * this.tileSize;

          if (h.steerTimer && h.steerTimer > 0) {
            h.steerTimer = Math.max(0, h.steerTimer - safeDt);
          }
          if (h.retreatTimer && h.retreatTimer > 0) {
            h.retreatTimer = Math.max(0, h.retreatTimer - safeDt);
          }

          if (isFloating) {
            h.x = Math.max(minBoundX, Math.min(maxBoundX, h.x + dirX * step));
            h.y = Math.max(minBoundY, Math.min(maxBoundY, h.y + dirY * step));
          } else {
            // Grounded pursuit (Swamp Alligators): locked corner-detour steering + smooth retreat if wedged > 1.0s
            const tryMove = (dxStep: number, dyStep: number): number => {
              const startX = h.x;
              const startY = h.y;
              const candX = Math.max(minBoundX, Math.min(maxBoundX, h.x + dxStep));
              if (!this.collidesWithWorld(candX, h.y, 10, 12)) {
                h.x = candX;
              }
              const candY = Math.max(minBoundY, Math.min(maxBoundY, h.y + dyStep));
              if (!this.collidesWithWorld(h.x, candY, 10, 12)) {
                h.y = candY;
              }
              return Math.hypot(h.x - startX, h.y - startY);
            };

            const probeDist = 14;
            const canMoveAxis = (axis: 'x' | 'y', sign: 1 | -1): boolean => {
              const px = axis === 'x' ? h.x + sign * probeDist : h.x;
              const py = axis === 'y' ? h.y + sign * probeDist : h.y;
              if (px < minBoundX || px > maxBoundX || py < minBoundY || py > maxBoundY) {
                return false;
              }
              return !this.collidesWithWorld(px, py, 10, 12);
            };

            if ((h.retreatTimer ?? 0) > 0) {
              // Smoothly back away toward pond/spawn center instead of jittering in a corner
              const toHomeX = h.homeX - h.x;
              const toHomeY = h.homeY - h.y;
              const homeDist = Math.hypot(toHomeX, toHomeY);
              if (homeDist > 6) {
                const retreatStep = h.speed * safeDt;
                tryMove((toHomeX / homeDist) * retreatStep, (toHomeY / homeDist) * retreatStep);
              } else {
                h.retreatTimer = 0;
              }
            } else if ((h.steerTimer ?? 0) > 0 && h.steerAxis && h.steerSign) {
              // Respect the 0.65s locked axis & sign while clear so the alligator never flips back and forth
              const lockedAxis = h.steerAxis;
              const lockedSign = h.steerSign;
              const oppSign: 1 | -1 = lockedSign === 1 ? -1 : 1;
              if (canMoveAxis(lockedAxis, lockedSign)) {
                if (lockedAxis === 'y') tryMove(0, lockedSign * step);
                else tryMove(lockedSign * step, 0);
              } else if (canMoveAxis(lockedAxis, oppSign)) {
                // Only switch direction when current side is blocked; keep lock for 0.65s
                h.steerSign = oppSign;
                h.steerTimer = 0.65;
                if (lockedAxis === 'y') tryMove(0, oppSign * step);
                else tryMove(oppSign * step, 0);
              } else {
                // Both sides on locked axis blocked: try perpendicular axis toward open space or home
                const perpAxis: 'x' | 'y' = lockedAxis === 'y' ? 'x' : 'y';
                const homePref: 1 | -1 =
                  perpAxis === 'x'
                    ? h.homeX >= h.x
                      ? 1
                      : -1
                    : h.homeY >= h.y
                    ? 1
                    : -1;
                const homeOpp: 1 | -1 = homePref === 1 ? -1 : 1;
                if (canMoveAxis(perpAxis, homePref)) {
                  h.steerAxis = perpAxis;
                  h.steerSign = homePref;
                  h.steerTimer = 0.65;
                  if (perpAxis === 'y') tryMove(0, homePref * step);
                  else tryMove(homePref * step, 0);
                } else if (canMoveAxis(perpAxis, homeOpp)) {
                  h.steerAxis = perpAxis;
                  h.steerSign = homeOpp;
                  h.steerTimer = 0.65;
                  if (perpAxis === 'y') tryMove(0, homeOpp * step);
                  else tryMove(homeOpp * step, 0);
                } else {
                  h.steerTimer = 0;
                  h.steerAxis = undefined;
                  h.steerSign = undefined;
                }
              }
            } else {
              const directMoved = tryMove(dirX * step, dirY * step);
              if (directMoved < step * 0.45) {
                const primaryXBlocked =
                  Math.abs(dirX) >= Math.abs(dirY) ||
                  this.collidesWithWorld(h.x + Math.sign(dirX || 1) * 8, h.y, 10, 12);
                const slideAxis: 'x' | 'y' = primaryXBlocked ? 'y' : 'x';
                const altAxis: 'x' | 'y' = slideAxis === 'y' ? 'x' : 'y';
                const pref: 1 | -1 =
                  slideAxis === 'y'
                    ? toPlayerY >= 0
                      ? 1
                      : -1
                    : toPlayerX >= 0
                    ? 1
                    : -1;
                const opp: 1 | -1 = pref === 1 ? -1 : 1;

                let chosenSign: 1 | -1 | null = null;
                if (canMoveAxis(slideAxis, pref)) {
                  chosenSign = pref;
                } else if (canMoveAxis(slideAxis, opp)) {
                  chosenSign = opp;
                }

                const slideStep = Math.max(0.5, step - directMoved);
                if (chosenSign !== null) {
                  h.steerAxis = slideAxis;
                  h.steerSign = chosenSign;
                  h.steerTimer = 0.65;
                  if (slideAxis === 'y') tryMove(0, chosenSign * slideStep);
                  else tryMove(chosenSign * slideStep, 0);
                } else {
                  // Both sides of slideAxis blocked: pivot onto altAxis toward open side
                  const altPref: 1 | -1 =
                    altAxis === 'x'
                      ? h.homeX >= h.x
                        ? 1
                        : -1
                      : h.homeY >= h.y
                      ? 1
                      : -1;
                  const altOpp: 1 | -1 = altPref === 1 ? -1 : 1;
                  const altSign: 1 | -1 = canMoveAxis(altAxis, altPref)
                    ? altPref
                    : canMoveAxis(altAxis, altOpp)
                    ? altOpp
                    : altPref;
                  h.steerAxis = altAxis;
                  h.steerSign = altSign;
                  h.steerTimer = 0.65;
                  if (altAxis === 'x') tryMove(altSign * slideStep, 0);
                  else tryMove(0, altSign * slideStep);
                }
              } else {
                h.steerSign = undefined;
                h.steerAxis = undefined;
              }
            }

            // Detect corner-trapped stagnation within a 4px radius for > 1.0s and retreat smoothly to pond/spawn center
            if (h.stuckAnchorX === undefined || h.stuckAnchorY === undefined) {
              h.stuckAnchorX = h.x;
              h.stuckAnchorY = h.y;
              h.stuckTimer = 0;
            } else if (Math.hypot(h.x - h.stuckAnchorX, h.y - h.stuckAnchorY) <= 4) {
              h.stuckTimer = (h.stuckTimer ?? 0) + safeDt;
              if (h.stuckTimer > 1.0) {
                h.retreatTimer = 0.85;
                h.stuckTimer = 0;
                h.stuckAnchorX = h.x;
                h.stuckAnchorY = h.y;
                h.steerTimer = 0;
                h.steerAxis = undefined;
                h.steerSign = undefined;
              }
            } else {
              h.stuckAnchorX = h.x;
              h.stuckAnchorY = h.y;
              h.stuckTimer = 0;
            }
          }

          const actualDx = h.x - oldX;
          const actualDy = h.y - oldY;
          h.isMoving = Math.hypot(actualDx, actualDy) > 0.15;
          const faceX = h.isMoving ? actualDx : toPlayerX;
          const faceY = h.isMoving ? actualDy : toPlayerY;
          if (Math.abs(faceX) >= Math.abs(faceY)) {
            h.dir = faceX < 0 ? 'left' : 'right';
          } else {
            h.dir = faceY < 0 ? 'up' : 'down';
          }
        }
      } else {
        if (h.alertTimer > 0) h.alertTimer = Math.max(0, h.alertTimer - safeDt * 2.2);
        if (h.waitTimer > 0) {
          h.waitTimer -= safeDt;
          h.isMoving = false;
          if (h.waitTimer <= 0) {
            h.targetX = h.bounds.minX + Math.random() * Math.max(12, h.bounds.maxX - h.bounds.minX);
            h.targetY = h.bounds.minY + Math.random() * Math.max(12, h.bounds.maxY - h.bounds.minY);
          }
        } else {
          const dx = h.targetX - h.x;
          const dy = h.targetY - h.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 6) {
            h.isMoving = false;
            h.waitTimer = 1.2 + Math.random() * 2.0;
          } else {
            const step = Math.min(dist, h.speed * safeDt);
            const nx = h.x + (dx / dist) * step;
            const ny = h.y + (dy / dist) * step;
            let moved = false;
            if (isFloating || !this.collidesWithWorld(nx, h.y, 10, 12)) {
              h.x = nx;
              moved = true;
            }
            if (isFloating || !this.collidesWithWorld(h.x, ny, 10, 12)) {
              h.y = ny;
              moved = true;
            }
            if (!moved) {
              h.isMoving = false;
              h.waitTimer = 0.8 + Math.random();
            } else {
              h.isMoving = true;
              if (Math.abs(dx) >= Math.abs(dy)) h.dir = dx < 0 ? 'left' : 'right';
              else h.dir = dy < 0 ? 'up' : 'down';
            }
          }
        }
      }

      if (h.isMoving || isFloating) {
        h.animTimer += safeDt;
        const fps = h.alertTimer > 0.2 ? 8.5 : 6.0;
        if (h.animTimer >= 1 / fps) {
          h.animTimer -= 1 / fps;
          h.animFrame = (h.animFrame + 1) % 4;
        }
      } else {
        h.animFrame = 0;
      }
    }

    return result;
  }

  public strikeHostiles(
    px: number,
    py: number,
    facing: 'north' | 'south' | 'east' | 'west',
    range: number,
    damage: number
  ): Array<{ hostile: HostileCreatureEntity; defeated: boolean; damage: number }> {
    const fdx = facing === 'east' ? 1 : facing === 'west' ? -1 : 0;
    const fdy = facing === 'south' ? 1 : facing === 'north' ? -1 : 0;
    const hits: Array<{ hostile: HostileCreatureEntity; defeated: boolean; damage: number }> = [];

    for (const h of this.hostiles) {
      if (h.defeated || h.fadingOut || h.invulnTimer > 0) continue;
      const dx = h.x - px;
      const dy = h.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist > range) continue;
      const dot = dist > 1 ? (dx * fdx + dy * fdy) / dist : 1;
      if (dist > 34 && dot < -0.15) continue;

      h.hp = Math.max(0, h.hp - damage);
      h.hitFlashTimer = 0.22;
      h.invulnTimer = 0.35;
      h.telegraphTimer = 0;
      h.alertTimer = 1.4;
      const push = dist > 1 ? 150 / dist : 1;
      h.vx = dx * push;
      h.vy = dy * push;
      const defeated = h.hp <= 0;
      if (defeated) {
        h.defeated = true;
      }
      hits.push({ hostile: h, defeated, damage });
    }
    return hits;
  }

  public spawnWorldArrow(
    px: number,
    py: number,
    facing: 'north' | 'south' | 'east' | 'west',
    damage: number
  ): void {
    const speed = 340;
    const vx = facing === 'east' ? speed : facing === 'west' ? -speed : 0;
    const vy = facing === 'south' ? speed : facing === 'north' ? -speed : 0;
    this.worldArrows.push({
      id: this.nextWorldArrowId++,
      x: px + (vx !== 0 ? Math.sign(vx) * 14 : 0),
      y: py - 10 + (vy !== 0 ? Math.sign(vy) * 14 : 0),
      vx,
      vy,
      damage,
      life: 1.25,
      kind: 'forest_arrow',
    });
  }

  public spawnWorldMistBolt(
    px: number,
    py: number,
    facing: 'north' | 'south' | 'east' | 'west',
    damage: number
  ): void {
    const speed = 260;
    const vx = facing === 'east' ? speed : facing === 'west' ? -speed : 0;
    const vy = facing === 'south' ? speed : facing === 'north' ? -speed : 0;
    this.worldArrows.push({
      id: this.nextWorldArrowId++,
      x: px + (vx !== 0 ? Math.sign(vx) * 14 : 0),
      y: py - 6 + (vy !== 0 ? Math.sign(vy) * 14 : 0),
      vx,
      vy,
      damage,
      life: 1.4,
      kind: 'mist_bolt',
    });
  }

  public updateWorldArrows(
    dt: number
  ): Array<{
    hostile: HostileCreatureEntity;
    defeated: boolean;
    damage: number;
    x: number;
    y: number;
    kind: 'forest_arrow' | 'mist_bolt';
  }> {
    const hits: Array<{
      hostile: HostileCreatureEntity;
      defeated: boolean;
      damage: number;
      x: number;
      y: number;
      kind: 'forest_arrow' | 'mist_bolt';
    }> = [];
    for (let i = this.worldArrows.length - 1; i >= 0; i--) {
      const a = this.worldArrows[i];
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.life -= dt;
      if (a.life <= 0 || a.x < 8 || a.x > this.width - 8 || a.y < 8 || a.y > this.height - 8) {
        this.worldArrows.splice(i, 1);
        continue;
      }
      const projKind = a.kind ?? 'forest_arrow';
      let hitHostile = false;
      for (const h of this.hostiles) {
        if (h.defeated || h.invulnTimer > 0) continue;
        if (Math.hypot(h.x - a.x, h.y - 10 - a.y) <= 26) {
          // Forest Bow deals +30% bonus damage vs Specters & Swamp Alligators; Mist Staff scales with Wisdom
          const bonusMult =
            projKind === 'forest_arrow' && (h.kind === 'espectro' || h.kind === 'jacare') ? 1.3 : 1;
          const finalDmg = Math.round(a.damage * bonusMult);
          h.hp = Math.max(0, h.hp - finalDmg);
          h.hitFlashTimer = 0.24;
          h.invulnTimer = 0.35;
          h.telegraphTimer = 0;
          h.alertTimer = 1.6;
          const mag = Math.max(1, Math.hypot(a.vx, a.vy));
          h.vx = (a.vx / mag) * (projKind === 'mist_bolt' ? 140 : 155);
          h.vy = (a.vy / mag) * (projKind === 'mist_bolt' ? 140 : 155);
          const defeated = h.hp <= 0;
          if (defeated) h.defeated = true;
          hits.push({ hostile: h, defeated, damage: finalDmg, x: h.x, y: h.y, kind: projKind });
          hitHostile = true;
          break;
        }
      }
      if (hitHostile) {
        this.worldArrows.splice(i, 1);
      }
    }
    return hits;
  }

  public strikeAnimals(
    px: number,
    py: number,
    facing: 'north' | 'south' | 'east' | 'west',
    range: number,
    damage: number
  ): Array<{ animal: WorldAnimalEntity; defeated: boolean; damage: number }> {
    const fdx = facing === 'east' ? 1 : facing === 'west' ? -1 : 0;
    const fdy = facing === 'south' ? 1 : facing === 'north' ? -1 : 0;
    const hits: Array<{ animal: WorldAnimalEntity; defeated: boolean; damage: number }> = [];

    for (const a of this.animals) {
      if (a.hunted || a.mountedHidden || a.invulnTimer > 0) continue;
      if (a.role === 'pet') continue; // Household adopted pets stay safe from hunting strikes
      const dx = a.x - px;
      const dy = a.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist > range) continue;
      const dot = dist > 1 ? (dx * fdx + dy * fdy) / dist : 1;
      if (dist > 34 && dot < -0.15) continue;

      a.hp = Math.max(0, a.hp - damage);
      a.hitFlashTimer = 0.24;
      a.invulnTimer = 0.35;
      // Flee briefly away from the player
      const fleeDist = Math.max(1, dist);
      a.targetX = Math.max(a.bounds.minX, Math.min(a.bounds.maxX, a.x + (dx / fleeDist) * 86));
      a.targetY = Math.max(a.bounds.minY, Math.min(a.bounds.maxY, a.y + (dy / fleeDist) * 86));
      a.waitTimer = 0;

      const defeated = a.hp <= 0;
      if (defeated) {
        a.hunted = true;
      }
      hits.push({ animal: a, defeated, damage });
    }
    return hits;
  }

  public checkWorldArrowAnimalHits(): Array<{ animal: WorldAnimalEntity; defeated: boolean; damage: number }> {
    const hits: Array<{ animal: WorldAnimalEntity; defeated: boolean; damage: number }> = [];
    for (let i = this.worldArrows.length - 1; i >= 0; i--) {
      const arrow = this.worldArrows[i];
      let hitAny = false;
      for (const a of this.animals) {
        if (a.hunted || a.mountedHidden || a.invulnTimer > 0 || a.role === 'pet') continue;
        if (Math.hypot(a.x - arrow.x, a.y - 10 - arrow.y) <= 26) {
          a.hp = Math.max(0, a.hp - arrow.damage);
          a.hitFlashTimer = 0.24;
          a.invulnTimer = 0.35;
          a.waitTimer = 0;
          const defeated = a.hp <= 0;
          if (defeated) {
            a.hunted = true;
          }
          hits.push({ animal: a, defeated, damage: arrow.damage });
          hitAny = true;
          break;
        }
      }
      if (hitAny) {
        this.worldArrows.splice(i, 1);
      }
    }
    return hits;
  }

  public respawnWildlifeDaily(): void {
    for (const a of this.animals) {
      if (a.role === 'wildlife' && a.hunted) {
        a.hunted = false;
        a.hp = a.maxHp;
        a.x = a.homeX;
        a.y = a.homeY;
        a.hitFlashTimer = 0;
        a.invulnTimer = 0;
      }
    }
  }

  public respawnHostilesDaily(): void {
    for (const h of this.hostiles) {
      h.defeated = false;
      h.hp = h.maxHp;
      h.x = h.homeX;
      h.y = h.homeY;
      h.vx = 0;
      h.vy = 0;
      h.alertTimer = 0;
      h.hitFlashTimer = 0;
      h.invulnTimer = 0;
      h.telegraphTimer = 0;
      h.attackCooldown = 0;
    }
  }

  private populateFarmAnimals(): void {
    // Earned Progression: a brand-new Farm starts with ZERO domestic animals or pets!
    // Adopt Dogs, Cats & Parrots at Loja de Pets in Town Square, and Livestock after Engineer Marcos builds Coop/Barn.
    // Only gentle wild ambient fauna visit the far forested meadow edge (and shelter in rain/night).
    const T = this.tileSize;
    this.animals = [
      this.createAnimal(
        'animal-farm-wild-rabbit',
        'coelho',
        'wildlife',
        'animalCoelhoSheet',
        { 'pt-BR': 'Coelho da Orla', en: 'Meadow Rabbit' },
        5 * T,
        24 * T,
        { minX: 3 * T, maxX: 11 * T, minY: 21 * T, maxY: 27 * T },
        { speed: 32, size: 34 }
      ),
      this.createAnimal(
        'animal-farm-bluebird',
        'passaro_azul',
        'wildlife',
        'faunaPassaroAzul',
        { 'pt-BR': 'Pássaro-Azul do Vale', en: 'Valley Bluebird' },
        24 * T,
        25 * T,
        { minX: 18 * T, maxX: 29 * T, minY: 22 * T, maxY: 28 * T },
        { speed: 34, size: 30, useSingleFrameHd: true, spriteFacesLeft: false }
      ),
    ];
  }

  private populateSquareAnimals(): void {
    const T = this.tileSize;
    this.animals = [
      this.createAnimal(
        'animal-sq-cao-caramelo',
        'cao_caramelo',
        'wildlife',
        'animalCachorroSheet',
        { 'pt-BR': 'Cão Caramelo da Praça', en: 'Square Caramel Dog' },
        18 * T,
        15 * T,
        { minX: 10 * T, maxX: 25 * T, minY: 13 * T, maxY: 22 * T },
        { speed: 30, size: 40 }
      ),
      this.createAnimal(
        'animal-sq-gato-vila',
        'gato_vila',
        'wildlife',
        'animalGatoSheet',
        { 'pt-BR': 'Gato da Vila', en: 'Village Cat' },
        22 * T,
        9 * T,
        { minX: 18 * T, maxX: 28 * T, minY: 7 * T, maxY: 14 * T },
        { speed: 24, size: 34 }
      ),
      this.createAnimal(
        'animal-sq-passaro-azul',
        'passaro_azul',
        'wildlife',
        'faunaPassaroAzul',
        { 'pt-BR': 'Pássaro-Azul da Praça', en: 'Square Bluebird' },
        15 * T,
        23 * T,
        { minX: 9 * T, maxX: 24 * T, minY: 20 * T, maxY: 27 * T },
        { speed: 34, size: 30, useSingleFrameHd: true, spriteFacesLeft: false }
      ),
      this.createAnimal(
        'animal-sq-pato-rio',
        'pato_rio',
        'wildlife',
        'animalPatoSheet',
        { 'pt-BR': 'Pato do Rio Cinzaverde', en: 'River Duck' },
        39 * T,
        18 * T,
        { minX: 37 * T, maxX: 41 * T, minY: 14 * T, maxY: 25 * T },
        { speed: 22, size: 34 }
      ),
    ];
  }

  private populateChurchAnimals(): void {
    const T = this.tileSize;
    this.animals = [
      this.createAnimal(
        'animal-church-crow-1',
        'corvo',
        'wildlife',
        'animalCorvoSheet',
        { 'pt-BR': 'Corvo do Campanário', en: 'Belfry Crow' },
        29 * T,
        15 * T,
        { minX: 25 * T, maxX: 35 * T, minY: 11 * T, maxY: 20 * T },
        { speed: 28, size: 32 }
      ),
      this.createAnimal(
        'animal-church-bluebird',
        'passaro_azul',
        'wildlife',
        'faunaPassaroAzul',
        { 'pt-BR': 'Pássaro-Azul do Adro', en: 'Chapel Bluebird' },
        10 * T,
        19 * T,
        { minX: 6 * T, maxX: 16 * T, minY: 16 * T, maxY: 24 * T },
        { speed: 30, size: 30, useSingleFrameHd: true, spriteFacesLeft: false }
      ),
      this.createAnimal(
        'animal-church-cat',
        'gato_vila',
        'wildlife',
        'animalGatoSheet',
        { 'pt-BR': 'Gato do Campanário', en: 'Bell-Tower Cat' },
        19 * T,
        13 * T,
        { minX: 14 * T, maxX: 24 * T, minY: 11 * T, maxY: 17 * T },
        { speed: 22, size: 34 }
      ),
    ];
  }

  private populateWoodsAnimals(): void {
    const T = this.tileSize;
    this.animals = [
      this.createAnimal(
        'animal-woods-rabbit-1',
        'coelho',
        'wildlife',
        'animalCoelhoSheet',
        { 'pt-BR': 'Coelho do Bosque', en: 'Woodland Rabbit' },
        27 * T,
        16 * T,
        { minX: 23 * T, maxX: 35 * T, minY: 12 * T, maxY: 22 * T },
        { speed: 36, size: 34 }
      ),
      this.createAnimal(
        'animal-woods-fox-1',
        'raposa',
        'wildlife',
        'animalRaposaSheet',
        { 'pt-BR': 'Raposa da Bruma', en: 'Mist Fox' },
        12 * T,
        21 * T,
        { minX: 6 * T, maxX: 20 * T, minY: 17 * T, maxY: 27 * T },
        { speed: 38, size: 42 }
      ),
      this.createAnimal(
        'animal-woods-squirrel-1',
        'esquilo',
        'wildlife',
        'faunaEsquilo',
        { 'pt-BR': 'Esquilo das Pinhas', en: 'Pinecone Squirrel' },
        19 * T,
        12 * T,
        { minX: 14 * T, maxX: 26 * T, minY: 9 * T, maxY: 17 * T },
        { speed: 40, size: 30, useSingleFrameHd: true, spriteFacesLeft: true }
      ),
      this.createAnimal(
        'animal-woods-deer',
        'cervo',
        'wildlife',
        'animalCervoSheet',
        { 'pt-BR': 'Cervo da Névoa', en: 'Mist Deer' },
        33 * T,
        20 * T,
        { minX: 27 * T, maxX: 38 * T, minY: 15 * T, maxY: 26 * T },
        { speed: 26, size: 54, interactRadius: 56 }
      ),
    ];
  }

  private populateQuarryAnimals(): void {
    const T = this.tileSize;
    this.animals = [
      this.createAnimal(
        'animal-quarry-fox',
        'raposa',
        'wildlife',
        'animalRaposaSheet',
        { 'pt-BR': 'Raposa das Pedras', en: 'Quarry Fox' },
        12 * T,
        13 * T,
        { minX: 7 * T, maxX: 19 * T, minY: 10 * T, maxY: 16 * T },
        { speed: 36, size: 40 }
      ),
      this.createAnimal(
        'animal-quarry-squirrel',
        'esquilo',
        'wildlife',
        'faunaEsquilo',
        { 'pt-BR': 'Esquilo da Encosta', en: 'Hillside Squirrel' },
        22 * T,
        9 * T,
        { minX: 17 * T, maxX: 26 * T, minY: 7 * T, maxY: 13 * T },
        { speed: 38, size: 30, useSingleFrameHd: true, spriteFacesLeft: true }
      ),
    ];
  }

  private populateWaterfallAnimals(): void {
    const T = this.tileSize;
    this.animals = [
      this.createAnimal(
        'animal-waterfall-duck',
        'pato_rio',
        'wildlife',
        'animalPatoSheet',
        { 'pt-BR': 'Pato da Cachoeira', en: 'Waterfall Duck' },
        15 * T,
        11 * T,
        { minX: 11 * T, maxX: 19 * T, minY: 10 * T, maxY: 12 * T },
        { speed: 22, size: 34 }
      ),
      this.createAnimal(
        'animal-waterfall-deer',
        'cervo',
        'wildlife',
        'animalCervoSheet',
        { 'pt-BR': 'Cervo da Nascente', en: 'Spring Deer' },
        13 * T,
        14 * T,
        { minX: 9 * T, maxX: 21 * T, minY: 12 * T, maxY: 16 * T },
        { speed: 24, size: 52 }
      ),
      this.createAnimal(
        'animal-waterfall-bluebird',
        'passaro_azul',
        'wildlife',
        'faunaPassaroAzul',
        { 'pt-BR': 'Pássaro-Azul da Cascata', en: 'Cascade Bluebird' },
        22 * T,
        13 * T,
        { minX: 18 * T, maxX: 26 * T, minY: 12 * T, maxY: 15 * T },
        { speed: 34, size: 30, useSingleFrameHd: true, spriteFacesLeft: false }
      ),
    ];
  }

  private populateBeachAnimals(): void {
    const T = this.tileSize;
    this.animals = [
      this.createAnimal(
        'animal-beach-gull-1',
        'gaivota',
        'wildlife',
        'animalGaivotaSheet',
        { 'pt-BR': 'Gaivota do Cais', en: 'Pier Seagull' },
        28 * T,
        8 * T,
        { minX: 21 * T, maxX: 36 * T, minY: 5 * T, maxY: 10 * T },
        { speed: 34, size: 32 }
      ),
      this.createAnimal(
        'animal-beach-gull-2',
        'gaivota',
        'wildlife',
        'animalGaivotaSheet',
        { 'pt-BR': 'Gaivota Costeira', en: 'Coastal Seagull' },
        39 * T,
        9 * T,
        { minX: 34 * T, maxX: 44 * T, minY: 6 * T, maxY: 11 * T },
        { speed: 32, size: 32 }
      ),
      this.createAnimal(
        'animal-beach-duck',
        'pato_rio',
        'wildlife',
        'animalPatoSheet',
        { 'pt-BR': 'Pato da Foz', en: 'Estuary Duck' },
        16 * T,
        12 * T,
        { minX: 11 * T, maxX: 22 * T, minY: 10 * T, maxY: 14 * T },
        { speed: 22, size: 34 }
      ),
      this.createAnimal(
        'animal-beach-caramel-dog',
        'cao_caramelo',
        'wildlife',
        'animalCachorroSheet',
        { 'pt-BR': 'Caramelo da Orla', en: 'Boardwalk Caramel Dog' },
        19 * T,
        8 * T,
        { minX: 13 * T, maxX: 26 * T, minY: 6 * T, maxY: 11 * T },
        { speed: 30, size: 40 }
      ),
    ];
  }

  private populateGraveyardAnimals(): void {
    const T = this.tileSize;
    this.animals = [
      this.createAnimal(
        'animal-grave-crow-1',
        'corvo',
        'wildlife',
        'animalCorvoSheet',
        { 'pt-BR': 'Corvo da Cripta', en: 'Crypt Crow' },
        9 * T,
        5 * T,
        { minX: 4 * T, maxX: 14 * T, minY: 4 * T, maxY: 13 * T },
        { speed: 36, size: 32 }
      ),
      this.createAnimal(
        'animal-grave-crow-2',
        'corvo',
        'wildlife',
        'animalCorvoSheet',
        { 'pt-BR': 'Corvo das Lápides', en: 'Graveyard Crow' },
        21 * T,
        7 * T,
        { minX: 16 * T, maxX: 26 * T, minY: 4 * T, maxY: 14 * T },
        { speed: 38, size: 32 }
      ),
      this.createAnimal(
        'animal-grave-crow-3',
        'corvo',
        'wildlife',
        'animalCorvoSheet',
        { 'pt-BR': 'Corvo do Crepúsculo', en: 'Twilight Crow' },
        15 * T,
        15 * T,
        { minX: 6 * T, maxX: 24 * T, minY: 10 * T, maxY: 16 * T },
        { speed: 34, size: 30 }
      ),
    ];
  }

  private collidesWithWorld(
    cx: number,
    cy: number,
    halfW: number,
    height: number,
    ignoreRef?: Rect
  ): boolean {
    const x1 = cx - halfW;
    const y1 = cy - height;
    const x2 = cx + halfW;
    const y2 = cy;
    for (const col of this.colliders) {
      if (col === ignoreRef) continue;
      if (x1 < col.x + col.w && x2 > col.x && y1 < col.y + col.h && y2 > col.y) {
        return true;
      }
    }
    return false;
  }

  public updateAnimals(dt: number, frozen = false, shelterWildlife = false): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.05);
    const FLYING_BIRD_SPECIES = new Set<AnimalSpecies>([
      'gaivota',
      'corvo',
      'passaro_azul',
      'papagaio',
    ]);
    for (const a of this.animals) {
      if (a.mountedHidden || a.hunted) continue;
      // Wild & urban fauna take cover during rain, storm, or night (domestic livestock & nocturnal Graveyard crows remain active)
      const isNocturnalGraveCrow = this.id === 'graveyard' && a.species === 'corvo';
      a.shelteredHidden = shelterWildlife && a.role === 'wildlife' && !isNocturnalGraveCrow;
      if (a.shelteredHidden) {
        a.isMoving = false;
        a.isFlying = false;
        a.altitude = 0;
        a.vx = 0;
        a.vy = 0;
        continue;
      }
      a.animTime += safeDt;
      if (a.hitFlashTimer > 0) a.hitFlashTimer = Math.max(0, a.hitFlashTimer - safeDt);
      if (a.invulnTimer > 0) a.invulnTimer = Math.max(0, a.invulnTimer - safeDt);
      if (frozen) {
        a.isMoving = false;
        a.vx = 0;
        a.vy = 0;
        a.animFrame = 0;
        a.animTimer = 0;
        continue;
      }

      const isBird = FLYING_BIRD_SPECIES.has(a.species);
      if (isBird) {
        if (a.isFlying) {
          a.flightTimer = (a.flightTimer ?? 0) + safeDt;
          const dur = Math.max(1.6, a.flightDuration ?? 3.0);
          const progress = Math.min(1, a.flightTimer / dur);
          const peak = a.flightPeakAlt ?? 24;
          a.altitude = Math.sin(progress * Math.PI) * peak;
          if (progress >= 1) {
            a.isFlying = false;
            a.altitude = 0;
            a.flightTimer = 0;
            a.flightCooldown = 1.4 + Math.random() * 2.6;
          }
        } else {
          a.altitude = 0;
          a.flightCooldown = Math.max(0, (a.flightCooldown ?? 1.2) - safeDt);
        }
      } else {
        a.isFlying = false;
        a.altitude = 0;
      }

      if (a.waitTimer > 0) {
        a.waitTimer -= safeDt;
        a.isMoving = false;
        a.vx = 0;
        a.vy = 0;
        a.animFrame = 0;
        a.animTimer = 0;
        if (a.waitTimer <= 0) {
          a.targetX = a.bounds.minX + Math.random() * Math.max(8, a.bounds.maxX - a.bounds.minX);
          a.targetY = a.bounds.minY + Math.random() * Math.max(8, a.bounds.maxY - a.bounds.minY);
          // Birds periodically take off and soar across their territory using real 4x1 flight spritesheets!
          if (isBird && (a.flightCooldown ?? 0) <= 0 && Math.hypot(a.targetX - a.x, a.targetY - a.y) > 24) {
            a.isFlying = true;
            a.flightTimer = 0;
            const flightSpeed = a.speed * 1.95;
            const flightDist = Math.hypot(a.targetX - a.x, a.targetY - a.y);
            a.flightDuration = Math.max(1.8, Math.min(4.0, flightDist / Math.max(28, flightSpeed)));
            a.flightPeakAlt = a.species === 'gaivota' ? 32 : 26;
            a.altitude = 2;
          }
        }
        continue;
      }

      const dx = a.targetX - a.x;
      const dy = a.targetY - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 5) {
        a.isMoving = false;
        a.isFlying = false;
        a.altitude = 0;
        a.vx = 0;
        a.vy = 0;
        a.animFrame = 0;
        a.animTimer = 0;
        a.waitTimer = isBird ? 1.0 + Math.random() * 2.0 : 1.8 + Math.random() * 3.2;
        if (isBird) a.flightCooldown = 1.2 + Math.random() * 2.4;
        continue;
      }

      const prevX = a.x;
      const prevY = a.y;
      const moveSpeed = a.isFlying ? a.speed * 1.8 : a.speed;
      const step = Math.min(dist, moveSpeed * safeDt);
      const nextX = a.x + (dx / dist) * step;
      const nextY = a.y + (dy / dist) * step;

      let moved = false;
      const airborne = Boolean(a.isFlying && (a.altitude ?? 0) > 4);
      if (airborne || !this.collidesWithWorld(nextX, a.y, 9, 10)) {
        a.x = nextX;
        moved = true;
      }
      if (airborne || !this.collidesWithWorld(a.x, nextY, 9, 10)) {
        a.y = nextY;
        moved = true;
      }

      if (!moved) {
        // Blocked by fence, tree, building, or wall — pause cleanly and pick a fresh open target
        a.isMoving = false;
        a.isFlying = false;
        a.altitude = 0;
        a.vx = 0;
        a.vy = 0;
        a.animFrame = 0;
        a.animTimer = 0;
        a.waitTimer = 0.8 + Math.random() * 1.4;
        continue;
      }

      const invDt = safeDt > 0.0001 ? 1 / safeDt : 0;
      a.vx = (a.x - prevX) * invDt;
      a.vy = (a.y - prevY) * invDt;
      a.isMoving = Math.abs(a.vx) + Math.abs(a.vy) > 0.01;
      if (Math.abs(a.vx) > 0.2) {
        a.facingLeft = a.vx < 0;
      }
      if (Math.abs(a.vx) >= Math.abs(a.vy)) {
        a.dir = a.vx < 0 ? 'left' : 'right';
      } else {
        a.dir = a.vy < 0 ? 'up' : 'down';
      }

      // Real 4x4 spritesheet walk/flight cycle (~7 FPS walking, ~10 FPS flying)
      const frameStep = a.isFlying ? 1 / 10 : 1 / 7;
      a.animTimer += safeDt;
      if (a.animTimer >= frameStep) {
        a.animTimer -= frameStep;
        a.animFrame = (a.animFrame + 1) % 4;
      }
    }
  }

  public getNearestAnimal(px: number, py: number): WorldAnimalEntity | null {
    let best: WorldAnimalEntity | null = null;
    let bestDist = Infinity;
    for (const a of this.animals) {
      if (a.mountedHidden || a.hunted || a.shelteredHidden) continue;
      const dist = Math.hypot(px - a.x, py - a.y);
      if (dist <= a.interactRadius && dist < bestDist) {
        best = a;
        bestDist = dist;
      }
    }
    return best;
  }

  public resetAnimalsDaily(): void {
    for (const a of this.animals) {
      a.pettedToday = false;
      a.collectedToday = false;
    }
  }

  private populateSquareCitizens(): void {
    const T = this.tileSize;
    // Bloco 4: Family residents (Rildo, Samuel, Cauã, Marina, Isabela, etc.) are now full NpcEntity residents!
    // Keep unique non-cloned Town Chronicler Clarice strolling Cinzaverde Square.
    const clariceSpawn = this.findSafeWalkablePoint(16 * T, 21 * T);
    this.citizens = [
      {
        id: 'citizen-sq-clarice',
        names: { 'pt-BR': 'Clarice (Cronista da Praça)', en: 'Clarice (Town Chronicler)' },
        sheetKey: 'clariceSheet',
        portraitNpcId: 'clara',
        portraitAssetKey: 'clariceNeutral',
        ageGroup: 'adult',
        tintHex: '',
        x: clariceSpawn.x,
        y: clariceSpawn.y,
        dir: 'down',
        isMoving: false,
        animFrame: 0,
        animTimer: 0,
        patrolWaypoints: [
          this.findSafeWalkablePoint(10 * T, 21 * T),
          this.findSafeWalkablePoint(22 * T, 21 * T),
          this.findSafeWalkablePoint(22 * T, 15 * T),
          this.findSafeWalkablePoint(12 * T, 15 * T),
        ],
        patrolIndex: 1,
        patrolWaitTimer: 1.8,
        patrolSpeed: 25,
        interactRadius: 54,
        stuckTimer: 0,
        lastCheckX: clariceSpawn.x,
        lastCheckY: clariceSpawn.y,
        bypassTarget: null,
        lines: [
          {
            'pt-BR': 'O rio que desce da Cachoeira até o Pântano da Bruma e o mar é a verdadeira espinha dorsal de Cinzaverde!',
            en: 'The river flowing from the Waterfall down to Mist Swamp and the sea is the true spine of Cinzaverde!',
          },
          {
            'pt-BR': 'Agora você pode visitar as 6 casas de família espalhadas pela vila assim que conquistar 2 corações de amizade com um morador!',
            en: 'You can now visit all 6 family homes across town once you reach 2 hearts of friendship with any resident!',
          },
          {
            'pt-BR': 'O Engenheiro Marcos agora reforma até a Torre do Relógio e o Palco Central da Praça!',
            en: 'Engineer Marcos can now even renovate the Clock Tower and the Central Bandstand right here in the Square!',
          },
        ],
        nextLineIndex: 0,
      },
    ];
  }

  private populateChurchCitizens(): void {
    // Bloco 4: Gabriel Nogueira, Alencar & Ferraz families are now full NpcEntity residents!
    this.citizens = [];
  }

  private populateBeachCitizens(): void {
    // Bloco 4: Moreira family (Raimundo, Lúcia, Tainá) & Matheus Henrique are now full NpcEntity residents!
    this.citizens = [];
  }

  public faceCitizenToward(c: TownCitizenEntity, px: number, py: number): void {
    c.isMoving = false;
    c.animFrame = 0;
    c.animTimer = 0;
    const dx = px - c.x;
    const dy = py - c.y;
    if (Math.hypot(dx, dy) > 2) {
      if (Math.abs(dx) > Math.abs(dy)) {
        c.dir = dx < 0 ? 'left' : 'right';
      } else {
        c.dir = dy < 0 ? 'up' : 'down';
      }
    }
  }

  private findNearestShelterPoint(x: number, y: number): { x: number; y: number } {
    let best: { x: number; y: number } | null = null;
    let bestDist = Infinity;
    for (const door of this.doors) {
      const d = Math.hypot(door.x - x, door.y - y);
      if (d < bestDist) {
        bestDist = d;
        best = { x: door.x, y: door.y };
      }
    }
    if (best) return best;
    const exits = [this.westExitZone, this.eastExitZone, this.northExitZone, this.southExitZone].filter(
      Boolean
    ) as Rect[];
    for (const ex of exits) {
      const cx = ex.x + ex.w * 0.5;
      const cy = ex.y + ex.h * 0.5;
      const d = Math.hypot(cx - x, cy - y);
      if (d < bestDist) {
        bestDist = d;
        best = { x: cx, y: cy };
      }
    }
    return best ?? { x: this.width * 0.5, y: this.height * 0.5 };
  }

  public syncCitizensNightWalkHome(
    minutes: number,
    weather: WeatherId,
    instantSnap = false
  ): void {
    if (isInteriorMap(this.id) || this.citizens.length === 0) return;
    const shouldShelter = minutes >= 20 * 60 || weather === 'rain' || weather === 'storm';

    for (const c of this.citizens) {
      if (shouldShelter) {
        if (instantSnap) {
          c.sheltered = true;
          c.walkingHome = false;
          c.isMoving = false;
        } else if (!c.sheltered && !c.walkingHome) {
          c.walkingHome = true;
          c.patrolWaitTimer = 0;
          c.bypassTarget = null;
          c.homeDoorTarget = this.findNearestShelterPoint(c.x, c.y);
        }
      } else {
        if (c.sheltered || c.walkingHome) {
          c.sheltered = false;
          c.walkingHome = false;
          c.homeDoorTarget = null;
          if (c.patrolWaypoints.length > 0) {
            c.x = c.patrolWaypoints[0].x;
            c.y = c.patrolWaypoints[0].y;
            c.patrolIndex = 0;
          }
        }
      }
    }
  }

  public updateCitizens(
    dt: number,
    playerX: number,
    playerY: number,
    frozen = false,
    weather: WeatherId = 'sunny',
    minutes = 600
  ): void {
    const safeDt = Math.min(Math.max(dt, 0), 0.05);
    const briskMultiplier =
      weather === 'rain' || weather === 'storm' || minutes >= 20 * 60 + 30 ? 1.28 : 1.1;

    for (const c of this.citizens) {
      if (c.sheltered) continue;

      // Visible walk-home routine when curfew/rain hits
      if (c.walkingHome && c.homeDoorTarget) {
        if (frozen) {
          c.isMoving = false;
          c.animFrame = 0;
          continue;
        }
        const target = c.bypassTarget ?? c.homeDoorTarget;
        const dx = target.x - c.x;
        const dy = target.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 12) {
          if (c.bypassTarget) {
            c.bypassTarget = null;
          } else {
            c.sheltered = true;
            c.walkingHome = false;
            c.isMoving = false;
            c.animFrame = 0;
          }
          continue;
        }
        const prevX = c.x;
        const prevY = c.y;
        const step = Math.min(dist, Math.max(46, c.patrolSpeed * briskMultiplier) * safeDt);
        const nextX = c.x + (dx / dist) * step;
        const nextY = c.y + (dy / dist) * step;
        let moved = false;
        if (!this.collidesWithWorld(nextX, c.y, 8, 10)) {
          c.x = nextX;
          moved = true;
        }
        if (!this.collidesWithWorld(c.x, nextY, 8, 10)) {
          c.y = nextY;
          moved = true;
        }
        const movedDist = Math.hypot(c.x - (c.lastCheckX ?? prevX), c.y - (c.lastCheckY ?? prevY));
        if (!moved || movedDist < 2) {
          c.stuckTimer = (c.stuckTimer ?? 0) + safeDt;
        } else {
          c.stuckTimer = 0;
          c.lastCheckX = c.x;
          c.lastCheckY = c.y;
        }
        if (!moved || (c.stuckTimer ?? 0) > 0.55) {
          c.stuckTimer = 0;
          const perpX = -(dy / (dist || 1)) * 42;
          const perpY = (dx / (dist || 1)) * 42;
          const candA = { x: c.x + perpX, y: c.y + perpY };
          const candB = { x: c.x - perpX, y: c.y - perpY };
          if (!c.bypassTarget && !this.collidesWithWorld(candA.x, candA.y, 8, 10)) {
            c.bypassTarget = candA;
          } else if (!c.bypassTarget && !this.collidesWithWorld(candB.x, candB.y, 8, 10)) {
            c.bypassTarget = candB;
          } else {
            // Gently slide toward shelter door without getting trapped forever
            c.bypassTarget = null;
            c.x = nextX;
            c.y = nextY;
          }
        }
        c.isMoving = true;
        if (Math.abs(dx) >= Math.abs(dy)) {
          c.dir = dx < 0 ? 'left' : 'right';
        } else {
          c.dir = dy < 0 ? 'up' : 'down';
        }
        c.animTimer += safeDt * 7.2;
        c.animFrame = Math.floor(c.animTimer) % 4;
        continue;
      }

      const distPlayer = Math.hypot(playerX - c.x, playerY - c.y);
      if (distPlayer <= 66) {
        this.faceCitizenToward(c, playerX, playerY);
        c.stuckTimer = 0;
        continue;
      }
      if (frozen || c.patrolWaypoints.length < 2) {
        c.isMoving = false;
        c.animFrame = 0;
        continue;
      }
      if (c.patrolWaitTimer > 0) {
        c.patrolWaitTimer -= safeDt;
        c.isMoving = false;
        c.animFrame = 0;
        c.stuckTimer = 0;
        continue;
      }
      const activeTarget = c.bypassTarget ?? c.patrolWaypoints[c.patrolIndex % c.patrolWaypoints.length];
      const dx = activeTarget.x - c.x;
      const dy = activeTarget.y - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= 5) {
        if (c.bypassTarget) {
          c.bypassTarget = null;
        } else {
          c.patrolIndex = (c.patrolIndex + 1) % c.patrolWaypoints.length;
          c.patrolWaitTimer = 1.6 + Math.random() * 2.0;
        }
        c.isMoving = false;
        c.animFrame = 0;
        c.stuckTimer = 0;
        continue;
      }
      const prevX = c.x;
      const prevY = c.y;
      const step = Math.min(dist, c.patrolSpeed * safeDt);
      const nextX = c.x + (dx / dist) * step;
      const nextY = c.y + (dy / dist) * step;
      let moved = false;
      if (!this.collidesWithWorld(nextX, c.y, 8, 10)) {
        c.x = nextX;
        moved = true;
      }
      if (!this.collidesWithWorld(c.x, nextY, 8, 10)) {
        c.y = nextY;
        moved = true;
      }

      // Smart anti-stuck detector: if displaced < 2px over 0.6s, steer laterally around obstacle!
      const movedDist = Math.hypot(c.x - (c.lastCheckX ?? prevX), c.y - (c.lastCheckY ?? prevY));
      if (!moved || movedDist < 2) {
        c.stuckTimer = (c.stuckTimer ?? 0) + safeDt;
      } else {
        c.stuckTimer = 0;
        c.lastCheckX = c.x;
        c.lastCheckY = c.y;
      }

      if (!moved || (c.stuckTimer ?? 0) > 0.6) {
        c.stuckTimer = 0;
        c.lastCheckX = c.x;
        c.lastCheckY = c.y;
        const perpX = -(dy / (dist || 1)) * 44;
        const perpY = (dx / (dist || 1)) * 44;
        const candA = { x: c.x + perpX, y: c.y + perpY };
        const candB = { x: c.x - perpX, y: c.y - perpY };
        if (!c.bypassTarget && !this.collidesWithWorld(candA.x, candA.y, 10, 12)) {
          c.bypassTarget = candA;
        } else if (!c.bypassTarget && !this.collidesWithWorld(candB.x, candB.y, 10, 12)) {
          c.bypassTarget = candB;
        } else {
          c.bypassTarget = null;
          c.patrolIndex = (c.patrolIndex + 1) % c.patrolWaypoints.length;
          c.patrolWaitTimer = 0.6;
        }
        c.isMoving = false;
        c.animFrame = 0;
        continue;
      }

      c.isMoving = true;
      if (Math.abs(dx) >= Math.abs(dy)) {
        c.dir = dx < 0 ? 'left' : 'right';
      } else {
        c.dir = dy < 0 ? 'up' : 'down';
      }
      c.animTimer += safeDt * 6.5;
      c.animFrame = Math.floor(c.animTimer) % 4;
    }
  }

  public getNearestCitizen(
    px: number,
    py: number,
    minutes = 600,
    weather: WeatherId = 'sunny'
  ): TownCitizenEntity | null {
    const curfewOrRain =
      !isInteriorMap(this.id) && (minutes >= 20 * 60 || weather === 'rain' || weather === 'storm');
    let best: TownCitizenEntity | null = null;
    let bestDist = Infinity;
    for (const c of this.citizens) {
      if (c.sheltered) continue;
      if (curfewOrRain && !c.walkingHome) continue;
      const dist = Math.hypot(px - c.x, py - c.y);
      if (dist <= c.interactRadius && dist < bestDist) {
        best = c;
        bestDist = dist;
      }
    }
    return best;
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
        ? { x: 0, y: 22 }
        : facing === 'west'
        ? { x: -28, y: -4 }
        : { x: 28, y: -4 };
    const tx = explicitX ?? px + offset.x;
    const ty = explicitY ?? py + offset.y;

    let best: WorldProp | null = null;
    let bestScore = Infinity;
    for (const p of this.props) {
      if (p.kind !== 'tree' || !p.choppable) continue;
      const trunkX = p.x + p.w * 0.5;
      const trunkY = p.sortY - 6;
      // When clicked explicitly, accept clicks anywhere from canopy top to trunk base
      const clampedY =
        explicitY !== undefined
          ? Math.max(p.y + 6, Math.min(p.sortY + 6, explicitY))
          : trunkY;
      const distToTarget = Math.hypot(tx - trunkX, ty - clampedY);
      const distToPlayer = Math.hypot(px - trunkX, py - trunkY);
      if (distToTarget <= 54 && distToPlayer <= 94 && distToTarget < bestScore) {
        best = p;
        bestScore = distToTarget;
      }
    }
    if (best) return best;

    // Facing-hemisphere fallback for keyboard swings so adjacent trunks are never missed
    if (explicitX === undefined && explicitY === undefined) {
      const fx = facing === 'east' ? 1 : facing === 'west' ? -1 : 0;
      const fy = facing === 'south' ? 1 : facing === 'north' ? -1 : 0;
      let nearest: WorldProp | null = null;
      let nearestDist = 72;
      for (const p of this.props) {
        if (p.kind !== 'tree' || !p.choppable) continue;
        const trunkX = p.x + p.w * 0.5;
        const trunkY = p.sortY - 6;
        const dx = trunkX - px;
        const dy = trunkY - py;
        const d = Math.hypot(dx, dy);
        if (d > nearestDist) continue;
        const dot = (dx * fx + dy * fy) / Math.max(1, d);
        if (dot >= -0.25 || d <= 52) {
          nearest = p;
          nearestDist = d;
        }
      }
      return nearest;
    }

    return null;
  }

  public findTargetFarmTwig(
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
      if (p.kind !== 'farm-twig' || !p.breakable) continue;
      const cx = p.x + p.w * 0.5;
      const cy = p.y + p.h * 0.55;
      const distToTarget = Math.hypot(tx - cx, ty - cy);
      const distToPlayer = Math.hypot(px - cx, py - cy);
      if (distToTarget <= 46 && distToPlayer <= 78 && distToTarget < bestDist) {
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
        ? { x: 0, y: 20 }
        : facing === 'west'
        ? { x: -24, y: -2 }
        : { x: 24, y: -2 };
    const tx = explicitX ?? px + offset.x;
    const ty = explicitY ?? py + offset.y;

    let best: WorldProp | null = null;
    let bestDist = Infinity;
    for (const p of this.props) {
      if (p.kind !== 'rock' || !p.breakable) continue;
      const cx = p.x + p.w * 0.5;
      const cy = p.y + p.h * 0.5;
      const sizePad = Math.max(0, (Math.max(p.w, p.h) - 26) * 0.45);
      const distToTarget = Math.hypot(tx - cx, ty - cy);
      const distToPlayer = Math.hypot(px - cx, py - cy);
      if (
        distToTarget <= 58 + sizePad &&
        distToPlayer <= 96 + sizePad &&
        distToTarget < bestDist
      ) {
        best = p;
        bestDist = distToTarget;
      }
    }
    if (best) return best;

    // Facing-hemisphere & proximity fallback aligned with the 88px golden pickaxe selection ring
    if (explicitX === undefined && explicitY === undefined) {
      const fx = facing === 'east' ? 1 : facing === 'west' ? -1 : 0;
      const fy = facing === 'south' ? 1 : facing === 'north' ? -1 : 0;
      let nearest: WorldProp | null = null;
      let nearestDist = Infinity;
      for (const p of this.props) {
        if (p.kind !== 'rock' || !p.breakable) continue;
        const cx = p.x + p.w * 0.5;
        const cy = p.y + p.h * 0.5;
        const sizePad = Math.max(0, (Math.max(p.w, p.h) - 26) * 0.45);
        const dx = cx - px;
        const dy = cy - py;
        const d = Math.hypot(dx, dy);
        if (d > 88 + sizePad || d >= nearestDist) continue;
        const dot = (dx * fx + dy * fy) / Math.max(1, d);
        if (dot >= -0.25 || d <= 62 + sizePad) {
          nearest = p;
          nearestDist = d;
        }
      }
      return nearest;
    }

    return null;
  }

  public fellTreeProp(prop: WorldProp): void {
    prop.stump = true;
    this.stumpTreeIds.add(prop.id);
    // Keep stump choppable for 2 extra Axe hits so players can clear it completely!
    prop.choppable = true;
    prop.hp = 2;
    prop.maxHp = 2;
    prop.shakeTimer = 0;
    if (prop.colliderRef) {
      const cIdx = this.colliders.indexOf(prop.colliderRef);
      if (cIdx >= 0) this.colliders.splice(cIdx, 1);
      prop.colliderRef = undefined;
    }
  }

  public removeTreeStumpProp(prop: WorldProp): void {
    this.stumpTreeIds.delete(prop.id);
    this.felledTreeIds.add(prop.id);
    if (prop.colliderRef) {
      const cIdx = this.colliders.indexOf(prop.colliderRef);
      if (cIdx >= 0) this.colliders.splice(cIdx, 1);
      prop.colliderRef = undefined;
    }
    const pIdx = this.props.indexOf(prop);
    if (pIdx >= 0) this.props.splice(pIdx, 1);
  }

  public exportTreeCutState(): { felled: string[]; stumps: string[] } {
    return {
      felled: Array.from(this.felledTreeIds),
      stumps: Array.from(this.stumpTreeIds),
    };
  }

  public restoreTreeCutState(state?: { felled?: string[]; stumps?: string[] }): void {
    if (!state) return;
    const felledSet = new Set(state.felled ?? []);
    const stumpSet = new Set(state.stumps ?? []);
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      if (p.kind !== 'tree') continue;
      if (felledSet.has(p.id)) {
        this.removeTreeStumpProp(p);
      } else if (stumpSet.has(p.id)) {
        this.fellTreeProp(p);
      }
    }
  }

  public breakFarmTwigProp(prop: WorldProp): void {
    if (prop.colliderRef) {
      const cIdx = this.colliders.indexOf(prop.colliderRef);
      if (cIdx >= 0) this.colliders.splice(cIdx, 1);
      prop.colliderRef = undefined;
    }
    const pIdx = this.props.indexOf(prop);
    if (pIdx >= 0) this.props.splice(pIdx, 1);
  }

  /**
   * Obsidian Axe AoE perk: clears adjacent twigs, small stumps, and leftover tree stumps within radius.
   */
  public clearAdjacentDebrisNear(cx: number, cy: number, radius = 78): WorldProp[] {
    const cleared: WorldProp[] = [];
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      const isTwig = p.kind === 'farm-twig';
      const isStump = p.kind === 'tree' && Boolean(p.stump);
      if (!isTwig && !isStump) continue;
      const px = p.x + p.w * 0.5;
      const py = p.y + p.h * 0.5;
      if (Math.hypot(px - cx, py - cy) <= radius) {
        cleared.push(p);
        if (p.colliderRef) {
          const cIdx = this.colliders.indexOf(p.colliderRef);
          if (cIdx >= 0) this.colliders.splice(cIdx, 1);
          p.colliderRef = undefined;
        }
        this.props.splice(i, 1);
      }
    }
    return cleared;
  }

  public breakRockProp(prop: WorldProp): void {
    if (prop.paintedBgRock && this.id === 'quarry') {
      this.quarryDepletedPatches.push({
        x: prop.x,
        y: prop.y,
        w: prop.w,
        h: prop.h,
        oreKind: prop.oreKind ?? 'stone',
      });
    }
    if (prop.colliderRef) {
      const cIdx = this.colliders.indexOf(prop.colliderRef);
      if (cIdx >= 0) this.colliders.splice(cIdx, 1);
    }
    const pIdx = this.props.indexOf(prop);
    if (pIdx >= 0) this.props.splice(pIdx, 1);
  }

  /**
   * Free-form Farm Tilling validator: allows hoeing & planting on ANY open Farm grass tile
   * not occupied by buildings, water, stone paths, trees, colliders, or debris.
   */
  public canTillFarmTile(col: number, row: number): boolean {
    if (this.id !== 'farm') return false;
    if (col < 2 || col >= this.cols - 2 || row < 3 || row >= this.rows - 3) return false;
    const tile = this.tiles[row]?.[col];
    if (tile !== TileType.Grass && tile !== TileType.GrassWild && tile !== TileType.Soil) {
      return false;
    }
    const T = this.tileSize;
    const box: Rect = { x: col * T + 5, y: row * T + 5, w: T - 10, h: T - 10 };
    for (const c of this.colliders) {
      if (box.x < c.x + c.w && box.x + box.w > c.x && box.y < c.y + c.h && box.y + box.h > c.y) {
        return false;
      }
    }
    for (const d of this.doors) {
      if (Math.hypot(col * T + 16 - d.x, row * T + 16 - d.y) < 30) {
        return false;
      }
    }
    for (const g of this.tallGrassNodes) {
      if (!g.cut && Math.floor(g.x / T) === col && Math.floor(g.y / T) === row) {
        return false;
      }
    }
    for (const p of this.props) {
      if (p.kind === 'dense-bush' || p.kind === 'tree' || p.kind === 'rock' || p.kind === 'farm-twig') {
        const px = p.x + p.w * 0.5;
        const py = p.sortY - 6;
        if (Math.hypot(col * T + 16 - px, row * T + 16 - py) < 22) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Finds the nearest interactive park/church/waterfall bench (`banco_praca.png`) for `[E] Sentar`.
   */
  public getNearestBench(px: number, py: number, radius = 56): WorldProp | null {
    let best: WorldProp | null = null;
    let bestDist = Infinity;
    for (const p of this.props) {
      if (p.kind !== 'stone-bench') continue;
      const cx = p.x + p.w * 0.5;
      const cy = p.y + p.h * 0.6;
      const dist = Math.hypot(px - cx, py - cy);
      if (dist <= radius && dist < bestDist) {
        best = p;
        bestDist = dist;
      }
    }
    return best;
  }

  /**
   * Returns strict walkable inner room bounds for this map so neither spawning nor knockback
   * can ever place the player inside outer masonry walls or outside the playable chamber.
   */
  public getPlayableBounds(isInterior = false): {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } {
    const T = this.tileSize;
    if (this.id === 'mines' || this.id === 'catacombs') {
      // Mines & Catacombs walkable floor: cols 4..26 (x: 128..832), rows 4..17 (y: 128..544)
      // Player hitbox is x: [px-7..px+7], y: [py-10..py], so enforce strict inner wall clearance!
      return {
        minX: 4 * T + 10,
        maxX: 26 * T - 10,
        minY: 4 * T + 12,
        maxY: 17 * T - 6,
      };
    }
    if (isInterior) {
      return {
        minX: 48,
        maxX: this.width - 48,
        minY: 96,
        maxY: this.height - 32,
      };
    }
    return {
      minX: 1.8 * T,
      maxX: this.width - 1.8 * T,
      minY: 1.8 * T,
      maxY: this.height - 1.8 * T,
    };
  }

  private isPlayerHitboxFreeAt(cx: number, cy: number, isInterior = false): boolean {
    const T = this.tileSize;
    const bounds = this.getPlayableBounds(isInterior);
    if (cx < bounds.minX || cx > bounds.maxX || cy < bounds.minY || cy > bounds.maxY) {
      return false;
    }
    const col = Math.floor(cx / T);
    const row = Math.floor((cy - 4) / T);
    if (!isInterior && this.id !== 'mines' && this.id !== 'catacombs') {
      const tile = this.tiles[row]?.[col];
      if (tile === TileType.Water) {
        const onBridge = this.bridgeZones.some(
          (b) => cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h
        );
        if (!onBridge) return false;
      }
    }
    const hb: Rect = { x: cx - 7, y: cy - 10, w: 14, h: 10 };
    for (const c of this.colliders) {
      if (hb.x < c.x + c.w && hb.x + hb.w > c.x && hb.y < c.y + c.h && hb.y + hb.h > c.y) {
        return false;
      }
    }
    return true;
  }

  /**
   * Applies physical knockback using incremental axis-separated wall collision sliding and
   * strict inner playable-room clamping so the player is NEVER knocked out of bounds or
   * trapped inside walls/voids (Alistair's Crypt stairwell, Mines corners, Swamp edges, etc.).
   */
  public applySafeKnockback(
    curX: number,
    curY: number,
    dx: number,
    dy: number,
    isInterior = false
  ): { x: number; y: number } {
    const bounds = this.getPlayableBounds(isInterior);
    let px = Math.max(bounds.minX, Math.min(bounds.maxX, curX));
    let py = Math.max(bounds.minY, Math.min(bounds.maxY, curY));

    if (!this.isPlayerHitboxFreeAt(px, py, isInterior)) {
      const safeOrigin = this.findSafeWalkableSpawn(px, py, isInterior);
      px = safeOrigin.x;
      py = safeOrigin.y;
    }

    const totalDist = Math.hypot(dx, dy);
    if (totalDist < 0.01) {
      return { x: px, y: py };
    }

    // Sub-step knockback at <= 4px per step with independent X/Y wall slide
    const steps = Math.max(1, Math.ceil(totalDist / 4));
    const stepX = dx / steps;
    const stepY = dy / steps;

    for (let i = 0; i < steps; i++) {
      const candX = Math.max(bounds.minX, Math.min(bounds.maxX, px + stepX));
      if (this.isPlayerHitboxFreeAt(candX, py, isInterior)) {
        px = candX;
      }
      const candY = Math.max(bounds.minY, Math.min(bounds.maxY, py + stepY));
      if (this.isPlayerHitboxFreeAt(px, candY, isInterior)) {
        py = candY;
      }
    }

    return {
      x: Math.max(bounds.minX, Math.min(bounds.maxX, px)),
      y: Math.max(bounds.minY, Math.min(bounds.maxY, py)),
    };
  }

  /**
   * Guarantees a 100% walkable, non-colliding spawn point on map entry (at least `marginTiles`
   * inside outdoor borders so the player never spawns on a trigger edge, tree, or water tile).
   */
  public findSafeWalkableSpawn(
    targetX: number,
    targetY: number,
    isInterior = false
  ): { x: number; y: number } {
    const bounds = this.getPlayableBounds(isInterior);
    const baseX = Math.max(bounds.minX, Math.min(bounds.maxX, targetX));
    const baseY = Math.max(bounds.minY, Math.min(bounds.maxY, targetY));

    if (this.isPlayerHitboxFreeAt(baseX, baseY, isInterior)) return { x: baseX, y: baseY };

    for (let rad = 12; rad <= 220; rad += 12) {
      for (let step = 0; step < 16; step++) {
        const angle = (step / 16) * Math.PI * 2;
        const nx = baseX + Math.cos(angle) * rad;
        const ny = baseY + Math.sin(angle) * rad;
        if (this.isPlayerHitboxFreeAt(nx, ny, isInterior)) return { x: nx, y: ny };
      }
    }
    // Ultimate chamber center fallback so player is never placed inside a wall
    const fallbackX = (bounds.minX + bounds.maxX) * 0.5;
    const fallbackY = (bounds.minY + bounds.maxY) * 0.5;
    return this.isPlayerHitboxFreeAt(fallbackX, fallbackY, isInterior)
      ? { x: fallbackX, y: fallbackY }
      : { x: baseX, y: baseY };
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
  private static readonly NPC_HOME_INTERIOR: Partial<Record<NpcId, InteriorMapId>> = {
    matheus_henrique: 'interior_casa_fernandes',
    rildo_fernandes: 'interior_casa_fernandes',
    samuel_fernandes: 'interior_casa_fernandes',
    heitor: 'interior_casa_fernandes',
    joselia: 'interior_casa_fernandes',
    vitor_vasconcelos: 'interior_casa_vasconcelos',
    monica_vasconcelos: 'interior_casa_vasconcelos',
    isabela_vasconcelos: 'interior_casa_vasconcelos',
    pedrinho_vasconcelos: 'interior_casa_vasconcelos',
    otavio_alencar: 'interior_casa_alencar',
    cecilia_alencar: 'interior_casa_alencar',
    marina_alencar: 'interior_casa_alencar',
    pastor_jonas: 'interior_casa_nogueira',
    ester_nogueira: 'interior_casa_nogueira',
    gabriel_nogueira: 'interior_casa_nogueira',
    tereza_ferraz: 'interior_casa_ferraz',
    caua_ferraz: 'interior_casa_ferraz',
    bia_ferraz: 'interior_casa_ferraz',
    raimundo_moreira: 'interior_casa_moreira',
    lucia_moreira: 'interior_casa_moreira',
    taina_moreira: 'interior_casa_moreira',
    clara: 'interior_bakery',
    helena: 'interior_helena',
    bartolomeu: 'interior_general',
    silas: 'interior_tailor',
    rafael: 'interior_furniture',
    beatriz: 'interior_tavern',
    sofia: 'interior_salon',
    arthur: 'interior_museum',
    samira: 'interior_arcade',
    henrique: 'interior_clinic',
    bento: 'interior_townhall',
    marcos: 'interior_engineer',
    bruto: 'interior_gym',
    camila: 'interior_gym',
    tenorio: 'interior_church',
    maria_helena: 'interior_church',
    livia: 'interior_church',
  };

  private buildSafeWalkHomePath(npc: NpcEntity, doorX: number, doorY: number): Array<{ x: number; y: number }> {
    const T = this.tileSize;
    if (this.id === 'square') {
      // Route via safe Town Square main avenues (row 10.5 East-West, col 18.5 North-South, row 23.5 South)
      const mainRoadY = Math.abs(doorY - 23.5 * T) < Math.abs(doorY - 10.5 * T) ? 23.5 * T : 10.5 * T;
      const pts: Array<{ x: number; y: number }> = [];
      if (Math.hypot(npc.x - doorX, npc.y - doorY) > 140) {
        pts.push({ x: npc.x, y: mainRoadY });
        pts.push({ x: doorX, y: mainRoadY });
      }
      pts.push({ x: doorX, y: doorY });
      return pts;
    }
    return [{ x: doorX, y: doorY }];
  }

  /**
   * Transitions outdoor NPCs smoothly into a visible walk-home state when night curfew or rain hits,
   * rather than vanishing instantly. If `instantSnap` is true (e.g. entering map already late at night),
   * marks them directly as `'inside'`.
   */
  public syncOutdoorNpcsWalkHome(
    minutes: number,
    weekdayIndex: number,
    weather: WeatherId,
    instantSnap = false
  ): void {
    if (isInteriorMap(this.id) || this.npcs.length === 0) return;
    const isBrisk = weather === 'rain' || weather === 'storm' || minutes >= 20 * 60 + 30;

    for (const npc of this.npcs) {
      if (npc.mapId !== this.id) continue;
      if (npc.routineState === 'walkingToDoor') continue; // Existing special cutscene/routine

      const shouldBeOutdoors = GameMap.isNpcVisibleOutdoors(
        npc.npcId,
        minutes,
        weekdayIndex,
        weather
      );

      if (!shouldBeOutdoors) {
        if (instantSnap) {
          npc.routineState = 'inside';
          npc.isMoving = false;
          npc.animFrame = 0;
        } else if (npc.routineState !== 'inside' && npc.routineState !== 'walking_home') {
          const homeInterior = GameMap.NPC_HOME_INTERIOR[npc.npcId];
          const matchedDoor = homeInterior
            ? this.doors.find((d) => d.targetMap === homeInterior)
            : undefined;
          const dest = matchedDoor
            ? { x: matchedDoor.x, y: matchedDoor.y }
            : this.findNearestShelterPoint(npc.x, npc.y);

          npc.routineState = 'walking_home';
          npc.doorPath = this.buildSafeWalkHomePath(npc, dest.x, dest.y);
          npc.doorPathIndex = 0;
          npc.targetInteriorMapId = matchedDoor?.targetMap ?? homeInterior;
          npc.patrolWaitTimer = 0;
          npc.bypassTarget = null;
          npc.walkHomeSpeedScale = isBrisk ? 1.25 : 1.08;
        } else if (npc.routineState === 'walking_home') {
          npc.walkHomeSpeedScale = isBrisk ? 1.25 : 1.08;
        }
      } else if (npc.routineState === 'inside' || npc.routineState === 'walking_home') {
        // Morning / clear weather restored: bring villager back outdoors at home patrol point
        npc.routineState = 'idle';
        npc.doorPath = undefined;
        npc.doorPathIndex = 0;
        npc.bypassTarget = null;
        npc.x = npc.homeX;
        npc.y = npc.homeY;
        npc.isMoving = false;
        npc.animFrame = 0;
        if (npc.propRef) {
          npc.propRef.x = npc.x - 18;
          npc.propRef.y = npc.y - 46;
          npc.propRef.sortY = npc.y;
        }
      }
    }
  }

  public updateNpcs(
    dt: number,
    playerX: number,
    playerY: number,
    currentMap: MapId = this.id,
    frozen = false,
    onNpcEnteredDoor?: (npcId: NpcId, targetInterior: InteriorMapId) => void
  ): void {
    const lookDirs: readonly NpcDirection[] = ['down', 'left', 'down', 'right'];
    const enteredNow: Array<{ entityId: string; npcId: NpcId; targetInterior: InteriorMapId }> = [];

    for (const npc of this.npcs) {
      // Strict same-environment rule: never update or orient an NPC belonging to another map
      if (npc.mapId !== currentMap) continue;
      if (npc.routineState === 'inside') continue;

      // Real walking-to-door / walking_home routine: NPC visibly walks with 4x4 spritesheet straight to their door and enters!
      if (
        (npc.routineState === 'walkingToDoor' || npc.routineState === 'walking_home') &&
        npc.doorPath &&
        npc.doorPath.length > 0
      ) {
        if (frozen) {
          npc.isMoving = false;
          npc.animFrame = 0;
          npc.animTimer = 0;
          continue;
        }
        const isNightHomeWalk = npc.routineState === 'walking_home';
        const wpIdx = npc.doorPathIndex ?? 0;
        const rawTarget = npc.doorPath[Math.min(wpIdx, npc.doorPath.length - 1)];
        const target = npc.bypassTarget ?? rawTarget;
        const dx = target.x - npc.x;
        const dy = target.y - npc.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= (isNightHomeWalk ? 10 : 5)) {
          if (npc.bypassTarget) {
            npc.bypassTarget = null;
            continue;
          }
          if (wpIdx + 1 < npc.doorPath.length) {
            npc.doorPathIndex = wpIdx + 1;
          } else {
            npc.routineState = 'inside';
            npc.isMoving = false;
            npc.animFrame = 0;
            npc.doorPath = undefined;
            if (!isNightHomeWalk && npc.targetInteriorMapId) {
              npc.mapId = npc.targetInteriorMapId;
              enteredNow.push({
                entityId: npc.id,
                npcId: npc.npcId,
                targetInterior: npc.targetInteriorMapId,
              });
            }
          }
          continue;
        }

        const baseSpeed = isNightHomeWalk
          ? Math.max(52, npc.patrolSpeed || 48) * (npc.walkHomeSpeedScale ?? 1.15)
          : npc.patrolSpeed || 58;
        const step = Math.min(dist, baseSpeed * dt);
        const nextX = npc.x + (dx / dist) * step;
        const nextY = npc.y + (dy / dist) * step;

        if (isNightHomeWalk) {
          const prevX = npc.x;
          const prevY = npc.y;
          let moved = false;
          if (!this.collidesWithWorld(nextX, npc.y, 8, 10, npc.colliderRef)) {
            npc.x = nextX;
            moved = true;
          }
          if (!this.collidesWithWorld(npc.x, nextY, 8, 10, npc.colliderRef)) {
            npc.y = nextY;
            moved = true;
          }
          const movedDist = Math.hypot(
            npc.x - (npc.lastCheckX ?? prevX),
            npc.y - (npc.lastCheckY ?? prevY)
          );
          if (!moved || movedDist < 1.8) {
            npc.stuckTimer = (npc.stuckTimer ?? 0) + dt;
          } else {
            npc.stuckTimer = 0;
            npc.lastCheckX = npc.x;
            npc.lastCheckY = npc.y;
          }
          if (!moved || (npc.stuckTimer ?? 0) > 0.55) {
            npc.stuckTimer = 0;
            const perpX = -(dy / (dist || 1)) * 40;
            const perpY = (dx / (dist || 1)) * 40;
            const candA = { x: npc.x + perpX, y: npc.y + perpY };
            const candB = { x: npc.x - perpX, y: npc.y - perpY };
            if (!npc.bypassTarget && !this.collidesWithWorld(candA.x, candA.y, 8, 10, npc.colliderRef)) {
              npc.bypassTarget = candA;
            } else if (
              !npc.bypassTarget &&
              !this.collidesWithWorld(candB.x, candB.y, 8, 10, npc.colliderRef)
            ) {
              npc.bypassTarget = candB;
            } else {
              npc.bypassTarget = null;
              npc.x = nextX;
              npc.y = nextY;
            }
          }
        } else {
          npc.x = nextX;
          npc.y = nextY;
        }

        npc.isMoving = true;
        if (Math.abs(dx) >= Math.abs(dy)) {
          npc.dir = dx < 0 ? 'left' : 'right';
        } else {
          npc.dir = dy < 0 ? 'up' : 'down';
        }
        npc.facingLeft = npc.dir === 'left';
        npc.animTimer += dt * (isNightHomeWalk ? 7.6 : 7.0);
        npc.animFrame = Math.floor(npc.animTimer) % 4;
        npc.walkTimer = npc.animTimer;

        if (npc.propRef) {
          npc.propRef.x = npc.x - 18;
          npc.propRef.y = npc.y - 46;
          npc.propRef.sortY = npc.y;
        }
        continue;
      }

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
        // Preserve facing toward scaffolding / pentagram for active construction & cult ritual NPCs
        npc.isMoving = false;
        npc.animFrame = 0;
        npc.animTimer = 0;
        if (!npc.workingOnConstruction && !npc.cultRitualMember) {
          npc.dir = 'down';
          npc.facingLeft = false;
        }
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

      const target = npc.bypassTarget ?? npc.patrolWaypoints[npc.patrolIndex % npc.patrolWaypoints.length];
      const dx = target.x - npc.x;
      const dy = target.y - npc.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= 4) {
        if (npc.bypassTarget) {
          npc.bypassTarget = null;
        } else {
          npc.patrolIndex = (npc.patrolIndex + 1) % npc.patrolWaypoints.length;
          npc.patrolWaitTimer = npc.isExercising
            ? 1.1 + ((npc.patrolIndex * 0.5) % 1.0)
            : 2.2 + ((npc.patrolIndex * 0.9 + npc.phaseOffset) % 2.4);
          npc.lookAroundTimer = 1.1;
        }
        npc.stuckTimer = 0;
        npc.isMoving = false;
        npc.animFrame = 0;
        npc.animTimer = 0;
        continue;
      }

      const safeDt = Math.min(Math.max(dt, 0), 0.05);
      const prevX = npc.x;
      const prevY = npc.y;
      const step = Math.min(dist, npc.patrolSpeed * safeDt);
      const nx = npc.x + (dx / dist) * step;
      const ny = npc.y + (dy / dist) * step;

      // Never walk directly onto the player's feet
      if (Math.hypot(playerX - nx, playerY - ny) < 28) {
        this.faceNpcToward(npc, playerX, playerY);
        npc.stuckTimer = 0;
        continue;
      }

      // Respect solid furniture, walls, trees, and buildings during NPC patrol
      let moved = false;
      if (!this.collidesWithWorld(nx, npc.y, 8, 10, npc.colliderRef)) {
        npc.x = nx;
        moved = true;
      }
      if (!this.collidesWithWorld(npc.x, ny, 8, 10, npc.colliderRef)) {
        npc.y = ny;
        moved = true;
      }

      // Smart anti-stuck detector (> 0.6s with < 2px displacement -> perpendicular lateral bypass!)
      const movedDist = Math.hypot(npc.x - (npc.lastCheckX ?? prevX), npc.y - (npc.lastCheckY ?? prevY));
      if (!moved || movedDist < 2) {
        npc.stuckTimer = (npc.stuckTimer ?? 0) + safeDt;
      } else {
        npc.stuckTimer = 0;
        npc.lastCheckX = npc.x;
        npc.lastCheckY = npc.y;
      }

      if (!moved || (npc.stuckTimer ?? 0) > 0.6) {
        npc.stuckTimer = 0;
        npc.lastCheckX = npc.x;
        npc.lastCheckY = npc.y;
        const perpX = -(dy / (dist || 1)) * 44;
        const perpY = (dx / (dist || 1)) * 44;
        const candA = { x: npc.x + perpX, y: npc.y + perpY };
        const candB = { x: npc.x - perpX, y: npc.y - perpY };
        if (!npc.bypassTarget && !this.collidesWithWorld(candA.x, candA.y, 10, 12, npc.colliderRef)) {
          npc.bypassTarget = candA;
        } else if (!npc.bypassTarget && !this.collidesWithWorld(candB.x, candB.y, 10, 12, npc.colliderRef)) {
          npc.bypassTarget = candB;
        } else {
          npc.bypassTarget = null;
          npc.patrolIndex = (npc.patrolIndex + 1) % npc.patrolWaypoints.length;
          npc.patrolWaitTimer = 0.7;
        }
        npc.isMoving = false;
        npc.animFrame = 0;
        npc.animTimer = 0;
        continue;
      }
      npc.isMoving = true;

      // Set 4-way facing direction from dominant displacement vector
      if (Math.abs(dx) >= Math.abs(dy)) {
        npc.dir = dx < 0 ? 'left' : 'right';
      } else {
        npc.dir = dy < 0 ? 'up' : 'down';
      }
      npc.facingLeft = npc.dir === 'left';

      // Advance 4x4 spritesheet walk cycle smoothly at ~6.5 FPS (frames 0 -> 1 -> 2 -> 3)
      npc.animTimer += safeDt * 6.5;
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

    for (const done of enteredNow) {
      this.removeNpcByEntityId(done.entityId);
      onNpcEnteredDoor?.(done.npcId, done.targetInterior);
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

  /**
   * Computes smooth parabolic elevation offset (`-Math.sin(t * Math.PI) * 14`) when crossing
   * a curved wooden river bridge (`rio_ponte_madeira.png`), aligning feet to the arched planks.
   */
  public getBridgeArcOffsetY(px: number, py: number): number {
    for (const b of this.bridgeZones) {
      if (px >= b.x && px <= b.x + b.w && py >= b.y - 18 && py <= b.y + b.h + 18) {
        const t = Math.max(0, Math.min(1, (px - b.x) / Math.max(1, b.w)));
        return -Math.sin(t * Math.PI) * 14;
      }
    }
    return 0;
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
    for (const b of this.bridgeZones) {
      if (px >= b.x && px <= b.x + b.w && py >= b.y - 12 && py <= b.y + b.h + 12) {
        return 'wood';
      }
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

  public respawnDailyTallGrass(): void {
    const T = this.tileSize;
    this.tallGrassNodes = [];
    if (this.id === 'farm') {
      // 22 Stardew-style Tall Grass / Weed tufts scattered across open Farm grass
      // (strictly outside the 6x6 clean Farmhouse door clearing cols 8..13, rows 8..13)
      const spots: Array<[number, number]> = [
        [6, 15],
        [7, 17],
        [8, 18],
        [10, 17],
        [12, 18],
        [15, 17],
        [17, 18],
        [18, 14],
        [20, 15],
        [22, 15],
        [24, 16],
        [23, 21],
        [14, 22],
        [16, 24],
        [27, 22],
        [29, 19],
        [31, 18],
        [33, 20],
        [35, 14],
        [37, 17],
        [40, 19],
        [28, 8],
      ];
      spots.forEach(([c, r], idx) => {
        this.tallGrassNodes.push({
          id: `grass-farm-${idx}`,
          x: c * T + 16,
          y: r * T + 16,
          cut: false,
          seed: idx * 1.37,
        });
      });
    } else if (this.id === 'woods') {
      const spots: Array<[number, number]> = [
        [10, 14],
        [13, 18],
        [17, 12],
        [21, 16],
        [26, 13],
        [30, 18],
        [34, 15],
        [19, 24],
      ];
      spots.forEach(([c, r], idx) => {
        this.tallGrassNodes.push({
          id: `grass-woods-${idx}`,
          x: c * T + 16,
          y: r * T + 16,
          cut: false,
          seed: idx * 1.91,
        });
      });
    }
  }

  public cutTallGrassNear(tx: number, ty: number, radius = 48): Array<{ x: number; y: number }> {
    const cutList: Array<{ x: number; y: number }> = [];
    for (const g of this.tallGrassNodes) {
      if (g.cut) continue;
      if (Math.hypot(g.x - tx, g.y - ty) <= radius) {
        g.cut = true;
        cutList.push({ x: g.x, y: g.y });
      }
    }
    return cutList;
  }

  public respawnDailyDigSpots(): void {
    const T = this.tileSize;
    this.digSpots = [];
    const table: Partial<Record<MapId, Array<[number, number, DigSpotLootKind]>>> = {
      farm: [
        [9, 19, 'relic'],
        [23, 13, 'bait'],
        [18, 23, 'ore'],
      ],
      woods: [
        [15, 16, 'relic'],
        [28, 21, 'ore'],
      ],
      beach: [
        [16, 11, 'bait'],
        [32, 12, 'relic'],
      ],
    };
    const entries = table[this.id];
    if (!entries) return;
    entries.forEach(([c, r, lootKind], idx) => {
      this.digSpots.push({
        id: `dig-${this.id}-${idx}`,
        x: c * T + 16,
        y: r * T + 16,
        dug: false,
        phase: idx * 1.7,
        lootKind,
      });
    });
  }

  public getNearestDigSpot(px: number, py: number, radius = 48): DigSpotNode | null {
    let best: DigSpotNode | null = null;
    let bestDist = Infinity;
    for (const d of this.digSpots) {
      if (d.dug) continue;
      const dist = Math.hypot(px - d.x, py - d.y);
      if (dist <= radius && dist < bestDist) {
        best = d;
        bestDist = dist;
      }
    }
    return best;
  }

  public hasUnharvestedFarmFlower(): boolean {
    if (this.id !== 'farm') return false;
    return this.flowerNodes.some((f) => !f.collected);
  }

  /**
   * Maps shopkeepers & public officers to their indoor workplace so they stay
   * preferentially INSIDE behind their counters during official operating hours!
   */
  public static readonly SHOPKEEPER_WORK_INTERIOR: Partial<Record<NpcId, InteriorMapId>> = {
    clara: 'interior_bakery',
    lucas: 'interior_general',
    helena: 'interior_helena',
    rafael: 'interior_furniture',
    beatriz: 'interior_tailor',
    valentin: 'interior_atelier',
    samira: 'interior_salon',
    marcos: 'interior_engineer',
    sofia: 'interior_beach',
    silas: 'interior_silas',
    henrique: 'interior_clinic',
    joselia: 'interior_clinic',
    bartolomeu: 'interior_townhall',
    bruto: 'interior_gym',
    camila: 'interior_gym',
  };

  public static isNpcOutdoorsAtNight(npcId: NpcId): boolean {
    return npcId === 'vespera' || npcId === 'shadow_merchant' || npcId === 'gideon';
  }

  /**
   * Smart Routine Visibility Check for Outdoor Maps:
   * 1) Night (20:00+) or Rain/Storm -> villagers shelter indoors (except Gideon, Vespera, Shadow Merchant).
   * 2) During official open hours of their workplace -> shopkeepers stay INSIDE their shop rather than idling outside!
   *    They stroll outdoors only before/after open hours or on their days off in fair weather.
   */
  public static isNpcVisibleOutdoors(
    npcId: NpcId,
    minutes = 600,
    weekdayIndex = 0,
    weather: WeatherId = 'sunny'
  ): boolean {
    if (GameMap.isNpcOutdoorsAtNight(npcId)) return true;
    // Secret Cult infiltrator Vitor Vasconcelos occasionally lurks near the Square sewer manhole late at night
    if (
      npcId === 'vitor_vasconcelos' &&
      weather !== 'storm' &&
      minutes >= 21 * 60 &&
      minutes < 23 * 60 + 30 &&
      weekdayIndex % 2 === 1
    ) {
      return true;
    }
    // Rain / Storm or Night curfew: villagers take cover indoors
    if (minutes >= 20 * 60 || weather === 'rain' || weather === 'storm') {
      return false;
    }
    // Bloco 4 Routines:
    // - Rildo Fernandes teaches remote IT classes inside Casa Fernandes (08:00–16:30), then strolls Square (16:30–19:45)!
    if (npcId === 'rildo_fernandes' && minutes >= 8 * 60 && minutes < 16 * 60 + 30) {
      return false;
    }
    // - Samuel Fernandes spends afternoons/early evenings INSIDE Pixel & Vapor Arcade (13:00–20:30)!
    if (npcId === 'samuel_fernandes' && minutes >= 13 * 60 && minutes < 20 * 60 + 30) {
      return false;
    }
    // Shopkeepers stay inside behind their counters while their shop is open
    const workInterior = GameMap.SHOPKEEPER_WORK_INTERIOR[npcId];
    if (workInterior) {
      const openCheck = isInteriorOpenAt(workInterior, minutes, 'pt-BR', weekdayIndex, weather);
      if (openCheck.open) {
        return false;
      }
    }
    return true;
  }

  public getNearestNpc(
    px: number,
    py: number,
    currentMap: MapId = this.id,
    minutes = 600,
    weekdayIndex = 0,
    weather: WeatherId = 'sunny'
  ): NpcEntity | null {
    const isIndoor = isInteriorMap(currentMap);
    let best: NpcEntity | null = null;
    let bestDist = Infinity;
    for (const npc of this.npcs) {
      // Strict same-environment rule: an indoor NPC can NEVER interact with an outdoor player (and vice versa)
      if (npc.mapId !== currentMap) continue;
      if (npc.routineState === 'walkingToDoor' || npc.routineState === 'inside') continue;
      // Keep walking_home NPCs visible & non-blocking, allow daytime interaction
      if (
        !isIndoor &&
        npc.routineState !== 'walking_home' &&
        !GameMap.isNpcVisibleOutdoors(npc.npcId, minutes, weekdayIndex, weather)
      ) {
        continue;
      }
      const dist = Math.hypot(px - npc.x, py - npc.y);
      if (dist <= npc.interactRadius && dist < bestDist) {
        best = npc;
        bestDist = dist;
      }
    }
    return best;
  }

  /**
   * Returns active solid colliders for the current map, automatically excluding outdoor NPC colliders
   * whose sprites are currently hidden by schedule, open shop hours, rain, or night curfew
   * (eliminating invisible ghost-NPC blocks in Central Square and all outdoor maps).
   */
  public getActiveColliders(
    minutes = 600,
    weekdayIndex = 0,
    weather: WeatherId = 'sunny'
  ): Rect[] {
    if (isInteriorMap(this.id) || this.npcs.length === 0) {
      return this.colliders;
    }
    let hiddenRefs: Set<Rect> | null = null;
    for (const npc of this.npcs) {
      if (!npc.colliderRef) continue;
      if (
        npc.mapId !== this.id ||
        npc.routineState === 'walkingToDoor' ||
        npc.routineState === 'walking_home' ||
        npc.routineState === 'inside' ||
        !GameMap.isNpcVisibleOutdoors(npc.npcId, minutes, weekdayIndex, weather)
      ) {
        if (!hiddenRefs) hiddenRefs = new Set<Rect>();
        hiddenRefs.add(npc.colliderRef);
      }
    }
    if (!hiddenRefs) return this.colliders;
    return this.colliders.filter((col) => !hiddenRefs!.has(col));
  }

  public isWaterAt(wx: number, wy: number): boolean {
    if (wx < 12 || wy < 12 || wx > this.width - 12 || wy > this.height - 12) return false;
    const col = Math.floor(wx / this.tileSize);
    const row = Math.floor(wy / this.tileSize);
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return false;
    return this.tiles[row]?.[col] === TileType.Water;
  }
}
