import type { AudioSettings } from '../audio';
import type { CreatorRowId, PlayerAppearance } from '../characterCreator';
import type { CivicWorkId, CraftingStationId, DecreeId } from '../data/economy';
import type { PlushieItemId } from '../data/plushies';
import type { FurnitureId, OutfitId, ShopId } from '../data/shops';
import type { SeasonalFestivalId } from '../data/calendar';
import type { DialogueSnapshot } from '../dialogue';
import type { NpcId, RelationshipsSnapshot } from '../relationships';
import type { DayPhase, SeasonId, WeatherId } from '../time';
import type { AchievementBannerState, AchievementId } from './achievements';
import type { CharacterStatsSnapshot } from './characterStats';
import type { BackpackTier, CropId, ItemId, ItemKind } from './farming';
import type { FishingMinigameSnapshot } from './fishing';
import type {
  ComputedEquipmentBonuses,
  EquipmentLoadout,
  UnlockedExpansions,
} from '../equipment';
import type { SavedGameSummary, SaveSlotId, SaveSlotSummary } from '../saveSystem';
import type { MossGolemEntity, PlacedFarmMachine } from './automation';
import type { CosmeticsState } from '../cosmeticsRegistry';
import type { FarmBlueprintId } from '../data/blueprints';
import type { ValleyProjectId } from '../data/restorationProjects';

export interface MineObjectiveSnapshot {
  floor: number;
  title: Record<Language, string>;
  progress: number;
  target: number;
  completed: boolean;
  isFinalFloor: boolean;
}

export type GameState =
  | 'STUDIO_SPLASH'
  | 'TITLE_MENU'
  | 'CHARACTER_CREATOR'
  | 'INTRO_CUTSCENE'
  | 'PLAYING';
export type StoryAct = 1 | 2 | 3;
export type CinematicCutsceneMode = 'opening_intro' | 'act3_porch' | null;
export type InteriorMapId =
  | 'house'
  | 'interior_gym'
  | 'interior_church'
  | 'interior_bakery'
  | 'interior_townhall'
  | 'interior_general'
  | 'interior_furniture'
  | 'interior_tailor'
  | 'interior_beach'
  | 'interior_helena'
  | 'interior_silas'
  | 'interior_tavern'
  | 'interior_greenhouse'
  | 'interior_barn'
  | 'interior_atelier'
  | 'interior_salon'
  | 'interior_arcade'
  | 'interior_clinic'
  | 'interior_witch'
  | 'interior_museum'
  | 'interior_engineer'
  | 'interior_petshop'
  | 'interior_cult_hall'
  | 'interior_evangelical_church'
  | 'interior_casa_alencar'
  | 'interior_casa_nogueira'
  | 'interior_casa_vasconcelos'
  | 'interior_casa_ferraz'
  | 'interior_casa_moreira'
  | 'interior_casa_fernandes';
export type ActiveMinigameId =
  | 'tavern_darts'
  | 'tavern_pool'
  | 'tavern_poker'
  | 'arcade_snake'
  | 'arcade_shooter'
  | 'arcade_breakout'
  | 'arcade_fishing'
  | 'arcade_racing'
  | 'arcade_memory'
  | 'arcade_claw'
  | 'arcade_prizes'
  | 'gym_dance'
  | 'gym_arm_wrestle'
  | 'flag_quiz'
  | 'country_quiz'
  | 'rps_game'
  | null;
export type BuilderToolId = 'brick' | 'grass';
export type OutdoorMapId =
  | 'farm'
  | 'square'
  | 'church'
  | 'gym'
  | 'beach'
  | 'woods'
  | 'mines'
  | 'catacombs'
  | 'graveyard'
  | 'quarry'
  | 'waterfall'
  | 'sewers'
  | 'swamp';
export type MapId = OutdoorMapId | InteriorMapId;
export type Language = 'pt-BR' | 'en';
export type Direction = 'north' | 'south' | 'east' | 'west';
export type InputMode = 'gamepad' | 'keyboard';
export type TitleFocus =
  | 'lang-pt'
  | 'lang-en'
  | 'slot-1'
  | 'slot-2'
  | 'slot-3'
  | 'continue'
  | 'play';
export type PauseOptionId =
  | 'resume'
  | 'achievements'
  | 'calendar'
  | 'volume_master'
  | 'volume_music'
  | 'volume_sfx'
  | 'save'
  | 'export'
  | 'import'
  | 'language';
export type LedgerTab =
  | 'inventory'
  | 'crafting'
  | 'characters'
  | 'character'
  | 'map'
  | 'cards'
  | 'fishing'
  | 'plushies'
  | 'relationships'
  | 'goals'
  | 'achievements';
export type ChestPaneFocus = 'bag' | 'chest';
export type ShopTab = 'buy' | 'sell' | 'upgrades' | 'repair';
export type CivicBoardTab = 'decrees' | 'jobs' | 'works' | 'restoration';
export type SleepPromptFocus = 'yes' | 'no' | 'crib';

export interface BoatSnapshot {
  unlocked: boolean;
  mounted: boolean;
  mapId: OutdoorMapId;
  x: number;
  y: number;
  facing: Direction;
  visitedWaterfall: boolean;
  visitedSea: boolean;
}

export interface AmbientApparition {
  id: number;
  kind: 'ghost' | 'demon';
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  maxLife: number;
  phase: number;
  scale: number;
}

export interface CelebrationBannerState {
  title: Record<Language, string>;
  speaker: Record<Language, string>;
  quote: Record<Language, string>;
  timer: number;
}

export type UpgradableToolId =
  | 'hoe'
  | 'watering_can'
  | 'axe'
  | 'iron_pickaxe'
  | 'scythe'
  | 'rusty_sword';
export type ToolLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type ToolUpgradeLevels = Record<UpgradableToolId, ToolLevel>;
export type ToolDurabilityMap = Record<UpgradableToolId, number>;

export const ALL_UPGRADABLE_TOOL_IDS: readonly UpgradableToolId[] = [
  'hoe',
  'watering_can',
  'axe',
  'iron_pickaxe',
  'scythe',
  'rusty_sword',
];

export const DEFAULT_TOOL_LEVELS: ToolUpgradeLevels = {
  hoe: 1,
  watering_can: 1,
  axe: 1,
  iron_pickaxe: 1,
  scythe: 1,
  rusty_sword: 1,
};

export const DEFAULT_TOOL_DURABILITY: ToolDurabilityMap = {
  hoe: 40,
  watering_can: 40,
  axe: 40,
  iron_pickaxe: 40,
  scythe: 40,
  rusty_sword: 40,
};

export type BuildingUpgradeId =
  | 'house'
  | 'coop'
  | 'barn'
  | 'well_silo'
  | 'shipyard'
  | 'farm_stone_road'
  | 'village_shops'
  | 'workshop'
  | 'clock_tower'
  | 'bandstand'
  | 'civic_buildings';

export type BuildingLevels = Record<BuildingUpgradeId, number>;

export const DEFAULT_BUILDING_LEVELS: BuildingLevels = {
  house: 1,
  coop: 0,
  barn: 0,
  well_silo: 0,
  shipyard: 0,
  farm_stone_road: 0,
  village_shops: 1,
  workshop: 1,
  clock_tower: 1,
  bandstand: 1,
  civic_buildings: 1,
};

export interface ConstructionOrder {
  id: string;
  structureId: BuildingUpgradeId;
  targetLevel: number;
  orderedOnDay: number;
  names: Record<Language, string>;
}

export interface ShippedItemEntry {
  itemId: ItemId;
  quantity: number;
  unitPrice: number;
}

export type SprinklerTier = 'basic' | 'quality' | 'mist';

export interface PlacedSprinkler {
  col: number;
  row: number;
  tier: SprinklerTier;
}

export interface PlacedHousePlushie {
  id: string;
  itemId: PlushieItemId;
  x: number;
  y: number;
}

export interface WorldGroundDrop {
  id: string;
  mapId: MapId;
  x: number;
  y: number;
  itemId: ItemId;
  quantity: number;
  spawnedAt: number;
}

export type NpcMenuOptionId =
  | 'deliver_job'
  | 'talk'
  | 'gift'
  | 'shop'
  | 'blueprints'
  | 'awaken_golem'
  | 'date'
  | 'propose'
  | 'family'
  | 'church_charity'
  | 'church_study'
  | 'maria_task'
  | 'maria_hint'
  | 'dance_class'
  | 'arm_wrestle'
  | 'flag_quiz'
  | 'country_quiz'
  | 'rps_game';

export interface NotificationToast {
  id: number;
  text: string;
  tone: 'affinity' | 'benefactor' | 'tycoon' | 'reward' | 'warning';
}

export interface NpcActiveJobSummary {
  jobId: string;
  itemId: ItemId;
  quantity: number;
  ownedCount: number;
  rewardGold: number;
  ready: boolean;
}

export interface NpcActionMenuState {
  npcId: NpcId;
  giftItemId: ItemId | null;
  alreadyGiftedToday: boolean;
  canDate: boolean;
  canPropose: boolean;
  canFamilyQuest: boolean;
  activeJob?: NpcActiveJobSummary | null;
  availableOptions: NpcMenuOptionId[];
  selectedOption: NpcMenuOptionId;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface InventorySlotSnapshot {
  index: number;
  id: ItemId | null;
  kind: ItemKind | null;
  cropId?: CropId;
  quantity: number | null;
}

export interface CraftingStationSnapshot {
  stationId: CraftingStationId;
  status: 'idle' | 'processing' | 'ready';
  recipeId: string | null;
  outputItemId: ItemId | null;
  elapsedMinutes: number;
  totalMinutes: number;
  progress: number; // 0..1
}

export interface DaySummaryData {
  day: number;
  season: SeasonId;
  weekdayIndex: number;
  goldEarned: number;
  passiveGoldEarned: number;
  harvestsCount: number;
  shippedItemsCount: number;
  exhausted: boolean;
  familyMilestoneNote?: string | null;
}

export interface MineBossSnapshot {
  floor: number;
  kind: string;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  hp: number;
  maxHp: number;
  accentColor: string;
}

export interface GameSnapshot {
  gameState: GameState;
  currentMap: MapId;
  language: Language;
  activeInput: InputMode;
  isGamepadConnected: boolean;
  showSafeArea: boolean;
  titleFocus: TitleFocus;
  nearNpcId: string | null;
  assetsLoaded: number;
  assetsTotal: number;
  cardSealedUrl: string | null;
  npcPortraitUrls: Record<NpcId, string | null>;
  audioSettings: AudioSettings;
  // Stage 02/04/07: Spring Farming, Inventory, Currencies & 12 Cards
  gold: number;
  civicSeals: number;
  shippedGoldToday: number;
  day: number;
  selectedSlot: number;
  hotbarSlots: InventorySlotSnapshot[];
  inventorySlots: InventorySlotSnapshot[];
  backpackTier: BackpackTier;
  backpackUpgraded: boolean;
  unlockedCardIds: number[];
  recentCardBannerId: number | null;
  card01BonusActive: boolean;
  card02BonusActive: boolean;
  // Stage 03: Clock, Civic Calendar, Sleep & Card Lore Modal
  timeFormatted: string;
  season: SeasonId;
  weekdayIndex: number;
  dayPhase: DayPhase;
  lanternActive: boolean;
  sleepPromptOpen: boolean;
  sleepFocus: SleepPromptFocus;
  daySummary: DaySummaryData | null;
  cardLoreModalId: number | null;
  fadeAlpha: number;
  // Stage 04: Energy, Ledger Book (Inventory + 12 Cards), Xbox Radial Wheel
  energy: number;
  maxEnergy: number;
  energyWarningActive: boolean;
  ledgerOpen: boolean;
  ledgerTab: LedgerTab;
  inventorySelectedIndex: number;
  albumSelectedIndex: number;
  radialOpen: boolean;
  radialHoveredIndex: number;
  // Stage 05: Branching Dialogue, Portraits, Affinity & Civic Reputation
  dialogue: DialogueSnapshot | null;
  dialoguePortraitUrl: string | null;
  relationships: RelationshipsSnapshot;
  toasts: NotificationToast[];
  prologueCompleted: boolean;
  // Stage 06/08B: Central Square, Scene 02, 5 Shops & Gifting
  scene02Completed: boolean;
  shopOpen: boolean;
  activeShopId: ShopId;
  shopTab: ShopTab;
  shopSelectedIndex: number;
  shopDiscountRate: number;
  npcActionMenu: NpcActionMenuState | null;
  // Stage 07: Crafting Benches, Civic Decrees & Public Works
  craftingOpenStation: CraftingStationId | null;
  craftingSelectedIndex: number;
  craftingStations: CraftingStationSnapshot[];
  civicBoardOpen: boolean;
  civicBoardTab: CivicBoardTab;
  civicBoardSelectedIndex: number;
  completedDecreeIds: DecreeId[];
  completedWorkIds: CivicWorkId[];
  civicJobs: import('./civic').CivicJobOrder[];
  civicJobsDaysUntilRefresh: number;
  civicLastJobsRefreshDay: number;
  // Stage 08A: Character Creator, Romance, Family Quest & Xbox Achievements
  playerName: string;
  playerAppearance: PlayerAppearance;
  creatorFocusRow: CreatorRowId;
  virtualKeyboardOpen: boolean;
  virtualKeyboardRow: number;
  virtualKeyboardCol: number;
  unlockedAchievementIds: AchievementId[];
  activeAchievementBanner: AchievementBannerState | null;
  // Stage 08B: House Furniture, Outfits, 6 Attributes, 5 Skills & Professions
  ownedFurnitureIds: FurnitureId[];
  ownedOutfitIds: OutfitId[];
  characterStats: CharacterStatsSnapshot;
  professionChoiceIndex: number;
  // Stage 08C: Fishing, Woods, Scene 03, Mines Combat/Elevator, 12/12 Flower & Save/Pause
  hasSavedGame: boolean;
  savedGameSummary: SavedGameSummary | null;
  pauseOpen: boolean;
  pauseSelectedIndex: number;
  lastSavedAt: string | null;
  fishing: FishingMinigameSnapshot | null;
  scene03Completed: boolean;
  mineFloor: number;
  mineHp: number;
  mineMaxHp: number;
  unlockedElevatorFloors: number[];
  defeatedBossFloors: number[];
  repairedElevatorFloors: number[];
  activeMineBoss: MineBossSnapshot | null;
  elevatorModalOpen: boolean;
  elevatorSelectedIndex: number;
  eternalPactUnlocked: boolean;
  // Stage 11C: 6-Slot Equipment, Complete World Map & 3 Blocked Expansion Paths
  equipment: EquipmentLoadout;
  equipmentBonuses: ComputedEquipmentBonuses;
  characterEquipSelectedIndex: number;
  worldMapOpen: boolean;
  worldMapUrl: string | null;
  unlockedExpansions: UnlockedExpansions;
  // Stage 11B-1: 36-Slot House Chest, Fireplace Cooking, Mounted Horse, Flowers, Animals & Valley Goals
  chestOpen: boolean;
  chestSlots: InventorySlotSnapshot[];
  chestFocusPane: ChestPaneFocus;
  chestBagSelectedIndex: number;
  chestBoxSelectedIndex: number;
  cookingOpen: boolean;
  cookingSource: 'fireplace' | 'campfire' | 'stove';
  cookingSelectedIndex: number;
  isMountedOnHorse: boolean;
  stewSpeedBuffMinutes: number;
  totalFlowersHarvested: number;
  totalAnimalProductsCollected: number;
  totalAnimalsPetted: number;
  // Stage 11B-2: Automation, 5-Tier Tool Upgrades & Expanded Arsenal
  toolLevels: ToolUpgradeLevels;
  beehiveReady: boolean;
  beehiveMagical: boolean;
  placedSprinklersCount: number;
  hasMagnetRing: boolean;
  // Stage 11B-3 & Ateliê Salon: New Valley Scenarios, Hair Salon & Buffs
  salonOpen: boolean;
  salonContext: 'atelier' | 'samira';
  salonCharismaBuffActive: boolean;
  arcadeTickets: number;
  activeMinigame: ActiveMinigameId;
  restoredTombstoneIds: string[];
  tavernTrackIndex: number;
  charismaBuffMinutes: number;
  coffeeSpeedBuffMinutes: number;
  greenhousePlotsCount: number;
  waterfallDateDoneToday: boolean;
  // Stage 2B: Arcade 2.0 (6 games + 20 Claw Plushies), Plushie Album, House Placement & Clinic Midnight Faint
  unlockedPlushieIds: PlushieItemId[];
  placedHousePlushies: PlacedHousePlushie[];
  arcadeHighScores: Record<string, number>;
  faintOverlayMessage: string | null;
  // Stage 2C: Animal Friendship & 4-Stage Progressive NPC Story Milestones
  animalFriendship: Record<string, number>;
  claimedNpcStoryMilestones: string[];
  // Stage 3A: Dynamic Weather, Tomorrow Forecast, Interactive Monthly Calendar, 4 Festivals & NPC Birthdays
  weather: WeatherId;
  tomorrowWeather: WeatherId;
  calendarOpen: boolean;
  todayBirthdayNpcIds: NpcId[];
  todayFestivalId: SeasonalFestivalId | null;
  festivalCompletedThisSeason: boolean;
  // Stage 3B: Placeable Automation Machines, Moss Golems, Master Tool Charged Mode & Watering Can Tank
  placedMachines: PlacedFarmMachine[];
  mossGolems: MossGolemEntity[];
  golemModalMode: 'awaken' | 'configure' | null;
  golemModalTargetId: string | null;
  activePlacedMachineId: string | null;
  chargedToolMode: boolean;
  wateringCanWater: number;
  wateringCanMaxWater: number;
  // Strategic Update: Cosmetics Wardrobe, Engineer Marcos Blueprints & 5-Floor Mine Objective HUD
  cosmetics: CosmeticsState;
  builtBlueprints: FarmBlueprintId[];
  blueprintsModalOpen: boolean;
  mineObjective: MineObjectiveSnapshot | null;
  // Pre-3C: Adoptable Pets with 2-stage Growth (Filhote -> Adulto)
  ownedPets: OwnedPetState[];
  // Phase 3C: House Upgrade, 8-Recipe Cooking Buffs, 8-Species Fishing Album & Cinzaverde Museum
  houseUpgraded: boolean;
  houseWardrobeOpen: boolean;
  houseTvOpen: boolean;
  activeFoodBuffs: ActiveFoodBuffState[];
  fishingAlbum: Record<string, FishAlbumEntry>;
  museumModalOpen: boolean;
  museumDonatedIds: string[];
  museumClaimedMilestones: number[];
  secretCookingRecipeUnlocked: boolean;
  // Gameplay/Narrative/Tools/HD Scenes Overhaul
  attackCooldownRatio: number; // 0 = ready, 1 = just swung
  toolDurability: ToolDurabilityMap;
  toolMaxDurability: ToolDurabilityMap;
  gearDurability: Record<string, number>;
  buildingLevels: BuildingLevels;
  constructionQueue: ConstructionOrder[];
  shippingBoxOpen: boolean;
  shippedItemsToday: ShippedItemEntry[];
  discoveredNpcFavorites: Record<string, ItemId[]>;
  completedNpcSecretQuests: string[];
  // Cinematic Intro & 3-Act Emotional Arc (Falência -> Relutância -> Lar Verdadeiro)
  storyAct: StoryAct;
  act3PorchSceneSeen: boolean;
  activeCutsceneMode: CinematicCutsceneMode;
  // Phase 3D: 4 Valley Restoration Projects, Navigable River Boat, Heart Scenes & 1000G Achievements
  completedValleyProjects: ValleyProjectId[];
  valleyProjectProgress: Record<string, Record<string, number>>;
  boat: BoatSnapshot;
  cookedRecipeIds: string[];
  mineFloor5Discovered: boolean;
  waterfallChestOpened: boolean;
  renaissanceFestivalActive: boolean;
  celebrationBanner: CelebrationBannerState | null;
  seenHeartEvents: string[];
  totalGamerscore: number;
  activeSaveSlot: SaveSlotId;
  saveSlots: SaveSlotSummary[];
  /** Temporary visible morality/karma (-100 max goodness to +100 max evil) — to be removed in future */
  morality: number;
  /** Current carried inventory weight (kg), max capacity (kg), and overload state */
  inventoryWeightKg: number;
  maxInventoryWeightKg: number;
  isOverencumbered: boolean;
  /** Builder Mode (Brick Road paving & Grass planting) & Safe Crop Uproot & Time-Warp Potion HUD states */
  builderMode: boolean;
  builderTool: BuilderToolId;
  brickCount: number;
  canUprootCropAhead: boolean;
  timeWarpRemainingSec: number;
  timeWarpScale: number;
}

export type ActiveFoodBuffId =
  | 'defense'
  | 'speed'
  | 'luck'
  | 'friendship'
  | 'damage'
  | 'energy_regen';

export interface ActiveFoodBuffState {
  id: ActiveFoodBuffId;
  remainingSec: number;
  totalSec: number;
  valuePct: number;
  untilSleep?: boolean;
}

export interface FishAlbumEntry {
  fishId: string;
  caughtCount: number;
  maxLengthCm: number;
}

export type PetSpecies = 'cachorro' | 'gato' | 'papagaio';
export type PetGrowthStage = 'baby' | 'adult';

export interface OwnedPetState {
  id: string;
  species: PetSpecies;
  name: string;
  stage: PetGrowthStage;
  daysCared: number;
  friendship: number; // 100 pts per heart; 300 (3 hearts) or 5 daysCared -> adult
  caredToday: boolean;
  fedToday: boolean;
}

/**
 * Official Cozy-Gothic color palette for "Aventura Mágica na Fazenda" / "Magical Farm Adventure".
 */
export const PALETTE = {
  // Core Official Palette
  grass: '#3E6B48',
  soil: '#4A3528',
  roof: '#A65238',
  lamp: '#E8A849',
  night: '#1B2A38',
  fog: '#5B587A',
  stone: '#363D4A',
  rune: '#3FE0A0',
  uiBg: '#241E1C',
  uiText: '#EFE4CE',
  uiGold: '#D9B45B',
  crimson: '#9E2A2B',

  // Pixel-art tonal derivations strictly anchored to the official palette
  grassLight: '#4C7E56',
  grassDark: '#2E5338',
  grassDeep: '#223E2D',
  soilLight: '#604534',
  soilDark: '#36251C',
  soilFurrow: '#2C1E16',
  woodPlank: '#5C4232',
  woodMid: '#523A2B',
  woodDark: '#3A281E',
  woodTrim: '#755640',
  roofLight: '#BF6446',
  roofDark: '#7C3A27',
  roofShadow: '#58281B',
  stoneLight: '#4E5869',
  stoneDark: '#262C36',
  lampCore: '#FFF0B8',
  runeCore: '#A6FFE0',
  runeDark: '#1F8F64',
  hatGray: '#646D7A',
  hatGrayLight: '#808A99',
  hatGrayDark: '#3C434F',
  cloak: '#2D3846',
  cloakLight: '#415063',
  skin: '#E6C29F',
  skinShadow: '#C49A74',
  scarf: '#A65238',
} as const;

export const SCREEN = {
  WIDTH: 640,
  HEIGHT: 360,
  ASPECT_RATIO: 16 / 9,
  SAFE_AREA_MARGIN: 0.05, // 5% per edge = 90% Title-Safe Area
  SAFE_X: 32, // 640 * 0.05
  SAFE_Y: 18, // 360 * 0.05
  SAFE_W: 576, // 640 * 0.90
  SAFE_H: 324, // 360 * 0.90
} as const;

export const WORLD = {
  TILE_SIZE: 32,
  COLS: 30,
  ROWS: 20,
  WIDTH: 30 * 32, // 960 px (compact maps & interiors)
  HEIGHT: 20 * 32, // 640 px
  EXPANDED_COLS: 48,
  EXPANDED_ROWS: 34,
  EXPANDED_WIDTH: 48 * 32, // 1536 px (Stardew-scale outdoor maps)
  EXPANDED_HEIGHT: 34 * 32, // 1088 px
} as const;

export const PLAYER_CONFIG = {
  SPRITE_WIDTH: 32,
  SPRITE_HEIGHT: 48,
  HITBOX_WIDTH: 16,
  HITBOX_HEIGHT: 12,
  WALK_SPEED: 94,
  SPRINT_SPEED: 152,
  START_TILE_X: 10.5,
  START_TILE_Y: 8.6,
} as const;

export const GAMEPAD_CONFIG = {
  STICK_DEADZONE: 0.18,
  MENU_AXIS_THRESHOLD: 0.52,
  MENU_REPEAT_DELAY: 0.22,
  TRIGGER_THRESHOLD: 0.25,
  BUTTONS: {
    A: 0,
    B: 1,
    X: 2,
    Y: 3,
    LB: 4,
    RB: 5,
    LT: 6,
    RT: 7,
    VIEW: 8, // Xbox View / Back button
    MENU: 9, // Xbox Menu / Start button
    DPAD_UP: 12,
    DPAD_DOWN: 13,
    DPAD_LEFT: 14,
    DPAD_RIGHT: 15,
  },
} as const;
