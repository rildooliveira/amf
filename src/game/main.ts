import { AssetKey, AssetManager, getInteriorVariantKey } from '../assetManager';
import { AudioSettings, CozyGothicAudioEngine, MusicThemeId } from '../audio';
import {
  BODY_TYPE_OPTIONS,
  BodyTypeId,
  CREATOR_ROWS_ORDER,
  CreatorRowId,
  DEFAULT_APPEARANCE,
  GENDER_OPTIONS,
  HAIR_COLOR_PALETTES,
  HairColorId,
  HairStyleId,
  normalizeHairStyle,
  PlayerAppearance,
  SKIN_TONE_PALETTES,
  STARTING_OUTFIT_COLOR_OPTIONS,
} from '../characterCreator';
import { ArcadeRewardEvent } from '../components/ArcadeMinigamesModal';
import type { ArmWrestlingResult } from '../components/ArmWrestlingModal';
import type { DanceClassResult } from '../components/DanceClassModal';
import { SALON_HAIRCUT_COST, SALON_REFRESH_BUFF_COST } from '../components/SalonModal';
import { TavernMinigameReward } from '../components/TavernMinigamesModal';
import {
  ALL_INTERIOR_MAP_IDS,
  BuildingDoorZone,
  getInteriorDefinition,
  isFamilyInterior,
  isInteriorMap,
  isInteriorOpenAt,
  isShadowMerchantOpenAt,
  isValidMapId,
} from '../interiors';
import {
  CivicWorkId,
  CraftingStationId,
  DecreeId,
  ECONOMY_DATA,
  getRecipesForStation,
  getStationDef,
} from '../data/economy';
import {
  canCookFireplaceRecipe,
  consumeFireplaceIngredients,
  FIREPLACE_RECIPES,
  getCookingRecipeByOutputItem,
} from '../data/fireplaceRecipes';
import { MUSEUM_DONATIONS_CATALOG, MUSEUM_MILESTONES } from '../data/museum';
import {
  CosmeticCategory,
  CosmeticsState,
  createDefaultCosmeticsState,
  getCosmeticById,
  isCosmeticUnlocked,
  normalizeCosmeticsState,
} from '../cosmeticsRegistry';
import type { ModularHairStyleId } from '../data/playerLayers';
import {
  BUILDING_UPGRADE_CATALOG,
  FARM_BLUEPRINTS_CATALOG,
  FarmBlueprintId,
  getBlueprintById,
  getBuildingUpgradeLine,
  getNextBuildingUpgradeTier,
} from '../data/blueprints';
import { NPC_NARRATIVE_CATALOG } from '../data/npcStories';
import {
  buildAlistairCrypt100CutsceneDialogue,
  buildBartolomeuBark,
  buildBentoBark,
  buildBirthdayGiftReactionDialogue,
  buildChurchOrGymNpcBark,
  buildCitizenDialogueNodes,
  buildClaraBark,
  buildClinicFaintWakeDialogue,
  type ClinicFaintReason,
  buildCryptLoreDialogue,
  buildGraveyardTombstoneDialogue,
  buildDatingScene,
  buildFamilyQuestScene,
  buildFamilyStartScene,
  buildFestivalCelebrationDialogue,
  buildGideonBark,
  buildGiftReactionDialogue,
  buildHeitorBark,
  buildHenriqueBark,
  buildMarcosBark,
  buildMariaCardHintDialogue,
  buildMariaTaskDialogue,
  buildNpcProgressiveStoryDialogue,
  buildPrologueScene01,
  buildRomanceNpcBark,
  buildSamiraBark,
  buildShadowMerchantBark,
  buildSquareScene02,
  buildStoryActNpcDialogue,
  buildTenorioCharityDialogue,
  buildTenorioStudyDialogue,
  buildVesperaBark,
  buildWaterfallDateDialogue,
  buildWeddingScene,
  buildHeartEventDialogue,
  buildSecretCultClueDialogue,
  buildShadowMerchantPentagramKeyDialogue,
  buildPentagramGateLockedDialogue,
  buildCultAltarDialogue,
  buildCultHallMemberDialogue,
  CultHallRitualNpcId,
  buildEvangelicalChurchDialogue,
  buildValdirSquarePamphletDialogue,
  buildValdirChurchDialogue,
  buildValdirFourHeartSecretDialogue,
  buildFamilyResidentDialogue,
  buildFamilyBedroomDiaryDialogue,
  buildReactiveContextDialogue,
  buildBrutoArmWrestleDialogue,
  buildMatheusFlagQuizInviteDialogue,
  buildAncientBarnHatchDialogue,
  buildAncientBarnMistBenchDialogue,
  buildTwinsPersonaSwapDialogue,
  isTwinsPersonaSwappedToday,
  MARIA_HELENA_PROXIMITY_COMMENTS,
  VALDIR_SQUARE_BARK_LINES,
  VALDIR_PAMPHLET_TEXTS,
  isSecretCultNpc,
  SECRET_CULT_NPC_IDS,
  DialogueCallbacks,
  DialogueManager,
  getPortraitAssetKey,
  NPC_PORTRAIT_ASSET_KEYS,
  HeartEventTier,
  RomanceNpcId,
  STORY_ACT_META,
  STORY_ARC_NPC_IDS,
  StoryArcNpcId,
} from '../dialogue';
import {
  drawFlagQuizRound as drawFlagQuizCountryRound,
  FLAG_QUIZ_COUNTRIES,
  type FlagQuizCountry,
} from '../data/flagQuizData';
import {
  drawGeographyQuizBatch,
  type GeographyQuestion,
} from '../data/geographyQuizData';
import type { MatheusMinigameReward } from '../components/FlagQuizModal';
import {
  getValleyProjectById,
  isProjectFullyDelivered,
  VALLEY_RESTORATION_PROJECTS,
  ValleyProjectId,
} from '../data/restorationProjects';
import {
  FESTIVAL_DAY,
  getBirthdaysOn,
  getFestivalForSeason,
  isNpcBirthday,
} from '../data/calendar';
import {
  getPlushieDef,
  isPlushieItemId,
  PLUSHIE_CATALOG,
  PlushieItemId,
} from '../data/plushies';
import {
  ARCADE_PRIZE_CATALOG,
  FURNITURE_CATALOG,
  FurnitureId,
  OUTFIT_CATALOG,
  OutfitId,
  ShopId,
  ShopOfferEntry,
  SHOPS_CATALOG,
} from '../data/shops';
import {
  ComputedEquipmentBonuses,
  computeEquipmentBonuses,
  DEFAULT_EQUIPMENT,
  DEFAULT_UNLOCKED_EXPANSIONS,
  EQUIP_SLOT_ORDER,
  EquipmentLoadout,
  getGearDef,
  getItemMaxDurability,
  getItemRepairRecipe,
  getToolDisplayName,
  getToolMaxDurability,
  getToolRepairCost,
  getToolTierDef,
  getToolUpgradeRecipe,
  isDurableItem,
  isEquippableGear,
  UnlockedExpansions,
  UPGRADABLE_TOOL_SET,
} from '../equipment';
import {
  evaluateGiftPreference,
  FAMILY_HOUSES_METADATA,
  FRIENDSHIP_FULL_POINTS,
  NPC_CATALOG,
  NpcId,
  RELATIONSHIP_CONFIG,
  RelationshipSystem,
} from '../relationships';
import {
  CARDS_MIGRATION_VERSION,
  consumeLastLoadCardsMigratedFlag,
  deleteSaveSlot,
  exportSaveToJsonFile,
  getAllSaveSlotSummaries,
  getMostRecentOccupiedSlot,
  getSavedGameSummary,
  hasSavedGame,
  loadFromLocalStorage,
  parseSaveJson,
  SAVE_SCHEMA_VERSION,
  SavedGameSummary,
  SaveGameData,
  SaveSlotId,
  SaveSlotSummary,
  saveToLocalStorage,
} from '../saveSystem';
import {
  formatDialogue,
  getDefaultPlayerName,
  isDefaultPlayerName,
  MAX_PLAYER_NAME_LENGTH,
  PlayerIdentityContext,
  resolveDisplayName,
  sanitizePlayerName,
  VIRTUAL_KEYBOARD_ROWS,
} from '../pronouns';
import { DAYS_PER_SEASON, SEASONS_ORDER, TimeManager } from '../time';
import { AchievementId, AchievementsSystem } from './achievements';
import {
  FarmAutomationSystem,
  getCraftingStationIdForMachineKind,
  getMachineKindForItemId,
  getMachineKindTitle,
  MACHINE_CRAFT_RECIPES,
  MossGolemTask,
  PlaceableMachineKind,
  PlacedFarmMachine,
} from './automation';
import {
  ARCADE_CARD_TARGET_BY_GAME,
  CAMILA_DANCE_CARD_ID,
  CARD_MILESTONES,
  CardCollectionSystem,
  getCardMilestoneBonuses,
  LEGEND_CARDS_CATALOG,
  MATHEUS_MINIGAME_CARD_IDS,
  RESERVED_EXCLUSIVE_CARD_IDS,
} from './cards';
import {
  ATTRIBUTE_CATALOG,
  CharacterStatsSystem,
  GYM_CONFIG,
  GymActivityId,
  ProfessionId,
  SKILL_CATALOG,
  SkillId,
} from './characterStats';
import { CivicSystem } from './civic';
import {
  ActiveFoodBuffId,
  ActiveFoodBuffState,
  ActiveMinigameId,
  ALL_UPGRADABLE_TOOL_IDS,
  AmbientApparition,
  BoatSnapshot,
  BuilderToolId,
  BuildingLevels,
  BuildingUpgradeId,
  CelebrationBannerState,
  ChestPaneFocus,
  CinematicCutsceneMode,
  CivicBoardTab,
  ConstructionOrder,
  DaySummaryData,
  DEFAULT_BUILDING_LEVELS,
  DEFAULT_TOOL_DURABILITY,
  DEFAULT_TOOL_LEVELS,
  Direction,
  FishAlbumEntry,
  GameSnapshot,
  GameState,
  InteriorMapId,
  Language,
  LedgerTab,
  MapId,
  NotificationToast,
  NpcActionMenuState,
  NpcMenuOptionId,
  OutdoorMapId,
  OwnedPetState,
  PauseOptionId,
  PetSpecies,
  PlacedHousePlushie,
  SCREEN,
  ShopTab,
  SleepPromptFocus,
  SprinklerTier,
  StoryAct,
  TitleFocus,
  ToolDurabilityMap,
  ToolLevel,
  ToolUpgradeLevels,
  UpgradableToolId,
  WORLD,
  WorldGroundDrop,
} from './config';
import { CraftingSystem } from './crafting';
import {
  CHEST_SIZE,
  CROP_CATALOG,
  FarmingSystem,
  HOTBAR_SIZE,
  isEdibleItem,
  isGiftableItem,
  isSellableGoodsKind,
  ITEM_CATALOG,
  ItemId,
  PlantedTreeState,
} from './farming';
import { FISH_SPECIES, FishingBiome, FishingMinigameSystem } from './fishing';
import { I18nManager } from './i18n';
import { InputManager } from './input';
import {
  ExpansionBlockadeZone,
  GameMap,
  NpcEntity,
  TileType,
  TownCitizenEntity,
  WildFlowerNode,
  WorldAnimalEntity,
  WorldProp,
} from './map';
import {
  ELEVATOR_CHECKPOINTS,
  getBossEntryForFloor,
  getMineBiomeForFloor,
  isBossFloor,
  MINE_CONFIG,
  MinesSystem,
} from './mines';
import { Player } from './player';
import { Renderer } from './renderer';

export type SnapshotListener = (snapshot: GameSnapshot) => void;

type SleepFadePhase =
  | 'none'
  | 'night_fade_in'
  | 'night_hold'
  | 'dawn_fade_out'
  | 'fading_out'
  | 'summary'
  | 'fading_in';
type MapFadePhase = 'none' | 'fading_out' | 'fading_in';

interface ActiveToast extends NotificationToast {
  timer: number;
}

const LEDGER_TABS_ORDER: LedgerTab[] = [
  'inventory',
  'crafting',
  'character',
  'characters',
  'map',
  'cards',
  'fishing',
  'plushies',
  'relationships',
  'achievements',
  'goals',
];

const SHOPKEEPER_MAP: Partial<Record<NpcId, ShopId>> = {
  clara: 'bakery',
  lucas: 'general',
  rafael: 'furniture',
  beatriz: 'tailor',
  sofia: 'beach',
  helena: 'forge',
  valentin: 'atelier',
  henrique: 'clinic',
  vespera: 'witch',
  shadow_merchant: 'sewer',
  bruto: 'gym',
};

const PAUSE_OPTIONS: readonly PauseOptionId[] = [
  'resume',
  'achievements',
  'calendar',
  'volume_master',
  'volume_music',
  'volume_sfx',
  'save',
  'export',
  'import',
  'language',
];
const ELEVATOR_FLOORS: readonly number[] = ELEVATOR_CHECKPOINTS;

export class GameEngine {
  public readonly assets: AssetManager;
  public readonly timeManager: TimeManager;
  public readonly i18n: I18nManager;
  public readonly input: InputManager;
  public readonly farmMap: GameMap;
  public readonly houseMap: GameMap;
  private readonly interiorMaps: Map<InteriorMapId, GameMap>;
  public readonly squareMap: GameMap;
  public readonly churchMap: GameMap;
  public readonly gymMap: GameMap;
  public readonly beachMap: GameMap;
  public readonly woodsMap: GameMap;
  public readonly minesMap: GameMap;
  public readonly catacombsMap: GameMap;
  public readonly graveyardMap: GameMap;
  public readonly quarryMap: GameMap;
  public readonly waterfallMap: GameMap;
  public readonly sewersMap: GameMap;
  public readonly swampMap: GameMap;
  public map: GameMap;
  public readonly player: Player;
  public readonly farming: FarmingSystem;
  public readonly crafting: CraftingSystem;
  public readonly civic: CivicSystem;
  public readonly cards: CardCollectionSystem;
  public readonly relationships: RelationshipSystem;
  public readonly characterStats: CharacterStatsSystem;
  public readonly achievements: AchievementsSystem;
  public readonly dialogue: DialogueManager;
  public readonly fishing: FishingMinigameSystem;
  public readonly mines: MinesSystem;
  public readonly automation: FarmAutomationSystem;
  public readonly renderer: Renderer;

  private gameState: GameState = 'STUDIO_SPLASH';
  private currentMap: MapId = 'farm';
  private showSafeArea = false;
  private titleFocus: TitleFocus = 'lang-pt';
  private playerName: string = getDefaultPlayerName('pt-BR');
  private creatorFocusRow: CreatorRowId = 'name';
  private virtualKeyboardOpen = false;
  private virtualKeyboardRow = 0;
  private virtualKeyboardCol = 0;

  private nearNpcId: string | null = null;
  private enteredBuildingNpcs = new Set<NpcId>();
  private pendingOutdoorDoorNpcId: NpcId | null = null;

  // Stage 02/03/04 modal & UI states
  private ledgerOpen = false;
  private ledgerTab: LedgerTab = 'inventory';
  private inventorySelectedIndex = 0;
  private albumSelectedIndex = 0;
  private equipment: EquipmentLoadout = { ...DEFAULT_EQUIPMENT };
  private characterEquipSelectedIndex = 0;
  private worldMapOpen = false;
  private unlockedExpansions: UnlockedExpansions = { ...DEFAULT_UNLOCKED_EXPANSIONS };

  // Stage 11B-1: 36-Slot House Chest, Fireplace Cooking, Speed Buff & Valley Goals Counters
  private chestOpen = false;
  private chestFocusPane: ChestPaneFocus = 'bag';
  private chestBagSelectedIndex = 0;
  private chestBoxSelectedIndex = 0;
  private cookingOpen = false;
  private cookingSelectedIndex = 0;
  private cookingSource: 'fireplace' | 'campfire' | 'stove' = 'fireplace';
  private activeCookingCampfireId: string | null = null;
  private activeCraftingMachineId: string | null = null;
  private stewSpeedBuffMinutes = 0;
  private totalFlowersHarvested = 0;
  private totalAnimalProductsCollected = 0;
  private totalAnimalsPetted = 0;

  private radialOpen = false;
  private radialHoveredIndex = 0;

  private energyWarningTimer = 0;

  private recentCardBannerId: number | null = null;
  private recentCardBannerTimer = 0;
  private cardLoreModalId: number | null = null;

  private sleepPromptOpen = false;
  private sleepFocus: SleepPromptFocus = 'yes';
  private sleepFadePhase: SleepFadePhase = 'none';
  private sleepCutsceneTimer = 0;
  private sleepFromDay = 1;
  private sleepToDay = 2;
  private sleepDayAdvanced = false;
  private fadeAlpha = 0;
  private pendingExhausted = false;
  private pendingClinicFaint = false;
  private pendingFaintReason: ClinicFaintReason = 'midnight';
  private faintHoldTimer = 0;
  private faintOverlayMessage: string | null = null;
  private pendingClinicWakeDialogue: {
    attendant: 'henrique' | 'joselia';
    feePaid: number;
    reason: ClinicFaintReason;
    energyPct: number;
  } | null = null;
  private daySummary: DaySummaryData | null = null;

  // Stage 05: Prologue, dynamic NPC barks & discreet affinity/reputation toasts
  private prologueCompleted = false;
  private barkCounters: Record<NpcId, number> = {
    gideon: 0,
    bartolomeu: 0,
    clara: 0,
    helena: 0,
    silas: 0,
    livia: 0,
    camila: 0,
    mateus: 0,
    tenorio: 0,
    maria_helena: 0,
    bruto: 0,
    lucas: 0,
    rafael: 0,
    beatriz: 0,
    sofia: 0,
    arthur: 0,
    valentin: 0,
    samira: 0,
    henrique: 0,
    joselia: 0,
    bento: 0,
    vespera: 0,
    marcos: 0,
    shadow_merchant: 0,
    valdir: 0,
    otavio_alencar: 0,
    cecilia_alencar: 0,
    marina_alencar: 0,
    pastor_jonas: 0,
    ester_nogueira: 0,
    gabriel_nogueira: 0,
    vitor_vasconcelos: 0,
    monica_vasconcelos: 0,
    isabela_vasconcelos: 0,
    pedrinho_vasconcelos: 0,
    tereza_ferraz: 0,
    caua_ferraz: 0,
    bia_ferraz: 0,
    raimundo_moreira: 0,
    lucia_moreira: 0,
    taina_moreira: 0,
    rildo_fernandes: 0,
    samuel_fernandes: 0,
    matheus_henrique: 0,
    heitor: 0,
  };
  private static readonly FAMILY_RESIDENT_NPC_IDS: ReadonlySet<NpcId> = new Set<NpcId>([
    'otavio_alencar',
    'cecilia_alencar',
    'marina_alencar',
    'pastor_jonas',
    'ester_nogueira',
    'gabriel_nogueira',
    'vitor_vasconcelos',
    'monica_vasconcelos',
    'isabela_vasconcelos',
    'pedrinho_vasconcelos',
    'tereza_ferraz',
    'caua_ferraz',
    'bia_ferraz',
    'raimundo_moreira',
    'lucia_moreira',
    'taina_moreira',
    'rildo_fernandes',
    'samuel_fernandes',
    'matheus_henrique',
  ]);
  private lastSamuelArcadeState: boolean | null = null;
  private animalFriendship: Record<string, number> = {};
  private claimedNpcStoryMilestones = new Set<string>();
  private activeCitizenPortraitOverride: AssetKey | null = null;
  private barnMistCompostClaimedDay = -1;
  private barnHayRestDay = -1;
  private twinsPrankRevealedKeys = new Set<string>();
  private twinsSwapTalkCounts = new Map<string, number>();
  private pendingTailorShopAfterDialogue = false;
  private toasts: ActiveToast[] = [];
  private nextToastId = 1;

  // Stage 06/08B: Multi-area transitions, Scene 02, 5 Shops & NPC Action Menu
  private scene02Completed = false;
  private mapFadePhase: MapFadePhase = 'none';
  private mapFadeSpeed = 4.5;
  private mapTransitionCooldown = 0;
  private benchEnergyAccum = 0;
  private pendingMapTarget: {
    mapId: MapId;
    spawnX: number;
    spawnY: number;
    facing: Direction;
  } | null = null;
  private shopOpen = false;
  private activeShopId: ShopId = 'bakery';
  private shopTab: ShopTab = 'buy';
  private shopSelectedIndex = 0;
  private npcActionMenu: NpcActionMenuState | null = null;

  // Stage 07: Crafting Benches & Civic Decrees / Public Works Board
  private craftingOpenStation: CraftingStationId | null = null;
  private craftingSelectedIndex = 0;
  private civicBoardOpen = false;
  private civicBoardTab: CivicBoardTab = 'decrees';
  private civicBoardSelectedIndex = 0;

  // Stage 08B: Furniture, Outfits, Profession Choice Modal, & Day-14 Child Arrival
  private ownedFurnitureIds: FurnitureId[] = [];
  private ownedOutfitIds: OutfitId[] = ['farm_default'];
  private professionChoiceIndex = 0;
  private pendingChildArrival = false;
  private craftCountForDex = 0;
  private danceClassRewardsToday = 0;
  private flagQuizAffinityEarnedToday = 0;
  private usedFlagIds: string[] = [];
  private usedCountryLocationIds: string[] = [];
  private armWrestleChampionRewarded = false;
  private lastArmWrestleWon: boolean | null = null;

  // Stage 08C: 3-Slot Save/Load (auto-save on sleep), Pause Menu, Fishing, Scene 03, Catacombs/Elevator & 12/12 Flower
  private activeSaveSlot: SaveSlotId = getMostRecentOccupiedSlot('pt-BR') ?? 1;
  private saveSlots: SaveSlotSummary[] = getAllSaveSlotSummaries('pt-BR');
  private hasSavedGameFlag = hasSavedGame();
  private savedGameSummary: SavedGameSummary | null = getSavedGameSummary('pt-BR');
  private pauseOpen = false;
  private pauseSelectedIndex = 0;
  private lastSavedAt: string | null = null;
  private scene03Completed = false;
  private elevatorModalOpen = false;
  private elevatorSelectedIndex = 0;
  private eternalPactUnlocked = false;
  private crypt100CardsEventCompleted = false;
  private fishingMouseHold = false;

  // Stage 11B-2: Automation, Beehive, 5-Tier Forge Tool Upgrades & Charged Multi-Tile Farm Tools
  private toolLevels: ToolUpgradeLevels = { ...DEFAULT_TOOL_LEVELS };
  private beehiveDaysElapsed = 2; // Ready to harvest on Day 1 for instant feedback; replenishes every 2 days
  private toolChargeActive = false;
  private toolChargeTimer = 0;

  // Stage 11B-3 & HD Expansion: Salon, Tavern, Greenhouse, Graveyard, Quarry, Waterfall & Sewers
  private salonOpen = false;
  private salonContext: 'atelier' | 'samira' = 'atelier';
  private salonCharismaBuffActive = false;
  private arcadeTickets = 0;
  private activeMinigame: ActiveMinigameId | null = null;
  private unlockedPlushieIds = new Set<PlushieItemId>();
  private placedHousePlushies: PlacedHousePlushie[] = [];
  private nextPlacedPlushieId = 1;
  private arcadeHighScores: Record<string, number> = {};
  private restoredTombstoneIds = new Set<string>();
  private adoptedAnimals: Array<'chicken' | 'duck' | 'cow' | 'goat' | 'sheep' | 'pig' | 'horse'> = [];
  private charismaBuffMinutes = 0;
  private coffeeSpeedBuffMinutes = 0;
  private waterfallDateDoneToday = false;
  private stagecoachBonusDoneToday = false;
  private lastTavernEveningState: boolean | null = null;

  // Hidden Morality / Karma System (-100 max goodness .. +100 max evil; NEVER shown numerically on HUD)
  private morality = 0;
  private appliedGoodnessMaxEnergyBonus = 0;
  private pentagramKeyUnlocked = false;
  private churchBlessedDay = -1;
  private evangelicalPrayedToday = false;
  private cultPactsSigned = new Set<string>();
  private cultMemberVisitCounts: Partial<Record<CultHallRitualNpcId, number>> = {};
  private worldGroundDrops: WorldGroundDrop[] = [];
  private nextGroundDropId = 1;
  private overloadToastCooldown = 0;
  private lastMarcosWorkHours: boolean | null = null;
  private evangelicalSermonCounter = 0;
  private secretCultSlipCounter = 0;
  private lastEvangelicalVisitorsState: boolean | null = null;
  private lastLateNightCultistKey: string | null = null;
  private ambientApparitions: AmbientApparition[] = [];
  private apparitionSpawnTimer = 1.6;
  private nextApparitionId = 1;

  // Irmão Valdir: daily routine (Evangelical Church <-> Central Square), 3x phone-slam tantrum & comical speech bubbles
  private valdirTantrumRetreatToday = false;
  private valdirFourHeartUnlocked = false;
  private valdirPamphletsAccepted = 0;
  private valdirPamphletReadCounter = 0;
  private pendingValdirTantrum = false;
  private valdirTantrum: {
    active: boolean;
    phase: 'raise' | 'slam' | 'pause' | 'huff';
    cycle: number;
    timer: number;
  } = { active: false, phase: 'raise', cycle: 0, timer: 0 };
  private valdirBubbleTimer = 4.0;
  private valdirBubbleText: string | null = null;
  private valdirBubbleDuration = 0;
  private valdirBubbleIdx = 0;
  private lastValdirRoutineMode = '';
  private mariaHelenaAromaCooldown = 4.0;
  private mariaHelenaAromaIdx = 0;

  // Stage 3A: Monthly Calendar, 4 Seasonal Festivals, NPC Birthdays & Storm Thunder Timer
  private calendarOpen = false;
  private completedFestivalKeys = new Set<string>();
  // Stage 3B: Automation Machines, Moss Golems, Master Tool Charged Mode & Quarry Mine Origin
  private golemModalMode: 'awaken' | 'configure' | null = null;
  private golemModalTargetId: string | null = null;
  private activePlacedMachineId: string | null = null;
  private chargedToolMode = false;
  private builderMode = false;
  private builderTool: BuilderToolId = 'brick';
  private farmBrickTiles = new Set<string>();
  private farmGrassTiles = new Set<string>();
  private pendingUprootTarget: {
    col: number;
    row: number;
    inGreenhouse: boolean;
    timer: number;
  } | null = null;
  private timeWarpRemainingSec = 0;
  private timeWarpStacks = 0;
  private static readonly TIME_WARP_DURATION_SEC = 180; // 03:00 real time per dose (resets, never sums)
  private static readonly TIME_WARP_MAX_STACKS = 6; // Safe floor: 0.5^6 = 0.015625x (never freezes to 0)
  private mineEntryOrigin: 'farm' | 'quarry' = 'quarry';
  private catacombEntryOrigin: 'graveyard' = 'graveyard';
  private inspectedCatacombTombs = new Set<string>();
  private cosmetics: CosmeticsState = createDefaultCosmeticsState();
  private builtBlueprints = new Set<FarmBlueprintId>();
  private blueprintsModalOpen = false;
  private ownedPets: OwnedPetState[] = [];
  private pendingMorningPetToasts: string[] = [];
  private hostilePlayerInvulnTimer = 0;
  // Phase 3C: Timed Cooking Buffs, 8-Species Fishing Album & Cinzaverde Museum
  private activeFoodBuffs: ActiveFoodBuffState[] = [];
  private foodEnergyRegenAccum = 0;
  private fishingAlbum: Record<string, FishAlbumEntry> = {};
  private museumModalOpen = false;
  private houseWardrobeOpen = false;
  private houseTvOpen = false;
  private museumDonatedIds = new Set<string>();
  private museumClaimedMilestones = new Set<number>();
  private secretCookingRecipeUnlocked = false;
  private nurseryCuddledToday = false;
  private toolDurability: ToolDurabilityMap = { ...DEFAULT_TOOL_DURABILITY };
  private gearDurability: Record<string, number> = {};
  private buildingLevels: BuildingLevels = { ...DEFAULT_BUILDING_LEVELS };
  private constructionQueue: ConstructionOrder[] = [];
  private shippingBoxOpen = false;
  private discoveredNpcFavorites: Record<string, ItemId[]> = {};
  private completedNpcSecretQuests = new Set<string>();
  private storyAct: StoryAct = 1;
  private introCutsceneSeen = false;
  private pendingPrologueAfterFade = false;
  private act3PorchSceneSeen = false;
  private activeCutsceneMode: CinematicCutsceneMode = null;
  private totalHarvestsSold = 0;
  private seenStoryActDialogues = new Set<string>();
  private attackCooldown = 0;
  private attackCooldownMax = 0.45;
  private thunderTimer = 14;
  private morningRainWateredCount = 0;
  // Phase 3D: 4 Valley Restoration Projects, Navigable River Boat, Heart Scenes & 1000G Xbox Achievements
  private completedValleyProjects = new Set<ValleyProjectId>();
  private valleyProjectProgress: Record<string, Record<string, number>> = {};
  private boatState: BoatSnapshot = {
    unlocked: false,
    mounted: false,
    mapId: 'farm',
    x: 21 * WORLD.TILE_SIZE,
    y: 32 * WORLD.TILE_SIZE + 6,
    facing: 'east',
    visitedWaterfall: false,
    visitedSea: false,
  };
  private boatVx = 0;
  private boatVy = 0;
  private boatWakeParticles: Array<{
    x: number;
    y: number;
    life: number;
    maxLife: number;
    radius: number;
  }> = [];
  private boatWakeAccum = 0;
  private celebrationFireworks: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    life: number;
    maxLife: number;
    size: number;
  }> = [];
  private celebrationBanner: CelebrationBannerState | null = null;
  private cookedRecipeIds = new Set<string>();
  private mineFloor5Discovered = false;
  private waterfallChestOpened = false;
  private seenHeartEvents = new Set<string>();
  private daysMarried = 0;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedTime = 0;
  private destroyed = false;

  private audio = new CozyGothicAudioEngine();
  private handleGlobalAudioUnlock = (): void => {
    this.audio.unlock();
  };
  private listeners = new Set<SnapshotListener>();
  private lastSnapshotKey = '';

  constructor(canvas: HTMLCanvasElement, initialLanguage: Language = 'pt-BR') {
    this.assets = new AssetManager();
    this.timeManager = new TimeManager();
    this.i18n = new I18nManager(initialLanguage);
    this.input = new InputManager();
    this.farmMap = new GameMap('farm');
    this.interiorMaps = new Map<InteriorMapId, GameMap>();
    for (const interiorId of ALL_INTERIOR_MAP_IDS) {
      this.interiorMaps.set(interiorId, new GameMap(interiorId));
    }
    this.houseMap = this.interiorMaps.get('house')!;
    this.squareMap = new GameMap('square');
    this.churchMap = new GameMap('church');
    this.gymMap = new GameMap('gym');
    this.beachMap = new GameMap('beach');
    this.woodsMap = new GameMap('woods');
    this.minesMap = new GameMap('mines');
    this.catacombsMap = new GameMap('catacombs');
    this.graveyardMap = new GameMap('graveyard');
    this.quarryMap = new GameMap('quarry');
    this.waterfallMap = new GameMap('waterfall');
    this.sewersMap = new GameMap('sewers');
    this.swampMap = new GameMap('swamp');
    this.syncAllConstructionSites();
    this.syncAllWelcomeNpcLocations();
    this.map = this.farmMap;
    this.player = new Player();
    this.farming = new FarmingSystem();
    this.crafting = new CraftingSystem();
    this.civic = new CivicSystem();
    this.cards = new CardCollectionSystem();
    this.relationships = new RelationshipSystem();
    this.characterStats = new CharacterStatsSystem();
    this.achievements = new AchievementsSystem();
    this.dialogue = new DialogueManager();
    this.fishing = new FishingMinigameSystem();
    this.mines = new MinesSystem();
    this.automation = new FarmAutomationSystem();
    this.renderer = new Renderer(canvas, this.map, this.assets);
    this.titleFocus = initialLanguage === 'pt-BR' ? 'lang-pt' : 'lang-en';
    this.playerName = getDefaultPlayerName(initialLanguage);
    this.activeSaveSlot = getMostRecentOccupiedSlot(initialLanguage) ?? 1;
    this.saveSlots = getAllSaveSlotSummaries(initialLanguage);
    this.hasSavedGameFlag = this.saveSlots.some((s) => s.occupied);
    this.savedGameSummary = getSavedGameSummary(initialLanguage, this.activeSaveSlot);

    this.i18n.subscribe((nextLang) => {
      if (this.gameState !== 'PLAYING' && isDefaultPlayerName(this.playerName)) {
        this.playerName = getDefaultPlayerName(nextLang);
      }
      this.emitSnapshot(true);
    });

    this.assets.subscribe((stats, loadedKey) => {
      if (
        stats.ready ||
        (loadedKey &&
          (loadedKey === 'tileRuaPedraQuente' ||
            loadedKey === 'tileCalcadaMeioFio' ||
            loadedKey === 'tileTrilhaTerra' ||
            loadedKey === 'tileGramadoVila'))
      ) {
        this.renderer.rebakeGround(this.map);
      }
      this.emitSnapshot(true);
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('pointerdown', this.handleGlobalAudioUnlock, { passive: true });
      window.addEventListener('keydown', this.handleGlobalAudioUnlock, { passive: true });
    }

    // Automatically load all real PNG/JPG assets from /assets/... in background
    void this.assets.loadAll();
  }

  public start(): void {
    if (this.rafId !== null || this.destroyed) return;
    this.lastTimestamp = performance.now();
    this.emitSnapshot(true);
    const loop = (now: number) => {
      if (this.destroyed) return;
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.tick(dt);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  private getDialogueCallbacks(): DialogueCallbacks {
    return {
      onAffinityChange: (npcId, amount) => {
        const charismaBonus = amount > 0 ? this.characterStats.getCharismaAffinityMultiplier() : 1;
        const foodFriendshipMult = amount > 0 ? 1 + this.getFoodBuffPct('friendship') / 100 : 1;
        const scaled = amount > 0 ? Math.round(amount * charismaBonus * foodFriendshipMult) : amount;
        const applied = this.relationships.addAffinity(npcId, scaled);
        if (applied !== 0) {
          const lang = this.i18n.getLanguage();
          const npcName = NPC_CATALOG[npcId].names[lang];
          const sign = applied > 0 ? '+' : '';
          this.pushToast(
            `${sign}${applied} ${this.i18n.t('toastAffinityWith')} ${npcName}`,
            applied > 0 ? 'affinity' : 'warning'
          );
          this.playTone(applied > 0 ? 587.33 : 220, 0.08, 0.045);
          this.refreshStoryAct();
        }
      },
      onReputationChange: (kind, amount) => {
        const applied = this.relationships.addReputation(kind, amount);
        if (applied > 0) {
          const label =
            kind === 'benefactor'
              ? this.i18n.t('reputationBenefactor')
              : this.i18n.t('reputationTycoon');
          this.pushToast(`+${applied} ${label}`, kind);
          if (kind === 'benefactor') {
            this.adjustMorality(-6);
          }
        }
      },
      onMoralityChange: (delta) => {
        this.adjustMorality(delta);
      },
      onCustomAction: (actionId) => {
        this.handleDialogueCustomAction(actionId);
      },
      onReward: (reward) => {
        const hadCopyBefore = this.hasOwnedCopyOfItem(reward.itemId);
        const added = this.farming.addItemToInventory(reward.itemId, reward.quantity);
        if (added) {
          this.ensureFreshDurabilityForNewItem(reward.itemId, hadCopyBefore);
          const lang = this.i18n.getLanguage();
          const itemName = ITEM_CATALOG[reward.itemId].names[lang];
          this.pushToast(`+${reward.quantity} ${itemName}`, 'reward');
          this.playTone(659.25, 0.08, 0.05);
          setTimeout(() => this.playTone(783.99, 0.1, 0.045), 70);
        }
      },
      onScriptComplete: (scriptId) => {
        if (scriptId === 'prologue_scene_01') {
          this.prologueCompleted = true;
          this.relationships.markMet('gideon');
        } else if (scriptId === 'square_scene_02') {
          this.scene02Completed = true;
          this.relationships.markMet('bartolomeu');
          this.relationships.markMet('clara');
          this.squareMap.startNpcWalkToDoor('bartolomeu');
          this.squareMap.startNpcWalkToDoor('clara');
        } else if (scriptId === 'alistair_crypt') {
          this.enterCatacombs('graveyard');
        } else if (scriptId === 'alistair_crypt_100') {
          const lang = this.i18n.getLanguage();
          if (!this.crypt100CardsEventCompleted) {
            this.crypt100CardsEventCompleted = true;
            this.eternalPactUnlocked = true;
            this.farming.gold += 5000;
            this.farming.dailyGoldEarned += 5000;
            this.civic.civicSeals += 10;
            this.farming.addMaxEnergy(50);
            this.farming.energy = this.farming.maxEnergy;
            this.farming.addItemToChestOrInventory('seed_eternal_pact_flower', 3);
            this.farming.addItemToChestOrInventory('obsidiana', 2);
            this.farming.addItemToChestOrInventory('mist_essence', 2);
            this.farming.spawnBurst(this.player.x, this.player.y - 16, '#D9B45B', '#3FE0A0', 36);
            this.playCardDiscoveryChime();
            this.pushToast(
              lang === 'pt-BR'
                ? '✨ Lenda das 100 Cartas concluída na Cripta de Alistair! +5.000g, +10 Selos, +50 Energia Máx., 3x Semente Pacto Eterno, 2x Obsidiana, 2x Essência de Bruma!'
                : "✨ 100-Card Legend fulfilled at Alistair's Crypt! +5,000g, +10 Seals, +50 Max Energy, 3x Eternal Pact Seed, 2x Obsidian, 2x Mist Essence!",
              'reward'
            );
            this.evaluateAllAchievements();
          }
          if (this.currentMap === 'graveyard') {
            this.enterCatacombs('graveyard');
          }
        } else if (scriptId === 'family_quest_new_generation') {
          this.relationships.completeFamilyQuest();
          const alreadyClaimed = this.achievements.getUnlockedIds().includes('true_home');
          if (!alreadyClaimed) {
            this.farming.gold += RELATIONSHIP_CONFIG.FAMILY_QUEST_GOLD_REWARD;
            this.civic.civicSeals += RELATIONSHIP_CONFIG.FAMILY_QUEST_SEALS_REWARD;
            this.farming.addMaxEnergy(RELATIONSHIP_CONFIG.FAMILY_QUEST_MAX_ENERGY_BONUS);
            this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, true);
            this.pushToast(this.i18n.t('familyQuestRewardToast'), 'reward');
          }
          this.evaluateAllAchievements();
        }
        if (this.pendingTailorShopAfterDialogue) {
          this.pendingTailorShopAfterDialogue = false;
          this.openShop('tailor');
          return;
        }
        if (this.pendingOutdoorDoorNpcId) {
          const pendingNpc = this.pendingOutdoorDoorNpcId;
          this.pendingOutdoorDoorNpcId = null;
          if (this.currentMap === 'square' && !this.enteredBuildingNpcs.has(pendingNpc)) {
            this.squareMap.startNpcWalkToDoor(pendingNpc);
          }
        }
        this.emitSnapshot(true);
      },
      onTypeBlip: () => {
        this.audio.playDialogueBlip();
      },
    };
  }

  public getPlayerIdentityContext(): PlayerIdentityContext {
    const lang = this.i18n.getLanguage();
    return {
      name: resolveDisplayName(this.playerName, lang),
      gender: this.player.appearance.gender,
      language: lang,
    };
  }

  private pushToast(text: string, tone: NotificationToast['tone']): void {
    const formatted = formatDialogue(text, this.getPlayerIdentityContext());
    this.toasts.push({
      id: this.nextToastId++,
      text: formatted,
      tone,
      timer: 3.6,
    });
    if (this.toasts.length > 4) {
      this.toasts.shift();
    }
    this.emitSnapshot(true);
  }

  public getSnapshot(): GameSnapshot {
    const assetStats = this.assets.getStats();
    const timeSnap = this.timeManager.getSnapshot();
    const lang = this.i18n.getLanguage();
    const hotbarSlots = this.farming.getHotbarSnapshots();
    const inventorySlots = this.farming.getInventorySnapshots();
    const dialogueSnap = this.dialogue.getSnapshot(this.getPlayerIdentityContext());

    let dialoguePortraitUrl: string | null = null;
    if (dialogueSnap) {
      const dedicatedKey =
        dialogueSnap.scriptId === 'citizen_chat' && this.activeCitizenPortraitOverride
          ? this.activeCitizenPortraitOverride
          : getPortraitAssetKey(dialogueSnap.speakerId, dialogueSnap.expression);
      dialoguePortraitUrl = this.assets.getImageUrl(dedicatedKey);
    }

    const npcPortraitUrls = {} as Record<NpcId, string | null>;
    (Object.keys(NPC_PORTRAIT_ASSET_KEYS) as NpcId[]).forEach((npcId) => {
      npcPortraitUrls[npcId] = this.assets.getImageUrl(NPC_PORTRAIT_ASSET_KEYS[npcId]);
    });

    return {
      gameState: this.gameState,
      currentMap: this.currentMap,
      language: lang,
      activeInput: this.input.state.activeMode,
      isGamepadConnected: this.input.state.isGamepadConnected,
      showSafeArea: this.showSafeArea,
      titleFocus: this.titleFocus,
      nearNpcId: this.nearNpcId,
      assetsLoaded: assetStats.loaded,
      assetsTotal: assetStats.total,
      cardSealedUrl: this.assets.getImageUrl('uiCardSealed'),
      npcPortraitUrls,
      audioSettings: this.audio.getSettings(),
      gold: this.farming.gold,
      civicSeals: this.civic.civicSeals,
      shopDiscountRate: this.getCombinedShopDiscountRate(),
      shippedGoldToday: this.farming.pendingShippedGold,
      day: timeSnap.day,
      selectedSlot: this.farming.selectedSlot,
      hotbarSlots,
      inventorySlots,
      backpackTier: this.farming.backpackTier,
      backpackUpgraded: this.farming.backpackUpgraded,
      inventoryWeightKg: this.farming.getInventoryWeightKg(),
      maxInventoryWeightKg: this.getEffectiveMaxCarryWeightKg(),
      isOverencumbered:
        this.farming.getInventoryWeightKg() > this.getEffectiveMaxCarryWeightKg(),
      unlockedCardIds: this.cards.getUnlockedIds(),
      recentCardBannerId: this.recentCardBannerId,
      card01BonusActive: this.cards.isUnlocked(1),
      card02BonusActive: this.cards.isUnlocked(2),
      timeFormatted: timeSnap.formattedTime,
      season: timeSnap.season,
      weekdayIndex: timeSnap.weekdayIndex,
      dayPhase: timeSnap.phase,
      lanternActive: timeSnap.lanternActive,
      weather: timeSnap.weather,
      tomorrowWeather: timeSnap.tomorrowWeather,
      calendarOpen: this.calendarOpen,
      todayBirthdayNpcIds: getBirthdaysOn(timeSnap.season, timeSnap.day).map((b) => b.npcId),
      todayFestivalId:
        timeSnap.day === FESTIVAL_DAY ? getFestivalForSeason(timeSnap.season).id : null,
      festivalCompletedThisSeason: this.completedFestivalKeys.has(
        `${timeSnap.year}_${timeSnap.season}`
      ),
      sleepPromptOpen: this.sleepPromptOpen,
      sleepFocus: this.sleepFocus,
      daySummary: this.daySummary,
      cardLoreModalId: this.cardLoreModalId,
      fadeAlpha: Math.round(this.fadeAlpha * 100) / 100,
      energy: this.farming.energy,
      maxEnergy: this.farming.maxEnergy,
      energyWarningActive: this.energyWarningTimer > 0,
      ledgerOpen: this.ledgerOpen,
      ledgerTab: this.ledgerTab,
      inventorySelectedIndex: this.inventorySelectedIndex,
      albumSelectedIndex: this.albumSelectedIndex,
      radialOpen: this.radialOpen,
      radialHoveredIndex: this.radialHoveredIndex,
      dialogue: dialogueSnap,
      dialoguePortraitUrl,
      relationships: this.relationships.getSnapshot(this.player.appearance.gender),
      toasts: this.toasts.map(({ id, text, tone }) => ({ id, text, tone })),
      prologueCompleted: this.prologueCompleted,
      scene02Completed: this.scene02Completed,
      shopOpen: this.shopOpen,
      activeShopId: this.activeShopId,
      shopTab: this.shopTab,
      shopSelectedIndex: this.shopSelectedIndex,
      ownedFurnitureIds: [...this.ownedFurnitureIds],
      ownedOutfitIds: [...this.ownedOutfitIds],
      npcActionMenu: this.npcActionMenu
        ? {
            ...this.npcActionMenu,
            activeJob: this.npcActionMenu.activeJob ? { ...this.npcActionMenu.activeJob } : null,
            availableOptions: [...this.npcActionMenu.availableOptions],
          }
        : null,
      craftingOpenStation: this.craftingOpenStation,
      craftingSelectedIndex: this.craftingSelectedIndex,
      craftingStations: this.crafting.getAllSnapshots(),
      civicBoardOpen: this.civicBoardOpen,
      civicBoardTab: this.civicBoardTab,
      civicBoardSelectedIndex: this.civicBoardSelectedIndex,
      completedDecreeIds: this.civic.getCompletedDecreeIds(),
      completedWorkIds: this.civic.getCompletedWorkIds(),
      civicJobs: this.civic.getJobs(),
      civicJobsDaysUntilRefresh: this.civic.getDaysUntilNextJobsRefresh(
        this.getCurrentAbsoluteDay()
      ),
      civicLastJobsRefreshDay: this.civic.getLastJobsRefreshDay(),
      playerName: this.playerName,
      playerAppearance: { ...this.player.appearance },
      creatorFocusRow: this.creatorFocusRow,
      virtualKeyboardOpen: this.virtualKeyboardOpen,
      virtualKeyboardRow: this.virtualKeyboardRow,
      virtualKeyboardCol: this.virtualKeyboardCol,
      unlockedAchievementIds: this.achievements.getUnlockedIds(),
      activeAchievementBanner: this.achievements.getActiveBanner(),
      characterStats: this.characterStats.getSnapshot(),
      professionChoiceIndex: this.professionChoiceIndex,
      hasSavedGame: this.hasSavedGameFlag,
      savedGameSummary: this.savedGameSummary ? { ...this.savedGameSummary } : null,
      pauseOpen: this.pauseOpen,
      pauseSelectedIndex: this.pauseSelectedIndex,
      lastSavedAt: this.lastSavedAt,
      fishing: this.fishing.getSnapshot(),
      scene03Completed: this.scene03Completed,
      mineFloor: this.mines.currentFloor,
      mineHp: this.mines.hp,
      mineMaxHp: this.mines.maxHp,
      unlockedElevatorFloors: this.mines.getUnlockedElevatorFloors(),
      defeatedBossFloors: this.mines.getDefeatedBossFloors(),
      repairedElevatorFloors: this.mines.getRepairedElevatorFloors(),
      activeMineBoss: this.currentMap === 'mines' ? this.mines.getActiveBossSnapshot() : null,
      elevatorModalOpen: this.elevatorModalOpen,
      elevatorSelectedIndex: this.elevatorSelectedIndex,
      eternalPactUnlocked: this.eternalPactUnlocked,
      equipment: { ...this.equipment },
      equipmentBonuses: this.getEquipmentBonuses(),
      characterEquipSelectedIndex: this.characterEquipSelectedIndex,
      worldMapOpen: this.worldMapOpen,
      worldMapUrl: this.assets.getImageUrl('uiWorldMap'),
      unlockedExpansions: { ...this.unlockedExpansions },
      chestOpen: this.chestOpen,
      chestSlots: this.farming.getChestSnapshots(),
      chestFocusPane: this.chestFocusPane,
      chestBagSelectedIndex: this.chestBagSelectedIndex,
      chestBoxSelectedIndex: this.chestBoxSelectedIndex,
      cookingOpen: this.cookingOpen,
      cookingSelectedIndex: this.cookingSelectedIndex,
      cookingSource: this.cookingSource,
      isMountedOnHorse: this.player.isMountedOnHorse,
      stewSpeedBuffMinutes: Math.ceil(this.stewSpeedBuffMinutes),
      totalFlowersHarvested: this.totalFlowersHarvested,
      totalAnimalProductsCollected: this.totalAnimalProductsCollected,
      totalAnimalsPetted: this.totalAnimalsPetted,
      toolLevels: { ...this.toolLevels },
      beehiveReady: this.beehiveDaysElapsed >= 2,
      beehiveMagical: this.isBeehiveMagical(),
      placedSprinklersCount: this.farming.sprinklers.length + this.farming.greenhouseSprinklers.length,
      hasMagnetRing: this.equipment.amulet === 'gear_magnet_ring',
      salonOpen: this.salonOpen,
      salonContext: this.salonContext,
      salonCharismaBuffActive: this.salonCharismaBuffActive,
      arcadeTickets: this.arcadeTickets,
      activeMinigame: this.activeMinigame,
      restoredTombstoneIds: Array.from(this.restoredTombstoneIds),
      tavernTrackIndex: this.audio.getTavernTrackIndex(),
      charismaBuffMinutes: Math.ceil(this.charismaBuffMinutes),
      coffeeSpeedBuffMinutes: Math.ceil(this.coffeeSpeedBuffMinutes),
      greenhousePlotsCount: this.farming.getGreenhousePlantedCount(),
      waterfallDateDoneToday: this.waterfallDateDoneToday,
      unlockedPlushieIds: Array.from(this.unlockedPlushieIds),
      placedHousePlushies: this.placedHousePlushies.map((p) => ({ ...p })),
      arcadeHighScores: { ...this.arcadeHighScores },
      faintOverlayMessage: this.faintOverlayMessage,
      animalFriendship: { ...this.animalFriendship },
      claimedNpcStoryMilestones: Array.from(this.claimedNpcStoryMilestones),
      placedMachines: this.automation.machines.map((m) => ({ ...m })),
      mossGolems: this.automation.golems.map((g) => ({ ...g })),
      golemModalMode: this.golemModalMode,
      golemModalTargetId: this.golemModalTargetId,
      activePlacedMachineId: this.activePlacedMachineId,
      chargedToolMode: this.chargedToolMode,
      wateringCanWater: this.farming.wateringCanWater,
      wateringCanMaxWater: this.farming.getWateringCanMaxWater(this.toolLevels.watering_can),
      cosmetics: {
        unlockedIds: [...this.cosmetics.unlockedIds],
        equipped: { ...this.cosmetics.equipped },
      },
      builtBlueprints: Array.from(this.builtBlueprints),
      blueprintsModalOpen: this.blueprintsModalOpen,
      mineObjective: this.currentMap === 'mines' ? this.mines.getObjectiveSnapshot() : null,
      ownedPets: this.ownedPets.map((p) => ({ ...p })),
      houseUpgraded: this.buildingLevels.house >= 2 || this.builtBlueprints.has('house_upgrade'),
      activeFoodBuffs: this.activeFoodBuffs.map((b) => ({
        ...b,
        remainingSec: Math.ceil(b.remainingSec),
      })),
      fishingAlbum: Object.fromEntries(
        Object.entries(this.fishingAlbum).map(([k, v]) => [k, { ...v }])
      ),
      museumModalOpen: this.museumModalOpen,
      houseWardrobeOpen: this.houseWardrobeOpen,
      houseTvOpen: this.houseTvOpen,
      museumDonatedIds: Array.from(this.museumDonatedIds),
      museumClaimedMilestones: Array.from(this.museumClaimedMilestones),
      secretCookingRecipeUnlocked: this.secretCookingRecipeUnlocked,
      attackCooldownRatio: this.getAttackCooldownRatio(),
      toolDurability: { ...this.toolDurability },
      toolMaxDurability: {
        hoe: getToolMaxDurability(this.toolLevels.hoe),
        watering_can: getToolMaxDurability(this.toolLevels.watering_can),
        axe: getToolMaxDurability(this.toolLevels.axe),
        iron_pickaxe: getToolMaxDurability(this.toolLevels.iron_pickaxe),
        scythe: getToolMaxDurability(this.toolLevels.scythe),
        rusty_sword: getToolMaxDurability(this.toolLevels.rusty_sword),
      },
      gearDurability: { ...this.gearDurability },
      buildingLevels: { ...this.buildingLevels },
      constructionQueue: this.constructionQueue.map((c) => ({ ...c })),
      shippingBoxOpen: this.shippingBoxOpen,
      shippedItemsToday: this.farming.shippedItemsLog.map((e) => ({ ...e })),
      discoveredNpcFavorites: Object.fromEntries(
        Object.entries(this.discoveredNpcFavorites).map(([k, v]) => [k, [...v]])
      ),
      completedNpcSecretQuests: Array.from(this.completedNpcSecretQuests),
      storyAct: this.storyAct,
      act3PorchSceneSeen: this.act3PorchSceneSeen,
      activeCutsceneMode: this.activeCutsceneMode,
      completedValleyProjects: Array.from(this.completedValleyProjects),
      valleyProjectProgress: Object.fromEntries(
        Object.entries(this.valleyProjectProgress).map(([k, v]) => [k, { ...v }])
      ),
      boat: { ...this.boatState },
      cookedRecipeIds: Array.from(this.cookedRecipeIds),
      mineFloor5Discovered: this.mineFloor5Discovered,
      waterfallChestOpened: this.waterfallChestOpened,
      renaissanceFestivalActive: this.completedValleyProjects.has('mist_seal_lighthouse'),
      celebrationBanner: this.celebrationBanner ? { ...this.celebrationBanner } : null,
      seenHeartEvents: Array.from(this.seenHeartEvents),
      totalGamerscore: this.achievements.getTotalGamerscore(),
      activeSaveSlot: this.activeSaveSlot,
      saveSlots: this.saveSlots.map((s) => ({ ...s })),
      morality: this.morality,
      builderMode: this.isBuilderModeActive(),
      builderTool: this.builderTool,
      brickCount: this.farming.getItemCount('tijolo'),
      canUprootCropAhead: this.canUprootCropAheadNow(),
      timeWarpRemainingSec: Math.ceil(this.timeWarpRemainingSec),
      timeWarpScale: this.getTimeWarpScale(),
    };
  }

  private getAttackCooldownRatio(): number {
    const mineCd = this.currentMap === 'mines' ? this.mines.getSwingCooldownRatio() : 0;
    const worldCd =
      this.attackCooldownMax > 0
        ? Math.max(0, Math.min(1, this.attackCooldown / this.attackCooldownMax))
        : 0;
    return Math.max(mineCd, worldCd);
  }

  private emitSnapshot(force = false): void {
    const snap = this.getSnapshot();
    const invKey = snap.inventorySlots
      .map((s) => `${s.id ?? '-'}:${s.quantity ?? '-'}`)
      .join(',');
    const dlgKey = snap.dialogue
      ? `${snap.dialogue.scriptId}:${snap.dialogue.speakerId}:${snap.dialogue.expression}:${snap.dialogue.visibleText.length}:${snap.dialogue.selectedChoiceIndex}:${snap.dialoguePortraitUrl ? '1' : '0'}`
      : 'none';
    const relKey = `${snap.relationships.benefactor}-${snap.relationships.tycoon}-${snap.relationships.spouseId ?? 'none'}-${snap.relationships.cribInstalled ? 1 : 0}-${snap.relationships.hasChild ? 1 : 0}-${snap.relationships.familyStatus}-${snap.relationships.familyProgressDays}-${snap.relationships.npcs
      .map(
        (n) =>
          `${n.id}:${n.points}:${n.met ? 1 : 0}:${n.giftedToday ? 1 : 0}:${n.isDating ? 1 : 0}:${n.isSpouse ? 1 : 0}`
      )
      .join(',')}`;
    const toastKey = snap.toasts.map((t) => t.id).join(',');
    const npcMenuKey = snap.npcActionMenu
      ? `${snap.npcActionMenu.npcId}:${snap.npcActionMenu.giftItemId ?? '-'}:${snap.npcActionMenu.selectedOption}:${snap.npcActionMenu.availableOptions.join(',')}:${snap.npcActionMenu.alreadyGiftedToday ? 1 : 0}`
      : 'none';
    const craftKey = snap.craftingStations
      .map((s) => `${s.stationId}:${s.status}:${s.elapsedMinutes}`)
      .join(',');
    const appKey = `${snap.playerName}:${snap.playerAppearance.gender}:${snap.playerAppearance.bodyType}:${snap.playerAppearance.skinTone}:${snap.playerAppearance.hairStyle}:${snap.playerAppearance.hairColor}:${snap.playerAppearance.starterOutfitColor ?? 'classic'}:${snap.playerAppearance.outfitId}:${snap.creatorFocusRow}:${snap.virtualKeyboardOpen ? 1 : 0}:${snap.virtualKeyboardRow}:${snap.virtualKeyboardCol}`;
    const achKey = `${snap.unlockedAchievementIds.join(',')}:${snap.activeAchievementBanner?.id ?? 'none'}`;
    const statsKey = `${snap.characterStats.workoutsToday}/${snap.characterStats.maxWorkoutsPerDay}:${snap.characterStats.strengthXp}:${snap.characterStats.hasLiftingBelt ? 1 : 0}:${snap.characterStats.proteinShakeBuffActive ? 1 : 0}:${snap.characterStats.pendingProfessionSkill ?? 'none'}:${snap.professionChoiceIndex}:${Object.values(snap.characterStats.attributes).join(',')}:${snap.characterStats.skills.map((s) => `${s.level}-${s.xp}-${s.professionId ?? ''}`).join(',')}`;

    const key = [
      snap.gameState,
      snap.currentMap,
      snap.language,
      snap.activeInput,
      snap.isGamepadConnected ? '1' : '0',
      snap.showSafeArea ? '1' : '0',
      snap.titleFocus,
      snap.nearNpcId ?? '',
      `${snap.assetsLoaded}/${snap.assetsTotal}`,
      snap.cardSealedUrl ? '1' : '0',
      `${snap.audioSettings.master}:${snap.audioSettings.music}:${snap.audioSettings.sfx}`,
      snap.gold,
      snap.civicSeals,
      snap.shopDiscountRate,
      snap.shippedGoldToday,
      snap.day,
      snap.selectedSlot,
      snap.backpackTier,
      snap.backpackUpgraded ? '1' : '0',
      `${snap.inventoryWeightKg}/${snap.maxInventoryWeightKg}`,
      invKey,
      snap.unlockedCardIds.join(','),
      snap.recentCardBannerId ?? '',
      snap.timeFormatted,
      snap.season,
      snap.weekdayIndex,
      snap.lanternActive ? '1' : '0',
      snap.weather,
      snap.tomorrowWeather,
      snap.calendarOpen ? '1' : '0',
      snap.todayBirthdayNpcIds.join(','),
      snap.todayFestivalId ?? '',
      snap.festivalCompletedThisSeason ? '1' : '0',
      snap.sleepPromptOpen ? '1' : '0',
      snap.sleepFocus,
      snap.daySummary
        ? `${snap.daySummary.day}-${snap.daySummary.goldEarned}-${snap.daySummary.passiveGoldEarned}-${snap.daySummary.familyMilestoneNote ?? ''}`
        : '',
      snap.cardLoreModalId ?? '',
      snap.energy,
      snap.maxEnergy,
      snap.energyWarningActive ? '1' : '0',
      snap.ledgerOpen ? '1' : '0',
      snap.ledgerTab,
      snap.inventorySelectedIndex,
      snap.albumSelectedIndex,
      snap.radialOpen ? '1' : '0',
      snap.radialHoveredIndex,
      dlgKey,
      relKey,
      snap.morality,
      toastKey,
      snap.shopOpen ? '1' : '0',
      snap.activeShopId,
      snap.shopTab,
      snap.shopSelectedIndex,
      snap.ownedFurnitureIds.join(','),
      snap.ownedOutfitIds.join(','),
      npcMenuKey,
      snap.craftingOpenStation ?? 'none',
      snap.craftingSelectedIndex,
      craftKey,
      snap.civicBoardOpen ? '1' : '0',
      snap.civicBoardTab,
      snap.civicBoardSelectedIndex,
      snap.completedDecreeIds.join(','),
      snap.completedWorkIds.join(','),
      `${snap.civicJobsDaysUntilRefresh}:${snap.civicJobs.map((j) => `${j.id}-${j.status}`).join(',')}`,
      appKey,
      achKey,
      statsKey,
      snap.hasSavedGame ? '1' : '0',
      `slot${snap.activeSaveSlot}:${snap.saveSlots.map((s) => (s.occupied ? `${s.slot}-${s.day}-${s.gold}` : `${s.slot}-e`)).join(',')}`,
      snap.pauseOpen ? '1' : '0',
      snap.pauseSelectedIndex,
      snap.lastSavedAt ?? '',
      snap.fishing
        ? `${snap.fishing.fishId}:${snap.fishing.barBottom}:${snap.fishing.fishPos}:${snap.fishing.progress}:${snap.fishing.inZone ? 1 : 0}`
        : 'no-fish',
      snap.scene03Completed ? '1' : '0',
      snap.mineFloor,
      snap.mineHp,
      snap.mineMaxHp,
      snap.unlockedElevatorFloors.join(','),
      snap.defeatedBossFloors.join(','),
      snap.repairedElevatorFloors.join(','),
      snap.activeMineBoss ? `${snap.activeMineBoss.floor}:${snap.activeMineBoss.hp}` : 'no-boss',
      snap.elevatorModalOpen ? '1' : '0',
      snap.elevatorSelectedIndex,
      snap.eternalPactUnlocked ? '1' : '0',
      `${snap.equipment.helmet ?? '-'}:${snap.equipment.armor ?? '-'}:${snap.equipment.boots ?? '-'}:${snap.equipment.weapon ?? '-'}:${snap.equipment.amulet ?? '-'}`,
      snap.characterEquipSelectedIndex,
      snap.worldMapOpen ? '1' : '0',
      snap.worldMapUrl ? '1' : '0',
      `${snap.unlockedExpansions.capitalBridge ? 1 : 0}${snap.unlockedExpansions.sanctuaryGate ? 1 : 0}${snap.unlockedExpansions.mistIsland ? 1 : 0}`,
      snap.chestOpen ? '1' : '0',
      snap.chestFocusPane,
      snap.chestBagSelectedIndex,
      snap.chestBoxSelectedIndex,
      snap.chestSlots.map((s) => `${s.id ?? '-'}:${s.quantity ?? '-'}`).join(','),
      snap.cookingOpen ? '1' : '0',
      snap.cookingSelectedIndex,
      snap.cookingSource,
      snap.isMountedOnHorse ? '1' : '0',
      snap.stewSpeedBuffMinutes,
      snap.totalFlowersHarvested,
      snap.totalAnimalProductsCollected,
      snap.totalAnimalsPetted,
      `${snap.toolLevels.hoe}-${snap.toolLevels.watering_can}-${snap.toolLevels.axe}-${snap.toolLevels.iron_pickaxe}-${snap.toolLevels.scythe}-${snap.toolLevels.rusty_sword}`,
      snap.beehiveReady ? '1' : '0',
      snap.beehiveMagical ? '1' : '0',
      snap.placedSprinklersCount,
      snap.hasMagnetRing ? '1' : '0',
      snap.salonOpen ? '1' : '0',
      snap.salonContext,
      snap.salonCharismaBuffActive ? '1' : '0',
      snap.arcadeTickets,
      snap.activeMinigame ?? 'none',
      snap.restoredTombstoneIds.join(','),
      snap.tavernTrackIndex,
      snap.charismaBuffMinutes,
      snap.coffeeSpeedBuffMinutes,
      snap.greenhousePlotsCount,
      snap.waterfallDateDoneToday ? '1' : '0',
      snap.unlockedPlushieIds.join(','),
      snap.placedHousePlushies.map((p) => `${p.id}:${p.itemId}`).join(','),
      Object.entries(snap.arcadeHighScores)
        .map(([k, v]) => `${k}:${v}`)
        .join(','),
      snap.faintOverlayMessage ?? '',
      snap.placedMachines.map((m) => `${m.id}:${m.status}:${Math.floor(m.elapsedMinutes)}`).join(','),
      snap.mossGolems.map((g) => `${g.id}:${g.task}:${g.itemsProcessedToday}`).join(','),
      snap.golemModalMode ?? 'none',
      snap.golemModalTargetId ?? 'none',
      snap.activePlacedMachineId ?? 'none',
      snap.chargedToolMode ? '1' : '0',
      `${snap.wateringCanWater}/${snap.wateringCanMaxWater}`,
      `${snap.cosmetics.unlockedIds.join(',')}:${snap.cosmetics.equipped.traje ?? '-'}:${snap.cosmetics.equipped.armamento_visual ?? '-'}:${snap.cosmetics.equipped.acessorio ?? '-'}:${snap.cosmetics.equipped.decoracao ?? '-'}`,
      snap.builtBlueprints.join(','),
      snap.blueprintsModalOpen ? '1' : '0',
      snap.mineObjective
        ? `${snap.mineObjective.floor}:${snap.mineObjective.progress}/${snap.mineObjective.target}:${snap.mineObjective.completed ? 1 : 0}`
        : 'none',
      snap.ownedPets
        .map((p) => `${p.id}:${p.stage}:${p.daysCared}:${p.friendship}:${p.caredToday ? 1 : 0}`)
        .join(','),
      snap.houseUpgraded ? '1' : '0',
      snap.activeFoodBuffs.map((b) => `${b.id}:${Math.ceil(b.remainingSec)}`).join(','),
      Object.values(snap.fishingAlbum)
        .map((f) => `${f.fishId}:${f.caughtCount}:${f.maxLengthCm}`)
        .join(','),
      snap.museumModalOpen ? '1' : '0',
      snap.houseWardrobeOpen ? '1' : '0',
      snap.houseTvOpen ? '1' : '0',
      snap.museumDonatedIds.join(','),
      snap.secretCookingRecipeUnlocked ? '1' : '0',
      Math.round(snap.attackCooldownRatio * 20),
      Object.values(snap.toolDurability).join(','),
      Object.entries(snap.gearDurability)
        .map(([k, v]) => `${k}:${v}`)
        .join(','),
      Object.values(snap.buildingLevels).join(','),
      snap.constructionQueue.map((c) => `${c.structureId}:${c.targetLevel}`).join(','),
      snap.shippingBoxOpen ? '1' : '0',
      snap.shippedItemsToday.map((s) => `${s.itemId}:${s.quantity}`).join(','),
      Object.entries(snap.discoveredNpcFavorites)
        .map(([k, v]) => `${k}:${v.join('.')}`)
        .join(','),
      snap.completedNpcSecretQuests.join(','),
      String(snap.storyAct),
      snap.act3PorchSceneSeen ? '1' : '0',
      snap.activeCutsceneMode ?? '',
      snap.completedValleyProjects.join(','),
      JSON.stringify(snap.valleyProjectProgress),
      `${snap.boat.unlocked ? 1 : 0}:${snap.boat.mounted ? 1 : 0}:${snap.boat.mapId}:${Math.round(snap.boat.x)}:${Math.round(snap.boat.y)}:${snap.boat.facing}:${snap.boat.visitedWaterfall ? 1 : 0}:${snap.boat.visitedSea ? 1 : 0}`,
      snap.cookedRecipeIds.join(','),
      snap.mineFloor5Discovered ? '1' : '0',
      snap.waterfallChestOpened ? '1' : '0',
      snap.celebrationBanner ? `${snap.celebrationBanner.title['pt-BR']}:${Math.ceil(snap.celebrationBanner.timer)}` : '',
      snap.seenHeartEvents.join(','),
      String(snap.totalGamerscore),
      snap.builderMode ? '1' : '0',
      snap.builderTool,
      String(snap.brickCount),
      snap.canUprootCropAhead ? '1' : '0',
      String(snap.timeWarpRemainingSec),
      String(snap.timeWarpScale),
    ].join('|');

    if (!force && key === this.lastSnapshotKey) return;
    this.lastSnapshotKey = key;
    this.listeners.forEach((fn) => fn(snap));
  }

  private getEquipmentBonuses(): ComputedEquipmentBonuses {
    const base = computeEquipmentBonuses(
      this.equipment,
      this.player.appearance.outfitId,
      this.gearDurability,
      this.toolDurability
    );
    const cardBonuses = getCardMilestoneBonuses(this.cards.getCount().unlocked);
    const combatMult = 1 + cardBonuses.combatPct / 100;
    return {
      attack: Math.round(base.attack * combatMult),
      defense: Math.round(base.defense * combatMult),
      maxHpBonus: base.maxHpBonus,
      speedBonusPct: base.speedBonusPct + cardBonuses.speedBonusPct,
      charismaBonus: base.charismaBonus,
      luckWisdomBonus: base.luckWisdomBonus + Math.floor(cardBonuses.luckBonusPct / 5),
    };
  }

  private syncEquipmentStats(): void {
    const bonuses = this.getEquipmentBonuses();
    this.mines.setMaxHpBonus(bonuses.maxHpBonus);
  }

  private applyAllExpansionUnlocks(): void {
    this.squareMap.applyExpansionUnlocks(this.unlockedExpansions);
    this.woodsMap.applyExpansionUnlocks(this.unlockedExpansions);
    this.beachMap.applyExpansionUnlocks(this.unlockedExpansions);
  }

  private getCombinedShopDiscountRate(): number {
    const outfitCharismaDiscount = this.getEquipmentBonuses().charismaBonus * 0.015;
    const ciderCharismaDiscount = this.charismaBuffMinutes > 0 ? 6 * 0.015 : 0;
    const salonCharismaDiscount = this.salonCharismaBuffActive ? 5 * 0.015 : 0;
    const villageShopsDiscount =
      this.buildingLevels.village_shops >= 3
        ? 0.15
        : this.buildingLevels.village_shops >= 2
        ? 0.08
        : 0;
    return Math.min(
      0.5,
      this.civic.getShopDiscountRate() +
        this.characterStats.getCharismaShopDiscount() +
        outfitCharismaDiscount +
        ciderCharismaDiscount +
        salonCharismaDiscount +
        villageShopsDiscount
    );
  }

  private isAnyModalBlocking(): boolean {
    return (
      this.activeCutsceneMode !== null ||
      this.pauseOpen ||
      this.worldMapOpen ||
      this.calendarOpen ||
      this.chestOpen ||
      this.cookingOpen ||
      this.salonOpen ||
      this.activeMinigame !== null ||
      this.elevatorModalOpen ||
      this.fishing.isActive() ||
      this.dialogue.isActive() ||
      this.characterStats.getPendingProfessionSkill() !== null ||
      this.ledgerOpen ||
      this.shopOpen ||
      this.craftingOpenStation !== null ||
      this.civicBoardOpen ||
      this.npcActionMenu !== null ||
      this.golemModalMode !== null ||
      this.activePlacedMachineId !== null ||
      this.blueprintsModalOpen ||
      this.museumModalOpen ||
      this.houseWardrobeOpen ||
      this.houseTvOpen ||
      this.shippingBoxOpen ||
      this.sleepPromptOpen ||
      this.cardLoreModalId !== null ||
      this.sleepFadePhase !== 'none' ||
      this.mapFadePhase !== 'none'
    );
  }

  private isNearInteriorExitMat(): boolean {
    if (!isInteriorMap(this.currentMap) || !this.map.exitMatZone) return false;
    const mz = this.map.exitMatZone;
    const cx = mz.x + mz.w * 0.5;
    const cy = mz.y + mz.h * 0.5;
    return Math.hypot(this.player.x - cx, this.player.y - cy) <= 34;
  }

  private isNearShippingBox(): boolean {
    const box = this.map.shippingBoxZone;
    if (!box) return false;
    return Math.hypot(this.player.x - box.x, this.player.y - box.y) <= box.radius;
  }

  private isNearBakeryCounter(): boolean {
    const counter = this.map.bakeryCounterZone;
    if (!counter) return false;
    return Math.hypot(this.player.x - counter.x, this.player.y - counter.y) <= counter.radius;
  }

  private isNearNoticeBoard(): boolean {
    const board = this.map.noticeBoardZone;
    if (!board) return false;
    return Math.hypot(this.player.x - board.x, this.player.y - board.y) <= board.radius;
  }

  private getEquippedGiftableItem(): ItemId | null {
    const slot = this.farming.inventory[this.farming.selectedSlot];
    if (!slot || !slot.id) return null;
    return isGiftableItem(slot.kind) ? slot.id : null;
  }

  /** Soft Cozy-Gothic Web Audio tactile feedback routed through master & SFX buses */
  private playTone(freq: number, duration = 0.075, volume = 0.055): void {
    this.audio.playTone(freq, duration, volume);
  }

  private playCardDiscoveryChime(): void {
    this.audio.playCardMagic();
  }

  public setAudioVolume(channel: keyof AudioSettings, value: number): void {
    this.audio.unlock();
    const clamped = Math.max(0, Math.min(1, Math.round(value * 100) / 100));
    this.audio.setSettings({ [channel]: clamped });
    this.audio.playUiClick(0.9 + clamped * 0.35);
    this.emitSnapshot(true);
  }

  private adjustPauseVolume(
    opt: 'volume_master' | 'volume_music' | 'volume_sfx',
    delta: number
  ): void {
    const channel: keyof AudioSettings =
      opt === 'volume_master' ? 'master' : opt === 'volume_music' ? 'music' : 'sfx';
    const current = this.audio.getSettings()[channel];
    this.setAudioVolume(channel, current + delta);
  }

  private triggerEnergyWarning(): void {
    this.energyWarningTimer = 2.6;
    this.playTone(165, 0.12, 0.06);
    this.emitSnapshot();
  }

  private isNearBed(): boolean {
    const bed = this.map.bedZone;
    if (!bed) return false;
    return Math.hypot(this.player.x - bed.x, this.player.y - bed.y) <= bed.radius;
  }

  private isNearChapelLectern(): boolean {
    const lectern = this.map.chapelLecternZone;
    if (!lectern) return false;
    return Math.hypot(this.player.x - lectern.x, this.player.y - lectern.y) <= lectern.radius;
  }

  private mapById(mapId: MapId): GameMap {
    if (isInteriorMap(mapId)) {
      return this.interiorMaps.get(mapId) ?? this.houseMap;
    }
    switch (mapId) {
      case 'farm':
        return this.farmMap;
      case 'square':
        return this.squareMap;
      case 'church':
        return this.churchMap;
      case 'gym':
        return this.gymMap;
      case 'beach':
        return this.beachMap;
      case 'woods':
        return this.woodsMap;
      case 'mines':
        return this.minesMap;
      case 'catacombs':
        return this.catacombsMap;
      case 'graveyard':
        return this.graveyardMap;
      case 'quarry':
        return this.quarryMap;
      case 'waterfall':
        return this.waterfallMap;
      case 'sewers':
        return this.sewersMap;
      case 'swamp':
        return this.swampMap;
    }
  }

  private enterBuildingDoor(door: BuildingDoorZone): void {
    const def = getInteriorDefinition(door.targetMap);
    if (!def) return;
    const lang = this.i18n.getLanguage();
    const hoursStatus = isInteriorOpenAt(
      def.id,
      this.timeManager.getMinutes(),
      lang,
      this.timeManager.getWeekdayIndex(),
      this.timeManager.getWeather()
    );
    if (!hoursStatus.open) {
      this.pushToast(`${def.names[lang]}: ${hoursStatus.closedText}`, 'warning');
      this.playTone(180, 0.11, 0.055);
      return;
    }
    // Bloco 4: Residential Family Houses require >= 2 hearts with ANY resident of that family
    if (isFamilyInterior(def.id)) {
      const famMeta = FAMILY_HOUSES_METADATA[def.id];
      if (famMeta) {
        const bestHearts = Math.max(
          ...famMeta.residentIds.map((rid) => this.relationships.getHearts(rid))
        );
        if (bestHearts < famMeta.requiredEntryHearts) {
          this.pushToast(
            lang === 'pt-BR'
              ? `🔒 ${def.names['pt-BR']}: alcance ${famMeta.requiredEntryHearts} corações com um morador da ${famMeta.familyName['pt-BR']} para ser convidado a entrar!`
              : `🔒 ${def.names.en}: reach ${famMeta.requiredEntryHearts} hearts with any ${famMeta.familyName.en} resident to be invited inside!`,
            'warning'
          );
          this.playTone(175, 0.12, 0.06);
          return;
        }
      }
    }
    if (this.player.isMountedOnHorse) {
      this.dismountHorse(true);
      this.pushToast(this.i18n.t('horseNoIndoorsToast'), 'reward');
    }
    this.audio.playDoorOpen();
    this.beginMapTransition(def.id, def.spawnX, def.spawnY, 'north', 8.0, false);
  }

  private preloadTargetMapInterior(targetMapId: MapId): void {
    if (targetMapId === 'sewers') {
      void this.assets.preloadInterior('interiorEsgotoHd');
      return;
    }
    if (targetMapId === 'catacombs') {
      void this.assets.preloadInterior('interiorCatacumbasHd');
      return;
    }
    if (targetMapId === 'mines') {
      void this.assets.preloadInterior('interiorMinaAndar');
      return;
    }
    const def = getInteriorDefinition(targetMapId);
    if (!def) return;
    let level = 1;
    if (targetMapId === 'house') {
      level = Math.max(
        this.buildingLevels.house ?? 1,
        this.builtBlueprints.has('house_upgrade') ? 2 : 1
      );
    } else if (targetMapId === 'interior_engineer') {
      level = this.buildingLevels.workshop ?? 1;
    } else if (
      targetMapId === 'interior_townhall' ||
      targetMapId === 'interior_clinic' ||
      targetMapId === 'interior_church' ||
      targetMapId === 'interior_evangelical_church' ||
      targetMapId === 'interior_gym' ||
      targetMapId === 'interior_museum'
    ) {
      level = this.buildingLevels.civic_buildings ?? 1;
    } else if (
      targetMapId === 'interior_general' ||
      targetMapId === 'interior_furniture' ||
      targetMapId === 'interior_tailor' ||
      targetMapId === 'interior_bakery' ||
      targetMapId === 'interior_helena' ||
      targetMapId === 'interior_tavern' ||
      targetMapId === 'interior_arcade' ||
      targetMapId === 'interior_atelier' ||
      targetMapId === 'interior_salon' ||
      targetMapId === 'interior_petshop' ||
      targetMapId === 'interior_silas'
    ) {
      level = this.buildingLevels.village_shops ?? 1;
    }
    const resolvedKey = getInteriorVariantKey(def.bgAssetKey, level, targetMapId);
    void this.assets.preloadInterior(resolvedKey);
  }

  private exitCurrentInterior(): void {
    const def = getInteriorDefinition(this.currentMap);
    if (!def) return;
    this.audio.playDoorClose();
    this.beginMapTransition(def.returnMap, def.returnX, def.returnY, 'south', 8.0, false);
  }

  private beginMapTransition(
    targetMapId: MapId,
    spawnX: number,
    spawnY: number,
    facing: Direction,
    fadeSpeed = 4.5,
    playDefaultChime = true
  ): void {
    if (this.mapFadePhase !== 'none' || this.sleepFadePhase !== 'none') return;
    this.preloadTargetMapInterior(targetMapId);
    this.radialOpen = false;
    this.npcActionMenu = null;
    this.pendingMapTarget = { mapId: targetMapId, spawnX, spawnY, facing };
    this.mapFadeSpeed = fadeSpeed;
    this.mapFadePhase = 'fading_out';
    if (playDefaultChime) {
      this.playTone(392, 0.08, 0.04);
    }
    this.emitSnapshot();
  }

  private static readonly SQUARE_WELCOME_INTERIORS: ReadonlyArray<{
    npcId: NpcId;
    interiorMapId: InteriorMapId;
  }> = [
    { npcId: 'bartolomeu', interiorMapId: 'interior_townhall' },
    { npcId: 'clara', interiorMapId: 'interior_bakery' },
    { npcId: 'beatriz', interiorMapId: 'interior_tailor' },
    { npcId: 'lucas', interiorMapId: 'interior_general' },
    { npcId: 'helena', interiorMapId: 'interior_helena' },
    { npcId: 'valentin', interiorMapId: 'interior_atelier' },
  ];

  private syncAllWelcomeNpcLocations(): void {
    this.squareMap.syncSquareWelcomeNpcs(this.enteredBuildingNpcs);
    for (const entry of GameEngine.SQUARE_WELCOME_INTERIORS) {
      const interiorMap = this.interiorMaps.get(entry.interiorMapId);
      if (interiorMap) {
        interiorMap.setInteriorNpcPresent(entry.npcId, this.enteredBuildingNpcs.has(entry.npcId));
      }
    }
  }

  private handleNpcEnteredDoor(npcId: NpcId, targetInterior: InteriorMapId): void {
    if (npcId === 'valdir') {
      const evChurch = this.interiorMaps.get('interior_evangelical_church');
      if (evChurch) {
        evChurch.syncValdirInChurch(true);
      }
      this.squareMap.syncValdirInSquare(false, false);
      this.emitSnapshot(true);
      return;
    }
    this.enteredBuildingNpcs.add(npcId);
    const interiorMap = this.interiorMaps.get(targetInterior);
    if (interiorMap) {
      interiorMap.setInteriorNpcPresent(npcId, true);
    }
    if (this.currentMap === 'square') {
      this.audio.playDoorClose();
    }
    this.emitSnapshot(true);
  }

  private switchActiveMap(mapId: MapId): void {
    if (this.currentMap === 'square' && mapId !== 'square') {
      const arrived = this.squareMap.finalizeWalkingNpcs();
      for (const item of arrived) {
        this.enteredBuildingNpcs.add(item.npcId);
        const interiorMap = this.interiorMaps.get(item.targetInterior);
        if (interiorMap) {
          interiorMap.setInteriorNpcPresent(item.npcId, true);
        }
      }
    }
    this.currentMap = mapId;
    this.map = this.mapById(mapId);
    if (mapId === 'house') {
      this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, this.relationships.hasChild);
    } else if (isFamilyInterior(mapId)) {
      this.map.syncFamilyBedroomLocks((id) => this.relationships.getHearts(id));
    }
    if (!isInteriorMap(mapId)) {
      const curMin = this.timeManager.getMinutes();
      const curDay = this.timeManager.getWeekdayIndex();
      const curW = this.timeManager.getWeather();
      this.map.syncOutdoorNpcsWalkHome(curMin, curDay, curW, true);
      this.map.syncCitizensNightWalkHome(curMin, curW, true);
      if (mapId === 'graveyard') {
        this.graveyardMap.syncGraveyardSpirits(curMin, 0.016);
      }
    }
    this.renderer.rebakeGround(this.map);
    this.nearNpcId = null;
  }

  private updateMapTransition(dt: number): void {
    const speed = this.mapFadeSpeed;

    if (this.mapFadePhase === 'fading_out') {
      this.fadeAlpha = Math.min(1, this.fadeAlpha + dt * speed);
      if (this.fadeAlpha >= 1 && this.pendingMapTarget) {
        const target = this.pendingMapTarget;
        this.player.standUpFromBench();
        this.switchActiveMap(target.mapId);
        const safePos = this.map.findSafeWalkableSpawn(
          target.spawnX,
          target.spawnY,
          isInteriorMap(target.mapId)
        );
        this.player.x = safePos.x;
        this.player.y = safePos.y;
        this.player.facing = target.facing;
        this.player.dustParticles = [];
        this.pendingMapTarget = null;
        this.mapTransitionCooldown = 0.6;
        this.mapFadePhase = 'fading_in';
        if (speed < 6) {
          this.playTone(523.25, 0.08, 0.04);
        }
        this.emitSnapshot(true);
      }
    } else if (this.mapFadePhase === 'fading_in') {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * speed);
      if (this.fadeAlpha <= 0) {
        this.fadeAlpha = 0;
        this.mapFadePhase = 'none';
        this.mapTransitionCooldown = Math.max(this.mapTransitionCooldown, 0.6);
        if (this.pendingPrologueAfterFade && !this.prologueCompleted) {
          this.pendingPrologueAfterFade = false;
          this.startPrologueScene01();
        }
        // Auto-trigger Scene 02 on very first arrival in Praça Central de Cinzaverde
        // ONLY while physically on square and both outdoor intro NPCs are present!
        if (this.currentMap === 'square' && !this.scene02Completed) {
          this.syncAllWelcomeNpcLocations();
          this.startSquareScene02();
        }
        this.emitSnapshot(true);
      }
    }
  }

  // ================= PUBLIC UI ACTIONS =================

  public selectLanguage(lang: Language, focusTarget?: TitleFocus): void {
    this.i18n.setLanguage(lang);
    if (focusTarget) {
      this.titleFocus = focusTarget;
    } else if (this.titleFocus !== 'play') {
      this.titleFocus = lang === 'pt-BR' ? 'lang-pt' : 'lang-en';
    }
    this.playTone(lang === 'pt-BR' ? 440 : 494, 0.06, 0.045);
    this.emitSnapshot();
  }

  public toggleLanguage(): void {
    const next = this.i18n.toggleLanguage();
    if (this.gameState === 'TITLE_MENU' && this.titleFocus !== 'play') {
      this.titleFocus = next === 'pt-BR' ? 'lang-pt' : 'lang-en';
    }
    this.playTone(next === 'pt-BR' ? 440 : 523, 0.065, 0.045);
    this.emitSnapshot();
  }

  public toggleSafeArea(): void {
    this.showSafeArea = !this.showSafeArea;
    this.playTone(this.showSafeArea ? 587 : 392, 0.055, 0.04);
    this.emitSnapshot();
  }

  public setTitleFocus(focus: TitleFocus): void {
    if (this.titleFocus === focus) return;
    this.titleFocus = focus;
    if (focus === 'lang-pt') {
      this.i18n.setLanguage('pt-BR');
    } else if (focus === 'lang-en') {
      this.i18n.setLanguage('en');
    }
    this.emitSnapshot();
  }

  private unlockAchievement(id: AchievementId): void {
    const newlyUnlocked = this.achievements.unlock(id);
    if (newlyUnlocked) {
      this.audio.playAchievement();
      this.maybeUnlockEventCard([1, 4, 7, 9, 10], 1, true);
      this.emitSnapshot(true);
    }
  }

  /** Completes the initial Forklabs studio splash screen and reveals the Title Screen */
  public completeStudioSplash(): void {
    if (this.gameState !== 'STUDIO_SPLASH') return;
    this.gameState = 'TITLE_MENU';
    this.fadeAlpha = 0.85;
    this.emitSnapshot(true);
  }

  /** Clicking "Novo Jogo / Play" on the Title Screen opens the Character Creator first */
  public startGame(slot?: SaveSlotId): void {
    if (this.gameState === 'PLAYING' || this.gameState === 'STUDIO_SPLASH') return;
    if (slot) {
      this.activeSaveSlot = slot;
    }
    if (this.gameState === 'TITLE_MENU') {
      this.prologueCompleted = false;
      this.introCutsceneSeen = false;
      this.pendingPrologueAfterFade = false;
      this.gameState = 'CHARACTER_CREATOR';
      this.creatorFocusRow = 'name';
      this.virtualKeyboardOpen = false;
      this.virtualKeyboardRow = 0;
      this.virtualKeyboardCol = 0;
      if (isDefaultPlayerName(this.playerName)) {
        this.playerName = getDefaultPlayerName(this.i18n.getLanguage());
      }
      this.playTone(523.25, 0.075, 0.05);
      setTimeout(() => this.playTone(659.25, 0.09, 0.045), 60);
      this.emitSnapshot(true);
      return;
    }
    this.confirmCharacterCreation();
  }

  public selectSaveSlot(slot: SaveSlotId): void {
    this.activeSaveSlot = slot;
    this.refreshSaveSlotsCache();
    this.playTone(460 + slot * 35, 0.05, 0.04);
    this.emitSnapshot(true);
  }

  public deleteSaveSlotById(slot: SaveSlotId): void {
    deleteSaveSlot(slot);
    this.refreshSaveSlotsCache();
    const lang = this.i18n.getLanguage();
    this.pushToast(
      lang === 'pt-BR' ? `Slot ${slot} apagado.` : `Slot ${slot} cleared.`,
      'warning'
    );
    this.playTone(220, 0.09, 0.05);
    this.emitSnapshot(true);
  }

  private refreshSaveSlotsCache(): void {
    const lang = this.i18n.getLanguage();
    this.saveSlots = getAllSaveSlotSummaries(lang);
    this.hasSavedGameFlag = this.saveSlots.some((s) => s.occupied);
    this.savedGameSummary = getSavedGameSummary(lang, this.activeSaveSlot);
  }

  public setPlayerName(raw: string): void {
    this.playerName = sanitizePlayerName(raw);
    this.emitSnapshot(true);
  }

  public toggleVirtualKeyboard(forceState?: boolean): void {
    const next = forceState !== undefined ? forceState : !this.virtualKeyboardOpen;
    if (this.virtualKeyboardOpen === next) return;
    this.virtualKeyboardOpen = next;
    if (next) {
      this.creatorFocusRow = 'name';
      this.virtualKeyboardRow = 0;
      this.virtualKeyboardCol = 0;
    }
    this.playTone(next ? 520 : 390, 0.045, 0.035);
    this.emitSnapshot(true);
  }

  public setVirtualKeyboardCursor(row: number, col: number): void {
    const rowCount = VIRTUAL_KEYBOARD_ROWS.length;
    const clampedRow = ((row % rowCount) + rowCount) % rowCount;
    const colCount = VIRTUAL_KEYBOARD_ROWS[clampedRow].length;
    const clampedCol = ((col % colCount) + colCount) % colCount;
    if (this.virtualKeyboardRow === clampedRow && this.virtualKeyboardCol === clampedCol) return;
    this.virtualKeyboardRow = clampedRow;
    this.virtualKeyboardCol = clampedCol;
    this.playTone(460, 0.03, 0.025);
    this.emitSnapshot(true);
  }

  public backspacePlayerName(): void {
    if (this.playerName.length === 0) return;
    this.playerName = this.playerName.slice(0, -1);
    this.playTone(340, 0.04, 0.035);
    this.emitSnapshot(true);
  }

  public pressVirtualKeyboardKey(explicitKey?: string): void {
    const key =
      explicitKey ??
      VIRTUAL_KEYBOARD_ROWS[this.virtualKeyboardRow]?.[this.virtualKeyboardCol] ??
      '';
    if (!key) return;

    if (key === 'OK') {
      this.playerName = resolveDisplayName(this.playerName, this.i18n.getLanguage());
      this.virtualKeyboardOpen = false;
      this.creatorFocusRow = 'gender';
      this.playTone(659.25, 0.06, 0.045);
      this.emitSnapshot(true);
      return;
    }

    if (key === 'DEL') {
      this.backspacePlayerName();
      return;
    }

    if (key === 'CLR') {
      this.playerName = '';
      this.playTone(310, 0.05, 0.035);
      this.emitSnapshot(true);
      return;
    }

    // If user is starting from the unmodified default name, clear it on first typed letter
    let base = this.playerName;
    if (isDefaultPlayerName(base) && key !== ' ') {
      base = '';
    }
    if (base.length >= MAX_PLAYER_NAME_LENGTH) {
      this.playTone(220, 0.05, 0.035);
      return;
    }

    // Smart title-casing: capitalize first char or after space/hyphen, lowercase otherwise
    const shouldUpper = base.length === 0 || base.endsWith(' ') || base.endsWith('-');
    const charToAppend =
      key === ' ' || key === '-'
        ? key
        : shouldUpper
        ? key.toUpperCase()
        : key.toLowerCase();

    this.playerName = sanitizePlayerName(base + charToAppend);
    this.playTone(540, 0.035, 0.03);
    this.emitSnapshot(true);
  }

  public setCreatorFocusRow(row: CreatorRowId): void {
    if (this.creatorFocusRow === row) return;
    this.creatorFocusRow = row;
    this.playTone(460, 0.04, 0.03);
    this.emitSnapshot();
  }

  public setPlayerAppearanceField(patch: Partial<PlayerAppearance>): void {
    this.player.setAppearance({ ...this.player.appearance, ...patch });
    this.playTone(520, 0.045, 0.035);
    this.emitSnapshot(true);
  }

  public cycleCreatorOption(row: CreatorRowId, delta: number): void {
    const current = this.player.appearance;
    const step = delta >= 0 ? 1 : -1;

    if (row === 'gender') {
      const idx = GENDER_OPTIONS.indexOf(current.gender);
      const next = GENDER_OPTIONS[(idx + step + GENDER_OPTIONS.length) % GENDER_OPTIONS.length];
      this.setPlayerAppearanceField({ gender: next });
    } else if (row === 'bodyType') {
      const idx = BODY_TYPE_OPTIONS.indexOf(current.bodyType);
      const next =
        BODY_TYPE_OPTIONS[(idx + step + BODY_TYPE_OPTIONS.length) % BODY_TYPE_OPTIONS.length];
      this.setPlayerAppearanceField({ bodyType: next });
    } else if (row === 'skinTone') {
      const ids = SKIN_TONE_PALETTES.map((p) => p.id);
      const idx = ids.indexOf(current.skinTone);
      const next = ids[(idx + step + ids.length) % ids.length];
      this.setPlayerAppearanceField({ skinTone: next });
    } else if (row === 'outfitColor') {
      const currentColor = current.starterOutfitColor ?? 'classic';
      const idx = STARTING_OUTFIT_COLOR_OPTIONS.indexOf(currentColor);
      const safeIdx = idx >= 0 ? idx : 0;
      const next =
        STARTING_OUTFIT_COLOR_OPTIONS[
          (safeIdx + step + STARTING_OUTFIT_COLOR_OPTIONS.length) %
            STARTING_OUTFIT_COLOR_OPTIONS.length
        ];
      this.setPlayerAppearanceField({ starterOutfitColor: next });
    } else if (row === 'hairStyle') {
      const styles: readonly ModularHairStyleId[] = ['short', 'braid', 'bun', 'spiky', 'curly'];
      const curMod =
        current.modularHairStyle === 'gothic_wavy'
          ? 'curly'
          : current.modularHairStyle === 'long'
          ? 'short'
          : current.modularHairStyle ?? 'short';
      const idx = styles.indexOf(curMod);
      const safeIdx = idx >= 0 ? idx : 0;
      const next = styles[(safeIdx + step + styles.length) % styles.length];
      this.setPlayerAppearanceField({
        hairStyle: normalizeHairStyle(next),
        modularHairStyle: next,
      });
    } else if (row === 'hairColor') {
      const ids = HAIR_COLOR_PALETTES.map((p) => p.id);
      const idx = ids.indexOf(current.hairColor);
      const next = ids[(idx + step + ids.length) % ids.length];
      this.setPlayerAppearanceField({ hairColor: next });
    }
  }

  public confirmCharacterCreation(): void {
    if (this.gameState === 'PLAYING' || this.gameState === 'INTRO_CUTSCENE') return;
    this.playerName = resolveDisplayName(this.playerName, this.i18n.getLanguage());
    this.virtualKeyboardOpen = false;
    this.ledgerOpen = false;
    this.worldMapOpen = false;
    this.calendarOpen = false;
    this.completedFestivalKeys.clear();
    this.shopOpen = false;
    this.craftingOpenStation = null;
    this.golemModalMode = null;
    this.golemModalTargetId = null;
    this.activePlacedMachineId = null;
    this.blueprintsModalOpen = false;
    this.museumModalOpen = false;
    this.houseWardrobeOpen = false;
    this.houseTvOpen = false;
    this.shippingBoxOpen = false;
    if (!this.prologueCompleted) {
      this.automation.reset();
      this.builtBlueprints.clear();
      this.buildingLevels = { ...DEFAULT_BUILDING_LEVELS };
      this.constructionQueue = [];
      this.worldGroundDrops = [];
      this.overloadToastCooldown = 0;
      this.cultMemberVisitCounts = {};
      this.toolDurability = { ...DEFAULT_TOOL_DURABILITY };
      this.gearDurability = {};
      this.appliedGoodnessMaxEnergyBonus = 0;
      this.discoveredNpcFavorites = {};
      this.completedNpcSecretQuests.clear();
      this.storyAct = 1;
      this.introCutsceneSeen = false;
      this.act3PorchSceneSeen = false;
      this.totalHarvestsSold = 0;
      this.seenStoryActDialogues.clear();
      this.farming.gold = 100;
      this.attackCooldown = 0;
      this.syncAllConstructionSites();
      this.houseMap.setHouseUpgraded(false);
      this.adoptedAnimals = [];
      this.farmMap.syncOwnedFarmAnimals([]);
      this.ownedPets = [];
      this.farmMap.syncOwnedPets([]);
      this.cosmetics = createDefaultCosmeticsState();
      this.inspectedCatacombTombs.clear();
      this.activeFoodBuffs = [];
      this.foodEnergyRegenAccum = 0;
      this.fishingAlbum = {};
      this.museumDonatedIds.clear();
      this.museumClaimedMilestones.clear();
      this.secretCookingRecipeUnlocked = false;
      this.nurseryCuddledToday = false;
      this.morality = 0;
      this.pentagramKeyUnlocked = false;
      this.churchBlessedDay = -1;
      this.evangelicalPrayedToday = false;
      this.cultPactsSigned.clear();
      this.ambientApparitions = [];
      this.valdirTantrumRetreatToday = false;
      this.valdirFourHeartUnlocked = false;
      this.valdirPamphletsAccepted = 0;
      this.usedFlagIds = [];
      this.usedCountryLocationIds = [];
      this.flagQuizAffinityEarnedToday = 0;
      this.crypt100CardsEventCompleted = false;
      this.builderMode = false;
      this.builderTool = 'brick';
      this.farmBrickTiles.clear();
      this.farmGrassTiles.clear();
      this.pendingUprootTarget = null;
      this.timeWarpRemainingSec = 0;
      this.timeWarpStacks = 0;
      this.pendingValdirTantrum = false;
      this.valdirTantrum = { active: false, phase: 'raise', cycle: 0, timer: 0 };
      this.valdirBubbleText = null;
      this.valdirBubbleDuration = 0;
      this.lastValdirRoutineMode = '';
      this.completedValleyProjects.clear();
      this.valleyProjectProgress = {};
      this.boatState = {
        unlocked: false,
        mounted: false,
        mapId: 'farm',
        x: 21 * WORLD.TILE_SIZE,
        y: 32 * WORLD.TILE_SIZE + 6,
        facing: 'east',
        visitedWaterfall: false,
        visitedSea: false,
      };
      this.boatVx = 0;
      this.boatVy = 0;
      this.boatWakeParticles = [];
      this.celebrationFireworks = [];
      this.celebrationBanner = null;
      this.cookedRecipeIds.clear();
      this.mineFloor5Discovered = false;
      this.waterfallChestOpened = false;
      this.seenHeartEvents.clear();
      this.daysMarried = 0;
    }
    this.civicBoardOpen = false;
    this.npcActionMenu = null;
    this.radialOpen = false;
    this.sleepPromptOpen = false;
    this.cardLoreModalId = null;
    this.daySummary = null;
    this.sleepFadePhase = 'none';
    this.mapFadePhase = 'none';
    this.fadeAlpha = 0;
    this.syncEquipmentStats();
    this.applyAllExpansionUnlocks();
    if (!this.scene02Completed) {
      this.enteredBuildingNpcs.clear();
      this.pendingOutdoorDoorNpcId = null;
    }
    this.syncAllWelcomeNpcLocations();
    if (this.currentMap !== 'farm') {
      this.switchActiveMap('farm');
    }
    this.player.reset();

    if (!this.prologueCompleted && !this.introCutsceneSeen) {
      this.gameState = 'INTRO_CUTSCENE';
      this.activeCutsceneMode = 'opening_intro';
      this.playCutsceneSlideCue(0);
    } else {
      this.gameState = 'PLAYING';
      this.activeCutsceneMode = null;
      this.playTone(523.25, 0.08, 0.06);
      setTimeout(() => this.playTone(659.25, 0.12, 0.05), 65);
      if (!this.prologueCompleted) {
        this.startPrologueScene01();
      }
    }

    this.emitSnapshot(true);
  }

  public playCutsceneSlideCue(slideIndex: number): void {
    const baseFreqs = [293.66, 349.23, 440.0];
    const freq = baseFreqs[Math.max(0, Math.min(baseFreqs.length - 1, slideIndex))];
    this.playTone(freq, 0.24, 0.038);
    setTimeout(() => this.playTone(freq * 1.25, 0.28, 0.028), 160);
  }

  public completeActiveCutscene(): void {
    const mode = this.activeCutsceneMode;
    if (!mode && this.gameState !== 'INTRO_CUTSCENE') return;

    if (mode === 'opening_intro' || this.gameState === 'INTRO_CUTSCENE') {
      this.introCutsceneSeen = true;
      this.activeCutsceneMode = null;
      this.gameState = 'PLAYING';
      if (this.currentMap !== 'farm') {
        this.switchActiveMap('farm');
      }
      this.player.reset();
      // Smooth fade-in from dark directly into Day 1 of Spring on Deep-Root Farm
      this.fadeAlpha = 1;
      this.mapFadePhase = 'fading_in';
      this.pendingPrologueAfterFade = !this.prologueCompleted;
      this.playTone(523.25, 0.09, 0.055);
      setTimeout(() => this.playTone(659.25, 0.14, 0.05), 80);
      this.emitSnapshot(true);
      return;
    }

    if (mode === 'act3_porch') {
      this.act3PorchSceneSeen = true;
      this.activeCutsceneMode = null;
      this.playCardDiscoveryChime();
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? '🏡 Lar Verdadeiro — Da falência ao seu lugar no mundo em Cinzaverde!'
          : '🏡 True Home — From bankruptcy to your place in the world in Cinzaverde!',
        'reward'
      );
      this.emitSnapshot(true);
    }
  }

  private refreshStoryAct(silent = false): void {
    const builtCount =
      this.builtBlueprints.size +
      Math.max(0, this.buildingLevels.house - 1) +
      Math.max(0, this.buildingLevels.barn - 1) +
      Math.max(0, this.buildingLevels.coop - 1) +
      Math.max(0, this.buildingLevels.well_silo - 1) +
      Math.max(0, this.buildingLevels.shipyard - 1);
    const houseUpgraded =
      this.buildingLevels.house >= 2 || this.builtBlueprints.has('house_upgrade');
    const relNpcs = this.relationships.getSnapshot(this.player.appearance.gender).npcs;
    const npcsAt3Hearts = relNpcs.filter((n) => n.hearts >= 3).length;
    const npcsAt5Hearts = relNpcs.filter((n) => n.hearts >= 5).length;

    const ts = this.timeManager.getSnapshot();
    const seasonIdx = ['spring', 'summer', 'autumn', 'winter'].indexOf(ts.season);
    const totalDays = (ts.year - 1) * 112 + Math.max(0, seasonIdx) * 28 + ts.day;

    let nextAct: StoryAct = 1;
    if (houseUpgraded || (builtCount >= 2 && npcsAt5Hearts >= 2) || npcsAt5Hearts >= 3) {
      nextAct = 3;
    } else if (
      (builtCount >= 1 && npcsAt3Hearts >= 2) ||
      (totalDays >= 5 && (builtCount >= 1 || npcsAt3Hearts >= 2)) ||
      (this.totalHarvestsSold >= 25 && npcsAt3Hearts >= 1)
    ) {
      nextAct = 2;
    }

    if (nextAct > this.storyAct) {
      this.storyAct = nextAct;
      if (!silent) {
        const lang = this.i18n.getLanguage();
        const meta = STORY_ACT_META[nextAct];
        this.pushToast(`📖 ${meta.title[lang]} — ${meta.subtitle[lang]}`, 'reward');
        this.playCardDiscoveryChime();
      }
    }
  }

  public startPrologueScene01(): void {
    this.relationships.markMet('gideon');
    this.ledgerOpen = false;
    this.shopOpen = false;
    this.craftingOpenStation = null;
    this.civicBoardOpen = false;
    this.npcActionMenu = null;
    this.radialOpen = false;
    this.dialogue.start(
      'prologue_scene_01',
      buildPrologueScene01(),
      'intro_1',
      this.getDialogueCallbacks()
    );
    this.emitSnapshot(true);
  }

  public startSquareScene02(): void {
    // Strict room-separation check: Scene 02 can only run on Praça Central when both NPCs are outdoors there
    if (this.currentMap !== 'square' || this.scene02Completed) return;
    const hasOutdoorCast =
      this.map.npcs.some((n) => n.npcId === 'bartolomeu' && n.mapId === 'square') &&
      this.map.npcs.some((n) => n.npcId === 'clara' && n.mapId === 'square');
    if (!hasOutdoorCast) return;

    this.relationships.markMet('bartolomeu');
    this.relationships.markMet('clara');
    this.ledgerOpen = false;
    this.shopOpen = false;
    this.craftingOpenStation = null;
    this.civicBoardOpen = false;
    this.npcActionMenu = null;
    this.radialOpen = false;
    this.dialogue.start(
      'square_scene_02',
      buildSquareScene02(),
      'sq_1',
      this.getDialogueCallbacks()
    );
    this.emitSnapshot(true);
  }

  private startNpcConversation(npcId: NpcId): void {
    this.relationships.markMet(npcId);
    if (
      this.currentMap === 'square' &&
      !this.enteredBuildingNpcs.has(npcId) &&
      (npcId === 'beatriz' || npcId === 'lucas' || npcId === 'helena')
    ) {
      this.pendingOutdoorDoorNpcId = npcId;
    }
    const timeSnap = this.timeManager.getSnapshot();
    const unlockedCardsCount = this.cards.getCount().unlocked;

    // Stage 2C: Daily talk awards +15 Friendship (and unlocks Hidden Love Bar at 3♥ on the 6 secret NPCs!)
    const talkRes = this.relationships.recordDailyTalk(npcId);
    const lang = this.i18n.getLanguage();
    const npcDisplayName = NPC_CATALOG[npcId]?.names[lang] ?? npcId;
    if (talkRes.firstTalkToday) {
      this.pushToast(`+15 ♥ ${npcDisplayName}`, 'affinity');
    }
    if (talkRes.unlockedLove) {
      this.pushToast(
        lang === 'pt-BR'
          ? `♥ Algo especial floresceu no olhar de ${npcDisplayName}... (Amor Secreto despertado!)`
          : `♥ Something special blossomed in ${npcDisplayName}'s eyes... (Secret Love awakened!)`,
        'reward'
      );
      this.playCardDiscoveryChime();
    }

    this.refreshStoryAct();
    this.evaluateAllAchievements();

    // Friendly non-blocking reminder if player accepted a Village Job for this NPC but still lacks items
    const pendingJob = this.civic.getAcceptedJobForNpc(npcId);
    if (pendingJob) {
      const ownedQty = this.farming.getItemCount(pendingJob.itemId);
      if (ownedQty < pendingJob.quantity) {
        const itemName = ITEM_CATALOG[pendingJob.itemId]?.names[lang] ?? pendingJob.itemId;
        const missingQty = pendingJob.quantity - ownedQty;
        this.pushToast(
          lang === 'pt-BR'
            ? `📋 ${npcDisplayName}: Lembrete do trabalho! Ainda faltam ${missingQty}× ${itemName} (${ownedQty}/${pendingJob.quantity}).`
            : `📋 ${npcDisplayName}: Job reminder! Still need ${missingQty}× more ${itemName} (${ownedQty}/${pendingJob.quantity}).`,
          'affinity'
        );
      }
    }

    // Phase 3D: Dedicated Heart Scenes at 4, 6 & 8 Hearts for romanceable adults
    const npcMeta = NPC_CATALOG[npcId];
    if (npcMeta?.romanceEligible) {
      const npcHearts = this.relationships.getHearts(npcId);
      const heartTiers: HeartEventTier[] = [4, 6, 8];
      for (const tier of heartTiers) {
        const eventKey = `${npcId}:${tier}`;
        if (npcHearts >= tier && !this.seenHeartEvents.has(eventKey)) {
          this.seenHeartEvents.add(eventKey);
          const heartNodes = buildHeartEventDialogue(npcId, tier);
          this.dialogue.start(
            `heart_event_${npcId}_${tier}`,
            heartNodes,
            'heart_open',
            this.getDialogueCallbacks()
          );
          this.farming.spawnBurst(this.player.x, this.player.y - 26, '#E87A7A', '#D9B45B', 14);
          this.playTone(587.33, 0.08, 0.05);
          setTimeout(() => this.playTone(739.99, 0.1, 0.045), 75);
          this.emitSnapshot(true);
          return;
        }
      }
    }

    // Check 4-Stage Progressive NPC Story Milestone (Stages II, III, IV with one-time lore & gift!)
    const storyStage = this.relationships.getStoryStage(npcId);
    const milestoneKey = `${npcId}:${storyStage}`;
    if (storyStage >= 2 && !this.claimedNpcStoryMilestones.has(milestoneKey)) {
      const storyNodes = buildNpcProgressiveStoryDialogue(npcId, storyStage, true);
      if (storyNodes) {
        this.claimedNpcStoryMilestones.add(milestoneKey);
        this.dialogue.start(`${npcId}_story_${storyStage}`, storyNodes, 'story_0', this.getDialogueCallbacks());
        this.playTone(523.25, 0.07, 0.045);
        this.emitSnapshot(true);
        return;
      }
    }

    // 3-Act Protagonist Emotional Arc (Falência → Relutância → Amor pelo Sítio)
    const canPlayActArc =
      STORY_ARC_NPC_IDS.has(npcId) &&
      (npcId !== 'bartolomeu' || this.scene02Completed) &&
      !this.seenStoryActDialogues.has(`${npcId}:${this.storyAct}`);
    if (canPlayActArc) {
      this.seenStoryActDialogues.add(`${npcId}:${this.storyAct}`);
      const arcNodes = buildStoryActNpcDialogue(npcId as StoryArcNpcId, this.storyAct);
      this.dialogue.start(
        `${npcId}_act_${this.storyAct}`,
        arcNodes,
        'arc_open',
        this.getDialogueCallbacks()
      );
      this.playTone(493.88, 0.065, 0.045);
      this.emitSnapshot(true);
      return;
    }

    // Secret Cult NPCs (Lucas, Bartolomeu, Arthur, Vitor Vasconcelos — NEVER Dr. Zenon Arquimedes, Mateus, or Nurse Josélia!)
    // They NEVER confess; only subtle clues when spotted near the sewer late at night or snapping impatiently
    if (isSecretCultNpc(npcId) && (npcId !== 'bartolomeu' || this.scene02Completed)) {
      const nearSewerLate =
        this.currentMap === 'square' &&
        (timeSnap.minutes >= 21 * 60 || timeSnap.minutes < 2 * 60) &&
        this.map.sewerEntranceZone &&
        Math.hypot(this.player.x - this.map.sewerEntranceZone.x, this.player.y - this.map.sewerEntranceZone.y) <= 180;
      if (nearSewerLate) {
        const clueNodes = buildSecretCultClueDialogue(
          npcId,
          'late_night_sewer',
          this.secretCultSlipCounter++
        );
        this.dialogue.start(`${npcId}_cult_clue`, clueNodes, 'clue', this.getDialogueCallbacks());
        this.playTone(330, 0.06, 0.04);
        this.emitSnapshot(true);
        return;
      }
      if (this.barkCounters[npcId] % 3 === 1) {
        this.barkCounters[npcId]++;
        const slipNodes = buildSecretCultClueDialogue(
          npcId,
          'impatient_slip',
          this.secretCultSlipCounter++
        );
        this.dialogue.start(`${npcId}_cult_slip`, slipNodes, 'slip', this.getDialogueCallbacks());
        this.playTone(350, 0.06, 0.04);
        this.emitSnapshot(true);
        return;
      }
    }

    // Reactive dialogue layer: Rain weather, 4 Seasons, and Hidden Karma (Goodness vs. Evil)
    const blockReactiveForStory =
      (npcId === 'gideon' && !this.prologueCompleted) ||
      ((npcId === 'bartolomeu' || npcId === 'clara') && !this.scene02Completed) ||
      (npcId === 'valdir' &&
        (this.valdirTantrum.active ||
          (this.relationships.getHearts('valdir') >= 4 && !this.valdirFourHeartUnlocked) ||
          (this.currentMap === 'square' && !this.valdirTantrumRetreatToday))) ||
      (npcId === 'shadow_merchant' && !this.pentagramKeyUnlocked && this.morality > 80);

    const isRainingNow = timeSnap.weather === 'rain' || timeSnap.weather === 'storm';
    const counterVal = this.barkCounters[npcId] ?? 0;
    const timeOfDay: 'morning' | 'afternoon' | 'evening' =
      timeSnap.minutes < 12 * 60
        ? 'morning'
        : timeSnap.minutes < 18 * 60
        ? 'afternoon'
        : 'evening';
    const hasActiveMarcosBuild = npcId === 'marcos' && this.constructionQueue.length > 0;
    const shouldTriggerReactive =
      !blockReactiveForStory &&
      !hasActiveMarcosBuild &&
      npcId !== 'heitor' &&
      ((isRainingNow && counterVal % 2 === 1) ||
        counterVal % 2 === 1 ||
        (Math.abs(this.morality) >= 25 && counterVal % 3 === 1));

    // Identical Twins Prank (Beatriz Goldneedle & Mônica Vasconcelos): deterministic daily persona swap!
    // Never blocks Beatriz's Tailor Shop (accessible via both NPC menu and inline dialogue choice).
    if (
      (npcId === 'beatriz' || npcId === 'monica_vasconcelos') &&
      isTwinsPersonaSwappedToday(timeSnap.day, timeSnap.season)
    ) {
      const twinKey = `${timeSnap.season}:${timeSnap.day}:${npcId}`;
      const alreadyRevealed = this.twinsPrankRevealedKeys.has(twinKey);
      const prevTalks = this.twinsSwapTalkCounts.get(twinKey) ?? 0;
      this.twinsSwapTalkCounts.set(twinKey, prevTalks + 1);
      const autoRevealOnRepeat = !alreadyRevealed && prevTalks >= 1;
      const swapNodes = buildTwinsPersonaSwapDialogue(
        npcId,
        alreadyRevealed,
        autoRevealOnRepeat,
        npcId === 'beatriz'
      );
      this.dialogue.start(
        `twins_swap_${npcId}`,
        swapNodes,
        'start',
        this.getDialogueCallbacks()
      );
      this.refreshFamilyBedroomLocksIfInside();
      this.playTone(523.25, 0.06, 0.045);
      this.emitSnapshot(true);
      return;
    }

    if (shouldTriggerReactive) {
      const reactiveNodes = buildReactiveContextDialogue(
        npcId,
        {
          weather: timeSnap.weather,
          season: timeSnap.season,
          morality: this.morality,
          isIndoors: isInteriorMap(this.currentMap),
          timeOfDay,
          hearts: this.relationships.getHearts(npcId),
          museumDonatedCount: this.museumDonatedIds.size,
          builtCount: this.builtBlueprints.size,
          activeConstructionName: this.constructionQueue[0]?.names ?? null,
          mineBestFloor: Math.max(1, ...this.mines.getUnlockedElevatorFloors()),
        },
        counterVal
      );
      if (reactiveNodes) {
        this.barkCounters[npcId] = counterVal + 1;
        this.dialogue.start(`${npcId}_reactive`, reactiveNodes, 'reactive', this.getDialogueCallbacks());
        this.refreshFamilyBedroomLocksIfInside();
        this.playTone(this.morality >= 25 ? 311.13 : 440, 0.055, 0.04);
        this.emitSnapshot(true);
        return;
      }
    }

    if (npcId === 'gideon') {
      if (!this.prologueCompleted) {
        this.startPrologueScene01();
        return;
      }
      const nodes = buildGideonBark({
        isNight: timeSnap.nightCardWindow,
        unlockedCardsCount,
        barkCounter: this.barkCounters.gideon++,
      });
      this.dialogue.start('gideon_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'bartolomeu') {
      if (!this.scene02Completed) {
        this.startSquareScene02();
        return;
      }
      const nodes = buildBartolomeuBark({
        isNight: timeSnap.nightCardWindow,
        unlockedCardsCount,
        barkCounter: this.barkCounters.bartolomeu++,
      });
      this.dialogue.start('bartolomeu_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'clara') {
      if (!this.scene02Completed) {
        this.startSquareScene02();
        return;
      }
      const nodes = buildClaraBark({
        isNight: timeSnap.nightCardWindow,
        unlockedCardsCount,
        barkCounter: this.barkCounters.clara++,
      });
      this.dialogue.start('clara_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'tenorio' || npcId === 'maria_helena' || npcId === 'bruto') {
      const nodes = buildChurchOrGymNpcBark(npcId, this.barkCounters[npcId]++);
      this.dialogue.start(`${npcId}_bark`, nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'samira') {
      const nodes = buildSamiraBark(this.barkCounters.samira++);
      this.dialogue.start('samira_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'henrique') {
      const nodes = buildHenriqueBark(this.barkCounters.henrique++);
      this.dialogue.start('henrique_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'bento') {
      const nodes = buildBentoBark(this.barkCounters.bento++);
      this.dialogue.start('bento_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'vespera') {
      const nodes = buildVesperaBark(this.barkCounters.vespera++);
      this.dialogue.start('vespera_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'heitor') {
      const nodes = buildHeitorBark(
        this.barkCounters.heitor++,
        this.museumDonatedIds.size,
        MUSEUM_DONATIONS_CATALOG.length
      );
      this.dialogue.start('heitor_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'marcos') {
      const frontOrder = this.constructionQueue[0] ?? null;
      const nodes = buildMarcosBark(
        this.barkCounters.marcos++,
        frontOrder
          ? {
              names: frontOrder.names,
              targetLevel: frontOrder.targetLevel,
              queuedCount: this.constructionQueue.length,
            }
          : null
      );
      this.dialogue.start('marcos_bark', nodes, 'bark', this.getDialogueCallbacks());
    } else if (npcId === 'valdir') {
      if (this.valdirTantrum.active) {
        return;
      }
      const valdirHearts = this.relationships.getHearts('valdir');
      if (valdirHearts >= 4 && !this.valdirFourHeartUnlocked) {
        const secretNodes = buildValdirFourHeartSecretDialogue();
        this.dialogue.start('valdir_4heart_secret', secretNodes, 'secret_1', this.getDialogueCallbacks());
      } else if (this.currentMap === 'square' && !this.valdirTantrumRetreatToday) {
        const pamphletNodes = buildValdirSquarePamphletDialogue(this.barkCounters.valdir++);
        this.dialogue.start('valdir_square_pamphlet', pamphletNodes, 'offer', this.getDialogueCallbacks());
      } else {
        const churchNodes = buildValdirChurchDialogue(
          this.barkCounters.valdir++,
          this.valdirTantrumRetreatToday
        );
        this.dialogue.start('valdir_church_bark', churchNodes, 'bark', this.getDialogueCallbacks());
      }
    } else if (npcId === 'shadow_merchant') {
      const shadowRel = this.relationships
        .getSnapshot(this.player.appearance.gender)
        .npcs.find((n) => n.id === 'shadow_merchant');
      const hasMaxShadowFriend = (shadowRel?.points ?? 0) >= FRIENDSHIP_FULL_POINTS;
      if (!this.pentagramKeyUnlocked && hasMaxShadowFriend && this.morality > 80) {
        const keyNodes = buildShadowMerchantPentagramKeyDialogue();
        this.dialogue.start('shadow_merchant_pentagram_key', keyNodes, 'key_1', this.getDialogueCallbacks());
      } else {
        const nodes = buildShadowMerchantBark(this.barkCounters.shadow_merchant++);
        this.dialogue.start('shadow_merchant_bark', nodes, 'bark', this.getDialogueCallbacks());
      }
    } else if (GameEngine.FAMILY_RESIDENT_NPC_IDS.has(npcId)) {
      const nodes = buildFamilyResidentDialogue(
        npcId,
        this.barkCounters[npcId]++,
        this.relationships.getHearts(npcId),
        this.currentMap === 'interior_arcade',
        this.currentMap === 'interior_evangelical_church'
      );
      this.dialogue.start(`${npcId}_bark`, nodes, 'bark', this.getDialogueCallbacks());
    } else {
      const nodes = buildRomanceNpcBark(npcId as RomanceNpcId, {
        barkCounter: this.barkCounters[npcId]++,
        isDating: this.relationships.isDating(npcId),
        isSpouse: this.relationships.isSpouse(npcId),
        hasChild: this.relationships.hasChild,
        familyInProgress: this.relationships.familyStatus === 'in_progress',
        familyProgressDays: this.relationships.familyProgressDays,
      });
      this.dialogue.start(`${npcId}_bark`, nodes, 'bark', this.getDialogueCallbacks());
    }

    this.refreshFamilyBedroomLocksIfInside();
    this.playTone(440, 0.055, 0.04);
    this.emitSnapshot(true);
  }

  private interactWithNpc(npc: NpcEntity): void {
    // Strict same-environment rule: never start conversation with an NPC in a different room/map
    if (npc.mapId !== this.currentMap) return;

    // Halt the NPC immediately, snap to idle frame 0, and face the protagonist in 4 directions
    this.map.faceNpcToward(npc, this.player.x, this.player.y);

    // Secret Cult Hall: direct individual surprised ritual dialogue for the 4 adult members (no town shop/charity menus)
    if (
      this.currentMap === 'interior_cult_hall' &&
      npc.cultRitualMember &&
      (npc.npcId === 'bartolomeu' ||
        npc.npcId === 'valdir' ||
        npc.npcId === 'tenorio' ||
        npc.npcId === 'maria_helena')
    ) {
      this.relationships.markMet(npc.npcId);
      const visitIdx = this.cultMemberVisitCounts[npc.npcId] ?? 0;
      this.cultMemberVisitCounts[npc.npcId] = visitIdx + 1;
      const nodes = buildCultHallMemberDialogue(npc.npcId, visitIdx);
      this.dialogue.start(`cult_member_${npc.npcId}`, nodes, 'start', this.getDialogueCallbacks());
      this.playTone(196, 0.09, 0.05);
      this.emitSnapshot(true);
      return;
    }

    const giftItemId = this.getEquippedGiftableItem();
    const introDone =
      npc.npcId === 'gideon'
        ? this.prologueCompleted
        : npc.npcId === 'bartolomeu' || npc.npcId === 'clara'
        ? this.scene02Completed
        : true;

    const gender = this.player.appearance.gender;
    const canDate = this.relationships.canDate(npc.npcId, gender);
    const canPropose = this.relationships.canPropose(npc.npcId, gender);
    const canFamilyQuest = this.relationships.canStartFamilyQuest(npc.npcId);
    const shopId = SHOPKEEPER_MAP[npc.npcId];

    const acceptedJob = this.civic.getAcceptedJobForNpc(npc.npcId);
    const activeJob = acceptedJob
      ? {
          jobId: acceptedJob.id,
          itemId: acceptedJob.itemId,
          quantity: acceptedJob.quantity,
          ownedCount: this.farming.getItemCount(acceptedJob.itemId),
          rewardGold: acceptedJob.rewardGold,
          ready: this.farming.getItemCount(acceptedJob.itemId) >= acceptedJob.quantity,
        }
      : null;

    const availableOptions: NpcMenuOptionId[] = activeJob?.ready
      ? ['deliver_job', 'talk']
      : ['talk'];
    if (shopId && introDone) availableOptions.push('shop');
    if (npc.npcId === 'vespera') {
      availableOptions.push('awaken_golem');
    }
    if (npc.npcId === 'marcos') {
      availableOptions.push('blueprints');
    }
    if (npc.npcId === 'tenorio') {
      availableOptions.push('church_charity', 'church_study');
    }
    if (npc.npcId === 'maria_helena') {
      availableOptions.push('maria_task', 'maria_hint');
    }
    if (npc.npcId === 'camila') {
      availableOptions.push('dance_class');
    }
    if (npc.npcId === 'bruto') {
      availableOptions.push('arm_wrestle');
    }
    if (npc.npcId === 'matheus_henrique') {
      availableOptions.push('flag_quiz', 'country_quiz', 'rps_game');
    }
    if (giftItemId && introDone) availableOptions.push('gift');
    if (canDate) availableOptions.push('date');
    if (canPropose) availableOptions.push('propose');
    if (canFamilyQuest) availableOptions.push('family');

    if (availableOptions.length > 1) {
      this.npcActionMenu = {
        npcId: npc.npcId,
        giftItemId: giftItemId && introDone ? giftItemId : null,
        alreadyGiftedToday: this.relationships.hasGiftedToday(npc.npcId),
        canDate,
        canPropose,
        canFamilyQuest,
        activeJob,
        availableOptions,
        selectedOption: availableOptions[0],
      };
      this.playTone(480, 0.05, 0.04);
      this.emitSnapshot(true);
      return;
    }

    this.startNpcConversation(npc.npcId);
  }

  public setNpcActionMenuOption(option: NpcMenuOptionId): void {
    if (!this.npcActionMenu || this.npcActionMenu.selectedOption === option) return;
    if (!this.npcActionMenu.availableOptions.includes(option)) return;
    this.npcActionMenu = { ...this.npcActionMenu, selectedOption: option };
    this.playTone(option === 'talk' ? 460 : 540, 0.04, 0.035);
    this.emitSnapshot(true);
  }

  public closeNpcActionMenu(): void {
    if (!this.npcActionMenu) return;
    this.npcActionMenu = null;
    this.playTone(380, 0.045, 0.035);
    this.emitSnapshot(true);
  }

  public confirmNpcActionMenu(explicitOption?: NpcMenuOptionId): void {
    if (!this.npcActionMenu) return;
    const { npcId } = this.npcActionMenu;
    const option = explicitOption ?? this.npcActionMenu.selectedOption;
    this.npcActionMenu = null;

    if (option === 'deliver_job') {
      this.deliverCivicJobForNpc(npcId);
    } else if (option === 'talk') {
      this.startNpcConversation(npcId);
    } else if (option === 'shop') {
      if (
        this.currentMap === 'square' &&
        !this.enteredBuildingNpcs.has(npcId) &&
        (npcId === 'beatriz' || npcId === 'lucas' || npcId === 'helena')
      ) {
        this.pendingOutdoorDoorNpcId = npcId;
      }
      const shopId = SHOPKEEPER_MAP[npcId];
      if (shopId) this.openShop(shopId);
    } else if (option === 'awaken_golem') {
      this.openAwakenGolemModal();
    } else if (option === 'blueprints') {
      this.openBlueprintsModal();
    } else if (option === 'church_charity') {
      this.doTenorioCharity();
    } else if (option === 'church_study') {
      this.doChurchStudy();
    } else if (option === 'maria_task') {
      this.doMariaTask();
    } else if (option === 'maria_hint') {
      this.doMariaCardHint();
    } else if (option === 'dance_class') {
      this.openMinigame('gym_dance');
    } else if (option === 'arm_wrestle') {
      this.lastArmWrestleWon = null;
      this.openMinigame('gym_arm_wrestle');
    } else if (option === 'flag_quiz') {
      this.relationships.markMet('matheus_henrique');
      this.dialogue.start(
        'matheus_flag_quiz_invite',
        buildMatheusFlagQuizInviteDialogue(),
        'start',
        this.getDialogueCallbacks()
      );
      this.playTone(587.33, 0.06, 0.045);
      this.emitSnapshot(true);
    } else if (option === 'country_quiz') {
      this.relationships.markMet('matheus_henrique');
      this.openMinigame('country_quiz');
    } else if (option === 'rps_game') {
      this.relationships.markMet('matheus_henrique');
      this.openMinigame('rps_game');
    } else if (option === 'gift') {
      this.giveEquippedGiftToNpc(npcId);
    } else if (option === 'date') {
      this.askNpcToDate(npcId);
    } else if (option === 'propose') {
      this.proposeToNpc(npcId);
    } else if (option === 'family') {
      this.startFamilyQuest(npcId);
    }
  }

  // ================= STAGE 08A: ROMANCE, MARRIAGE, CRIB & FAMILY QUEST =================

  public askNpcToDate(npcId: NpcId): void {
    if (!this.relationships.canDate(npcId, this.player.appearance.gender)) return;
    this.relationships.startDating(npcId);
    this.ledgerOpen = false;
    this.npcActionMenu = null;

    const npcEntity = this.map.npcs.find((n) => n.npcId === npcId);
    if (npcEntity) {
      this.farming.spawnBurst(npcEntity.x, npcEntity.y - 28, '#E8A849', '#D9667B', 16);
    }
    this.dialogue.start(
      `dating_${npcId}`,
      buildDatingScene(npcId),
      'date_1',
      this.getDialogueCallbacks()
    );
    this.playTone(587.33, 0.08, 0.05);
    setTimeout(() => this.playTone(739.99, 0.1, 0.05), 75);
    this.emitSnapshot(true);
  }

  public proposeToNpc(npcId: NpcId): void {
    if (!this.relationships.canPropose(npcId, this.player.appearance.gender)) return;
    const houseUpgraded =
      this.buildingLevels.house >= 2 || this.builtBlueprints.has('house_upgrade');
    if (!houseUpgraded) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? '🏡 Reforme a Casa da Fazenda (Nv. 2 com Quarto de Casal) na Oficina do Engenheiro Marcos antes de se casar!'
          : '🏡 Upgrade your Farmhouse (Lv. 2 with Master Bedroom) at Engineer Marcos\'s Workshop before getting married!',
        'warning'
      );
      this.playTone(210, 0.1, 0.05);
      return;
    }
    if (this.farming.getItemCount('engagement_amulet') > 0) {
      this.farming.consumeItemsById('engagement_amulet', 1);
    }
    this.relationships.marry(npcId);
    this.daysMarried = 0;
    this.ledgerOpen = false;
    this.npcActionMenu = null;

    const npcEntity = this.map.npcs.find((n) => n.npcId === npcId);
    if (npcEntity) {
      this.farming.spawnBurst(npcEntity.x, npcEntity.y - 30, '#D9B45B', '#3FE0A0', 22);
    }
    this.dialogue.start(
      'wedding_scene',
      buildWeddingScene(npcId),
      'wed_1',
      this.getDialogueCallbacks()
    );
    this.evaluateAllAchievements();
    this.emitSnapshot(true);
  }

  public installNurseryCrib(): void {
    if (this.relationships.spouseId === null || this.relationships.cribInstalled) return;
    if (this.farming.gold < RELATIONSHIP_CONFIG.CRIB_COST_GOLD) {
      this.pushToast(this.i18n.t('cribNotEnoughGoldToast'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return;
    }

    this.farming.gold -= RELATIONSHIP_CONFIG.CRIB_COST_GOLD;
    this.relationships.installCrib();
    if (!this.ownedFurnitureIds.includes('wooden_crib')) {
      this.ownedFurnitureIds.push('wooden_crib');
    }
    this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, this.relationships.hasChild);
    this.sleepPromptOpen = false;

    this.farming.spawnBurst(this.player.x, this.player.y - 18, '#D9B45B', '#3FE0A0', 18);
    this.pushToast(this.i18n.t('cribInstalledToast'), 'reward');
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  public startFamilyQuest(npcId: NpcId): void {
    if (!this.relationships.canStartFamilyQuest(npcId)) return;
    const mode = this.player.appearance.gender === 'other' ? 'adoption' : 'pregnancy';
    if (!this.relationships.startFamilyProgress(mode)) return;

    this.ledgerOpen = false;
    this.npcActionMenu = null;

    const npcEntity = this.map.npcs.find((n) => n.npcId === npcId);
    if (npcEntity) {
      this.farming.spawnBurst(npcEntity.x, npcEntity.y - 30, '#D9B45B', '#3FE0A0', 22);
    }
    this.dialogue.start(
      'family_start_14_days',
      buildFamilyStartScene(npcId, mode),
      'fs_1',
      this.getDialogueCallbacks()
    );
    this.pushToast(this.i18n.t('familyStartedToast'), 'affinity');
    this.playTone(587.33, 0.08, 0.05);
    setTimeout(() => this.playTone(880, 0.12, 0.05), 80);
    this.emitSnapshot(true);
  }

  // ================= STAGE 08B: CHURCH, GYM, ATTRIBUTES, SKILLS & PROFESSIONS =================

  public doTenorioCharity(): void {
    if (this.characterStats.churchCharityDoneToday) {
      this.pushToast(this.i18n.t('churchTaskDoneTodayToast'), 'warning');
      this.playTone(210, 0.08, 0.045);
      return;
    }
    this.characterStats.churchCharityDoneToday = true;
    const newFaith = this.characterStats.addAttribute('faith', 1);
    this.relationships.addReputation('benefactor', 10);
    this.relationships.addAffinity('tenorio', 25);
    const lang = this.i18n.getLanguage();
    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#D9B45B', '#3FE0A0', 14);
    this.pushToast(
      `+1 ${ATTRIBUTE_CATALOG.faith.names[lang]} (${newFaith})`,
      'benefactor'
    );
    this.dialogue.start(
      'tenorio_charity',
      buildTenorioCharityDialogue(),
      'ch_1',
      this.getDialogueCallbacks()
    );
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  public doChurchStudy(): void {
    if (this.characterStats.churchStudyDoneToday) {
      this.pushToast(this.i18n.t('churchTaskDoneTodayToast'), 'warning');
      this.playTone(210, 0.08, 0.045);
      return;
    }
    this.characterStats.churchStudyDoneToday = true;
    const newWis = this.characterStats.addAttribute('wisdom', 1);
    this.relationships.addAffinity('tenorio', 15);
    const lang = this.i18n.getLanguage();
    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#3FE0A0', '#D9B45B', 14);
    this.pushToast(
      `+1 ${ATTRIBUTE_CATALOG.wisdom.names[lang]} (${newWis})`,
      'reward'
    );
    this.dialogue.start(
      'tenorio_study',
      buildTenorioStudyDialogue(),
      'st_1',
      this.getDialogueCallbacks()
    );
    this.playTone(587.33, 0.08, 0.05);
    setTimeout(() => this.playTone(783.99, 0.1, 0.045), 75);
    this.emitSnapshot(true);
  }

  public doMariaTask(): void {
    if (this.characterStats.mariaTaskDoneToday) {
      this.pushToast(this.i18n.t('churchTaskDoneTodayToast'), 'warning');
      this.playTone(210, 0.08, 0.045);
      return;
    }
    this.characterStats.mariaTaskDoneToday = true;
    const newFaith = this.characterStats.addAttribute('faith', 1);
    this.relationships.addAffinity('maria_helena', 30);
    const lang = this.i18n.getLanguage();
    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#EFE4CE', '#3FE0A0', 14);
    this.pushToast(
      `+1 ${ATTRIBUTE_CATALOG.faith.names[lang]} (${newFaith})`,
      'benefactor'
    );
    this.dialogue.start(
      'maria_task',
      buildMariaTaskDialogue(),
      'mt_1',
      this.getDialogueCallbacks()
    );
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  public doMariaCardHint(): void {
    const currentSeason = this.timeManager.getSnapshot().season;
    const missing = this.cards.getRandomUndiscoveredCard(undefined, currentSeason);
    const nodes = buildMariaCardHintDialogue(missing ? missing.hint : null);
    this.dialogue.start(
      'maria_card_hint',
      nodes,
      missing ? 'mh_1' : 'mh_all',
      this.getDialogueCallbacks()
    );
    this.playTone(523.25, 0.065, 0.045);
    this.emitSnapshot(true);
  }

  private getEffectiveMaxCarryWeightKg(): number {
    return this.farming.getMaxCarryWeightKg(
      this.characterStats.attributes.strength,
      this.characterStats.getLiftingBeltBonusKg()
    );
  }

  private grantStrengthXp(amount: number, source: 'task' | 'gym'): {
    xpGained: number;
    leveledUp: boolean;
    newLevel: number;
    buffConsumed: boolean;
  } {
    const res = this.characterStats.addStrengthXp(amount, { fromGym: source === 'gym' });
    if (res.leveledUp) {
      const lang = this.i18n.getLanguage();
      const maxKg = this.getEffectiveMaxCarryWeightKg();
      const addedKg = res.levelsGained * 5;
      this.farming.spawnBurst(this.player.x, this.player.y - 24, '#3FE0A0', '#E8A849', 14);
      this.farming.spawnFloatingText(
        this.player.x,
        this.player.y - 52,
        lang === 'pt-BR'
          ? `Força Nv.${res.newLevel}! +${addedKg} kg carga`
          : `Strength Lv.${res.newLevel}! +${addedKg} kg carry`,
        '#3FE0A0'
      );
      this.pushToast(
        lang === 'pt-BR'
          ? `💪 Força subiu para o Nível ${res.newLevel}! Capacidade máxima: ${maxKg.toFixed(0)} kg (+${addedKg} kg).`
          : `💪 Strength reached Level ${res.newLevel}! Max carry weight: ${maxKg.toFixed(0)} kg (+${addedKg} kg).`,
        'reward'
      );
      this.playTone(659.25, 0.08, 0.05);
      setTimeout(() => this.playTone(880, 0.1, 0.045), 75);
    }
    return {
      xpGained: res.xpGained,
      leveledUp: res.leveledUp,
      newLevel: res.newLevel,
      buffConsumed: res.buffConsumed,
    };
  }

  public trainAtGym(activityId: GymActivityId): void {
    const lang = this.i18n.getLanguage();
    const maxToday = this.characterStats.getMaxWorkoutsPerDay();
    if (this.characterStats.workoutsToday >= maxToday) {
      this.pushToast(this.i18n.t('gymLimitReachedToast'), 'warning');
      this.playTone(190, 0.1, 0.05);
      return;
    }

    const cfg = GYM_CONFIG.ACTIVITIES[activityId];
    if (this.farming.energy < cfg.energyCost) {
      this.pushToast(
        lang === 'pt-BR'
          ? `Precisa de pelo menos ${cfg.energyCost} de Energia para ${cfg.names['pt-BR']}!`
          : `Need at least ${cfg.energyCost} Energy for ${cfg.names.en}!`,
        'warning'
      );
      this.triggerEnergyWarning();
      return;
    }

    this.farming.energy = Math.max(0, this.farming.energy - cfg.energyCost);
    this.characterStats.workoutsToday += 1;

    const beforeMin = this.timeManager.getMinutes();
    const hitExhaustion = this.timeManager.advanceHours(cfg.minutesCost / 60);
    this.advanceCraftingByClockDelta(beforeMin, this.timeManager.getMinutes());

    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#E8A849', '#D9B45B', 16);

    if (cfg.strengthXp > 0) {
      const strRes = this.grantStrengthXp(cfg.strengthXp, 'gym');
      const buffTag = strRes.buffConsumed
        ? lang === 'pt-BR'
          ? ' (2× Shake!)'
          : ' (2× Shake!)'
        : '';
      if (!strRes.leveledUp) {
        this.farming.spawnFloatingText(
          this.player.x,
          this.player.y - 44,
          lang === 'pt-BR'
            ? `+${strRes.xpGained} XP Força${buffTag}`
            : `+${strRes.xpGained} STR XP${buffTag}`,
          '#E8A849'
        );
      }

      let enduranceNote = '';
      if (cfg.enduranceProgress > 0) {
        const endRes = this.characterStats.addEnduranceProgress(cfg.enduranceProgress);
        if (endRes.leveledUp) {
          this.farming.addMaxEnergy(GYM_CONFIG.ENDURANCE_MAX_ENERGY_PER_LEVEL);
          enduranceNote =
            lang === 'pt-BR'
              ? ` · +1 Resistência (${endRes.newLevel})`
              : ` · +1 Endurance (${endRes.newLevel})`;
        } else {
          enduranceNote =
            lang === 'pt-BR' ? ' · +Resistência (1/2)' : ' · +Endurance (1/2)';
        }
      }

      this.pushToast(
        `${this.i18n.t('gymWorkoutCompleteToast')} (${cfg.names[lang]}): +${strRes.xpGained} ${
          lang === 'pt-BR' ? 'XP de Força' : 'Strength XP'
        }${buffTag}${enduranceNote}`,
        'reward'
      );
    } else if (cfg.directCharisma > 0) {
      const newLvl = this.characterStats.addAttribute('charisma', cfg.directCharisma);
      const attrName = ATTRIBUTE_CATALOG.charisma.names[lang];
      this.farming.spawnFloatingText(
        this.player.x,
        this.player.y - 44,
        `+${cfg.directCharisma} ${attrName}`,
        '#E8A849'
      );
      this.pushToast(
        `${this.i18n.t('gymWorkoutCompleteToast')} (${cfg.names[lang]}): +${cfg.directCharisma} ${attrName} (${newLvl})`,
        'reward'
      );
    } else if (cfg.directEndurance > 0) {
      const newLvl = this.characterStats.addAttribute('endurance', cfg.directEndurance);
      this.farming.addMaxEnergy(GYM_CONFIG.ENDURANCE_MAX_ENERGY_PER_LEVEL * cfg.directEndurance);
      const attrName = ATTRIBUTE_CATALOG.endurance.names[lang];
      this.farming.spawnFloatingText(
        this.player.x,
        this.player.y - 44,
        `+${cfg.directEndurance} ${attrName}`,
        '#E8A849'
      );
      this.pushToast(
        `${this.i18n.t('gymWorkoutCompleteToast')} (${cfg.names[lang]}): +${cfg.directEndurance} ${attrName} (${newLvl})`,
        'reward'
      );
    }

    this.playTone(523.25, 0.075, 0.05);
    setTimeout(() => this.playTone(783.99, 0.1, 0.05), 75);

    if (this.checkEnergyCollapse()) {
      return;
    }
    if (hitExhaustion) {
      this.triggerClinicFaint('midnight');
    } else {
      this.emitSnapshot(true);
    }
  }

  private grantSkillXp(skillId: SkillId, amount: number): void {
    const res = this.characterStats.addSkillXp(skillId, amount);
    if (res.leveledUp) {
      const lang = this.i18n.getLanguage();
      const skillName = SKILL_CATALOG[skillId].names[lang];
      this.pushToast(
        `${skillName} ${this.i18n.t('characterLevelShort')} ${res.newLevel}!`,
        'reward'
      );
      this.playCardDiscoveryChime();
    }
    if (res.triggeredProfession) {
      this.professionChoiceIndex = 0;
      this.ledgerOpen = false;
      this.radialOpen = false;
      this.emitSnapshot(true);
    }
  }

  public setProfessionChoiceIndex(index: number): void {
    const clamped = index === 0 ? 0 : 1;
    if (this.professionChoiceIndex === clamped) return;
    this.professionChoiceIndex = clamped;
    this.playTone(480 + clamped * 60, 0.04, 0.035);
    this.emitSnapshot(true);
  }

  public chooseProfession(skillId: SkillId, professionId: ProfessionId): void {
    if (!this.characterStats.chooseProfession(skillId, professionId)) return;
    const lang = this.i18n.getLanguage();
    const prof = SKILL_CATALOG[skillId].professions.find((p) => p.id === professionId);
    if (prof) {
      this.pushToast(
        `${this.i18n.t('professionChosenToast')}: ${prof.names[lang]}`,
        'reward'
      );
    }
    this.professionChoiceIndex = 0;
    this.farming.spawnBurst(this.player.x, this.player.y - 26, '#D9B45B', '#3FE0A0', 20);
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  /** Stage 08B Debug Tool ([F3] when [F1] Safe Area mode is ON): +100 Farming XP to test Level 5 Profession choice */
  public debugAddSkillXp(): void {
    if (this.gameState !== 'PLAYING') return;
    this.pushToast(this.i18n.t('debugSkillXpToast'), 'reward');
    this.grantSkillXp('farming', 100);
    this.emitSnapshot(true);
  }

  /** Stage 08A Debug Tool ([F2] when [F1] Safe Area debug mode is ON): +200 affinity to nearest NPC */
  public debugBoostNearestNpcAffinity(): void {
    if (this.gameState !== 'PLAYING') return;

    let targetId: NpcId | null = null;
    let bestDist = Infinity;
    for (const npc of this.map.npcs) {
      const dist = Math.hypot(this.player.x - npc.x, this.player.y - npc.y);
      if (dist < bestDist) {
        bestDist = dist;
        targetId = npc.npcId;
      }
    }

    // If on Farm with only Gideon far away, allow boosting nearest romanceable NPC (Helena) or Gideon
    if (!targetId) {
      targetId = 'helena';
    }

    this.relationships.addAffinity(targetId, 200);
    const lang = this.i18n.getLanguage();
    const npcName = NPC_CATALOG[targetId].names[lang];
    const hearts = this.relationships.getHearts(targetId);

    const npcEntity = this.map.npcs.find((n) => n.npcId === targetId);
    if (npcEntity) {
      this.farming.spawnBurst(npcEntity.x, npcEntity.y - 26, '#E8A849', '#D9B45B', 14);
      this.farming.spawnFloatingText(npcEntity.x, npcEntity.y - 42, `+200 ♥ (${hearts}/10)`, '#E8A849');
    }
    this.pushToast(`${this.i18n.t('debugAffinityToast')}: ${npcName} (${hearts}/10 ♥)`, 'affinity');
    this.playTone(659.25, 0.075, 0.05);
    this.emitSnapshot(true);
  }

  public giveEquippedGiftToNpc(npcId: NpcId): void {
    const itemId = this.getEquippedGiftableItem();
    if (!itemId) return;

    // Phase 3D: Presenting the Engagement Amulet directly proposes at 8+ hearts (with Upgraded House Lv.2)!
    if (itemId === 'engagement_amulet') {
      const lang = this.i18n.getLanguage();
      if (this.relationships.canPropose(npcId, this.player.appearance.gender)) {
        this.proposeToNpc(npcId);
        return;
      }
      const npcMeta = NPC_CATALOG[npcId];
      const msg = !npcMeta?.romanceEligible
        ? lang === 'pt-BR'
          ? 'Este morador agradece com carinho, mas prefere manter uma bela amizade.'
          : 'This villager smiles warmly, preferring to cherish a close friendship.'
        : lang === 'pt-BR'
        ? `Alcance 8 corações (♥) e declare namoro com ${npcMeta.names['pt-BR']} antes de entregar o Amuleto de Compromisso!`
        : `Reach 8 hearts (♥) and date ${npcMeta.names.en} before presenting the Commitment Amulet!`;
      this.pushToast(msg, 'warning');
      this.playTone(210, 0.09, 0.05);
      return;
    }

    if (this.relationships.hasGiftedToday(npcId)) {
      const npcName = NPC_CATALOG[npcId].names[this.i18n.getLanguage()];
      this.pushToast(`${npcName} ${this.i18n.t('npcGiftAlreadyGiven')}`, 'warning');
      this.playTone(210, 0.09, 0.05);
      return;
    }

    const consumed = this.farming.consumeOneFromSlot(this.farming.selectedSlot);
    if (!consumed) return;

    const wasLoveUnlocked = this.relationships.isLoveUnlocked(npcId);
    const { tier, affinityDelta, isSecretFavorite } = evaluateGiftPreference(npcId, itemId);
    const timeSnap = this.timeManager.getSnapshot();
    const isBirthdayToday = isNpcBirthday(npcId, timeSnap.season, timeSnap.day);
    const finalAffinityDelta =
      isBirthdayToday && affinityDelta > 0 ? affinityDelta * 3 : affinityDelta;
    this.relationships.markGiftedToday(npcId);
    const callbacks = this.getDialogueCallbacks();
    callbacks.onAffinityChange(npcId, finalAffinityDelta);
    // Giving liked/loved/neutral gifts increases hidden Goodness (reduces Maldade)
    if (tier !== 'dislike') {
      this.adjustMorality(tier === 'love' ? -6 : -4);
    }

    if (isSecretFavorite) {
      const existing = this.discoveredNpcFavorites[npcId] ?? [];
      if (!existing.includes(itemId)) {
        this.discoveredNpcFavorites[npcId] = [...existing, itemId];
        const lang = this.i18n.getLanguage();
        const npcDisplayName = NPC_CATALOG[npcId]?.names[lang] ?? npcId;
        const itemLabel = ITEM_CATALOG[itemId]?.names[lang] ?? itemId;
        this.pushToast(
          lang === 'pt-BR'
            ? `✨ Favorito Secreto descoberto! ${npcDisplayName} adora ${itemLabel} (registrado no Diário!)`
            : `✨ Secret Favorite discovered! ${npcDisplayName} loves ${itemLabel} (logged in Diary!)`,
          'reward'
        );
      }
    }

    if (isBirthdayToday && tier !== 'dislike') {
      const lang = this.i18n.getLanguage();
      const npcDisplayName = NPC_CATALOG[npcId]?.names[lang] ?? npcId;
      this.pushToast(
        lang === 'pt-BR'
          ? `🎂 Presente de Aniversário para ${npcDisplayName}! (3× Afinidade: +${finalAffinityDelta})`
          : `🎂 Birthday Gift for ${npcDisplayName}! (3× Affinity: +${finalAffinityDelta})`,
        'reward'
      );
      this.audio.playAchievement();
    }

    if (!wasLoveUnlocked && this.relationships.isLoveUnlocked(npcId)) {
      const lang = this.i18n.getLanguage();
      const npcDisplayName = NPC_CATALOG[npcId]?.names[lang] ?? npcId;
      this.pushToast(
        lang === 'pt-BR'
          ? `♥ Algo especial floresceu no olhar de ${npcDisplayName}... (Amor Secreto despertado!)`
          : `♥ Something special blossomed in ${npcDisplayName}'s eyes... (Secret Love awakened!)`,
        'reward'
      );
      this.playCardDiscoveryChime();
    }

    const npcEntity = this.map.npcs.find((n) => n.npcId === npcId);
    if (npcEntity) {
      const burstColor =
        tier === 'dislike'
          ? '#9BAF5F'
          : isBirthdayToday
          ? '#F6D36B'
          : tier === 'love'
          ? '#E8A849'
          : tier === 'like'
          ? '#3FE0A0'
          : '#D9B45B';
      this.farming.spawnBurst(
        npcEntity.x,
        npcEntity.y - 26,
        burstColor,
        '#EFE4CE',
        tier === 'dislike' ? 8 : isBirthdayToday ? 22 : 14
      );
    }

    const reactionNodes = isBirthdayToday
      ? buildBirthdayGiftReactionDialogue(npcId, itemId, tier)
      : buildGiftReactionDialogue(npcId, tier, itemId);
    this.dialogue.start(
      isBirthdayToday ? `bday_gift_${npcId}` : `gift_${npcId}`,
      reactionNodes,
      isBirthdayToday ? 'bday_gift' : 'gift',
      callbacks
    );
    this.playTone(
      tier === 'dislike' ? 196 : tier === 'love' || isBirthdayToday ? 659.25 : 554.37,
      0.08,
      0.05
    );
    if (tier === 'love' || isBirthdayToday) {
      setTimeout(() => this.playTone(880, 0.12, 0.05), 75);
    }
    this.emitSnapshot(true);
  }

  public completeNpcSecretQuest(questId: string): void {
    if (this.completedNpcSecretQuests.has(questId)) return;
    const lang = this.i18n.getLanguage();
    for (const npcId of Object.keys(NPC_NARRATIVE_CATALOG) as NpcId[]) {
      const profile = NPC_NARRATIVE_CATALOG[npcId];
      const quest = profile.secretQuests.find((q) => q.id === questId);
      if (!quest) continue;

      const rel = this.relationships
        .getSnapshot(this.player.appearance.gender)
        .npcs.find((n) => n.id === npcId);
      if (!rel || rel.hearts < quest.minHearts) {
        this.pushToast(
          lang === 'pt-BR'
            ? `Requer ${quest.minHearts}♥ de amizade para esta missão de confiança.`
            : `Requires ${quest.minHearts}♥ friendship for this trust quest.`,
          'warning'
        );
        this.playTone(190, 0.09, 0.05);
        return;
      }

      if (quest.requiredItemId && quest.requiredQty && quest.requiredQty > 0) {
        if (this.farming.getItemCount(quest.requiredItemId) < quest.requiredQty) {
          const itemLabel = ITEM_CATALOG[quest.requiredItemId].names[lang];
          this.pushToast(
            lang === 'pt-BR'
              ? `Faltam itens: ${quest.requiredQty}x ${itemLabel}.`
              : `Missing items: ${quest.requiredQty}x ${itemLabel}.`,
            'warning'
          );
          this.playTone(190, 0.09, 0.05);
          return;
        }
        this.farming.consumeItemsById(quest.requiredItemId, quest.requiredQty);
      }

      this.completedNpcSecretQuests.add(questId);
      this.relationships.addAffinity(npcId, 40);
      if (quest.rewardGold > 0) {
        this.farming.gold += quest.rewardGold;
        this.farming.dailyGoldEarned += quest.rewardGold;
      }
      if (quest.rewardSeals && quest.rewardSeals > 0) {
        this.civic.civicSeals += quest.rewardSeals;
      }
      if (quest.rewardItemId) {
        const hadCopyBefore = this.hasOwnedCopyOfItem(quest.rewardItemId);
        if (this.farming.addItemToChestOrInventory(quest.rewardItemId, 1)) {
          this.ensureFreshDurabilityForNewItem(quest.rewardItemId, hadCopyBefore);
        }
      }
      this.characterStats.addAttribute('charisma', 2);
      const curSeason = this.timeManager.getSnapshot().season;
      const questBonusCard = this.cards.getRandomUndiscoveredCard(undefined, curSeason);
      if (questBonusCard) {
        this.cards.unlockCard(questBonusCard.id);
      }
      this.playCardDiscoveryChime();
      this.pushToast(
        lang === 'pt-BR'
          ? `📜 Missão Secreta concluída: ${quest.title['pt-BR']}! (+${quest.rewardGold}g · +40 Amizade${
              questBonusCard ? ` · Carta #${String(questBonusCard.id).padStart(3, '0')}!` : ''
            })`
          : `📜 Secret Quest completed: ${quest.title.en}! (+${quest.rewardGold}g · +40 Friendship${
              questBonusCard ? ` · Card #${String(questBonusCard.id).padStart(3, '0')}!` : ''
            })`,
        'reward'
      );
      this.emitSnapshot(true);
      return;
    }
  }

  public selectDialogueChoice(index: number): void {
    if (!this.dialogue.isActive()) return;
    if (this.dialogue.setSelectedChoice(index)) {
      this.playTone(450 + index * 32, 0.04, 0.035);
      this.emitSnapshot(true);
    }
  }

  public advanceDialogue(explicitChoiceIndex?: number): void {
    if (!this.dialogue.isActive()) return;
    const outcome = this.dialogue.advanceOrSelect(
      this.getPlayerIdentityContext(),
      this.getDialogueCallbacks(),
      explicitChoiceIndex
    );
    if (outcome === 'completed_line') {
      this.playTone(420, 0.035, 0.03);
    } else if (outcome === 'advanced') {
      this.playTone(510, 0.05, 0.04);
    } else {
      this.playTone(392, 0.055, 0.04);
    }
    this.emitSnapshot(true);
  }

  // ================= STAGE 06 / 08B: ALL 5 SHOPS =================

  public openShop(shopId: ShopId = 'bakery'): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.activeShopId = shopId;
    this.shopOpen = true;
    this.shopTab = 'buy';
    this.shopSelectedIndex = 0;
    this.radialOpen = false;
    this.playTone(554.37, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  public closeShop(): void {
    if (!this.shopOpen) return;
    this.shopOpen = false;
    if (this.pendingOutdoorDoorNpcId) {
      const pendingNpc = this.pendingOutdoorDoorNpcId;
      this.pendingOutdoorDoorNpcId = null;
      if (this.currentMap === 'square' && !this.enteredBuildingNpcs.has(pendingNpc)) {
        this.squareMap.startNpcWalkToDoor(pendingNpc);
      }
    }
    this.playTone(392, 0.055, 0.04);
    this.emitSnapshot(true);
  }

  public setShopTab(tab: ShopTab): void {
    if (tab === 'sell' && !SHOPS_CATALOG[this.activeShopId].supportsSellTab) return;
    if (tab === 'upgrades' && this.activeShopId !== 'forge') return;
    if (this.shopTab === tab) return;
    this.shopTab = tab;
    this.shopSelectedIndex = 0;
    this.playTone(tab === 'buy' ? 523.25 : tab === 'upgrades' ? 587.33 : 466.16, 0.05, 0.04);
    this.emitSnapshot(true);
  }

  public selectShopIndex(index: number): void {
    const count = this.getShopListLength();
    if (count <= 0) {
      this.shopSelectedIndex = 0;
      return;
    }
    const clamped = ((index % count) + count) % count;
    if (clamped === this.shopSelectedIndex) return;
    this.shopSelectedIndex = clamped;
    this.playTone(440 + clamped * 22, 0.035, 0.03);
    this.emitSnapshot(true);
  }

  private getSellableSlotIndices(): number[] {
    const indices: number[] = [];
    for (let i = 0; i < this.farming.inventory.length; i++) {
      const slot = this.farming.inventory[i];
      if (slot.id && slot.quantity && slot.quantity > 0) {
        const def = ITEM_CATALOG[slot.id];
        if (isSellableGoodsKind(def.kind)) {
          indices.push(i);
        }
      }
    }
    return indices;
  }

  private getActiveShopOffers(): ShopOfferEntry[] {
    const base = [...SHOPS_CATALOG[this.activeShopId].offers];
    if (this.activeShopId === 'bakery' && this.eternalPactUnlocked) {
      base.push({
        offerId: 'bakery_eternal_pact_flower',
        kind: 'item',
        itemId: 'seed_eternal_pact_flower',
        price: 350,
      });
    }
    return base;
  }

  private getShopListLength(): number {
    if (this.shopTab === 'upgrades') return ALL_UPGRADABLE_TOOL_IDS.length;
    if (this.shopTab === 'repair') return this.getForgeRepairableItemIds().length;
    return this.shopTab === 'buy'
      ? this.getActiveShopOffers().length
      : this.getSellableSlotIndices().length;
  }

  public upgradeTool(toolId: UpgradableToolId): void {
    const curLevel = this.toolLevels[toolId];
    if (curLevel >= 6) return;
    const nextLevel = (curLevel + 1) as ToolLevel;
    const recipe = getToolUpgradeRecipe(toolId, nextLevel);
    if (!recipe) return;

    const lang = this.i18n.getLanguage();
    if (this.farming.gold < recipe.costGold) {
      this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return;
    }

    if (recipe.materialId && recipe.materialQty > 0) {
      if (this.farming.getItemCount(recipe.materialId) < recipe.materialQty) {
        this.pushToast(this.i18n.t('toolUpgradeMissingToast'), 'warning');
        this.playTone(190, 0.1, 0.055);
        return;
      }
    }
    if (recipe.secondaryMaterialId && recipe.secondaryMaterialQty) {
      if (this.farming.getItemCount(recipe.secondaryMaterialId) < recipe.secondaryMaterialQty) {
        this.pushToast(this.i18n.t('toolUpgradeMissingToast'), 'warning');
        this.playTone(190, 0.1, 0.055);
        return;
      }
    }

    if (recipe.materialId && recipe.materialQty > 0) {
      this.farming.consumeItemsById(recipe.materialId, recipe.materialQty);
    }
    if (recipe.secondaryMaterialId && recipe.secondaryMaterialQty) {
      this.farming.consumeItemsById(recipe.secondaryMaterialId, recipe.secondaryMaterialQty);
    }

    this.farming.gold -= recipe.costGold;
    this.toolLevels[toolId] = nextLevel;
    this.toolDurability[toolId] = getToolMaxDurability(nextLevel);
    if (toolId === 'watering_can') {
      this.farming.refillWateringCan(nextLevel);
    }
    const upgradedName = getToolDisplayName(
      toolId,
      nextLevel,
      lang,
      ITEM_CATALOG[toolId].names[lang]
    );
    this.pushToast(
      `${this.i18n.t('toolUpgradeSuccessToast')}: ${upgradedName} (Nv.${nextLevel})!`,
      'reward'
    );
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  public getUniversalItemDurability(itemId: ItemId): { current: number; max: number } {
    if (UPGRADABLE_TOOL_SET.has(itemId)) {
      const tid = itemId as UpgradableToolId;
      const max = getToolMaxDurability(this.toolLevels[tid]);
      const cur = Math.min(max, this.toolDurability[tid] ?? max);
      return { current: cur, max };
    }
    const max = getItemMaxDurability(itemId, 1);
    const cur =
      itemId in this.gearDurability
        ? Math.max(0, Math.min(max, this.gearDurability[itemId]))
        : max;
    return { current: cur, max };
  }

  private countOwnedCopiesOfItem(itemId: ItemId): number {
    let total = 0;
    for (const s of this.farming.inventory) {
      if (s.id === itemId) total += s.quantity ?? 1;
    }
    for (const s of this.farming.chest) {
      if (s.id === itemId) total += s.quantity ?? 1;
    }
    if (this.equipment.weapon === itemId) total += 1;
    if (this.equipment.helmet === itemId) total += 1;
    if (this.equipment.armor === itemId) total += 1;
    if (this.equipment.boots === itemId) total += 1;
    if (this.equipment.amulet === itemId) total += 1;
    return total;
  }

  private hasOwnedCopyOfItem(itemId: ItemId): boolean {
    return this.countOwnedCopiesOfItem(itemId) > 0;
  }

  private cleanupRemovedDurableItem(itemId: ItemId): void {
    if (!isDurableItem(itemId)) return;
    if (this.hasOwnedCopyOfItem(itemId)) return;
    if (UPGRADABLE_TOOL_SET.has(itemId)) {
      const tid = itemId as UpgradableToolId;
      this.toolDurability[tid] = getToolMaxDurability(this.toolLevels[tid]);
    } else {
      delete this.gearDurability[itemId];
    }
  }

  private ensureFreshDurabilityForNewItem(itemId: ItemId, hadCopyBefore: boolean): void {
    if (!isDurableItem(itemId) || hadCopyBefore) return;
    if (UPGRADABLE_TOOL_SET.has(itemId)) {
      const tid = itemId as UpgradableToolId;
      this.toolDurability[tid] = getToolMaxDurability(this.toolLevels[tid]);
    } else {
      this.gearDurability[itemId] = getItemMaxDurability(itemId, 1);
    }
  }

  private isUniversalItemBroken(itemId: ItemId): boolean {
    if (!isDurableItem(itemId)) return false;
    return this.getUniversalItemDurability(itemId).current <= 0;
  }

  private notifyBrokenUniversalItem(itemId: ItemId): void {
    const lang = this.i18n.getLanguage();
    const def = ITEM_CATALOG[itemId];
    const name = UPGRADABLE_TOOL_SET.has(itemId)
      ? getToolDisplayName(
          itemId,
          this.toolLevels[itemId as UpgradableToolId],
          lang,
          def?.names[lang] ?? itemId
        )
      : def?.names[lang] ?? itemId;
    this.pushToast(
      lang === 'pt-BR'
        ? `💥 ${name} quebrada — repare no ferreiro (Forja da Helena)!`
        : `💥 ${name} is broken — repair at the blacksmith (Helena's Forge)!`,
      'warning'
    );
    this.playTone(135, 0.11, 0.06);
  }

  private consumeUniversalDurability(itemId: ItemId, amount = 1): boolean {
    if (!isDurableItem(itemId)) return false;
    if (UPGRADABLE_TOOL_SET.has(itemId)) {
      return this.consumeToolDurability(itemId as UpgradableToolId, amount);
    }
    const { current, max } = this.getUniversalItemDurability(itemId);
    const next = Math.max(0, current - amount);
    this.gearDurability[itemId] = next;
    if (next === 0 && current > 0) {
      const lang = this.i18n.getLanguage();
      const name = ITEM_CATALOG[itemId]?.names[lang] ?? itemId;
      this.playToolBreakSfx();
      this.renderer.triggerCameraShake(2.8, 0.16);
      this.farming.spawnBurst(this.player.x, this.player.y - 12, '#FF4D4D', '#F2C94C', 12);
      this.pushToast(
        lang === 'pt-BR'
          ? `💥 ${name} quebrou (0/${max}) e perdeu os bônus! Conserte na Forja da Helena.`
          : `💥 ${name} broke (0/${max}) and lost all bonuses! Repair at Helena's Forge.`,
        'warning'
      );
      this.syncEquipmentStats();
      this.emitSnapshot(true);
    }
    return next === 0;
  }

  private wearEquippedDefenseGear(amount = 1): void {
    const pieces: Array<ItemId | null> = [
      this.equipment.helmet,
      this.equipment.armor,
      this.equipment.boots,
      this.equipment.amulet,
    ];
    for (const piece of pieces) {
      if (piece && isDurableItem(piece) && !this.isUniversalItemBroken(piece)) {
        this.consumeUniversalDurability(piece, amount);
      }
    }
  }

  public getForgeRepairableItemIds(): ItemId[] {
    const seen = new Set<ItemId>();
    const candidates: ItemId[] = [];
    for (const tid of ALL_UPGRADABLE_TOOL_IDS) {
      seen.add(tid);
      candidates.push(tid);
    }
    const eqIds: Array<ItemId | null> = [
      this.equipment.weapon,
      this.equipment.helmet,
      this.equipment.armor,
      this.equipment.boots,
      this.equipment.amulet,
    ];
    for (const id of eqIds) {
      if (id && isDurableItem(id) && !seen.has(id)) {
        seen.add(id);
        candidates.push(id);
      }
    }
    for (const slot of this.farming.inventory) {
      if (slot.id && isDurableItem(slot.id) && !seen.has(slot.id)) {
        seen.add(slot.id);
        candidates.push(slot.id);
      }
    }
    return candidates.filter((id) => {
      const { current, max } = this.getUniversalItemDurability(id);
      return current < max;
    });
  }

  public repairUniversalItem(itemId: ItemId): void {
    if (!isDurableItem(itemId)) return;
    const isUpgradable = UPGRADABLE_TOOL_SET.has(itemId);
    const toolLevel = isUpgradable ? this.toolLevels[itemId as UpgradableToolId] : 1;
    const { current, max } = this.getUniversalItemDurability(itemId);
    if (current >= max) return;

    const recipe = getItemRepairRecipe(itemId, current, max, toolLevel);
    if (!recipe) return;

    const lang = this.i18n.getLanguage();
    if (this.farming.gold < recipe.gold) {
      this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return;
    }
    const matOwned = this.farming.getItemCount(recipe.materialId);
    if (matOwned < recipe.materialQty) {
      const matName = ITEM_CATALOG[recipe.materialId]?.names[lang] ?? recipe.materialId;
      this.pushToast(
        lang === 'pt-BR'
          ? `Faltam materiais para consertar: ${recipe.materialQty}x ${matName}.`
          : `Missing repair material: ${recipe.materialQty}x ${matName}.`,
        'warning'
      );
      this.playTone(190, 0.1, 0.055);
      return;
    }
    if (recipe.secondaryMaterialId && recipe.secondaryMaterialQty) {
      const secOwned = this.farming.getItemCount(recipe.secondaryMaterialId);
      if (secOwned < recipe.secondaryMaterialQty) {
        const secName =
          ITEM_CATALOG[recipe.secondaryMaterialId]?.names[lang] ?? recipe.secondaryMaterialId;
        this.pushToast(
          lang === 'pt-BR'
            ? `Faltam materiais para consertar: ${recipe.secondaryMaterialQty}x ${secName}.`
            : `Missing repair material: ${recipe.secondaryMaterialQty}x ${secName}.`,
          'warning'
        );
        this.playTone(190, 0.1, 0.055);
        return;
      }
    }

    this.farming.gold -= recipe.gold;
    this.farming.consumeItemsById(recipe.materialId, recipe.materialQty);
    if (recipe.secondaryMaterialId && recipe.secondaryMaterialQty) {
      this.farming.consumeItemsById(recipe.secondaryMaterialId, recipe.secondaryMaterialQty);
    }
    if (isUpgradable) {
      this.toolDurability[itemId as UpgradableToolId] = max;
    } else {
      this.gearDurability[itemId] = max;
    }
    this.syncEquipmentStats();
    const def = ITEM_CATALOG[itemId];
    const displayName = isUpgradable
      ? getToolDisplayName(itemId, toolLevel, lang, def.names[lang])
      : def.names[lang];
    const matName = ITEM_CATALOG[recipe.materialId]?.names[lang] ?? recipe.materialId;
    const secSuffix =
      recipe.secondaryMaterialId && recipe.secondaryMaterialQty
        ? ` + ${recipe.secondaryMaterialQty}x ${
            ITEM_CATALOG[recipe.secondaryMaterialId]?.names[lang] ?? recipe.secondaryMaterialId
          }`
        : '';
    this.pushToast(
      lang === 'pt-BR'
        ? `🔧 ${displayName} restaurado(a) para 100% (${max}/${max}) por ${recipe.gold}g + ${recipe.materialQty}x ${matName}${secSuffix}!`
        : `🔧 ${displayName} restored to 100% (${max}/${max}) for ${recipe.gold}g + ${recipe.materialQty}x ${matName}${secSuffix}!`,
      'reward'
    );
    this.audio.playCoins();
    this.emitSnapshot(true);
  }

  public repairTool(toolId: UpgradableToolId): void {
    this.repairUniversalItem(toolId);
  }

  public repairAllTools(): void {
    let repairedCount = 0;
    for (const toolId of ALL_UPGRADABLE_TOOL_IDS) {
      const level = this.toolLevels[toolId];
      const maxDur = getToolMaxDurability(level);
      const curDur = this.toolDurability[toolId] ?? maxDur;
      if (curDur >= maxDur) continue;
      const recipe = getItemRepairRecipe(toolId, curDur, maxDur, level);
      if (!recipe) continue;
      const hasSecondary =
        !recipe.secondaryMaterialId ||
        !recipe.secondaryMaterialQty ||
        this.farming.getItemCount(recipe.secondaryMaterialId) >= recipe.secondaryMaterialQty;
      if (
        this.farming.gold >= recipe.gold &&
        this.farming.getItemCount(recipe.materialId) >= recipe.materialQty &&
        hasSecondary
      ) {
        this.farming.gold -= recipe.gold;
        this.farming.consumeItemsById(recipe.materialId, recipe.materialQty);
        if (recipe.secondaryMaterialId && recipe.secondaryMaterialQty) {
          this.farming.consumeItemsById(recipe.secondaryMaterialId, recipe.secondaryMaterialQty);
        }
        this.toolDurability[toolId] = maxDur;
        repairedCount += 1;
      }
    }
    const lang = this.i18n.getLanguage();
    if (repairedCount === 0) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Verifique se possui Ouro + materiais originais na mochila (ou abra a aba Consertar Equipamentos).'
          : 'Check that you have enough Gold + original materials in your bag (or open the Repair Gear tab).',
        'warning'
      );
      this.playTone(190, 0.1, 0.055);
      return;
    }
    this.pushToast(
      lang === 'pt-BR'
        ? `🔧 ${repairedCount} ferramenta(s) restaurada(s) a 100% na Bigorna!`
        : `🔧 ${repairedCount} tool(s) restored to 100% on the Anvil!`,
      'reward'
    );
    this.audio.playCoins();
    this.emitSnapshot(true);
  }

  private isToolBroken(toolId: UpgradableToolId): boolean {
    const cur = this.toolDurability[toolId] ?? getToolMaxDurability(this.toolLevels[toolId]);
    return cur <= 0;
  }

  private playToolBreakSfx(): void {
    this.playTone(150, 0.09, 0.075);
    setTimeout(() => this.playTone(95, 0.14, 0.08), 55);
    setTimeout(() => this.playTone(68, 0.16, 0.065), 120);
  }

  private playMetallicRicochetSfx(): void {
    this.playTone(980, 0.06, 0.055);
    setTimeout(() => this.playTone(1440, 0.09, 0.045), 38);
    setTimeout(() => this.playTone(640, 0.08, 0.03), 85);
  }

  private notifyBrokenTool(toolId: UpgradableToolId): void {
    this.notifyBrokenUniversalItem(toolId);
  }

  private consumeToolDurability(toolId: UpgradableToolId, amount = 1): boolean {
    const cur = this.toolDurability[toolId] ?? getToolMaxDurability(this.toolLevels[toolId]);
    const next = Math.max(0, cur - amount);
    this.toolDurability[toolId] = next;
    if (next === 0 && cur > 0) {
      const lang = this.i18n.getLanguage();
      const name = getToolDisplayName(
        toolId,
        this.toolLevels[toolId],
        lang,
        ITEM_CATALOG[toolId].names[lang]
      );
      this.playToolBreakSfx();
      this.renderer.triggerCameraShake(3.2, 0.18);
      this.farming.spawnBurst(this.player.x, this.player.y - 12, '#FF4D4D', '#F2C94C', 14);
      // Keep broken item in backpack at 0 durability so it can be repaired at Helena's Forge!
      this.pushToast(
        lang === 'pt-BR'
          ? `💥 ${name} quebrou (0 durabilidade)! Permanece na mochila — conserte na Forja da Helena.`
          : `💥 ${name} broke (0 durability)! Kept in backpack — repair it at Helena's Forge.`,
        'warning'
      );
      this.syncEquipmentStats();
      this.emitSnapshot(true);
    }
    return next === 0;
  }

  public swapInventorySlots(idxA: number, idxB: number): void {
    if (this.farming.swapInventorySlots(idxA, idxB)) {
      if (idxA === this.farming.selectedSlot || idxB === this.farming.selectedSlot) {
        this.player.cancelAction();
        this.mines.activeSlash = null;
      }
      this.audio.playUiClick(1.05);
      this.emitSnapshot(true);
    }
  }

  public discardInventorySlot(index: number): void {
    const res = this.farming.discardInventorySlot(index);
    if (!res) return;
    this.cleanupRemovedDurableItem(res.id);
    const lang = this.i18n.getLanguage();
    const label = ITEM_CATALOG[res.id]?.names[lang] ?? res.id;
    this.pushToast(
      lang === 'pt-BR'
        ? `🗑️ Descartado: ${res.quantity}x ${label}`
        : `🗑️ Discarded: ${res.quantity}x ${label}`,
      'affinity'
    );
    this.audio.playUiClick(0.8);
    this.emitSnapshot(true);
  }

  public clearBackpackKeepingHotbar(): void {
    const removedCandidates = new Set<ItemId>();
    for (let i = HOTBAR_SIZE; i < this.farming.inventory.length; i++) {
      const slot = this.farming.inventory[i];
      if (slot.id && slot.kind !== 'tool' && isDurableItem(slot.id)) {
        removedCandidates.add(slot.id);
      }
    }
    const cleared = this.farming.clearBackpackKeepingHotbar();
    const lang = this.i18n.getLanguage();
    if (cleared <= 0) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'A Mochila já está limpa (Barra Rápida 1–6 protegida).'
          : 'Backpack is already clear (Quick Hotbar 1–6 protected).',
        'affinity'
      );
      return;
    }
    for (const id of removedCandidates) {
      this.cleanupRemovedDurableItem(id);
    }
    this.pushToast(
      lang === 'pt-BR'
        ? `🧹 Mochila limpa (${cleared} espaços liberados · Barra Rápida 1–6 preservada)!`
        : `🧹 Backpack cleared (${cleared} slots freed · Quick Hotbar 1–6 protected)!`,
      'reward'
    );
    this.audio.playUiClick(0.9);
    this.emitSnapshot(true);
  }

  public closeShippingBox(): void {
    if (!this.shippingBoxOpen) return;
    this.shippingBoxOpen = false;
    this.audio.playUiClick(0.85);
    this.emitSnapshot(true);
  }

  public shipInventorySlot(slotIndex: number, quantity: number): void {
    const cardSellMult = 1 + getCardMilestoneBonuses(this.cards.getCount().unlocked).sellBonusPct / 100;
    const bonusMult =
      (this.cards.isUnlocked(2) ? 1.2 : 1) *
      cardSellMult *
      ((this.buildingLevels.house ?? 1) >= 3 ? 1.15 : 1) *
      ((this.buildingLevels.village_shops ?? 1) >= 3 ? 1.15 : 1) *
      (this.completedValleyProjects.has('mist_seal_lighthouse') ? 1.2 : 1);
    const res = this.farming.shipFromInventorySlot(slotIndex, quantity, bonusMult);
    if (!res) return;
    this.cleanupRemovedDurableItem(res.itemId);
    this.audio.playCoins();
    this.emitSnapshot(true);
  }

  public unshipInventoryItem(itemId: ItemId, quantity: number): void {
    const ok = this.farming.unshipQueuedItem(itemId, quantity);
    if (!ok) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR' ? 'Mochila cheia para devolver item.' : 'Backpack full to retrieve item.',
        'warning'
      );
      this.playTone(190, 0.08, 0.045);
      return;
    }
    this.audio.playUiClick(1.0);
    this.emitSnapshot(true);
  }

  // ================= STAGE 3B: MASTER TOOLS, AUTOMATION MACHINES & MOSS GOLEMS =================

  public toggleChargedToolMode(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.chargedToolMode = !this.chargedToolMode;
    const lang = this.i18n.getLanguage();
    this.pushToast(
      this.chargedToolMode
        ? lang === 'pt-BR'
          ? 'Modo Carregado ATIVADO (área 3×1 / 3×3 para Enxada e Regador melhorados!)'
          : 'Charged Tool Mode ON (3×1 / 3×3 area for upgraded Hoe & Watering Can!)'
        : lang === 'pt-BR'
        ? 'Modo Carregado DESATIVADO (1 tile por uso)'
        : 'Charged Tool Mode OFF (single tile)',
      'affinity'
    );
    this.playTone(this.chargedToolMode ? 659.25 : 440, 0.06, 0.045);
    this.emitSnapshot(true);
  }

  public craftMachineRecipe(recipeId: string): void {
    const recipe = MACHINE_CRAFT_RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    const lang = this.i18n.getLanguage();
    for (const ing of recipe.ingredients) {
      if (this.farming.getItemCount(ing.itemId) < ing.quantity) {
        this.pushToast(
          lang === 'pt-BR'
            ? 'Materiais insuficientes para fabricar esta máquina!'
            : 'Not enough materials to craft this machine!',
          'warning'
        );
        this.playTone(190, 0.09, 0.05);
        return;
      }
    }
    const hadCopyBefore = this.hasOwnedCopyOfItem(recipe.outputItemId);
    if (!this.farming.addItemToInventory(recipe.outputItemId, 1)) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(190, 0.09, 0.05);
      return;
    }
    this.ensureFreshDurabilityForNewItem(recipe.outputItemId, hadCopyBefore);
    for (const ing of recipe.ingredients) {
      this.farming.consumeItemsById(ing.itemId, ing.quantity);
    }
    this.grantSkillXp('farming', 14);
    this.pushToast(
      lang === 'pt-BR'
        ? `Fabricado: ${recipe.names['pt-BR']}! Equipe na barra e use [X]/[Espaço] na Fazenda.`
        : `Crafted: ${recipe.names.en}! Equip on hotbar and press [X]/[Space] on the Farm.`,
      'reward'
    );
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  public openAwakenGolemModal(): void {
    this.golemModalMode = 'awaken';
    this.golemModalTargetId = null;
    this.playTone(523.25, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  public openConfigureGolemModal(golemId: string): void {
    this.golemModalMode = 'configure';
    this.golemModalTargetId = golemId;
    this.playTone(523.25, 0.06, 0.045);
    this.emitSnapshot(true);
  }

  public closeGolemModal(): void {
    if (!this.golemModalMode) return;
    this.golemModalMode = null;
    this.golemModalTargetId = null;
    this.playTone(380, 0.05, 0.035);
    this.emitSnapshot(true);
  }

  public awakenMossGolem(): void {
    const lang = this.i18n.getLanguage();
    const check = this.automation.canAwakenGolem(this.farming);
    if (!check.ok) {
      this.pushToast(
        check.reason === 'max'
          ? lang === 'pt-BR'
            ? 'Você já despertou o máximo de 2 Golens de Musgo ativos!'
            : 'You already have the maximum of 2 active Moss Golems!'
          : lang === 'pt-BR'
          ? 'Faltam materiais (3× Cristal da Bruma, 10× Madeira e 10× Pedra)!'
          : 'Missing materials (3× Mist Crystal, 10× Wood, and 10× Stone)!',
        'warning'
      );
      this.playTone(190, 0.09, 0.05);
      return;
    }
    const golem = this.automation.awakenGolem(this.farming, lang);
    if (!golem) return;
    this.golemModalMode = null;
    this.golemModalTargetId = null;
    this.grantSkillXp('botany', 25);
    this.pushToast(
      lang === 'pt-BR'
        ? `🌿 ${golem.name} despertou! Ele já está trabalhando na sua Fazenda!`
        : `🌿 ${golem.name} awakened! It is already working on your Farm!`,
      'reward'
    );
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  public setMossGolemTask(golemId: string, task: MossGolemTask): void {
    if (!this.automation.setGolemTask(golemId, task)) return;
    const lang = this.i18n.getLanguage();
    const taskLabel =
      task === 'water'
        ? lang === 'pt-BR'
          ? 'Regar Plantações'
          : 'Water Crops'
        : task === 'harvest'
        ? lang === 'pt-BR'
          ? 'Colher Maduros (Baú)'
          : 'Harvest Mature Crops'
        : lang === 'pt-BR'
        ? 'Coletar Produtos Animais'
        : 'Collect Animal Products';
    this.pushToast(
      lang === 'pt-BR' ? `Golem configurado: ${taskLabel}!` : `Golem assigned: ${taskLabel}!`,
      'reward'
    );
    this.golemModalMode = null;
    this.golemModalTargetId = null;
    this.playTone(659.25, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  public openPlacedMachineModal(machineId: string): void {
    this.activePlacedMachineId = machineId;
    this.playTone(493.88, 0.06, 0.04);
    this.emitSnapshot(true);
  }

  public closePlacedMachineModal(): void {
    if (!this.activePlacedMachineId) return;
    this.activePlacedMachineId = null;
    this.playTone(380, 0.05, 0.035);
    this.emitSnapshot(true);
  }

  public pickupPlacedMachine(machineId: string): void {
    const lang = this.i18n.getLanguage();
    const res = this.automation.pickupMachine(machineId, this.farming);
    if (!res.pickedUp) {
      if (res.inventoryFull) {
        this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      } else {
        this.pushToast(
          lang === 'pt-BR'
            ? 'Colete o item pronto ou aguarde o processamento terminar antes de mover!'
            : 'Collect the finished product or wait until processing completes before moving!',
          'warning'
        );
      }
      this.playTone(190, 0.09, 0.05);
      return;
    }
    this.activePlacedMachineId = null;
    this.activeCookingCampfireId = null;
    this.activeCraftingMachineId = null;
    const title = res.kind ? getMachineKindTitle(res.kind, lang) : '';
    this.pushToast(
      lang === 'pt-BR'
        ? `📦 ${title} recolhida para a mochila! Posicione-a novamente onde preferir na Fazenda.`
        : `📦 ${title} picked up into your backpack! Place it anywhere else on your Farm.`,
      'reward'
    );
    this.playTone(523.25, 0.06, 0.04);
    this.emitSnapshot(true);
  }

  public pickupActiveCraftingStation(): void {
    if (!this.activeCraftingMachineId) return;
    const targetId = this.activeCraftingMachineId;
    this.craftingOpenStation = null;
    this.pickupPlacedMachine(targetId);
  }

  public pickupActiveCampfire(): void {
    if (!this.activeCookingCampfireId) return;
    const targetId = this.activeCookingCampfireId;
    this.cookingOpen = false;
    this.pickupPlacedMachine(targetId);
  }

  private interactPlacedFarmMachine(nearMachine: PlacedFarmMachine): void {
    const lang = this.i18n.getLanguage();
    const mx = nearMachine.col * WORLD.TILE_SIZE + 16;
    const my = nearMachine.row * WORLD.TILE_SIZE + 8;

    // 1. Outdoor Campfire: auto-extinguishes in rain, relights in clear weather, opens Campfire Cooking when lit
    if (nearMachine.kind === 'campfire') {
      const weather = this.timeManager.getWeather();
      const isRainingNow = weather === 'rain' || weather === 'storm';
      if (nearMachine.lit === false) {
        if (isRainingNow) {
          this.pushToast(
            lang === 'pt-BR'
              ? '🌧️ Está chovendo! Espere a chuva passar para reacender a fogueira.'
              : "🌧️ It's raining! Wait for the rain to clear before relighting the campfire.",
            'warning'
          );
          this.playTone(210, 0.08, 0.045);
          return;
        }
        this.automation.relightCampfire(nearMachine.id);
        this.farming.spawnBurst(mx, my, '#FF8C32', '#FFE07A', 16);
        this.pushToast(
          lang === 'pt-BR'
            ? '🔥 Fogueira reacendida! Aperte [E] novamente para cozinhar.'
            : '🔥 Campfire relit! Press [E] again to cook.',
          'reward'
        );
        this.playTone(523.25, 0.07, 0.045);
        this.emitSnapshot(true);
        return;
      }
      this.openFireplaceCooking('campfire', nearMachine.id);
      return;
    }

    // 2. Movable Crafting Stations (Stone Mill, Rustic Oven, Alchemy Bench, Smelting Furnace)
    const craftingStId = getCraftingStationIdForMachineKind(nearMachine.kind);
    if (craftingStId) {
      const stSnap = this.crafting.getStationSnapshot(craftingStId);
      if (stSnap.status === 'ready') {
        this.collectCraftingStation(craftingStId);
      } else {
        this.activeCraftingMachineId = nearMachine.id;
        this.openCraftingStation(craftingStId);
      }
      return;
    }

    // 3. Automation Machines (Ore Furnace, Cheese & Jam Press, Mead Barrel)
    if (nearMachine.status === 'ready') {
      const collected = this.automation.collectMachine(nearMachine.id, this.farming);
      if (collected.collected && collected.itemId) {
        const name = ITEM_CATALOG[collected.itemId].names[lang];
        this.farming.spawnBurst(mx, my, '#3FE0A0', '#D9B45B', 14);
        this.farming.spawnFloatingText(mx, my - 14, `+${collected.qty} ${name}`, '#3FE0A0');
        this.grantSkillXp('farming', 12);
        this.audio.playCoins();
        this.emitSnapshot(true);
      } else if (collected.inventoryFull) {
        this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
        this.playTone(190, 0.09, 0.05);
      }
    } else {
      this.openPlacedMachineModal(nearMachine.id);
    }
  }

  public startPlacedMachineRecipe(machineId: string, recipeId: string): void {
    const lang = this.i18n.getLanguage();
    const res = this.automation.startMachineRecipe(machineId, recipeId, this.farming);
    if (!res.started) {
      this.pushToast(
        lang === 'pt-BR'
          ? res.reason === 'busy'
            ? 'Esta máquina já está trabalhando!'
            : 'Ingredientes insuficientes na mochila!'
          : res.reason === 'busy'
          ? 'This machine is already running!'
          : 'Not enough ingredients in your backpack!',
        'warning'
      );
      this.playTone(190, 0.09, 0.05);
      return;
    }
    this.activePlacedMachineId = null;
    this.pushToast(
      lang === 'pt-BR'
        ? `Processando: ${res.recipe?.names['pt-BR'] ?? ''}!`
        : `Processing: ${res.recipe?.names.en ?? ''}!`,
      'reward'
    );
    this.playTone(587.33, 0.07, 0.05);
    this.emitSnapshot(true);
  }

  public buyShopEntry(index = this.shopSelectedIndex): void {
    const offer = this.getActiveShopOffers()[index];
    if (!offer) return;

    const lang = this.i18n.getLanguage();
    const discountRate = this.getCombinedShopDiscountRate();
    const finalPrice = Math.round(offer.price * (1 - discountRate));

    if (offer.kind === 'backpack_upgrade') {
      const targetTier = offer.backpackTierTarget ?? 2;
      if (this.farming.backpackTier >= targetTier) return;
      if (this.farming.gold < finalPrice) {
        this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
        this.playTone(190, 0.1, 0.055);
        return;
      }
      this.farming.gold -= finalPrice;
      this.farming.expandBackpack(targetTier);
      const slotsNow = this.farming.inventory.length;
      const toastMsg =
        lang === 'pt-BR'
          ? `Mochila expandida para ${slotsNow} espaços!`
          : `Backpack expanded to ${slotsNow} slots!`;
      this.pushToast(toastMsg, 'reward');
      this.playCardDiscoveryChime();
      this.emitSnapshot(true);
      return;
    }

    if (offer.kind === 'furniture' && offer.furnitureId) {
      if (this.ownedFurnitureIds.includes(offer.furnitureId)) return;
      if (this.farming.gold < finalPrice) {
        this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
        this.playTone(190, 0.1, 0.055);
        return;
      }
      this.farming.gold -= finalPrice;
      this.ownedFurnitureIds.push(offer.furnitureId);
      if (offer.furnitureId === 'wooden_crib') {
        this.relationships.installCrib();
      }
      this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, this.relationships.hasChild);
      const furnName = FURNITURE_CATALOG[offer.furnitureId].names[lang];
      this.pushToast(`${this.i18n.t('shopFurnitureBoughtToast')}: ${furnName}`, 'reward');
      this.playCardDiscoveryChime();
      this.emitSnapshot(true);
      return;
    }

    if (offer.kind === 'outfit' && offer.outfitId) {
      const alreadyOwned = this.ownedOutfitIds.includes(offer.outfitId);
      if (!alreadyOwned) {
        if (this.farming.gold < finalPrice) {
          this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
          this.playTone(190, 0.1, 0.055);
          return;
        }
        this.farming.gold -= finalPrice;
        this.ownedOutfitIds.push(offer.outfitId);
      }
      this.player.setAppearance({
        ...this.player.appearance,
        outfitId: offer.outfitId,
      });
      const outfitName = OUTFIT_CATALOG[offer.outfitId].names[lang];
      this.pushToast(`${this.i18n.t('shopOutfitEquippedToast')}: ${outfitName}`, 'reward');
      this.playTone(587.33, 0.07, 0.05);
      setTimeout(() => this.playTone(880, 0.09, 0.045), 65);
      this.emitSnapshot(true);
      return;
    }

    if (offer.kind === 'animal' && offer.animalSpecies) {
      if (offer.requiredBlueprint && !this.builtBlueprints.has(offer.requiredBlueprint)) {
        const bp = getBlueprintById(offer.requiredBlueprint);
        const needMsg = bp
          ? lang === 'pt-BR'
            ? `Construa a ${bp.names['pt-BR']} com o Engenheiro Marcos na Praça Central primeiro!`
            : `Build the ${bp.names.en} with Engineer Marcos in Town Square first!`
          : lang === 'pt-BR'
          ? 'Construa a estrutura necessária com o Engenheiro Marcos primeiro!'
          : 'Build the required structure with Engineer Marcos first!';
        this.pushToast(needMsg, 'warning');
        this.playTone(190, 0.1, 0.055);
        return;
      }
      if (this.farming.gold < finalPrice) {
        this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
        this.playTone(190, 0.1, 0.055);
        return;
      }
      this.farming.gold -= finalPrice;
      this.adoptedAnimals.push(offer.animalSpecies);
      this.farmMap.addAdoptedFarmAnimal(offer.animalSpecies);
      const animalLabel = offer.names?.[lang] ?? offer.animalSpecies;
      const adoptedMsg =
        lang === 'pt-BR'
          ? `${animalLabel} adotado e levado ao curral da Fazenda!`
          : `${animalLabel} adopted and settled in your Farm corral!`;
      this.pushToast(adoptedMsg, 'reward');
      this.playCardDiscoveryChime();
      this.emitSnapshot(true);
      return;
    }

    if (offer.kind === 'pet' && offer.petSpecies) {
      if (this.ownedPets.some((p) => p.species === offer.petSpecies)) {
        this.pushToast(
          lang === 'pt-BR'
            ? 'Você já adotou este companheiro na sua Fazenda!'
            : 'You have already adopted this companion on your Farm!',
          'warning'
        );
        this.playTone(190, 0.1, 0.055);
        return;
      }
      if (this.farming.gold < finalPrice) {
        this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
        this.playTone(190, 0.1, 0.055);
        return;
      }
      this.farming.gold -= finalPrice;
      const defaultPetNames: Record<PetSpecies, Record<Language, string>> = {
        cachorro: { 'pt-BR': 'Caramelo', en: 'Caramel' },
        gato: { 'pt-BR': 'Mingau', en: 'Misty' },
        papagaio: { 'pt-BR': 'Louro', en: 'Pip' },
      };
      const newPet: OwnedPetState = {
        id: `pet_${offer.petSpecies}_${Date.now()}`,
        species: offer.petSpecies,
        name: defaultPetNames[offer.petSpecies][lang],
        stage: 'baby',
        daysCared: 0,
        friendship: 0,
        caredToday: false,
        fedToday: false,
      };
      this.ownedPets.push(newPet);
      this.farmMap.syncOwnedPets(this.ownedPets);
      const petLabel = offer.names?.[lang] ?? newPet.name;
      this.pushToast(
        lang === 'pt-BR'
          ? `🐾 ${petLabel} (${newPet.name}) foi adotado e já está brincando na Fazenda! Cuide dele por 5 dias ou alcance 3 corações para vê-lo crescer.`
          : `🐾 ${petLabel} (${newPet.name}) was adopted and is now playing on your Farm! Care for them 5 days or reach 3 hearts to watch them grow.`,
        'reward'
      );
      this.playCardDiscoveryChime();
      this.emitSnapshot(true);
      return;
    }

    if (offer.kind === 'item' && offer.itemId) {
      if (offer.itemId === 'gym_lifting_belt') {
        if (this.characterStats.hasLiftingBelt) {
          this.pushToast(
            lang === 'pt-BR'
              ? 'Você já possui o Cinto de Levantamento (+8 kg de carga ativo)!'
              : 'You already own the Lifting Belt (+8 kg carry bonus active)!',
            'warning'
          );
          this.playTone(190, 0.08, 0.05);
          return;
        }
        if (this.farming.gold < finalPrice) {
          this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
          this.playTone(190, 0.1, 0.055);
          return;
        }
        this.farming.gold -= finalPrice;
        this.characterStats.hasLiftingBelt = true;
        const maxKg = this.getEffectiveMaxCarryWeightKg();
        this.pushToast(
          lang === 'pt-BR'
            ? `🏋️ Cinto de Levantamento equipado! +8 kg de capacidade (máx. ${maxKg.toFixed(0)} kg).`
            : `🏋️ Lifting Belt equipped! +8 kg carry capacity (max ${maxKg.toFixed(0)} kg).`,
          'reward'
        );
        this.audio.playCoins();
        this.playCardDiscoveryChime();
        this.emitSnapshot(true);
        return;
      }

      const hadCopyBefore = this.hasOwnedCopyOfItem(offer.itemId);
      const res = this.farming.buyShopItem(offer.itemId, finalPrice);
      if (res.bought) {
        this.ensureFreshDurabilityForNewItem(offer.itemId, hadCopyBefore);
        const gearToCosmeticMap: Partial<Record<ItemId, string>> = {
          gear_gothic_coat: 'traje_casaco_nobre_gotico',
          gear_crystal_armor: 'traje_armadura_cristal_bruma',
          gear_royal_gala: 'traje_real_gala',
          gear_witch_hat: 'acessorio_chapeu_bruxo',
          gear_winged_boots: 'acessorio_botas_aladas',
          gear_shadow_emerald_amulet: 'acessorio_amuleto_esmeralda_sombras',
          gear_shadow_blade: 'arma_adaga_sombras',
          gear_forest_bow: 'arma_arco_bosque',
          gear_solar_sword: 'arma_solar_antigo',
        };
        const unlockedCosmeticId = gearToCosmeticMap[offer.itemId];
        if (unlockedCosmeticId && !this.cosmetics.unlockedIds.includes(unlockedCosmeticId)) {
          this.cosmetics = {
            ...this.cosmetics,
            unlockedIds: [...this.cosmetics.unlockedIds, unlockedCosmeticId],
          };
        }
        const itemName = ITEM_CATALOG[offer.itemId].names[lang];
        // Buying forbidden contraband from the Shadow Merchant silently raises hidden Maldade (+8)
        if (this.activeShopId === 'sewer') {
          this.adjustMorality(8);
        }
        this.pushToast(`${this.i18n.t('shopBoughtToast')} ${itemName}`, 'reward');
        this.audio.playCoins();
        this.emitSnapshot(true);
      } else if (res.reason === 'no_gold') {
        this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
        this.playTone(190, 0.1, 0.055);
      } else if (res.reason === 'inventory_full') {
        this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
        this.playTone(190, 0.1, 0.055);
      }
    }
  }

  public sellShopEntry(listIndex = this.shopSelectedIndex, sellAll = false): void {
    const sellable = this.getSellableSlotIndices();
    const slotIndex = sellable[listIndex];
    if (slotIndex === undefined) return;

    const hasCard01 = this.cards.isUnlocked(1);
    const hasTiller = this.characterStats.hasProfession('farming_tiller');
    const hasArtisan = this.characterStats.hasProfession('farming_artisan');
    const hasFisher = this.characterStats.hasProfession('fishing_fisher');
    const res = this.farming.sellInventorySlotDirect(
      slotIndex,
      sellAll,
      hasCard01,
      hasTiller,
      hasArtisan,
      hasFisher
    );
    if (res.soldCount <= 0) return;
    if (res.itemId) {
      this.cleanupRemovedDurableItem(res.itemId);
    }

    // Dark path material bonus: +15% sell price at the Shadow Market when morality is dark (+15 or more)
    let totalGoldEarned = res.goldEarned;
    if (this.activeShopId === 'sewer' && this.morality >= 15) {
      const darkBonus = Math.max(1, Math.round(res.goldEarned * 0.15));
      this.farming.gold += darkBonus;
      totalGoldEarned += darkBonus;
    }

    const goldWord = this.i18n.t('goldLabel');
    this.pushToast(
      `${this.i18n.t('shopSoldToast')} +${totalGoldEarned} ${goldWord}`,
      'reward'
    );
    this.audio.playCoins();

    const remaining = this.getSellableSlotIndices().length;
    if (remaining === 0) {
      this.shopSelectedIndex = 0;
    } else if (this.shopSelectedIndex >= remaining) {
      this.shopSelectedIndex = remaining - 1;
    }
    this.emitSnapshot(true);
  }

  // ================= STAGE 07: CRAFTING BENCHES =================

  public openCraftingStation(stationId: CraftingStationId): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.craftingOpenStation = stationId;
    this.craftingSelectedIndex = 0;
    this.radialOpen = false;
    this.playTone(523.25, 0.065, 0.045);
    this.emitSnapshot(true);
  }

  public closeCraftingStation(): void {
    if (this.craftingOpenStation === null) return;
    this.craftingOpenStation = null;
    this.activeCraftingMachineId = null;
    this.playTone(392, 0.05, 0.04);
    this.emitSnapshot(true);
  }

  public selectCraftingRecipe(index: number): void {
    if (!this.craftingOpenStation) return;
    const recipes = getRecipesForStation(this.craftingOpenStation);
    if (recipes.length === 0) return;
    const clamped = ((index % recipes.length) + recipes.length) % recipes.length;
    if (clamped === this.craftingSelectedIndex) return;
    this.craftingSelectedIndex = clamped;
    this.playTone(440 + clamped * 28, 0.035, 0.03);
    this.emitSnapshot(true);
  }

  public startSelectedRecipe(explicitRecipeId?: string): void {
    if (!this.craftingOpenStation) return;
    const stationId = this.craftingOpenStation;
    const recipes = getRecipesForStation(stationId);
    const recipe = explicitRecipeId
      ? recipes.find((r) => r.id === explicitRecipeId)
      : recipes[this.craftingSelectedIndex];
    if (!recipe) return;

    const res = this.crafting.startRecipe(stationId, recipe.id, this.farming);
    if (!res.started) {
      const msg =
        res.reason === 'busy'
          ? this.i18n.t('craftingBusyTitle')
          : this.i18n.t('craftingMissingIngredients');
      this.pushToast(msg, 'warning');
      this.playTone(190, 0.09, 0.05);
      return;
    }

    const lang = this.i18n.getLanguage();
    const outName = ITEM_CATALOG[recipe.outputItemId].names[lang];
    this.pushToast(`${this.i18n.t('craftingStartedToast')}: ${outName}`, 'reward');

    if (recipe.reputationEffect) {
      const tycoonDelta = recipe.reputationEffect.tycoon ?? 0;
      if (tycoonDelta !== 0) {
        const appliedTycoon = this.relationships.addReputation('tycoon', tycoonDelta);
        if (appliedTycoon !== 0) {
          const sign = appliedTycoon > 0 ? '+' : '';
          this.pushToast(
            `${sign}${appliedTycoon} ${this.i18n.t('reputationTycoon')}`,
            'tycoon'
          );
        }
      }
      const benDelta = recipe.reputationEffect.benefactor ?? 0;
      if (benDelta !== 0) {
        const appliedBen = this.relationships.addReputation('benefactor', benDelta);
        if (appliedBen !== 0) {
          const sign = appliedBen > 0 ? '+' : '';
          this.pushToast(
            `${sign}${appliedBen} ${this.i18n.t('reputationBenefactor')}`,
            appliedBen > 0 ? 'benefactor' : 'warning'
          );
        }
      }
    }

    this.playTone(554.37, 0.07, 0.05);
    setTimeout(() => this.playTone(659.25, 0.08, 0.045), 65);
    this.craftingOpenStation = null;
    this.emitSnapshot(true);
  }

  public collectCraftingStation(stationId: CraftingStationId): void {
    const res = this.crafting.collectReady(stationId, this.farming);
    if (res.inventoryFull) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.09, 0.05);
      return;
    }
    if (!res.collected || !res.itemId) return;
    this.ensureFreshDurabilityForNewItem(
      res.itemId,
      this.countOwnedCopiesOfItem(res.itemId) > (res.quantity ?? 1)
    );

    const lang = this.i18n.getLanguage();
    const itemName = ITEM_CATALOG[res.itemId].names[lang];
    const zone = this.farmMap.craftingZones.find((z) => z.stationId === stationId);
    if (zone) {
      this.farming.spawnBurst(zone.x, zone.y - 18, '#D9B45B', '#3FE0A0', 14);
      this.farming.spawnFloatingText(
        zone.x,
        zone.y - 26,
        `+${res.quantity} ${itemName}`,
        '#D9B45B'
      );
    }
    this.pushToast(`${this.i18n.t('craftingCollectedToast')}: +${res.quantity} ${itemName}`, 'reward');
    this.grantSkillXp('farming', 12);
    this.craftCountForDex += 1;
    if (this.craftCountForDex % 2 === 1) {
      this.characterStats.addAttribute('dexterity', 1);
    }
    if (stationId === 'alchemy') {
      this.characterStats.addAttribute('wisdom', 1);
    }
    this.playTone(659.25, 0.07, 0.05);
    setTimeout(() => this.playTone(880, 0.1, 0.045), 65);
    this.emitSnapshot(true);
  }

  // ================= STAGE 07: CIVIC DECREES, JOBS & WORKS BOARD =================

  private getCurrentAbsoluteDay(): number {
    return this.timeManager.getSnapshot().totalDaysElapsed + 1;
  }

  public openCivicBoard(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.civic.ensureJobsUpToDate(this.getCurrentAbsoluteDay());
    this.civicBoardOpen = true;
    this.civicBoardTab = 'decrees';
    this.civicBoardSelectedIndex = 0;
    this.radialOpen = false;
    this.playTone(493.88, 0.065, 0.045);
    this.emitSnapshot(true);
  }

  public closeCivicBoard(): void {
    if (!this.civicBoardOpen) return;
    this.civicBoardOpen = false;
    this.playTone(392, 0.05, 0.04);
    this.emitSnapshot(true);
  }

  public setCivicBoardTab(tab: CivicBoardTab): void {
    if (this.civicBoardTab === tab) return;
    if (tab === 'jobs') {
      this.civic.ensureJobsUpToDate(this.getCurrentAbsoluteDay());
    }
    this.civicBoardTab = tab;
    this.civicBoardSelectedIndex = 0;
    const freq =
      tab === 'decrees' ? 523.25 : tab === 'jobs' ? 554.37 : tab === 'works' ? 587.33 : 659.25;
    this.playTone(freq, 0.05, 0.04);
    this.emitSnapshot(true);
  }

  public selectCivicBoardIndex(index: number): void {
    const count =
      this.civicBoardTab === 'decrees'
        ? ECONOMY_DATA.decrees.length
        : this.civicBoardTab === 'jobs'
        ? this.civic.getJobs().length
        : this.civicBoardTab === 'works'
        ? ECONOMY_DATA.civicWorks.length
        : VALLEY_RESTORATION_PROJECTS.length;
    if (count <= 0) return;
    const clamped = ((index % count) + count) % count;
    if (clamped === this.civicBoardSelectedIndex) return;
    this.civicBoardSelectedIndex = clamped;
    this.playTone(440 + clamped * 26, 0.035, 0.03);
    this.emitSnapshot(true);
  }

  // ================= PHASE 3D: 4 VALLEY RESTORATION PROJECTS, RIVER BOAT & 1000G =================

  public contributeValleyProjectSlot(projectId: ValleyProjectId, slotId?: string): void {
    const project = getValleyProjectById(projectId);
    if (!project) return;
    const lang = this.i18n.getLanguage();
    if (this.completedValleyProjects.has(projectId)) {
      this.pushToast(
        lang === 'pt-BR'
          ? `✅ "${project.titles['pt-BR']}" já foi concluído!`
          : `✅ "${project.titles.en}" is already completed!`,
        'reward'
      );
      return;
    }

    const progress = (this.valleyProjectProgress[projectId] ??= {});
    const targetReq = slotId
      ? project.requirements.find((r) => r.slotId === slotId)
      : project.requirements.find((r) => (progress[r.slotId] ?? 0) < r.requiredAmount);
    if (!targetReq) return;

    const already = progress[targetReq.slotId] ?? 0;
    const needed = Math.max(0, targetReq.requiredAmount - already);
    if (needed <= 0) return;

    let contributed = 0;
    if (targetReq.kind === 'gold') {
      const canPay = Math.min(needed, this.farming.gold);
      if (canPay <= 0) {
        this.pushToast(
          lang === 'pt-BR'
            ? 'Ouro insuficiente para contribuir nesta etapa do projeto.'
            : 'Not enough Gold to contribute to this project step.',
          'warning'
        );
        this.playTone(190, 0.09, 0.05);
        return;
      }
      this.farming.gold -= canPay;
      contributed = canPay;
    } else {
      const accepted = targetReq.acceptedItemIds ?? [];
      let remaining = needed;
      for (const itemId of accepted) {
        if (remaining <= 0) break;
        const owned = this.farming.getItemCount(itemId);
        if (owned > 0) {
          const take = Math.min(remaining, owned);
          this.farming.consumeItemsById(itemId, take);
          contributed += take;
          remaining -= take;
        }
      }
      if (contributed <= 0) {
        this.pushToast(
          lang === 'pt-BR'
            ? `Você ainda não possui ${targetReq.label['pt-BR']} na mochila.`
            : `You don't have ${targetReq.label.en} in your backpack yet.`,
          'warning'
        );
        this.playTone(190, 0.09, 0.05);
        return;
      }
    }

    progress[targetReq.slotId] = already + contributed;
    this.audio.playCoins();
    this.pushToast(
      lang === 'pt-BR'
        ? `📦 +${contributed} ${targetReq.label['pt-BR']} entregue em "${project.titles['pt-BR']}" (${progress[targetReq.slotId]}/${targetReq.requiredAmount})`
        : `📦 +${contributed} ${targetReq.label.en} delivered to "${project.titles.en}" (${progress[targetReq.slotId]}/${targetReq.requiredAmount})`,
      'reward'
    );

    if (isProjectFullyDelivered(project, progress)) {
      this.completeValleyProject(projectId);
    }
    this.emitSnapshot(true);
  }

  private completeValleyProject(projectId: ValleyProjectId): void {
    const project = getValleyProjectById(projectId);
    if (!project || this.completedValleyProjects.has(projectId)) return;
    this.completedValleyProjects.add(projectId);

    // Apply permanent world transformation!
    if (projectId === 'shipyard_river') {
      this.builtBlueprints.add('shipyard');
      this.buildingLevels.shipyard = Math.max(2, this.buildingLevels.shipyard ?? 0);
      this.farmMap.syncFarmBlueprints(this.builtBlueprints);
      this.boatState.unlocked = true;
    } else if (projectId === 'valley_bridges_roads') {
      this.unlockedExpansions = {
        capitalBridge: true,
        sanctuaryGate: true,
        mistIsland: true,
      };
      this.applyAllExpansionUnlocks();
    } else if (projectId === 'greenhouse_square') {
      this.builtBlueprints.add('well_silo');
      this.farmMap.syncFarmBlueprints(this.builtBlueprints);
    } else if (projectId === 'mist_seal_lighthouse') {
      this.relationships.addReputation('benefactor', 25);
    }

    this.triggerProjectCelebration(
      project.titles,
      project.villagerCelebrationQuote.speaker,
      project.villagerCelebrationQuote.text
    );
    this.refreshStoryAct();
    this.evaluateAllAchievements();
  }

  private triggerProjectCelebration(
    title: Record<Language, string>,
    speaker: Record<Language, string>,
    quote: Record<Language, string>
  ): void {
    this.celebrationBanner = {
      title,
      speaker,
      quote,
      timer: 7.5,
    };
    this.audio.playAchievement();
    // Spawn golden celebration fireworks around the player!
    const colors = ['#D9B45B', '#3FE0A0', '#FFE8A3', '#F28F6B', '#6EC6E6'];
    for (let burst = 0; burst < 3; burst++) {
      const bx = this.player.x + (burst - 1) * 58;
      const by = this.player.y - 46 - burst * 14;
      for (let i = 0; i < 18; i++) {
        const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.25;
        const speed = 38 + Math.random() * 68;
        this.celebrationFireworks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 22,
          color: colors[(i + burst) % colors.length],
          life: 1.4 + Math.random() * 0.7,
          maxLife: 2.1,
          size: 2.2 + Math.random() * 1.8,
        });
      }
    }
  }

  private evaluateAllAchievements(): void {
    const totalDays = this.timeManager.exportState().totalDaysElapsed;
    // 1. cinzaverde_restart (50G)
    if (this.prologueCompleted && totalDays >= 7) {
      this.unlockAchievement('cinzaverde_restart');
    }
    // 2. claw_master (100G)
    if (this.unlockedPlushieIds.size >= PLUSHIE_CATALOG.length) {
      this.unlockAchievement('claw_master');
    }
    // 3. master_angler (100G)
    const caughtUnique = FISH_SPECIES.filter(
      (f) => (this.fishingAlbum[f.id]?.caughtCount ?? 0) > 0
    ).length;
    if (caughtUnique >= FISH_SPECIES.length) {
      this.unlockAchievement('master_angler');
    }
    // 4. museum_guardian (100G)
    if (this.museumDonatedIds.size >= 9) {
      this.unlockAchievement('museum_guardian');
    }
    // 5. mine_depth_five (100G)
    if (this.mineFloor5Discovered) {
      this.unlockAchievement('mine_depth_five');
    }
    // 6. farm_architect (100G)
    const hasCoop = (this.buildingLevels.coop ?? 0) >= 2 || this.builtBlueprints.has('coop');
    const hasBarn = (this.buildingLevels.barn ?? 0) >= 2 || this.builtBlueprints.has('barn');
    const hasWellSilo =
      (this.buildingLevels.well_silo ?? 0) >= 2 || this.builtBlueprints.has('well_silo');
    const hasHouseUp =
      (this.buildingLevels.house ?? 1) >= 2 || this.builtBlueprints.has('house_upgrade');
    if (hasCoop && hasBarn && hasWellSilo && hasHouseUp) {
      this.unlockAchievement('farm_architect');
    }
    // 7. kitchen_master (75G)
    if (this.cookedRecipeIds.size >= FIREPLACE_RECIPES.length) {
      this.unlockAchievement('kitchen_master');
    }
    // 8. river_captain (75G)
    if (this.boatState.visitedWaterfall && this.boatState.visitedSea) {
      this.unlockAchievement('river_captain');
    }
    // 9. heart_of_cinzaverde (150G)
    if (this.completedValleyProjects.size >= VALLEY_RESTORATION_PROJECTS.length) {
      this.unlockAchievement('heart_of_cinzaverde');
    }
    // 10. true_home (150G)
    const maxHearts = this.relationships
      .getSnapshot()
      .npcs.reduce((best, n) => Math.max(best, n.hearts), 0);
    if (
      this.storyAct === 3 &&
      (this.relationships.hasChild || this.relationships.spouseId !== null || maxHearts >= 10)
    ) {
      this.unlockAchievement('true_home');
    }
  }

  private tryOpenWaterfallChest(): boolean {
    if (this.currentMap !== 'waterfall' || this.waterfallChestOpened) return false;
    const chest = this.map.waterfallChestZone;
    if (!chest) return false;
    if (Math.hypot(this.player.x - chest.x, this.player.y - chest.y) > chest.radius + 14) {
      return false;
    }
    this.waterfallChestOpened = true;
    this.farming.addItemToChestOrInventory('emerald_crystal', 2);
    this.farming.addItemToChestOrInventory('ancient_relic', 1);
    this.farming.gold += 350;
    this.farming.spawnBurst(chest.x, chest.y - 12, '#D9B45B', '#3FE0A0', 24);
    this.playCardDiscoveryChime();
    const lang = this.i18n.getLanguage();
    this.pushToast(
      lang === 'pt-BR'
        ? '💎 Baú Secreto da Cachoeira aberto! +2 Cristais Esmeralda, +1 Relíquia Antiga e +350G!'
        : '💎 Hidden Waterfall Chest opened! +2 Emerald Crystals, +1 Ancient Relic & +350G!',
      'reward'
    );
    this.emitSnapshot(true);
    return true;
  }

  private tryBoardOrSummonBoat(): boolean {
    if (this.boatState.mounted) return false;
    const isUnlocked =
      this.boatState.unlocked ||
      this.builtBlueprints.has('shipyard') ||
      this.completedValleyProjects.has('shipyard_river');
    if (!isUnlocked) {
      // If player stands right on a river boat pier, give helpful hint!
      const nearPierHint = this.map.boatPiers.find(
        (p) => Math.hypot(this.player.x - p.x, this.player.y - p.y) <= 58
      );
      if (nearPierHint) {
        const lang = this.i18n.getLanguage();
        this.pushToast(
          lang === 'pt-BR'
            ? '⛵ Restaure o Estaleiro do Rio no Quadro de Projetos da Prefeitura para desbloquear o Barco!'
            : '⛵ Restore the River Shipyard at the Town Hall Restoration Board to unlock the River Boat!',
          'warning'
        );
        this.playTone(210, 0.09, 0.05);
        return true;
      }
      return false;
    }
    this.boatState.unlocked = true;

    if (isInteriorMap(this.currentMap) || this.currentMap === 'mines' || this.currentMap === 'catacombs') {
      return false;
    }

    const nearMooredBoat =
      this.boatState.mapId === this.currentMap &&
      Math.hypot(this.player.x - this.boatState.x, this.player.y - this.boatState.y) <= 76;
    const nearPier = this.map.boatPiers.find(
      (p) => Math.hypot(this.player.x - p.x, this.player.y - p.y) <= 66
    );
    if (!nearMooredBoat && !nearPier) return false;

    if (this.player.isMountedOnHorse) {
      this.dismountHorse(true);
    }

    if (!nearMooredBoat && nearPier) {
      // Summon boat to this river pier cleanly
      this.boatState.mapId = this.currentMap as OutdoorMapId;
      this.boatState.x = nearPier.waterX;
      this.boatState.y = nearPier.waterY;
    }

    this.boatState.mounted = true;
    this.boatVx = 0;
    this.boatVy = 0;
    this.player.x = this.boatState.x;
    this.player.y = this.boatState.y;
    if (this.currentMap === 'waterfall') this.boatState.visitedWaterfall = true;
    if (this.currentMap === 'beach') this.boatState.visitedSea = true;
    this.farming.spawnBurst(this.boatState.x, this.boatState.y, '#6EC6E6', '#EFE4CE', 12);
    this.playTone(392, 0.08, 0.05);
    setTimeout(() => this.playTone(523.25, 0.09, 0.045), 65);
    this.evaluateAllAchievements();
    this.emitSnapshot(true);
    return true;
  }

  private findSafeLandNearBoat(): { x: number; y: number } | null {
    // 1. Prefer nearest wooden boat pier on current map!
    const nearPier = this.map.boatPiers
      .map((p) => ({ pier: p, dist: Math.hypot(this.boatState.x - p.waterX, this.boatState.y - p.waterY) }))
      .sort((a, b) => a.dist - b.dist)[0];
    if (nearPier && nearPier.dist <= 98) {
      return { x: nearPier.pier.landX, y: nearPier.pier.landY };
    }

    // 2. Otherwise scan nearby shallow dry land tiles around the moored boat
    const radii = [28, 42, 58, 74];
    const dirs = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
      [-0.7, -0.7],
      [0.7, -0.7],
      [-0.7, 0.7],
      [0.7, 0.7],
    ];
    for (const r of radii) {
      for (const [dx, dy] of dirs) {
        const tx = Math.max(24, Math.min(this.map.width - 24, this.boatState.x + dx * r));
        const ty = Math.max(24, Math.min(this.map.height - 24, this.boatState.y + dy * r));
        if (this.map.isWaterAt(tx, ty)) continue;
        const blocked = this.map.colliders.some(
          (c) => tx + 8 > c.x && tx - 8 < c.x + c.w && ty + 4 > c.y && ty - 8 < c.y + c.h
        );
        if (!blocked) {
          return { x: tx, y: ty };
        }
      }
    }
    return null;
  }

  private disembarkBoat(): void {
    if (!this.boatState.mounted) return;
    const land = this.findSafeLandNearBoat();
    if (!land) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? 'Aproxime o barco de um cais de madeira ou margem rasa para desembarcar!'
          : 'Steer close to a wooden pier or shallow bank to disembark safely!',
        'warning'
      );
      this.playTone(210, 0.08, 0.05);
      return;
    }
    this.boatState.mounted = false;
    this.boatVx = 0;
    this.boatVy = 0;
    // Boat stays safely moored at its exact coordinates & map!
    this.player.x = land.x;
    this.player.y = land.y;
    this.farming.spawnBurst(land.x, land.y - 8, '#D9B45B', '#6EC6E6', 10);
    this.playTone(440, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  private tryFishFromBoat(): boolean {
    if (!this.boatState.mounted) return false;
    const hasBasicRod = this.farming.getItemCount('fishing_rod_basic') > 0;
    const hasFiberRod = this.farming.getItemCount('fishing_rod_fiber') > 0;
    if (!hasBasicRod && !hasFiberRod) {
      this.pushToast(this.i18n.t('fishingNeedRodToast'), 'warning');
      this.playTone(210, 0.09, 0.05);
      return true;
    }
    const hasBait = this.farming.getItemCount('bait_mist') > 0;
    if (hasBait) {
      this.farming.consumeItemsById('bait_mist', 1);
    }
    const timeSnap = this.timeManager.getSnapshot();
    const isEveningOrNight =
      this.timeManager.isEveningFishWindow() || this.currentMap === 'waterfall';
    const isShadowDay = timeSnap.weekdayIndex === 6;
    const catchingCard10 =
      this.currentMap === 'beach' &&
      timeSnap.season === 'spring' &&
      !this.cards.isUnlocked(10) &&
      (this.timeManager.isEveningFishWindow() || isShadowDay);
    const biome: FishingBiome =
      this.currentMap === 'swamp'
        ? 'swamp'
        : this.currentMap === 'beach'
        ? 'ocean'
        : 'river';
    const currentHour = Math.floor(timeSnap.minutes / 60);
    this.fishingMouseHold = false;
    this.fishing.start({
      biome,
      hour: currentHour,
      season: timeSnap.season,
      weather: timeSnap.weather,
      // Phase 3D: Fishing directly from the River Boat grants +25% rare luck bonus!
      luckBonusPct: this.getFoodBuffPct('luck') + 25,
      dexterityLevel: this.characterStats.attributes.dexterity,
      hasFiberglassRod: hasFiberRod,
      hasFisherProfession: this.characterStats.hasProfession('fishing_fisher'),
      hasBait,
      isEveningOrNight,
      isShadowDay,
      isFoggy: timeSnap.weather === 'fog',
      catchingCard10,
    });
    this.farming.spawnBurst(this.boatState.x, this.boatState.y + 10, '#6EC6E6', '#D9B45B', 14);
    this.playTone(520, 0.08, 0.05);
    setTimeout(() => this.playTone(680, 0.09, 0.045), 65);
    this.emitSnapshot(true);
    return true;
  }

  private transitionBoatToRiverMap(
    targetMap: OutdoorMapId,
    targetX: number,
    targetY: number,
    facing: Direction
  ): void {
    this.switchActiveMap(targetMap);
    this.boatState.mapId = targetMap;
    this.boatState.x = targetX;
    this.boatState.y = targetY;
    this.boatState.facing = facing;
    this.boatVx *= 0.35;
    this.boatVy *= 0.35;
    this.player.x = targetX;
    this.player.y = targetY;
    this.player.facing = facing;
    if (targetMap === 'waterfall') this.boatState.visitedWaterfall = true;
    if (targetMap === 'beach') this.boatState.visitedSea = true;
    this.fadeAlpha = 0.55;
    this.evaluateAllAchievements();
    this.emitSnapshot(true);
  }

  private updateBoatSailing(dt: number, input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.harvestOrInteract) {
      this.disembarkBoat();
      return;
    }
    if (jp.useItem) {
      this.tryFishFromBoat();
      return;
    }

    const accel = 310;
    const drag = 3.1;
    const maxSpeed = 148;
    const ix = input.moveX;
    const iy = input.moveY;
    const mag = Math.hypot(ix, iy);
    if (mag > 0.12) {
      const nx = ix / Math.max(1, mag);
      const ny = iy / Math.max(1, mag);
      this.boatVx += nx * accel * dt;
      this.boatVy += ny * accel * dt;
      if (Math.abs(nx) >= Math.abs(ny)) {
        this.boatState.facing = nx >= 0 ? 'east' : 'west';
      } else {
        this.boatState.facing = ny >= 0 ? 'south' : 'north';
      }
      this.player.facing = this.boatState.facing;
    }

    const damp = Math.exp(-drag * dt);
    this.boatVx *= damp;
    this.boatVy *= damp;
    const spd = Math.hypot(this.boatVx, this.boatVy);
    if (spd > maxSpeed) {
      this.boatVx = (this.boatVx / spd) * maxSpeed;
      this.boatVy = (this.boatVy / spd) * maxSpeed;
    }

    const nextX = Math.max(18, Math.min(this.map.width - 18, this.boatState.x + this.boatVx * dt));
    const nextY = Math.max(18, Math.min(this.map.height - 18, this.boatState.y + this.boatVy * dt));

    // Move along water independently on X and Y for silky riverbank gliding
    if (this.map.isWaterAt(nextX, this.boatState.y)) {
      this.boatState.x = nextX;
    } else {
      this.boatVx *= -0.12;
    }
    if (this.map.isWaterAt(this.boatState.x, nextY)) {
      this.boatState.y = nextY;
    } else {
      this.boatVy *= -0.12;
    }

    this.player.x = this.boatState.x;
    this.player.y = this.boatState.y;

    // White foam wake particles behind stern
    if (spd > 18) {
      this.boatWakeAccum += dt;
      if (this.boatWakeAccum >= 0.075) {
        this.boatWakeAccum = 0;
        const backX =
          this.boatState.facing === 'east' ? -18 : this.boatState.facing === 'west' ? 18 : 0;
        const backY =
          this.boatState.facing === 'south' ? -14 : this.boatState.facing === 'north' ? 14 : 4;
        this.boatWakeParticles.push({
          x: this.boatState.x + backX + (Math.random() - 0.5) * 6,
          y: this.boatState.y + backY + (Math.random() - 0.5) * 5,
          life: 0.72,
          maxLife: 0.72,
          radius: 5 + Math.random() * 4,
        });
      }
    }

    // Seamless River Course Transitions (Waterfall <-> Woods <-> Farm/Square <-> Swamp <-> Sea/Beach)
    const T = WORLD.TILE_SIZE;
    const bx = this.boatState.x;
    const by = this.boatState.y;
    if (this.currentMap === 'farm') {
      if (bx >= this.map.width - 34) {
        this.transitionBoatToRiverMap('square', 44.5 * T, 25.5 * T, 'south');
      } else if (bx <= 34) {
        this.transitionBoatToRiverMap('woods', 42.5 * T, 27.5 * T, 'north');
      }
    } else if (this.currentMap === 'waterfall') {
      if (bx >= this.map.width - 34 || by >= this.map.height - 34) {
        this.transitionBoatToRiverMap('woods', 42.5 * T, 5.5 * T, 'south');
      }
    } else if (this.currentMap === 'woods') {
      if (by <= 2.4 * T) {
        this.transitionBoatToRiverMap('waterfall', 25.5 * T, 7.5 * T, 'west');
      } else if (by >= this.map.height - 2.4 * T) {
        this.transitionBoatToRiverMap('square', 44.5 * T, 3.2 * T, 'south');
      } else if (bx >= this.map.width - 30 && by >= 18 * T) {
        this.transitionBoatToRiverMap('farm', 2.6 * T, 32 * T, 'east');
      }
    } else if (this.currentMap === 'square') {
      if (by <= 2.2 * T) {
        this.transitionBoatToRiverMap('woods', 42.5 * T, 29.5 * T, 'north');
      } else if (by >= this.map.height - 2.2 * T) {
        this.transitionBoatToRiverMap('swamp', 7.5 * T, 3.2 * T, 'south');
      } else if (bx <= 3 * T && by >= 22 * T) {
        this.transitionBoatToRiverMap('farm', 45 * T, 32 * T, 'west');
      }
    } else if (this.currentMap === 'swamp') {
      if (by <= 2.2 * T) {
        this.transitionBoatToRiverMap('square', 44.5 * T, 30.5 * T, 'north');
      } else if (by >= this.map.height - 2.2 * T) {
        this.transitionBoatToRiverMap('beach', 43.5 * T, 4.2 * T, 'south');
      }
    } else if (this.currentMap === 'beach') {
      if (by <= 2.2 * T && bx >= 36 * T) {
        this.transitionBoatToRiverMap('swamp', 7.5 * T, 30.5 * T, 'north');
      }
    }
  }

  public deliverDecree(decreeId: DecreeId): void {
    const res = this.civic.deliverDecree(decreeId, this.farming, this.relationships);
    if (!res.delivered || !res.decree) {
      if (res.reason === 'missing_items') {
        this.pushToast(this.i18n.t('civicDecreeMissingItems'), 'warning');
      }
      this.playTone(190, 0.09, 0.05);
      return;
    }

    const d = res.decree;
    const sealsWord = this.i18n.t('civicSealsShort');
    const goldWord = this.i18n.t('goldLabel');
    this.pushToast(
      `${this.i18n.t('civicDecreeDeliveredToast')}: +${d.rewardGold} ${goldWord}, +${d.rewardSeals} ${sealsWord}`,
      'reward'
    );
    if (d.rewardBenefactor) {
      this.pushToast(
        `+${d.rewardBenefactor} ${this.i18n.t('reputationBenefactor')}`,
        'benefactor'
      );
    }
    this.characterStats.addAttribute('faith', 1);
    this.playTone(587.33, 0.075, 0.05);
    setTimeout(() => this.playTone(783.99, 0.1, 0.05), 70);
    this.emitSnapshot(true);
  }

  public acceptCivicJob(jobId: string): void {
    const lang = this.i18n.getLanguage();
    const res = this.civic.acceptJob(jobId);
    if (!res.accepted || !res.job) {
      this.playTone(220, 0.07, 0.04);
      return;
    }
    const npcName = NPC_CATALOG[res.job.npcId]?.names[lang] ?? res.job.npcId;
    const itemName = ITEM_CATALOG[res.job.itemId]?.names[lang] ?? res.job.itemId;
    this.pushToast(
      lang === 'pt-BR'
        ? `📋 Trabalho aceito! Entregue ${res.job.quantity}× ${itemName} para ${npcName} (+${res.job.rewardGold} Ouro).`
        : `📋 Job accepted! Deliver ${res.job.quantity}× ${itemName} to ${npcName} (+${res.job.rewardGold} Gold).`,
      'reward'
    );
    this.playTone(587.33, 0.065, 0.045);
    setTimeout(() => this.playTone(783.99, 0.08, 0.042), 65);
    this.emitSnapshot(true);
  }

  public deliverCivicJobForNpc(npcId: NpcId): void {
    const lang = this.i18n.getLanguage();
    const pending = this.civic.getAcceptedJobForNpc(npcId);
    if (!pending) return;

    const charismaMult = this.characterStats.getCharismaAffinityMultiplier();
    const res = this.civic.deliverJobToNpc(
      pending.id,
      this.farming,
      this.relationships,
      charismaMult
    );
    if (!res.delivered || !res.job) {
      if (res.reason === 'missing_items') {
        const itemName = ITEM_CATALOG[pending.itemId]?.names[lang] ?? pending.itemId;
        this.pushToast(
          lang === 'pt-BR'
            ? `Você ainda não tem ${pending.quantity}× ${itemName} na mochila.`
            : `You don’t have ${pending.quantity}× ${itemName} in your bag yet.`,
          'warning'
        );
      }
      this.playTone(190, 0.09, 0.05);
      return;
    }

    const job = res.job;
    const npcName = NPC_CATALOG[job.npcId]?.names[lang] ?? job.npcId;
    const affinityAwarded = res.affinityAwarded ?? job.affinityBonus;

    this.audio.playCoins();
    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#FBBF24', '#3FE0A0', 22);
    this.playTone(587.33, 0.075, 0.05);
    setTimeout(() => this.playTone(880, 0.11, 0.05), 75);

    this.pushToast(
      lang === 'pt-BR'
        ? `💰 Trabalho entregue para ${npcName}! +${job.rewardGold} Ouro · +${affinityAwarded} ♥ Afinidade`
        : `💰 Job delivered to ${npcName}! +${job.rewardGold} Gold · +${affinityAwarded} ♥ Affinity`,
      'reward'
    );

    // Show personalized thank-you dialogue from the villager
    this.dialogue.start(
      `civic_job_thanks_${job.id}`,
      {
        thanks: {
          id: 'thanks',
          speakerId: job.npcId,
          expression: 'happy',
          text: job.thankYouText,
          nextNodeId: null,
        },
      },
      'thanks',
      this.getDialogueCallbacks()
    );
    this.evaluateAllAchievements();
    this.emitSnapshot(true);
  }

  public buildCivicWork(workId: CivicWorkId): void {
    const res = this.civic.buildCivicWork(workId, this.farming, this.relationships);
    if (!res.built || !res.work) {
      if (res.reason === 'insufficient_resources') {
        this.pushToast(this.i18n.t('civicWorkNotEnoughResources'), 'warning');
      }
      this.playTone(190, 0.09, 0.05);
      return;
    }

    const work = res.work;
    this.squareMap.applyCivicWorks(
      this.civic.isWorkCompleted('work_bakery_restoration'),
      this.civic.isWorkCompleted('work_mist_distillery')
    );

    const lang = this.i18n.getLanguage();
    if (work.unlocksExpansion) {
      this.unlockedExpansions[work.unlocksExpansion] = true;
      this.applyAllExpansionUnlocks();
      this.farming.spawnBurst(this.player.x, this.player.y - 24, '#3FE0A0', '#D9B45B', 22);
      const unlockMsg =
        work.unlocksExpansion === 'capitalBridge'
          ? lang === 'pt-BR'
            ? '🌉 Taxa de Obra quitada! A barricada da Ponte Leste foi removida pela Prefeitura!'
            : '🌉 Public Works Tax paid! Town Hall removed the East Bridge barricade!'
          : work.unlocksExpansion === 'sanctuaryGate'
          ? lang === 'pt-BR'
            ? '⛩️ Taxa de Obra quitada! O Portão do Santuário na Floresta foi restaurado e liberado!'
            : '⛩️ Public Works Tax paid! The Forest Sanctuary Gate has been restored and cleared!'
          : lang === 'pt-BR'
          ? '⛵ Taxa de Obra quitada! O Cais da Ilha da Bruma foi liberado pela Prefeitura!'
          : '⛵ Public Works Tax paid! Town Hall cleared the Mist Island Dock!';
      this.pushToast(unlockMsg, 'reward');
    } else {
      this.pushToast(
        `${this.i18n.t('civicWorkBuiltToast')}: ${work.titles[lang]}`,
        work.path === 'benefactor' ? 'benefactor' : 'tycoon'
      );
    }
    if (work.reputationEffect.benefactor !== 0) {
      const sign = work.reputationEffect.benefactor > 0 ? '+' : '';
      this.pushToast(
        `${sign}${work.reputationEffect.benefactor} ${this.i18n.t('reputationBenefactor')}`,
        work.reputationEffect.benefactor > 0 ? 'benefactor' : 'warning'
      );
    }
    if (work.reputationEffect.tycoon !== 0) {
      const sign = work.reputationEffect.tycoon > 0 ? '+' : '';
      this.pushToast(
        `${sign}${work.reputationEffect.tycoon} ${this.i18n.t('reputationTycoon')}`,
        'tycoon'
      );
    }

    this.characterStats.addAttribute('faith', 1);
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  private advanceCraftingByClockDelta(beforeMinutes: number, afterMinutes: number): void {
    const delta = afterMinutes - beforeMinutes;
    if (delta <= 0) return;
    if (this.stewSpeedBuffMinutes > 0) {
      this.stewSpeedBuffMinutes = Math.max(0, this.stewSpeedBuffMinutes - delta);
    }
    if (this.charismaBuffMinutes > 0) {
      this.charismaBuffMinutes = Math.max(0, this.charismaBuffMinutes - delta);
    }
    if (this.coffeeSpeedBuffMinutes > 0) {
      this.coffeeSpeedBuffMinutes = Math.max(0, this.coffeeSpeedBuffMinutes - delta);
    }
    const newlyReady = this.crafting.advanceMinutes(delta);
    const newlyReadyMachines = this.automation.advanceMinutes(delta);
    if (newlyReady.length > 0 || newlyReadyMachines.length > 0) {
      const lang = this.i18n.getLanguage();
      const readyText = this.i18n.t('stationCollectPromptKeyboard').replace(/^\[E\]\s*/, '');
      for (const stationId of newlyReady) {
        const stationDef = getStationDef(stationId);
        this.pushToast(`${stationDef.names[lang]} · ${readyText}`, 'reward');
      }
      for (const machine of newlyReadyMachines) {
        this.pushToast(
          `${getMachineKindTitle(machine.kind, lang)} · ${
            lang === 'pt-BR' ? 'Pronto para coletar!' : 'Ready to collect!'
          }`,
          'reward'
        );
      }
      this.playTone(659.25, 0.07, 0.045);
      setTimeout(() => this.playTone(783.99, 0.09, 0.04), 70);
    }
  }

  // ================= HOTBAR & LEDGER =================

  public selectHotbarSlot(index: number): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    if (index === -1) {
      const emptyIdx = this.farming.inventory
        .slice(0, HOTBAR_SIZE)
        .findIndex((s) => s.id === null);
      const nextSlot = emptyIdx !== -1 ? emptyIdx : -1;
      this.farming.selectSlot(nextSlot);
      this.player.cancelAction();
      this.mines.activeSlash = null;
      this.playTone(392, 0.04, 0.03);
      this.emitSnapshot();
      return;
    }
    const clamped = ((index % HOTBAR_SIZE) + HOTBAR_SIZE) % HOTBAR_SIZE;
    if (this.farming.selectedSlot === clamped) {
      // Clicking the already-active occupied slot naturally puts the tool/weapon away (hands-free)
      if (this.farming.getEquippedSlot().id !== null) {
        const emptyIdx = this.farming.inventory
          .slice(0, HOTBAR_SIZE)
          .findIndex((s) => s.id === null);
        this.farming.selectSlot(emptyIdx !== -1 ? emptyIdx : -1);
        this.player.cancelAction();
        this.mines.activeSlash = null;
        this.playTone(392, 0.04, 0.03);
        this.emitSnapshot();
      }
      return;
    }
    this.farming.selectSlot(clamped);
    this.player.cancelAction();
    this.mines.activeSlash = null;
    this.playTone(460 + clamped * 24, 0.045, 0.035);
    this.emitSnapshot();
  }

  public toggleLedger(forceState?: boolean, targetTab?: LedgerTab): void {
    if (this.gameState !== 'PLAYING') return;
    if (
      this.pauseOpen ||
      this.elevatorModalOpen ||
      this.fishing.isActive() ||
      this.dialogue.isActive() ||
      this.shopOpen ||
      this.craftingOpenStation !== null ||
      this.civicBoardOpen ||
      this.npcActionMenu !== null ||
      this.sleepPromptOpen ||
      this.sleepFadePhase !== 'none' ||
      this.mapFadePhase !== 'none' ||
      this.cardLoreModalId !== null ||
      this.characterStats.getPendingProfessionSkill() !== null
    ) {
      return;
    }

    const next = forceState !== undefined ? forceState : !this.ledgerOpen;
    if (targetTab) {
      this.ledgerTab = targetTab;
    }
    if (next === this.ledgerOpen && !targetTab) return;

    this.ledgerOpen = next;
    if (next) {
      this.worldMapOpen = false;
      this.radialOpen = false;
    }
    this.playTone(next ? 587 : 415, 0.06, 0.045);
    this.emitSnapshot();
  }

  public toggleWorldMap(forceState?: boolean): void {
    if (this.gameState !== 'PLAYING') return;
    if (
      this.pauseOpen ||
      this.elevatorModalOpen ||
      this.fishing.isActive() ||
      this.dialogue.isActive() ||
      this.shopOpen ||
      this.craftingOpenStation !== null ||
      this.civicBoardOpen ||
      this.npcActionMenu !== null ||
      this.sleepPromptOpen ||
      this.sleepFadePhase !== 'none' ||
      this.mapFadePhase !== 'none' ||
      this.cardLoreModalId !== null ||
      this.characterStats.getPendingProfessionSkill() !== null
    ) {
      return;
    }
    const next = forceState !== undefined ? forceState : !this.worldMapOpen;
    if (next === this.worldMapOpen) return;
    this.worldMapOpen = next;
    if (next) {
      this.ledgerOpen = false;
      this.radialOpen = false;
    }
    this.playTone(next ? 554.37 : 415.3, 0.06, 0.045);
    this.emitSnapshot(true);
  }

  public closeWorldMap(): void {
    this.toggleWorldMap(false);
  }

  public toggleCalendar(forceState?: boolean): void {
    if (this.gameState !== 'PLAYING') return;
    if (
      !this.calendarOpen &&
      (this.pauseOpen ||
        this.elevatorModalOpen ||
        this.fishing.isActive() ||
        this.dialogue.isActive() ||
        this.shopOpen ||
        this.craftingOpenStation !== null ||
        this.civicBoardOpen ||
        this.npcActionMenu !== null ||
        this.sleepPromptOpen ||
        this.sleepFadePhase !== 'none' ||
        this.mapFadePhase !== 'none' ||
        this.cardLoreModalId !== null ||
        this.characterStats.getPendingProfessionSkill() !== null)
    ) {
      return;
    }
    const next = forceState !== undefined ? forceState : !this.calendarOpen;
    if (next === this.calendarOpen) return;
    this.calendarOpen = next;
    if (next) {
      this.ledgerOpen = false;
      this.worldMapOpen = false;
      this.radialOpen = false;
    }
    this.playTone(next ? 587.33 : 415.3, 0.06, 0.045);
    this.emitSnapshot(true);
  }

  public closeCalendar(): void {
    this.toggleCalendar(false);
  }

  public participateInCurrentFestival(partnerNpcId?: NpcId): void {
    const timeSnap = this.timeManager.getSnapshot();
    if (timeSnap.day !== FESTIVAL_DAY) return;
    const key = `${timeSnap.year}_${timeSnap.season}`;
    if (this.completedFestivalKeys.has(key)) return;

    this.completedFestivalKeys.add(key);
    this.calendarOpen = false;
    const lang = this.i18n.getLanguage();
    const callbacks = this.getDialogueCallbacks();

    if (timeSnap.season === 'spring') {
      this.farming.gold += 250;
      this.civic.civicSeals += 1;
      callbacks.onAffinityChange('clara', 60);
      callbacks.onAffinityChange('bartolomeu', 60);
      this.pushToast(
        lang === 'pt-BR'
          ? '🌸 Feira da Colheita celebrada! +250 Ouro & +1 Selo Cívico!'
          : '🌸 Harvest Fair celebrated! +250 Gold & +1 Civic Seal!',
        'reward'
      );
    } else if (timeSnap.season === 'summer') {
      this.farming.gold += 200;
      this.farming.restoreFullEnergy(20);
      callbacks.onAffinityChange('mateus', 60);
      callbacks.onAffinityChange('sofia', 60);
      this.pushToast(
        lang === 'pt-BR'
          ? '⛵ Regata das Lanternas! +200 Ouro & Energia Plena!'
          : '⛵ Lantern Regatta! +200 Gold & Full Energy!',
        'reward'
      );
    } else if (timeSnap.season === 'autumn') {
      this.farming.gold += 250;
      this.farming.addItemToInventory('potion_mist_clarity', 1);
      callbacks.onAffinityChange('vespera', 70);
      callbacks.onAffinityChange('tenorio', 70);
      this.pushToast(
        lang === 'pt-BR'
          ? '🏮 Noite das Lanternas da Bruma! +250 Ouro & Elixir da Bruma!'
          : '🏮 Night of Mist Lanterns! +250 Gold & Mist Clarity Elixir!',
        'reward'
      );
    } else {
      // Winter Gala Ball
      this.farming.gold += 300;
      callbacks.onAffinityChange('samira', 75);
      callbacks.onAffinityChange('valentin', 75);
      if (partnerNpcId) {
        this.relationships.addAffinity(partnerNpcId, 80);
        if (this.relationships.isLoveUnlocked(partnerNpcId)) {
          // Bonus Secret Love Points for dancing together at the Winter Mist Gala!
          this.relationships.addAffinity(partnerNpcId, 120);
        }
        const partnerName = NPC_CATALOG[partnerNpcId]?.names[lang] ?? partnerNpcId;
        this.pushToast(
          lang === 'pt-BR'
            ? `❄️ Baile de Gala com ${partnerName}! +300 Ouro & +Amor Secreto ♥`
            : `❄️ Gala Waltz with ${partnerName}! +300 Gold & +Secret Love ♥`,
          'affinity'
        );
      } else {
        this.pushToast(
          lang === 'pt-BR'
            ? '❄️ Baile de Gala da Névoa! +300 Ouro & Afinidade na cidade!'
            : '❄️ Mist Gala Ball! +300 Gold & Town-wide Friendship!',
          'reward'
        );
      }
    }

    this.audio.playAchievement();
    this.farming.spawnBurst(this.player.x, this.player.y - 16, '#D9B45B', '#3FE0A0', 22);
    const nodes = buildFestivalCelebrationDialogue(timeSnap.season, partnerNpcId);
    this.dialogue.start(`festival_${timeSnap.season}`, nodes, 'fest_1', callbacks);
    this.emitSnapshot(true);
  }

  public setLedgerTab(tab: LedgerTab): void {
    if (this.ledgerTab === tab) return;
    this.ledgerTab = tab;
    const freq =
      tab === 'inventory'
        ? 494
        : tab === 'character'
        ? 523
        : tab === 'map'
        ? 540
        : tab === 'cards'
        ? 554
        : tab === 'relationships'
        ? 587
        : 622;
    this.playTone(freq, 0.05, 0.04);
    this.emitSnapshot();
  }

  private cycleLedgerTab(delta: number): void {
    const idx = LEDGER_TABS_ORDER.indexOf(this.ledgerTab);
    const nextIdx = (idx + delta + LEDGER_TABS_ORDER.length) % LEDGER_TABS_ORDER.length;
    this.setLedgerTab(LEDGER_TABS_ORDER[nextIdx]);
  }

  public selectInventorySlot(index: number): void {
    const maxIdx = Math.max(0, this.farming.inventory.length - 1);
    const clamped = Math.max(0, Math.min(maxIdx, index));
    if (clamped === this.inventorySelectedIndex) return;
    this.inventorySelectedIndex = clamped;
    this.playTone(420 + clamped * 12, 0.038, 0.03);
    this.emitSnapshot();
  }

  public eatSelectedInventoryItem(index = this.inventorySelectedIndex): void {
    const eatenItemId = this.farming.inventory[index]?.id ?? null;
    if (eatenItemId === 'unlock_scroll') {
      this.useUnlockScrollFromSlot(index);
      return;
    }
    if (eatenItemId === 'pocao_tempo') {
      this.consumeTimeWarpPotion(index);
      return;
    }
    const cookedRecipe = eatenItemId ? getCookingRecipeByOutputItem(eatenItemId) : null;
    const hasHerbalist = this.characterStats.hasProfession('botany_herbalist');
    const needsHp = this.mines.hp < this.mines.maxHp;
    const isShadowPotion = eatenItemId === 'shadow_potion';
    const isProteinShake = eatenItemId === 'gym_protein_shake';
    const isExtraGymPass = eatenItemId === 'gym_extra_pass';
    const grantsBuffOrHp = Boolean(
      isShadowPotion ||
        isProteinShake ||
        isExtraGymPass ||
        cookedRecipe?.buffId ||
        (cookedRecipe?.hpRestore && needsHp)
    );
    const res = this.farming.eatFromSlot(index, hasHerbalist, needsHp || grantsBuffOrHp);
    if (res.ate) {
      this.energyWarningTimer = 0;
      const healAmount = isShadowPotion ? 50 : cookedRecipe?.hpRestore ?? res.restored;
      const hpHealed = needsHp ? this.mines.heal(healAmount) : 0;
      const label = this.i18n.t('energyRestoredToast');
      const hpSuffix = hpHealed > 0 ? ` · +${hpHealed} HP` : '';
      if (res.restored > 0 || hpHealed > 0) {
        this.farming.spawnFloatingText(
          this.player.x,
          this.player.y - 44,
          `+${res.restored} ${label}${hpSuffix}`,
          '#3FE0A0'
        );
      }
      if (isProteinShake) {
        this.characterStats.proteinShakeBuffActive = true;
        const lang = this.i18n.getLanguage();
        this.pushToast(
          lang === 'pt-BR'
            ? '🥤 Shake Proteico ativado: +100% XP de Força no próximo treino na Academia hoje!'
            : '🥤 Protein Shake active: +100% Strength XP on your next Gym workout today!',
          'reward'
        );
      } else if (isExtraGymPass) {
        this.characterStats.extraWorkoutsToday += 1;
        const lang = this.i18n.getLanguage();
        const maxToday = this.characterStats.getMaxWorkoutsPerDay();
        this.pushToast(
          lang === 'pt-BR'
            ? `🎟️ Passe de Treino Extra usado! Limite da Academia hoje: ${maxToday} treinos.`
            : `🎟️ Extra Training Pass redeemed! Today's Gym limit: ${maxToday} workouts.`,
          'reward'
        );
      } else if (isShadowPotion) {
        this.applyFoodBuff('speed', 25, 120, false);
        this.applyFoodBuff('damage', 25, 120, false);
        const lang = this.i18n.getLanguage();
        this.pushToast(
          lang === 'pt-BR'
            ? '🧪 Poção Sombria: +25% Velocidade & +25% Dano por 2 min!'
            : '🧪 Shadow Potion: +25% Speed & +25% Damage for 2 min!',
          'reward'
        );
      } else if (cookedRecipe?.buffId && cookedRecipe.buffDurationSec) {
        this.applyFoodBuff(
          cookedRecipe.buffId,
          cookedRecipe.buffValuePct ?? 0,
          cookedRecipe.buffDurationSec,
          Boolean(cookedRecipe.buffUntilSleep)
        );
        const lang = this.i18n.getLanguage();
        if (cookedRecipe.buffLabel) {
          this.pushToast(
            `${cookedRecipe.names[lang]}: ${cookedRecipe.buffLabel[lang]}!`,
            'reward'
          );
        }
      } else if (eatenItemId === 'food_fish_stew') {
        this.stewSpeedBuffMinutes = 180;
        this.pushToast(this.i18n.t('fireplaceSpeedBuffTag'), 'reward');
      } else if (eatenItemId === 'food_barley_cider') {
        this.charismaBuffMinutes = 180;
        const lang = this.i18n.getLanguage();
        this.pushToast(
          lang === 'pt-BR' ? 'Cidra de Cevada: +6 Carisma (3h)!' : 'Barley Cider: +6 Charisma (3h)!',
          'affinity'
        );
      } else if (eatenItemId === 'food_mist_cocktail') {
        this.charismaBuffMinutes = 180;
        const lang = this.i18n.getLanguage();
        this.pushToast(
          lang === 'pt-BR'
            ? 'Coquetel da Bruma: +6 Carisma (3h)!'
            : 'Mist Cocktail: +6 Charisma (3h)!',
          'affinity'
        );
      } else if (eatenItemId === 'food_mist_coffee') {
        this.coffeeSpeedBuffMinutes = 180;
        const lang = this.i18n.getLanguage();
        this.pushToast(
          lang === 'pt-BR' ? 'Café da Névoa: +25% Velocidade (3h)!' : 'Mist Coffee: +25% Speed (3h)!',
          'reward'
        );
      }
      this.playTone(587.33, 0.07, 0.05);
      setTimeout(() => this.playTone(739.99, 0.08, 0.045), 60);
      this.emitSnapshot(true);
    } else if (res.alreadyFull) {
      this.farming.spawnFloatingText(
        this.player.x,
        this.player.y - 44,
        this.i18n.t('energyFullToast'),
        '#D9B45B'
      );
      this.playTone(340, 0.05, 0.035);
    }
  }

  public equipSelectedInventoryItem(index = this.inventorySelectedIndex): void {
    const slot = this.farming.inventory[index];
    if (!slot || !slot.id) return;

    // Equippable Gear (Helmet, Armor, Boots, Weapon, Amulet): move out of Inventory into Equipment Loadout
    if (isEquippableGear(slot.id)) {
      const gearDef = getGearDef(slot.id);
      if (gearDef) {
        const gearId = slot.id;
        const prevEquipped = this.equipment[gearDef.slot];
        this.equipment[gearDef.slot] = gearId;

        if (prevEquipped) {
          const prevDef = ITEM_CATALOG[prevEquipped];
          slot.id = prevEquipped;
          slot.kind = prevDef.kind;
          slot.cropId = prevDef.cropId;
          slot.quantity = prevDef.kind === 'tool' ? null : 1;
        } else if (slot.quantity !== null && slot.quantity > 1) {
          slot.quantity -= 1;
        } else {
          slot.id = null;
          slot.kind = null;
          slot.cropId = undefined;
          slot.quantity = null;
        }

        this.syncEquipmentStats();
        const lang = this.i18n.getLanguage();
        this.pushToast(`${this.i18n.t('equipSuccessToast')}: ${ITEM_CATALOG[gearId].names[lang]}`, 'reward');
        this.playTone(587.33, 0.06, 0.048);
        setTimeout(() => this.playTone(783.99, 0.08, 0.04), 55);
        this.emitSnapshot(true);
        return;
      }
    }

    // Mouse & keyboard swap items strictly via drag-and-drop; keep gamepad fallback for controller users
    if (this.input.state.activeMode !== 'gamepad') return;

    const swapped = this.farming.equipOrSwapToActiveHotbar(index);
    if (swapped) {
      this.player.cancelAction();
      this.mines.activeSlash = null;
      this.playTone(523.25, 0.055, 0.045);
      this.emitSnapshot();
    }
  }

  public selectEquipSlot(slotIndex: number): void {
    const clamped =
      ((slotIndex % EQUIP_SLOT_ORDER.length) + EQUIP_SLOT_ORDER.length) % EQUIP_SLOT_ORDER.length;
    if (clamped === this.characterEquipSelectedIndex) return;
    this.characterEquipSelectedIndex = clamped;
    this.playTone(460 + clamped * 24, 0.038, 0.032);
    this.emitSnapshot();
  }

  public interactEquipmentSlot(slotIndex = this.characterEquipSelectedIndex): void {
    const clamped =
      ((slotIndex % EQUIP_SLOT_ORDER.length) + EQUIP_SLOT_ORDER.length) % EQUIP_SLOT_ORDER.length;
    this.characterEquipSelectedIndex = clamped;
    const slotId = EQUIP_SLOT_ORDER[clamped];
    const lang = this.i18n.getLanguage();

    if (slotId === 'outfit') {
      if (this.ownedOutfitIds.length <= 1) {
        this.playTone(320, 0.05, 0.035);
        return;
      }
      const curIdx = Math.max(
        0,
        this.ownedOutfitIds.indexOf(this.player.appearance.outfitId as OutfitId)
      );
      const nextOutfit = this.ownedOutfitIds[(curIdx + 1) % this.ownedOutfitIds.length];
      this.player.setAppearance({
        ...this.player.appearance,
        outfitId: nextOutfit,
      });
      this.pushToast(
        `${this.i18n.t('shopOutfitEquippedToast')}: ${OUTFIT_CATALOG[nextOutfit].names[lang]}`,
        'reward'
      );
      this.playTone(587.33, 0.06, 0.045);
      this.emitSnapshot(true);
      return;
    }

    const equippedId = this.equipment[slotId];
    if (!equippedId) return;

    const added = this.farming.addItemToInventory(equippedId, 1);
    if (!added) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(190, 0.09, 0.05);
      return;
    }

    this.equipment[slotId] = null;
    this.syncEquipmentStats();
    this.pushToast(
      `${this.i18n.t('unequipSuccessToast')}: ${ITEM_CATALOG[equippedId].names[lang]}`,
      'reward'
    );
    this.playTone(440, 0.06, 0.042);
    this.emitSnapshot(true);
  }

  public selectAlbumCard(index: number): void {
    const clamped = Math.max(0, Math.min(LEGEND_CARDS_CATALOG.length - 1, index));
    if (clamped === this.albumSelectedIndex) return;
    this.albumSelectedIndex = clamped;
    this.playTone(440 + clamped * 14, 0.04, 0.03);
    this.emitSnapshot();
  }

  public updateRadialPointer(normX: number, normY: number): void {
    if (!this.radialOpen) return;
    const dx = normX - 0.5;
    const dy = (normY - 0.5) * (SCREEN.HEIGHT / SCREEN.WIDTH);
    if (Math.hypot(dx, dy) < 0.035) return;

    const idx = this.angleToRadialSlice(Math.atan2(dy, dx));
    if (idx !== this.radialHoveredIndex) {
      this.radialHoveredIndex = idx;
      this.playTone(480 + idx * 28, 0.03, 0.025);
      this.emitSnapshot();
    }
  }

  public setRadialHoveredIndex(index: number): void {
    if (!this.radialOpen) return;
    const clamped = ((index % HOTBAR_SIZE) + HOTBAR_SIZE) % HOTBAR_SIZE;
    if (clamped === this.radialHoveredIndex) return;
    this.radialHoveredIndex = clamped;
    this.playTone(480 + clamped * 28, 0.03, 0.025);
    this.emitSnapshot();
  }

  private angleToRadialSlice(rad: number): number {
    const deg = (rad * 180) / Math.PI;
    const shifted = (deg + 120 + 360) % 360;
    return Math.floor(shifted / 60) % HOTBAR_SIZE;
  }

  public closeCardLoreModal(): void {
    if (this.cardLoreModalId === null) return;
    this.cardLoreModalId = null;
    this.playTone(440, 0.055, 0.04);
    this.emitSnapshot();
  }

  public setSleepFocus(choice: SleepPromptFocus): void {
    if (this.sleepFocus === choice) return;
    this.sleepFocus = choice;
    this.playTone(choice === 'yes' ? 494 : choice === 'crib' ? 587 : 415, 0.045, 0.035);
    this.emitSnapshot();
  }

  public cancelSleepPrompt(): void {
    if (!this.sleepPromptOpen) return;
    this.sleepPromptOpen = false;
    this.playTone(392, 0.05, 0.04);
    this.emitSnapshot();
  }

  private triggerClinicFaint(reason: ClinicFaintReason, areaLabel?: string): void {
    if (this.sleepFadePhase !== 'none') return;
    this.sleepPromptOpen = false;
    this.ledgerOpen = false;
    this.chestOpen = false;
    this.cookingOpen = false;
    this.shopOpen = false;
    this.salonOpen = false;
    this.activeMinigame = null;
    this.worldMapOpen = false;
    this.calendarOpen = false;
    this.pauseOpen = false;
    this.elevatorModalOpen = false;
    this.fishing.cancel();
    this.craftingOpenStation = null;
    this.civicBoardOpen = false;
    this.npcActionMenu = null;
    this.radialOpen = false;
    this.cardLoreModalId = null;
    this.player.standUpFromBench();
    this.player.cancelAction();
    this.player.isMoving = false;
    this.mines.restoreFullHp();

    const lang = this.i18n.getLanguage();
    this.pendingFaintReason = reason;
    this.pendingClinicFaint = true;
    this.pendingExhausted = true;
    this.faintHoldTimer = 0;

    if (reason === 'hp') {
      const place = areaLabel ?? (lang === 'pt-BR' ? 'em combate' : 'in combat');
      this.faintOverlayMessage =
        lang === 'pt-BR'
          ? `Você desmaiou ${place}! A Enfermeira Josélia e a equipe do Hospital resgataram você com segurança...`
          : `You collapsed ${place}! Nurse Josélia and the Hospital team safely rescued you...`;
    } else if (reason === 'energy') {
      this.faintOverlayMessage =
        lang === 'pt-BR'
          ? 'Sua energia zerou e você desmaiou de exaustão! Levando você para o Hospital de Cinzaverde...'
          : 'Your energy hit zero and you collapsed from exhaustion! Bringing you to Cinzaverde Hospital...';
    } else {
      this.faintOverlayMessage =
        lang === 'pt-BR'
          ? 'Você ficou acordado até tarde demais e desmaiou de cansaço! A equipe do Hospital resgatou você...'
          : 'You stayed up too late and collapsed from exhaustion! The Hospital team rescued you...';
    }

    this.sleepFadePhase = 'fading_out';
    this.playTone(170, 0.25, 0.06);
    this.emitSnapshot(true);
  }

  private checkEnergyCollapse(): boolean {
    if (this.farming.energy <= 0 && this.sleepFadePhase === 'none') {
      this.triggerClinicFaint('energy');
      return true;
    }
    return false;
  }

  public confirmSleep(exhausted = false): void {
    if (this.sleepFadePhase !== 'none') return;
    // Any faint/exhaustion ALWAYS wakes the player in the Hospital (interior_clinic), never in the farmhouse bed!
    if (exhausted) {
      this.triggerClinicFaint('midnight');
      return;
    }
    this.sleepPromptOpen = false;
    this.ledgerOpen = false;
    this.chestOpen = false;
    this.cookingOpen = false;
    this.shopOpen = false;
    this.salonOpen = false;
    this.activeMinigame = null;
    this.worldMapOpen = false;
    this.calendarOpen = false;
    this.pauseOpen = false;
    this.elevatorModalOpen = false;
    this.fishing.cancel();
    this.craftingOpenStation = null;
    this.civicBoardOpen = false;
    this.npcActionMenu = null;
    this.radialOpen = false;
    this.cardLoreModalId = null;
    this.pendingExhausted = false;
    this.pendingClinicFaint = false;
    this.faintHoldTimer = 0;
    this.faintOverlayMessage = null;
    this.player.standUpFromBench();
    this.player.cancelAction();
    this.player.isMoving = false;
    const snap = this.timeManager.getSnapshot();
    this.sleepFromDay = snap.day;
    this.sleepToDay = snap.day >= DAYS_PER_SEASON ? 1 : snap.day + 1;
    this.sleepCutsceneTimer = 0;
    this.sleepDayAdvanced = false;
    this.sleepFadePhase = 'night_fade_in';
    this.playTone(330, 0.14, 0.045);
    this.emitSnapshot(true);
  }

  private advanceWorldDaySystems(): number {
    this.timeManager.advanceDay();
    this.crafting.completeAllOvernight();
    this.automation.completeAllOvernight();
    this.farming.refillWateringCan(this.toolLevels.watering_can);
    const spouseBonus =
      this.relationships.spouseId !== null
        ? RELATIONSHIP_CONFIG.SPOUSE_MORNING_ENERGY_BONUS
        : 0;
    const shippedTodayCount = this.farming.shippedItemsLog.reduce(
      (sum, entry) => sum + entry.quantity,
      0
    );
    this.totalHarvestsSold += shippedTodayCount;
    const goodnessBonuses = this.getGoodnessPhysicalBonuses();
    this.farming.simulateNextDay(
      this.civic.getDailyPassiveGold(),
      spouseBonus + goodnessBonuses.sleepVigorBonus
    );
    // Periodically sprout farm weeds on open/adjacent crop tiles at dawn (never on brick roads)
    this.farming.spawnDailyFarmWeeds((c, r) => this.canTillFarmTileClean(c, r));
    // Reset Time-Warp Potion & pending uproot on morning dawn
    this.timeWarpRemainingSec = 0;
    this.timeWarpStacks = 0;
    this.pendingUprootTarget = null;
    this.refreshStoryAct();
    // Stage 3A: Dynamic Daily Weather morning automation
    const newWeather = this.timeManager.getWeather();
    this.morningRainWateredCount = 0;
    if (newWeather === 'rain' || newWeather === 'storm') {
      this.morningRainWateredCount = this.farming.waterAllFarmPlots();
    }
    this.beehiveDaysElapsed += 1;
    this.danceClassRewardsToday = 0;
    this.flagQuizAffinityEarnedToday = 0;
    this.relationships.resetDailyGifts();
    this.characterStats.resetDailyLimits();
    const jobsRefreshed = this.civic.ensureJobsUpToDate(this.getCurrentAbsoluteDay());
    if (jobsRefreshed) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? '📋 Novos trabalhos dos moradores foram afixados no Mural de Decretos!'
          : '📋 New villager jobs have been posted on the Town Hall Notice Board!',
        'reward'
      );
    }
    this.graveyardMap.resetGraveyardNightSpawns();
    this.woodsMap.respawnWoodsForage();
    this.graveyardMap.respawnGraveyardForage();
    this.farmMap.respawnDailyFlowers();
    this.squareMap.respawnDailyFlowers();
    this.churchMap.respawnDailyFlowers();
    this.woodsMap.respawnDailyFlowers();
    this.beachMap.respawnDailyFlowers();
    this.graveyardMap.respawnDailyFlowers();
    this.waterfallMap.respawnDailyFlowers();
    this.swampMap.respawnDailyFlowers();
    this.quarryMap.respawnQuarryRocks();
    this.farmMap.respawnDailyTallGrass();
    this.woodsMap.respawnDailyTallGrass();
    this.farmMap.respawnDailyDigSpots();
    this.woodsMap.respawnDailyDigSpots();
    this.beachMap.respawnDailyDigSpots();
    this.farmMap.resetAnimalsDaily();
    this.churchMap.resetAnimalsDaily();
    this.woodsMap.resetAnimalsDaily();
    this.beachMap.resetAnimalsDaily();
    this.swampMap.resetAnimalsDaily();
    this.catacombsMap.respawnHostilesDaily();
    this.swampMap.respawnHostilesDaily();
    this.woodsMap.respawnWildlifeDaily();
    this.churchMap.respawnWildlifeDaily();
    this.beachMap.respawnWildlifeDaily();
    this.swampMap.respawnWildlifeDaily();
    this.evangelicalPrayedToday = false;
    this.ambientApparitions = [];
    this.valdirTantrumRetreatToday = false;
    this.pendingValdirTantrum = false;
    this.valdirTantrum = { active: false, phase: 'raise', cycle: 0, timer: 0 };
    this.valdirBubbleText = null;
    this.valdirBubbleDuration = 0;
    this.lastValdirRoutineMode = '';
    // Reset daily pet care flags & resolve Adult Pet passive morning perks
    this.pendingMorningPetToasts = [];
    const petLang = this.i18n.getLanguage();
    // Process strictly 1 Construction/Upgrade order from Engineer Marcos's Build Queue each morning at 06:00!
    if (this.constructionQueue.length > 0) {
      const completedOrder = this.constructionQueue.shift()!;
      this.buildingLevels[completedOrder.structureId] = completedOrder.targetLevel;
      const line = getBuildingUpgradeLine(completedOrder.structureId);
      if (completedOrder.structureId === 'house' && completedOrder.targetLevel >= 2) {
        this.builtBlueprints.add('house_upgrade');
        this.houseMap.setHouseUpgraded(true);
        this.farming.addMaxEnergy(completedOrder.targetLevel >= 3 ? 30 : 20);
        this.farming.energy = this.farming.maxEnergy;
      } else if (completedOrder.structureId === 'coop' && completedOrder.targetLevel >= 1) {
        this.builtBlueprints.add('coop');
      } else if (completedOrder.structureId === 'barn' && completedOrder.targetLevel >= 1) {
        this.builtBlueprints.add('barn');
      } else if (completedOrder.structureId === 'well_silo' && completedOrder.targetLevel >= 1) {
        this.builtBlueprints.add('well_silo');
      } else if (completedOrder.structureId === 'shipyard' && completedOrder.targetLevel >= 1) {
        this.builtBlueprints.add('shipyard');
        this.boatState.unlocked = true;
      } else if (completedOrder.structureId === 'farm_stone_road' && completedOrder.targetLevel >= 1) {
        this.builtBlueprints.add('farm_stone_road');
        this.farmMap.applyFarmStoneRoad(true);
        this.renderer.rebakeGround(this.farmMap);
      } else if (
        (completedOrder.structureId === 'clock_tower' ||
          completedOrder.structureId === 'civic_buildings') &&
        completedOrder.targetLevel >= 2
      ) {
        this.civic.civicSeals += 1;
      }
      this.syncAllConstructionSites();
      const structName = line?.names[petLang] ?? completedOrder.structureId;
      this.pendingMorningPetToasts.push(
        petLang === 'pt-BR'
          ? `🏗️ Obra concluída às 06:00: ${structName} (Nv.${completedOrder.targetLevel}) já está pronta no mapa!`
          : `🏗️ Construction finished at 06:00: ${structName} (Lv.${completedOrder.targetLevel}) is now ready on the map!`
      );
      this.refreshStoryAct();
    }
    // Phase 3D: Married Spouse Morning Help (watering farm plots OR cooking a warm morning dish) & Nursery Crib readiness
    if (this.relationships.spouseId !== null) {
      this.daysMarried += 1;
      const spouseName = NPC_CATALOG[this.relationships.spouseId]?.names[petLang] ?? '';
      const houseUpgraded =
        this.buildingLevels.house >= 2 || this.builtBlueprints.has('house_upgrade');
      if (houseUpgraded && this.daysMarried >= 3 && !this.relationships.cribInstalled) {
        this.relationships.installCrib();
        if (!this.ownedFurnitureIds.includes('wooden_crib')) {
          this.ownedFurnitureIds.push('wooden_crib');
        }
        this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, this.relationships.hasChild);
        this.pendingMorningPetToasts.push(
          petLang === 'pt-BR'
            ? `🍼 ${spouseName} preparou o Berçário da Casa Reformada! Interaja com o berço para falar sobre aumentar a família.`
            : `🍼 ${spouseName} prepared the Upgraded House Nursery! Interact with the crib to talk about starting a family.`
        );
      }
      if (Math.random() < 0.45) {
        if (Math.random() < 0.5) {
          const watered = this.farming.waterAllFarmPlots();
          if (watered > 0) {
            this.pendingMorningPetToasts.push(
              petLang === 'pt-BR'
                ? `💧 ${spouseName} acordou cedo e regou ${watered} canteiros da Fazenda para você!`
                : `💧 ${spouseName} woke up early and watered ${watered} farm plots for you!`
            );
          }
        } else {
          const dishes: ItemId[] = [
            'food_maca_mel',
            'food_cha_bruma',
            'food_sopa_cogumelos',
            'food_torta_frutas',
          ];
          const dishId = dishes[Math.floor(Math.random() * dishes.length)];
          this.farming.addItemToChestOrInventory(dishId, 1);
          const dishName = ITEM_CATALOG[dishId]?.names[petLang] ?? dishId;
          this.pendingMorningPetToasts.push(
            petLang === 'pt-BR'
              ? `🍳 ${spouseName} preparou um café da manhã quentinho: +1 ${dishName}!`
              : `🍳 ${spouseName} cooked a warm morning dish for you: +1 ${dishName}!`
          );
        }
      }
    }
    this.evaluateAllAchievements();
    for (const pet of this.ownedPets) {
      pet.caredToday = false;
      pet.fedToday = false;
      if (pet.stage === 'adult') {
        if (pet.species === 'cachorro') {
          const dogFinds: ItemId[] = [
            'copper_ore',
            'ancient_relic',
            'seed_wall_strawberry',
            'iron_ore',
            'emerald_crystal',
          ];
          const foundId = dogFinds[Math.floor(Math.random() * dogFinds.length)];
          this.farming.addItemToChestOrInventory(foundId, 1);
          const itemLabel = ITEM_CATALOG[foundId].names[petLang];
          this.pendingMorningPetToasts.push(
            petLang === 'pt-BR'
              ? `🐶 ${pet.name} (Adulto) farejou e desenterrou +1 ${itemLabel} na Fazenda!`
              : `🐶 ${pet.name} (Adult) sniffed out and dug up +1 ${itemLabel} on the Farm!`
          );
        } else if (pet.species === 'gato') {
          const catGifts: ItemId[] = [
            'fish_truta_cachoeira',
            'fish_bagre_pantano',
            'forage_wild_berries',
            'flower_lirio_bruma',
          ];
          const giftId = catGifts[Math.floor(Math.random() * catGifts.length)];
          this.farming.addItemToChestOrInventory(giftId, 1);
          const itemLabel = ITEM_CATALOG[giftId].names[petLang];
          this.pendingMorningPetToasts.push(
            petLang === 'pt-BR'
              ? `🐱 ${pet.name} (Adulto) deixou um presente na porta: +1 ${itemLabel}!`
              : `🐱 ${pet.name} (Adult) left a morning gift by the door: +1 ${itemLabel}!`
          );
        }
      }
    }
    this.farmMap.syncOwnedPets(this.ownedPets);
    // Regrow harvested berry bushes, apple trees, pinecone pines & swamp mushrooms after 2 in-game days
    this.farmMap.advanceHarvestRegrowthDay();
    this.woodsMap.advanceHarvestRegrowthDay();
    this.squareMap.advanceHarvestRegrowthDay();
    this.churchMap.advanceHarvestRegrowthDay();
    this.beachMap.advanceHarvestRegrowthDay();
    this.graveyardMap.advanceHarvestRegrowthDay();
    this.waterfallMap.advanceHarvestRegrowthDay();
    this.swampMap.advanceHarvestRegrowthDay();
    this.quarryMap.advanceHarvestRegrowthDay();
    if (newWeather === 'fog') {
      this.swampMap.bloomFogSwampMushrooms();
    }
    this.dismountHorse(true);
    this.stewSpeedBuffMinutes = 0;
    this.charismaBuffMinutes = 0;
    this.coffeeSpeedBuffMinutes = 0;
    this.activeFoodBuffs = this.activeFoodBuffs.filter((b) => !b.untilSleep);
    this.nurseryCuddledToday = false;
    this.salonCharismaBuffActive = false;
    this.waterfallDateDoneToday = false;
    this.stagecoachBonusDoneToday = false;
    this.toolChargeActive = false;
    this.toolChargeTimer = 0;
    this.mines.restoreFullHp();
    this.energyWarningTimer = 0;
    return spouseBonus;
  }

  private wakeUpInClinicAfterFaint(): void {
    const familyRes = this.relationships.advanceFamilyDay();
    if (familyRes.milestone === 'born') {
      this.pendingChildArrival = true;
      this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, true);
    }

    this.advanceWorldDaySystems();

    // Restore HP to 100% and Energy to ~60% (clamped to 55%–65%)
    this.mines.restoreFullHp();
    const energyPct = Math.min(
      65,
      Math.max(55, Math.round(60 + this.getGoodnessPhysicalBonuses().sleepVigorBonus * 0.25))
    );
    this.farming.energy = Math.max(1, Math.round(this.farming.maxEnergy * (energyPct / 100)));

    // Fair medical fee: 10% of current gold capped at 250g; free if player has little gold (< 40g), never negative
    const feePaid =
      this.farming.gold < 40
        ? 0
        : Math.min(this.farming.gold, Math.min(250, Math.round(this.farming.gold * 0.1)));
    this.farming.gold = Math.max(0, this.farming.gold - feePaid);

    // Transport protagonist to the Hospital bed inside Cinzaverde Medical Clinic (interior_clinic)
    this.switchActiveMap('interior_clinic');
    this.player.x = 458;
    this.player.y = 224;
    this.player.facing = 'west';

    // Always attended by Nurse Josélia Fernandes on Hospital wake-up
    const attendant: 'henrique' | 'joselia' = 'joselia';
    this.pendingClinicWakeDialogue = {
      attendant,
      feePaid,
      reason: this.pendingFaintReason,
      energyPct,
    };
    this.pendingClinicFaint = false;
    this.pendingExhausted = false;
    this.faintOverlayMessage = null;
    this.daySummary = null;
    this.sleepFadePhase = 'fading_in';
    this.saveGameNow(false);
    this.playTone(440, 0.08, 0.045);
    setTimeout(() => this.playTone(554.37, 0.11, 0.04), 75);
    this.emitSnapshot(true);
  }

  private completeNightToDawnAdvance(): void {
    const lang = this.i18n.getLanguage();
    const earnedGold = this.farming.dailyGoldEarned + this.civic.getDailyPassiveGold();
    const familyRes = this.relationships.advanceFamilyDay();
    let familyMilestoneNote: string | null = null;
    if (familyRes.milestone === 'day7') {
      familyMilestoneNote = this.i18n.t('familyDay7Note');
    } else if (familyRes.milestone === 'day13') {
      familyMilestoneNote = this.i18n.t('familyDay13Note');
    } else if (familyRes.milestone === 'born') {
      this.pendingChildArrival = true;
      this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, true);
    }

    const spouseBonus = this.advanceWorldDaySystems();

    // Always wake up standing awake right beside the bed inside interior_house at 06:00 with 100% energy
    this.switchActiveMap('house');
    this.player.reset();
    const preferredWake = this.houseMap.houseUpgraded
      ? { x: 442, y: 206 }
      : { x: 188, y: 198 };
    const safeWake = this.houseMap.findSafeWalkableSpawn(preferredWake.x, preferredWake.y, true);
    this.player.x = safeWake.x;
    this.player.y = safeWake.y;
    this.player.facing = 'south';
    this.farming.energy = this.farming.maxEnergy;
    this.pendingExhausted = false;
    this.faintOverlayMessage = null;
    this.daySummary = null;

    if (earnedGold > 0) {
      this.pushToast(
        lang === 'pt-BR'
          ? `☀️ Bom dia! Ganhos do dia anterior: +${earnedGold}g · Energia 100%!`
          : `☀️ Good morning! Previous day earnings: +${earnedGold}g · 100% Energy!`,
        'reward'
      );
    }
    if (familyMilestoneNote) {
      this.pushToast(familyMilestoneNote, 'affinity');
    }
    if (this.farming.sprinklers.length + this.farming.greenhouseSprinklers.length > 0) {
      this.pushToast(this.i18n.t('sprinklerMorningToast'), 'reward');
    }
    if (spouseBonus > 0) {
      this.pushToast(this.i18n.t('romanceMarriedMorningToast'), 'affinity');
    }
    if (this.pendingMorningPetToasts.length > 0) {
      for (const petMsg of this.pendingMorningPetToasts) {
        this.pushToast(petMsg, 'reward');
      }
      this.pendingMorningPetToasts = [];
    }

    const morningSnap = this.timeManager.getSnapshot();
    if (morningSnap.weather === 'rain' || morningSnap.weather === 'storm') {
      const extinguished = this.automation.extinguishCampfiresForRain();
      const isWinter = morningSnap.season === 'winter';
      this.pushToast(
        lang === 'pt-BR'
          ? isWinter
            ? '❄️ Nevasca suave regou naturalmente todas as plantações externas!'
            : '🌧️ A chuva regou automaticamente 100% da sua lavoura hoje!'
          : isWinter
          ? '❄️ Gentle snowfall naturally watered all outdoor crops today!'
          : '🌧️ Rain automatically watered 100% of your farm crops today!',
        'reward'
      );
      if (extinguished > 0) {
        this.pushToast(
          lang === 'pt-BR'
            ? '🌧️ A chuva apagou sua fogueira na Fazenda! Reacenda-a quando o tempo abrir.'
            : '🌧️ The rain extinguished your Farm campfire! Relight it once the rain clears.',
          'warning'
        );
      }
    } else if (morningSnap.weather === 'fog') {
      this.pushToast(
        lang === 'pt-BR'
          ? '🌫️ Nevoeiro denso! Cogumelos do Pântano brotaram e peixes raros estão ativos!'
          : '🌫️ Dense fog! Swamp Mushrooms bloomed and rare fish are biting!',
        'reward'
      );
    }

    const todaysBirthdays = getBirthdaysOn(morningSnap.season, morningSnap.day);
    if (todaysBirthdays.length > 0) {
      const bNames = todaysBirthdays
        .map((b) => NPC_CATALOG[b.npcId]?.names[lang] ?? b.npcId)
        .join(' & ');
      this.pushToast(
        lang === 'pt-BR'
          ? `🎂 Hoje é aniversário de ${bNames}! (Presentes valem 3×!)`
          : `🎂 Today is ${bNames}'s birthday! (Gifts grant 3× affinity!)`,
        'affinity'
      );
    }

    if (morningSnap.day === FESTIVAL_DAY) {
      const fest = getFestivalForSeason(morningSnap.season);
      this.pushToast(
        lang === 'pt-BR'
          ? `✨ Hoje é dia de festival: ${fest.titles['pt-BR']}! Abra o Calendário [C]!`
          : `✨ Festival day: ${fest.titles.en}! Open Calendar [C] to join!`,
        'reward'
      );
    }

    this.saveGameNow(false);
    this.emitSnapshot(true);
  }

  public wakeUpNextDay(): void {
    if (this.sleepFadePhase !== 'summary') return;
    this.completeNightToDawnAdvance();
    this.sleepCutsceneTimer = 0;
    this.sleepFadePhase = 'dawn_fade_out';
    this.playTone(523.25, 0.08, 0.05);
    setTimeout(() => this.playTone(659.25, 0.12, 0.045), 75);
    this.emitSnapshot(true);
  }

  // ================= STAGE 08C: SAVE/LOAD JSON, PAUSE MENU, FISHING, WOODS & MINES =================

  public buildSaveData(): SaveGameData {
    const timeState = this.timeManager.exportState();
    const relSnap = this.relationships.getSnapshot(this.player.appearance.gender);
    const statsSnap = this.characterStats.getSnapshot();
    return {
      version: SAVE_SCHEMA_VERSION,
      cardsMigrationVersion: CARDS_MIGRATION_VERSION,
      savedAt: new Date().toISOString(),
      language: this.i18n.getLanguage(),
      playerName: resolveDisplayName(this.playerName, this.i18n.getLanguage()),
      appearance: { ...this.player.appearance },
      currentMap:
        this.currentMap === 'mines' || this.currentMap === 'catacombs' ? 'farm' : this.currentMap,
      playerX:
        this.currentMap === 'mines' || this.currentMap === 'catacombs'
          ? 4.5 * WORLD.TILE_SIZE
          : Math.round(this.player.x),
      playerY:
        this.currentMap === 'mines' || this.currentMap === 'catacombs'
          ? 8.2 * WORLD.TILE_SIZE
          : Math.round(this.player.y),
      time: timeState,
      economy: {
        gold: this.farming.gold,
        civicSeals: this.civic.civicSeals,
        energy: this.farming.energy,
        maxEnergy: Math.max(100, this.farming.maxEnergy - this.appliedGoodnessMaxEnergyBonus),
        hp: this.mines.hp,
        selectedSlot: this.farming.selectedSlot,
        backpackTier: this.farming.backpackTier,
        backpackUpgraded: this.farming.backpackUpgraded,
        inventorySlots: this.farming.getInventorySnapshots(),
        chestSlots: this.farming.getChestSnapshots(),
        ownedFurnitureIds: [...this.ownedFurnitureIds],
        ownedOutfitIds: [...this.ownedOutfitIds],
      },
      farmPlots: this.farming.exportPlots(),
      sprinklers: this.farming.exportSprinklers(),
      greenhousePlots: this.farming.exportGreenhousePlots(),
      greenhouseSprinklers: this.farming.exportGreenhouseSprinklers(),
      plantedTrees: this.farming.exportPlantedTrees(),
      farmWeeds: this.farming.exportWeeds(),
      farmBrickTiles: this.exportFarmBrickTiles(),
      farmGrassTiles: this.exportFarmGrassTiles(),
      felledTreesByMap: {
        farm: this.farmMap.exportTreeCutState(),
        square: this.squareMap.exportTreeCutState(),
        church: this.churchMap.exportTreeCutState(),
        woods: this.woodsMap.exportTreeCutState(),
        beach: this.beachMap.exportTreeCutState(),
        graveyard: this.graveyardMap.exportTreeCutState(),
        waterfall: this.waterfallMap.exportTreeCutState(),
        swamp: this.swampMap.exportTreeCutState(),
        quarry: this.quarryMap.exportTreeCutState(),
      },
      beehiveDays: this.beehiveDaysElapsed,
      toolLevels: { ...this.toolLevels },
      toolDurability: { ...this.toolDurability },
      gearDurability: { ...this.gearDurability },
      buildingLevels: { ...this.buildingLevels },
      constructionQueue: this.constructionQueue.map((c) => ({ ...c })),
      craftingStations: this.crafting.exportState(),
      placedMachines: this.automation.exportMachines(),
      mossGolems: this.automation.exportGolems(),
      wateringCanWater: this.farming.wateringCanWater,
      civic: {
        completedDecreeIds: this.civic.getCompletedDecreeIds(),
        completedWorkIds: this.civic.getCompletedWorkIds(),
        jobs: this.civic.getJobs(),
        lastJobsRefreshDay: this.civic.getLastJobsRefreshDay(),
      },
      relationships: {
        npcs: relSnap.npcs.map((n) => ({
          id: n.id,
          met: n.met,
          points: n.points,
          giftedToday: n.giftedToday,
          talkedToday: n.talkedToday,
          lovePoints: n.lovePoints,
          isDating: n.isDating,
        })),
        benefactor: relSnap.benefactor,
        tycoon: relSnap.tycoon,
        spouseId: relSnap.spouseId,
        cribInstalled: relSnap.cribInstalled,
        hasChild: relSnap.hasChild,
        familyStatus: relSnap.familyStatus,
        familyMode: relSnap.familyMode,
        familyProgressDays: relSnap.familyProgressDays,
      },
      characterStats: {
        attributes: { ...statsSnap.attributes },
        skills: statsSnap.skills.map((s) => ({
          id: s.id,
          level: s.level,
          xp: s.xp,
          professionId: s.professionId,
        })),
        workoutsToday: statsSnap.workoutsToday,
        extraWorkoutsToday: this.characterStats.extraWorkoutsToday,
        strengthXp: this.characterStats.strengthXp,
        enduranceProgress: this.characterStats.enduranceProgress,
        hasLiftingBelt: this.characterStats.hasLiftingBelt,
        proteinShakeBuffActive: this.characterStats.proteinShakeBuffActive,
        churchCharityDoneToday: statsSnap.churchCharityDoneToday,
        churchStudyDoneToday: statsSnap.churchStudyDoneToday,
        mariaTaskDoneToday: statsSnap.mariaTaskDoneToday,
      },
      progression: {
        prologueCompleted: this.prologueCompleted,
        scene02Completed: this.scene02Completed,
        scene03Completed: this.scene03Completed,
        unlockedCardIds: this.cards.getUnlockedIds(),
        unlockedAchievementIds: this.achievements.getUnlockedIds(),
        unlockedElevatorFloors: this.mines.getUnlockedElevatorFloors(),
        defeatedBossFloors: this.mines.getDefeatedBossFloors(),
        repairedElevatorFloors: this.mines.getRepairedElevatorFloors(),
        eternalPactUnlocked: this.eternalPactUnlocked,
        unlockedExpansions: { ...this.unlockedExpansions },
        enteredBuildingNpcs: Array.from(this.enteredBuildingNpcs),
        totalFlowersHarvested: this.totalFlowersHarvested,
        totalAnimalProductsCollected: this.totalAnimalProductsCollected,
        totalAnimalsPetted: this.totalAnimalsPetted,
        restoredTombstoneIds: Array.from(this.restoredTombstoneIds),
        adoptedAnimals: [...this.adoptedAnimals],
        waterfallDateDoneToday: this.waterfallDateDoneToday,
        arcadeTickets: this.arcadeTickets,
        salonCharismaBuffActive: this.salonCharismaBuffActive,
        unlockedPlushieIds: Array.from(this.unlockedPlushieIds),
        placedHousePlushies: this.placedHousePlushies.map((p) => ({ ...p })),
        arcadeHighScores: { ...this.arcadeHighScores },
        animalFriendship: { ...this.animalFriendship },
        claimedNpcStoryMilestones: Array.from(this.claimedNpcStoryMilestones),
        completedFestivalKeys: Array.from(this.completedFestivalKeys),
        fishingAlbum: Object.fromEntries(
          Object.entries(this.fishingAlbum).map(([k, v]) => [k, { ...v }])
        ),
        museumDonatedIds: Array.from(this.museumDonatedIds),
        museumClaimedMilestones: Array.from(this.museumClaimedMilestones),
        secretCookingRecipeUnlocked: this.secretCookingRecipeUnlocked,
        activeFoodBuffs: this.activeFoodBuffs.map((b) => ({ ...b })),
        discoveredNpcFavorites: Object.fromEntries(
          Object.entries(this.discoveredNpcFavorites).map(([k, v]) => [k, [...v]])
        ),
        completedNpcSecretQuests: Array.from(this.completedNpcSecretQuests),
        storyAct: this.storyAct,
        introCutsceneSeen: this.introCutsceneSeen,
        act3PorchSceneSeen: this.act3PorchSceneSeen,
        totalHarvestsSold: this.totalHarvestsSold,
        completedValleyProjects: Array.from(this.completedValleyProjects),
        valleyProjectProgress: Object.fromEntries(
          Object.entries(this.valleyProjectProgress).map(([k, v]) => [k, { ...v }])
        ),
        boat: { ...this.boatState, mounted: false },
        cookedRecipeIds: Array.from(this.cookedRecipeIds),
        mineFloor5Discovered: this.mineFloor5Discovered,
        waterfallChestOpened: this.waterfallChestOpened,
        seenHeartEvents: Array.from(this.seenHeartEvents),
        daysMarried: this.daysMarried,
        morality: this.morality,
        pentagramKeyUnlocked: this.pentagramKeyUnlocked,
        churchBlessedDay: this.churchBlessedDay,
        evangelicalPrayedToday: this.evangelicalPrayedToday,
        cultPactsSigned: Array.from(this.cultPactsSigned),
        lastGolemFlowerDropSeason: this.mines.getLastGolemFlowerDropSeason(),
        valdirFourHeartUnlocked: this.valdirFourHeartUnlocked,
        valdirPamphletsAccepted: this.valdirPamphletsAccepted,
        usedFlagIds: [...this.usedFlagIds],
        usedCountryLocationIds: [...this.usedCountryLocationIds],
        cardsMigrationVersion: CARDS_MIGRATION_VERSION,
        crypt100CardsEventCompleted: this.crypt100CardsEventCompleted,
        timeWarpRemainingSec: Math.max(0, this.timeWarpRemainingSec),
        timeWarpStacks: this.timeWarpRemainingSec > 0 ? this.timeWarpStacks : 0,
      },
      equipment: { ...this.equipment },
      cosmetics: {
        unlockedIds: [...this.cosmetics.unlockedIds],
        equipped: { ...this.cosmetics.equipped },
      },
      builtBlueprints: Array.from(this.builtBlueprints),
      ownedFarmAnimals: [...this.adoptedAnimals],
      ownedPets: this.ownedPets.map((p) => ({ ...p })),
      settings: {
        audio: this.audio.getSettings(),
      },
    };
  }

  public saveGameNow(silentAutoSave = false): boolean {
    const data = this.buildSaveData();
    const ok = saveToLocalStorage(data, this.activeSaveSlot);
    if (ok) {
      this.refreshSaveSlotsCache();
      this.lastSavedAt = data.savedAt;
      if (!silentAutoSave) {
        const lang = this.i18n.getLanguage();
        this.pushToast(
          lang === 'pt-BR'
            ? `💾 Progresso salvo no Slot ${this.activeSaveSlot} ao dormir!`
            : `💾 Progress saved to Slot ${this.activeSaveSlot} upon sleeping!`,
          'reward'
        );
        this.playTone(659.25, 0.07, 0.05);
        setTimeout(() => this.playTone(880, 0.09, 0.045), 65);
      }
      this.emitSnapshot(true);
    }
    return ok;
  }

  public exportSaveJson(): void {
    const data = this.buildSaveData();
    exportSaveToJsonFile(data, this.activeSaveSlot);
    const lang = this.i18n.getLanguage();
    this.pushToast(
      lang === 'pt-BR'
        ? `Arquivo JSON do Slot ${this.activeSaveSlot} exportado!`
        : `Slot ${this.activeSaveSlot} JSON backup exported!`,
      'reward'
    );
    this.playTone(587.33, 0.07, 0.05);
    this.emitSnapshot(true);
  }

  public importSaveFromText(rawJson: string): boolean {
    const parsed = parseSaveJson(rawJson);
    if (!parsed) {
      this.pushToast(this.i18n.t('loadInvalidToast'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return false;
    }
    const cardsWereReset = consumeLastLoadCardsMigratedFlag();
    saveToLocalStorage(parsed, this.activeSaveSlot);
    this.refreshSaveSlotsCache();
    this.applySaveData(parsed);
    this.pauseOpen = false;
    this.pushToast(this.i18n.t('loadSuccessToast'), 'reward');
    if (cardsWereReset) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? '🃏 Álbum de Cartas reiniciado (1x): agora todas as 100 cartas são conquistadas em eventos reais do jogo!'
          : '🃏 Card Album reset (1x): all 100 cards are now earned exclusively from real gameplay events!',
        'affinity'
      );
    }
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
    return true;
  }

  public continueSavedGame(slot?: SaveSlotId): void {
    const targetSlot = slot ?? this.activeSaveSlot;
    this.activeSaveSlot = targetSlot;
    const saved = loadFromLocalStorage(targetSlot);
    if (!saved) {
      this.refreshSaveSlotsCache();
      this.startGame(targetSlot);
      return;
    }
    const cardsWereReset = consumeLastLoadCardsMigratedFlag();
    this.applySaveData(saved);
    this.refreshSaveSlotsCache();
    if (cardsWereReset) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? '🃏 Álbum de Cartas reiniciado (1x): todas as cartas agora são conquistadas em eventos, minigames e desafios!'
          : '🃏 Card Album reset (1x): all cards are now earned through real events, minigames, and challenges!',
        'affinity'
      );
    }
    this.playCardDiscoveryChime();
    this.emitSnapshot(true);
  }

  private applySaveData(data: SaveGameData): void {
    const targetLang = data.language ?? 'pt-BR';
    this.i18n.setLanguage(targetLang);
    this.playerName = resolveDisplayName(data.playerName ?? '', targetLang);
    this.savedGameSummary = {
      playerName: this.playerName,
      day: data.time?.day ?? 1,
      season: data.time?.season ?? 'spring',
    };
    this.player.setAppearance({
      ...DEFAULT_APPEARANCE,
      ...this.player.appearance,
      ...(data.appearance ?? {}),
    });
    this.timeManager.restoreState(data.time);
    this.farming.restoreState({
      gold: data.economy.gold,
      day: data.time.day,
      energy: data.economy.energy,
      maxEnergy: data.economy.maxEnergy,
      selectedSlot: data.economy.selectedSlot,
      backpackTier: data.economy.backpackTier,
      backpackUpgraded: data.economy.backpackUpgraded,
      inventorySlots: data.economy.inventorySlots,
      chestSlots: data.economy.chestSlots,
      plots: data.farmPlots ?? [],
      sprinklers: data.sprinklers ?? [],
      greenhousePlots: data.greenhousePlots ?? [],
      greenhouseSprinklers: data.greenhouseSprinklers ?? [],
      plantedTrees: data.plantedTrees,
      farmWeeds: data.farmWeeds,
    });
    this.restoreFarmBrickTiles(data.farmBrickTiles);
    this.restoreFarmGrassTiles(data.farmGrassTiles);
    if (data.felledTreesByMap) {
      this.farmMap.restoreTreeCutState(data.felledTreesByMap.farm);
      this.squareMap.restoreTreeCutState(data.felledTreesByMap.square);
      this.churchMap.restoreTreeCutState(data.felledTreesByMap.church);
      this.woodsMap.restoreTreeCutState(data.felledTreesByMap.woods);
      this.beachMap.restoreTreeCutState(data.felledTreesByMap.beach);
      this.graveyardMap.restoreTreeCutState(data.felledTreesByMap.graveyard);
      this.waterfallMap.restoreTreeCutState(data.felledTreesByMap.waterfall);
      this.swampMap.restoreTreeCutState(data.felledTreesByMap.swamp);
      this.quarryMap.restoreTreeCutState(data.felledTreesByMap.quarry);
    }
    this.restoredTombstoneIds = new Set(data.progression.restoredTombstoneIds ?? []);
    this.graveyardMap.syncRestoredTombstones(this.restoredTombstoneIds);
    this.builtBlueprints = new Set<FarmBlueprintId>(
      Array.isArray(data.builtBlueprints)
        ? data.builtBlueprints.filter((id): id is FarmBlueprintId =>
            FARM_BLUEPRINTS_CATALOG.some((b) => b.id === id)
          )
        : []
    );
    this.farmMap.syncFarmBlueprints(this.builtBlueprints);
    this.houseMap.setHouseUpgraded(this.builtBlueprints.has('house_upgrade'));
    this.cosmetics = normalizeCosmeticsState(data.cosmetics);
    const savedOwnedAnimals = Array.isArray(data.ownedFarmAnimals)
      ? data.ownedFarmAnimals
      : data.progression.adoptedAnimals ?? [];
    this.adoptedAnimals = [...savedOwnedAnimals];
    this.farmMap.syncOwnedFarmAnimals(this.adoptedAnimals);
    this.ownedPets = Array.isArray(data.ownedPets)
      ? data.ownedPets.map((p) => ({ ...p }))
      : [];
    this.farmMap.syncOwnedPets(this.ownedPets);
    this.waterfallDateDoneToday = Boolean(data.progression.waterfallDateDoneToday);
    this.arcadeTickets =
      typeof data.progression.arcadeTickets === 'number' ? data.progression.arcadeTickets : 0;
    this.salonCharismaBuffActive = Boolean(data.progression.salonCharismaBuffActive);
    this.unlockedPlushieIds = new Set(data.progression.unlockedPlushieIds ?? []);
    this.placedHousePlushies = Array.isArray(data.progression.placedHousePlushies)
      ? data.progression.placedHousePlushies.map((p) => ({ ...p }))
      : [];
    this.arcadeHighScores = { ...(data.progression.arcadeHighScores ?? {}) };
    this.animalFriendship = { ...(data.progression.animalFriendship ?? {}) };
    this.claimedNpcStoryMilestones = new Set(data.progression.claimedNpcStoryMilestones ?? []);
    this.completedFestivalKeys = new Set(data.progression.completedFestivalKeys ?? []);
    this.fishingAlbum = Object.fromEntries(
      Object.entries(data.progression.fishingAlbum ?? {}).map(([k, v]) => [k, { ...v }])
    );
    this.museumDonatedIds = new Set(data.progression.museumDonatedIds ?? []);
    this.museumClaimedMilestones = new Set(data.progression.museumClaimedMilestones ?? []);
    this.secretCookingRecipeUnlocked =
      Boolean(data.progression.secretCookingRecipeUnlocked) || this.museumDonatedIds.size >= 3;
    this.activeFoodBuffs = Array.isArray(data.progression.activeFoodBuffs)
      ? data.progression.activeFoodBuffs.map((b) => ({ ...b }))
      : [];
    this.foodEnergyRegenAccum = 0;
    this.museumModalOpen = false;
    this.houseWardrobeOpen = false;
    this.houseTvOpen = false;
    this.nurseryCuddledToday = false;
    this.pendingClinicFaint = false;
    this.faintOverlayMessage = null;
    this.pendingClinicWakeDialogue = null;
    this.stagecoachBonusDoneToday = false;
    this.toolLevels = {
      ...DEFAULT_TOOL_LEVELS,
      ...(data.toolLevels ?? {}),
    };
    this.toolDurability = {
      hoe: data.toolDurability?.hoe ?? getToolMaxDurability(this.toolLevels.hoe),
      watering_can:
        data.toolDurability?.watering_can ?? getToolMaxDurability(this.toolLevels.watering_can),
      axe: data.toolDurability?.axe ?? getToolMaxDurability(this.toolLevels.axe),
      iron_pickaxe:
        data.toolDurability?.iron_pickaxe ?? getToolMaxDurability(this.toolLevels.iron_pickaxe),
      scythe: data.toolDurability?.scythe ?? getToolMaxDurability(this.toolLevels.scythe),
      rusty_sword:
        data.toolDurability?.rusty_sword ?? getToolMaxDurability(this.toolLevels.rusty_sword),
    };
    this.gearDurability = { ...(data.gearDurability ?? {}) };
    this.buildingLevels = {
      ...DEFAULT_BUILDING_LEVELS,
      ...(data.buildingLevels ?? {}),
    };
    if (!data.buildingLevels) {
      if (this.builtBlueprints.has('house_upgrade')) this.buildingLevels.house = 2;
      if (this.builtBlueprints.has('coop')) this.buildingLevels.coop = 2;
      if (this.builtBlueprints.has('barn')) this.buildingLevels.barn = 2;
      if (this.builtBlueprints.has('well_silo')) this.buildingLevels.well_silo = 2;
      if (this.builtBlueprints.has('shipyard')) this.buildingLevels.shipyard = 2;
    }
    this.houseMap.setHouseUpgraded(
      this.buildingLevels.house >= 2 || this.builtBlueprints.has('house_upgrade')
    );
    this.constructionQueue = Array.isArray(data.constructionQueue)
      ? data.constructionQueue.map((c) => ({ ...c }))
      : [];
    this.worldGroundDrops = [];
    this.overloadToastCooldown = 0;
    // Ensure older saves with buildingLevels >= 1 also reflect in builtBlueprints & show active construction sites
    if (this.buildingLevels.coop >= 1) this.builtBlueprints.add('coop');
    if (this.buildingLevels.barn >= 1) this.builtBlueprints.add('barn');
    if (this.buildingLevels.well_silo >= 1) this.builtBlueprints.add('well_silo');
    if (this.buildingLevels.shipyard >= 1) {
      this.builtBlueprints.add('shipyard');
      this.boatState.unlocked = true;
    }
    this.syncAllConstructionSites();
    this.discoveredNpcFavorites = Object.fromEntries(
      Object.entries(data.progression.discoveredNpcFavorites ?? {}).map(([k, v]) => [k, [...v]])
    );
    this.completedNpcSecretQuests = new Set(data.progression.completedNpcSecretQuests ?? []);
    this.storyAct = data.progression.storyAct ?? 1;
    this.introCutsceneSeen = data.progression.introCutsceneSeen ?? true;
    this.act3PorchSceneSeen = Boolean(data.progression.act3PorchSceneSeen);
    this.totalHarvestsSold =
      typeof data.progression.totalHarvestsSold === 'number'
        ? data.progression.totalHarvestsSold
        : 0;
    this.morality =
      typeof data.progression.morality === 'number'
        ? Math.max(-100, Math.min(100, data.progression.morality))
        : 0;
    this.appliedGoodnessMaxEnergyBonus = 0;
    this.syncGoodnessMaxEnergyBonus();
    this.pentagramKeyUnlocked = Boolean(data.progression.pentagramKeyUnlocked);
    this.churchBlessedDay =
      typeof data.progression.churchBlessedDay === 'number'
        ? data.progression.churchBlessedDay
        : -1;
    this.evangelicalPrayedToday = Boolean(data.progression.evangelicalPrayedToday);
    this.cultPactsSigned = new Set(data.progression.cultPactsSigned ?? []);
    this.mines.setLastGolemFlowerDropSeason(data.progression.lastGolemFlowerDropSeason ?? null);
    this.mines.setCurrentSeasonIndex(this.getCurrentSeasonIndex());
    this.ambientApparitions = [];
    this.activeCutsceneMode = null;
    this.seenStoryActDialogues.clear();
    this.shippingBoxOpen = false;
    this.beehiveDaysElapsed = typeof data.beehiveDays === 'number' ? data.beehiveDays : 2;
    this.toolChargeActive = false;
    this.toolChargeTimer = 0;
    this.ownedFurnitureIds = [...(data.economy.ownedFurnitureIds ?? [])];
    this.ownedOutfitIds =
      data.economy.ownedOutfitIds && data.economy.ownedOutfitIds.length > 0
        ? [...data.economy.ownedOutfitIds]
        : ['farm_default'];

    this.crafting.restoreState(data.craftingStations ?? []);
    this.automation.restoreMachines(data.placedMachines);
    this.automation.restoreGolems(data.mossGolems);
    this.farming.wateringCanWater =
      typeof data.wateringCanWater === 'number'
        ? Math.min(
            this.farming.getWateringCanMaxWater(this.toolLevels.watering_can),
            Math.max(0, data.wateringCanWater)
          )
        : this.farming.getWateringCanMaxWater(this.toolLevels.watering_can);
    this.golemModalMode = null;
    this.golemModalTargetId = null;
    this.activePlacedMachineId = null;
    this.chargedToolMode = false;
    this.civic.restoreState({
      civicSeals: data.economy.civicSeals ?? 0,
      completedDecreeIds: data.civic?.completedDecreeIds ?? [],
      completedWorkIds: data.civic?.completedWorkIds ?? [],
      jobs: data.civic?.jobs,
      lastJobsRefreshDay: data.civic?.lastJobsRefreshDay,
      currentDay: (data.time?.totalDaysElapsed ?? 0) + 1,
    });
    this.squareMap.applyCivicWorks(
      this.civic.isWorkCompleted('work_bakery_restoration'),
      this.civic.isWorkCompleted('work_mist_distillery')
    );

    if (data.relationships) {
      this.relationships.restoreState(data.relationships);
    }
    if (data.characterStats) {
      this.characterStats.restoreState(data.characterStats);
    }

    this.prologueCompleted = Boolean(data.progression.prologueCompleted);
    this.scene02Completed = Boolean(data.progression.scene02Completed);
    this.enteredBuildingNpcs.clear();
    this.pendingOutdoorDoorNpcId = null;
    if (Array.isArray(data.progression.enteredBuildingNpcs)) {
      for (const npcId of data.progression.enteredBuildingNpcs) {
        this.enteredBuildingNpcs.add(npcId);
      }
    } else if (this.scene02Completed) {
      this.enteredBuildingNpcs.add('bartolomeu');
      this.enteredBuildingNpcs.add('clara');
    }
    this.syncAllWelcomeNpcLocations();
    this.scene03Completed = Boolean(data.progression.scene03Completed);
    this.eternalPactUnlocked = Boolean(data.progression.eternalPactUnlocked);
    this.totalFlowersHarvested = data.progression.totalFlowersHarvested ?? 0;
    this.totalAnimalProductsCollected = data.progression.totalAnimalProductsCollected ?? 0;
    this.totalAnimalsPetted = data.progression.totalAnimalsPetted ?? 0;
    this.unlockedExpansions = {
      ...DEFAULT_UNLOCKED_EXPANSIONS,
      ...(data.progression.unlockedExpansions ?? {}),
      capitalBridge:
        Boolean(data.progression.unlockedExpansions?.capitalBridge) ||
        this.civic.isWorkCompleted('work_capital_bridge_tax'),
      sanctuaryGate:
        Boolean(data.progression.unlockedExpansions?.sanctuaryGate) ||
        this.civic.isWorkCompleted('work_sanctuary_gate_tax'),
      mistIsland:
        Boolean(data.progression.unlockedExpansions?.mistIsland) ||
        this.civic.isWorkCompleted('work_mist_island_tax'),
    };
    this.equipment = {
      ...DEFAULT_EQUIPMENT,
      ...(data.equipment ?? {}),
    };
    this.cards.restoreUnlocked(data.progression.unlockedCardIds ?? []);
    this.achievements.restoreUnlocked(data.progression.unlockedAchievementIds ?? []);
    this.completedValleyProjects.clear();
    if (Array.isArray(data.progression.completedValleyProjects)) {
      for (const pid of data.progression.completedValleyProjects) {
        this.completedValleyProjects.add(pid);
      }
    }
    this.valleyProjectProgress = data.progression.valleyProjectProgress
      ? Object.fromEntries(
          Object.entries(data.progression.valleyProjectProgress).map(([k, v]) => [k, { ...v }])
        )
      : {};
    const savedBoat = data.progression.boat;
    this.boatState = savedBoat
      ? {
          ...savedBoat,
          mounted: false,
          unlocked:
            Boolean(savedBoat.unlocked) ||
            this.builtBlueprints.has('shipyard') ||
            this.completedValleyProjects.has('shipyard_river'),
        }
      : {
          unlocked:
            this.builtBlueprints.has('shipyard') ||
            this.completedValleyProjects.has('shipyard_river'),
          mounted: false,
          mapId: 'farm',
          x: 21 * WORLD.TILE_SIZE,
          y: 32 * WORLD.TILE_SIZE + 6,
          facing: 'east',
          visitedWaterfall: false,
          visitedSea: false,
        };
    this.boatVx = 0;
    this.boatVy = 0;
    this.boatWakeParticles = [];
    this.celebrationFireworks = [];
    this.celebrationBanner = null;
    this.cookedRecipeIds = new Set(data.progression.cookedRecipeIds ?? []);
    this.mineFloor5Discovered = Boolean(data.progression.mineFloor5Discovered);
    this.waterfallChestOpened = Boolean(data.progression.waterfallChestOpened);
    this.seenHeartEvents = new Set(data.progression.seenHeartEvents ?? []);
    this.daysMarried = data.progression.daysMarried ?? 0;
    if (this.completedValleyProjects.has('valley_bridges_roads')) {
      this.unlockedExpansions = {
        capitalBridge: true,
        sanctuaryGate: true,
        mistIsland: true,
      };
    }
    this.mines.restoreState(
      data.economy.hp ?? MINE_CONFIG.MAX_HP,
      data.progression.unlockedElevatorFloors ?? [1],
      data.progression.defeatedBossFloors ?? [],
      data.progression.repairedElevatorFloors ?? []
    );
    this.syncEquipmentStats();
    this.applyAllExpansionUnlocks();
    this.evaluateAllAchievements();

    this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, this.relationships.hasChild);
    this.woodsMap.respawnWoodsForage();
    this.dismountHorse(true);
    this.stewSpeedBuffMinutes = 0;
    this.charismaBuffMinutes = 0;
    this.coffeeSpeedBuffMinutes = 0;

    const safeMap: MapId =
      isValidMapId(data.currentMap) &&
      data.currentMap !== 'mines' &&
      data.currentMap !== 'catacombs'
        ? data.currentMap
        : 'farm';
    this.switchActiveMap(safeMap);
    const interiorDef = getInteriorDefinition(safeMap);
    this.player.x =
      typeof data.playerX === 'number'
        ? data.playerX
        : interiorDef
        ? interiorDef.spawnX
        : 10.5 * WORLD.TILE_SIZE;
    this.player.y =
      typeof data.playerY === 'number'
        ? data.playerY
        : interiorDef
        ? interiorDef.spawnY
        : 8.6 * WORLD.TILE_SIZE;
    this.player.facing = 'south';

    this.gameState = 'PLAYING';
    this.pauseOpen = false;
    this.worldMapOpen = false;
    this.calendarOpen = false;
    this.chestOpen = false;
    this.cookingOpen = false;
    this.salonOpen = false;
    this.activeMinigame = null;
    this.ledgerOpen = false;
    this.shopOpen = false;
    this.craftingOpenStation = null;
    this.civicBoardOpen = false;
    this.blueprintsModalOpen = false;
    this.npcActionMenu = null;
    this.radialOpen = false;
    this.sleepPromptOpen = false;
    this.cardLoreModalId = null;
    this.elevatorModalOpen = false;
    this.fishing.cancel();
    this.daySummary = null;
    this.sleepFadePhase = 'none';
    this.mapFadePhase = 'none';
    this.fadeAlpha = 0;
    if (data.settings?.audio) {
      this.audio.setSettings(data.settings.audio);
    }
    this.valdirFourHeartUnlocked = Boolean(data.progression.valdirFourHeartUnlocked);
    this.valdirPamphletsAccepted = Math.max(0, data.progression.valdirPamphletsAccepted ?? 0);
    const validFlagIds = new Set(FLAG_QUIZ_COUNTRIES.map((c) => c.id));
    this.usedFlagIds = Array.isArray(data.progression.usedFlagIds)
      ? Array.from(new Set(data.progression.usedFlagIds.filter((id) => validFlagIds.has(id))))
      : [];
    this.usedCountryLocationIds = Array.isArray(data.progression.usedCountryLocationIds)
      ? Array.from(
          new Set(data.progression.usedCountryLocationIds.filter((id) => validFlagIds.has(id)))
        )
      : [];
    this.crypt100CardsEventCompleted = Boolean(data.progression.crypt100CardsEventCompleted);
    const savedWarpSec = Math.max(0, Number(data.progression.timeWarpRemainingSec ?? 0));
    const savedWarpStacks = Math.max(
      0,
      Math.min(GameEngine.TIME_WARP_MAX_STACKS, Math.floor(Number(data.progression.timeWarpStacks ?? 0)))
    );
    this.timeWarpRemainingSec = savedWarpSec > 0 && savedWarpStacks > 0 ? savedWarpSec : 0;
    this.timeWarpStacks = this.timeWarpRemainingSec > 0 ? savedWarpStacks : 0;
    this.builderMode = false;
    this.builderTool = 'brick';
    this.pendingUprootTarget = null;
    this.valdirTantrumRetreatToday = false;
    this.pendingValdirTantrum = false;
    this.valdirTantrum = { active: false, phase: 'raise', cycle: 0, timer: 0 };
    this.valdirBubbleText = null;
    this.valdirBubbleDuration = 0;
    this.lastValdirRoutineMode = '';
    this.hasSavedGameFlag = true;
    this.lastSavedAt = data.savedAt ?? null;
    this.refreshStoryAct(true);
  }

  public togglePause(force?: boolean): void {
    if (this.gameState !== 'PLAYING') return;
    if (
      !this.pauseOpen &&
      (this.dialogue.isActive() ||
        this.fishing.isActive() ||
        this.elevatorModalOpen ||
        this.sleepFadePhase !== 'none' ||
        this.mapFadePhase !== 'none' ||
        this.characterStats.getPendingProfessionSkill() !== null)
    ) {
      return;
    }
    const next = force !== undefined ? force : !this.pauseOpen;
    if (next === this.pauseOpen) return;
    this.pauseOpen = next;
    this.pauseSelectedIndex = 0;
    this.radialOpen = false;
    this.playTone(next ? 523.25 : 392, 0.06, 0.045);
    this.emitSnapshot(true);
  }

  public selectPauseIndex(idx: number): void {
    const clamped = ((idx % PAUSE_OPTIONS.length) + PAUSE_OPTIONS.length) % PAUSE_OPTIONS.length;
    if (clamped === this.pauseSelectedIndex) return;
    this.pauseSelectedIndex = clamped;
    this.playTone(440 + clamped * 28, 0.04, 0.035);
    this.emitSnapshot(true);
  }

  public executePauseOption(opt?: PauseOptionId): void {
    const chosen = opt ?? PAUSE_OPTIONS[this.pauseSelectedIndex];
    if (chosen === 'resume') {
      this.togglePause(false);
    } else if (chosen === 'achievements') {
      this.pauseOpen = false;
      this.ledgerOpen = true;
      this.ledgerTab = 'achievements';
      this.playTone(587.33, 0.06, 0.045);
      this.emitSnapshot(true);
    } else if (chosen === 'calendar') {
      this.pauseOpen = false;
      this.toggleCalendar(true);
    } else if (
      chosen === 'volume_master' ||
      chosen === 'volume_music' ||
      chosen === 'volume_sfx'
    ) {
      const channel: keyof AudioSettings =
        chosen === 'volume_master' ? 'master' : chosen === 'volume_music' ? 'music' : 'sfx';
      const cur = this.audio.getSettings()[channel];
      this.setAudioVolume(channel, cur > 0 ? 0 : 0.8);
    } else if (chosen === 'save') {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? `🛏️ O progresso salva automaticamente no Slot ${this.activeSaveSlot} ao dormir no fim do dia!`
          : `🛏️ Progress saves automatically to Slot ${this.activeSaveSlot} when sleeping at the end of the day!`,
        'reward'
      );
      this.playTone(523.25, 0.06, 0.045);
      this.emitSnapshot(true);
    } else if (chosen === 'export') {
      this.exportSaveJson();
    } else if (chosen === 'language') {
      this.toggleLanguage();
    }
  }

  public setFishingMouseHold(held: boolean): void {
    this.fishingMouseHold = held;
  }

  public cancelFishing(): void {
    if (!this.fishing.isActive()) return;
    this.fishing.cancel();
    this.fishingMouseHold = false;
    this.playTone(320, 0.07, 0.04);
    this.emitSnapshot(true);
  }

  private tryStartFishing(): boolean {
    if (
      this.currentMap !== 'beach' &&
      this.currentMap !== 'quarry' &&
      this.currentMap !== 'waterfall' &&
      this.currentMap !== 'swamp'
    ) {
      return false;
    }
    const zone = this.map.getFishingZoneAt(this.player.x, this.player.y);
    if (!zone) return false;

    const equipped = this.farming.getEquippedSlot();
    const isBasicRod = equipped.id === 'fishing_rod_basic';
    const isFiberRod = equipped.id === 'fishing_rod_fiber';
    if (!isBasicRod && !isFiberRod) {
      this.pushToast(this.i18n.t('fishingNeedRodToast'), 'warning');
      this.playTone(210, 0.09, 0.05);
      return true;
    }
    if (equipped.id && this.isUniversalItemBroken(equipped.id)) {
      this.notifyBrokenUniversalItem(equipped.id);
      return true;
    }
    if (equipped.id) {
      this.consumeUniversalDurability(equipped.id, 1);
    }

    const hasBait = this.farming.getItemCount('bait_mist') > 0;
    if (hasBait) {
      this.farming.consumeItemsById('bait_mist', 1);
    }

    const timeSnap = this.timeManager.getSnapshot();
    const isEveningOrNight =
      this.timeManager.isEveningFishWindow() || this.currentMap === 'waterfall';
    const isShadowDay = timeSnap.weekdayIndex === 6;
    const catchingCard10 =
      this.currentMap === 'beach' &&
      timeSnap.season === 'spring' &&
      !this.cards.isUnlocked(10) &&
      (this.timeManager.isEveningFishWindow() || isShadowDay);

    const biome: FishingBiome =
      this.currentMap === 'swamp'
        ? 'swamp'
        : this.currentMap === 'beach'
        ? 'ocean'
        : 'river';
    const currentHour = Math.floor(timeSnap.minutes / 60);

    this.fishingMouseHold = false;
    this.fishing.start({
      biome,
      hour: currentHour,
      season: timeSnap.season,
      weather: timeSnap.weather,
      luckBonusPct: this.getFoodBuffPct('luck'),
      dexterityLevel: this.characterStats.attributes.dexterity,
      hasFiberglassRod: isFiberRod,
      hasFisherProfession: this.characterStats.hasProfession('fishing_fisher'),
      hasBait,
      isEveningOrNight,
      isShadowDay,
      isFoggy: timeSnap.weather === 'fog',
      catchingCard10,
    });
    this.player.triggerAction('fishing_rod', this.player.x, this.player.y + 18);
    this.farming.spawnBurst(this.player.x, this.player.y + 18, '#6EC6E6', '#3FE0A0', 12);
    this.playTone(480, 0.07, 0.05);
    setTimeout(() => this.playTone(620, 0.08, 0.045), 65);
    this.emitSnapshot(true);
    return true;
  }

  private tryForageWoods(): boolean {
    if (this.currentMap !== 'woods' && this.currentMap !== 'graveyard') return false;
    const node = this.map.getNearestForageNode(this.player.x, this.player.y);
    if (!node) return false;

    const hasGatherer = this.characterStats.hasProfession('botany_gatherer');
    const qty = hasGatherer && Math.random() < 0.35 ? 2 : 1;
    const added = this.farming.addItemToInventory(node.itemId, qty);
    if (!added) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.09, 0.05);
      return true;
    }

    node.collected = true;
    const lang = this.i18n.getLanguage();
    const itemName = ITEM_CATALOG[node.itemId].names[lang];
    this.farming.spawnBurst(node.x, node.y - 6, '#3FE0A0', '#D9B45B', 12);
    this.farming.spawnFloatingText(node.x, node.y - 18, `+${qty} ${itemName}`, '#3FE0A0');
    this.pushToast(`${this.i18n.t('forageCollectedToast')}: +${qty} ${itemName}`, 'reward');
    this.grantSkillXp('botany', 22);
    this.playTone(587.33, 0.07, 0.05);
    setTimeout(() => this.playTone(783.99, 0.09, 0.045), 65);
    this.emitSnapshot(true);
    return true;
  }

  public enterCatacombs(_origin: 'graveyard' = 'graveyard'): void {
    this.catacombEntryOrigin = 'graveyard';
    if (this.player.isMountedOnHorse) {
      this.dismountHorse(true);
      this.pushToast(this.i18n.t('horseNoIndoorsToast'), 'reward');
    }
    this.audio.playDoorOpen();
    this.beginMapTransition('catacombs', 15 * WORLD.TILE_SIZE, 5.4 * WORLD.TILE_SIZE, 'south');
  }

  public exitCatacombs(): void {
    this.audio.playDoorClose();
    this.beginMapTransition('graveyard', 15 * WORLD.TILE_SIZE, 7.2 * WORLD.TILE_SIZE, 'south');
  }

  private interactCatacombTomb(tomb: {
    id: string;
    x: number;
    y: number;
    title: Record<Language, string>;
    inscription: Record<Language, string>;
    inspected: boolean;
  }): void {
    if (
      tomb.id === 'tomb-alistair' &&
      this.cards.getCount().unlocked >= 100 &&
      !this.crypt100CardsEventCompleted
    ) {
      const nodes = buildAlistairCrypt100CutsceneDialogue(false);
      this.dialogue.start(
        'alistair_crypt_100',
        nodes,
        'crypt100_1',
        this.getDialogueCallbacks()
      );
      this.playCardDiscoveryChime();
      this.emitSnapshot(true);
      return;
    }

    const lang = this.i18n.getLanguage();
    const firstTime = !this.inspectedCatacombTombs.has(tomb.id);
    this.inspectedCatacombTombs.add(tomb.id);
    tomb.inspected = true;
    const text = `${tomb.title[lang]}: ${tomb.inscription[lang]}`;
    this.pushToast(text, 'affinity');
    if (firstTime) {
      this.farming.gold += 20;
      this.characterStats.addAttribute('wisdom', 3);
      this.farming.spawnBurst(tomb.x, tomb.y - 12, '#3FE0A0', '#D9B45B', 14);
      this.playCardDiscoveryChime();
    } else {
      this.playTone(392, 0.07, 0.04);
    }
    this.emitSnapshot(true);
  }

  private interactBrokenElevator(): void {
    const lang = this.i18n.getLanguage();
    const fl = this.mines.floorState;
    const floor = fl?.floor ?? this.mines.currentFloor;
    const bossEntry = getBossEntryForFloor(floor);

    if (isBossFloor(floor) && bossEntry) {
      if (!this.mines.isBossDefeatedOnFloor(floor)) {
        const msg =
          lang === 'pt-BR'
            ? `⚙️ Elevador do Andar ${floor} travado! Derrote o Chefão ${bossEntry.names['pt-BR']} primeiro para liberar o conserto.`
            : `⚙️ Floor ${floor} Elevator is broken! Defeat Boss ${bossEntry.names.en} first to unlock repairs.`;
        this.pushToast(msg, 'warning');
        this.playTone(185, 0.14, 0.055);
        return;
      }

      if (this.mines.repairElevatorAtFloor(floor)) {
        const bx = fl?.elevatorZone?.x ?? this.player.x;
        const by = fl?.elevatorZone?.y ?? this.player.y;
        this.farming.spawnBurst(bx, by - 16, '#3FE0A0', '#D9B45B', 26);
        this.farming.spawnFloatingText(
          bx,
          by - 38,
          lang === 'pt-BR' ? `⚙️ Elevador ${floor} Consertado!` : `⚙️ Floor ${floor} Elevator Repaired!`,
          '#3FE0A0'
        );
        this.playCardDiscoveryChime();
        this.pushToast(
          lang === 'pt-BR'
            ? `🛠️ Elevador do Andar ${floor} consertado! Viagem rápida liberada direto da entrada até o Andar ${floor}!`
            : `🛠️ Floor ${floor} Elevator repaired! Direct fast travel unlocked from the entrance up to Floor ${floor}!`,
          'reward'
        );
        this.evaluateAllAchievements();
        this.emitSnapshot(true);
        return;
      }
    }

    const msg =
      lang === 'pt-BR'
        ? '⚙️ Elevador quebrado — derrote o guardião da câmara para restaurar o mecanismo.'
        : '⚙️ Broken elevator — defeat the chamber guardian to restore the mechanism.';
    this.pushToast(msg, 'warning');
    this.playTone(185, 0.14, 0.055);
  }

  private handleMineBossDefeated(bossFloor: number, x: number, y: number): void {
    const lang = this.i18n.getLanguage();
    const bossEntry = getBossEntryForFloor(bossFloor);
    const bossName = bossEntry ? bossEntry.names[lang] : `Floor ${bossFloor} Boss`;
    const alreadyRepaired = this.mines.isElevatorRepairedOnFloor(bossFloor);

    this.renderer.triggerCameraShake(8.5, 0.35);
    this.farming.spawnBurst(x, y - 12, '#D9B45B', '#3FE0A0', 32);
    this.playCardDiscoveryChime();

    if (!alreadyRepaired) {
      this.pushToast(
        lang === 'pt-BR'
          ? `👑 ${bossName} derrotado no Andar ${bossFloor}! Agora você pode consertar o Elevador [E] perto da entrada!`
          : `👑 ${bossName} defeated on Floor ${bossFloor}! You can now repair the Elevator [E] near the entrance!`,
        'reward'
      );
    } else {
      this.pushToast(
        lang === 'pt-BR'
          ? `👑 ${bossName} derrotado novamente! Recompensa épica conquistada!`
          : `👑 ${bossName} defeated again! Epic spoils earned!`,
        'reward'
      );
    }
    this.evaluateAllAchievements();
  }

  public openBlueprintsModal(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.blueprintsModalOpen = true;
    this.radialOpen = false;
    this.npcActionMenu = null;
    this.audio.playUiClick(1.0);
    this.emitSnapshot(true);
  }

  public closeBlueprintsModal(): void {
    if (!this.blueprintsModalOpen) return;
    this.blueprintsModalOpen = false;
    this.audio.playUiClick(0.85);
    this.emitSnapshot(true);
  }

  public orderBuildingUpgrade(structureId: BuildingUpgradeId): void {
    const lang = this.i18n.getLanguage();
    const line = getBuildingUpgradeLine(structureId);
    if (!line) return;
    if (this.constructionQueue.some((c) => c.structureId === structureId)) {
      this.pushToast(
        lang === 'pt-BR'
          ? `${line.names['pt-BR']} já está na Fila de Obras do Engenheiro Marcos!`
          : `${line.names.en} is already queued in Engineer Marcos's Build Queue!`,
        'warning'
      );
      this.playTone(190, 0.08, 0.045);
      return;
    }
    const curLevel = this.buildingLevels[structureId] ?? 1;
    const nextTier = getNextBuildingUpgradeTier(structureId, curLevel);
    if (!nextTier) return;

    const workshopDiscount =
      this.buildingLevels.workshop >= 3 ? 0.2 : this.buildingLevels.workshop >= 2 ? 0.1 : 0;
    const effectiveGold = Math.max(10, Math.round(nextTier.costGold * (1 - workshopDiscount)));
    if (this.farming.gold < effectiveGold) {
      this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return;
    }
    for (const mat of nextTier.materials) {
      if (this.farming.getItemCount(mat.itemId) < mat.quantity) {
        const matName = ITEM_CATALOG[mat.itemId].names[lang];
        this.pushToast(
          lang === 'pt-BR'
            ? `Faltam materiais: ${mat.quantity}x ${matName}.`
            : `Missing materials: ${mat.quantity}x ${matName}.`,
          'warning'
        );
        this.playTone(190, 0.1, 0.055);
        return;
      }
    }

    this.farming.gold -= effectiveGold;
    for (const mat of nextTier.materials) {
      this.farming.consumeItemsById(mat.itemId, mat.quantity);
    }
    const currentDay = this.timeManager.getSnapshot().day;
    this.constructionQueue.push({
      id: `${structureId}_lv${nextTier.level}_d${currentDay}_${Date.now()}`,
      structureId,
      targetLevel: nextTier.level,
      orderedOnDay: currentDay,
      names: {
        'pt-BR': `${line.names['pt-BR']} (Nv.${nextTier.level})`,
        en: `${line.names.en} (Lv.${nextTier.level})`,
      },
    });
    this.relationships.addAffinity('marcos', 20);
    this.characterStats.addAttribute('endurance', 3);
    this.syncAllConstructionSites();
    this.playCardDiscoveryChime();
    const queuePos = this.constructionQueue.length;
    this.pushToast(
      lang === 'pt-BR'
        ? queuePos === 1
          ? `🏗️ Obra iniciada: ${line.names['pt-BR']} (Nv.${nextTier.level}) — andaimes montados! Conclusão amanhã às 06:00.`
          : `🏗️ Obra na fila (#${queuePos}): ${line.names['pt-BR']} (Nv.${nextTier.level}) — pronta em ${queuePos} dias às 06:00!`
        : queuePos === 1
        ? `🏗️ Construction started: ${line.names.en} (Lv.${nextTier.level}) — scaffolding is up! Ready tomorrow at 06:00.`
        : `🏗️ Queued (#${queuePos}): ${line.names.en} (Lv.${nextTier.level}) — ready in ${queuePos} days at 06:00!`,
      'reward'
    );
    this.emitSnapshot(true);
  }

  private syncAllConstructionSites(): void {
    const isWorkHours = this.timeManager.getMinutes() < 20 * 60;
    this.lastMarcosWorkHours = isWorkHours;
    this.farmMap.syncFarmBlueprints(this.builtBlueprints, this.constructionQueue);
    this.squareMap.syncVillageConstructionSites(this.constructionQueue);
    this.churchMap.syncVillageConstructionSites(this.constructionQueue);
    this.farmMap.syncMarcosOnSiteWorker(this.constructionQueue, isWorkHours);
    this.squareMap.syncMarcosOnSiteWorker(this.constructionQueue, isWorkHours);
    this.interiorMaps
      .get('interior_engineer')
      ?.syncMarcosOnSiteWorker(this.constructionQueue, isWorkHours);
  }

  /**
   * Weight-safe item collection: adds as many units as fit within carry-weight & slot capacity,
   * and drops any overflow visibly onto the ground so mined/chopped items are NEVER lost silently.
   */
  private tryCollectItem(
    itemId: ItemId,
    qty: number,
    dropX: number,
    dropY: number,
    floatColor: string,
    labelSuffix = ''
  ): number {
    if (qty <= 0) return 0;
    const lang = this.i18n.getLanguage();
    const itemName = ITEM_CATALOG[itemId].names[lang];
    const maxWeight = this.getEffectiveMaxCarryWeightKg();
    const weightFit = this.farming.computeMaxFittableQuantity(itemId, qty, maxWeight);

    let collected = 0;
    if (weightFit > 0) {
      if (this.farming.addItemToInventory(itemId, weightFit)) {
        collected = weightFit;
      } else {
        for (let i = 0; i < weightFit; i++) {
          if (this.farming.addItemToInventory(itemId, 1)) {
            collected += 1;
          } else {
            break;
          }
        }
      }
    }

    if (collected > 0) {
      this.farming.spawnFloatingText(
        dropX,
        dropY - 16,
        `+${collected} ${itemName}${labelSuffix}`,
        floatColor
      );
    }

    const overflow = qty - collected;
    if (overflow > 0) {
      const jitterAngle = (this.nextGroundDropId * 1.9) % (Math.PI * 2);
      const gx = dropX + Math.cos(jitterAngle) * 14;
      const gy = dropY + Math.sin(jitterAngle) * 10;
      const existing = this.worldGroundDrops.find(
        (d) =>
          d.mapId === this.currentMap &&
          d.itemId === itemId &&
          Math.hypot(d.x - dropX, d.y - dropY) <= 28
      );
      if (existing) {
        existing.quantity += overflow;
        existing.spawnedAt = this.elapsedTime;
      } else {
        this.worldGroundDrops.push({
          id: `drop-${this.nextGroundDropId++}`,
          mapId: this.currentMap,
          x: gx,
          y: gy,
          itemId,
          quantity: overflow,
          spawnedAt: this.elapsedTime,
        });
      }
      const curWeight = this.farming.getInventoryWeightKg();
      if (this.overloadToastCooldown <= 0) {
        this.overloadToastCooldown = 2.6;
        this.pushToast(
          lang === 'pt-BR'
            ? `⚖️ Mochila pesada ou cheia (${curWeight.toFixed(1)}/${maxWeight.toFixed(0)} kg)! ${itemName} ×${overflow} deixado no chão.`
            : `⚖️ Inventory too heavy or full (${curWeight.toFixed(1)}/${maxWeight.toFixed(0)} kg)! ${itemName} ×${overflow} dropped on the ground.`,
          'warning'
        );
      }
    }

    return collected;
  }

  private updateGroundDropPickups(dt: number): void {
    if (this.overloadToastCooldown > 0) {
      this.overloadToastCooldown = Math.max(0, this.overloadToastCooldown - dt);
    }
    if (this.worldGroundDrops.length === 0) return;

    const lang = this.i18n.getLanguage();
    const maxWeight = this.getEffectiveMaxCarryWeightKg();
    let pickedAny = false;

    for (let i = this.worldGroundDrops.length - 1; i >= 0; i--) {
      const drop = this.worldGroundDrops[i];
      if (drop.mapId !== this.currentMap) continue;
      if (this.elapsedTime - drop.spawnedAt < 0.85) continue;
      if (Math.hypot(this.player.x - drop.x, this.player.y - drop.y) > 30) continue;

      const weightFit = this.farming.computeMaxFittableQuantity(drop.itemId, drop.quantity, maxWeight);
      let taken = 0;
      if (weightFit > 0) {
        if (this.farming.addItemToInventory(drop.itemId, weightFit)) {
          taken = weightFit;
        } else {
          for (let k = 0; k < weightFit; k++) {
            if (this.farming.addItemToInventory(drop.itemId, 1)) taken += 1;
            else break;
          }
        }
      }

      if (taken > 0) {
        pickedAny = true;
        const itemName = ITEM_CATALOG[drop.itemId].names[lang];
        this.farming.spawnFloatingText(drop.x, drop.y - 16, `+${taken} ${itemName}`, '#3FE0A0');
        drop.quantity -= taken;
        if (drop.quantity <= 0) {
          this.worldGroundDrops.splice(i, 1);
        }
      } else if (this.overloadToastCooldown <= 0) {
        this.overloadToastCooldown = 3.2;
        const curWeight = this.farming.getInventoryWeightKg();
        this.pushToast(
          lang === 'pt-BR'
            ? `⚖️ Mochila no limite (${curWeight.toFixed(1)}/${maxWeight.toFixed(0)} kg) — libere espaço ou guarde no baú para coletar.`
            : `⚖️ Carry limit reached (${curWeight.toFixed(1)}/${maxWeight.toFixed(0)} kg) — free space or store items in a chest to pick up.`,
          'warning'
        );
      }
    }

    if (pickedAny) {
      this.audio.playCoins();
      this.emitSnapshot(true);
    }
  }

  public buildFarmBlueprint(blueprintId: FarmBlueprintId): void {
    const mapToStruct: Record<FarmBlueprintId, BuildingUpgradeId> = {
      house_upgrade: 'house',
      coop: 'coop',
      barn: 'barn',
      well_silo: 'well_silo',
      shipyard: 'shipyard',
      farm_stone_road: 'farm_stone_road',
    };
    const structId = mapToStruct[blueprintId];
    if (structId && BUILDING_UPGRADE_CATALOG.some((b) => b.id === structId)) {
      this.orderBuildingUpgrade(structId);
      return;
    }
    const bp = getBlueprintById(blueprintId);
    if (!bp) return;
  }

  public equipCosmetic(category: CosmeticCategory, cosmeticId: string | null): void {
    if (cosmeticId !== null) {
      const def = getCosmeticById(cosmeticId);
      if (!def || def.category !== category) return;
      if (!isCosmeticUnlocked(def, this.cosmetics.unlockedIds)) return;
    }
    this.cosmetics = {
      unlockedIds: [...this.cosmetics.unlockedIds],
      equipped: {
        ...this.cosmetics.equipped,
        [category]: cosmeticId,
      },
    };
    this.audio.playUiClick(1.1);
    const lang = this.i18n.getLanguage();
    const def = cosmeticId ? getCosmeticById(cosmeticId) : null;
    this.pushToast(
      def
        ? lang === 'pt-BR'
          ? `Cosmético equipado: ${def.names['pt-BR']}`
          : `Cosmetic equipped: ${def.names.en}`
        : lang === 'pt-BR'
        ? 'Visual padrão restaurado.'
        : 'Default appearance restored.',
      'reward'
    );
    this.emitSnapshot(true);
  }

  public unlockCosmeticWithGold(cosmeticId: string): void {
    const def = getCosmeticById(cosmeticId);
    const lang = this.i18n.getLanguage();
    if (!def) return;
    if (isCosmeticUnlocked(def, this.cosmetics.unlockedIds)) {
      this.equipCosmetic(def.category, cosmeticId);
      return;
    }
    if (def.origin === 'loja_especial') {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Este item pertence à Loja Especial e é desbloqueado na sua conta.'
          : 'This item belongs to the Special Store and is unlocked on your account.',
        'warning'
      );
      this.playTone(220, 0.08, 0.045);
      return;
    }
    if (typeof def.unlockGold !== 'number' || def.unlockGold <= 0) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Este cosmético é desbloqueado por conquistas ou eventos do vale.'
          : 'This cosmetic is unlocked via valley milestones or events.',
        'warning'
      );
      this.playTone(220, 0.08, 0.045);
      return;
    }
    if (this.farming.gold < def.unlockGold) {
      this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return;
    }
    this.farming.gold -= def.unlockGold;
    this.cosmetics = {
      unlockedIds: [...this.cosmetics.unlockedIds, cosmeticId],
      equipped: {
        ...this.cosmetics.equipped,
        [def.category]: cosmeticId,
      },
    };
    this.audio.playCoins();
    this.pushToast(
      lang === 'pt-BR'
        ? `Cosmético adquirido e equipado: ${def.names['pt-BR']}!`
        : `Cosmetic purchased & equipped: ${def.names.en}!`,
      'reward'
    );
    this.emitSnapshot(true);
  }

  private isNearHouseWardrobe(): boolean {
    const w = this.map.wardrobeZone;
    if (!w) return false;
    return Math.hypot(this.player.x - w.x, this.player.y - w.y) <= w.radius;
  }

  public openHouseWardrobe(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.houseWardrobeOpen = true;
    this.radialOpen = false;
    this.npcActionMenu = null;
    this.audio.playUiClick(1.0);
    this.emitSnapshot(true);
  }

  public closeHouseWardrobe(): void {
    if (!this.houseWardrobeOpen) return;
    this.houseWardrobeOpen = false;
    this.audio.playUiClick(0.85);
    this.emitSnapshot(true);
  }

  private isNearHouseTv(): boolean {
    const tv = this.map.tvZone;
    if (!tv) return false;
    return Math.hypot(this.player.x - tv.x, this.player.y - tv.y) <= tv.radius;
  }

  public openHouseTv(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.houseTvOpen = true;
    this.radialOpen = false;
    this.npcActionMenu = null;
    this.audio.playUiClick(1.05);
    this.emitSnapshot(true);
  }

  public closeHouseTv(): void {
    if (!this.houseTvOpen) return;
    this.houseTvOpen = false;
    this.audio.playUiClick(0.85);
    this.emitSnapshot(true);
  }

  public equipHouseOutfit(outfitId: OutfitId): void {
    if (!this.ownedOutfitIds.includes(outfitId)) return;
    const lang = this.i18n.getLanguage();
    this.player.setAppearance({
      ...this.player.appearance,
      outfitId,
    });
    const outfitName = OUTFIT_CATALOG[outfitId]?.names[lang] ?? outfitId;
    this.pushToast(`${this.i18n.t('shopOutfitEquippedToast')}: ${outfitName}`, 'reward');
    this.audio.playUiClick(1.1);
    this.emitSnapshot(true);
  }

  public enterMineFloor(floor: number, origin?: 'farm' | 'quarry'): void {
    if (origin) {
      this.mineEntryOrigin = origin;
    } else if (this.currentMap === 'quarry') {
      this.mineEntryOrigin = 'quarry';
    } else if (this.currentMap === 'farm') {
      this.mineEntryOrigin = 'farm';
    }
    if (this.player.isMountedOnHorse) {
      this.dismountHorse(true);
      this.pushToast(this.i18n.t('horseNoIndoorsToast'), 'reward');
    }
    const totalDays = this.timeManager.exportState().totalDaysElapsed;
    const currentSeason = this.timeManager.getSnapshot().season;
    const res = this.mines.enterFloor(
      floor,
      totalDays,
      this.cards.isUnlocked(11) || currentSeason !== 'spring',
      this.cards.isUnlocked(12) || currentSeason !== 'spring'
    );
    this.elevatorModalOpen = false;
    if (res.newlyUnlockedElevator !== null) {
      this.pushToast(
        `${this.i18n.t('minesElevatorUnlockedToast')} (${res.newlyUnlockedElevator})`,
        'reward'
      );
    }
    if (floor >= 5) {
      this.mineFloor5Discovered = true;
      this.evaluateAllAchievements();
    }
    if (isBossFloor(floor)) {
      const lang = this.i18n.getLanguage();
      const bossEntry = getBossEntryForFloor(floor);
      const biome = getMineBiomeForFloor(floor);
      if (bossEntry) {
        this.pushToast(
          lang === 'pt-BR'
            ? `⚔️ Andar ${floor} (${biome.names['pt-BR']}) — Câmara do Chefão: ${bossEntry.names['pt-BR']}!`
            : `⚔️ Floor ${floor} (${biome.names.en}) — Boss Chamber: ${bossEntry.names.en}!`,
          'warning'
        );
      }
    }
    this.beginMapTransition('mines', 14.5 * WORLD.TILE_SIZE, 5.2 * WORLD.TILE_SIZE, 'south');
  }

  // ================= STAGE 11B-1: HOUSE CHEST, FIREPLACE COOKING, HORSE, ANIMALS, FLOWERS & CITIZENS =================

  private isNearFireplace(): boolean {
    const fp = this.map.kitchenStoveZone ?? this.map.fireplaceZone;
    if (!fp) return false;
    return Math.hypot(this.player.x - fp.x, this.player.y - fp.y) <= fp.radius;
  }

  private isNearPlushieShelf(): boolean {
    const sh = this.map.plushieShelfZone;
    if (!sh) return false;
    return Math.hypot(this.player.x - sh.x, this.player.y - sh.y) <= sh.radius;
  }

  private isNearNurseryCrib(): boolean {
    const crib = this.map.nurseryCribZone;
    if (!crib) return false;
    return Math.hypot(this.player.x - crib.x, this.player.y - crib.y) <= crib.radius;
  }

  private isNearMuseumCounter(): boolean {
    const mc = this.map.museumCounterZone;
    if (!mc) return false;
    return Math.hypot(this.player.x - mc.x, this.player.y - mc.y) <= mc.radius;
  }

  private getFoodBuffPct(id: ActiveFoodBuffId): number {
    const found = this.activeFoodBuffs.find((b) => b.id === id);
    return found ? found.valuePct : 0;
  }

  private applyFoodBuff(
    id: ActiveFoodBuffId,
    valuePct: number,
    durationSec: number,
    untilSleep = false
  ): void {
    const existing = this.activeFoodBuffs.find((b) => b.id === id);
    if (existing) {
      existing.remainingSec = durationSec;
      existing.totalSec = durationSec;
      existing.valuePct = valuePct;
      existing.untilSleep = untilSleep;
    } else {
      this.activeFoodBuffs.push({
        id,
        remainingSec: durationSec,
        totalSec: durationSec,
        valuePct,
        untilSleep,
      });
    }
  }

  private interactPlushieShelf(): void {
    const lang = this.i18n.getLanguage();
    const count = this.unlockedPlushieIds.size;
    this.pushToast(
      lang === 'pt-BR'
        ? `Prateleira de Pelúcias (${count}/20): Todas as pelúcias conquistadas no Fliperama brilham na sua casa!`
        : `Plushie Display Shelf (${count}/20): All Claw Machine plushies you win shine proudly inside your home!`,
      'reward'
    );
    this.toggleLedger(true, 'plushies');
  }

  private interactNurseryCrib(): void {
    const lang = this.i18n.getLanguage();
    if (this.relationships.hasChild) {
      if (!this.nurseryCuddledToday) {
        this.nurseryCuddledToday = true;
        this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 18);
        if (this.relationships.spouseId) {
          this.relationships.addAffinity(this.relationships.spouseId, 20);
        }
        this.farming.spawnBurst(this.player.x, this.player.y - 24, '#E85D75', '#EFE4CE', 16);
        this.farming.spawnFloatingText(this.player.x, this.player.y - 42, '♥ +18 ⚡', '#E85D75');
        this.pushToast(
          lang === 'pt-BR'
            ? 'Você ninou seu bebê com carinho! (+18 Energia e +20 Afinidade familiar)'
            : 'You rocked your baby gently to sleep! (+18 Energy & +20 family affinity)',
          'affinity'
        );
        this.playCardDiscoveryChime();
      } else {
        this.farming.spawnBurst(this.player.x, this.player.y - 24, '#E85D75', '#EFE4CE', 8);
        this.pushToast(
          lang === 'pt-BR'
            ? 'O bebê dorme tranquilo no berçário da casa reformada ♥'
            : 'The baby sleeps peacefully in the upgraded farmhouse nursery ♥',
          'affinity'
        );
        this.playTone(523.25, 0.08, 0.04);
      }
    } else {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Berçário pronto! Case-se em Cinzaverde e inicie a missão de família para acolher seu bebê.'
          : 'Nursery ready! Marry in Cinzaverde and begin the family quest to welcome your baby.',
        'reward'
      );
      this.playTone(440, 0.06, 0.04);
    }
    this.emitSnapshot(true);
  }

  public openMuseumModal(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.museumModalOpen = true;
    this.radialOpen = false;
    this.npcActionMenu = null;
    this.audio.playUiClick(1.0);
    this.emitSnapshot(true);
  }

  public closeMuseumModal(): void {
    if (!this.museumModalOpen) return;
    this.museumModalOpen = false;
    this.audio.playUiClick(0.85);
    this.emitSnapshot(true);
  }

  public donateMuseumItem(itemId: ItemId): void {
    const lang = this.i18n.getLanguage();
    const exhibit = MUSEUM_DONATIONS_CATALOG.find((d) => d.itemId === itemId);
    if (!exhibit || this.museumDonatedIds.has(itemId)) return;
    if (this.farming.getItemCount(itemId) < 1) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Você não possui este item na mochila para doar.'
          : 'You do not have this item in your backpack to donate.',
        'warning'
      );
      this.playTone(190, 0.1, 0.05);
      return;
    }

    this.farming.consumeItemsById(itemId, 1);
    this.museumDonatedIds.add(itemId);
    // Donating to the Cinzaverde Museum increases hidden Goodness (-8)
    this.adjustMorality(-8);
    const itemName = ITEM_CATALOG[itemId].names[lang];
    const total = this.museumDonatedIds.size;
    this.pushToast(
      lang === 'pt-BR'
        ? `Museu (${total}/9): ${itemName} exposto na vitrine!`
        : `Museum (${total}/9): ${itemName} placed on display!`,
      'reward'
    );
    this.farming.spawnBurst(exhibit.pedestalX, exhibit.pedestalY - 18, exhibit.glowColor, '#D9B45B', 16);
    this.characterStats.addAttribute('wisdom', 2);
    this.playCardDiscoveryChime();
    this.maybeUnlockEventCard([2, 6, 8, 9], 1, true);

    // Check 3 / 6 / 9 Museum Milestones
    for (const ms of MUSEUM_MILESTONES) {
      if (total >= ms.count && !this.museumClaimedMilestones.has(ms.count)) {
        this.museumClaimedMilestones.add(ms.count);
        this.farming.gold += ms.goldReward;
        this.farming.dailyGoldEarned += ms.goldReward;
        if (ms.count === 3) {
          this.secretCookingRecipeUnlocked = true;
          this.pushToast(
            lang === 'pt-BR'
              ? '🏛️ Marco do Museu (3/9): +300g e Receita Secreta (Hidromel Real) desbloqueada!'
              : '🏛️ Museum Milestone (3/9): +300g & Secret Recipe (Royal Mead) unlocked!',
            'reward'
          );
        } else if (ms.count === 6) {
          if (!this.cosmetics.unlockedIds.includes('traje_curador_museu')) {
            this.cosmetics = {
              unlockedIds: [...this.cosmetics.unlockedIds, 'traje_curador_museu'],
              equipped: { ...this.cosmetics.equipped },
            };
          }
          this.pushToast(
            lang === 'pt-BR'
              ? '🏛️ Marco do Museu (6/9): +600g e Traje Raro "Curador Real" no Guarda-Roupa!'
              : '🏛️ Museum Milestone (6/9): +600g & Rare "Royal Curator" Outfit unlocked in Wardrobe!',
            'reward'
          );
        } else if (ms.count === 9) {
          this.farming.addItemToInventory('flower_mist_lotus', 1);
          this.farming.addItemToInventory('ancient_relic', 1);
          this.unlockAchievement('museum_guardian');
          this.pushToast(
            lang === 'pt-BR'
              ? '🏆 Museu Completo (9/9): +1.500g, Troféu Guardião da História & Lótus Mítico!'
              : '🏆 Museum Complete (9/9): +1,500g, History Guardian Trophy & Mythic Lotus!',
            'reward'
          );
          this.audio.playAchievement();
        }
      }
    }

    this.emitSnapshot(true);
  }

  public openHouseChest(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.chestOpen = true;
    this.chestFocusPane = 'bag';
    this.chestBagSelectedIndex = 0;
    this.chestBoxSelectedIndex = 0;
    this.radialOpen = false;
    this.audio.playDoorOpen();
    this.emitSnapshot(true);
  }

  public closeHouseChest(): void {
    if (!this.chestOpen) return;
    this.chestOpen = false;
    this.audio.playDoorClose();
    this.emitSnapshot(true);
  }

  public setChestPane(pane: ChestPaneFocus): void {
    if (this.chestFocusPane === pane) return;
    this.chestFocusPane = pane;
    this.playTone(pane === 'bag' ? 480 : 540, 0.045, 0.035);
    this.emitSnapshot();
  }

  public selectChestBagSlot(index: number): void {
    const total = this.farming.inventory.length;
    const clamped = Math.max(0, Math.min(total - 1, index));
    this.chestFocusPane = 'bag';
    if (clamped === this.chestBagSelectedIndex) {
      this.emitSnapshot();
      return;
    }
    this.chestBagSelectedIndex = clamped;
    this.playTone(430 + clamped * 8, 0.035, 0.028);
    this.emitSnapshot();
  }

  public selectChestBoxSlot(index: number): void {
    const clamped = Math.max(0, Math.min(CHEST_SIZE - 1, index));
    this.chestFocusPane = 'chest';
    if (clamped === this.chestBoxSelectedIndex) {
      this.emitSnapshot();
      return;
    }
    this.chestBoxSelectedIndex = clamped;
    this.playTone(470 + clamped * 6, 0.035, 0.028);
    this.emitSnapshot();
  }

  public transferBagToChest(bagIndex = this.chestBagSelectedIndex): void {
    const slot = this.farming.inventory[bagIndex];
    const hasValidItem = Boolean(
      slot && slot.id && (slot.kind === 'tool' || (slot.quantity !== null && slot.quantity >= 1))
    );
    if (!hasValidItem) {
      this.farming.sanitizeAllSlots();
      this.emitSnapshot(true);
      return;
    }
    const moved = this.farming.transferBagToChest(bagIndex);
    if (moved) {
      this.playTone(587.33, 0.055, 0.045);
      this.emitSnapshot(true);
    } else {
      this.pushToast(this.i18n.t('houseChestFullToast'), 'warning');
      this.playTone(210, 0.08, 0.05);
    }
  }

  public transferChestToBag(chestIndex = this.chestBoxSelectedIndex): void {
    const slot = this.farming.chest[chestIndex];
    const hasValidItem = Boolean(
      slot && slot.id && (slot.kind === 'tool' || (slot.quantity !== null && slot.quantity >= 1))
    );
    if (!hasValidItem) {
      this.farming.sanitizeAllSlots();
      this.emitSnapshot(true);
      return;
    }
    const moved = this.farming.transferChestToBag(chestIndex);
    if (moved) {
      this.playTone(659.25, 0.055, 0.045);
      this.emitSnapshot(true);
    } else {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.08, 0.05);
    }
  }

  private updateHouseChestModal(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.cancel || jp.start || jp.toggleLedger) {
      this.closeHouseChest();
      return;
    }
    if (jp.tabPrev || jp.tabNext) {
      this.setChestPane(this.chestFocusPane === 'bag' ? 'chest' : 'bag');
      return;
    }

    const cols = 6;
    if (this.chestFocusPane === 'bag') {
      const total = this.farming.inventory.length;
      if (jp.menuRight) {
        if ((this.chestBagSelectedIndex + 1) % cols === 0) {
          this.setChestPane('chest');
        } else {
          this.selectChestBagSlot((this.chestBagSelectedIndex + 1) % total);
        }
      } else if (jp.menuLeft) {
        this.selectChestBagSlot((this.chestBagSelectedIndex - 1 + total) % total);
      } else if (jp.menuDown) {
        this.selectChestBagSlot((this.chestBagSelectedIndex + cols) % total);
      } else if (jp.menuUp) {
        this.selectChestBagSlot((this.chestBagSelectedIndex - cols + total) % total);
      }
      if (jp.confirm || jp.harvestOrInteract) {
        this.transferBagToChest(this.chestBagSelectedIndex);
      }
    } else {
      const total = CHEST_SIZE;
      if (jp.menuLeft) {
        if (this.chestBoxSelectedIndex % cols === 0) {
          this.setChestPane('bag');
        } else {
          this.selectChestBoxSlot((this.chestBoxSelectedIndex - 1 + total) % total);
        }
      } else if (jp.menuRight) {
        this.selectChestBoxSlot((this.chestBoxSelectedIndex + 1) % total);
      } else if (jp.menuDown) {
        this.selectChestBoxSlot((this.chestBoxSelectedIndex + cols) % total);
      } else if (jp.menuUp) {
        this.selectChestBoxSlot((this.chestBoxSelectedIndex - cols + total) % total);
      }
      if (jp.confirm || jp.harvestOrInteract) {
        this.transferChestToBag(this.chestBoxSelectedIndex);
      }
    }
  }

  public openFireplaceCooking(
    source: 'fireplace' | 'campfire' | 'stove' = 'fireplace',
    campfireId?: string
  ): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.cookingOpen = true;
    this.cookingSelectedIndex = 0;
    this.cookingSource = source;
    this.activeCookingCampfireId = campfireId ?? null;
    this.radialOpen = false;
    this.playTone(523.25, 0.06, 0.045);
    this.emitSnapshot(true);
  }

  public closeFireplaceCooking(): void {
    if (!this.cookingOpen) return;
    this.cookingOpen = false;
    this.activeCookingCampfireId = null;
    this.playTone(392, 0.05, 0.04);
    this.emitSnapshot(true);
  }

  public selectCookingRecipe(index: number): void {
    const total = FIREPLACE_RECIPES.length;
    const clamped = ((index % total) + total) % total;
    if (clamped === this.cookingSelectedIndex) return;
    this.cookingSelectedIndex = clamped;
    this.playTone(460 + clamped * 36, 0.04, 0.032);
    this.emitSnapshot();
  }

  public cookFireplaceRecipe(index = this.cookingSelectedIndex): void {
    const recipe = FIREPLACE_RECIPES[index];
    if (!recipe) return;
    this.cookingSelectedIndex = index;
    const lang = this.i18n.getLanguage();

    if (recipe.requiresMuseumSecret && !this.secretCookingRecipeUnlocked) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Doe 3 peças ao Museu de Cinzaverde para desbloquear esta receita secreta!'
          : 'Donate 3 specimens to the Cinzaverde Museum to unlock this secret recipe!',
        'warning'
      );
      this.playTone(210, 0.08, 0.05);
      return;
    }

    if (!canCookFireplaceRecipe(this.farming, recipe, this.secretCookingRecipeUnlocked)) {
      this.pushToast(this.i18n.t('fireplaceMissingToast'), 'warning');
      this.playTone(210, 0.08, 0.05);
      return;
    }

    // Verify space before consuming ingredients
    const hasSpace = this.farming.inventory.some(
      (s) => s.id === null || s.id === recipe.outputItemId
    );
    if (!hasSpace) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.08, 0.05);
      return;
    }

    consumeFireplaceIngredients(this.farming, recipe, this.secretCookingRecipeUnlocked);
    this.farming.addItemToInventory(recipe.outputItemId, 1);
    const isFirstTimeRecipe = !this.cookedRecipeIds.has(recipe.id);
    this.cookedRecipeIds.add(recipe.id);
    this.evaluateAllAchievements();
    this.pushToast(`${this.i18n.t('fireplaceCookedToast')}: ${recipe.names[lang]}`, 'reward');
    this.grantSkillXp('farming', 24);
    if (isFirstTimeRecipe) {
      this.maybeUnlockEventCard([1, 4, 7], 0.85, true);
    }
    this.playTone(587.33, 0.07, 0.05);
    setTimeout(() => this.playTone(783.99, 0.09, 0.045), 65);
    this.emitSnapshot(true);
  }

  private updateFireplaceCookingModal(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.cancel || jp.start) {
      this.closeFireplaceCooking();
      return;
    }
    if (jp.menuDown || jp.menuRight) {
      this.selectCookingRecipe(this.cookingSelectedIndex + 1);
    } else if (jp.menuUp || jp.menuLeft) {
      this.selectCookingRecipe(this.cookingSelectedIndex - 1);
    }
    if (jp.confirm || jp.harvestOrInteract) {
      this.cookFireplaceRecipe(this.cookingSelectedIndex);
    }
  }

  private findMountHorseAcrossMaps(): { map: GameMap; horse: WorldAnimalEntity } | null {
    const outdoorMaps: GameMap[] = [
      this.farmMap,
      this.squareMap,
      this.churchMap,
      this.gymMap,
      this.beachMap,
      this.woodsMap,
      this.graveyardMap,
      this.quarryMap,
      this.waterfallMap,
      this.swampMap,
    ];
    for (const m of outdoorMaps) {
      const found = m.animals.find((a) => a.role === 'mount');
      if (found) return { map: m, horse: found };
    }
    return null;
  }

  private isPlayerSpotFree(x: number, y: number, targetMap: GameMap): boolean {
    const r = 11;
    if (x < 32 || y < 32 || x > targetMap.width - 32 || y > targetMap.height - 32) {
      return false;
    }
    for (const c of targetMap.colliders) {
      if (x + r > c.x && x - r < c.x + c.w && y + r > c.y && y - r < c.y + c.h) {
        return false;
      }
    }
    return true;
  }

  public dismountHorse(silent = false): void {
    if (!this.player.isMountedOnHorse) return;
    this.player.isMountedOnHorse = false;

    const located = this.findMountHorseAcrossMaps();
    if (located) {
      const { map: sourceMap, horse } = located;
      horse.mountedHidden = false;
      horse.dir =
        this.player.facing === 'south'
          ? 'down'
          : this.player.facing === 'north'
          ? 'up'
          : this.player.facing === 'west'
          ? 'left'
          : 'right';
      horse.facingLeft = this.player.facing === 'west';

      const isOutdoors = !isInteriorMap(this.currentMap) && this.currentMap !== 'mines';
      if (isOutdoors) {
        // Keep horse persistent right on the current outdoor map — NEVER delete it!
        if (sourceMap !== this.map) {
          const idx = sourceMap.animals.indexOf(horse);
          if (idx >= 0) sourceMap.animals.splice(idx, 1);
          if (!this.map.animals.includes(horse)) {
            this.map.animals.push(horse);
          }
        }
        const hx = Math.max(48, Math.min(this.map.width - 48, this.player.x));
        const hy = Math.max(48, Math.min(this.map.height - 48, this.player.y));
        horse.x = hx;
        horse.y = hy;
        horse.homeX = hx;
        horse.homeY = hy;
        horse.bounds = {
          minX: Math.max(40, hx - 120),
          maxX: Math.min(this.map.width - 40, hx + 120),
          minY: Math.max(40, hy - 120),
          maxY: Math.min(this.map.height - 40, hy + 120),
        };
        horse.targetX = hx;
        horse.targetY = hy;
        horse.waitTimer = 3.2;

        // Position protagonist cleanly on a free adjacent non-colliding tile
        if (!silent) {
          const offsets: Array<[number, number]> = [
            [36, 0],
            [-36, 0],
            [0, 36],
            [0, -36],
            [32, 32],
            [-32, 32],
            [32, -32],
            [-32, -32],
          ];
          for (const [dx, dy] of offsets) {
            const tx = hx + dx;
            const ty = hy + dy;
            if (this.isPlayerSpotFree(tx, ty, this.map)) {
              this.player.x = tx;
              this.player.y = ty;
              break;
            }
          }
        }
      } else {
        // Silent dismount indoors or overnight: safely return horse to the farm pasture
        if (sourceMap !== this.farmMap) {
          const idx = sourceMap.animals.indexOf(horse);
          if (idx >= 0) sourceMap.animals.splice(idx, 1);
          if (!this.farmMap.animals.includes(horse)) {
            this.farmMap.animals.push(horse);
          }
        }
        horse.x = horse.homeX;
        horse.y = horse.homeY;
        horse.targetX = horse.x;
        horse.targetY = horse.y;
      }
    }

    if (!silent) {
      this.pushToast(this.i18n.t('horseDismountedToast'), 'reward');
      this.playTone(392, 0.07, 0.045);
      this.emitSnapshot(true);
    }
  }

  private harvestWildFlower(fl: WildFlowerNode): void {
    const hasGatherer = this.characterStats.hasProfession('botany_gatherer');
    const qty = hasGatherer && Math.random() < 0.3 ? 2 : 1;
    const added = this.farming.addItemToInventory(fl.itemId, qty);
    if (!added) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.08, 0.05);
      return;
    }
    fl.collected = true;
    this.totalFlowersHarvested += 1;
    const lang = this.i18n.getLanguage();
    const itemName = ITEM_CATALOG[fl.itemId].names[lang];
    this.farming.spawnBurst(fl.x, fl.y - 8, '#D9B45B', '#3FE0A0', 10);
    this.farming.spawnFloatingText(fl.x, fl.y - 20, `+${qty} ${itemName}`, '#3FE0A0');
    this.pushToast(`${itemName} · ${this.i18n.t('flowerPickedToast')}`, 'reward');
    this.grantSkillXp('botany', 12);
    this.playTone(622.25, 0.06, 0.045);
    setTimeout(() => this.playTone(830.61, 0.08, 0.04), 55);
    this.emitSnapshot(true);
  }

  private harvestNatureProp(prop: WorldProp): void {
    if (!prop.harvestKind || prop.harvested || prop.stump) return;
    const lang = this.i18n.getLanguage();
    const itemId: ItemId =
      prop.harvestKind === 'berries'
        ? 'forage_wild_berries'
        : prop.harvestKind === 'pinecone'
        ? 'forage_pinecone'
        : prop.harvestKind === 'swamp_mushroom'
        ? 'forage_swamp_mushroom'
        : 'forage_apple';
    const qty =
      prop.harvestKind === 'berries'
        ? 1 + Math.floor(Math.random() * 3) // 1–3 Frutas Silvestres
        : 1 + Math.floor(Math.random() * 2); // 1–2 Pinhas, Maçãs ou Cogumelos do Pântano

    const added = this.farming.addItemToInventory(itemId, qty);
    if (!added) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.08, 0.05);
      return;
    }

    prop.harvested = true;
    prop.regrowDaysLeft = 2;
    prop.shakeTimer = 0.28;

    const cx = prop.x + prop.w * 0.5;
    const cy = prop.kind === 'tree' ? prop.sortY - 22 : prop.y + prop.h * 0.4;
    const burstPrimary =
      prop.harvestKind === 'berries'
        ? '#D94B6A'
        : prop.harvestKind === 'pinecone'
        ? '#C28B4E'
        : prop.harvestKind === 'swamp_mushroom'
        ? '#3FE0A0'
        : '#E05252';
    const burstSecondary = prop.harvestKind === 'swamp_mushroom' ? '#A8F5D4' : '#4E8B5A';
    const itemName = ITEM_CATALOG[itemId].names[lang];

    this.farming.spawnBurst(cx, cy, burstPrimary, burstSecondary, 11);
    this.farming.spawnFloatingText(cx, cy - 16, `+${qty} ${itemName}`, '#F5CC58');
    // 25% chance to drop a Tree Seed when harvesting fruit/pinecones from trees
    let seedDropText = '';
    if (prop.kind === 'tree' && (prop.harvestKind === 'apple' || prop.harvestKind === 'pinecone')) {
      if (Math.random() < 0.25) {
        const seedId: ItemId = prop.harvestKind === 'apple' ? 'seed_tree_fruit' : 'seed_tree_common';
        if (this.farming.addItemToInventory(seedId, 1)) {
          const seedLabel = ITEM_CATALOG[seedId].names[lang];
          seedDropText = ` · +1 ${seedLabel}`;
          this.farming.spawnFloatingText(cx, cy - 30, `+1 ${seedLabel}`, '#3FE0A0');
        }
      }
    }
    this.pushToast(
      lang === 'pt-BR'
        ? `Colheu +${qty} ${itemName}!${seedDropText}`
        : `Gathered +${qty} ${itemName}!${seedDropText}`,
      'reward'
    );
    this.grantSkillXp('botany', prop.harvestKind === 'swamp_mushroom' ? 14 : 10);
    this.audio.playHarvest();
    this.emitSnapshot(true);
  }

  private addAnimalFriendship(species: string, delta: number): number {
    const prev = this.animalFriendship[species] ?? 0;
    const next = Math.min(100, prev + delta);
    this.animalFriendship[species] = next;
    return Math.min(5, Math.floor(next / 20));
  }

  private interactWithAnimal(animal: WorldAnimalEntity): void {
    const lang = this.i18n.getLanguage();
    const animalName = animal.names[lang];

    // Strict rule: ALL animals remain 100% silent (hearts + persistent Animal Friendship bar only, NEVER dialogue!)
    if (animal.role === 'mount') {
      if (isInteriorMap(this.currentMap) || this.currentMap === 'mines') {
        this.pushToast(this.i18n.t('horseNoIndoorsToast'), 'warning');
        return;
      }
      if (!animal.pettedToday) {
        animal.pettedToday = true;
        this.addAnimalFriendship(animal.species, 10);
      }
      this.player.isMountedOnHorse = true;
      animal.mountedHidden = true;
      this.farming.spawnBurst(this.player.x, this.player.y - 12, '#D9B45B', '#EFE4CE', 10);
      this.pushToast(this.i18n.t('horseMountedToast'), 'reward');
      this.playTone(523.25, 0.07, 0.05);
      setTimeout(() => this.playTone(659.25, 0.09, 0.045), 60);
      this.emitSnapshot(true);
      return;
    }

    if (animal.role === 'pet') {
      const petState = animal.petId
        ? this.ownedPets.find((p) => p.id === animal.petId) ?? null
        : null;
      const equippedSlot = this.farming.getEquippedSlot();
      const feedingPetFood = equippedSlot.id === 'pet_food' && (equippedSlot.quantity ?? 0) > 0;

      if (petState && feedingPetFood) {
        this.farming.consumeOneFromSlot(this.farming.selectedSlot);
        petState.fedToday = true;
        if (!petState.caredToday) {
          petState.caredToday = true;
          petState.daysCared += 1;
        }
        petState.daysCared += 1; // Special Pet Food accelerates growth!
        petState.friendship = Math.min(500, petState.friendship + 75);
        animal.pettedToday = true;
        this.totalAnimalsPetted += 1;
        this.addAnimalFriendship(animal.species, 18);
        this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 6);
        this.farming.spawnBurst(animal.x, animal.y - 16, '#D9B45B', '#D65A6D', 14);
        this.farming.spawnFloatingText(animal.x, animal.y - 34, '♥ +75', '#D9B45B');
        const grew = this.tryGrowOwnedPet(petState, animal.x, animal.y);
        if (!grew) {
          const heartsNow = Math.min(5, Math.floor(petState.friendship / 100));
          const stageBadge =
            petState.stage === 'adult'
              ? lang === 'pt-BR'
                ? 'Adulto'
                : 'Adult'
              : lang === 'pt-BR'
              ? `Filhote · ${Math.min(5, petState.daysCared)}/5d`
              : `Baby · ${Math.min(5, petState.daysCared)}/5d`;
          this.pushToast(
            lang === 'pt-BR'
              ? `🍖 ${petState.name} (${stageBadge} · ${heartsNow}/5 ♥) adorou a Ração Especial!`
              : `🍖 ${petState.name} (${stageBadge} · ${heartsNow}/5 ♥) loved the Special Pet Food!`,
            'affinity'
          );
        }
        this.playTone(659.25, 0.06, 0.045);
        setTimeout(() => this.playTone(880, 0.08, 0.04), 60);
        this.emitSnapshot(true);
        return;
      }

      if (animal.pettedToday) {
        this.farming.spawnFloatingText(animal.x, animal.y - 32, '♥', '#D65A6D');
        this.pushToast(`${animalName}: ${this.i18n.t('petAlreadyPettedToast')}`, 'affinity');
        this.playTone(493.88, 0.05, 0.035);
        return;
      }
      animal.pettedToday = true;
      this.totalAnimalsPetted += 1;
      const hearts = this.addAnimalFriendship(animal.species, 12);
      const energyBoost = hearts >= 3 ? 8 : 5;
      this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + energyBoost);
      this.farming.spawnBurst(animal.x, animal.y - 16, '#D65A6D', '#EFE4CE', 10);
      this.farming.spawnFloatingText(animal.x, animal.y - 34, `♥ +${energyBoost}`, '#3FE0A0');

      if (petState) {
        if (!petState.caredToday) {
          petState.caredToday = true;
          petState.daysCared += 1;
        }
        petState.friendship = Math.min(500, petState.friendship + 45);
        const grew = this.tryGrowOwnedPet(petState, animal.x, animal.y);
        if (!grew) {
          const petHearts = Math.min(5, Math.floor(petState.friendship / 100));
          const stageNote =
            petState.stage === 'adult'
              ? lang === 'pt-BR'
                ? 'Adulto'
                : 'Adult'
              : lang === 'pt-BR'
              ? `Filhote · ${Math.min(5, petState.daysCared)}/5d`
              : `Baby · ${Math.min(5, petState.daysCared)}/5d`;
          this.pushToast(
            `${petState.name} (${stageNote} · ${petHearts}/5 ♥) · ${this.i18n.t('petEnergizedToast')}`,
            'affinity'
          );
        }
      } else {
        this.pushToast(`${animalName} (${hearts}/5 ♥) · ${this.i18n.t('petEnergizedToast')}`, 'affinity');
      }
      this.playTone(587.33, 0.06, 0.045);
      setTimeout(() => this.playTone(783.99, 0.08, 0.04), 60);
      this.emitSnapshot(true);
      return;
    }

    if (animal.role === 'livestock') {
      if (animal.collectedToday) {
        this.farming.spawnFloatingText(animal.x, animal.y - 32, '♥', '#D9B45B');
        this.pushToast(`${animalName}: ${this.i18n.t('animalAlreadyCollectedToast')}`, 'affinity');
        this.playTone(440, 0.05, 0.035);
        return;
      }
      const produceId =
        animal.altProduceItemId && (this.timeManager.exportState().day % 2 === 0)
          ? animal.altProduceItemId
          : animal.produceItemId;
      if (!produceId) return;
      const hearts = this.addAnimalFriendship(animal.species, 12);
      // Loyal Animal Friendship Bonus: 3+ hearts grants bonus produce quality (+1 extra product!)
      const yieldQty = hearts >= 3 ? 2 : 1;
      const added = this.farming.addItemToInventory(produceId, yieldQty);
      if (!added) {
        this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
        this.playTone(210, 0.08, 0.05);
        return;
      }
      animal.collectedToday = true;
      animal.pettedToday = true;
      this.totalAnimalProductsCollected += yieldQty;
      this.totalAnimalsPetted += 1;
      // Caring kindly for livestock improves hidden Goodness (-3)
      this.adjustMorality(-3);
      const itemName = ITEM_CATALOG[produceId].names[lang];
      this.farming.spawnBurst(animal.x, animal.y - 16, '#D9B45B', '#3FE0A0', 12);
      this.farming.spawnFloatingText(animal.x, animal.y - 34, `♥ +${yieldQty} ${itemName}`, '#D9B45B');
      this.pushToast(
        `${animalName} (${hearts}/5 ♥) · ${this.i18n.t('animalCollectedToast')}: +${yieldQty} ${itemName}`,
        'reward'
      );
      this.grantSkillXp('farming', hearts >= 3 ? 18 : 14);
      this.playTone(587.33, 0.07, 0.05);
      setTimeout(() => this.playTone(880, 0.09, 0.04), 65);
      this.emitSnapshot(true);
      return;
    }

    // Silent Wildlife & Swamp Animals (Sapo, Jacaré, Garça, Coelho, Cervo, Raposa, Coruja)
    if (!animal.pettedToday) {
      animal.pettedToday = true;
      this.totalAnimalsPetted += 1;
      const hearts = this.addAnimalFriendship(animal.species, 10);
      this.farming.spawnBurst(animal.x, animal.y - 14, '#3FE0A0', '#D9B45B', 9);
      this.farming.spawnFloatingText(animal.x, animal.y - 32, '♥', '#3FE0A0');
      this.pushToast(
        lang === 'pt-BR'
          ? `${animalName} (${hearts}/5 ♥) apreciou teu gesto silencioso.`
          : `${animalName} (${hearts}/5 ♥) appreciated your quiet kindness.`,
        'affinity'
      );
      this.playTone(698.46, 0.055, 0.04);
      this.emitSnapshot(true);
      return;
    }

    this.farming.spawnFloatingText(animal.x, animal.y - 32, '♥', '#3FE0A0');
    this.playTone(698.46, 0.045, 0.03);
  }

  private tryGrowOwnedPet(pet: OwnedPetState, fxX: number, fxY: number): boolean {
    if (pet.stage !== 'baby') return false;
    if (pet.daysCared < 5 && pet.friendship < 300) return false;
    pet.stage = 'adult';
    this.farmMap.syncOwnedPets(this.ownedPets);
    this.farming.spawnBurst(fxX, fxY - 18, '#D9B45B', '#3FE0A0', 22);
    const lang = this.i18n.getLanguage();
    this.farming.spawnFloatingText(
      fxX,
      fxY - 40,
      lang === 'pt-BR' ? '★ ADULTO!' : '★ ADULT!',
      '#D9B45B'
    );
    const perkNote =
      pet.species === 'cachorro'
        ? lang === 'pt-BR'
          ? 'Agora ele desenterra tesouros e sementes extras toda manhã!'
          : 'They now dig up bonus farm treasures and seeds every morning!'
        : pet.species === 'gato'
        ? lang === 'pt-BR'
          ? 'Agora ele deixa peixes e mimos surpresa na porta toda manhã!'
          : 'They now leave surprise fish and gifts by your door every morning!'
        : lang === 'pt-BR'
        ? 'Agora ele voa ao seu lado e sinaliza Cartas Lendárias e recursos raros!'
        : 'They now fly beside you and alert you to nearby Legend Cards and rare finds!';
    this.pushToast(
      lang === 'pt-BR'
        ? `✨ ${pet.name} cresceu e agora é Adulto! ${perkNote}`
        : `✨ ${pet.name} grew up and is now an Adult! ${perkNote}`,
      'reward'
    );
    this.playCardDiscoveryChime();
    return true;
  }

  public resizeViewport(cssW: number, cssH: number): void {
    this.renderer.resizeViewport(cssW, cssH);
  }

  private isHeldWeaponItemId(id: ItemId | null): boolean {
    return (
      id === 'rusty_sword' ||
      id === 'gear_sword_iron' ||
      id === 'gear_sword_mist' ||
      id === 'gear_war_hammer' ||
      id === 'gear_mist_staff' ||
      id === 'gear_shadow_blade' ||
      id === 'gear_forest_bow' ||
      id === 'gear_solar_sword'
    );
  }

  private tryAttackWorldHostiles(): boolean {
    const equipped = this.farming.getEquippedSlot();
    const activeWeapon = this.isHeldWeaponItemId(equipped.id) ? equipped.id : null;

    // Forest Bow (Arco do Bosque): fires emerald arrows in facing direction ONLY when actually selected in hand!
    if (activeWeapon === 'gear_forest_bow' && !isInteriorMap(this.currentMap)) {
      if (this.isUniversalItemBroken(activeWeapon)) {
        this.notifyBrokenUniversalItem(activeWeapon);
        return true;
      }
      if (this.attackCooldown > 0) return true;
      this.consumeUniversalDurability(activeWeapon, 1);
      this.attackCooldownMax = 0.55;
      this.attackCooldown = 0.55;
      const bonuses = this.getEquipmentBonuses();
      const dex = this.characterStats.attributes.dexterity;
      const dmgFoodMult = 1 + this.getFoodBuffPct('damage') / 100;
      const arrowDamage = Math.round((28 + bonuses.attack + dex * 2.2) * dmgFoodMult);
      this.map.spawnWorldArrow(
        this.player.x,
        this.player.y,
        this.player.facing,
        arrowDamage
      );
      this.player.triggerAction('rusty_sword');
      this.farming.spawnBurst(this.player.x, this.player.y - 10, '#3FE0A0', '#B8FFE5', 6);
      this.playTone(540, 0.045, 0.04);
      setTimeout(() => this.playTone(760, 0.055, 0.03), 35);
      this.emitSnapshot(true);
      return true;
    }

    // Mist Staff (Cajado da Bruma): fires glowing emerald arcane bolt on ANY external map!
    if (activeWeapon === 'gear_mist_staff' && !isInteriorMap(this.currentMap)) {
      if (this.isUniversalItemBroken(activeWeapon)) {
        this.notifyBrokenUniversalItem(activeWeapon);
        return true;
      }
      if (this.attackCooldown > 0) return true;
      this.consumeUniversalDurability(activeWeapon, 1);
      this.attackCooldownMax = 0.45;
      this.attackCooldown = 0.45;
      const bonuses = this.getEquipmentBonuses();
      const wisdom = this.characterStats.attributes.wisdom;
      const hasFighterProf = this.characterStats.hasProfession('combat_fighter');
      const dmgFoodMult = 1 + this.getFoodBuffPct('damage') / 100;
      const boltDamage = Math.round(
        (16 + wisdom * 4.5 + Math.max(0, bonuses.attack) * 0.85) *
          (hasFighterProf ? 1.15 : 1) *
          dmgFoodMult
      );
      this.map.spawnWorldMistBolt(
        this.player.x,
        this.player.y,
        this.player.facing,
        boltDamage
      );
      this.player.triggerAction('rusty_sword');
      this.farming.spawnBurst(this.player.x, this.player.y - 10, '#3FE0A0', '#A6FFE0', 7);
      this.playTone(783.99, 0.06, 0.045);
      setTimeout(() => this.playTone(1046.5, 0.07, 0.035), 40);
      this.emitSnapshot(true);
      return true;
    }

    const hasHostilesHere =
      this.map.hostiles.some((h) => !h.defeated && !h.fadingOut) &&
      (this.currentMap === 'catacombs' ||
        this.currentMap === 'swamp' ||
        this.currentMap === 'graveyard');
    const hasHuntableAnimalsHere = this.map.animals.some(
      (a) => !a.hunted && !a.mountedHidden && a.role !== 'pet'
    );
    if (!hasHostilesHere && !hasHuntableAnimalsHere) return false;

    const isHeavyTool = equipped.id === 'axe' || equipped.id === 'iron_pickaxe';
    const isHeldCombatItem = activeWeapon !== null || isHeavyTool;
    if (!isHeldCombatItem) {
      // Allow short-range unarmed punch (1-2 minimal damage, zero weapon/tool drawn) when empty-handed or holding a non-tool/non-edible/non-seed item
      const isNonCombatUtility =
        equipped.id !== null &&
        (equipped.kind === 'tool' ||
          equipped.id === 'hoe' ||
          equipped.id === 'watering_can' ||
          equipped.id === 'fishing_rod_basic' ||
          equipped.id === 'fishing_rod_fiber' ||
          equipped.id === 'mine_bomb' ||
          equipped.kind === 'seed' ||
          isEdibleItem(equipped.kind));
      if (isNonCombatUtility) return false;

      const nearbyAnimalForPunch = this.map.animals.some(
        (a) =>
          !a.hunted &&
          !a.mountedHidden &&
          a.role !== 'pet' &&
          Math.hypot(a.x - this.player.x, a.y - this.player.y) <= 44
      );
      if (!hasHostilesHere && !nearbyAnimalForPunch) return false;
      if (this.attackCooldown > 0) return true;

      this.attackCooldownMax = 0.3;
      this.attackCooldown = 0.3;
      const punchDmg = Math.random() < 0.5 ? 1 : 2;
      const punchRange = 36;
      const dirVec = this.player.getDirectionVector(this.player.facing);
      const px = this.player.x + dirVec.x * 18;
      const py = this.player.y + dirVec.y * 16;

      this.player.triggerAction('unarmed', px, py);
      this.mines.activeSlash = {
        x: px,
        y: py,
        facing: this.player.facing,
        timer: 0.14,
        duration: 0.14,
        isCrit: false,
        style: 'punch',
      };

      const hits = hasHostilesHere
        ? this.map.strikeHostiles(this.player.x, this.player.y, this.player.facing, punchRange, punchDmg)
        : [];
      const animalHits = nearbyAnimalForPunch
        ? this.map.strikeAnimals(this.player.x, this.player.y, this.player.facing, punchRange, punchDmg)
        : [];

      const totalHitCount = hits.length + animalHits.length;
      this.playTone(totalHitCount > 0 ? 155 : 195, 0.055, totalHitCount > 0 ? 0.048 : 0.025);

      if (animalHits.length > 0) {
        this.processAnimalHuntingHits(animalHits, false);
      }

      const lang = this.i18n.getLanguage();
      for (const hit of hits) {
        const h = hit.hostile;
        this.farming.spawnBurst(h.x, h.y - 12, '#EFE4CE', '#D6C7B2', 5);
        this.farming.spawnFloatingText(h.x, h.y - 32, `-${hit.damage}`, '#EFE4CE');
        if (hit.defeated) {
          const goldGain =
            h.kind === 'espectro' ? 40 : h.kind === 'graveyard_spirit' ? 35 : 32;
          this.farming.gold += goldGain;
          this.farming.dailyGoldEarned += goldGain;
          this.grantSkillXp('combat', h.kind === 'graveyard_spirit' ? 30 : 28);
          this.farming.spawnFloatingText(h.x, h.y - 48, `+${goldGain}g`, '#D9B45B');
          let dropText = '';
          if (h.kind === 'graveyard_spirit' && Math.random() < 0.75) {
            if (this.farming.addItemToInventory('mist_essence', 1)) {
              dropText = ` · +1 ${ITEM_CATALOG.mist_essence.names[lang]}`;
            }
          }
          this.pushToast(
            lang === 'pt-BR'
              ? `👊 ${h.names['pt-BR']} derrotado! +${goldGain} Ouro${dropText}`
              : `👊 ${h.names.en} defeated! +${goldGain} Gold${dropText}`,
            'reward'
          );
          this.audio.playCoins();
        }
      }
      this.emitSnapshot(true);
      return true;
    }
    // Heavy gathering tools (Axe/Pickaxe) NEVER hijack outdoor swings unless a hostile/huntable animal
    // is actually in strike range AND no choppable tree/twig/breakable rock is targeted ahead!
    if (isHeavyTool) {
      const hasCloseHostile =
        hasHostilesHere &&
        this.map.hostiles.some(
          (h) => Math.hypot(h.x - this.player.x, h.y - this.player.y) <= 76
        );
      const hasCloseAnimal = this.map.animals.some(
        (a) =>
          !a.hunted &&
          !a.mountedHidden &&
          a.role !== 'pet' &&
          Math.hypot(a.x - this.player.x, a.y - this.player.y) <= 72
      );
      if (!hasCloseHostile && !hasCloseAnimal) {
        return false;
      }
      const hasGatherTarget =
        (equipped.id === 'axe' &&
          Boolean(
            this.map.findTargetChoppableTree(this.player.x, this.player.y, this.player.facing) ||
              this.map.findTargetFarmTwig(this.player.x, this.player.y, this.player.facing)
          )) ||
        (equipped.id === 'iron_pickaxe' &&
          Boolean(
            this.map.findTargetBreakableRock(this.player.x, this.player.y, this.player.facing)
          ));
      if (!hasCloseHostile && hasGatherTarget) {
        return false;
      }
    }
    // Block attack completely if active tool/weapon has 0 durability!
    const attackItemId = equipped.id ?? activeWeapon;
    if (attackItemId && this.isUniversalItemBroken(attackItemId)) {
      this.notifyBrokenUniversalItem(attackItemId);
      return true;
    }
    if (this.attackCooldown > 0) return true;

    const isHammer = activeWeapon === 'gear_war_hammer';
    const isDagger = activeWeapon === 'gear_shadow_blade';
    const isSolar = activeWeapon === 'gear_solar_sword';
    const isStarterWoodSword = activeWeapon === 'rusty_sword' && this.toolLevels.rusty_sword <= 1;
    this.attackCooldownMax = isHammer
      ? 1.15
      : isHeavyTool
      ? 0.6
      : isDagger
      ? 0.32
      : isSolar
      ? 0.44
      : isStarterWoodSword
      ? 0.48
      : 0.45;
    this.attackCooldown = this.attackCooldownMax;

    const bonuses = this.getEquipmentBonuses();
    const combatLevel =
      this.characterStats.getSnapshot().skills.find((s) => s.id === 'combat')?.level ?? 1;
    const swordTierBonus = (this.toolLevels.rusty_sword - 1) * 5;
    const baseDamage = isSolar
      ? 48
      : isDagger
      ? 34
      : activeWeapon === 'gear_war_hammer'
      ? 34
      : activeWeapon === 'gear_mist_staff'
      ? 30
      : equipped.id === 'rusty_sword'
      ? 24 + swordTierBonus
      : equipped.id === 'axe' || equipped.id === 'iron_pickaxe'
      ? 18 + ((equipped.id === 'axe' ? this.toolLevels.axe : this.toolLevels.iron_pickaxe) - 1) * 3
      : this.equipment.weapon
      ? 22 + swordTierBonus
      : 12;
    const critChance = isDagger ? 0.35 : isSolar ? 0.22 : 0.1;
    const isCrit = Math.random() < critChance;
    const dmgFoodMult = 1 + this.getFoodBuffPct('damage') / 100;
    const totalDamage = Math.round(
      (baseDamage + bonuses.attack + combatLevel * 2) * dmgFoodMult * (isCrit ? 1.7 : 1)
    );
    const range = activeWeapon === 'gear_mist_staff' ? 88 : isSolar ? 76 : 66;

    this.player.triggerAction(
      equipped.id === 'axe' ? 'axe' : equipped.id === 'iron_pickaxe' ? 'iron_pickaxe' : 'rusty_sword'
    );
    if (!isHeavyTool) {
      this.mines.activeSlash = {
        x: this.player.x,
        y: this.player.y,
        facing: this.player.facing,
        timer: isDagger ? 0.14 : 0.19,
        duration: isDagger ? 0.14 : 0.19,
        isCrit,
        style: isDagger ? 'dagger' : isSolar ? 'solar' : activeWeapon === 'gear_war_hammer' ? 'hammer' : 'sword',
      };
    }
    const hits = hasHostilesHere
      ? this.map.strikeHostiles(this.player.x, this.player.y, this.player.facing, range, totalDamage)
      : [];
    const animalHits = hasHuntableAnimalsHere
      ? this.map.strikeAnimals(this.player.x, this.player.y, this.player.facing, range, totalDamage)
      : [];

    const totalHitCount = hits.length + animalHits.length;
    if (totalHitCount > 0) {
      const wearId = equipped.id ?? activeWeapon ?? 'rusty_sword';
      this.consumeUniversalDurability(wearId, 1);
    }
    this.audio.playSword(totalHitCount > 0, isCrit || isSolar);

    if (animalHits.length > 0) {
      this.processAnimalHuntingHits(animalHits, isCrit);
    }

    if (totalHitCount === 0) {
      return activeWeapon !== null;
    }

    const lang = this.i18n.getLanguage();
    for (const hit of hits) {
      const h = hit.hostile;
      this.farming.spawnBurst(
        h.x,
        h.y - 14,
        isSolar ? '#FFE27A' : isDagger ? '#C084FC' : h.kind === 'espectro' ? '#6FE8C4' : '#D9B45B',
        '#EFE4CE',
        hit.defeated ? 16 : isCrit ? 12 : 8
      );
      this.farming.spawnFloatingText(
        h.x,
        h.y - 34,
        isCrit ? `CRIT -${hit.damage}!` : `-${hit.damage}`,
        isCrit ? (isDagger ? '#C084FC' : '#FFE27A') : '#EFE4CE'
      );
      if (hit.defeated) {
        const goldGain =
          h.kind === 'espectro' ? 40 : h.kind === 'graveyard_spirit' ? 35 : 32;
        this.farming.gold += goldGain;
        this.farming.dailyGoldEarned += goldGain;
        this.grantSkillXp('combat', h.kind === 'graveyard_spirit' ? 30 : 28);
        this.farming.spawnFloatingText(h.x, h.y - 48, `+${goldGain}g`, '#D9B45B');
        let dropText = '';
        const dropChance = h.kind === 'graveyard_spirit' ? 0.78 : 0.45;
        if (Math.random() < dropChance) {
          const dropId: ItemId =
            h.kind === 'graveyard_spirit'
              ? 'mist_essence'
              : h.kind === 'espectro'
              ? Math.random() < 0.55
                ? 'ancient_relic'
                : 'emerald_crystal'
              : 'forage_swamp_mushroom';
          if (this.farming.addItemToInventory(dropId, 1)) {
            dropText = ` · +1 ${ITEM_CATALOG[dropId].names[lang]}`;
          }
        }
        this.pushToast(
          lang === 'pt-BR'
            ? `⚔️ ${h.names['pt-BR']} derrotado! +${goldGain} Ouro${dropText}`
            : `⚔️ ${h.names.en} defeated! +${goldGain} Gold${dropText}`,
          'reward'
        );
        this.audio.playCoins();
      }
    }
    this.emitSnapshot(true);
    return true;
  }

  private adjustMorality(delta: number): void {
    this.morality = Math.max(-100, Math.min(100, Math.round(this.morality + delta)));
    this.syncGoodnessMaxEnergyBonus();
  }

  /**
   * Hidden Goodness vs. Evil Asymmetry:
   * - Goodness (-25, -50, -75, -100): +15 Max Energy (up to 160), +4% move speed (up to +16%) per tier,
   *   and -15% tilling/watering energy cost at max Goodness (-100). NEVER grants extra gold or shop discounts.
   * - Evil (+): 0 physical energy/speed bonus; grants +15% sell prices at the Shadow Market & forbidden crops.
   */
  private getGoodnessPhysicalBonuses(): {
    maxEnergyBonus: number;
    moveSpeedPct: number;
    sleepVigorBonus: number;
    farmEnergyDiscount: number;
  } {
    const goodness = Math.max(0, -this.morality);
    const tiers = Math.min(4, Math.floor(goodness / 25));
    if (tiers <= 0) {
      return { maxEnergyBonus: 0, moveSpeedPct: 0, sleepVigorBonus: 0, farmEnergyDiscount: 0 };
    }
    return {
      maxEnergyBonus: tiers * 15,
      moveSpeedPct: tiers * 4,
      sleepVigorBonus: tiers * 5,
      farmEnergyDiscount: goodness >= 100 ? 0.15 : 0,
    };
  }

  private syncGoodnessMaxEnergyBonus(): void {
    const targetBonus = this.getGoodnessPhysicalBonuses().maxEnergyBonus;
    const diff = targetBonus - this.appliedGoodnessMaxEnergyBonus;
    if (diff !== 0) {
      this.farming.maxEnergy = Math.max(100, this.farming.maxEnergy + diff);
      if (diff > 0) {
        this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + diff);
      } else {
        this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy);
      }
      this.appliedGoodnessMaxEnergyBonus = targetBonus;
    }
  }

  private processAnimalHuntingHits(
    animalHits: Array<{ animal: WorldAnimalEntity; defeated: boolean; damage: number }>,
    isCrit = false
  ): void {
    const lang = this.i18n.getLanguage();
    for (const hit of animalHits) {
      const a = hit.animal;
      this.farming.spawnBurst(a.x, a.y - 12, '#C83E4D', '#EFE4CE', hit.defeated ? 16 : 8);
      this.farming.spawnFloatingText(
        a.x,
        a.y - 32,
        isCrit ? `CRIT -${hit.damage}!` : `-${hit.damage}`,
        '#FF8A8A'
      );
      if (!hit.defeated) continue;

      let meatId: ItemId = 'meat_game';
      let evilDelta = 15;
      if (a.species === 'galinha' || a.species === 'pato' || a.species === 'corvo' || a.species === 'gaivota') {
        meatId = 'meat_poultry';
        evilDelta = 12;
      } else if (a.species === 'vaca' || a.species === 'cabra' || a.species === 'ovelha') {
        meatId = 'meat_beef';
        evilDelta = 18;
      } else if (a.species === 'porco') {
        meatId = 'meat_pork';
        evilDelta = 16;
      } else {
        meatId = 'meat_game';
        evilDelta = 15;
      }

      // Strong hidden Maldade increase (+12 to +18 per hunted animal; NEVER shown numerically!)
      this.adjustMorality(evilDelta);

      // Remove slaughtered farm livestock from ownedFarmAnimals so loss is persistent
      if (this.currentMap === 'farm' && (a.role === 'livestock' || a.role === 'mount')) {
        const adoptedMap: Partial<Record<WorldAnimalEntity['species'], 'chicken' | 'duck' | 'cow' | 'goat' | 'sheep' | 'pig' | 'horse'>> = {
          galinha: 'chicken',
          pato: 'duck',
          vaca: 'cow',
          cabra: 'goat',
          ovelha: 'sheep',
          porco: 'pig',
          cavalo: 'horse',
        };
        const key = adoptedMap[a.species];
        if (key) {
          const idx = this.adoptedAnimals.indexOf(key);
          if (idx >= 0) {
            this.adoptedAnimals.splice(idx, 1);
          }
        }
      }

      const qty = meatId === 'meat_beef' || meatId === 'meat_pork' ? 2 : 1;
      const added = this.farming.addItemToInventory(meatId, qty);
      const meatName = ITEM_CATALOG[meatId].names[lang];
      this.farming.spawnFloatingText(a.x, a.y - 46, `+${qty} ${meatName}`, '#E38B96');
      this.pushToast(
        added
          ? `+${qty} ${meatName}`
          : this.i18n.t('inventoryFullToast'),
        added ? 'reward' : 'warning'
      );
    }
    this.emitSnapshot(true);
  }

  private handleDialogueCustomAction(actionId: string): void {
    const lang = this.i18n.getLanguage();
    if (actionId === 'open_flag_quiz') {
      this.dialogue.cancel();
      this.openMinigame('flag_quiz');
      return;
    }
    if (actionId === 'open_barn_chest') {
      this.dialogue.cancel();
      this.openHouseChest();
      return;
    }
    if (actionId === 'claim_barn_mist_compost') {
      const timeSnap = this.timeManager.getSnapshot();
      const dayStamp = timeSnap.year * 400 + timeSnap.day;
      if (this.barnMistCompostClaimedDay !== dayStamp) {
        this.barnMistCompostClaimedDay = dayStamp;
        const seedId: ItemId =
          timeSnap.season === 'summer'
            ? 'seed_golden_wheat'
            : timeSnap.season === 'autumn'
            ? 'seed_ash_fennel'
            : 'seed_mist_turnip';
        this.farming.addItemToChestOrInventory(seedId, 2);
        this.grantSkillXp('farming', 16);
        const bz = this.map.barnMistBenchZone;
        if (bz) {
          this.farming.spawnBurst(bz.x, bz.y - 8, '#3FE0A0', '#D9B45B', 20);
        }
        const seedName = ITEM_CATALOG[seedId]?.names[lang] ?? seedId;
        this.pushToast(
          lang === 'pt-BR'
            ? `✨ Composto da Bruma colhido! +2× ${seedName} e +16 XP Agricultura.`
            : `✨ Mist Compost gathered! +2× ${seedName} & +16 Farming XP.`,
          'reward'
        );
        this.playTone(659.25, 0.08, 0.045);
        this.emitSnapshot(true);
      }
      return;
    }
    if (actionId.startsWith('reveal_twins_prank:') || actionId === 'reveal_and_open_tailor') {
      const timeSnap = this.timeManager.getSnapshot();
      const targetNpc =
        actionId === 'reveal_and_open_tailor'
          ? 'beatriz'
          : actionId.slice('reveal_twins_prank:'.length);
      this.twinsPrankRevealedKeys.add(`${timeSnap.season}:${timeSnap.day}:${targetNpc}`);
      this.farming.spawnBurst(this.player.x, this.player.y - 24, '#D9B45B', '#9B5DE5', 18);
      this.playTone(587.33, 0.07, 0.045);
      setTimeout(() => this.playTone(783.99, 0.09, 0.045), 70);
      this.pushToast(
        lang === 'pt-BR'
          ? '🎭 Pegadinha das Gêmeas descoberta! Beatriz & Mônica caíram na gargalhada!'
          : '🎭 Twin-Swap Prank caught! Beatriz & Mônica burst out laughing!',
        'reward'
      );
      if (actionId === 'reveal_and_open_tailor') {
        this.pendingTailorShopAfterDialogue = true;
      }
      this.emitSnapshot(true);
      return;
    }
    if (actionId === 'open_tailor_shop_from_dialogue') {
      this.pendingTailorShopAfterDialogue = true;
      return;
    }
    if (actionId.startsWith('restore_tomb:')) {
      const tombId = actionId.slice('restore_tomb:'.length);
      this.tryRestoreTombstoneById(tombId);
      return;
    }
    if (actionId === 'grant_pentagram_key') {
      if (!this.pentagramKeyUnlocked) {
        this.pentagramKeyUnlocked = true;
        this.farming.spawnBurst(this.player.x, this.player.y - 18, '#C92A3E', '#2A0E18', 22);
        this.pushToast(
          lang === 'pt-BR'
            ? '🗝️ Você recebeu a Chave do Pentagrama! O portão selado nos Esgotos agora pode ser aberto.'
            : '🗝️ You received the Pentagram Key! The sealed gate in the Sewers can now be opened.',
          'reward'
        );
        this.playCardDiscoveryChime();
        this.emitSnapshot(true);
      }
      return;
    }

    if (actionId === 'cult_pact_gold') {
      if (!this.cultPactsSigned.has('pact_gold')) {
        this.cultPactsSigned.add('pact_gold');
        this.farming.gold += 1200;
        this.farming.dailyGoldEarned += 1200;
        this.farming.spawnBurst(this.player.x, this.player.y - 18, '#C92A3E', '#D9B45B', 24);
        this.pushToast(
          lang === 'pt-BR'
            ? '🔥 Pacto da Ganância selado! +1.200 Ouro.'
            : '🔥 Pact of Greed sealed! +1,200 Gold.',
          'reward'
        );
        this.audio.playCoins();
        this.emitSnapshot(true);
      }
      return;
    }

    if (actionId === 'cult_pact_harvest') {
      if (!this.cultPactsSigned.has('pact_harvest')) {
        this.cultPactsSigned.add('pact_harvest');
        for (const plot of this.farming.plots.values()) {
          if (plot.crop) {
            plot.crop.stage = 4;
            plot.crop.daysGrown = 99;
          }
        }
        this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 40);
        this.farming.spawnBurst(this.player.x, this.player.y - 18, '#C92A3E', '#3FE0A0', 24);
        this.pushToast(
          lang === 'pt-BR'
            ? '🩸 Pacto da Colheita Carmesim selado! Todas as plantações amadureceram instantaneamente.'
            : '🩸 Pact of Crimson Harvest sealed! All farm crops matured instantly.',
          'reward'
        );
        this.playCardDiscoveryChime();
        this.emitSnapshot(true);
      }
      return;
    }

    if (actionId === 'cult_pact_shadow') {
      if (!this.cultPactsSigned.has('pact_shadow')) {
        this.cultPactsSigned.add('pact_shadow');
        this.applyFoodBuff('damage', 35, 360, false);
        this.applyFoodBuff('speed', 20, 360, false);
        this.farming.spawnBurst(this.player.x, this.player.y - 18, '#9B5DE5', '#C92A3E', 24);
        this.pushToast(
          lang === 'pt-BR'
            ? '🌑 Pacto da Fúria Abissal selado! +35% Dano e +20% Velocidade.'
            : '🌑 Pact of Abyssal Fury sealed! +35% Damage & +20% Speed.',
          'reward'
        );
        this.playCardDiscoveryChime();
        this.emitSnapshot(true);
      }
      return;
    }

    if (actionId === 'evangelical_pray') {
      const todayIdx = this.timeManager.getSnapshot().totalDaysElapsed;
      this.churchBlessedDay = todayIdx;
      this.ambientApparitions = [];
      if (!this.evangelicalPrayedToday) {
        this.evangelicalPrayedToday = true;
        // Drastically reduces hidden Maldade and increases Bondade!
        this.adjustMorality(-22);
        this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 45);
        this.characterStats.addAttribute('faith', 1);
      } else {
        this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 12);
      }
      this.farming.spawnBurst(this.player.x, this.player.y - 20, '#FFF0B8', '#D9B45B', 22);
      this.pushToast(
        lang === 'pt-BR'
          ? '✨ Oração concluída! Energia restaurada e paz interior renovada.'
          : '✨ Prayer complete! Energy restored and inner peace renewed.',
        'benefactor'
      );
      this.playCardDiscoveryChime();
      this.emitSnapshot(true);
      return;
    }

    if (actionId === 'evangelical_pulpit_bless') {
      const todayIdx = this.timeManager.getSnapshot().totalDaysElapsed;
      this.churchBlessedDay = todayIdx;
      this.ambientApparitions = [];
      this.adjustMorality(-8);
      this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 18);
      this.farming.spawnBurst(this.player.x, this.player.y - 20, '#FFF0B8', '#3FE0A0', 16);
      this.playTone(587.33, 0.08, 0.05);
      setTimeout(() => this.playTone(880, 0.12, 0.045), 80);
      this.emitSnapshot(true);
      return;
    }

    if (actionId === 'valdir_accept_pamphlet') {
      this.farming.addItemToInventory('valdir_pamphlet', 1);
      this.relationships.addAffinity('valdir', 15);
      this.valdirPamphletsAccepted += 1;
      const valdirEnt = this.map.getValdirEntity();
      const vx = valdirEnt ? valdirEnt.x : this.player.x;
      const vy = valdirEnt ? valdirEnt.y - 24 : this.player.y - 24;
      this.farming.spawnBurst(vx, vy, '#F5CC58', '#3FE0A0', 16);
      this.farming.spawnFloatingText(vx, vy - 14, '+15 ♥', '#F5CC58');
      this.pushToast(
        lang === 'pt-BR'
          ? '📄 Recebeu Panfleto do Valdir! Selecione na barra e use para ler (+15 Amizade).'
          : '📄 Received Valdir’s Pamphlet! Select and use it from your hotbar to read (+15 Friendship).',
        'affinity'
      );
      this.playTone(587.33, 0.07, 0.05);
      setTimeout(() => this.playTone(783.99, 0.09, 0.045), 70);
      this.emitSnapshot(true);
      return;
    }

    if (actionId === 'valdir_refuse_pamphlet') {
      this.pendingValdirTantrum = true;
      this.emitSnapshot(true);
      return;
    }

    if (actionId === 'valdir_grant_mystic_card') {
      if (!this.valdirFourHeartUnlocked) {
        this.valdirFourHeartUnlocked = true;
        const curSeason = this.timeManager.getSnapshot().season;
        const seasonalCard =
          LEGEND_CARDS_CATALOG.find((c) => c.season === curSeason && !this.cards.isUnlocked(c.id)) ??
          null;
        const nextLockedCardId = seasonalCard ? seasonalCard.id : null;
        if (nextLockedCardId !== null) {
          this.collectCardPickup(nextLockedCardId, this.player.x, this.player.y - 16);
          this.pushToast(
            lang === 'pt-BR'
              ? `✨ Irmão Valdir lhe entregou uma Carta Mística (#${String(nextLockedCardId).padStart(2, '0')}) escondida em um panfleto antigo!`
              : `✨ Brother Valdir gifted you a Mystic Card (#${String(nextLockedCardId).padStart(2, '0')}) hidden inside an old pamphlet!`,
            'reward'
          );
        } else {
          this.farming.addItemToInventory('unlock_scroll', 1);
          this.farming.gold += 500;
          this.pushToast(
            lang === 'pt-BR'
              ? '✨ Irmão Valdir presenteou você com 1 Pergaminho de Abertura + 500 Ouro!'
              : '✨ Brother Valdir gifted you 1 Unlock Scroll + 500 Gold!',
            'reward'
          );
        }
        this.emitSnapshot(true);
      }
    }
  }

  private interactWithCitizen(citizen: TownCitizenEntity): void {
    this.map.faceCitizenToward(citizen, this.player.x, this.player.y);
    const line = citizen.lines[citizen.nextLineIndex % citizen.lines.length];
    citizen.nextLineIndex = (citizen.nextLineIndex + 1) % citizen.lines.length;
    this.activeCitizenPortraitOverride = citizen.portraitAssetKey ?? null;
    const nodes = buildCitizenDialogueNodes(citizen.portraitNpcId, citizen.names, line);
    this.dialogue.start('citizen_chat', nodes, 'citizen_line', this.getDialogueCallbacks());
    this.playTone(523.25, 0.055, 0.04);
    this.emitSnapshot(true);
  }

  public openElevatorModal(): void {
    this.elevatorModalOpen = true;
    this.elevatorSelectedIndex = 0;
    this.playTone(493.88, 0.06, 0.045);
    this.emitSnapshot(true);
  }

  public closeElevatorModal(): void {
    if (!this.elevatorModalOpen) return;
    this.elevatorModalOpen = false;
    this.playTone(392, 0.05, 0.04);
    this.emitSnapshot(true);
  }

  public selectElevatorIndex(idx: number): void {
    const clamped = ((idx % ELEVATOR_FLOORS.length) + ELEVATOR_FLOORS.length) % ELEVATOR_FLOORS.length;
    if (clamped === this.elevatorSelectedIndex) return;
    this.elevatorSelectedIndex = clamped;
    this.playTone(460 + clamped * 36, 0.04, 0.035);
    this.emitSnapshot(true);
  }

  public confirmElevatorFloor(explicitFloor?: number): void {
    const floor = explicitFloor ?? ELEVATOR_FLOORS[this.elevatorSelectedIndex];
    const allowed = isBossFloor(floor)
      ? this.mines.isElevatorRepairedOnFloor(floor)
      : this.mines.getUnlockedElevatorFloors().includes(floor);
    if (!allowed) {
      this.playTone(190, 0.09, 0.05);
      return;
    }
    this.enterMineFloor(floor);
  }

  private performMineSwordAttack(): void {
    if (this.attackCooldown > 0) return;
    const eqBonuses = this.getEquipmentBonuses();
    const swordTierBonus = (this.toolLevels.rusty_sword - 1) * 4;
    const eqAttackBonus = eqBonuses.attack + swordTierBonus;
    const equippedHotbarId = this.farming.getEquippedSlot().id;
    if (!this.isHeldWeaponItemId(equippedHotbarId)) return;
    if (equippedHotbarId && this.isUniversalItemBroken(equippedHotbarId)) {
      this.notifyBrokenUniversalItem(equippedHotbarId);
      return;
    }
    const activeWeapon = equippedHotbarId!;

    // 1. Forest Bow (Arco do Bosque): ranged emerald arrow (+30% damage vs Bats)
    if (activeWeapon === 'gear_forest_bow') {
      const fired = this.mines.fireForestBow(
        this.player.x,
        this.player.y,
        this.player.facing,
        this.characterStats.attributes.dexterity,
        eqAttackBonus,
        this.characterStats.hasProfession('combat_scout')
      );
      if (!fired) return;
      this.consumeUniversalDurability(activeWeapon, 1);
      this.attackCooldownMax = 0.55;
      this.attackCooldown = 0.55;
      this.player.triggerAction('rusty_sword');
      this.farming.spawnBurst(this.player.x, this.player.y - 10, '#3FE0A0', '#B8FFE5', 7);
      this.playTone(540, 0.045, 0.04);
      setTimeout(() => this.playTone(760, 0.055, 0.03), 35);
      this.emitSnapshot(true);
      return;
    }

    // 2. Mist Staff (Cajado da Bruma): ranged emerald arcane bolt scaling with Wisdom
    if (activeWeapon === 'gear_mist_staff') {
      const fired = this.mines.fireMistStaff(
        this.player.x,
        this.player.y,
        this.player.facing,
        this.characterStats.attributes.wisdom,
        eqAttackBonus,
        this.characterStats.hasProfession('combat_fighter')
      );
      if (!fired) return;
      this.consumeUniversalDurability(activeWeapon, 1);
      this.attackCooldownMax = 0.45;
      this.attackCooldown = 0.45;
      this.player.triggerAction('rusty_sword');
      this.farming.spawnBurst(this.player.x, this.player.y - 10, '#3FE0A0', '#A6FFE0', 7);
      this.playTone(783.99, 0.06, 0.045);
      setTimeout(() => this.playTone(1046.5, 0.07, 0.035), 40);
      this.emitSnapshot(true);
      return;
    }

    // 3. Melee Weapons: War Hammer, Shadow Dagger (0.32s +35% crit), Mythic Solar Sword (0.44s radiant), Wooden/Iron Sword (0.48s/0.45s)
    const isHammer = activeWeapon === 'gear_war_hammer';
    const isDagger = activeWeapon === 'gear_shadow_blade';
    const isSolar = activeWeapon === 'gear_solar_sword';
    const isStarterWoodSword = activeWeapon === 'rusty_sword' && this.toolLevels.rusty_sword <= 1;
    const swingCd = isHammer
      ? 1.15
      : isDagger
      ? 0.32
      : isSolar
      ? 0.44
      : isStarterWoodSword
      ? 0.48
      : 0.45;
    const bonusCrit = isDagger ? 0.35 : isSolar ? 0.2 : 0;
    const slashStyle: 'sword' | 'dagger' | 'solar' = isDagger ? 'dagger' : isSolar ? 'solar' : 'sword';
    const extraSolarAttack = isSolar ? 18 : 0;

    this.mines.setCurrentSeasonIndex(this.getCurrentSeasonIndex());
    const outcome = isHammer
      ? this.mines.performWarHammerSwing(
          this.player.x,
          this.player.y,
          this.player.facing,
          this.characterStats.attributes.strength,
          this.characterStats.attributes.dexterity,
          this.characterStats.hasProfession('combat_fighter'),
          this.characterStats.hasProfession('combat_scout'),
          eqAttackBonus
        )
      : this.mines.performSwordSwing(
          this.player.x,
          this.player.y,
          this.player.facing,
          this.characterStats.attributes.strength,
          this.characterStats.attributes.dexterity,
          this.characterStats.hasProfession('combat_fighter'),
          this.characterStats.hasProfession('combat_scout'),
          eqAttackBonus + extraSolarAttack,
          swingCd,
          bonusCrit,
          slashStyle
        );
    if (!outcome) return;

    this.attackCooldownMax = swingCd;
    this.attackCooldown = swingCd;
    if (outcome.hitCount > 0) {
      this.consumeUniversalDurability(activeWeapon, 1);
      this.grantStrengthXp(isHammer || outcome.defeated.length > 0 ? 2 : 1, 'task');
    }
    this.player.triggerAction('rusty_sword');
    if (isHammer) {
      this.renderer.triggerCameraShake(outcome.hitCount > 0 ? 4.4 : 2.2, 0.18);
      this.farming.spawnBurst(this.player.x, this.player.y, '#E8A849', '#FFF0B8', 10);
      if ((outcome.stunnedCount ?? 0) > 0) {
        this.pushToast(this.i18n.t('warHammerStunToast'), 'reward');
      }
    } else if (isSolar) {
      this.farming.spawnBurst(this.player.x, this.player.y - 8, '#FFE27A', '#FFF8D6', 10);
      if (outcome.hitCount > 0) {
        this.renderer.triggerCameraShake(3.8, 0.15);
      }
    } else if (outcome.hitCount > 0) {
      this.renderer.triggerCameraShake(outcome.critCount > 0 ? 3.5 : 2.0, 0.14);
    }
    this.audio.playSword(outcome.hitCount > 0, outcome.critCount > 0 || isHammer || isSolar);

    const lang = this.i18n.getLanguage();
    for (const enemy of outcome.defeated) {
      // Spawn magnetic floor drops so the Magnet Ring visually pulls enemy loot too!
      const qty = Math.max(1, enemy.dropQty ?? 1);
      this.mines.spawnDrop(enemy.x - 6, enemy.y, enemy.dropItem, qty, 0);
      this.mines.spawnDrop(enemy.x + 6, enemy.y, null, 0, enemy.bonusGold);
      this.grantSkillXp('combat', enemy.xp);
      const dropName = ITEM_CATALOG[enemy.dropItem].names[lang];
      this.farming.spawnBurst(enemy.x, enemy.y, '#3FE0A0', '#D9B45B', 14);
      this.farming.spawnFloatingText(
        enemy.x,
        enemy.y - 16,
        `+${qty > 1 ? `${qty}× ` : ''}${dropName} · +${enemy.bonusGold}g`,
        '#D9B45B'
      );
      if (enemy.bonusFlowerItem) {
        this.mines.spawnDrop(enemy.x, enemy.y - 8, enemy.bonusFlowerItem, 1, 0);
        this.notifyGolemFlowerDrop(enemy.x, enemy.y, enemy.bonusFlowerItem);
      }
    }
    if (outcome.bossDefeatedFloor) {
      const bossKill = outcome.defeated.find((d) => d.isBoss);
      this.handleMineBossDefeated(
        outcome.bossDefeatedFloor,
        bossKill?.x ?? this.player.x,
        bossKill?.y ?? this.player.y
      );
    } else if (outcome.objectiveCompletedNow) {
      this.pushToast(this.i18n.t('minesLadderRevealedToast'), 'reward');
      this.playTone(659.25, 0.08, 0.05);
    }
    this.emitSnapshot(true);
  }

  private performMineUnarmedPunch(): void {
    if (this.attackCooldown > 0) return;
    this.mines.setCurrentSeasonIndex(this.getCurrentSeasonIndex());
    const outcome = this.mines.performUnarmedPunch(
      this.player.x,
      this.player.y,
      this.player.facing
    );
    if (!outcome) return;

    this.attackCooldownMax = 0.3;
    this.attackCooldown = 0.3;
    const dirVec = this.player.getDirectionVector(this.player.facing);
    this.player.triggerAction(
      'unarmed',
      this.player.x + dirVec.x * 16,
      this.player.y + dirVec.y * 14
    );
    this.playTone(outcome.hitCount > 0 ? 155 : 195, 0.055, outcome.hitCount > 0 ? 0.048 : 0.025);

    if (outcome.hitCount > 0) {
      this.grantStrengthXp(1, 'task');
      this.farming.spawnBurst(outcome.hitX, outcome.hitY - 10, '#EFE4CE', '#D6C7B2', 5);
      this.farming.spawnFloatingText(outcome.hitX, outcome.hitY - 26, `-${outcome.lastDamage}`, '#EFE4CE');
    }

    const lang = this.i18n.getLanguage();
    for (const enemy of outcome.defeated) {
      const qty = Math.max(1, enemy.dropQty ?? 1);
      this.mines.spawnDrop(enemy.x - 6, enemy.y, enemy.dropItem, qty, 0);
      this.mines.spawnDrop(enemy.x + 6, enemy.y, null, 0, enemy.bonusGold);
      this.grantSkillXp('combat', enemy.xp);
      const dropName = ITEM_CATALOG[enemy.dropItem].names[lang];
      this.farming.spawnBurst(enemy.x, enemy.y, '#3FE0A0', '#D9B45B', 14);
      this.farming.spawnFloatingText(
        enemy.x,
        enemy.y - 16,
        `+${qty > 1 ? `${qty}× ` : ''}${dropName} · +${enemy.bonusGold}g`,
        '#D9B45B'
      );
      if (enemy.bonusFlowerItem) {
        this.mines.spawnDrop(enemy.x, enemy.y - 8, enemy.bonusFlowerItem, 1, 0);
        this.notifyGolemFlowerDrop(enemy.x, enemy.y, enemy.bonusFlowerItem);
      }
    }
    if (outcome.bossDefeatedFloor) {
      const bossKill = outcome.defeated.find((d) => d.isBoss);
      this.handleMineBossDefeated(
        outcome.bossDefeatedFloor,
        bossKill?.x ?? this.player.x,
        bossKill?.y ?? this.player.y
      );
    } else if (outcome.objectiveCompletedNow) {
      this.pushToast(this.i18n.t('minesLadderRevealedToast'), 'reward');
      this.playTone(659.25, 0.08, 0.05);
    }
    this.emitSnapshot(true);
  }

  private getCurrentSeasonIndex(): number {
    const snap = this.timeManager.getSnapshot();
    const sIdx = Math.max(0, SEASONS_ORDER.indexOf(snap.season));
    return Math.max(0, (snap.year - 1) * SEASONS_ORDER.length + sIdx);
  }

  private notifyGolemFlowerDrop(x: number, y: number, flowerId: ItemId): void {
    const lang = this.i18n.getLanguage();
    const flowerName = ITEM_CATALOG[flowerId].names[lang];
    this.farming.spawnBurst(x, y - 10, '#E892D6', '#FFF0B8', 20);
    this.farming.spawnFloatingText(x, y - 30, `🌸 +1 ${flowerName}`, '#E892D6');
    this.pushToast(
      lang === 'pt-BR'
        ? `🌸 O Golem das Minas soltou uma flor rara: ${flowerName}! (1× a cada 4 estações)`
        : `🌸 The Mine Golem dropped a rare flower: ${flowerName}! (Once every 4 seasons)`,
      'reward'
    );
    this.playCardDiscoveryChime();
  }

  private performMinePickaxeStrike(explicitX?: number, explicitY?: number): void {
    if (this.attackCooldown > 0) return;
    const offset = {
      north: { x: 0, y: -28 },
      south: { x: 0, y: 24 },
      east: { x: 28, y: 0 },
      west: { x: -28, y: 0 },
    }[this.player.facing];
    const targetX = explicitX ?? this.player.x + offset.x;
    const targetY = explicitY ?? this.player.y + offset.y;

    const pickLevel = this.toolLevels.iron_pickaxe;
    const equippedId = this.farming.getEquippedSlot().id;
    const toolKind: 'iron_pickaxe' | 'axe' = equippedId === 'axe' ? 'axe' : 'iron_pickaxe';
    if (this.isToolBroken(toolKind)) {
      this.notifyBrokenTool(toolKind);
      return;
    }
    const toolLevel = toolKind === 'axe' ? this.toolLevels.axe : pickLevel;

    // Stage 3B/3C: Allow Pickaxe & Axe to directly strike Mine enemies (+25% Grilled Fish damage buff!)
    const dmgFoodMult = 1 + this.getFoodBuffPct('damage') / 100;
    const boostedStrength = Math.round(
      this.characterStats.attributes.strength * dmgFoodMult + (dmgFoodMult > 1 ? 3 : 0)
    );
    this.mines.setCurrentSeasonIndex(this.getCurrentSeasonIndex());
    const combatHit = this.mines.strikeEnemiesWithTool(
      this.player.x,
      this.player.y,
      this.player.facing,
      toolKind === 'axe' ? 'axe' : 'pickaxe',
      toolLevel,
      boostedStrength
    );
    if (combatHit && combatHit.hitCount > 0) {
      this.attackCooldownMax = 0.6;
      this.attackCooldown = 0.6;
      this.consumeToolDurability(toolKind, 1);
      this.player.triggerAction(toolKind, targetX, targetY);
      this.renderer.triggerCameraShake(combatHit.defeated.length > 0 ? 3.2 : 1.8, 0.14);
      this.audio.playSword(true, combatHit.defeated.length > 0);
      const lang = this.i18n.getLanguage();
      this.farming.spawnBurst(targetX, targetY, '#3FE0A0', '#A6FFE0', 10);
      for (const enemy of combatHit.defeated) {
        const qty = Math.max(1, enemy.dropQty ?? 1);
        this.mines.spawnDrop(enemy.x - 6, enemy.y, enemy.dropItem, qty, 0);
        this.mines.spawnDrop(enemy.x + 6, enemy.y, null, 0, enemy.bonusGold);
        this.grantSkillXp('mining', enemy.xp);
        this.grantSkillXp('combat', Math.round(enemy.xp * 0.6));
        const dropName = ITEM_CATALOG[enemy.dropItem].names[lang];
        this.farming.spawnBurst(enemy.x, enemy.y, '#3FE0A0', '#FFF0B8', 18);
        this.farming.spawnFloatingText(
          enemy.x,
          enemy.y - 16,
          `+${qty > 1 ? `${qty}× ` : ''}${dropName} · +${enemy.bonusGold}g`,
          '#3FE0A0'
        );
        if (enemy.bonusFlowerItem) {
          this.mines.spawnDrop(enemy.x, enemy.y - 8, enemy.bonusFlowerItem, 1, 0);
          this.notifyGolemFlowerDrop(enemy.x, enemy.y, enemy.bonusFlowerItem);
        }
      }
      if (combatHit.bossDefeatedFloor) {
        const bossKill = combatHit.defeated.find((d) => d.isBoss);
        this.handleMineBossDefeated(
          combatHit.bossDefeatedFloor,
          bossKill?.x ?? targetX,
          bossKill?.y ?? targetY
        );
      } else if (combatHit.objectiveCompletedNow) {
        this.pushToast(this.i18n.t('minesLadderRevealedToast'), 'reward');
        this.playTone(659.25, 0.08, 0.05);
      }
      this.emitSnapshot(true);
      return;
    }

    if (toolKind === 'axe') {
      this.attackCooldownMax = 0.6;
      this.attackCooldown = 0.6;
      if (this.mines.hasRockNear(targetX, targetY, 54)) {
        this.pushToast(this.i18n.t('needPickaxeToast'), 'warning');
        this.playMetallicRicochetSfx();
        this.player.triggerAction('axe', targetX, targetY);
        return;
      }
      this.player.triggerAction('axe', targetX, targetY);
      this.audio.playHoe();
      return;
    }

    const baseEnergy = Math.max(1, MINE_CONFIG.PICKAXE_ENERGY_BASE - Math.floor((pickLevel - 1) / 2));
    const energyCost = Math.max(
      1,
      Math.round(baseEnergy * this.characterStats.getToolEnergyMultiplier())
    );
    if (this.farming.energy <= 0 || this.farming.energy < energyCost) {
      this.triggerEnergyWarning();
      return;
    }

    const res = this.mines.strikeRock(
      targetX,
      targetY,
      boostedStrength,
      this.characterStats.hasProfession('mining_miner'),
      this.characterStats.hasProfession('mining_geologist'),
      pickLevel
    );
    this.attackCooldownMax = 0.6;
    this.attackCooldown = 0.6;
    if (!res) {
      this.player.triggerAction('iron_pickaxe', targetX, targetY);
      this.audio.playPickaxe(false);
      return;
    }

    if (res.blockedByLevel) {
      const lang = this.i18n.getLanguage();
      const reqLv = res.requiredPickaxeLevel ?? 2;
      const tierName = getToolTierDef(reqLv).names[lang];
      this.player.triggerAction('iron_pickaxe', res.x, res.y);
      this.renderer.triggerCameraShake(0.8, 0.08);
      this.farming.spawnBurst(res.x, res.y - 4, '#FFFFFF', '#D9B45B', 6);
      this.playMetallicRicochetSfx();
      this.pushToast(
        lang === 'pt-BR'
          ? `⛏️ Requer Picareta Nv. ${reqLv} (${tierName})! Aprimore no ferreiro.`
          : `⛏️ Requires Pickaxe Lv. ${reqLv} (${tierName})! Upgrade at the blacksmith.`,
        'warning'
      );
      return;
    }

    this.consumeToolDurability('iron_pickaxe', 1);
    this.farming.energy = Math.max(0, this.farming.energy - energyCost);
    this.player.triggerAction('iron_pickaxe', res.x, res.y);
    this.renderer.triggerCameraShake(res.broken ? 2.4 : 1.2, 0.12);
    this.farming.spawnBurst(res.x, res.y, '#7F8898', '#D9B45B', res.broken ? 12 : 6);
    this.audio.playPickaxe(res.broken);
    this.grantSkillXp('mining', res.miningXp);
    this.grantStrengthXp(res.broken ? 2 : 1, 'task');

    if (!res.broken) {
      this.farming.spawnFloatingText(
        res.x,
        res.y - 16,
        `-${res.damage} (${res.remainingHp}/${res.maxHp})`,
        '#E8D8B0'
      );
    } else if (res.dropItem) {
      this.tryCollectItem(res.dropItem, res.dropQty, res.x, res.y, '#3FE0A0');
    }

    if (res.revealedLadder) {
      this.pushToast(this.i18n.t('minesLadderRevealedToast'), 'reward');
      this.playTone(659.25, 0.08, 0.05);
    }

    if (res.foundCard11) {
      this.pushToast(this.i18n.t('minesCard11Toast'), 'reward');
      this.collectCardPickup(11, res.x, res.y);
    }

    if (this.checkEnergyCollapse()) return;
    this.emitSnapshot(true);
  }

  public debugAdvanceTime(): void {
    this.advanceTimeByHour();
  }

  public advanceTimeByHour(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    const beforeMin = this.timeManager.getMinutes();
    const hitExhaustion = this.timeManager.advanceHours(1);
    const afterMin = this.timeManager.getMinutes();
    this.advanceCraftingByClockDelta(beforeMin, afterMin);

    const formatted = this.timeManager.getFormattedTime();
    this.farming.spawnFloatingText(this.player.x, this.player.y - 44, `+1h (${formatted})`, '#D9B45B');
    this.playTone(466, 0.06, 0.04);

    if (hitExhaustion) {
      this.triggerClinicFaint('midnight');
    } else {
      this.emitSnapshot(true);
    }
  }

  public advanceTimeByDay(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    this.advanceWorldDaySystems();
    const snap = this.timeManager.getSnapshot();
    const lang = this.i18n.getLanguage();
    const seasonNames: Record<string, { 'pt-BR': string; en: string }> = {
      spring: { 'pt-BR': 'Primavera', en: 'Spring' },
      summer: { 'pt-BR': 'Verão', en: 'Summer' },
      autumn: { 'pt-BR': 'Outono', en: 'Autumn' },
      winter: { 'pt-BR': 'Inverno', en: 'Winter' },
    };
    const sName = seasonNames[snap.season]?.[lang] ?? snap.season;
    this.farming.spawnFloatingText(
      this.player.x,
      this.player.y - 46,
      lang === 'pt-BR' ? `Dia ${snap.day} · ${sName}` : `Day ${snap.day} · ${sName}`,
      '#3FE0A0'
    );
    this.pushToast(
      lang === 'pt-BR'
        ? `🌅 Novo amanhecer: Dia ${snap.day} de ${sName} (Ano ${snap.year})!`
        : `🌅 New dawn: Day ${snap.day} of ${sName} (Year ${snap.year})!`,
      'reward'
    );
    this.playTone(523.25, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  public advanceTimeBySeason(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    const curDay = this.timeManager.getSnapshot().day;
    const daysToNextSeason = Math.max(1, DAYS_PER_SEASON - curDay + 1);
    for (let i = 0; i < daysToNextSeason; i++) {
      this.advanceWorldDaySystems();
    }
    const snap = this.timeManager.getSnapshot();
    const lang = this.i18n.getLanguage();
    const seasonNames: Record<string, { 'pt-BR': string; en: string }> = {
      spring: { 'pt-BR': 'Primavera', en: 'Spring' },
      summer: { 'pt-BR': 'Verão', en: 'Summer' },
      autumn: { 'pt-BR': 'Outono', en: 'Autumn' },
      winter: { 'pt-BR': 'Inverno', en: 'Winter' },
    };
    const sName = seasonNames[snap.season]?.[lang] ?? snap.season;
    this.farming.spawnFloatingText(
      this.player.x,
      this.player.y - 48,
      `${sName} · ${lang === 'pt-BR' ? 'Dia' : 'Day'} 1`,
      '#F5CC58'
    );
    this.pushToast(
      lang === 'pt-BR'
        ? `🗓️ Nova estação iniciada: ${sName}, Dia 1 (Ano ${snap.year})!`
        : `🗓️ New season started: ${sName}, Day 1 (Year ${snap.year})!`,
      'reward'
    );
    this.playTone(587.33, 0.08, 0.05);
    setTimeout(() => this.playTone(783.99, 0.1, 0.045), 60);
    this.emitSnapshot(true);
  }

  // ================= NEW MECHANICS: SAFE CROP UPROOT, BUILDER BRICKS & TIME-WARP POTION =================

  private canTillFarmTileClean(col: number, row: number): boolean {
    return this.farmMap.canTillFarmTile(col, row) && !this.farmBrickTiles.has(`${col},${row}`);
  }

  public getTimeWarpScale(): number {
    if (this.timeWarpRemainingSec <= 0 || this.timeWarpStacks <= 0) return 1;
    return Math.max(0.015625, Math.pow(0.5, this.timeWarpStacks));
  }

  private formatTimeWarpScaleLabel(scale: number): string {
    if (scale >= 0.5) return '0.5x';
    if (scale >= 0.25) return '0.25x';
    if (scale >= 0.125) return '0.125x';
    return `${Number(scale.toFixed(3))}x`;
  }

  private consumeTimeWarpPotion(slotIdx: number): void {
    const slot = this.farming.inventory[slotIdx];
    if (!slot || slot.id !== 'pocao_tempo' || (slot.quantity ?? 0) <= 0) return;

    this.farming.consumeOneFromSlot(slotIdx);
    const wasActive = this.timeWarpRemainingSec > 0 && this.timeWarpStacks > 0;
    this.timeWarpStacks = wasActive
      ? Math.min(GameEngine.TIME_WARP_MAX_STACKS, this.timeWarpStacks + 1)
      : 1;
    // CRITICAL RULE: Always RESET countdown to full duration (03:00), NEVER sum remaining time!
    this.timeWarpRemainingSec = GameEngine.TIME_WARP_DURATION_SEC;

    const scale = this.getTimeWarpScale();
    const scaleLabel = this.formatTimeWarpScaleLabel(scale);
    const lang = this.i18n.getLanguage();
    const atCap = wasActive && this.timeWarpStacks >= GameEngine.TIME_WARP_MAX_STACKS;

    this.farming.spawnBurst(this.player.x, this.player.y - 18, '#68E8FF', '#B58BFF', 22);
    this.farming.spawnFloatingText(
      this.player.x,
      this.player.y - 54,
      `⏳ ${scaleLabel} · 03:00`,
      '#9BF6FF'
    );
    this.pushToast(
      lang === 'pt-BR'
        ? atCap
          ? `⏳ Poção Alterar Tempo no limite seguro (${scaleLabel})! Cronômetro reiniciado para 03:00.`
          : `⏳ Poção Alterar Tempo ativa: relógio em ${scaleLabel}! Cronômetro reiniciado para 03:00.`
        : atCap
        ? `⏳ Time-Warp Potion at safe cap (${scaleLabel})! Countdown reset to 03:00.`
        : `⏳ Time-Warp Potion active: clock at ${scaleLabel}! Countdown reset to 03:00.`,
      'reward'
    );
    this.playTone(523.25, 0.08, 0.05);
    setTimeout(() => this.playTone(659.25, 0.09, 0.05), 65);
    setTimeout(() => this.playTone(987.77, 0.14, 0.055), 130);
    this.emitSnapshot(true);
  }

  private exportFarmBrickTiles(): Array<{ col: number; row: number }> {
    const out: Array<{ col: number; row: number }> = [];
    this.farmBrickTiles.forEach((key) => {
      const [cStr, rStr] = key.split(',');
      const col = Number(cStr);
      const row = Number(rStr);
      if (Number.isFinite(col) && Number.isFinite(row)) {
        out.push({ col, row });
      }
    });
    return out;
  }

  private restoreFarmBrickTiles(list?: Array<{ col: number; row: number }>): void {
    this.farmBrickTiles.clear();
    if (!Array.isArray(list)) return;
    for (const entry of list) {
      if (
        entry &&
        typeof entry.col === 'number' &&
        typeof entry.row === 'number' &&
        Number.isFinite(entry.col) &&
        Number.isFinite(entry.row)
      ) {
        this.farmBrickTiles.add(`${Math.floor(entry.col)},${Math.floor(entry.row)}`);
      }
    }
  }

  private exportFarmGrassTiles(): Array<{ col: number; row: number }> {
    const out: Array<{ col: number; row: number }> = [];
    this.farmGrassTiles.forEach((key) => {
      const [cStr, rStr] = key.split(',');
      const col = Number(cStr);
      const row = Number(rStr);
      if (Number.isFinite(col) && Number.isFinite(row)) {
        out.push({ col, row });
      }
    });
    return out;
  }

  private restoreFarmGrassTiles(list?: Array<{ col: number; row: number }>): void {
    this.farmGrassTiles.clear();
    if (!Array.isArray(list)) return;
    for (const entry of list) {
      if (
        entry &&
        typeof entry.col === 'number' &&
        typeof entry.row === 'number' &&
        Number.isFinite(entry.col) &&
        Number.isFinite(entry.row)
      ) {
        this.farmGrassTiles.add(`${Math.floor(entry.col)},${Math.floor(entry.row)}`);
      }
    }
  }

  public isBuilderModeActive(): boolean {
    return (
      this.currentMap === 'farm' &&
      (this.builderMode || this.farming.getEquippedSlot().id === 'tijolo')
    );
  }

  public setBuilderTool(tool: BuilderToolId): void {
    if (this.currentMap !== 'farm') return;
    this.builderTool = tool;
    this.builderMode = true;
    if (tool === 'brick' && this.farming.getEquippedSlot().id !== 'tijolo') {
      const brickHotbarIdx = this.farming.inventory
        .slice(0, HOTBAR_SIZE)
        .findIndex((s) => s.id === 'tijolo' && (s.quantity ?? 0) > 0);
      if (brickHotbarIdx >= 0) {
        this.farming.selectSlot(brickHotbarIdx);
      }
    }
    const lang = this.i18n.getLanguage();
    this.playTone(tool === 'grass' ? 680 : 540, 0.055, 0.04);
    this.pushToast(
      tool === 'grass'
        ? lang === 'pt-BR'
          ? '🌿 Construtor · Plantar Grama: clique ou aperte [Espaço] para cobrir terra/tijolos com grama verde.'
          : '🌿 Builder · Plant Grass: click or press [Space] to cover soil/bricks with green grass.'
        : lang === 'pt-BR'
          ? '🧱 Construtor · Tijolos: clique ou aperte [Espaço] para colocar/remover pisos de tijolo.'
          : '🧱 Builder · Bricks: click or press [Space] to place/remove brick tiles.',
      'affinity'
    );
    this.emitSnapshot(true);
  }

  public toggleBuilderMode(force?: boolean): void {
    const lang = this.i18n.getLanguage();
    if (this.currentMap !== 'farm') {
      this.builderMode = false;
      this.pushToast(
        lang === 'pt-BR'
          ? 'O Modo Construtor só pode ser ativado na Fazenda.'
          : 'Builder Mode can only be activated on the Farm.',
        'warning'
      );
      this.playTone(210, 0.08, 0.045);
      this.emitSnapshot(true);
      return;
    }
    const next = force !== undefined ? force : !this.builderMode;
    this.builderMode = next;
    if (next && this.builderTool === 'brick' && this.farming.getEquippedSlot().id !== 'tijolo') {
      const brickHotbarIdx = this.farming.inventory
        .slice(0, HOTBAR_SIZE)
        .findIndex((s) => s.id === 'tijolo' && (s.quantity ?? 0) > 0);
      if (brickHotbarIdx >= 0) {
        this.farming.selectSlot(brickHotbarIdx);
      }
    }
    this.playTone(next ? 620 : 410, 0.06, 0.045);
    this.pushToast(
      next
        ? lang === 'pt-BR'
          ? '🧱 Modo Construtor ATIVO: alterne entre Tijolos e Plantar Grama no topo ([B] para sair).'
          : '🧱 Builder Mode ON: switch between Bricks and Plant Grass at top ([B] to exit).'
        : lang === 'pt-BR'
        ? '🧱 Modo Construtor desativado.'
        : '🧱 Builder Mode off.',
      'affinity'
    );
    this.emitSnapshot(true);
  }

  private isFarmTileValidForBrick(col: number, row: number): {
    ok: boolean;
    reason?: 'blocked' | 'crop';
  } {
    if (this.currentMap !== 'farm') return { ok: false, reason: 'blocked' };
    if (col < 2 || col >= this.farmMap.cols - 2 || row < 3 || row >= this.farmMap.rows - 4) {
      return { ok: false, reason: 'blocked' };
    }
    const tile = this.farmMap.tiles[row]?.[col];
    if (tile === undefined || tile === TileType.Water || tile === TileType.WoodFloor) {
      return { ok: false, reason: 'blocked' };
    }
    // Never block Farmhouse spawn/doorway apron or East Gate NPC/transition corridor
    if (col >= 10 && col <= 12 && row >= 7 && row <= 9) {
      return { ok: false, reason: 'blocked' };
    }
    if (col >= this.farmMap.cols - 4 && row >= 11 && row <= 18) {
      return { ok: false, reason: 'blocked' };
    }
    const T = WORLD.TILE_SIZE;
    const cx = col * T + 16;
    const cy = row * T + 16;
    const box = { x: col * T + 4, y: row * T + 4, w: T - 8, h: T - 8 };
    for (const c of this.farmMap.colliders) {
      if (box.x < c.x + c.w && box.x + box.w > c.x && box.y < c.y + c.h && box.y + box.h > c.y) {
        return { ok: false, reason: 'blocked' };
      }
    }
    for (const d of this.farmMap.doors) {
      if (Math.hypot(cx - d.x, cy - d.y) < 42) {
        return { ok: false, reason: 'blocked' };
      }
    }
    for (const npc of this.farmMap.npcs) {
      if (npc.mapId === 'farm' && Math.hypot(cx - npc.x, cy - npc.y) < 36) {
        return { ok: false, reason: 'blocked' };
      }
    }
    for (const p of this.farmMap.props) {
      if (
        p.kind === 'dense-bush' ||
        p.kind === 'tree' ||
        p.kind === 'rock' ||
        p.kind === 'farm-twig' ||
        p.kind === 'well' ||
        p.kind === 'beehive' ||
        p.kind === 'shipping-box'
      ) {
        const px = p.x + p.w * 0.5;
        const py = p.sortY - 6;
        if (Math.hypot(cx - px, cy - py) < 24) {
          return { ok: false, reason: 'blocked' };
        }
      }
    }
    if (this.farming.getPlantedTreeAt(col, row)) return { ok: false, reason: 'blocked' };
    if (this.farming.getSprinklerAt(col, row, false)) return { ok: false, reason: 'blocked' };
    if (this.automation.machines.some((m) => m.col === col && m.row === row)) {
      return { ok: false, reason: 'blocked' };
    }
    const farmTile = this.farming.getTile(col, row, false);
    if (farmTile?.crop) {
      return { ok: false, reason: 'crop' };
    }
    if (this.farming.getWeedAt(col, row)) {
      return { ok: false, reason: 'blocked' };
    }
    return { ok: true };
  }

  private interactBuilderTile(col: number, row: number, removeOnly = false): boolean {
    if (this.builderMode && this.builderTool === 'grass') {
      return this.interactBuilderGrassTile(col, row, removeOnly);
    }
    return this.interactBuilderBrickTile(col, row, removeOnly);
  }

  private interactBuilderGrassTile(col: number, row: number, removeOnly = false): boolean {
    if (this.currentMap !== 'farm') return false;
    const lang = this.i18n.getLanguage();
    const key = `${col},${row}`;
    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 16;

    if (removeOnly) {
      if (this.farmGrassTiles.has(key)) {
        this.farmGrassTiles.delete(key);
        this.farming.spawnBurst(cx, cy, '#67B85B', '#9EE47B', 8);
        this.playTone(320, 0.055, 0.04);
        this.emitSnapshot(true);
        return true;
      }
      if (this.farmBrickTiles.has(key)) {
        return this.interactBuilderBrickTile(col, row, true);
      }
      return false;
    }

    const check = this.isFarmTileValidForBrick(col, row);
    if (!check.ok) {
      this.pushToast(
        check.reason === 'crop'
          ? lang === 'pt-BR'
            ? 'Há uma planta nesse canteiro! Remova-a primeiro com a Enxada/Pá ([R]).'
            : 'There is a crop on this tile! Uproot it first with Hoe/Shovel ([R]).'
          : lang === 'pt-BR'
            ? 'Espaço bloqueado para plantar grama.'
            : 'Tile blocked for planting grass.',
        'warning'
      );
      this.playTone(195, 0.08, 0.045);
      return true;
    }

    // If covering an existing built brick tile, remove brick and refund +1 Tijolo!
    let refundedBrick = false;
    if (this.farmBrickTiles.has(key)) {
      this.farmBrickTiles.delete(key);
      this.farming.addItemToChestOrInventory('tijolo', 1);
      refundedBrick = true;
    }

    // Also clear any empty tilled dirt plot cleanly so grass covers it completely
    const hadEmptyPlot = Boolean(this.farming.getTile(col, row, false));
    this.farming.clearTilledPlotIfEmpty(col, row);
    const clearedPlot = hadEmptyPlot && !this.farming.getTile(col, row, false);
    const alreadyGrass = this.farmGrassTiles.has(key);

    if (alreadyGrass && !refundedBrick && !clearedPlot) {
      // Clicking an already-planted grass override toggles it back to base terrain
      this.farmGrassTiles.delete(key);
      this.farming.spawnBurst(cx, cy, '#72B05E', '#D2B48C', 8);
      this.playTone(330, 0.055, 0.04);
      this.emitSnapshot(true);
      return true;
    }

    this.farmGrassTiles.add(key);
    this.farming.spawnBurst(cx, cy, '#58B55B', '#9EF08A', 12);
    if (refundedBrick) {
      this.farming.spawnFloatingText(
        cx,
        cy - 10,
        lang === 'pt-BR' ? '🌿 Grama · +1 Tijolo' : '🌿 Grass · +1 Brick',
        '#9BE89F'
      );
    } else {
      this.farming.spawnFloatingText(
        cx,
        cy - 10,
        lang === 'pt-BR' ? '🌿 Grama' : '🌿 Grass',
        '#9BE89F'
      );
    }
    this.playTone(460, 0.06, 0.045);
    setTimeout(() => this.playTone(620, 0.05, 0.035), 40);
    this.emitSnapshot(true);
    return true;
  }

  private interactBuilderBrickTile(col: number, row: number, removeOnly = false): boolean {
    if (this.currentMap !== 'farm') return false;
    const lang = this.i18n.getLanguage();
    const key = `${col},${row}`;
    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 16;

    // Removing an existing brick tile recovers 1x tijolo cleanly!
    if (this.farmBrickTiles.has(key)) {
      this.farmBrickTiles.delete(key);
      this.farming.addItemToChestOrInventory('tijolo', 1);
      this.farming.spawnBurst(cx, cy, '#B84B32', '#E89274', 10);
      this.farming.spawnFloatingText(
        cx,
        cy - 10,
        lang === 'pt-BR' ? '+1 Tijolo' : '+1 Brick',
        '#F2C94C'
      );
      this.playTone(340, 0.06, 0.045);
      this.emitSnapshot(true);
      return true;
    }

    if (removeOnly) return false;

    const brickOwned = this.farming.getItemCount('tijolo');
    if (brickOwned <= 0) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Sem Tijolos de Construção! Funda Pedra + Carvão ou Madeira na Fornalha.'
          : 'No Builder Bricks left! Smelt Stone + Coal or Wood in the Furnace.',
        'warning'
      );
      this.playTone(210, 0.08, 0.045);
      return true;
    }

    const check = this.isFarmTileValidForBrick(col, row);
    if (!check.ok) {
      this.pushToast(
        check.reason === 'crop'
          ? lang === 'pt-BR'
            ? 'Há uma planta nesse canteiro! Remova-a primeiro com a Enxada/Pá ([R]).'
            : 'There is a crop on this tile! Uproot it first with Hoe/Shovel ([R]).'
          : lang === 'pt-BR'
          ? 'Espaço bloqueado (porta, água, obstáculo ou rota essencial).'
          : 'Tile blocked (doorway, water, obstacle, or essential path).',
        'warning'
      );
      this.playTone(195, 0.08, 0.045);
      return true;
    }

    const eqSlot = this.farming.getEquippedSlot();
    if (eqSlot.id === 'tijolo' && (eqSlot.quantity ?? 0) > 0) {
      this.farming.consumeOneFromSlot(this.farming.selectedSlot);
    } else {
      this.farming.consumeItemsById('tijolo', 1);
    }
    this.farming.clearTilledPlotIfEmpty(col, row);
    this.farmGrassTiles.delete(key);
    this.farmBrickTiles.add(key);
    this.farming.spawnBurst(cx, cy, '#C95B3E', '#D9B45B', 10);
    this.playTone(270, 0.065, 0.05);
    setTimeout(() => this.playTone(380, 0.05, 0.035), 40);
    this.emitSnapshot(true);
    return true;
  }

  private canUprootCropAheadNow(): boolean {
    if (this.currentMap !== 'farm' && this.currentMap !== 'interior_greenhouse') return false;
    const eqId = this.farming.getEquippedSlot().id;
    if (eqId !== 'hoe' && eqId !== 'shovel') return false;
    const ahead = this.farming.getTargetTileAhead(
      this.player.x,
      this.player.y,
      this.player.facing,
      this.map.cols,
      this.map.rows
    );
    const inGreenhouse = this.currentMap === 'interior_greenhouse';
    return Boolean(this.farming.getTile(ahead.col, ahead.row, inGreenhouse)?.crop);
  }

  private handleUprootCropAt(col: number, row: number, skipConfirm: boolean): boolean {
    if (this.currentMap !== 'farm' && this.currentMap !== 'interior_greenhouse') return false;
    const inGreenhouse = this.currentMap === 'interior_greenhouse';
    const tile = this.farming.getTile(col, row, inGreenhouse);
    if (!tile || !tile.crop) return false;

    const eqId = this.farming.getEquippedSlot().id;
    if (eqId !== 'hoe' && eqId !== 'shovel') return false;
    if (eqId === 'hoe' && this.isToolBroken('hoe')) {
      this.notifyBrokenTool('hoe');
      return true;
    }
    if (eqId === 'shovel' && this.isUniversalItemBroken('shovel')) {
      this.notifyBrokenUniversalItem('shovel');
      return true;
    }

    const lang = this.i18n.getLanguage();
    const cropDef = CROP_CATALOG[tile.crop.cropId];
    const cropName = cropDef?.names[lang] ?? tile.crop.cropId;

    const alreadyArmed =
      this.pendingUprootTarget !== null &&
      this.pendingUprootTarget.col === col &&
      this.pendingUprootTarget.row === row &&
      this.pendingUprootTarget.inGreenhouse === inGreenhouse &&
      this.pendingUprootTarget.timer > 0;

    if (!skipConfirm && !alreadyArmed) {
      this.pendingUprootTarget = { col, row, inGreenhouse, timer: 3.5 };
      this.pushToast(
        lang === 'pt-BR'
          ? `⚠️ Arrancar ${cropName}? Use novamente neste canteiro (ou aperte [R] / clique direito) para confirmar!`
          : `⚠️ Uproot ${cropName}? Use on this plot again (or press [R] / right-click) to confirm!`,
        'warning'
      );
      this.playTone(310, 0.07, 0.045);
      this.emitSnapshot(true);
      return true;
    }

    const farmEnergyMult =
      this.characterStats.getToolEnergyMultiplier() *
      (1 - this.getGoodnessPhysicalBonuses().farmEnergyDiscount);
    const uprootRes = this.farming.uprootCropTile(col, row, farmEnergyMult, inGreenhouse);
    this.pendingUprootTarget = null;
    if (uprootRes.outOfEnergy) {
      this.triggerEnergyWarning();
      return true;
    }
    if (!uprootRes.uprooted) return false;

    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 16;
    if (eqId === 'hoe') {
      this.consumeToolDurability('hoe', 1);
    } else {
      this.consumeUniversalDurability('shovel', 1);
    }
    this.player.triggerAction('hoe', cx, cy);
    this.audio.playHoe();
    this.farming.spawnFloatingText(
      cx,
      cy - 12,
      lang === 'pt-BR' ? 'Arrancado!' : 'Uprooted!',
      '#E8A849'
    );
    this.pushToast(
      lang === 'pt-BR'
        ? `🌱 ${cropName} removido(a)! Espaço livre para novo plantio ou construção.`
        : `🌱 ${cropName} uprooted! Tile is now clear for planting or building.`,
      'affinity'
    );
    if (this.checkEnergyCollapse()) return true;
    this.emitSnapshot(true);
    return true;
  }

  public uprootCropAhead(): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking()) return;
    const ahead = this.farming.getTargetTileAhead(
      this.player.x,
      this.player.y,
      this.player.facing,
      this.map.cols,
      this.map.rows
    );
    if (!this.handleUprootCropAt(ahead.col, ahead.row, true)) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? 'Equipe a Enxada ou Pá diante de uma planta para arrancá-la.'
          : 'Equip the Hoe or Shovel facing a planted crop to uproot it.',
        'warning'
      );
      this.playTone(210, 0.07, 0.04);
    }
  }

  public handleCanvasRightClick(normX: number, normY: number): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking() || this.radialOpen) return;
    const worldX = normX * this.renderer.viewW + this.renderer.camX;
    const worldY = normY * this.renderer.viewH + this.renderer.camY;
    const col = Math.floor(worldX / WORLD.TILE_SIZE);
    const row = Math.floor(worldY / WORLD.TILE_SIZE);
    const cx = col * WORLD.TILE_SIZE + 16;
    const cy = row * WORLD.TILE_SIZE + 16;
    if (Math.hypot(cx - this.player.x, cy - (this.player.y - 6)) > WORLD.TILE_SIZE * 2.4) {
      return;
    }

    // Right-click in Builder Mode removes planted grass or recovers an existing brick tile
    if (this.currentMap === 'farm' && this.isBuilderModeActive()) {
      if (this.interactBuilderTile(col, row, true)) {
        return;
      }
    }

    // Right-click with Hoe or Shovel on a planted crop uproots it directly (deliberate secondary button!)
    if (this.currentMap === 'farm' || this.currentMap === 'interior_greenhouse') {
      const eqId = this.farming.getEquippedSlot().id;
      if (eqId === 'hoe' || eqId === 'shovel') {
        if (this.handleUprootCropAt(col, row, true)) {
          return;
        }
      }
    }
  }

  public handleCanvasClick(normX: number, normY: number): void {
    if (this.gameState !== 'PLAYING' || this.isAnyModalBlocking() || this.radialOpen) return;

    const canvasX = normX * this.renderer.viewW;
    const canvasY = normY * this.renderer.viewH;
    const worldX = canvasX + this.renderer.camX;
    const worldY = canvasY + this.renderer.camY;
    const isNightWindow = this.timeManager.isNightCardWindow();

    // 1. Clicking a visible nearby collectible Legend Card
    const nearPickup = this.cards.getNearestPickup(
      this.currentMap,
      this.player.x,
      this.player.y,
      isNightWindow,
      this.timeManager.isEveningCardWindow(),
      this.timeManager.getSnapshot().season
    );
    if (nearPickup && Math.hypot(worldX - nearPickup.x, worldY - (nearPickup.y - 8)) <= 28) {
      this.collectCardPickup(nearPickup.cardId, nearPickup.x, nearPickup.y);
      return;
    }

    // 2. Clicking nearby NPC in the SAME environment/room (respecting smart weather/night/shopkeeper routines)
    const nearNpc = this.map.getNearestNpc(
      this.player.x,
      this.player.y,
      this.currentMap,
      this.timeManager.getMinutes(),
      this.timeManager.getWeekdayIndex(),
      this.timeManager.getWeather()
    );
    if (nearNpc && Math.hypot(worldX - nearNpc.x, worldY - (nearNpc.y - 22)) <= 36) {
      this.interactWithNpc(nearNpc);
      return;
    }

    // 2b. Clicking one of the 3 Future Expansion Blockades
    const nearBlockade = this.map.getNearestExpansionBlockade(
      this.player.x,
      this.player.y,
      this.unlockedExpansions
    );
    if (nearBlockade && Math.hypot(worldX - nearBlockade.x, worldY - nearBlockade.y) <= 56) {
      this.interactExpansionBlockade(nearBlockade);
      return;
    }

    // 3. Clicking Bakery Counter in Cinzaverde Square
    const counter = this.map.bakeryCounterZone;
    if (
      counter &&
      this.isNearBakeryCounter() &&
      Math.hypot(worldX - counter.x, worldY - (counter.y - 10)) <= 48
    ) {
      this.openShop('bakery');
      return;
    }

    // 3b. Clicking any of the 4 new Shop Counters (General, Furniture, Tailor, Beach)
    const nearShop = this.map.getNearestShopZone(this.player.x, this.player.y);
    if (nearShop && Math.hypot(worldX - nearShop.x, worldY - (nearShop.y - 16)) <= 56) {
      this.openShop(nearShop.shopId);
      return;
    }

    // 3c. Clicking Gym Training Equipment, Dance Mat, or Arm-Wrestling Table (inside Academia Ferro & Vigor)
    const danceMat = this.map.danceMatZone;
    if (
      this.currentMap === 'interior_gym' &&
      danceMat &&
      Math.hypot(this.player.x - danceMat.x, this.player.y - danceMat.y) <= danceMat.radius + 16 &&
      Math.hypot(worldX - danceMat.x, worldY - danceMat.y) <= 52
    ) {
      this.openMinigame('gym_dance');
      return;
    }
    const armTable = this.map.armWrestleZone;
    if (
      this.currentMap === 'interior_gym' &&
      armTable &&
      Math.hypot(this.player.x - armTable.x, this.player.y - armTable.y) <= armTable.radius + 16 &&
      Math.hypot(worldX - armTable.x, worldY - armTable.y) <= 52
    ) {
      this.lastArmWrestleWon = null;
      this.openMinigame('gym_arm_wrestle');
      return;
    }
    const nearGym = this.map.getNearestGymZone(this.player.x, this.player.y);
    if (nearGym && Math.hypot(worldX - nearGym.x, worldY - (nearGym.y - 18)) <= 56) {
      this.trainAtGym(nearGym.activityId);
      return;
    }

    // 3d. Clicking Chapel Manuscript Lectern
    const lectern = this.map.chapelLecternZone;
    if (lectern && this.isNearChapelLectern() && Math.hypot(worldX - lectern.x, worldY - (lectern.y - 12)) <= 36) {
      this.doChurchStudy();
      return;
    }

    // 3e. Clicking Farmhouse Interior Bed -> Sleep Prompt
    const bed = this.map.bedZone;
    if (bed && this.isNearBed() && Math.hypot(worldX - bed.x, worldY - bed.y) <= 52) {
      this.openSleepPrompt();
      return;
    }

    // 3f. Clicking Farmhouse Storage Chest -> 36-Slot House Chest Modal
    const nearChest = this.map.getNearestChestZone(this.player.x, this.player.y);
    if (nearChest && Math.hypot(worldX - nearChest.x, worldY - nearChest.y) <= 48) {
      this.openHouseChest();
      return;
    }

    // 3f2. Clicking Farmhouse Wardrobe Furniture -> House Wardrobe Modal (owned outfits only)
    const wardrobe = this.map.wardrobeZone;
    if (wardrobe && this.isNearHouseWardrobe() && Math.hypot(worldX - wardrobe.x, worldY - wardrobe.y) <= 56) {
      this.openHouseWardrobe();
      return;
    }

    // 3f3. Clicking Farmhouse Interactive TV -> Daily 4-Channel TV Modal
    const tvZone = this.map.tvZone;
    if (tvZone && this.isNearHouseTv() && Math.hypot(worldX - tvZone.x, worldY - tvZone.y) <= 56) {
      this.openHouseTv();
      return;
    }

    // 3g. Clicking Farmhouse Kitchen Stove / Fireplace -> Expanded Cooking Book
    const fireplace = this.map.kitchenStoveZone ?? this.map.fireplaceZone;
    if (fireplace && this.isNearFireplace() && Math.hypot(worldX - fireplace.x, worldY - fireplace.y) <= 56) {
      this.openFireplaceCooking(this.map.kitchenStoveZone ? 'stove' : 'fireplace');
      return;
    }

    // 3h. Clicking Upgraded Farmhouse Plushie Shelf / Nursery Crib / Museum Counter
    if (
      this.map.plushieShelfZone &&
      this.isNearPlushieShelf() &&
      Math.hypot(worldX - this.map.plushieShelfZone.x, worldY - this.map.plushieShelfZone.y) <= 58
    ) {
      this.interactPlushieShelf();
      return;
    }
    if (
      this.map.nurseryCribZone &&
      this.isNearNurseryCrib() &&
      Math.hypot(worldX - this.map.nurseryCribZone.x, worldY - this.map.nurseryCribZone.y) <= 58
    ) {
      this.interactNurseryCrib();
      return;
    }
    if (
      this.map.museumCounterZone &&
      this.isNearMuseumCounter() &&
      Math.hypot(worldX - this.map.museumCounterZone.x, worldY - this.map.museumCounterZone.y) <= 68
    ) {
      this.openMuseumModal();
      return;
    }

    // 4. Clicking Notice Board in Cinzaverde Square (Civic Decrees & Works Board)
    const board = this.map.noticeBoardZone;
    if (
      board &&
      this.isNearNoticeBoard() &&
      Math.hypot(worldX - board.x, worldY - (board.y - 12)) <= 34
    ) {
      this.openCivicBoard();
      return;
    }

    // 4b. Clicking a Crafting Station near the Barn (Farm)
    const nearStation = this.map.getNearestCraftingStation(this.player.x, this.player.y);
    if (
      nearStation &&
      Math.hypot(worldX - nearStation.x, worldY - (nearStation.y - 14)) <= 36
    ) {
      const stSnap = this.crafting.getStationSnapshot(nearStation.stationId);
      if (stSnap.status === 'ready') {
        this.collectCraftingStation(nearStation.stationId);
      } else {
        this.openCraftingStation(nearStation.stationId);
      }
      return;
    }

    // 5. Clicking the Shipping Box beside the house (Farm)
    const box = this.map.shippingBoxZone;
    const bz = this.map.beehiveZone;
    if (bz && this.isNearBeehive() && Math.hypot(worldX - bz.x, worldY - bz.y) <= 32) {
      this.interactBeehive();
      return;
    }

    if (box && this.isNearShippingBox() && Math.hypot(worldX - box.x, worldY - box.y) <= 28) {
      this.interactShippingBox();
      return;
    }

    // 6. Clicking any exterior Building Door -> Enter Dedicated Interior!
    const nearDoor = this.map.getNearestDoor(this.player.x, this.player.y);
    if (nearDoor && Math.hypot(worldX - nearDoor.x, worldY - (nearDoor.y - 24)) <= 56) {
      this.enterBuildingDoor(nearDoor);
      return;
    }

    // 6a. Clicking South Exit Doormat inside any dedicated interior -> Return outdoors!
    if (isInteriorMap(this.currentMap) && this.map.exitMatZone && this.isNearInteriorExitMat()) {
      const mz = this.map.exitMatZone;
      const matCx = mz.x + mz.w * 0.5;
      const matCy = mz.y + mz.h * 0.5;
      if (Math.hypot(worldX - matCx, worldY - matCy) <= 46) {
        this.exitCurrentInterior();
        return;
      }
    }

    // 6a-family. Clicking locked bedroom door or unlocked bedroom diary inside a Bloco 4 family house
    if (isFamilyInterior(this.currentMap)) {
      const nearObj = this.map.getNearestFamilyBedroomObject(this.player.x, this.player.y);
      if (nearObj && Math.hypot(worldX - nearObj.objectX, worldY - nearObj.objectY) <= 44) {
        this.inspectFamilyBedroomObject(nearObj);
        return;
      }
      const nearBedDoor = this.map.getNearestFamilyBedroomDoor(this.player.x, this.player.y);
      if (
        nearBedDoor &&
        !nearBedDoor.unlocked &&
        Math.hypot(worldX - nearBedDoor.doorX, worldY - (nearBedDoor.doorY - 20)) <= 46
      ) {
        this.notifyLockedFamilyBedroom(nearBedDoor);
        return;
      }
    }

    // 6b-farm-machines. Clicking placed Farm Campfires, Movable Crafting Stations & Automation Machines
    if (this.currentMap === 'farm') {
      const nearMachine = this.automation.getNearestMachine(this.player.x, this.player.y);
      if (nearMachine) {
        const mx = nearMachine.col * WORLD.TILE_SIZE + 16;
        const my = nearMachine.row * WORLD.TILE_SIZE + 12;
        if (Math.hypot(worldX - mx, worldY - my) <= 38) {
          this.interactPlacedFarmMachine(nearMachine);
          return;
        }
      }
    }

    // 6c. Clicking Forage Node in Whispering Woods or Graveyard
    if (this.currentMap === 'woods' || this.currentMap === 'graveyard') {
      const forage = this.map.getNearestForageNode(this.player.x, this.player.y);
      if (forage && Math.hypot(worldX - forage.x, worldY - forage.y) <= 36) {
        this.tryForageWoods();
        return;
      }
    }

    // 6d. Clicking Fishing waters at Mist Pier, Quarry Alpine Lake, Hidden Waterfall, or Mist Swamp
    if (
      (this.currentMap === 'beach' ||
        this.currentMap === 'quarry' ||
        this.currentMap === 'waterfall' ||
        this.currentMap === 'swamp') &&
      this.map.getFishingZoneAt(this.player.x, this.player.y)
    ) {
      if (this.tryStartFishing()) return;
    }

    // 6d-bis. Clicking Stage 11B-3 & Ateliê dedicated interactive zones
    if (this.tryInteractStage11B3Zones(worldX, worldY)) {
      return;
    }

    // 6d-catacombs. Clicking inside Ancient Catacombs (Exit Staircase or Carved Tombs — NO Elevator)
    if (this.currentMap === 'catacombs') {
      if (
        this.map.catacombExitZone &&
        Math.hypot(
          this.player.x - this.map.catacombExitZone.x,
          this.player.y - this.map.catacombExitZone.y
        ) <= this.map.catacombExitZone.radius &&
        Math.hypot(worldX - this.map.catacombExitZone.x, worldY - this.map.catacombExitZone.y) <= 44
      ) {
        this.exitCatacombs();
        return;
      }
      for (const tomb of this.map.catacombTombZones) {
        if (
          Math.hypot(this.player.x - tomb.x, this.player.y - tomb.y) <= tomb.radius &&
          Math.hypot(worldX - tomb.x, worldY - tomb.y) <= 44
        ) {
          this.interactCatacombTomb(tomb);
          return;
        }
      }
    }

    // 6e. Clicking inside Cinzaverde Mines (Ladders, Elevator, Mechanisms, Floor 5 Broken Elevator, Vault, Sword or Pickaxe)
    if (this.currentMap === 'mines' && this.mines.floorState) {
      const fl = this.mines.floorState;
      if (
        Math.hypot(this.player.x - fl.upLadder.x, this.player.y - fl.upLadder.y) <= fl.upLadder.radius &&
        Math.hypot(worldX - fl.upLadder.x, worldY - fl.upLadder.y) <= 38
      ) {
        if (this.mineEntryOrigin === 'quarry') {
          this.beginMapTransition('quarry', 22.6 * WORLD.TILE_SIZE, 9.7 * WORLD.TILE_SIZE, 'south');
        } else {
          this.beginMapTransition('farm', 4.5 * WORLD.TILE_SIZE, 8.2 * WORLD.TILE_SIZE, 'south');
        }
        return;
      }
      if (
        fl.downLadder &&
        Math.hypot(this.player.x - fl.downLadder.x, this.player.y - fl.downLadder.y) <= 42 &&
        Math.hypot(worldX - fl.downLadder.x, worldY - fl.downLadder.y) <= 38
      ) {
        this.enterMineFloor(this.mines.currentFloor + 1);
        return;
      }
      if (
        fl.elevatorZone &&
        Math.hypot(this.player.x - fl.elevatorZone.x, this.player.y - fl.elevatorZone.y) <= fl.elevatorZone.radius &&
        Math.hypot(worldX - fl.elevatorZone.x, worldY - fl.elevatorZone.y) <= 40
      ) {
        this.openElevatorModal();
        return;
      }
      if (
        fl.brokenElevatorZone &&
        Math.hypot(this.player.x - fl.brokenElevatorZone.x, this.player.y - fl.brokenElevatorZone.y) <=
          fl.brokenElevatorZone.radius &&
        Math.hypot(worldX - fl.brokenElevatorZone.x, worldY - fl.brokenElevatorZone.y) <= 44
      ) {
        this.interactBrokenElevator();
        return;
      }
      const clickedMech = fl.mechanisms.find(
        (m) =>
          !m.activated &&
          Math.hypot(this.player.x - m.x, this.player.y - m.y) <= m.radius &&
          Math.hypot(worldX - m.x, worldY - m.y) <= 40
      );
      if (clickedMech) {
        const res = this.mines.interactMechanismNear(this.player.x, this.player.y);
        if (res && res.activated) {
          const lang = this.i18n.getLanguage();
          this.farming.spawnBurst(res.x, res.y - 10, '#3FE0A0', '#D9B45B', 16);
          this.playCardDiscoveryChime();
          this.pushToast(
            res.objectiveCompleted
              ? lang === 'pt-BR'
                ? 'Mecanismo ativado! A escada para o próximo andar foi destrancada!'
                : 'Mechanism activated! The stairs to the next floor are now unlocked!'
              : lang === 'pt-BR'
              ? 'Alavanca antiga acionada! Ative a outra alavanca para abrir a descida.'
              : 'Ancient lever pulled! Activate the remaining lever to unlock the stairs.',
            'reward'
          );
          this.emitSnapshot(true);
        }
        return;
      }
      if (
        fl.vaultZone &&
        !fl.vaultZone.opened &&
        Math.hypot(this.player.x - fl.vaultZone.x, this.player.y - fl.vaultZone.y) <= fl.vaultZone.radius &&
        Math.hypot(worldX - fl.vaultZone.x, worldY - fl.vaultZone.y) <= 46
      ) {
        fl.vaultZone.opened = true;
        this.pushToast(this.i18n.t('minesCard12Toast'), 'reward');
        this.collectCardPickup(12, fl.vaultZone.x, fl.vaultZone.y);
        return;
      }

      const dx = worldX - this.player.x;
      const dy = worldY - this.player.y;
      if (Math.abs(dx) > Math.abs(dy)) {
        this.player.facing = dx >= 0 ? 'east' : 'west';
      } else {
        this.player.facing = dy >= 0 ? 'south' : 'north';
      }
      const equipped = this.farming.getEquippedSlot();
      if (equipped.id === 'mine_bomb') {
        this.tryUseStage11B2Tool();
        return;
      }
      if (this.isHeldWeaponItemId(equipped.id)) {
        this.performMineSwordAttack();
        return;
      }
      if (equipped.id === 'iron_pickaxe' || equipped.id === 'axe') {
        this.performMinePickaxeStrike(worldX, worldY);
        return;
      }
      if (equipped.id && isEdibleItem(equipped.kind)) {
        this.eatSelectedInventoryItem(this.farming.selectedSlot);
        return;
      }
      // Clicking directly on a mine rock without Iron Pickaxe equipped shows gentle reminder;
      // otherwise execute a short-range unarmed punch (1-2 minimal damage, no tool drawn)
      const clickedMineRock = fl.rocks.some(
        (r) => Math.hypot(worldX - r.x, worldY - r.y) <= 28
      );
      const enemyNearby = fl.enemies.some(
        (e) => Math.hypot(this.player.x - e.x, this.player.y - e.y) <= 64
      );
      if (clickedMineRock && !enemyNearby) {
        this.pushToast(this.i18n.t('needPickaxeToast'), 'warning');
        this.playTone(210, 0.08, 0.045);
        return;
      }
      this.performMineUnarmedPunch();
      return;
    }

    // 6f. Clicking Harvestable Berry Bushes / Fruit Trees, Planted Farm Trees, Wild Flowers, Live Animals, or Ambient Citizens
    if (this.currentMap === 'farm') {
      const clickedPlanted = this.farming.plantedTrees.find((pt) => {
        if (pt.stump || pt.stage < 4) return false;
        const tx = pt.col * WORLD.TILE_SIZE + 16;
        const ty = pt.row * WORLD.TILE_SIZE + 16;
        return (
          Math.hypot(worldX - tx, worldY - (ty - 16)) <= 36 &&
          Math.hypot(this.player.x - tx, this.player.y - ty) <= 68
        );
      });
      if (clickedPlanted && clickedPlanted.hasFruit) {
        this.interactWithPlantedFarmTree(clickedPlanted);
        return;
      }
    }
    const nearHarvestClick = this.map.getNearestHarvestableProp(this.player.x, this.player.y);
    if (
      nearHarvestClick &&
      Math.hypot(
        worldX - (nearHarvestClick.x + nearHarvestClick.w * 0.5),
        worldY - (nearHarvestClick.y + nearHarvestClick.h * 0.5)
      ) <= 46
    ) {
      this.harvestNatureProp(nearHarvestClick);
      return;
    }
    const nearFlowerClick = this.map.getNearestFlowerNode(this.player.x, this.player.y);
    if (nearFlowerClick && Math.hypot(worldX - nearFlowerClick.x, worldY - nearFlowerClick.y) <= 34) {
      this.harvestWildFlower(nearFlowerClick);
      return;
    }
    const nearAnimalClick = this.map.getNearestAnimal(this.player.x, this.player.y);
    if (nearAnimalClick && Math.hypot(worldX - nearAnimalClick.x, worldY - (nearAnimalClick.y - 16)) <= 44) {
      const heldId = this.farming.getEquippedSlot().id;
      if (this.isHeldWeaponItemId(heldId) && nearAnimalClick.role !== 'pet') {
        if (this.tryAttackWorldHostiles()) {
          return;
        }
      }
      this.interactWithAnimal(nearAnimalClick);
      return;
    }
    const nearCitizenClick = this.map.getNearestCitizen(
      this.player.x,
      this.player.y,
      this.timeManager.getMinutes(),
      this.timeManager.getWeather()
    );
    if (nearCitizenClick && Math.hypot(worldX - nearCitizenClick.x, worldY - (nearCitizenClick.y - 22)) <= 36) {
      this.interactWithCitizen(nearCitizenClick);
      return;
    }

    // 7. Outdoor Stage 11B-2 tools (Scythe, Milk Pail, Shears, Shovel, Hay, Sprinklers) & hostile combat / chop / mine
    const clickSlotId = this.farming.getEquippedSlot().id;
    const holdingGatherTool = clickSlotId === 'axe' || clickSlotId === 'iron_pickaxe';
    if (this.currentMap !== 'farm' && this.currentMap !== 'interior_greenhouse') {
      if (holdingGatherTool && !isInteriorMap(this.currentMap) && this.tryChopOrMineOutdoor(worldX, worldY)) {
        return;
      }
      if (this.tryAttackWorldHostiles()) {
        return;
      }
      if (this.tryUseStage11B2Tool()) {
        return;
      }
      if (!isInteriorMap(this.currentMap) && this.tryChopOrMineOutdoor(worldX, worldY)) {
        return;
      }
      const slot = this.farming.inventory[this.farming.selectedSlot];
      if (slot?.id && isEdibleItem(slot.kind)) {
        this.eatSelectedInventoryItem(this.farming.selectedSlot);
      }
      return;
    }

    if (this.currentMap === 'farm' && holdingGatherTool && this.tryChopOrMineOutdoor(worldX, worldY)) {
      return;
    }
    if (this.currentMap === 'farm' && this.tryAttackWorldHostiles()) {
      return;
    }
    if (this.currentMap === 'farm' && this.tryChopOrMineOutdoor(worldX, worldY)) {
      return;
    }

    const clickedCol = Math.floor(worldX / WORLD.TILE_SIZE);
    const clickedRow = Math.floor(worldY / WORLD.TILE_SIZE);
    const tileCenterX = clickedCol * WORLD.TILE_SIZE + 16;
    const tileCenterY = clickedRow * WORLD.TILE_SIZE + 16;

    const distToClick = Math.hypot(tileCenterX - this.player.x, tileCenterY - (this.player.y - 6));
    if (distToClick <= WORLD.TILE_SIZE * 2.1) {
      const dx = tileCenterX - this.player.x;
      const dy = tileCenterY - (this.player.y - 6);
      if (Math.abs(dx) > Math.abs(dy)) {
        this.player.facing = dx >= 0 ? 'east' : 'west';
      } else {
        this.player.facing = dy >= 0 ? 'south' : 'north';
      }
      if (this.currentMap === 'farm' && this.isBuilderModeActive()) {
        this.interactBuilderTile(clickedCol, clickedRow, false);
        return;
      }
      if (this.tryUseStage11B2Tool(clickedCol, clickedRow)) {
        return;
      }
      this.performUseItemOn(clickedCol, clickedRow);
    } else {
      const ahead = this.farming.getTargetTileAhead(
        this.player.x,
        this.player.y,
        this.player.facing,
        this.map.cols,
        this.map.rows
      );
      if (this.currentMap === 'farm' && this.isBuilderModeActive()) {
        this.interactBuilderTile(ahead.col, ahead.row, false);
        return;
      }
      this.performUseItemOn(ahead.col, ahead.row);
    }
  }


  private findTargetPlantedFarmTree(
    explicitX?: number,
    explicitY?: number
  ): PlantedTreeState | null {
    if (this.currentMap !== 'farm' || this.farming.plantedTrees.length === 0) return null;
    if (explicitX !== undefined && explicitY !== undefined) {
      let best: PlantedTreeState | null = null;
      let bestDist = 54;
      for (const pt of this.farming.plantedTrees) {
        const tx = pt.col * WORLD.TILE_SIZE + 16;
        const ty = pt.row * WORLD.TILE_SIZE + 16;
        const playerDist = Math.hypot(this.player.x - tx, this.player.y - ty);
        if (playerDist > 92) continue;
        const canopyTop = pt.stage >= 3 ? ty - 68 : ty - 28;
        const clampedY = Math.max(canopyTop, Math.min(ty + 14, explicitY));
        const clickDist = Math.hypot(explicitX - tx, explicitY - clampedY);
        if (clickDist < bestDist) {
          bestDist = clickDist;
          best = pt;
        }
      }
      if (best) return best;
    }
    const ahead = this.farming.getTargetTileAhead(
      this.player.x,
      this.player.y,
      this.player.facing,
      this.map.cols,
      this.map.rows
    );
    const direct = this.farming.getPlantedTreeAt(ahead.col, ahead.row);
    if (direct) return direct;
    let nearest: PlantedTreeState | null = null;
    let minDist = 66;
    for (const pt of this.farming.plantedTrees) {
      const tx = pt.col * WORLD.TILE_SIZE + 16;
      const ty = pt.row * WORLD.TILE_SIZE + 16;
      const d = Math.hypot(this.player.x - tx, this.player.y - ty);
      if (d < minDist) {
        minDist = d;
        nearest = pt;
      }
    }
    return nearest;
  }

  private interactWithPlantedFarmTree(tree: PlantedTreeState): void {
    if (tree.stump || tree.stage < 4 || !tree.hasFruit) return;
    const lang = this.i18n.getLanguage();
    const qty = 1 + Math.floor(Math.random() * 2);
    if (!this.farming.addItemToInventory('forage_apple', qty)) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.08, 0.05);
      return;
    }
    tree.hasFruit = false;
    tree.shakeTimer = 0.28;
    const tx = tree.col * WORLD.TILE_SIZE + 16;
    const ty = tree.row * WORLD.TILE_SIZE + 4;
    const appleName = ITEM_CATALOG.forage_apple.names[lang];
    this.farming.spawnBurst(tx, ty, '#E05252', '#4E8B5A', 11);
    this.farming.spawnFloatingText(tx, ty - 14, `+${qty} ${appleName}`, '#F5CC58');
    let seedBonus = '';
    if (Math.random() < 0.25 && this.farming.addItemToInventory('seed_tree_fruit', 1)) {
      const seedName = ITEM_CATALOG.seed_tree_fruit.names[lang];
      seedBonus = ` · +1 ${seedName}`;
      this.farming.spawnFloatingText(tx, ty - 28, `+1 ${seedName}`, '#3FE0A0');
    }
    this.pushToast(
      lang === 'pt-BR'
        ? `Colheu +${qty} ${appleName}!${seedBonus}`
        : `Harvested +${qty} ${appleName}!${seedBonus}`,
      'reward'
    );
    this.grantSkillXp('botany', 10);
    this.audio.playHarvest();
    this.emitSnapshot(true);
  }

  /**
   * Handles chopping ALL outdoor trees (4 hits -> falls, drops Wood + fruit, becomes stump ->
   * 2 more hits remove stump completely), Farm Twigs/Stumps (2 Axe hits -> +2 Wood),
   * Farm/Woods tall grass weeds (Axe cuts weeds for Hay / wild seeds), and breaking outdoor rocks
   * (Pickaxe -> 2 hits + sparks -> +2 Stone & occasional ore).
   */
  private tryChopOrMineOutdoor(explicitX?: number, explicitY?: number): boolean {
    const equipped = this.farming.getEquippedSlot();
    const lang = this.i18n.getLanguage();

    // 1. Check choppable tree OR remaining tree stump ahead / clicked (Global across all outdoor maps!)
    const tree =
      this.map.findTargetChoppableTree(
        this.player.x,
        this.player.y,
        this.player.facing,
        explicitX,
        explicitY
      ) ??
      (equipped.id === 'axe' && explicitX !== undefined && explicitY !== undefined
        ? this.map.findTargetChoppableTree(this.player.x, this.player.y, this.player.facing)
        : null);
    if (tree) {
      const trunkX = tree.x + 22;
      const trunkY = tree.sortY - 12;
      if (equipped.id !== 'axe') {
        this.pushToast(this.i18n.t('needAxeToast'), 'warning');
        this.farming.spawnFloatingText(
          trunkX,
          trunkY - 18,
          lang === 'pt-BR' ? 'Requer Machado' : 'Requires Axe',
          '#F5CC58'
        );
        this.playTone(210, 0.08, 0.045);
        return true;
      }
      if (this.isToolBroken('axe')) {
        this.notifyBrokenTool('axe');
        this.farming.spawnFloatingText(
          trunkX,
          trunkY - 18,
          lang === 'pt-BR' ? 'Machado quebrado!' : 'Axe broken!',
          '#E05252'
        );
        return true;
      }

      if (this.attackCooldown > 0) return true;
      const axeLevel = this.toolLevels.axe;
      const requiredAxeLevel =
        !tree.stump && (tree.treeStyle === 'cypress' || tree.treeStyle === 'willow') ? 2 : 1;
      if (axeLevel < requiredAxeLevel) {
        const tierName = getToolTierDef(requiredAxeLevel).names[lang];
        this.attackCooldownMax = 0.4;
        this.attackCooldown = 0.4;
        tree.shakeTimer = 0.16;
        this.player.triggerAction('axe', trunkX, trunkY);
        this.farming.spawnBurst(trunkX, trunkY - 4, '#FFFFFF', '#D9B45B', 6);
        this.farming.spawnFloatingText(
          trunkX,
          trunkY - 18,
          lang === 'pt-BR'
            ? `Requer Machado Nv.${requiredAxeLevel}`
            : `Needs Axe Lv.${requiredAxeLevel}`,
          '#F5CC58'
        );
        this.playMetallicRicochetSfx();
        this.pushToast(
          lang === 'pt-BR'
            ? `🪓 Requer Machado Nv. ${requiredAxeLevel} (${tierName}) para cortar esta árvore! Aprimore no ferreiro.`
            : `🪓 Requires Axe Lv. ${requiredAxeLevel} (${tierName}) to chop this tree! Upgrade at the blacksmith.`,
          'warning'
        );
        return true;
      }
      const isObsidianAxe = axeLevel >= 6;
      const isGoldAxe = axeLevel === 5;
      const axeBaseEnergy = Math.max(1, 4 - Math.floor((axeLevel - 1) / 2));
      const energyCost = Math.max(
        1,
        Math.round(axeBaseEnergy * this.characterStats.getToolEnergyMultiplier())
      );
      if (this.farming.energy <= 0 || this.farming.energy < energyCost) {
        this.triggerEnergyWarning();
        this.farming.spawnFloatingText(
          this.player.x,
          this.player.y - 38,
          lang === 'pt-BR' ? 'Sem energia!' : 'Out of energy!',
          '#E05252'
        );
        return true;
      }
      this.attackCooldownMax = 0.42;
      this.attackCooldown = 0.42;
      this.consumeToolDurability('axe', 1);

      const woodName = ITEM_CATALOG.wood.names[lang];

      if (tree.stump) {
        // Stump removal: Gold Axe (Lv.5) & Obsidian Axe (Lv.6) clear stumps in 1 hit!
        const stumpMaxHp = tree.maxHp ?? 2;
        const stumpDmg = axeLevel >= 4 ? 99 : 1 + Math.floor((axeLevel - 1) * 0.5);
        const curStumpHp = tree.hp ?? stumpMaxHp;
        const nextHp = Math.max(0, curStumpHp - stumpDmg);
        tree.hp = nextHp;
        tree.shakeTimer = 0.24;
        this.farming.energy = Math.max(0, this.farming.energy - energyCost);
        this.player.triggerAction('axe', trunkX, trunkY);
        this.renderer.triggerCameraShake(nextHp <= 0 ? 1.8 : 0.9, 0.1);
        if (nextHp > 0) {
          this.farming.spawnFloatingText(
            trunkX,
            trunkY - 14,
            `-${Math.min(curStumpHp, stumpDmg)} (${nextHp}/${stumpMaxHp})`,
            '#D9B45B'
          );
        }
        this.farming.spawnBurst(
          trunkX,
          trunkY + 4,
          isObsidianAxe ? '#C48BFF' : '#755640',
          '#D9B45B',
          nextHp <= 0 ? 12 : 6
        );
        this.audio.playHoe();

        if (nextHp <= 0) {
          this.map.removeTreeStumpProp(tree);
          let woodGain = isObsidianAxe ? Math.max(2, Math.round(1 * 1.35)) : 1;
          if (isObsidianAxe) {
            const extraDebris = this.map.clearAdjacentDebrisNear(trunkX, trunkY, 78);
            if (extraDebris.length > 0) {
              woodGain += Math.round(extraDebris.length * 2 * 1.35);
              for (const d of extraDebris) {
                this.farming.spawnBurst(d.x + d.w * 0.5, d.y + d.h * 0.5, '#C48BFF', '#D9B45B', 9);
              }
            }
          }
          if (this.farming.addItemToInventory('wood', woodGain)) {
            this.farming.spawnFloatingText(
              trunkX,
              trunkY - 14,
              `+${woodGain} ${woodName}`,
              isObsidianAxe ? '#C48BFF' : '#D9B45B'
            );
          }
          this.grantSkillXp('botany', 6);
        }
        this.grantStrengthXp(nextHp <= 0 ? 2 : 1, 'task');
        if (this.checkEnergyCollapse()) return true;
        this.emitSnapshot(true);
        return true;
      }

      // Differentiated Axe Tiers:
      // - Obsidian Axe (Lv.6): 1 single charged blow fells ENTIRE tree + stump, clears adjacent debris in AoE, and grants +35% extra Wood!
      // - Gold Axe (Lv.5): fells trees in strictly 2 hits (leaving stump cleared in 1 hit).
      const str = this.characterStats.attributes.strength;
      const hitsRequired = isGoldAxe ? 2 : str >= 6 ? 2 : str >= 3 ? 3 : 4;
      const currentHp = Math.min(tree.hp ?? hitsRequired, hitsRequired);
      const treeDmg = isObsidianAxe
        ? 99
        : isGoldAxe
        ? 1
        : axeLevel >= 4
        ? Math.ceil(hitsRequired / 2)
        : 1 + Math.floor((axeLevel - 1) * 0.5);
      const nextHp = currentHp - treeDmg;
      tree.hp = nextHp;
      tree.shakeTimer = 0.28;

      this.farming.energy = Math.max(0, this.farming.energy - energyCost);
      this.player.triggerAction('axe', trunkX, trunkY);
      this.renderer.triggerCameraShake(
        nextHp <= 0 ? (isObsidianAxe ? 3.8 : 2.4) : 1.1,
        isObsidianAxe ? 0.16 : 0.12
      );
      this.farming.spawnBurst(
        trunkX,
        trunkY,
        isObsidianAxe ? '#C48BFF' : '#755640',
        isObsidianAxe ? '#3FE0A0' : '#3E6B48',
        nextHp <= 0 ? (isObsidianAxe ? 22 : 16) : 8
      );
      this.audio.playHoe();

      if (nextHp > 0) {
        this.farming.spawnFloatingText(
          trunkX,
          trunkY - 16,
          `-${Math.min(currentHp, treeDmg)} (${nextHp}/${hitsRequired})`,
          '#D9B45B'
        );
      } else {
        const bonusFruitId: ItemId | null =
          !tree.harvested && tree.harvestKind === 'pinecone'
            ? 'forage_pinecone'
            : !tree.harvested && tree.harvestKind === 'apple'
            ? 'forage_apple'
            : null;
        tree.harvested = true;
        let woodGain = 3;
        if (isObsidianAxe) {
          // Obsidian Axe fells entire tree + stump in ONE charged blow + AoE adjacent debris + +35% Wood!
          this.map.removeTreeStumpProp(tree);
          woodGain = Math.round(4 * 1.35); // tree(3) + stump(1) * 1.35 = 5 Wood!
          const extraDebris = this.map.clearAdjacentDebrisNear(trunkX, trunkY, 82);
          const cutGrass = this.map.cutTallGrassNear(trunkX, trunkY, 72);
          if (extraDebris.length > 0) {
            woodGain += Math.round(extraDebris.length * 2 * 1.35);
            for (const d of extraDebris) {
              this.farming.spawnBurst(d.x + d.w * 0.5, d.y + d.h * 0.5, '#C48BFF', '#D9B45B', 10);
            }
          }
          if (cutGrass.length > 0) {
            this.farming.addItemToInventory('hay_bundle', Math.min(3, cutGrass.length));
          }
        } else {
          this.map.fellTreeProp(tree);
        }
        this.tryCollectItem(
          'wood',
          woodGain,
          trunkX,
          trunkY,
          isObsidianAxe ? '#C48BFF' : '#D9B45B',
          isObsidianAxe ? ' (+35%!)' : ''
        );
        if (bonusFruitId) {
          this.tryCollectItem(bonusFruitId, 1, trunkX, trunkY - 14, '#F5CC58');
        }
        // Guaranteed 1–2 Tree Seeds when felling any wild tree (replantable on Farm soil!)
        const dropSeedId: ItemId =
          tree.harvestKind === 'apple' ? 'seed_tree_fruit' : 'seed_tree_common';
        const seedQty = 1 + (Math.random() < 0.45 ? 1 : 0);
        this.tryCollectItem(dropSeedId, seedQty, trunkX, trunkY - 28, '#3FE0A0');
        // Hidden morality impact: felling trees shifts hidden Evil (+4)
        this.adjustMorality(4);
        this.grantSkillXp('botany', isObsidianAxe ? 22 : 15);
      }

      this.grantStrengthXp(nextHp <= 0 ? 2 : 1, 'task');
      if (this.checkEnergyCollapse()) return true;
      this.emitSnapshot(true);
      return true;
    }

    // 1a. Check player-planted 4-stage Farm Trees (choppable with Axe on 'farm')
    if (this.currentMap === 'farm' && this.farming.plantedTrees.length > 0) {
      const targetPlanted = this.findTargetPlantedFarmTree(explicitX, explicitY);
      if (targetPlanted) {
        if (equipped.id !== 'axe') {
          if (targetPlanted.hasFruit && !targetPlanted.stump && targetPlanted.stage === 4) {
            this.interactWithPlantedFarmTree(targetPlanted);
            return true;
          }
          this.pushToast(this.i18n.t('needAxeToast'), 'warning');
          this.playTone(210, 0.08, 0.045);
          return true;
        }
        if (this.isToolBroken('axe')) {
          this.notifyBrokenTool('axe');
          return true;
        }
        if (this.attackCooldown > 0) return true;
        const axeLevel = this.toolLevels.axe;
        const energyCost = Math.max(
          1,
          Math.round(Math.max(1, 4 - Math.floor((axeLevel - 1) / 2)) * this.characterStats.getToolEnergyMultiplier())
        );
        if (this.farming.energy <= 0 || this.farming.energy < energyCost) {
          this.triggerEnergyWarning();
          return true;
        }
        this.attackCooldownMax = 0.52;
        this.attackCooldown = 0.52;
        this.consumeToolDurability('axe', 1);
        this.farming.energy = Math.max(0, this.farming.energy - energyCost);

        const tx = targetPlanted.col * WORLD.TILE_SIZE + 16;
        const ty = targetPlanted.row * WORLD.TILE_SIZE + 16;
        const woodName = ITEM_CATALOG.wood.names[lang];
        this.player.triggerAction('axe', tx, ty);
        this.audio.playHoe();
        targetPlanted.shakeTimer = 0.25;
        const dmg = axeLevel >= 5 ? 99 : 1 + Math.floor((axeLevel - 1) * 0.5);
        targetPlanted.hp -= dmg;
        this.farming.spawnBurst(tx, ty - 6, '#755640', '#3E6B48', targetPlanted.hp <= 0 ? 14 : 7);

        if (targetPlanted.hp <= 0) {
          if (targetPlanted.stump || targetPlanted.stage <= 2) {
            const idx = this.farming.plantedTrees.indexOf(targetPlanted);
            if (idx >= 0) this.farming.plantedTrees.splice(idx, 1);
            const woodGain = targetPlanted.stump ? 1 : Math.max(1, targetPlanted.stage);
            this.tryCollectItem('wood', woodGain, tx, ty, '#D9B45B');
            if (!targetPlanted.stump) {
              const sid: ItemId =
                targetPlanted.treeType === 'fruit' ? 'seed_tree_fruit' : 'seed_tree_common';
              this.tryCollectItem(sid, 1, tx, ty - 14, '#3FE0A0');
            }
          } else {
            // Mature planted tree (stage 3-4) fells into stump, yields Wood + fruit + guaranteed 1-2 Tree Seeds + hidden Evil (+4)
            const hadFruit = targetPlanted.hasFruit && targetPlanted.stage === 4;
            targetPlanted.hasFruit = false;
            targetPlanted.stump = true;
            targetPlanted.hp = 2;
            const woodGain = targetPlanted.stage === 4 ? 3 : 2;
            this.tryCollectItem('wood', woodGain, tx, ty, '#D9B45B');
            if (hadFruit) {
              this.tryCollectItem('forage_apple', 1, tx, ty - 14, '#F5CC58');
            }
            const sid: ItemId =
              targetPlanted.treeType === 'fruit' ? 'seed_tree_fruit' : 'seed_tree_common';
            const seedQty = 1 + (Math.random() < 0.45 ? 1 : 0);
            this.tryCollectItem(sid, seedQty, tx, ty - 28, '#3FE0A0');
            this.adjustMorality(4);
            this.grantSkillXp('botany', 12);
          }
        }
        this.grantStrengthXp(targetPlanted.hp <= 0 ? 2 : 1, 'task');
        if (this.checkEnergyCollapse()) return true;
        this.emitSnapshot(true);
        return true;
      }
    }

    // 1b. Check Stardew-style Farm Twigs / Small Stumps (galhos_toco_fazenda.png -> 2 Axe hits -> +2 Wood)
    const twig = this.map.findTargetFarmTwig(
      this.player.x,
      this.player.y,
      this.player.facing,
      explicitX,
      explicitY
    );
    if (twig) {
      if (equipped.id !== 'axe') {
        this.pushToast(this.i18n.t('needAxeToast'), 'warning');
        this.playTone(210, 0.08, 0.045);
        return true;
      }
      if (this.isToolBroken('axe')) {
        this.notifyBrokenTool('axe');
        return true;
      }
      const axeLevel = this.toolLevels.axe;
      const isObsidianAxe = axeLevel >= 6;
      const energyCost = Math.max(
        1,
        Math.round(Math.max(1, 3 - Math.floor((axeLevel - 1) / 2)) * this.characterStats.getToolEnergyMultiplier())
      );
      if (this.farming.energy <= 0 || this.farming.energy < energyCost) {
        this.triggerEnergyWarning();
        return true;
      }
      this.consumeToolDurability('axe', 1);
      const twigDmg = axeLevel >= 4 ? 99 : 1 + Math.floor((axeLevel - 1) * 0.5);
      const nextHp = (twig.hp ?? 2) - twigDmg;
      twig.hp = nextHp;
      twig.shakeTimer = 0.24;
      const tx = twig.x + twig.w * 0.5;
      const ty = twig.y + twig.h * 0.5;
      this.farming.energy = Math.max(0, this.farming.energy - energyCost);
      this.player.triggerAction('axe', tx, ty);
      this.renderer.triggerCameraShake(nextHp <= 0 ? 1.8 : 0.9, 0.1);
      this.farming.spawnBurst(
        tx,
        ty,
        isObsidianAxe ? '#C48BFF' : '#755640',
        '#D9B45B',
        nextHp <= 0 ? 12 : 6
      );
      this.audio.playHoe();
      if (nextHp <= 0) {
        this.map.breakFarmTwigProp(twig);
        let woodGain = isObsidianAxe ? Math.round(2 * 1.35) : 2;
        if (isObsidianAxe) {
          const extraDebris = this.map.clearAdjacentDebrisNear(tx, ty, 78);
          if (extraDebris.length > 0) {
            woodGain += Math.round(extraDebris.length * 2 * 1.35);
            for (const d of extraDebris) {
              this.farming.spawnBurst(d.x + d.w * 0.5, d.y + d.h * 0.5, '#C48BFF', '#D9B45B', 8);
            }
          }
        }
        this.tryCollectItem('wood', woodGain, tx, ty, isObsidianAxe ? '#C48BFF' : '#D9B45B');
        this.grantSkillXp('botany', 8);
      }
      this.grantStrengthXp(1, 'task');
      if (this.checkEnergyCollapse()) return true;
      this.emitSnapshot(true);
      return true;
    }

    // 1c. Allow Axe to also clear tall grass weeds on Farm/Woods (drops Hay or wild seed)
    if (equipped.id === 'axe') {
      if (this.isToolBroken('axe')) {
        this.notifyBrokenTool('axe');
        return true;
      }
      const offset = {
        north: { x: 0, y: -24 },
        south: { x: 0, y: 20 },
        east: { x: 24, y: 0 },
        west: { x: -24, y: 0 },
      }[this.player.facing];
      const wx = explicitX ?? this.player.x + offset.x;
      const wy = explicitY ?? this.player.y + offset.y;
      const cutWeeds = this.map.cutTallGrassNear(wx, wy, this.toolLevels.axe >= 6 ? 64 : 36);
      if (cutWeeds.length > 0) {
        this.player.triggerAction('axe', wx, wy);
        this.audio.playHoe();
        const wildSeeds: ItemId[] = ['seed_mist_turnip', 'seed_golden_wheat', 'seed_ash_fennel'];
        for (const tuft of cutWeeds) {
          this.farming.spawnBurst(tuft.x, tuft.y, '#6EA057', '#D9B45B', 8);
          if (Math.random() < 0.35) {
            const seedId = wildSeeds[Math.floor(Math.random() * wildSeeds.length)];
            if (this.farming.addItemToInventory(seedId, 1)) {
              this.farming.spawnFloatingText(
                tuft.x,
                tuft.y - 12,
                `+1 ${ITEM_CATALOG[seedId].names[lang]}`,
                '#3FE0A0'
              );
            }
          } else if (this.farming.addItemToInventory('hay_bundle', 1)) {
            this.farming.spawnFloatingText(
              tuft.x,
              tuft.y - 12,
              `+1 ${ITEM_CATALOG.hay_bundle.names[lang]}`,
              '#D9B45B'
            );
          }
        }
        this.grantSkillXp('botany', cutWeeds.length * 4);
        this.emitSnapshot(true);
        return true;
      }
    }

    // 2. Check breakable rock ahead / clicked (aligned with the golden pickaxe selection ring!)
    const rock =
      this.map.findTargetBreakableRock(
        this.player.x,
        this.player.y,
        this.player.facing,
        explicitX,
        explicitY
      ) ??
      (equipped.id === 'iron_pickaxe' && explicitX !== undefined && explicitY !== undefined
        ? this.map.findTargetBreakableRock(this.player.x, this.player.y, this.player.facing)
        : null);
    if (rock) {
      const rxPre = rock.x + rock.w * 0.5;
      const ryPre = rock.y + rock.h * 0.42;
      if (equipped.id !== 'iron_pickaxe') {
        this.pushToast(this.i18n.t('needPickaxeToast'), 'warning');
        this.farming.spawnFloatingText(
          rxPre,
          ryPre - 16,
          lang === 'pt-BR' ? 'Requer Picareta' : 'Requires Pickaxe',
          '#F5CC58'
        );
        this.playTone(210, 0.08, 0.045);
        return true;
      }
      if (this.isToolBroken('iron_pickaxe')) {
        this.notifyBrokenTool('iron_pickaxe');
        this.farming.spawnFloatingText(
          rxPre,
          ryPre - 16,
          lang === 'pt-BR' ? 'Picareta quebrada!' : 'Pickaxe broken!',
          '#E05252'
        );
        return true;
      }

      if (this.attackCooldown > 0) return true;
      const pickLevel = this.toolLevels.iron_pickaxe;
      const requiredPickLevel =
        rock.oreKind === 'gold' || rock.oreKind === 'marble'
          ? 3
          : rock.oreKind === 'iron'
          ? 2
          : 1;
      if (pickLevel < requiredPickLevel) {
        const tierName = getToolTierDef(requiredPickLevel).names[lang];
        this.attackCooldownMax = 0.4;
        this.attackCooldown = 0.4;
        rock.shakeTimer = 0.16;
        this.player.triggerAction('iron_pickaxe', rxPre, ryPre);
        this.renderer.triggerCameraShake(0.8, 0.08);
        this.farming.spawnBurst(rxPre, ryPre, '#FFFFFF', '#D9B45B', 6);
        this.farming.spawnFloatingText(
          rxPre,
          ryPre - 16,
          lang === 'pt-BR'
            ? `Requer Picareta Nv.${requiredPickLevel} (${tierName})`
            : `Needs Pickaxe Lv.${requiredPickLevel} (${tierName})`,
          '#F5CC58'
        );
        this.playMetallicRicochetSfx();
        this.pushToast(
          lang === 'pt-BR'
            ? `⛏️ Requer Picareta Nv. ${requiredPickLevel} (${tierName}) para quebrar esta pedra! Aprimore no ferreiro.`
            : `⛏️ Requires Pickaxe Lv. ${requiredPickLevel} (${tierName}) to break this rock! Upgrade at the blacksmith.`,
          'warning'
        );
        return true;
      }
      const pickBaseEnergy = Math.max(1, 3 - Math.floor((pickLevel - 1) / 2));
      const energyCost = Math.max(
        1,
        Math.round(pickBaseEnergy * this.characterStats.getToolEnergyMultiplier())
      );
      if (this.farming.energy <= 0 || this.farming.energy < energyCost) {
        this.triggerEnergyWarning();
        this.farming.spawnFloatingText(
          this.player.x,
          this.player.y - 38,
          lang === 'pt-BR' ? 'Sem energia!' : 'Out of energy!',
          '#E05252'
        );
        return true;
      }
      this.attackCooldownMax = 0.42;
      this.attackCooldown = 0.42;
      this.consumeToolDurability('iron_pickaxe', 1);

      const str = this.characterStats.attributes.strength;
      const baseMaxHp =
        rock.maxHp ??
        (rock.oreKind === 'marble'
          ? 4
          : rock.oreKind === 'gold' || rock.oreKind === 'iron'
          ? 3
          : 2);
      rock.maxHp = baseMaxHp;
      const currentHp = rock.hp ?? baseMaxHp;
      const rockDmg =
        pickLevel >= 4 ? 99 : Math.max(1, 1 + (pickLevel - 1) + (str >= 5 ? 1 : 0));
      const nextHp = Math.max(0, currentHp - rockDmg);
      rock.hp = nextHp;
      rock.shakeTimer = 0.24;

      const rx = rock.x + rock.w * 0.5;
      const ry = rock.y + rock.h * 0.42;

      this.farming.energy = Math.max(0, this.farming.energy - energyCost);
      this.player.triggerAction('iron_pickaxe', rx, ry);
      this.renderer.triggerCameraShake(nextHp <= 0 ? 2.2 : 1.0, 0.12);
      const oreBurstColors: Record<string, [string, string, string]> = {
        marble: ['#F7F5EE', '#D9D4C8', '#F5EFE0'],
        gold: ['#F5CC58', '#FFF2B2', '#F5CC58'],
        iron: ['#C8D4E6', '#8E9DB3', '#D6E2F2'],
        copper: ['#E8964A', '#F5C482', '#F0AD67'],
        coal: ['#3A3F4B', '#E8A849', '#C8C5CE'],
        stone: ['#8E96A4', '#D9B45B', '#E8D8B0'],
      };
      const [burstPrimary, burstSecondary, hitTint] =
        oreBurstColors[rock.oreKind ?? 'stone'] ?? oreBurstColors.stone;
      this.farming.spawnBurst(
        rx,
        ry,
        burstPrimary,
        burstSecondary,
        nextHp <= 0 ? 15 : 8
      );
      this.audio.playPickaxe(nextHp <= 0);

      if (nextHp > 0) {
        this.farming.spawnFloatingText(
          rx,
          ry - 14,
          `-${Math.min(currentHp, rockDmg)} (${nextHp}/${baseMaxHp})`,
          hitTint
        );
      } else {
        this.map.breakRockProp(rock);
        this.tryCollectItem('stone', 2, rx, ry, '#EFE4CE');
        if (rock.oreKind === 'marble') {
          this.tryCollectItem('marble_block', 1, rx, ry - 14, '#F5EFE0');
          this.grantSkillXp('mining', 20);
        } else if (rock.oreKind === 'coal') {
          this.tryCollectItem('coal', 2, rx, ry - 14, '#B8B5BA');
          this.grantSkillXp('mining', 12);
        } else if (rock.oreKind === 'gold') {
          this.tryCollectItem('gold_ore', 1, rx, ry - 14, '#F5CC58');
          this.grantSkillXp('mining', 18);
        } else if (rock.oreKind === 'iron') {
          this.tryCollectItem('iron_ore', 1, rx, ry - 14, '#C8D4E6');
          this.grantSkillXp('mining', 14);
        } else if (rock.oreKind === 'copper') {
          this.tryCollectItem('copper_ore', 1, rx, ry - 14, '#E8A849');
          this.grantSkillXp('mining', 12);
        } else {
          if (Math.random() < 0.35) {
            this.tryCollectItem('copper_ore', 1, rx, ry - 14, '#E8A849');
          }
          this.grantSkillXp('mining', 10);
        }
      }

      this.grantStrengthXp(nextHp <= 0 ? 2 : 1, 'task');
      if (this.checkEnergyCollapse()) return true;
      this.emitSnapshot(true);
      return true;
    }

    // 3. Check Dig Spot (earth mound) ahead / clicked — clearable with Shovel, Hoe, Axe, or Pickaxe!
    if (
      equipped.id === 'hoe' ||
      equipped.id === 'axe' ||
      equipped.id === 'iron_pickaxe' ||
      equipped.id === 'shovel'
    ) {
      const spot =
        explicitX !== undefined && explicitY !== undefined
          ? this.map.getNearestDigSpot(explicitX, explicitY, 36)
          : this.map.getNearestDigSpot(this.player.x, this.player.y, 50);
      if (spot && Math.hypot(this.player.x - spot.x, this.player.y - spot.y) <= 64) {
        this.excavateDigSpot(spot, equipped.id === 'shovel');
        return true;
      }
    }

    return false;
  }

  private excavateDigSpot(
    spot: { x: number; y: number; dug: boolean; lootKind: 'relic' | 'bait' | 'ore' | 'gold' },
    usedShovel: boolean
  ): void {
    const lang = this.i18n.getLanguage();
    this.player.triggerAction('hoe', spot.x, spot.y);
    this.audio.playHoe();
    if (usedShovel) {
      this.consumeUniversalDurability('shovel', 1);
    }
    spot.dug = true;
    this.farming.spawnBurst(spot.x, spot.y, '#6B4834', '#D9B45B', 14);
    this.grantSkillXp('mining', 15);
    if (spot.lootKind === 'relic') {
      const relicRoll = Math.random();
      const relicId: ItemId =
        relicRoll < 0.38
          ? 'relic_fossil_bruma'
          : relicRoll < 0.72
          ? 'relic_sol_antigo'
          : 'ancient_relic';
      const name = ITEM_CATALOG[relicId].names[lang];
      const collected = this.tryCollectItem(relicId, 1, spot.x, spot.y - 6, '#D9B45B');
      if (collected) {
        this.pushToast(`${this.i18n.t('digSpotFoundToast')}: +1 ${name}`, 'reward');
      }
    } else if (spot.lootKind === 'bait') {
      const name = ITEM_CATALOG.bait_mist.names[lang];
      const collected = this.tryCollectItem('bait_mist', 2, spot.x, spot.y - 6, '#3FE0A0');
      if (collected) {
        this.pushToast(`${this.i18n.t('digSpotFoundToast')}: +2 ${name}`, 'reward');
      }
    } else if (spot.lootKind === 'ore') {
      const oreId: ItemId = Math.random() < 0.6 ? 'copper_ore' : 'iron_ore';
      const name = ITEM_CATALOG[oreId].names[lang];
      const collected = this.tryCollectItem(oreId, 2, spot.x, spot.y - 6, '#E8A849');
      if (collected) {
        this.pushToast(`${this.i18n.t('digSpotFoundToast')}: +2 ${name}`, 'reward');
      }
    } else {
      this.farming.gold += 60;
      this.farming.dailyGoldEarned += 60;
      this.farming.spawnFloatingText(spot.x, spot.y - 18, '+60g', '#D9B45B');
      this.pushToast(`${this.i18n.t('digSpotFoundToast')}: +60 ${this.i18n.t('goldLabel')}`, 'reward');
      this.audio.playCoins();
    }
    this.playTone(659.25, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  private openSleepPrompt(): void {
    this.sleepPromptOpen = true;
    this.sleepFocus = 'yes';
    this.playTone(480, 0.06, 0.045);
    this.emitSnapshot();
  }

  private interactShippingBox(): void {
    if (!this.map.shippingBoxZone) return;
    this.shippingBoxOpen = true;
    this.radialOpen = false;
    this.audio.playUiClick(1.05);
    this.emitSnapshot(true);
  }

  private performUseItemOn(col: number, row: number): void {
    const equippedCheck = this.farming.getEquippedSlot();
    if (
      equippedCheck.id &&
      (equippedCheck.id === 'hoe' ||
        equippedCheck.id === 'watering_can' ||
        equippedCheck.id === 'axe' ||
        equippedCheck.id === 'iron_pickaxe' ||
        equippedCheck.id === 'scythe' ||
        equippedCheck.id === 'rusty_sword') &&
      this.isToolBroken(equippedCheck.id)
    ) {
      this.notifyBrokenTool(equippedCheck.id);
      return;
    }
    const inGreenhouse = this.currentMap === 'interior_greenhouse';
    // Safe crop uprooting (including regrowable crops like Wall-Strawberry) via Hoe / Shovel with 2-step confirm
    if (
      (equippedCheck.id === 'hoe' || equippedCheck.id === 'shovel') &&
      this.farming.getTile(col, row, inGreenhouse)?.crop
    ) {
      if (this.handleUprootCropAt(col, row, false)) {
        return;
      }
    }
    const farmEnergyMult =
      this.characterStats.getToolEnergyMultiplier() *
      (1 - this.getGoodnessPhysicalBonuses().farmEnergyDiscount);
    const res = this.farming.useEquippedOnTile(
      col,
      row,
      farmEnergyMult,
      this.characterStats.hasProfession('botany_herbalist'),
      inGreenhouse,
      inGreenhouse ? undefined : (c, r) => this.canTillFarmTileClean(c, r)
    );
    if (res.outOfEnergy) {
      this.triggerEnergyWarning();
      return;
    }
    if (res.outOfWater) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? 'Regador vazio! Encha no Poço ou na margem do Rio.'
          : 'Watering Can is empty! Refill at the Well or Riverbank.',
        'warning'
      );
      this.playTone(210, 0.08, 0.05);
      return;
    }
    if (res.alreadyFertilized) {
      this.pushToast(this.i18n.t('fertilizerAlreadyApplied'), 'warning');
      this.playTone(220, 0.08, 0.045);
      return;
    }
    if (res.blockedByWeed) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? 'Erva daninha bloqueando este solo! Capine com a Foice ou Enxada primeiro.'
          : 'Weeds are blocking this soil! Clear them with the Scythe or Hoe first.',
        'warning'
      );
      this.playTone(210, 0.08, 0.05);
      return;
    }
    if (!res.performed) {
      const equipped = this.farming.getEquippedSlot();
      const tileCenterX = col * WORLD.TILE_SIZE + 16;
      const tileCenterY = row * WORLD.TILE_SIZE + 16;
      if (equipped.id === 'hoe') {
        this.player.triggerAction('hoe', tileCenterX, tileCenterY);
        this.audio.playHoe();
      } else if (equipped.id === 'watering_can') {
        this.player.triggerAction('watering_can', tileCenterX, tileCenterY);
        this.audio.playWater();
      } else if (equipped.id === 'rusty_sword') {
        this.player.triggerAction('rusty_sword');
        this.audio.playSword(false, false);
      } else if (equipped.id === 'axe') {
        this.player.triggerAction('axe', tileCenterX, tileCenterY);
        this.audio.playHoe();
      } else if (equipped.id === 'iron_pickaxe') {
        this.player.triggerAction('iron_pickaxe', tileCenterX, tileCenterY);
        this.audio.playPickaxe(false);
      }
      return;
    }

    const tileCenterX = col * WORLD.TILE_SIZE + 16;
    const tileCenterY = row * WORLD.TILE_SIZE + 16;

    if (res.kind === 'till') {
      this.consumeToolDurability('hoe', 1);
      this.player.triggerAction('hoe', tileCenterX, tileCenterY);
      this.grantSkillXp('farming', 5);
      this.grantStrengthXp(1, 'task');
      this.audio.playHoe();
    } else if (res.kind === 'weed') {
      const eqId = this.farming.getEquippedSlot().id;
      if (eqId === 'scythe') {
        this.consumeToolDurability('scythe', 1);
        this.player.triggerAction('rusty_sword', tileCenterX, tileCenterY);
        this.audio.playSword(false, false);
      } else {
        this.consumeToolDurability('hoe', 1);
        this.player.triggerAction('hoe', tileCenterX, tileCenterY);
        this.audio.playHoe();
      }
      const lang = this.i18n.getLanguage();
      this.farming.spawnFloatingText(
        tileCenterX,
        tileCenterY - 12,
        lang === 'pt-BR' ? 'Capinado!' : 'Weeded!',
        '#69C66B'
      );
      this.grantSkillXp('botany', 5);
    } else if (res.kind === 'plant_tree') {
      const lang = this.i18n.getLanguage();
      this.farming.spawnFloatingText(
        tileCenterX,
        tileCenterY - 14,
        lang === 'pt-BR' ? '🌱 Broto plantado! (Sem rega)' : '🌱 Sapling planted! (No watering)',
        '#3FE0A0'
      );
      // Planting trees gently restores Goodness karma (-3)
      this.adjustMorality(-3);
      this.grantSkillXp('botany', 8);
      this.playTone(440, 0.06, 0.045);
      setTimeout(() => this.playTone(587.33, 0.07, 0.04), 50);
    } else if (res.kind === 'water') {
      this.consumeToolDurability('watering_can', 1);
      this.player.triggerAction('watering_can', tileCenterX, tileCenterY);
      this.grantSkillXp('farming', 5);
      this.audio.playWater();
    } else if (res.kind === 'plant') {
      if (equippedCheck.id === 'seed_forbidden_mist') {
        // Cultivating Forbidden Mist shifts hidden morality toward Evil (+4)
        this.adjustMorality(4);
      }
      this.grantSkillXp('farming', 6);
      this.playTone(360, 0.06, 0.05);
    } else if (res.kind === 'fertilize') {
      this.farming.spawnFloatingText(
        col * WORLD.TILE_SIZE + 16,
        row * WORLD.TILE_SIZE + 2,
        this.i18n.t('fertilizerAppliedToast'),
        '#3FE0A0'
      );
      this.playTone(493.88, 0.065, 0.05);
      setTimeout(() => this.playTone(659.25, 0.075, 0.04), 55);
    } else if (res.kind === 'eat' && res.energyRestored) {
      this.energyWarningTimer = 0;
      const label = this.i18n.t('energyRestoredToast');
      this.farming.spawnFloatingText(
        this.player.x,
        this.player.y - 44,
        `+${res.energyRestored} ${label}`,
        '#3FE0A0'
      );
      this.playTone(587.33, 0.07, 0.05);
      setTimeout(() => this.playTone(739.99, 0.08, 0.045), 60);
    }
    if (
      (res.kind === 'till' || res.kind === 'weed' || res.kind === 'water') &&
      this.checkEnergyCollapse()
    ) {
      return;
    }
    this.emitSnapshot();
  }

  // ================= STAGE 11B-2: BEEHIVE, SPRINKLERS, 4 NEW FARM TOOLS & CHARGED TOOLS =================

  private isBeehiveMagical(): boolean {
    return this.farmMap.hasUnharvestedFarmFlower() || this.farming.hasFloweringFarmCrop();
  }

  private isNearBeehive(): boolean {
    const bz = this.map.beehiveZone;
    if (!bz) return false;
    return Math.hypot(this.player.x - bz.x, this.player.y - bz.y) <= bz.radius;
  }

  private interactBeehive(): void {
    const bz = this.map.beehiveZone;
    if (!bz) return;
    const lang = this.i18n.getLanguage();
    if (this.beehiveDaysElapsed < 2) {
      this.pushToast(this.i18n.t('beehiveNotReadyToast'), 'affinity');
      this.playTone(330, 0.06, 0.04);
      return;
    }
    const isMagic = this.isBeehiveMagical();
    const honeyId: ItemId = isMagic ? 'honey_mist' : 'honey_wild';
    if (!this.farming.addItemToInventory(honeyId, 1)) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.08, 0.05);
      return;
    }
    this.beehiveDaysElapsed = 0;
    this.grantSkillXp('farming', 12);
    const honeyName = ITEM_CATALOG[honeyId].names[lang];
    this.farming.spawnBurst(bz.x, bz.y - 12, isMagic ? '#3FE0A0' : '#E8A849', '#FFF0B8', 14);
    this.farming.spawnFloatingText(bz.x, bz.y - 26, `+1 ${honeyName}`, isMagic ? '#3FE0A0' : '#D9B45B');
    this.pushToast(`${this.i18n.t('beehiveCollectedToast')}: +1 ${honeyName}`, 'reward');
    this.playTone(659.25, 0.07, 0.05);
    setTimeout(() => this.playTone(880, 0.09, 0.045), 65);
    this.emitSnapshot(true);
  }

  private getActiveChargeHighlight(): {
    tiles: Array<{ col: number; row: number }>;
    tierColor: string;
  } {
    const isActiveCharge =
      this.chargedToolMode || (this.toolChargeActive && this.toolChargeTimer >= 0.35);
    if (
      !isActiveCharge ||
      (this.currentMap !== 'farm' && this.currentMap !== 'interior_greenhouse')
    ) {
      return { tiles: [], tierColor: '#D9B45B' };
    }
    const equipped = this.farming.getEquippedSlot();
    if (equipped.id !== 'hoe' && equipped.id !== 'watering_can') {
      return { tiles: [], tierColor: '#D9B45B' };
    }
    const level = this.toolLevels[equipped.id];
    if (level < 2) return { tiles: [], tierColor: '#D9B45B' };
    const ahead = this.farming.getTargetTileAhead(
      this.player.x,
      this.player.y,
      this.player.facing,
      this.map.cols,
      this.map.rows
    );
    const tiles = this.farming.getAffectedTilesForTool(
      ahead.col,
      ahead.row,
      this.player.facing,
      level,
      true,
      this.map.cols,
      this.map.rows
    );
    return {
      tiles,
      tierColor: getToolTierDef(level).accentColor,
    };
  }

  private fireChargedFarmTool(): void {
    const equipped = this.farming.getEquippedSlot();
    if (equipped.id !== 'hoe' && equipped.id !== 'watering_can') return;
    if (this.isToolBroken(equipped.id)) {
      this.notifyBrokenTool(equipped.id);
      return;
    }
    const inGreenhouse = this.currentMap === 'interior_greenhouse';
    const level = this.toolLevels[equipped.id];
    const ahead = this.farming.getTargetTileAhead(
      this.player.x,
      this.player.y,
      this.player.facing,
      this.map.cols,
      this.map.rows
    );
    const tiles = this.farming.getAffectedTilesForTool(
      ahead.col,
      ahead.row,
      this.player.facing,
      level,
      true,
      this.map.cols,
      this.map.rows
    );
    const farmEnergyMult =
      this.characterStats.getToolEnergyMultiplier() *
      (1 - this.getGoodnessPhysicalBonuses().farmEnergyDiscount);
    const res = this.farming.useUpgradedToolOnTiles(
      equipped.id,
      tiles,
      level,
      farmEnergyMult,
      inGreenhouse,
      inGreenhouse ? undefined : (c, r) => this.canTillFarmTileClean(c, r)
    );
    if (res.outOfEnergy) {
      this.triggerEnergyWarning();
      return;
    }
    if (res.outOfWater) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? 'Regador vazio! Encha no Poço ou na margem do Rio.'
          : 'Watering Can is empty! Refill at the Well or Riverbank.',
        'warning'
      );
      this.playTone(210, 0.08, 0.05);
      return;
    }
    const cx = ahead.col * WORLD.TILE_SIZE + 16;
    const cy = ahead.row * WORLD.TILE_SIZE + 16;
    this.player.triggerAction(equipped.id, cx, cy);
    if (equipped.id === 'hoe') {
      this.audio.playHoe();
    } else {
      this.audio.playWater();
    }
    if (res.performedCount > 0) {
      this.consumeToolDurability(equipped.id, Math.max(1, Math.ceil(res.performedCount / 2)));
      this.grantSkillXp('farming', res.performedCount * 4);
      if (equipped.id === 'hoe') {
        this.grantStrengthXp(Math.min(2, res.performedCount), 'task');
      }
      this.renderer.triggerCameraShake(1.6, 0.11);
      const tierDef = getToolTierDef(level);
      this.farming.spawnFloatingText(
        cx,
        cy - 16,
        `${tierDef.names[this.i18n.getLanguage()]} ×${res.performedCount}`,
        tierDef.accentColor
      );
      if (this.checkEnergyCollapse()) return;
      this.emitSnapshot(true);
    }
  }

  private useUnlockScrollFromSlot(slotIdx: number): void {
    const lang = this.i18n.getLanguage();
    this.farming.consumeOneFromSlot(slotIdx);
    const unlocked = this.mines.getUnlockedElevatorFloors();
    // Unlock Scroll only opens non-boss stops (1..5); Floors 10, 20, and 30 strictly require Boss defeat + repair!
    const nextLocked = ELEVATOR_FLOORS.find((f) => !isBossFloor(f) && !unlocked.includes(f));
    this.farming.spawnBurst(this.player.x, this.player.y - 16, '#E8A849', '#3FE0A0', 22);
    this.playCardDiscoveryChime();
    if (nextLocked !== undefined) {
      this.mines.restoreState(
        this.mines.hp,
        [...unlocked, nextLocked],
        this.mines.getDefeatedBossFloors(),
        this.mines.getRepairedElevatorFloors()
      );
      this.pushToast(
        lang === 'pt-BR'
          ? `📜 Pergaminho de Desbloqueio ativado! Elevador das Minas liberado no Andar ${nextLocked}!`
          : `📜 Unlock Scroll activated! Mine Elevator Floor ${nextLocked} unlocked!`,
        'reward'
      );
    } else {
      this.farming.gold += 180;
      this.grantSkillXp('mining', 30);
      this.pushToast(
        lang === 'pt-BR'
          ? '📜 Pergaminho de Desbloqueio convertido em +180g e +30 XP de Mineração!'
          : '📜 Unlock Scroll converted into +180g and +30 Mining XP!',
        'reward'
      );
    }
    this.emitSnapshot(true);
  }

  private tryUseStage11B2Tool(explicitCol?: number, explicitRow?: number): boolean {
    const slotIdx = this.farming.selectedSlot;
    const equipped = this.farming.inventory[slotIdx];
    if (!equipped?.id) return false;
    const itemId = equipped.id;
    const lang = this.i18n.getLanguage();

    // 0. Farm Warp Totem & Unlock Scroll (bought in Sewers Shadow Market!)
    if (itemId === 'unlock_scroll') {
      this.useUnlockScrollFromSlot(slotIdx);
      return true;
    }
    if (itemId === 'pocao_tempo') {
      this.consumeTimeWarpPotion(slotIdx);
      return true;
    }
    if (itemId === 'tijolo') {
      if (this.currentMap !== 'farm') {
        this.pushToast(
          lang === 'pt-BR'
            ? 'Os Tijolos de Construção são usados no Modo Construtor da Fazenda!'
            : 'Builder Bricks are used in Builder Mode on your Farm!',
          'warning'
        );
        this.playTone(210, 0.08, 0.045);
        return true;
      }
      const ahead =
        explicitCol !== undefined && explicitRow !== undefined
          ? { col: explicitCol, row: explicitRow }
          : this.farming.getTargetTileAhead(
              this.player.x,
              this.player.y,
              this.player.facing,
              this.map.cols,
              this.map.rows
            );
      return this.interactBuilderBrickTile(ahead.col, ahead.row, false);
    }
    if (itemId === 'valdir_pamphlet') {
      const idx = this.valdirPamphletReadCounter++ % VALDIR_PAMPHLET_TEXTS.length;
      const text = VALDIR_PAMPHLET_TEXTS[idx][lang];
      this.pushToast(`📄 ${text}`, 'reward');
      this.farming.spawnBurst(this.player.x, this.player.y - 18, '#F5CC58', '#EFE4CE', 8);
      this.playTone(520, 0.05, 0.035);
      setTimeout(() => this.playTone(620, 0.05, 0.03), 50);
      this.emitSnapshot(true);
      return true;
    }
    if (itemId === 'farm_warp_totem') {
      this.farming.consumeOneFromSlot(slotIdx);
      this.farming.spawnBurst(this.player.x, this.player.y - 16, '#3FE0A0', '#D9B45B', 22);
      this.playCardDiscoveryChime();
      this.pushToast(
        lang === 'pt-BR'
          ? 'Totem de Retorno ativado! Voltando à Fazenda Raiz-Funda...'
          : 'Farm Warp Totem activated! Returning to Deep-Root Farm...',
        'reward'
      );
      this.beginMapTransition('farm', 11 * WORLD.TILE_SIZE, 8.6 * WORLD.TILE_SIZE, 'south', 6.5, false);
      this.emitSnapshot(true);
      return true;
    }

    // 0b. Refill Watering Can when standing near Well, Fountain, Lake or River/Water tile!
    if (itemId === 'watering_can') {
      const ahead =
        explicitCol !== undefined && explicitRow !== undefined
          ? { col: explicitCol, row: explicitRow }
          : this.farming.getTargetTileAhead(
              this.player.x,
              this.player.y,
              this.player.facing,
              this.map.cols,
              this.map.rows
            );
      const wellProp = this.map.props.find((p) => p.kind === 'well');
      const nearWell =
        wellProp !== undefined &&
        Math.hypot(
          this.player.x - (wellProp.x + wellProp.w * 0.5),
          this.player.y - (wellProp.y + wellProp.h * 0.5)
        ) <= 64;
      const nearFountainZone =
        this.map.greenhouseFountainZone !== null &&
        Math.hypot(
          this.player.x - this.map.greenhouseFountainZone.x,
          this.player.y - this.map.greenhouseFountainZone.y
        ) <= 64;
      const aheadTile = this.map.tiles[ahead.row]?.[ahead.col];
      const isWaterAhead = aheadTile === TileType.Water;
      if (nearWell || nearFountainZone || isWaterAhead) {
        const maxW = this.farming.refillWateringCan(this.toolLevels.watering_can);
        this.player.triggerAction('watering_can', this.player.x, this.player.y);
        this.audio.playWater();
        this.farming.spawnBurst(this.player.x, this.player.y - 12, '#6EC6E6', '#A6FFE0', 12);
        this.farming.spawnFloatingText(
          this.player.x,
          this.player.y - 32,
          `💧 ${maxW}/${maxW}`,
          '#6EC6E6'
        );
        this.emitSnapshot(true);
        return true;
      }
    }

    // 1. Placeable Sprinklers & Automatic Sprinkler (Farm & Glass Greenhouse)
    if (
      itemId === 'sprinkler_basic' ||
      itemId === 'sprinkler_quality' ||
      itemId === 'sprinkler_mist' ||
      itemId === 'machine_auto_sprinkler'
    ) {
      const inGreenhouse = this.currentMap === 'interior_greenhouse';
      if (this.currentMap !== 'farm' && !inGreenhouse) return true;
      const ahead =
        explicitCol !== undefined && explicitRow !== undefined
          ? { col: explicitCol, row: explicitRow }
          : this.farming.getTargetTileAhead(
              this.player.x,
              this.player.y,
              this.player.facing,
              this.map.cols,
              this.map.rows
            );
      const tier: SprinklerTier =
        itemId === 'sprinkler_mist'
          ? 'mist'
          : itemId === 'sprinkler_quality' || itemId === 'machine_auto_sprinkler'
          ? 'quality'
          : 'basic';
      const placed = this.farming.placeSprinkler(ahead.col, ahead.row, tier, inGreenhouse);
      if (placed) {
        this.farming.consumeOneFromSlot(slotIdx);
        this.pushToast(this.i18n.t('sprinklerPlacedToast'), 'reward');
        this.playTone(587.33, 0.07, 0.05);
        setTimeout(() => this.playTone(783.99, 0.08, 0.045), 55);
        this.emitSnapshot(true);
      } else {
        this.pushToast(this.i18n.t('sprinklerBlockedToast'), 'warning');
        this.playTone(210, 0.08, 0.045);
      }
      return true;
    }

    // 1b. Placeable Farm Machines, Crafting Stations & Outdoor Campfire (movable anytime!)
    const placeKind = getMachineKindForItemId(itemId);
    if (placeKind) {
      if (this.currentMap !== 'farm') {
        this.pushToast(
          lang === 'pt-BR'
            ? 'Posicione estações, máquinas e fogueiras em qualquer tile livre da Fazenda!'
            : 'Place stations, machines, and campfires on any open tile of your Farm!',
          'warning'
        );
        this.playTone(210, 0.08, 0.045);
        return true;
      }
      const ahead =
        explicitCol !== undefined && explicitRow !== undefined
          ? { col: explicitCol, row: explicitRow }
          : this.farming.getTargetTileAhead(
              this.player.x,
              this.player.y,
              this.player.facing,
              this.map.cols,
              this.map.rows
            );
      const curWeather = this.timeManager.getWeather();
      const isRainingNow = curWeather === 'rain' || curWeather === 'storm';
      const placed = this.automation.placeMachine(
        placeKind,
        ahead.col,
        ahead.row,
        this.farmMap,
        this.farming,
        isRainingNow
      );
      if (placed) {
        this.farming.consumeOneFromSlot(slotIdx);
        const mx = ahead.col * WORLD.TILE_SIZE + 16;
        const my = ahead.row * WORLD.TILE_SIZE + 16;
        this.farming.spawnBurst(
          mx,
          my,
          placeKind === 'campfire' ? '#FF8C32' : '#D9B45B',
          '#3FE0A0',
          14
        );
        const title = getMachineKindTitle(placeKind, lang);
        const placedMsg =
          placeKind === 'campfire'
            ? isRainingNow
              ? lang === 'pt-BR'
                ? `🔥 ${title} montada, mas apagou com a chuva! Reacenda quando o tempo abrir.`
                : `🔥 ${title} built, but the rain put it out! Relight it once the rain stops.`
              : lang === 'pt-BR'
              ? `🔥 ${title} acesa! Aperte [E] para cozinhar ao ar livre ou recolher.`
              : `🔥 ${title} lit! Press [E] to cook outdoors or pick it up.`
            : lang === 'pt-BR'
            ? `${title} instalada! Aperte [E] para usar ou recolher/mover.`
            : `${title} placed! Press [E] to use or pick up/move.`;
        this.pushToast(placedMsg, placeKind === 'campfire' && isRainingNow ? 'warning' : 'reward');
        this.playTone(587.33, 0.07, 0.05);
        setTimeout(() => this.playTone(783.99, 0.08, 0.045), 55);
        this.emitSnapshot(true);
      } else {
        this.pushToast(this.i18n.t('sprinklerBlockedToast'), 'warning');
        this.playTone(210, 0.08, 0.045);
      }
      return true;
    }

    // 2. Scythe (Foice): 0 Energy! Cuts wild tall grass, clears Farm Weeds & 3x1 sweep harvests Golden Wheat
    if (itemId === 'scythe') {
      if (this.isToolBroken('scythe')) {
        this.notifyBrokenTool('scythe');
        return true;
      }
      const offset = {
        north: { x: 0, y: -26 },
        south: { x: 0, y: 24 },
        east: { x: 26, y: 0 },
        west: { x: -26, y: 0 },
      }[this.player.facing];
      const cx = this.player.x + offset.x;
      const cy = this.player.y + offset.y;
      this.player.triggerAction('rusty_sword', cx, cy);
      this.audio.playSword(false, false);

      let scytheDidWork = false;

      // Cut wild tall grass tufts (Farm & Woods) -> Hay Bundle + chance of wild seed!
      const cutTufts = this.map.cutTallGrassNear(cx, cy, 48);
      if (cutTufts.length > 0) {
        scytheDidWork = true;
        let collectedHay = 0;
        const wildSeeds: ItemId[] = ['seed_mist_turnip', 'seed_golden_wheat', 'seed_ash_fennel'];
        for (const tuft of cutTufts) {
          this.farming.spawnBurst(tuft.x, tuft.y, '#6EA057', '#D9B45B', 8);
          if (Math.random() < 0.28) {
            const seedId = wildSeeds[Math.floor(Math.random() * wildSeeds.length)];
            if (this.farming.addItemToInventory(seedId, 1)) {
              this.farming.spawnFloatingText(
                tuft.x,
                tuft.y - 12,
                `+1 ${ITEM_CATALOG[seedId].names[lang]}`,
                '#3FE0A0'
              );
            }
          }
          if (this.farming.addItemToInventory('hay_bundle', 1)) {
            collectedHay += 1;
          }
        }
        if (collectedHay > 0) {
          this.grantSkillXp('botany', collectedHay * 6);
          const hayName = ITEM_CATALOG.hay_bundle.names[lang];
          this.farming.spawnFloatingText(cx, cy - 16, `+${collectedHay} ${hayName}`, '#8AB864');
          this.pushToast(`${this.i18n.t('scytheGrassCutToast')} (+${collectedHay})`, 'reward');
        } else {
          this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
        }
      }

      // 3x1 Wheat Sweep Harvest + Farm Weed clearing on Farm
      if (this.currentMap === 'farm') {
        const ahead =
          explicitCol !== undefined && explicitRow !== undefined
            ? { col: explicitCol, row: explicitRow }
            : this.farming.getTargetTileAhead(
                this.player.x,
                this.player.y,
                this.player.facing,
                this.map.cols,
                this.map.rows
              );
        const sweepOffsets =
          this.player.facing === 'north' || this.player.facing === 'south'
            ? [
                { dc: -1, dr: 0 },
                { dc: 0, dr: 0 },
                { dc: 1, dr: 0 },
              ]
            : [
                { dc: 0, dr: -1 },
                { dc: 0, dr: 0 },
                { dc: 0, dr: 1 },
              ];
        let wheatCount = 0;
        let weedCount = 0;
        for (const off of sweepOffsets) {
          const tc = ahead.col + off.dc;
          const tr = ahead.row + off.dr;
          const removedWeed = this.farming.removeWeedAt(tc, tr);
          if (removedWeed) {
            weedCount += 1;
            scytheDidWork = true;
            this.farming.spawnBurst(tc * WORLD.TILE_SIZE + 16, tr * WORLD.TILE_SIZE + 16, '#5EA34B', '#9EE07A', 8);
          }
          const tile = this.farming.getTile(tc, tr);
          if (tile?.crop?.cropId === 'golden_wheat') {
            const h = this.farming.harvestTile(tc, tr, lang);
            if (h.harvested) {
              wheatCount += 1;
              scytheDidWork = true;
              this.grantSkillXp('farming', 12);
            }
          }
        }
        if (weedCount > 0) {
          this.grantSkillXp('botany', weedCount * 5);
          this.farming.spawnFloatingText(
            cx,
            cy - 18,
            lang === 'pt-BR' ? `Capinado ×${weedCount}!` : `Weeded ×${weedCount}!`,
            '#69C66B'
          );
        }
        if (wheatCount > 0) {
          this.pushToast(`${this.i18n.t('scytheWheatSweepToast')} (×${wheatCount})`, 'reward');
          this.audio.playHarvest();
        }
      }
      if (scytheDidWork) {
        this.consumeToolDurability('scythe', 1);
      }
      this.emitSnapshot(true);
      return true;
    }

    // 3. Milk Pail (Balde de Leite): milk nearby Cow or Goat with splash burst
    if (itemId === 'milk_pail') {
      if (this.isUniversalItemBroken('milk_pail')) {
        this.notifyBrokenUniversalItem('milk_pail');
        return true;
      }
      const nearAnimal = this.map.getNearestAnimal(this.player.x, this.player.y);
      if (nearAnimal && (nearAnimal.species === 'vaca' || nearAnimal.species === 'cabra')) {
        this.consumeUniversalDurability('milk_pail', 1);
        this.farming.spawnBurst(nearAnimal.x, nearAnimal.y - 10, '#EFE4CE', '#8AD8F5', 14);
        this.audio.playWater();
        this.interactWithAnimal(nearAnimal);
      } else {
        this.pushToast(
          lang === 'pt-BR'
            ? 'Aproxime-se de uma Vaca ou Cabra para ordenhar.'
            : 'Approach a Cow or Goat to milk them.',
          'warning'
        );
        this.playTone(230, 0.07, 0.04);
      }
      return true;
    }

    // 4. Shears (Tesoura de Tosa): shear nearby Sheep for Wool with wool-puff burst
    if (itemId === 'shears') {
      if (this.isUniversalItemBroken('shears')) {
        this.notifyBrokenUniversalItem('shears');
        return true;
      }
      const nearAnimal = this.map.getNearestAnimal(this.player.x, this.player.y);
      if (nearAnimal && nearAnimal.species === 'ovelha') {
        this.consumeUniversalDurability('shears', 1);
        this.farming.spawnBurst(nearAnimal.x, nearAnimal.y - 12, '#FFF7DE', '#D9B45B', 14);
        this.audio.playSword(false, false);
        this.interactWithAnimal(nearAnimal);
      } else {
        this.pushToast(
          lang === 'pt-BR'
            ? 'Aproxime-se de uma Ovelha para tosquiar.'
            : 'Approach a Sheep to shear wool.',
          'warning'
        );
        this.playTone(230, 0.07, 0.04);
      }
      return true;
    }

    // 5. Hay Bundle (Fardo de Feno): feed any nearby farm animal to boost mood & restore +5 Energy
    if (itemId === 'hay_bundle') {
      const nearAnimal = this.map.getNearestAnimal(this.player.x, this.player.y);
      if (nearAnimal && nearAnimal.role !== 'wildlife') {
        this.farming.consumeOneFromSlot(slotIdx);
        this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 5);
        this.farming.spawnBurst(nearAnimal.x, nearAnimal.y - 14, '#D9B45B', '#D65A6D', 12);
        this.farming.spawnFloatingText(nearAnimal.x, nearAnimal.y - 34, '♥ +5 E', '#3FE0A0');
        this.pushToast(this.i18n.t('animalFedHayToast'), 'affinity');
        this.playTone(587.33, 0.06, 0.045);
        this.emitSnapshot(true);
        return true;
      }
      return false;
    }

    // 5b. Special Pet Food (Ração Especial de Pet): feed nearby Pet to boost friendship & accelerate growth
    if (itemId === 'pet_food') {
      const nearAnimal = this.map.getNearestAnimal(this.player.x, this.player.y);
      if (nearAnimal && nearAnimal.role === 'pet') {
        this.interactWithAnimal(nearAnimal);
        return true;
      }
      this.pushToast(
        lang === 'pt-BR'
          ? 'Aproxime-se de um Pet adotado na Fazenda para dar Ração Especial!'
          : 'Approach an adopted Pet on the Farm to feed Special Pet Food!',
        'warning'
      );
      this.playTone(230, 0.07, 0.04);
      return true;
    }

    // 6. Shovel (Pá de Escavação): safely uproot planted crops OR unearth daily Dig Spots (Farm, Woods, Beach)
    if (itemId === 'shovel') {
      if (this.isUniversalItemBroken('shovel')) {
        this.notifyBrokenUniversalItem('shovel');
        return true;
      }
      if (this.currentMap === 'farm' || this.currentMap === 'interior_greenhouse') {
        const ahead =
          explicitCol !== undefined && explicitRow !== undefined
            ? { col: explicitCol, row: explicitRow }
            : this.farming.getTargetTileAhead(
                this.player.x,
                this.player.y,
                this.player.facing,
                this.map.cols,
                this.map.rows
              );
        const inGh = this.currentMap === 'interior_greenhouse';
        if (this.farming.getTile(ahead.col, ahead.row, inGh)?.crop) {
          return this.handleUprootCropAt(ahead.col, ahead.row, false);
        }
      }
      const spot = this.map.getNearestDigSpot(this.player.x, this.player.y, 50);
      if (!spot) {
        this.player.triggerAction('hoe', this.player.x, this.player.y);
        this.audio.playHoe();
        this.pushToast(
          lang === 'pt-BR'
            ? 'Procure montes de terra revirada ou use sobre uma planta para arrancá-la!'
            : 'Look for upturned earth mounds or use over a planted crop to uproot it!',
          'warning'
        );
        return true;
      }
      this.excavateDigSpot(spot, true);
      return true;
    }

    // 7. Mine Bomb (Bomba de Mineração)
    if (itemId === 'mine_bomb') {
      if (this.currentMap !== 'mines') {
        this.pushToast(this.i18n.t('bombOnlyMinesToast'), 'warning');
        this.playTone(210, 0.08, 0.045);
        return true;
      }
      if (this.mines.placeBomb(this.player.x, this.player.y)) {
        this.farming.consumeOneFromSlot(slotIdx);
        this.pushToast(this.i18n.t('bombPlacedToast'), 'warning');
        this.playTone(340, 0.08, 0.05);
        this.emitSnapshot(true);
      }
      return true;
    }

    return false;
  }

  private interactExpansionBlockade(blockade: ExpansionBlockadeZone): void {
    const message =
      blockade.key === 'capitalBridge'
        ? this.i18n.t('blockadeBridgeMessage')
        : blockade.key === 'sanctuaryGate'
        ? this.i18n.t('blockadeGateMessage')
        : this.i18n.t('blockadeBoatMessage');
    this.pushToast(message, 'warning');
    this.playTone(260, 0.09, 0.045);
  }

  private performHarvestOrInteract(): void {
    // 0. If currently seated on a park/chapel/waterfall bench, pressing [E]/[A] stands up cleanly
    if (this.player.isSeatedOnBench) {
      this.player.standUpFromBench();
      this.playTone(392, 0.05, 0.035);
      this.emitSnapshot(true);
      return;
    }

    const isNightWindow = this.timeManager.isNightCardWindow();

    // 1. Pick up nearby visible Legend Card
    const pickup = this.cards.getNearestPickup(
      this.currentMap,
      this.player.x,
      this.player.y,
      isNightWindow,
      this.timeManager.isEveningCardWindow(),
      this.timeManager.getSnapshot().season
    );
    if (pickup) {
      this.collectCardPickup(pickup.cardId, pickup.x, pickup.y);
      return;
    }

    // 2. Talk / Gift / Shop / Church / Romance nearby NPC (strictly same map/room & smart routines)
    const nearNpc = this.map.getNearestNpc(
      this.player.x,
      this.player.y,
      this.currentMap,
      this.timeManager.getMinutes(),
      this.timeManager.getWeekdayIndex(),
      this.timeManager.getWeather()
    );
    if (nearNpc) {
      this.interactWithNpc(nearNpc);
      return;
    }

    // 2b. Future Expansion Blockades (Capital Bridge / Sanctuary Gate / Mist Island Boat)
    const nearBlockade = this.map.getNearestExpansionBlockade(
      this.player.x,
      this.player.y,
      this.unlockedExpansions
    );
    if (nearBlockade) {
      this.interactExpansionBlockade(nearBlockade);
      return;
    }

    // 2c. Phase 3D: Hidden Waterfall Chest & Navigable River Boat boarding
    if (this.tryOpenWaterfallChest()) {
      return;
    }
    if (this.tryBoardOrSummonBoat()) {
      return;
    }

    // 3. Bakery Counter Shop (Cinzaverde Square)
    if (this.isNearBakeryCounter()) {
      this.openShop('bakery');
      return;
    }

    // 3b. Any of the 4 New Shops (General, Furniture, Tailor, Beach)
    const nearShop = this.map.getNearestShopZone(this.player.x, this.player.y);
    if (nearShop) {
      this.openShop(nearShop.shopId);
      return;
    }

    // 3c. Gym Dance Mat, Arm-Wrestling Table & Training Equipment (inside Academia Ferro & Vigor)
    if (
      this.currentMap === 'interior_gym' &&
      this.map.danceMatZone &&
      Math.hypot(
        this.player.x - this.map.danceMatZone.x,
        this.player.y - this.map.danceMatZone.y
      ) <= this.map.danceMatZone.radius
    ) {
      this.openMinigame('gym_dance');
      return;
    }
    if (
      this.currentMap === 'interior_gym' &&
      this.map.armWrestleZone &&
      Math.hypot(
        this.player.x - this.map.armWrestleZone.x,
        this.player.y - this.map.armWrestleZone.y
      ) <= this.map.armWrestleZone.radius
    ) {
      this.lastArmWrestleWon = null;
      this.openMinigame('gym_arm_wrestle');
      return;
    }
    const nearGym = this.map.getNearestGymZone(this.player.x, this.player.y);
    if (nearGym) {
      this.trainAtGym(nearGym.activityId);
      return;
    }

    // 3d. Chapel Manuscript Lectern (Church Square)
    if (this.isNearChapelLectern()) {
      this.doChurchStudy();
      return;
    }

    // 3e. Farmhouse Interior Bed -> Sleep Prompt
    if (this.isNearBed()) {
      this.openSleepPrompt();
      return;
    }

    // 3f. Farmhouse Storage Chest (36 Slots)
    if (this.map.getNearestChestZone(this.player.x, this.player.y)) {
      this.openHouseChest();
      return;
    }

    // 3f2. Farmhouse Wardrobe Furniture (owned clothes/cosmetics only)
    if (this.isNearHouseWardrobe()) {
      this.openHouseWardrobe();
      return;
    }

    // 3f3. Farmhouse Interactive TV (4 daily channels)
    if (this.isNearHouseTv()) {
      this.openHouseTv();
      return;
    }

    // 3g. Farmhouse Kitchen Stove / Fireplace Home Cooking
    if (this.isNearFireplace()) {
      this.openFireplaceCooking(this.map.kitchenStoveZone ? 'stove' : 'fireplace');
      return;
    }

    // 3h. Upgraded Farmhouse 20-Plushie Display Shelf & Nursery Crib
    if (this.isNearPlushieShelf()) {
      this.interactPlushieShelf();
      return;
    }
    if (this.isNearNurseryCrib()) {
      this.interactNurseryCrib();
      return;
    }

    // 3i. Cinzaverde Museum Donation Counter
    if (this.isNearMuseumCounter()) {
      this.openMuseumModal();
      return;
    }

    // 4. Town Hall Notice Board — Civic Decrees & Works (Cinzaverde Square)
    if (this.isNearNoticeBoard()) {
      this.openCivicBoard();
      return;
    }

    // 4b. Crafting Stations near the Ancient Barn (Farm: Mill, Oven, Alchemy, Furnace)
    const nearStation = this.map.getNearestCraftingStation(this.player.x, this.player.y);
    if (nearStation) {
      const stSnap = this.crafting.getStationSnapshot(nearStation.stationId);
      if (stSnap.status === 'ready') {
        this.collectCraftingStation(nearStation.stationId);
      } else {
        this.openCraftingStation(nearStation.stationId);
      }
      return;
    }

    // 4c. Farm Beehive (Wild Honey / Mist Honey every 2 days)
    if (this.isNearBeehive()) {
      this.interactBeehive();
      return;
    }

    // 5. Shipping Box beside the house (Farm)
    if (this.isNearShippingBox()) {
      this.interactShippingBox();
      return;
    }

    // 6. Any exterior Building Door -> Enter Dedicated Interior!
    const nearDoor = this.map.getNearestDoor(this.player.x, this.player.y);
    if (nearDoor) {
      this.enterBuildingDoor(nearDoor);
      return;
    }

    // 6a. South Exit Doormat inside any dedicated interior -> Return outdoors!
    if (this.isNearInteriorExitMat()) {
      this.exitCurrentInterior();
      return;
    }

    // 6a-family. Bloco 4 Family House locked bedrooms & unlocked bedroom diaries
    if (isFamilyInterior(this.currentMap)) {
      const nearObj = this.map.getNearestFamilyBedroomObject(this.player.x, this.player.y);
      if (nearObj) {
        this.inspectFamilyBedroomObject(nearObj);
        return;
      }
      const nearBedDoor = this.map.getNearestFamilyBedroomDoor(this.player.x, this.player.y);
      if (nearBedDoor && !nearBedDoor.unlocked) {
        this.notifyLockedFamilyBedroom(nearBedDoor);
        return;
      }
    }

    // 6b-quarry. Stage 3B: Northern Mountain Mine Entrance (Quarry) -> Enter 10-Floor Mines / Elevator!
    if (
      this.currentMap === 'quarry' &&
      this.map.mineEntranceZone &&
      Math.hypot(
        this.player.x - this.map.mineEntranceZone.x,
        this.player.y - this.map.mineEntranceZone.y
      ) <= this.map.mineEntranceZone.radius
    ) {
      this.mineEntryOrigin = 'quarry';
      if (this.mines.getUnlockedElevatorFloors().length > 1) {
        this.openElevatorModal();
      } else {
        this.enterMineFloor(1, 'quarry');
      }
      return;
    }

    // 6b-farm-automation. Stage 3B: Placed Automation Machines & Autonomous Moss Golems on Farm
    if (this.currentMap === 'farm') {
      const nearGolem = this.automation.getNearestGolem(this.player.x, this.player.y);
      if (nearGolem) {
        this.openConfigureGolemModal(nearGolem.id);
        return;
      }
      const nearMachine = this.automation.getNearestMachine(this.player.x, this.player.y);
      if (nearMachine) {
        this.interactPlacedFarmMachine(nearMachine);
        return;
      }
    }

    // 6c. Whispering Woods & Graveyard Forage / Relic Nodes
    if ((this.currentMap === 'woods' || this.currentMap === 'graveyard') && this.tryForageWoods()) {
      return;
    }

    // 6c-catacombs. Ancient Catacombs Chamber (Exit Staircase & Carved Tombs — NO Elevator)
    if (this.currentMap === 'catacombs') {
      if (
        this.map.catacombExitZone &&
        Math.hypot(
          this.player.x - this.map.catacombExitZone.x,
          this.player.y - this.map.catacombExitZone.y
        ) <= this.map.catacombExitZone.radius
      ) {
        this.exitCatacombs();
        return;
      }
      const nearCatacombChest = this.map.catacombChestZones.find(
        (c) => !c.opened && Math.hypot(this.player.x - c.x, this.player.y - c.y) <= c.radius
      );
      if (nearCatacombChest) {
        nearCatacombChest.opened = true;
        const lang = this.i18n.getLanguage();
        this.farming.gold += nearCatacombChest.rewardGold;
        this.farming.dailyGoldEarned += nearCatacombChest.rewardGold;
        const hadCopyBefore = this.hasOwnedCopyOfItem(nearCatacombChest.rewardItemId);
        const added = this.farming.addItemToChestOrInventory(nearCatacombChest.rewardItemId, 1);
        if (added) {
          this.ensureFreshDurabilityForNewItem(nearCatacombChest.rewardItemId, hadCopyBefore);
        }
        const itemLabel = ITEM_CATALOG[nearCatacombChest.rewardItemId]?.names[lang] ?? '';
        this.farming.spawnBurst(nearCatacombChest.x, nearCatacombChest.y - 10, '#D9B45B', '#3FE0A0', 18);
        this.audio.playCoins();
        this.pushToast(
          lang === 'pt-BR'
            ? `🗝️ Baú Antigo aberto! +${nearCatacombChest.rewardGold}g${added ? ` · +1 ${itemLabel}` : ''}`
            : `🗝️ Ancient Chest opened! +${nearCatacombChest.rewardGold}g${added ? ` · +1 ${itemLabel}` : ''}`,
          'reward'
        );
        this.emitSnapshot(true);
        return;
      }
      const nearCatacombTomb = this.map.catacombTombZones.find(
        (t) => Math.hypot(this.player.x - t.x, this.player.y - t.y) <= t.radius
      );
      if (nearCatacombTomb) {
        this.interactCatacombTomb(nearCatacombTomb);
        return;
      }
    }

    // 6d. Mines Ladders, Elevator, Challenge Mechanisms, Floor 5 Broken Elevator & Relic Vault
    if (this.currentMap === 'mines' && this.mines.floorState) {
      const fl = this.mines.floorState;
      if (Math.hypot(this.player.x - fl.upLadder.x, this.player.y - fl.upLadder.y) <= fl.upLadder.radius) {
        if (this.mineEntryOrigin === 'quarry') {
          this.beginMapTransition('quarry', 22.6 * WORLD.TILE_SIZE, 9.7 * WORLD.TILE_SIZE, 'south');
        } else {
          this.beginMapTransition('farm', 4.5 * WORLD.TILE_SIZE, 8.2 * WORLD.TILE_SIZE, 'south');
        }
        return;
      }
      if (
        fl.downLadder &&
        Math.hypot(this.player.x - fl.downLadder.x, this.player.y - fl.downLadder.y) <= 42
      ) {
        this.enterMineFloor(this.mines.currentFloor + 1);
        return;
      }
      if (
        fl.elevatorZone &&
        Math.hypot(this.player.x - fl.elevatorZone.x, this.player.y - fl.elevatorZone.y) <= fl.elevatorZone.radius
      ) {
        this.openElevatorModal();
        return;
      }
      if (
        fl.brokenElevatorZone &&
        Math.hypot(
          this.player.x - fl.brokenElevatorZone.x,
          this.player.y - fl.brokenElevatorZone.y
        ) <= fl.brokenElevatorZone.radius
      ) {
        this.interactBrokenElevator();
        return;
      }
      const mechRes = this.mines.interactMechanismNear(this.player.x, this.player.y);
      if (mechRes && mechRes.activated) {
        const lang = this.i18n.getLanguage();
        this.farming.spawnBurst(mechRes.x, mechRes.y - 10, '#3FE0A0', '#D9B45B', 16);
        this.playCardDiscoveryChime();
        this.pushToast(
          mechRes.objectiveCompleted
            ? lang === 'pt-BR'
              ? 'Mecanismo ativado! A escada para o próximo andar foi destrancada!'
              : 'Mechanism activated! The stairs to the next floor are now unlocked!'
            : lang === 'pt-BR'
            ? 'Alavanca antiga acionada! Ative a outra alavanca para abrir a descida.'
            : 'Ancient lever pulled! Activate the remaining lever to unlock the stairs.',
          'reward'
        );
        this.emitSnapshot(true);
        return;
      }
      if (
        fl.vaultZone &&
        !fl.vaultZone.opened &&
        Math.hypot(this.player.x - fl.vaultZone.x, this.player.y - fl.vaultZone.y) <= fl.vaultZone.radius
      ) {
        fl.vaultZone.opened = true;
        this.pushToast(this.i18n.t('minesCard12Toast'), 'reward');
        this.collectCardPickup(12, fl.vaultZone.x, fl.vaultZone.y);
        return;
      }
    }

    // 6e. Stage 11B-3 & Ateliê dedicated interactive zones (Mirror, Jukebox, Fountain, Coop/Barn, Crypt, Tombstones, Stagecoach, Waterfall Date, Sewer Manhole, Shadow Merchant)
    if (this.tryInteractStage11B3Zones()) {
      return;
    }

    // 6f. Harvestable Planted Farm Trees, Berry Bushes & Fruit Trees, Wild Flowers, 13 Live Animals & 10 Ambient Town Citizens
    if (this.currentMap === 'farm') {
      const nearPlantedFruit = this.farming.plantedTrees.find((pt) => {
        if (pt.stump || pt.stage < 4 || !pt.hasFruit) return false;
        const tx = pt.col * WORLD.TILE_SIZE + 16;
        const ty = pt.row * WORLD.TILE_SIZE + 16;
        return Math.hypot(this.player.x - tx, this.player.y - ty) <= 64;
      });
      if (nearPlantedFruit) {
        this.interactWithPlantedFarmTree(nearPlantedFruit);
        return;
      }
    }
    const nearHarvestProp = this.map.getNearestHarvestableProp(this.player.x, this.player.y);
    if (nearHarvestProp) {
      this.harvestNatureProp(nearHarvestProp);
      return;
    }
    const nearFlower = this.map.getNearestFlowerNode(this.player.x, this.player.y);
    if (nearFlower) {
      this.harvestWildFlower(nearFlower);
      return;
    }
    const nearAnimal = this.map.getNearestAnimal(this.player.x, this.player.y);
    if (nearAnimal) {
      this.interactWithAnimal(nearAnimal);
      return;
    }
    const nearCitizen = this.map.getNearestCitizen(
      this.player.x,
      this.player.y,
      this.timeManager.getMinutes(),
      this.timeManager.getWeather()
    );
    if (nearCitizen) {
      this.interactWithCitizen(nearCitizen);
      return;
    }

    // 6f-plot. Reserved Farm Construction Signposts (placa_terreno_reservado.png)
    const nearPlot = this.map.getNearestBuildPlot(this.player.x, this.player.y);
    if (nearPlot) {
      const lang = this.i18n.getLanguage();
      const bp = nearPlot.blueprintId ? getBlueprintById(nearPlot.blueprintId) : null;
      const structTitle = bp
        ? bp.names[lang]
        : lang === 'pt-BR'
        ? 'Nova Estrutura Rural'
        : 'New Farm Structure';
      const costHint = bp ? ` (${bp.costGold}g)` : '';
      this.pushToast(
        lang === 'pt-BR'
          ? `📋 Terreno Reservado para: ${structTitle}${costHint} — Fale com o Engenheiro Marcos na Praça Central para construir aqui!`
          : `📋 Reserved Plot for: ${structTitle}${costHint} — Speak with Engineer Marcos in Cinzaverde Square to build here!`,
        'reward'
      );
      this.playTone(493.88, 0.06, 0.04);
      return;
    }

    // 6f-bench. Interactive Benches (banco_praca.png): sit down to rest & regenerate +2 Energy/sec
    if (!this.player.isMountedOnHorse) {
      const nearBench = this.map.getNearestBench(this.player.x, this.player.y);
      if (nearBench) {
        const seatX = nearBench.x + nearBench.w * 0.5;
        const seatY = nearBench.y + nearBench.h * 0.72;
        const standPos = this.map.findSafeWalkableSpawn(seatX, nearBench.y + nearBench.h + 14, false);
        this.player.sitOnBench(nearBench.id, seatX, seatY, standPos.x, standPos.y);
        this.benchEnergyAccum = 0;
        this.playTone(440, 0.06, 0.035);
        this.emitSnapshot(true);
        return;
      }
    }

    // 6g. Farmhouse Plushie Decoration: Pick up nearby placed plushie or place equipped plushie
    if (this.currentMap === 'house') {
      const nearPlushie = this.getNearestPlacedHousePlushie();
      if (nearPlushie) {
        this.pickupPlacedHousePlushie(nearPlushie);
        return;
      }
      if (this.tryPlaceEquippedPlushieInHouse()) {
        return;
      }
    }

    // 6h. Dismount horse cleanly with [E] / [A] when no interactive object/NPC is targeted
    if (this.player.isMountedOnHorse) {
      this.dismountHorse(false);
      return;
    }

    // 7. Harvest Mature (Stage 4) crop on the tile ahead (Farm & Glass Greenhouse) — 0 Energy cost
    const inGreenhouse = this.currentMap === 'interior_greenhouse';
    if (this.currentMap !== 'farm' && !inGreenhouse) {
      // Allow [A]/[E] to also chop a tree cleanly when Axe is equipped outdoors
      if (
        !isInteriorMap(this.currentMap) &&
        this.currentMap !== 'mines' &&
        this.farming.getEquippedSlot().id === 'axe'
      ) {
        this.tryChopOrMineOutdoor();
      }
      return;
    }

    const ahead = this.farming.getTargetTileAhead(
      this.player.x,
      this.player.y,
      this.player.facing,
      this.map.cols,
      this.map.rows
    );
    let result = this.farming.harvestTile(ahead.col, ahead.row, this.i18n.getLanguage(), inGreenhouse);
    if (!result.harvested && !result.inventoryFull) {
      const underCol = Math.floor(this.player.x / WORLD.TILE_SIZE);
      const underRow = Math.floor((this.player.y - 6) / WORLD.TILE_SIZE);
      result = this.farming.harvestTile(underCol, underRow, this.i18n.getLanguage(), inGreenhouse);
    }

    if (result.inventoryFull) {
      this.farming.spawnFloatingText(
        this.player.x,
        this.player.y - 42,
        this.i18n.t('inventoryFullToast'),
        '#E8A849'
      );
      this.playTone(210, 0.09, 0.05);
      return;
    }

    if (result.harvested) {
      this.evaluateAllAchievements();
      this.grantSkillXp('farming', 18);
      if (result.cropId === 'mist_turnip' || result.cropId === 'ash_fennel') {
        this.grantSkillXp('botany', 12);
      }
      // Phase 3C: Honey-Baked Apple (+15% Harvest & Fishing Luck) bonus crop chance
      const luckPct = this.getFoodBuffPct('luck');
      if (luckPct > 0 && result.cropId && Math.random() < luckPct / 100) {
        const cropItemId = `crop_${result.cropId}` as ItemId;
        if (ITEM_CATALOG[cropItemId] && this.farming.addItemToInventory(cropItemId, 1)) {
          this.farming.spawnFloatingText(
            this.player.x,
            this.player.y - 54,
            `🍀 +1 ${ITEM_CATALOG[cropItemId].names[this.i18n.getLanguage()]}`,
            '#F2C94C'
          );
        }
      }
      this.audio.playHarvest();
      this.maybeUnlockEventCard([1, 2, 7], 0.12, true);
      this.emitSnapshot();
      return;
    }

    // If no mature crop was harvested on the Farm and Axe is equipped facing a tree, chop it cleanly
    if (this.currentMap === 'farm' && this.farming.getEquippedSlot().id === 'axe') {
      this.tryChopOrMineOutdoor();
    }
  }

  // ================= STAGE 11B-3 & HD EXPANSION INTERACTIONS =================

  public openSalon(context: 'atelier' | 'samira' = 'atelier'): void {
    this.salonContext = context;
    this.salonOpen = true;
    this.radialOpen = false;
    this.playTone(587.33, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  public closeSalon(): void {
    if (!this.salonOpen) return;
    this.salonOpen = false;
    this.playTone(392, 0.05, 0.04);
    this.emitSnapshot(true);
  }

  public confirmSalonHaircut(
    hairStyle: HairStyleId,
    hairColor: HairColorId,
    bodyType?: BodyTypeId,
    modularHairStyle?: ModularHairStyleId
  ): void {
    const lang = this.i18n.getLanguage();
    if (this.farming.gold < SALON_HAIRCUT_COST) {
      this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return;
    }
    this.farming.gold -= SALON_HAIRCUT_COST;
    this.player.setAppearance({
      ...this.player.appearance,
      hairStyle,
      modularHairStyle: modularHairStyle ?? hairStyle,
      hairColor,
      bodyType: bodyType ?? this.player.appearance.bodyType,
    });
    this.salonOpen = false;
    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#D9B45B', '#EFE4CE', 16);
    this.audio.playCoins();
    this.pushToast(
      this.salonContext === 'samira'
        ? lang === 'pt-BR'
          ? 'Novo corte impecável no Salão Brilho da Bruma da Samira!'
          : "Stunning new look styled at Samira's Mist-Glow Salon!"
        : lang === 'pt-BR'
        ? 'Visual renovado no Espelho Dourado de Valentin!'
        : "Fresh look styled at Valentin's Golden Mirror!",
      'reward'
    );
    this.emitSnapshot(true);
  }

  public confirmSalonRefresh(): void {
    const lang = this.i18n.getLanguage();
    if (this.salonCharismaBuffActive) return;
    if (this.farming.gold < SALON_REFRESH_BUFF_COST) {
      this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return;
    }
    this.farming.gold -= SALON_REFRESH_BUFF_COST;
    this.salonCharismaBuffActive = true;
    this.relationships.markMet('samira');
    this.relationships.addAffinity('samira', 12);
    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#7CE8A5', '#D9B45B', 20);
    this.audio.playCoins();
    this.pushToast(
      lang === 'pt-BR'
        ? 'Visual Renovado com Samira! +5 Carisma até o fim do dia!'
        : 'Refreshed Look with Samira! +5 Charisma until bedtime!',
      'affinity'
    );
    this.emitSnapshot(true);
  }

  public openMinigame(id: ActiveMinigameId): void {
    this.activeMinigame = id;
    this.radialOpen = false;
    this.playTone(587.33, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  public closeMinigame(): void {
    if (this.activeMinigame === null) return;
    const closingId = this.activeMinigame;
    this.activeMinigame = null;
    this.playTone(392, 0.05, 0.04);
    if (closingId === 'gym_arm_wrestle' && this.lastArmWrestleWon !== null) {
      const won = this.lastArmWrestleWon;
      this.lastArmWrestleWon = null;
      const strength = this.characterStats.attributes.strength;
      this.relationships.markMet('bruto');
      this.dialogue.start(
        won ? 'bruto_arm_wrestle_win' : 'bruto_arm_wrestle_lose',
        buildBrutoArmWrestleDialogue(won, strength),
        'start',
        this.getDialogueCallbacks()
      );
    }
    this.emitSnapshot(true);
  }

  public completeDanceClass(result: DanceClassResult): void {
    const lang = this.i18n.getLanguage();
    this.relationships.markMet('camila');

    // Proportional rewards based on rhythm accuracy & grade
    const affinityGain =
      result.grade === 'S' ? 40 : result.grade === 'A' ? 30 : result.grade === 'B' ? 22 : 14;
    const goldGain =
      result.grade === 'S' ? 100 : result.grade === 'A' ? 75 : result.grade === 'B' ? 45 : 25;

    const scaledAff = Math.round(affinityGain * this.characterStats.getCharismaAffinityMultiplier());
    this.relationships.addAffinity('camila', scaledAff);
    this.farming.gold += goldGain;
    this.farming.dailyGoldEarned += goldGain;

    let statSummary = '';
    if (this.danceClassRewardsToday < 2) {
      this.danceClassRewardsToday += 1;
      const charismaGain = result.grade === 'S' || result.grade === 'A' ? 1 : 0;
      if (charismaGain > 0) {
        this.characterStats.addAttribute('charisma', 1);
        statSummary += lang === 'pt-BR' ? ' · +1 Carisma' : ' · +1 Charisma';
      }
      const endRes = this.characterStats.addEnduranceProgress(result.accuracy >= 60 ? 2 : 1);
      if (endRes.leveledUp) {
        this.farming.addMaxEnergy(5);
        statSummary += lang === 'pt-BR' ? ' · +1 Resistência' : ' · +1 Endurance';
      }
    }

    this.unlockAchievement('rhythm_star');
    if (
      (result.grade === 'S' || result.grade === 'A' || result.grade === 'B') &&
      !this.cards.isUnlocked(CAMILA_DANCE_CARD_ID)
    ) {
      this.collectCardPickup(CAMILA_DANCE_CARD_ID, this.player.x, this.player.y - 24, true);
      const danceCard = LEGEND_CARDS_CATALOG.find((c) => c.id === CAMILA_DANCE_CARD_ID);
      this.pushToast(
        lang === 'pt-BR'
          ? `🃏 Carta Secreta Desbloqueada! #${CAMILA_DANCE_CARD_ID} ${danceCard?.names['pt-BR'] ?? 'Carta Ritmo de Cinzaverde'}!`
          : `🃏 Secret Card Unlocked! #${CAMILA_DANCE_CARD_ID} ${danceCard?.names.en ?? 'Cinzaverde Rhythm Card'}!`,
        'reward'
      );
    }
    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#F472B6', '#FBBF24', 18);
    this.audio.playCoins();
    this.pushToast(
      lang === 'pt-BR'
        ? `💃 Aula Nota ${result.grade}! +${goldGain}g · +${scaledAff} Afinidade com Camila${statSummary}`
        : `💃 Grade ${result.grade} Class! +${goldGain}g · +${scaledAff} Affinity with Camila${statSummary}`,
      'reward'
    );
    this.emitSnapshot(true);
  }

  public completeArmWrestling(result: ArmWrestlingResult): void {
    const lang = this.i18n.getLanguage();
    this.relationships.markMet('bruto');
    const strength = this.characterStats.attributes.strength;
    const verifiedWin = result.won && strength >= 20;
    this.lastArmWrestleWon = verifiedWin;

    if (verifiedWin) {
      const goldReward = this.armWrestleChampionRewarded ? 150 : 500;
      this.armWrestleChampionRewarded = true;
      this.farming.gold += goldReward;
      this.farming.dailyGoldEarned += goldReward;
      const affGain = Math.round(60 * this.characterStats.getCharismaAffinityMultiplier());
      this.relationships.addAffinity('bruto', affGain);
      this.unlockAchievement('iron_arm_champion');
      this.maybeUnlockEventCard([4, 5, 8], 1, true);
      this.farming.spawnBurst(this.player.x, this.player.y - 24, '#F59E0B', '#3FE0A0', 24);
      this.audio.playCoins();
      this.pushToast(
        lang === 'pt-BR'
          ? `🏆 Braço de Ferro de Cinzaverde! +${goldReward} Ouro · +${affGain} Afinidade com Mestre Bruto!`
          : `🏆 Iron Arm of Cinzaverde! +${goldReward} Gold · +${affGain} Affinity with Master Bruto!`,
        'reward'
      );
    } else {
      const affGain = Math.round(5 * this.characterStats.getCharismaAffinityMultiplier());
      this.relationships.addAffinity('bruto', affGain);
      this.grantStrengthXp(6, 'gym');
      this.pushToast(
        lang === 'pt-BR'
          ? `💪 Bom desafio! +6 XP de Força · +${affGain} Afinidade com Mestre Bruto.`
          : `💪 Good challenge! +6 Strength XP · +${affGain} Affinity with Master Bruto.`,
        'affinity'
      );
    }
    this.emitSnapshot(true);
  }

  public drawFlagQuizRound(): FlagQuizCountry[] {
    const { round, nextUsedFlagIds } = drawFlagQuizCountryRound(this.usedFlagIds, 10);
    this.usedFlagIds = nextUsedFlagIds;
    return round;
  }

  public drawCountryLocationBatch(): GeographyQuestion[] {
    const { batch, nextUsedIds } = drawGeographyQuizBatch(this.usedCountryLocationIds, 10);
    this.usedCountryLocationIds = nextUsedIds;
    return batch;
  }

  public playFlagQuizAnswerSound(isCorrect: boolean): void {
    if (isCorrect) {
      this.playTone(659.25, 0.06, 0.045);
      setTimeout(() => this.playTone(880, 0.08, 0.04), 60);
    } else {
      this.playTone(260, 0.09, 0.045);
      setTimeout(() => this.playTone(210, 0.1, 0.04), 75);
    }
  }

  public playRpsRoundSound(outcome: 'win' | 'lose' | 'draw'): void {
    if (outcome === 'win') {
      this.playTone(587.33, 0.06, 0.045);
      setTimeout(() => this.playTone(880, 0.08, 0.04), 60);
    } else if (outcome === 'draw') {
      this.playTone(440, 0.07, 0.038);
      setTimeout(() => this.playTone(440, 0.07, 0.035), 70);
    } else {
      this.playTone(260, 0.09, 0.045);
      setTimeout(() => this.playTone(195, 0.1, 0.04), 75);
    }
  }

  public completeMatheusMinigame(
    game: 'flag_quiz' | 'country_quiz' | 'rps_game',
    wins: number,
    roundsPlayed: number
  ): MatheusMinigameReward {
    const lang = this.i18n.getLanguage();
    const requiredRounds = game === 'rps_game' ? 5 : 10;
    this.relationships.markMet('matheus_henrique');

    // Quit early before completing all required rounds: no prize awarded
    if (roundsPlayed < requiredRounds) {
      this.playTone(440, 0.07, 0.04);
      setTimeout(() => this.playTone(523.25, 0.09, 0.04), 75);
      this.emitSnapshot(true);
      return {
        awardedCardId: null,
        awardedCardName: null,
        awardedLollipop: false,
        sentToChest: false,
        affinityBonus: 0,
      };
    }

    const isPerfect = wins >= requiredRounds;
    const baseAffinity = isPerfect ? 20 : 10;
    let affinityBonus = 0;
    if (this.flagQuizAffinityEarnedToday < 45) {
      const scaled = Math.round(baseAffinity * this.characterStats.getCharismaAffinityMultiplier());
      affinityBonus = Math.min(scaled, 45 - this.flagQuizAffinityEarnedToday);
      if (affinityBonus > 0) {
        this.flagQuizAffinityEarnedToday += affinityBonus;
        this.relationships.addAffinity('matheus_henrique', affinityBonus);
      }
    }

    if (isPerfect) {
      const targetCardId = MATHEUS_MINIGAME_CARD_IDS[game];
      const alreadyOwned = this.cards.isUnlocked(targetCardId);

      if (!alreadyOwned) {
        this.collectCardPickup(targetCardId, this.player.x, this.player.y - 24, true);
        const cardDef = LEGEND_CARDS_CATALOG.find((c) => c.id === targetCardId);
        const cardName = cardDef?.names[lang] ?? `#${targetCardId}`;
        this.pushToast(
          lang === 'pt-BR'
            ? `🃏 Perfeito (${requiredRounds}/${requiredRounds}) com Matheus Henrique! Carta Secreta #${targetCardId} "${cardName}" desbloqueada${affinityBonus > 0 ? ` · +${affinityBonus} Afinidade` : ''}!`
            : `🃏 Perfect (${requiredRounds}/${requiredRounds}) with Matheus Henrique! Secret Card #${targetCardId} "${cardName}" unlocked${affinityBonus > 0 ? ` · +${affinityBonus} Affinity` : ''}!`,
          'reward'
        );
        this.emitSnapshot(true);
        return {
          awardedCardId: targetCardId,
          awardedCardName: cardName,
          awardedLollipop: false,
          sentToChest: false,
          affinityBonus,
        };
      }

      // Perfect match, but player already owns this minigame's secret card -> award 1x Colorful Lollipop
      const addedToBag = this.farming.addItemToInventory('pirulito', 1);
      let sentToChest = false;
      if (!addedToBag) {
        sentToChest = this.farming.addItemToChestOrInventory('pirulito', 1);
      }
      const awardedLollipop = addedToBag || sentToChest;

      this.farming.spawnBurst(this.player.x, this.player.y - 24, '#F472B6', '#3FE0A0', 22);
      this.playTone(587.33, 0.07, 0.05);
      setTimeout(() => this.playTone(783.99, 0.08, 0.05), 70);
      setTimeout(() => this.playTone(1046.5, 0.14, 0.055), 145);

      this.pushToast(
        lang === 'pt-BR'
          ? `🍭 Perfeito (${requiredRounds}/${requiredRounds})! Você já tinha a carta e ganhou 1x Pirulito Colorido${affinityBonus > 0 ? ` · +${affinityBonus} Afinidade` : ''}!`
          : `🍭 Perfect (${requiredRounds}/${requiredRounds})! You already own the card and earned 1x Colorful Lollipop${affinityBonus > 0 ? ` · +${affinityBonus} Affinity` : ''}!`,
        'reward'
      );
      this.emitSnapshot(true);
      return {
        awardedCardId: null,
        awardedCardName: null,
        awardedLollipop,
        sentToChest,
        affinityBonus,
      };
    }

    // Completed all rounds with 1 or more misses/losses -> praise persistence and award 1x Colorful Lollipop
    const addedToBag = this.farming.addItemToInventory('pirulito', 1);
    let sentToChest = false;
    if (!addedToBag) {
      sentToChest = this.farming.addItemToChestOrInventory('pirulito', 1);
    }
    const awardedLollipop = addedToBag || sentToChest;

    this.farming.spawnBurst(this.player.x, this.player.y - 24, '#F472B6', '#FBBF24', 18);
    this.playTone(523.25, 0.07, 0.045);
    setTimeout(() => this.playTone(659.25, 0.08, 0.045), 70);
    setTimeout(() => this.playTone(783.99, 0.12, 0.05), 145);

    this.pushToast(
      lang === 'pt-BR'
        ? `🍭 Valeu por jogar até o fim (${wins}/${requiredRounds})! Matheus Henrique te deu 1x Pirulito Colorido${affinityBonus > 0 ? ` · +${affinityBonus} Afinidade` : ''}!`
        : `🍭 Thanks for playing to the end (${wins}/${requiredRounds})! Matheus Henrique gave you 1x Colorful Lollipop${affinityBonus > 0 ? ` · +${affinityBonus} Affinity` : ''}!`,
      'reward'
    );
    this.emitSnapshot(true);
    return {
      awardedCardId: null,
      awardedCardName: null,
      awardedLollipop,
      sentToChest,
      affinityBonus,
    };
  }

  public spendGoldForMinigame(amount: number): boolean {
    if (this.farming.gold < amount) {
      this.pushToast(this.i18n.t('shopNotEnoughGold'), 'warning');
      this.playTone(190, 0.1, 0.055);
      return false;
    }
    this.farming.gold -= amount;
    this.audio.playCoins();
    this.emitSnapshot(true);
    return true;
  }

  public grantTavernMinigameReward(reward: TavernMinigameReward): void {
    if (reward.goldDelta > 0) {
      this.farming.gold += reward.goldDelta;
      this.farming.dailyGoldEarned += reward.goldDelta;
      this.audio.playCoins();
      this.maybeUnlockEventCard([4, 6], 0.65, true);
    }
    if (reward.dexterityXp > 0) {
      const dexBoost = reward.dexterityXp >= 25 ? 2 : reward.dexterityXp >= 10 ? 1 : 0;
      if (dexBoost > 0) {
        this.characterStats.addAttribute('dexterity', dexBoost);
      }
    }
    this.pushToast(reward.summaryToast, reward.goldDelta > 0 ? 'reward' : 'affinity');
    this.emitSnapshot(true);
  }

  public grantArcadeReward(reward: ArcadeRewardEvent): void {
    if (reward.ticketsEarned > 0) {
      this.arcadeTickets += reward.ticketsEarned;
    }
    if (reward.bonusItemId) {
      this.farming.addItemToInventory(reward.bonusItemId, 1);
    }
    if (
      reward.bonusFurnitureId &&
      !this.ownedFurnitureIds.includes(reward.bonusFurnitureId)
    ) {
      this.ownedFurnitureIds.push(reward.bonusFurnitureId);
      this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, this.relationships.hasChild);
    }
    this.audio.playCoins();
    this.pushToast(reward.summaryToast, 'reward');
    this.emitSnapshot(true);
  }

  public recordArcadeScore(gameId: string, score: number): void {
    const clean = Math.max(0, Math.floor(score));
    const prev = this.arcadeHighScores[gameId] ?? 0;
    let changed = false;
    if (clean > prev) {
      this.arcadeHighScores[gameId] = clean;
      changed = true;
    }
    const target = ARCADE_CARD_TARGET_BY_GAME[gameId];
    if (
      target &&
      target.metric === 'score' &&
      clean >= target.targetScore &&
      !this.cards.isUnlocked(target.cardId)
    ) {
      this.collectCardPickup(target.cardId, this.player.x, this.player.y - 24, true);
      const lang = this.i18n.getLanguage();
      const cardDef = LEGEND_CARDS_CATALOG.find((c) => c.id === target.cardId);
      this.pushToast(
        lang === 'pt-BR'
          ? `🕹️ Meta batida em ${target.machineNames['pt-BR']} (${clean}/${target.targetScore})! Carta #${target.cardId} "${cardDef?.names['pt-BR'] ?? target.machineNames['pt-BR']}" desbloqueada!`
          : `🕹️ Goal reached in ${target.machineNames.en} (${clean}/${target.targetScore})! Card #${target.cardId} "${cardDef?.names.en ?? target.machineNames.en}" unlocked!`,
        'reward'
      );
      changed = true;
    }
    if (changed) {
      this.emitSnapshot(true);
    }
  }

  public grantPlushie(
    plushieId: PlushieItemId,
    rollNumber: number
  ): {
    addedToBag: boolean;
    isNew: boolean;
    totalUnlocked: number;
    unlockedAchievement: boolean;
  } {
    const lang = this.i18n.getLanguage();
    const def = getPlushieDef(plushieId);
    const isNew = !this.unlockedPlushieIds.has(plushieId);
    this.unlockedPlushieIds.add(plushieId);
    const addedToBag = this.farming.addItemToInventory(plushieId, 1);
    const totalUnlocked = this.unlockedPlushieIds.size;

    let unlockedAchievement = false;
    if (totalUnlocked >= PLUSHIE_CATALOG.length && !this.achievements.isUnlocked('claw_master')) {
      this.unlockAchievement('claw_master');
      unlockedAchievement = true;
    }

    const clawTarget = ARCADE_CARD_TARGET_BY_GAME.arcade_claw;
    if (
      clawTarget &&
      totalUnlocked >= clawTarget.targetScore &&
      !this.cards.isUnlocked(clawTarget.cardId)
    ) {
      this.collectCardPickup(clawTarget.cardId, this.player.x, this.player.y - 24, true);
      const clawCard = LEGEND_CARDS_CATALOG.find((c) => c.id === clawTarget.cardId);
      this.pushToast(
        lang === 'pt-BR'
          ? `🧸 ${totalUnlocked} pelúcias únicas! Carta #${clawTarget.cardId} "${clawCard?.names['pt-BR'] ?? clawTarget.machineNames['pt-BR']}" desbloqueada!`
          : `🧸 ${totalUnlocked} unique plushies! Card #${clawTarget.cardId} "${clawCard?.names.en ?? clawTarget.machineNames.en}" unlocked!`,
        'reward'
      );
    }

    this.playCardDiscoveryChime();
    if (addedToBag) {
      this.pushToast(
        lang === 'pt-BR'
          ? `Esfera #${String(rollNumber).padStart(2, '0')}: ${def.names['pt-BR']}! (${totalUnlocked}/20)`
          : `Capsule #${String(rollNumber).padStart(2, '0')}: ${def.names.en}! (${totalUnlocked}/20)`,
        'reward'
      );
    } else {
      this.pushToast(
        lang === 'pt-BR'
          ? `${def.names['pt-BR']} registrado no Álbum (${totalUnlocked}/20), mas a Mochila estava cheia!`
          : `${def.names.en} logged in Album (${totalUnlocked}/20), but Backpack was full!`,
        'warning'
      );
    }
    this.emitSnapshot(true);
    return { addedToBag, isNew, totalUnlocked, unlockedAchievement };
  }

  private getNearestPlacedHousePlushie(): PlacedHousePlushie | null {
    if (this.currentMap !== 'house' || this.placedHousePlushies.length === 0) return null;
    let best: PlacedHousePlushie | null = null;
    let bestDist = 44;
    for (const p of this.placedHousePlushies) {
      const d = Math.hypot(this.player.x - p.x, this.player.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  private tryPlaceEquippedPlushieInHouse(): boolean {
    if (this.currentMap !== 'house') return false;
    const slotIdx = this.farming.selectedSlot;
    const slot = this.farming.inventory[slotIdx];
    if (!slot?.id || !isPlushieItemId(slot.id)) return false;

    const plushieId = slot.id;
    const def = getPlushieDef(plushieId);
    const lang = this.i18n.getLanguage();
    const dx =
      this.player.facing === 'east' ? 30 : this.player.facing === 'west' ? -30 : 0;
    const dy =
      this.player.facing === 'south' ? 28 : this.player.facing === 'north' ? -24 : 8;
    const px = Math.max(150, Math.min(556, Math.round(this.player.x + dx)));
    const py = Math.max(166, Math.min(314, Math.round(this.player.y + dy)));

    this.farming.consumeOneFromSlot(slotIdx);
    this.placedHousePlushies.push({
      id: `plush_${Date.now()}_${this.nextPlacedPlushieId++}`,
      itemId: plushieId,
      x: px,
      y: py,
    });
    this.farming.spawnBurst(px, py - 10, '#F5CC58', '#3FE0A0', 12);
    this.playTone(659.25, 0.07, 0.045);
    this.pushToast(
      lang === 'pt-BR'
        ? `${def.names['pt-BR']} decorando a sua casa!`
        : `Placed ${def.names.en} in your farmhouse!`,
      'reward'
    );
    this.emitSnapshot(true);
    return true;
  }

  private pickupPlacedHousePlushie(placed: PlacedHousePlushie): void {
    const lang = this.i18n.getLanguage();
    const def = getPlushieDef(placed.itemId);
    const added = this.farming.addItemToInventory(placed.itemId, 1);
    if (!added) {
      this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
      this.playTone(210, 0.08, 0.045);
      return;
    }
    this.placedHousePlushies = this.placedHousePlushies.filter((p) => p.id !== placed.id);
    this.farming.spawnBurst(placed.x, placed.y - 10, '#D9B45B', '#EFE4CE', 10);
    this.playTone(587.33, 0.06, 0.045);
    this.pushToast(
      lang === 'pt-BR'
        ? `Recolheu ${def.names['pt-BR']} para a mochila!`
        : `Picked up ${def.names.en} into your backpack!`,
      'affinity'
    );
    this.emitSnapshot(true);
  }

  public redeemArcadePrize(prizeId: string): void {
    const lang = this.i18n.getLanguage();
    const entry = ARCADE_PRIZE_CATALOG.find((p) => p.id === prizeId);
    if (!entry) return;

    if (
      entry.kind === 'furniture' &&
      entry.furnitureId &&
      this.ownedFurnitureIds.includes(entry.furnitureId)
    ) {
      this.pushToast(
        lang === 'pt-BR' ? 'Você já expôs este prêmio em casa!' : 'Already displayed in your farmhouse!',
        'affinity'
      );
      return;
    }
    if (this.arcadeTickets < entry.ticketCost) {
      this.pushToast(
        lang === 'pt-BR' ? 'Tickets insuficientes no Fliperama!' : 'Not enough Arcade Tickets!',
        'warning'
      );
      this.playTone(190, 0.1, 0.055);
      return;
    }

    if (entry.kind === 'item' && entry.itemId) {
      const added = this.farming.addItemToInventory(entry.itemId, 1);
      if (!added) {
        this.pushToast(this.i18n.t('inventoryFullToast'), 'warning');
        return;
      }
      this.arcadeTickets -= entry.ticketCost;
    } else if (entry.kind === 'furniture' && entry.furnitureId) {
      this.arcadeTickets -= entry.ticketCost;
      this.ownedFurnitureIds.push(entry.furnitureId);
      this.houseMap.applyHouseFurniture(this.ownedFurnitureIds, this.relationships.hasChild);
    }

    this.audio.playCoins();
    this.pushToast(
      lang === 'pt-BR'
        ? `Prêmio resgatado: ${entry.names['pt-BR']}!`
        : `Prize redeemed: ${entry.names.en}!`,
      'reward'
    );
    this.emitSnapshot(true);
  }

  private cycleTavernJukebox(): void {
    const trackIdx = this.audio.cycleTavernTrack();
    const lang = this.i18n.getLanguage();
    const trackNames: Array<Record<Language, string>> = [
      { 'pt-BR': 'Tema I — Valsa do Lampião', en: 'Theme I — Lantern Waltz' },
      { 'pt-BR': 'Tema II — Crônica da Cevada', en: 'Theme II — Barley Ballad' },
      { 'pt-BR': 'Tema III — Canção da Névoa', en: 'Theme III — Mist Shanty' },
    ];
    this.playTone(659.25, 0.07, 0.045);
    this.pushToast(`♪ ${trackNames[trackIdx][lang]}`, 'affinity');
    this.emitSnapshot(true);
  }

  private interactGreenhouseFountain(): void {
    const watered = this.farming.waterAllGreenhouseTiles();
    const lang = this.i18n.getLanguage();
    const fz = this.map.greenhouseFountainZone;
    if (fz) {
      this.farming.spawnBurst(fz.x, fz.y - 8, '#6EC6E6', '#3FE0A0', 18);
    }
    this.audio.playWater();
    if (watered > 0) {
      this.grantSkillXp('farming', Math.min(24, watered * 2));
      this.pushToast(
        lang === 'pt-BR'
          ? `Fonte da Estufa ativada! ${watered} canteiros regados.`
          : `Greenhouse Fountain activated! ${watered} soil plots watered.`,
        'reward'
      );
    } else {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Água cristalina! Are a terra da Estufa para regar automaticamente.'
          : 'Crystal clear spring! Till the Greenhouse soil to auto-water.',
        'affinity'
      );
    }
    this.emitSnapshot(true);
  }

  private enterAncientBarnInterior(): void {
    const def = getInteriorDefinition('interior_barn');
    if (!def) return;
    if (this.player.isMountedOnHorse) {
      this.dismountHorse(true);
      this.pushToast(this.i18n.t('horseNoIndoorsToast'), 'reward');
    }
    this.audio.playDoorOpen();
    this.beginMapTransition('interior_barn', def.spawnX, def.spawnY, 'north', 8.0, false);
  }

  private interactBarnAlistairHatch(): void {
    const card1Unlocked = this.cards.isUnlocked(1);
    const card11Unlocked = this.cards.isUnlocked(11);
    const nodes = buildAncientBarnHatchDialogue(card1Unlocked, card11Unlocked);
    this.dialogue.start('barn_alistair_hatch', nodes, 'start', this.getDialogueCallbacks());
    this.playTone(329.63, 0.09, 0.045);
    this.emitSnapshot(true);
  }

  private interactBarnMistBench(): void {
    const timeSnap = this.timeManager.getSnapshot();
    const dayStamp = timeSnap.year * 400 + timeSnap.day;
    const claimedToday = this.barnMistCompostClaimedDay === dayStamp;
    const nodes = buildAncientBarnMistBenchDialogue(claimedToday);
    this.dialogue.start('barn_mist_bench', nodes, 'start', this.getDialogueCallbacks());
    this.playTone(440, 0.07, 0.045);
    this.emitSnapshot(true);
  }

  private interactBarnStableRest(): void {
    const lang = this.i18n.getLanguage();
    const timeSnap = this.timeManager.getSnapshot();
    const dayStamp = timeSnap.year * 400 + timeSnap.day;
    if (this.barnHayRestDay !== dayStamp && this.farming.energy < this.farming.maxEnergy) {
      this.barnHayRestDay = dayStamp;
      const before = this.farming.energy;
      this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 20);
      const gained = Math.round(this.farming.energy - before);
      const rz = this.map.barnStableRestZone;
      if (rz) {
        this.farming.spawnBurst(rz.x, rz.y - 10, '#E8C56A', '#3FE0A0', 14);
      }
      this.pushToast(
        lang === 'pt-BR'
          ? `🌾 Descanso rápido no feno aromático do celeiro! +${gained} Energia.`
          : `🌾 Quick rest on the warm barn hay! +${gained} Energy.`,
        'reward'
      );
      this.playTone(523.25, 0.08, 0.045);
      this.emitSnapshot(true);
      return;
    }
    if (this.builtBlueprints.has('barn') || this.builtBlueprints.has('coop')) {
      this.openShop('livestock');
      return;
    }
    this.pushToast(
      lang === 'pt-BR'
        ? '🌾 Baias aconchegantes de feno seco. Construa o Estábulo com o Engenheiro Marcos para adotar vacas, ovelhas e cavalos!'
        : '🌾 Warm dry hay stalls. Build the Livestock Barn with Engineer Marcos to adopt cows, sheep, and horses!',
      'affinity'
    );
    this.playTone(392, 0.06, 0.04);
    this.emitSnapshot(true);
  }

  private interactAlistairCrypt(): void {
    const unlockedCount = this.cards.getCount().unlocked;
    if (unlockedCount >= 100) {
      const nodes = buildAlistairCrypt100CutsceneDialogue(this.crypt100CardsEventCompleted);
      const startNodeId = this.crypt100CardsEventCompleted ? 'crypt100_revisit_1' : 'crypt100_1';
      this.dialogue.start(
        'alistair_crypt_100',
        nodes,
        startNodeId,
        this.getDialogueCallbacks()
      );
      this.playCardDiscoveryChime();
      this.emitSnapshot(true);
      return;
    }
    const currentSeason = this.timeManager.getSnapshot().season;
    const nextLocked =
      LEGEND_CARDS_CATALOG.find((c) => c.season === currentSeason && !this.cards.isUnlocked(c.id)) ??
      LEGEND_CARDS_CATALOG.find((c) => !this.cards.isUnlocked(c.id)) ??
      null;
    const nodes = buildCryptLoreDialogue(unlockedCount, nextLocked ? nextLocked.hint : null);
    this.dialogue.start('alistair_crypt', nodes, 'crypt_1', this.getDialogueCallbacks());
    this.playTone(329.63, 0.12, 0.045);
    this.emitSnapshot(true);
  }

  private tryRestoreTombstoneById(tombId: string): void {
    const lang = this.i18n.getLanguage();
    if (this.restoredTombstoneIds.has(tombId)) return;
    const tomb = this.graveyardMap.tombstoneZones.find((t) => t.id === tombId);
    const flowerIds: ItemId[] = [
      'flower_lirio_bruma',
      'flower_dente_ouro',
      'flower_lavanda_cinza',
      'flower_rosa_noturna',
      'flower_mist_lotus',
    ];
    const ownedFlower = flowerIds.find((fid) => this.farming.getItemCount(fid) > 0) ?? null;
    const hasStone = this.farming.getItemCount('stone') > 0;

    if (!hasStone || !ownedFlower) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Requer 1 Pedra e 1 Flor colhida para restaurar a lápide.'
          : 'Requires 1 Stone and 1 harvested Flower to restore this tombstone.',
        'warning'
      );
      this.playTone(210, 0.09, 0.045);
      return;
    }

    this.farming.consumeItemsById('stone', 1);
    this.farming.consumeItemsById(ownedFlower, 1);
    this.restoredTombstoneIds.add(tombId);
    this.graveyardMap.syncRestoredTombstones(this.restoredTombstoneIds);
    this.relationships.addReputation('benefactor', 15);
    this.characterStats.addAttribute('wisdom', 10);
    this.civic.civicSeals += 1;
    if (tomb) {
      this.farming.spawnBurst(tomb.x, tomb.y - 12, '#D9B45B', '#3FE0A0', 20);
    }
    this.playCardDiscoveryChime();
    this.maybeUnlockEventCard([3, 6, 8, 9], 1, true);
    this.pushToast(
      lang === 'pt-BR'
        ? 'Lápide restaurada! +15 Fé/Benfeitor, +10 Sabedoria, +1 Selo Cívico!'
        : 'Tombstone restored! +15 Faith/Benefactor, +10 Wisdom, +1 Civic Seal!',
      'reward'
    );
    this.emitSnapshot(true);
  }

  private interactTombstone(tomb: { id: string; x: number; y: number; radius: number }): void {
    const isRestored = this.restoredTombstoneIds.has(tomb.id);
    const flowerIds: ItemId[] = [
      'flower_lirio_bruma',
      'flower_dente_ouro',
      'flower_lavanda_cinza',
      'flower_rosa_noturna',
      'flower_mist_lotus',
    ];
    const hasFlower = flowerIds.some((fid) => this.farming.getItemCount(fid) > 0);
    const hasStone = this.farming.getItemCount('stone') > 0;
    const nodes = buildGraveyardTombstoneDialogue(tomb.id, isRestored, hasStone && hasFlower);
    this.dialogue.start(`graveyard_${tomb.id}`, nodes, 'tomb_1', this.getDialogueCallbacks());
    this.playTone(isRestored ? 440 : 349.23, 0.08, 0.04);
    this.emitSnapshot(true);
  }

  private interactStagecoach(): void {
    const lang = this.i18n.getLanguage();
    const sz = this.map.stagecoachZone;
    if (this.stagecoachBonusDoneToday) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'A Diligência da Capital já partiu hoje. Volte amanhã para novas encomendas!'
          : 'The Capital Stagecoach already departed today. Return tomorrow for express orders!',
        'affinity'
      );
      this.playTone(360, 0.06, 0.035);
      return;
    }
    this.stagecoachBonusDoneToday = true;
    const bonusGold = 180;
    this.farming.gold += bonusGold;
    this.farming.dailyGoldEarned += bonusGold;
    this.farming.addItemToInventory('bait_mist', 2);
    if (sz) {
      this.farming.spawnBurst(sz.x, sz.y - 16, '#D9B45B', '#E8A849', 16);
    }
    this.audio.playCoins();
    this.pushToast(
      lang === 'pt-BR'
        ? `Encomenda da Capital entregue! +${bonusGold}g e +2 Iscas da Névoa!`
        : `Capital Express shipment received! +${bonusGold}g & +2 Mist Bait!`,
      'reward'
    );
    this.emitSnapshot(true);
  }

  private interactWaterfallOverlook(): void {
    const lang = this.i18n.getLanguage();
    const relSnap = this.relationships.getSnapshot(this.player.appearance.gender);
    const partnerId =
      relSnap.spouseId ?? relSnap.npcs.find((n) => n.isDating)?.id ?? null;
    if (!partnerId) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Um mirante romântico sob a cachoeira... Traga seu par ou cônjuge aqui!'
          : 'A romantic waterfall overlook... Invite a dating partner or spouse here!',
        'affinity'
      );
      this.playTone(440, 0.07, 0.04);
      return;
    }
    if (this.waterfallDateDoneToday) {
      this.pushToast(
        lang === 'pt-BR'
          ? 'Vocês já apreciaram o pôr do sol na Cachoeira hoje.'
          : 'You already shared a romantic moment by the Waterfall today.',
        'affinity'
      );
      this.playTone(392, 0.06, 0.035);
      return;
    }
    this.waterfallDateDoneToday = true;
    this.relationships.addAffinity(partnerId, 50);
    const wz = this.map.waterfallOverlookZone;
    if (wz) {
      this.farming.spawnBurst(wz.x, wz.y - 16, '#D9667B', '#E8A849', 22);
    }
    this.playCardDiscoveryChime();
    const nodes = buildWaterfallDateDialogue(partnerId);
    this.dialogue.start('waterfall_date', nodes, 'wf_1', this.getDialogueCallbacks());
    this.emitSnapshot(true);
  }

  private interactShadowMerchant(): void {
    const minutes = this.timeManager.getMinutes();
    if (!isShadowMerchantOpenAt(minutes)) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? '🔒 Mercador das Sombras: Fechado — Atende todos os dias das 20:00 às 02:00.'
          : '🔒 Shadow Merchant: Closed — Operates daily from 20:00 to 02:00.',
        'warning'
      );
      this.playTone(170, 0.11, 0.055);
      return;
    }
    this.relationships.markMet('shadow_merchant');
    const giftItemId = this.getEquippedGiftableItem();
    const availableOptions: NpcMenuOptionId[] = ['talk', 'shop'];
    if (giftItemId) availableOptions.push('gift');
    this.npcActionMenu = {
      npcId: 'shadow_merchant',
      giftItemId,
      alreadyGiftedToday: this.relationships.hasGiftedToday('shadow_merchant'),
      canDate: false,
      canPropose: false,
      canFamilyQuest: false,
      availableOptions,
      selectedOption: 'shop',
    };
    this.playTone(392, 0.06, 0.045);
    this.emitSnapshot(true);
  }

  private tryInteractStage11B3Zones(clickX?: number, clickY?: number): boolean {
    const checkZone = (z: { x: number; y: number; radius: number } | null): boolean => {
      if (!z) return false;
      if (Math.hypot(this.player.x - z.x, this.player.y - z.y) > z.radius) return false;
      if (clickX !== undefined && clickY !== undefined) {
        return Math.hypot(clickX - z.x, clickY - z.y) <= Math.max(44, z.radius);
      }
      return true;
    };

    if (checkZone(this.map.salonMirrorZone)) {
      this.openSalon('atelier');
      return true;
    }
    for (const chair of this.map.salonChairZones) {
      if (checkZone(chair)) {
        this.openSalon('samira');
        return true;
      }
    }
    if (checkZone(this.map.dartboardZone)) {
      this.openMinigame('tavern_darts');
      return true;
    }
    if (checkZone(this.map.poolTableZone)) {
      this.openMinigame('tavern_pool');
      return true;
    }
    if (checkZone(this.map.pokerTableZone)) {
      this.openMinigame('tavern_poker');
      return true;
    }
    if (checkZone(this.map.arcadeShooterZone)) {
      this.openMinigame('arcade_shooter');
      return true;
    }
    if (checkZone(this.map.arcadeSnakeZone)) {
      this.openMinigame('arcade_snake');
      return true;
    }
    if (checkZone(this.map.arcadeBreakoutZone)) {
      this.openMinigame('arcade_breakout');
      return true;
    }
    if (checkZone(this.map.arcadeFishingZone)) {
      this.openMinigame('arcade_fishing');
      return true;
    }
    if (checkZone(this.map.arcadeRacingZone)) {
      this.openMinigame('arcade_racing');
      return true;
    }
    if (checkZone(this.map.arcadeMemoryZone)) {
      this.openMinigame('arcade_memory');
      return true;
    }
    if (checkZone(this.map.arcadeClawZone)) {
      this.openMinigame('arcade_claw');
      return true;
    }
    if (checkZone(this.map.arcadePrizeZone)) {
      this.openMinigame('arcade_prizes');
      return true;
    }
    if (checkZone(this.map.jukeboxZone)) {
      this.cycleTavernJukebox();
      return true;
    }
    if (checkZone(this.map.greenhouseFountainZone)) {
      this.interactGreenhouseFountain();
      return true;
    }
    if (checkZone(this.map.barnHatchZone)) {
      this.enterAncientBarnInterior();
      return true;
    }
    if (checkZone(this.map.barnAlistairHatchZone)) {
      this.interactBarnAlistairHatch();
      return true;
    }
    if (checkZone(this.map.barnMistBenchZone)) {
      this.interactBarnMistBench();
      return true;
    }
    if (checkZone(this.map.barnStableRestZone)) {
      this.interactBarnStableRest();
      return true;
    }
    if (checkZone(this.map.coopZone) || checkZone(this.map.barnLivestockZone)) {
      this.openShop('livestock');
      return true;
    }
    if (checkZone(this.map.cryptZone)) {
      this.interactAlistairCrypt();
      return true;
    }
    for (const tomb of this.map.tombstoneZones) {
      if (checkZone(tomb)) {
        this.interactTombstone(tomb);
        return true;
      }
    }
    if (checkZone(this.map.stagecoachZone)) {
      this.interactStagecoach();
      return true;
    }
    if (checkZone(this.map.waterfallOverlookZone)) {
      this.interactWaterfallOverlook();
      return true;
    }
    if (checkZone(this.map.sewerEntranceZone)) {
      this.audio.playDoorOpen();
      this.beginMapTransition('sewers', 15 * WORLD.TILE_SIZE, 4.4 * WORLD.TILE_SIZE, 'south', 6.5, false);
      return true;
    }
    if (checkZone(this.map.engineerBlueprintsZone)) {
      this.openBlueprintsModal();
      return true;
    }
    if (checkZone(this.map.shadowMerchantZone)) {
      this.interactShadowMerchant();
      return true;
    }
    if (checkZone(this.map.pentagramGateZone)) {
      this.interactPentagramGate();
      return true;
    }
    if (checkZone(this.map.cultAltarZone)) {
      const nodes = buildCultAltarDialogue(Array.from(this.cultPactsSigned));
      this.dialogue.start('cult_altar', nodes, 'altar_open', this.getDialogueCallbacks());
      this.playTone(146.83, 0.14, 0.06);
      this.emitSnapshot(true);
      return true;
    }
    for (const cm of this.map.cultMemberZones) {
      if (checkZone(cm)) {
        const cultEnt = this.map.npcs.find((n) => n.npcId === cm.npcId);
        if (cultEnt) this.map.faceNpcToward(cultEnt, this.player.x, this.player.y);
        this.relationships.markMet(cm.npcId);
        const visitIdx = this.cultMemberVisitCounts[cm.npcId] ?? 0;
        this.cultMemberVisitCounts[cm.npcId] = visitIdx + 1;
        const nodes = buildCultHallMemberDialogue(cm.npcId, visitIdx);
        this.dialogue.start(`cult_member_${cm.npcId}`, nodes, 'start', this.getDialogueCallbacks());
        this.playTone(196, 0.08, 0.045);
        this.emitSnapshot(true);
        return true;
      }
    }
    if (checkZone(this.map.evangelicalPulpitZone)) {
      const nodes = buildEvangelicalChurchDialogue(
        'pulpit',
        this.evangelicalPrayedToday,
        this.evangelicalSermonCounter++
      );
      this.dialogue.start('evangelical_pulpit', nodes, 'pulpit', this.getDialogueCallbacks());
      this.playTone(523.25, 0.08, 0.045);
      this.emitSnapshot(true);
      return true;
    }
    for (const pew of this.map.evangelicalPewZones) {
      if (checkZone(pew)) {
        this.player.sitOnBench(pew.id, pew.seatX, pew.seatY, this.player.x, this.player.y);
        this.player.facing = 'north';
        const nodes = buildEvangelicalChurchDialogue(
          'pew',
          this.evangelicalPrayedToday,
          this.evangelicalSermonCounter++
        );
        this.dialogue.start('evangelical_pew', nodes, 'pew', this.getDialogueCallbacks());
        this.playTone(523.25, 0.08, 0.045);
        this.emitSnapshot(true);
        return true;
      }
    }
    return false;
  }

  private interactPentagramGate(): void {
    const shadowRel = this.relationships
      .getSnapshot(this.player.appearance.gender)
      .npcs.find((n) => n.id === 'shadow_merchant');
    const meetsCriteria = (shadowRel?.points ?? 0) >= FRIENDSHIP_FULL_POINTS && this.morality > 80;
    if (this.pentagramKeyUnlocked) {
      const def = getInteriorDefinition('interior_cult_hall');
      if (def) {
        this.audio.playDoorOpen();
        this.beginMapTransition(def.id, def.spawnX, def.spawnY, 'north', 7.5, false);
      }
      return;
    }
    const nodes = buildPentagramGateLockedDialogue(meetsCriteria);
    this.dialogue.start('pentagram_gate_locked', nodes, 'locked', this.getDialogueCallbacks());
    this.playTone(155, 0.12, 0.05);
    this.emitSnapshot(true);
  }

  private syncEvangelicalChurchRoutine(minutes: number, weekdayIndex: number): void {
    const isServiceWindow =
      (weekdayIndex === 2 || weekdayIndex === 6) && minutes >= 18 * 60 && minutes <= 21 * 60;
    const showEvangelicalCongregation =
      isServiceWindow || (minutes >= 8 * 60 && minutes <= 12 * 60) || weekdayIndex === 6;
    if (this.lastEvangelicalVisitorsState === showEvangelicalCongregation) return;
    this.lastEvangelicalVisitorsState = showEvangelicalCongregation;
    const evMap = this.interiorMaps.get('interior_evangelical_church');
    if (evMap) {
      evMap.syncEvangelicalVisitors(showEvangelicalCongregation);
    }
  }

  private syncSamuelArcadeRoutine(minutes: number): void {
    const inArcade = minutes >= 13 * 60 && minutes < 20 * 60 + 30;
    if (this.lastSamuelArcadeState === inArcade) return;
    this.lastSamuelArcadeState = inArcade;
    const arcadeMap = this.interiorMaps.get('interior_arcade');
    arcadeMap?.syncSamuelInArcade(inArcade);
  }

  private refreshFamilyBedroomLocksIfInside(): void {
    if (!isFamilyInterior(this.currentMap)) return;
    const newlyUnlocked = this.map.syncFamilyBedroomLocks((id) =>
      this.relationships.getHearts(id)
    );
    if (newlyUnlocked.length > 0) {
      const lang = this.i18n.getLanguage();
      for (const door of newlyUnlocked) {
        this.pushToast(
          lang === 'pt-BR'
            ? `🔓 Quarto destrancado: ${door.roomTitle['pt-BR']}!`
            : `🔓 Bedroom unlocked: ${door.roomTitle.en}!`,
          'reward'
        );
      }
      this.playTone(659.25, 0.1, 0.055);
    }
  }

  private inspectFamilyBedroomObject(door: {
    ownerNpcId: NpcId;
    objectName: Record<Language, string>;
    diaryExcerpt: Record<Language, string>;
  }): void {
    const nodes = buildFamilyBedroomDiaryDialogue(
      door.ownerNpcId,
      door.objectName,
      door.diaryExcerpt
    );
    this.dialogue.start(
      `family_diary_${door.ownerNpcId}`,
      nodes,
      'inspect',
      this.getDialogueCallbacks()
    );
    this.playTone(587.33, 0.08, 0.045);
    this.emitSnapshot(true);
  }

  private notifyLockedFamilyBedroom(door: {
    ownerNpcId: NpcId;
    requiredHearts: number;
    roomTitle: Record<Language, string>;
  }): void {
    const lang = this.i18n.getLanguage();
    const ownerName = NPC_CATALOG[door.ownerNpcId]?.names[lang] ?? door.ownerNpcId;
    this.pushToast(
      lang === 'pt-BR'
        ? `🔒 ${door.roomTitle['pt-BR']} trancado — alcance ${door.requiredHearts} corações com ${ownerName} para entrar!`
        : `🔒 ${door.roomTitle.en} is locked — reach ${door.requiredHearts} hearts with ${ownerName} to enter!`,
      'warning'
    );
    this.playTone(175, 0.12, 0.055);
  }

  private syncValdirDailyRoutine(minutes: number, weather: string = 'sunny'): void {
    const isWeatherShelter = weather === 'rain' || weather === 'storm';
    const isAfternoonSquare =
      !isWeatherShelter &&
      minutes >= 13 * 60 &&
      minutes < 18 * 60 &&
      !this.valdirTantrumRetreatToday;
    const mode = isWeatherShelter
      ? 'rain_church'
      : this.valdirTantrum.active
      ? 'tantrum'
      : isAfternoonSquare
      ? 'square'
      : minutes >= 18 * 60 || this.valdirTantrumRetreatToday
      ? 'retreat_church'
      : 'morning_church';

    if (isWeatherShelter) {
      // Never allow floating Valdir bubbles or tantrum in the Square while he shelters from rain/storm
      this.valdirBubbleText = null;
      this.valdirBubbleDuration = 0;
      this.valdirTantrum.active = false;
      this.pendingValdirTantrum = false;
    }

    if (this.lastValdirRoutineMode === mode) return;
    this.lastValdirRoutineMode = mode;

    const evMap = this.interiorMaps.get('interior_evangelical_church');
    if (mode === 'square') {
      evMap?.syncValdirInChurch(false);
      this.squareMap.syncValdirInSquare(true, false);
    } else if (mode === 'morning_church' || mode === 'rain_church') {
      evMap?.syncValdirInChurch(true);
      this.squareMap.syncValdirInSquare(false, false);
    } else if (mode === 'retreat_church') {
      evMap?.syncValdirInChurch(true);
      if (this.currentMap === 'square') {
        this.squareMap.syncValdirInSquare(false, true);
      } else {
        this.squareMap.syncValdirInSquare(false, false);
      }
    }
  }

  private playValdirPhoneCrackSfx(): void {
    // Crisp layered crack/shatter impact sound
    this.playTone(185, 0.08, 0.08);
    setTimeout(() => this.playTone(110, 0.11, 0.075), 25);
    setTimeout(() => this.playTone(880, 0.04, 0.045), 15);
    setTimeout(() => this.playTone(1240, 0.035, 0.035), 40);
  }

  private updateValdirTantrumAndBubbles(dt: number, worldFrozen: boolean): void {
    const lang = this.i18n.getLanguage();
    const valdirEnt = this.currentMap === 'square' ? this.squareMap.getValdirEntity() : null;

    // Kick off the 3x phone-slam tantrum immediately once the refusal dialogue closes
    if (this.pendingValdirTantrum && !this.dialogue.isActive()) {
      this.pendingValdirTantrum = false;
      if (valdirEnt) {
        this.valdirTantrum = {
          active: true,
          phase: 'raise',
          cycle: 1,
          timer: 0.42,
        };
        this.valdirBubbleText = null;
        this.valdirBubbleDuration = 0;
        this.playTone(320, 0.07, 0.05);
      } else {
        this.valdirTantrumRetreatToday = true;
        this.lastValdirRoutineMode = '';
      }
    }

    if (this.valdirTantrum.active) {
      if (!valdirEnt || this.currentMap !== 'square') {
        this.valdirTantrum.active = false;
        this.valdirTantrumRetreatToday = true;
        this.lastValdirRoutineMode = '';
        return;
      }

      // Freeze Valdir in place facing front during the 3x phone-slam tantrum
      valdirEnt.patrolWaitTimer = 0.6;
      valdirEnt.isMoving = false;
      valdirEnt.dir = 'down';

      this.valdirTantrum.timer -= dt;
      if (this.valdirTantrum.timer <= 0) {
        if (this.valdirTantrum.phase === 'raise') {
          // Slam phone onto the ground! (Cycle 1, 2, or 3)
          this.valdirTantrum.phase = 'slam';
          this.valdirTantrum.timer = 0.36;
          this.renderer.triggerCameraShake(4.0 + this.valdirTantrum.cycle * 0.7, 0.19);
          this.farming.spawnBurst(valdirEnt.x, valdirEnt.y + 4, '#F5CC58', '#FF6B35', 14);
          this.farming.spawnBurst(valdirEnt.x, valdirEnt.y + 6, '#FFF0B8', '#5B587A', 8);
          this.farming.spawnFloatingText(
            valdirEnt.x + (this.valdirTantrum.cycle - 2) * 8,
            valdirEnt.y - 34,
            'CRACK!',
            '#FF6B35'
          );
          this.playValdirPhoneCrackSfx();
        } else if (this.valdirTantrum.phase === 'slam') {
          if (this.valdirTantrum.cycle < 3) {
            this.valdirTantrum.phase = 'pause';
            this.valdirTantrum.timer = 0.26;
          } else {
            // Finished all 3 slams! Now huff with head steam and mutter before walking back to Church
            this.valdirTantrum.phase = 'huff';
            this.valdirTantrum.timer = 1.75;
            this.valdirBubbleText =
              lang === 'pt-BR'
                ? 'Quebrei outro celular! Vou orar na igreja antes que eu perca a cabeça!'
                : "Broke another phone! I'm going to pray at church before I lose my mind!";
            this.valdirBubbleDuration = 2.6;
            this.farming.spawnBurst(valdirEnt.x, valdirEnt.y - 36, '#EFE4CE', '#B8C4D4', 10);
            this.playTone(230, 0.14, 0.055);
          }
        } else if (this.valdirTantrum.phase === 'pause') {
          this.valdirTantrum.cycle += 1;
          this.valdirTantrum.phase = 'raise';
          this.valdirTantrum.timer = 0.4;
          this.playTone(340 + this.valdirTantrum.cycle * 35, 0.06, 0.045);
        } else if (this.valdirTantrum.phase === 'huff') {
          // End tantrum and immediately walk back to Igreja Evangélica for the rest of the day
          this.valdirTantrum.active = false;
          this.valdirTantrumRetreatToday = true;
          this.lastValdirRoutineMode = '';
          const evMap = this.interiorMaps.get('interior_evangelical_church');
          evMap?.syncValdirInChurch(true);
          this.squareMap.syncValdirInSquare(false, true);
        }
      }
      return;
    }

    // Comical floating speech bubbles while Valdir circulates the Central Square in the afternoon
    if (this.valdirBubbleDuration > 0) {
      this.valdirBubbleDuration = Math.max(0, this.valdirBubbleDuration - dt);
      if (this.valdirBubbleDuration <= 0) {
        this.valdirBubbleText = null;
      }
    }

    const curTime = this.timeManager.getSnapshot();
    const valdirShelteredFromWeather =
      curTime.weather === 'rain' || curTime.weather === 'storm' || curTime.minutes >= 20 * 60;

    if (
      !worldFrozen &&
      !valdirShelteredFromWeather &&
      this.currentMap === 'square' &&
      valdirEnt &&
      valdirEnt.routineState !== 'walkingToDoor' &&
      !this.valdirTantrumRetreatToday
    ) {
      this.valdirBubbleTimer -= dt;
      if (this.valdirBubbleTimer <= 0) {
        const line =
          VALDIR_SQUARE_BARK_LINES[this.valdirBubbleIdx++ % VALDIR_SQUARE_BARK_LINES.length];
        this.valdirBubbleText = line[lang];
        this.valdirBubbleDuration = 3.6;
        this.valdirBubbleTimer = 5.8 + Math.random() * 2.4;
      }
    } else if (this.currentMap !== 'square' || valdirShelteredFromWeather || !valdirEnt) {
      this.valdirBubbleText = null;
      this.valdirBubbleDuration = 0;
    }

    // Subtle comical aroma proximity reaction near Devout Maria Helena (Square or Chapel)
    if (!worldFrozen) {
      this.mariaHelenaAromaCooldown = Math.max(0, this.mariaHelenaAromaCooldown - dt);
      if (this.mariaHelenaAromaCooldown <= 0) {
        const mariaEnt = this.map.npcs.find((n) => n.npcId === 'maria_helena');
        if (
          mariaEnt &&
          Math.hypot(this.player.x - mariaEnt.x, this.player.y - mariaEnt.y) <= 95
        ) {
          const comment =
            MARIA_HELENA_PROXIMITY_COMMENTS[
              this.mariaHelenaAromaIdx++ % MARIA_HELENA_PROXIMITY_COMMENTS.length
            ];
          this.pushToast(comment[lang], 'warning');
          this.mariaHelenaAromaCooldown = 28.0;
        }
      }
    }
  }

  private syncSecretCultLateNightRoutine(minutes: number, day: number): void {
    const isLateWindow = minutes >= 21 * 60 || minutes < 1.5 * 60;
    const chosenId = SECRET_CULT_NPC_IDS[day % SECRET_CULT_NPC_IDS.length];
    const key = isLateWindow ? `late_${chosenId}` : 'day';
    if (this.lastLateNightCultistKey === key) return;
    this.lastLateNightCultistKey = key;

    // Remove any previous temporary late-night sewer infiltrator entity from squareMap
    this.squareMap.npcs = this.squareMap.npcs.filter((n) => !n.id.startsWith('secret-cult-night-'));
    if (!isLateWindow || !this.squareMap.sewerEntranceZone) return;

    // Place tonight's secret cultist quietly pacing alone near the sewer manhole on Cinzaverde Square!
    const sz = this.squareMap.sewerEntranceZone;
    const nameKeyMap: Partial<Record<NpcId, NpcEntity['nameKey']>> = {
      lucas: 'npcLucasName',
      bartolomeu: 'npcBartolomeuName',
      arthur: 'npcArthurName',
      vitor_vasconcelos: 'npcVitorName',
    };
    const titleKeyMap: Partial<Record<NpcId, NpcEntity['titleKey']>> = {
      lucas: 'npcLucasTitle',
      bartolomeu: 'npcBartolomeuTitle',
      arthur: 'npcArthurTitle',
      vitor_vasconcelos: 'npcVitorTitle',
    };
    const sx = sz.x + 28;
    const sy = sz.y + 16;
    this.squareMap.npcs.push({
      id: `secret-cult-night-${chosenId}`,
      npcId: chosenId,
      mapId: 'square',
      nameKey: nameKeyMap[chosenId] ?? 'npcLucasName',
      titleKey: titleKeyMap[chosenId] ?? 'npcLucasTitle',
      x: sx,
      y: sy,
      homeX: sx,
      homeY: sy,
      interactRadius: 56,
      dir: 'down',
      isMoving: false,
      animFrame: 0,
      animTimer: 0,
      patrolWaypoints: [
        { x: sx, y: sy },
        { x: sz.x - 24, y: sy + 18 },
        { x: sz.x + 12, y: sy + 36 },
      ],
      patrolIndex: 0,
      patrolWaitTimer: 1.5,
      patrolSpeed: 22,
      phaseOffset: 0,
      lookAroundTimer: 0,
      walkTimer: 0,
      facingLeft: false,
    });
  }

  private updateAmbientApparitions(dt: number, minutes: number, totalDaysElapsed: number): void {
    const isNightWindow = minutes >= 20 * 60 || minutes < 5 * 60;
    const isEligibleMap =
      !isInteriorMap(this.currentMap) &&
      this.currentMap !== 'mines' &&
      this.currentMap !== 'catacombs' &&
      this.currentMap !== 'sewers';
    const wardedByChurch = this.churchBlessedDay === totalDaysElapsed;
    const allowGhosts = isNightWindow && isEligibleMap && !wardedByChurch && this.morality > 30;
    const allowDemons = isNightWindow && isEligibleMap && !wardedByChurch && this.morality > 75;

    // Update existing apparitions smoothly
    for (let i = this.ambientApparitions.length - 1; i >= 0; i--) {
      const ap = this.ambientApparitions[i];
      ap.life += dt;
      ap.x += ap.vx * dt;
      ap.y += ap.vy * dt + Math.sin(ap.life * 2.1 + ap.phase) * (ap.kind === 'demon' ? 14 : 9) * dt;
      if (ap.life >= ap.maxLife || !isEligibleMap || wardedByChurch) {
        this.ambientApparitions.splice(i, 1);
      }
    }

    if (!allowGhosts) return;

    this.apparitionSpawnTimer -= dt;
    const maxCount = allowDemons ? 6 : 3;
    if (this.apparitionSpawnTimer <= 0 && this.ambientApparitions.length < maxCount) {
      this.apparitionSpawnTimer = allowDemons ? 2.4 + Math.random() * 2.2 : 3.8 + Math.random() * 3.0;
      const spawnDemon = allowDemons && Math.random() < 0.45;
      const fromLeft = Math.random() < 0.5;
      const baseX = this.player.x + (fromLeft ? -290 : 290);
      const baseY = this.player.y + (spawnDemon ? -95 + Math.random() * 75 : -45 + Math.random() * 110);
      const speed = spawnDemon ? 46 + Math.random() * 22 : 24 + Math.random() * 14;
      this.ambientApparitions.push({
        id: this.nextApparitionId++,
        kind: spawnDemon ? 'demon' : 'ghost',
        x: baseX,
        y: baseY,
        vx: fromLeft ? speed : -speed,
        vy: (Math.random() - 0.5) * 6,
        alpha: spawnDemon ? 0.62 + Math.random() * 0.18 : 0.45 + Math.random() * 0.2,
        life: 0,
        maxLife: spawnDemon ? 10.5 : 13.5,
        phase: Math.random() * Math.PI * 2,
        scale: spawnDemon ? 0.92 + Math.random() * 0.24 : 0.85 + Math.random() * 0.25,
      });
    }
  }

  private syncTavernEveningRoutine(minutes: number, weekdayIndex: number): void {
    const isTavernParty = minutes >= 18 * 60 || weekdayIndex === 5;
    if (this.lastTavernEveningState === isTavernParty) return;
    this.lastTavernEveningState = isTavernParty;
    const tavernMap = this.interiorMaps.get('interior_tavern');
    if (tavernMap) {
      tavernMap.syncTavernEveningGuests(isTavernParty);
    }
  }

  private maybeUnlockEventCard(
    preferredChapters: number[],
    chance = 1,
    suppressLoreModal = false
  ): number | null {
    if (chance < 1 && Math.random() > chance) return null;
    const lockedNonReserved = LEGEND_CARDS_CATALOG.filter(
      (c) => !this.cards.isUnlocked(c.id) && !RESERVED_EXCLUSIVE_CARD_IDS.has(c.id)
    );
    if (lockedNonReserved.length === 0) return null;
    const chapterSet = new Set(preferredChapters);
    const preferred = lockedNonReserved.filter((c) => chapterSet.has(c.chapter));
    const pool = preferred.length > 0 ? preferred : lockedNonReserved;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (!picked) return null;
    this.collectCardPickup(picked.id, this.player.x, this.player.y - 24, suppressLoreModal);
    const lang = this.i18n.getLanguage();
    this.pushToast(
      lang === 'pt-BR'
        ? `🃏 Nova Carta Conquistada! #${picked.id} ${picked.names['pt-BR']}`
        : `🃏 New Card Earned! #${picked.id} ${picked.names.en}`,
      'reward'
    );
    return picked.id;
  }

  private collectCardPickup(
    cardId: number,
    x: number,
    y: number,
    suppressLoreModal = false
  ): void {
    const prevCount = this.cards.getCount().unlocked;
    const prevBonuses = getCardMilestoneBonuses(prevCount);
    const unlocked = this.cards.unlockCard(cardId);
    if (!unlocked) return;

    this.characterStats.addAttribute('wisdom', 1);
    this.farming.spawnBurst(x, y, '#3FE0A0', '#D9B45B', 16);
    this.playCardDiscoveryChime();

    if (!suppressLoreModal) {
      this.cardLoreModalId = unlocked.id;
    }
    this.albumSelectedIndex = unlocked.id - 1;
    const newCount = this.cards.getCount().unlocked;
    const nextBonuses = getCardMilestoneBonuses(newCount);
    const energyDelta = Math.max(0, nextBonuses.maxEnergyBonus - prevBonuses.maxEnergyBonus);
    if (energyDelta > 0) {
      this.farming.maxEnergy += energyDelta;
      this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + energyDelta);
    }
    const hitMilestone = CARD_MILESTONES.find((m) => m.threshold === newCount);
    if (hitMilestone) {
      const lang = this.i18n.getLanguage();
      this.pushToast(
        lang === 'pt-BR'
          ? `🃏 Marco das Cartas (${newCount}/100): ${hitMilestone.rewards['pt-BR']}!`
          : `🃏 Card Milestone (${newCount}/100): ${hitMilestone.rewards.en}!`,
        'reward'
      );
    }
    if (newCount >= 12) {
      this.evaluateAllAchievements();
      if (!this.eternalPactUnlocked) {
        this.eternalPactUnlocked = true;
        this.farming.addItemToInventory('seed_eternal_pact_flower', 3);
        this.pushToast(this.i18n.t('all12CardsCompleteToast'), 'reward');
      }
    }
    this.emitSnapshot(true);
  }

  // ================= MAIN LOOP =================

  private resolveAdaptiveMusicTheme(phase: string): MusicThemeId {
    if (this.gameState !== 'PLAYING') return 'title';
    if (this.currentMap === 'interior_tavern' || this.currentMap === 'interior_arcade') {
      return 'tavern';
    }
    if (this.currentMap === 'interior_greenhouse') return 'farm_day';
    if (this.currentMap === 'interior_barn') {
      return phase === 'night' || phase === 'twilight' ? 'night_mines' : 'farm_day';
    }
    if (isInteriorMap(this.currentMap)) {
      return this.currentMap === 'house' ? 'farm_day' : 'town_church';
    }
    if (
      this.currentMap === 'mines' ||
      this.currentMap === 'catacombs' ||
      this.currentMap === 'woods' ||
      this.currentMap === 'graveyard' ||
      this.currentMap === 'sewers' ||
      phase === 'night' ||
      phase === 'twilight'
    ) {
      return 'night_mines';
    }
    if (
      this.currentMap === 'square' ||
      this.currentMap === 'church' ||
      this.currentMap === 'gym' ||
      this.currentMap === 'beach' ||
      this.currentMap === 'quarry'
    ) {
      return 'town_church';
    }
    return 'farm_day';
  }

  private tick(dt: number): void {
    this.elapsedTime += dt;
    const input = this.input.update(dt);

    if (
      Math.abs(input.moveX) > 0.12 ||
      Math.abs(input.moveY) > 0.12 ||
      Object.values(input.justPressed).some(Boolean)
    ) {
      this.audio.unlock();
    }

    if (input.justPressed.toggleSafeArea) {
      this.toggleSafeArea();
    }
    // During gameplay, Xbox [View] opens the World Map; keyboard [L] still toggles language everywhere
    if (
      input.justPressed.toggleLanguage &&
      this.gameState !== 'STUDIO_SPLASH' &&
      (this.gameState !== 'PLAYING' || input.activeMode === 'keyboard')
    ) {
      this.toggleLanguage();
    }
    if (input.justPressed.debugAddAffinity && this.showSafeArea && this.gameState === 'PLAYING') {
      this.debugBoostNearestNpcAffinity();
    }
    if (input.justPressed.debugAddSkillXp && this.showSafeArea && this.gameState === 'PLAYING') {
      this.debugAddSkillXp();
    }

    this.achievements.update(dt);

    if (this.recentCardBannerTimer > 0) {
      this.recentCardBannerTimer -= dt;
      if (this.recentCardBannerTimer <= 0) {
        this.recentCardBannerId = null;
      }
    }

    if (this.energyWarningTimer > 0) {
      this.energyWarningTimer = Math.max(0, this.energyWarningTimer - dt);
    }
    if (this.attackCooldown > 0) {
      this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    }

    for (let i = this.toasts.length - 1; i >= 0; i--) {
      this.toasts[i].timer -= dt;
      if (this.toasts[i].timer <= 0) {
        this.toasts.splice(i, 1);
      }
    }

    // Phase 3D: Update boat wake foam, golden fireworks & project celebration banner
    for (let i = this.boatWakeParticles.length - 1; i >= 0; i--) {
      this.boatWakeParticles[i].life -= dt;
      this.boatWakeParticles[i].radius += dt * 7;
      if (this.boatWakeParticles[i].life <= 0) {
        this.boatWakeParticles.splice(i, 1);
      }
    }
    for (let i = this.celebrationFireworks.length - 1; i >= 0; i--) {
      const fw = this.celebrationFireworks[i];
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
      fw.vy += 42 * dt;
      fw.life -= dt;
      if (fw.life <= 0) {
        this.celebrationFireworks.splice(i, 1);
      }
    }
    if (this.celebrationBanner) {
      this.celebrationBanner.timer -= dt;
      if (this.celebrationBanner.timer <= 0) {
        this.celebrationBanner = null;
      }
    }

    if (this.gameState === 'STUDIO_SPLASH') {
      // Forklabs studio splash handles its own 60fps fade animation & skip input
    } else if (this.gameState === 'TITLE_MENU') {
      if (this.fadeAlpha > 0) {
        this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * 1.45);
      }
      this.updateTitleMenu(input);
    } else if (this.gameState === 'CHARACTER_CREATOR') {
      this.updateCharacterCreator(input);
    } else if (this.gameState === 'INTRO_CUTSCENE' || this.activeCutsceneMode !== null) {
      // Full-screen cinematic cutscene handles its own Keyboard + Xbox Gamepad input
    } else if (this.pauseOpen) {
      this.updatePauseModal(input);
    } else if (this.sleepFadePhase !== 'none') {
      this.updateSleepTransition(dt, input);
    } else if (this.mapFadePhase !== 'none') {
      this.updateMapTransition(dt);
    } else if (this.fishing.isActive()) {
      this.updateFishing(dt, input);
    } else if (this.elevatorModalOpen) {
      this.updateElevatorModal(input);
    } else if (this.characterStats.getPendingProfessionSkill() !== null) {
      this.updateProfessionModal(input);
    } else if (this.dialogue.isActive()) {
      this.updateDialogue(dt, input);
    } else if (this.cardLoreModalId !== null) {
      this.updateCardLoreModal(input);
    } else if (this.sleepPromptOpen) {
      this.updateSleepPrompt(input);
    } else if (this.shopOpen) {
      this.updateShopModal(input);
    } else if (this.craftingOpenStation !== null) {
      this.updateCraftingModal(input);
    } else if (this.civicBoardOpen) {
      this.updateCivicBoardModal(input);
    } else if (this.npcActionMenu !== null) {
      this.updateNpcActionMenu(input);
    } else if (this.chestOpen) {
      this.updateHouseChestModal(input);
    } else if (this.cookingOpen) {
      this.updateFireplaceCookingModal(input);
    } else if (this.salonOpen) {
      if (input.justPressed.cancel || input.justPressed.start) {
        this.closeSalon();
      }
    } else if (this.activeMinigame !== null) {
      // Minigame modals handle their own Gamepad + Keyboard controls cleanly
    } else if (this.worldMapOpen) {
      if (
        input.justPressed.cancel ||
        input.justPressed.toggleWorldMap ||
        input.justPressed.start
      ) {
        this.closeWorldMap();
      }
    } else if (this.calendarOpen) {
      if (
        input.justPressed.cancel ||
        input.justPressed.toggleCalendar ||
        input.justPressed.start
      ) {
        this.closeCalendar();
      }
    } else if (this.golemModalMode !== null) {
      if (input.justPressed.cancel || input.justPressed.start) {
        this.closeGolemModal();
      }
    } else if (this.activePlacedMachineId !== null) {
      if (input.justPressed.cancel || input.justPressed.start) {
        this.closePlacedMachineModal();
      }
    } else if (this.blueprintsModalOpen) {
      if (input.justPressed.cancel || input.justPressed.start) {
        this.closeBlueprintsModal();
      }
    } else if (this.museumModalOpen) {
      if (input.justPressed.cancel || input.justPressed.start) {
        this.closeMuseumModal();
      }
    } else if (this.houseWardrobeOpen) {
      if (input.justPressed.cancel || input.justPressed.start) {
        this.closeHouseWardrobe();
      }
    } else if (this.houseTvOpen) {
      if (input.justPressed.cancel || input.justPressed.start) {
        this.closeHouseTv();
      }
    } else if (this.shippingBoxOpen) {
      if (input.justPressed.cancel || input.justPressed.start) {
        this.closeShippingBox();
      }
    } else if (this.ledgerOpen) {
      this.updateLedger(input);
    } else {
      this.updatePlaying(dt, input);
    }

    const worldFrozen = this.gameState !== 'PLAYING' || this.isAnyModalBlocking();
    // Phase 3C: Real-time countdown & gentle Energy Regeneration for active Cooked Food Buffs
    if (!worldFrozen && this.activeFoodBuffs.length > 0) {
      let regenActive = false;
      for (let i = this.activeFoodBuffs.length - 1; i >= 0; i--) {
        const b = this.activeFoodBuffs[i];
        if (b.id === 'energy_regen') regenActive = true;
        if (!b.untilSleep) {
          b.remainingSec -= dt;
          if (b.remainingSec <= 0) {
            this.activeFoodBuffs.splice(i, 1);
          }
        }
      }
      if (regenActive && this.farming.energy < this.farming.maxEnergy) {
        this.foodEnergyRegenAccum += dt;
        if (this.foodEnergyRegenAccum >= 6) {
          this.foodEnergyRegenAccum -= 6;
          this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + 2);
          this.farming.spawnFloatingText(this.player.x, this.player.y - 40, '+2 ⚡', '#3FE0A0');
        }
      } else {
        this.foodEnergyRegenAccum = 0;
      }
    }
    // Act 3 — Lar Verdadeiro: Special evening porch reflection cutscene at dusk on the Farm
    if (
      !worldFrozen &&
      this.currentMap === 'farm' &&
      this.storyAct === 3 &&
      !this.act3PorchSceneSeen
    ) {
      const timeNow = this.timeManager.getSnapshot();
      const porch = this.farmMap.houseDoorZone;
      if (porch) {
        const distToPorch = Math.hypot(this.player.x - porch.x, this.player.y - (porch.y + 18));
        if (timeNow.minutes >= 17 * 60 && distToPorch <= 115) {
          this.activeCutsceneMode = 'act3_porch';
          this.playCutsceneSlideCue(0);
          this.emitSnapshot(true);
        }
      }
    }
    if (this.constructionQueue.length > 0) {
      const workHoursNow = this.timeManager.getMinutes() < 20 * 60;
      if (workHoursNow !== this.lastMarcosWorkHours) {
        this.syncAllConstructionSites();
      }
    }
    this.farming.updateEffects(dt);
    this.map.updatePropShakes(dt);
    const curMinutes = this.timeManager.getMinutes();
    const curWeekday = this.timeManager.getWeekdayIndex();
    const curWeather = this.timeManager.getWeather();
    if (!isInteriorMap(this.currentMap)) {
      this.map.syncOutdoorNpcsWalkHome(curMinutes, curWeekday, curWeather, false);
      this.map.syncCitizensNightWalkHome(curMinutes, curWeather, false);
    }
    if (this.currentMap === 'graveyard') {
      this.graveyardMap.syncGraveyardSpirits(curMinutes, dt);
    }
    this.map.updateNpcs(
      dt,
      this.player.x,
      this.player.y,
      this.currentMap,
      worldFrozen,
      (npcId, targetInterior) => this.handleNpcEnteredDoor(npcId, targetInterior)
    );
    const shelterWildlife =
      curWeather === 'rain' || curWeather === 'storm' || curMinutes >= 20 * 60;
    this.map.updateAnimals(dt, worldFrozen, shelterWildlife);
    if (this.hostilePlayerInvulnTimer > 0) {
      this.hostilePlayerInvulnTimer = Math.max(0, this.hostilePlayerInvulnTimer - dt);
    }
    if (this.map.hostiles.length > 0) {
      const hTick = this.map.updateHostiles(dt, this.player.x, this.player.y, worldFrozen);
      if (hTick.playerHit && !worldFrozen && this.hostilePlayerInvulnTimer <= 0) {
        const defBonus = this.getEquipmentBonuses().defense;
        const foodDefMult = 1 - this.getFoodBuffPct('defense') / 100;
        const dmg = Math.max(3, Math.round((hTick.damage - Math.round(defBonus * 0.45)) * foodDefMult));
        this.mines.hp = Math.max(0, this.mines.hp - dmg);
        this.wearEquippedDefenseGear(1);
        this.hostilePlayerInvulnTimer = 0.9;
        const safeKb = this.map.applySafeKnockback(
          this.player.x,
          this.player.y,
          hTick.knockX,
          hTick.knockY,
          isInteriorMap(this.currentMap)
        );
        this.player.x = safeKb.x;
        this.player.y = safeKb.y;
        this.farming.spawnFloatingText(this.player.x, this.player.y - 38, `-${dmg} HP`, '#9E2A2B');
        this.farming.spawnBurst(this.player.x, this.player.y - 12, '#9E2A2B', '#EFE4CE', 8);
        this.audio.playPlayerDamage();
        if (this.mines.hp <= 0) {
          const lang = this.i18n.getLanguage();
          const areaLabel =
            this.currentMap === 'catacombs'
              ? lang === 'pt-BR'
                ? 'nas Catacumbas Antigas'
                : 'in the Ancient Catacombs'
              : this.currentMap === 'graveyard'
              ? lang === 'pt-BR'
                ? 'no Cemitério de Cinzaverde'
                : 'in the Cinzaverde Graveyard'
              : lang === 'pt-BR'
              ? 'no Pântano da Bruma'
              : 'in the Mist Swamp';
          this.triggerClinicFaint('hp', areaLabel);
        }
      }
    }
    if (this.currentMap !== 'mines' && this.mines.activeSlash && this.mines.activeSlash.timer > 0) {
      this.mines.activeSlash.timer = Math.max(0, this.mines.activeSlash.timer - dt);
      if (this.mines.activeSlash.timer <= 0) {
        this.mines.activeSlash = null;
      }
    }
    if (this.map.worldArrows.length > 0 && !worldFrozen) {
      const arrowHits = this.map.updateWorldArrows(dt);
      const animalArrowHits = this.map.checkWorldArrowAnimalHits();
      if (animalArrowHits.length > 0) {
        this.audio.playSword(true, false);
        this.processAnimalHuntingHits(animalArrowHits, false);
      }
      if (arrowHits.length > 0) {
        const lang = this.i18n.getLanguage();
        for (const hit of arrowHits) {
          const h = hit.hostile;
          this.farming.spawnBurst(h.x, h.y - 14, '#3FE0A0', '#B8FFE5', hit.defeated ? 16 : 9);
          this.farming.spawnFloatingText(h.x, h.y - 34, `-${hit.damage}`, '#3FE0A0');
          this.audio.playSword(true, hit.defeated);
          if (hit.defeated) {
            const goldGain =
              h.kind === 'espectro' ? 40 : h.kind === 'graveyard_spirit' ? 35 : 32;
            this.farming.gold += goldGain;
            this.farming.dailyGoldEarned += goldGain;
            this.grantSkillXp('combat', h.kind === 'graveyard_spirit' ? 30 : 28);
            this.farming.spawnFloatingText(h.x, h.y - 48, `+${goldGain}g`, '#D9B45B');
            let dropText = '';
            const dropChance = h.kind === 'graveyard_spirit' ? 0.78 : 0.45;
            if (Math.random() < dropChance) {
              const dropId: ItemId =
                h.kind === 'graveyard_spirit'
                  ? 'mist_essence'
                  : h.kind === 'espectro'
                  ? Math.random() < 0.55
                    ? 'ancient_relic'
                    : 'emerald_crystal'
                  : 'forage_swamp_mushroom';
              if (this.farming.addItemToInventory(dropId, 1)) {
                dropText = ` · +1 ${ITEM_CATALOG[dropId].names[lang]}`;
              }
            }
            const killIcon = hit.kind === 'mist_bolt' ? '✨' : '🏹';
            this.pushToast(
              lang === 'pt-BR'
                ? `${killIcon} ${h.names['pt-BR']} abatido! +${goldGain} Ouro${dropText}`
                : `${killIcon} ${h.names.en} felled! +${goldGain} Gold${dropText}`,
              'reward'
            );
            this.audio.playCoins();
          }
        }
        this.emitSnapshot(true);
      }
    }
    this.map.updateCitizens(dt, this.player.x, this.player.y, worldFrozen, curWeather, curMinutes);
    if (this.currentMap === 'farm' && !worldFrozen && this.automation.golems.length > 0) {
      const gTick = this.automation.updateGolems(dt, this.farmMap, this.farming, (itemId, qty) =>
        this.farming.addItemToChestOrInventory(itemId, qty)
      );
      for (const w of gTick.wateredTiles) {
        this.farming.spawnBurst(w.x, w.y, '#6EC6E6', '#A6FFE0', 6);
      }
      for (const h of gTick.harvestedItems) {
        this.farming.spawnBurst(h.x, h.y, '#D9B45B', '#3FE0A0', 8);
      }
      for (const c of gTick.collectedAnimalItems) {
        this.farming.spawnBurst(c.x, c.y, '#E8A849', '#FFF0B8', 8);
      }
      for (const leaf of gTick.leafTrails) {
        this.farming.spawnBurst(leaf.x, leaf.y, '#3FE0A0', '#6EA057', 2);
      }
    }
    this.renderer.updateCamera(this.gameState, this.player, this.map, this.elapsedTime, dt);

    const timeSnap = this.timeManager.getSnapshot();
    this.syncTavernEveningRoutine(timeSnap.minutes, timeSnap.weekdayIndex);
    this.syncEvangelicalChurchRoutine(timeSnap.minutes, timeSnap.weekdayIndex);
    this.syncValdirDailyRoutine(timeSnap.minutes, timeSnap.weather);
    this.syncSamuelArcadeRoutine(timeSnap.minutes);
    this.syncSecretCultLateNightRoutine(timeSnap.minutes, timeSnap.day);
    this.refreshFamilyBedroomLocksIfInside();
    if (this.gameState === 'PLAYING') {
      this.updateValdirTantrumAndBubbles(dt, worldFrozen);
    }
    if (this.gameState === 'PLAYING' && !worldFrozen) {
      this.updateAmbientApparitions(dt, timeSnap.minutes, timeSnap.totalDaysElapsed);
    }
    this.audio.setTheme(this.resolveAdaptiveMusicTheme(timeSnap.phase));
    const isSheltered =
      isInteriorMap(this.currentMap) ||
      this.currentMap === 'mines' ||
      this.currentMap === 'catacombs';
    this.audio.setWeatherAmbience(
      this.gameState === 'PLAYING' ? timeSnap.weather : 'sunny',
      isSheltered,
      timeSnap.season === 'winter'
    );
    if (
      this.gameState === 'PLAYING' &&
      timeSnap.weather === 'storm' &&
      timeSnap.season !== 'winter' &&
      !isSheltered
    ) {
      this.thunderTimer -= dt;
      if (this.thunderTimer <= 0) {
        this.audio.playThunderRumble();
        this.thunderTimer = 15 + Math.random() * 11;
      }
    }
    this.audio.update(dt);
    const fogMultiplier =
      this.gameState !== 'PLAYING' ? 1.35 : this.timeManager.getFogMultiplier();

    const canShowWorldPrompts =
      this.gameState === 'PLAYING' && !this.isAnyModalBlocking() && !this.radialOpen;
    const isXbox = this.input.state.activeMode === 'gamepad';

    const nearNpc =
      canShowWorldPrompts && this.nearNpcId
        ? this.map.npcs.find(
            (n) =>
              n.id === this.nearNpcId &&
              n.mapId === this.currentMap &&
              n.routineState !== 'walkingToDoor'
          ) ?? null
        : null;
    const giftItemId = this.getEquippedGiftableItem();
    const nearNpcIntroDone = nearNpc
      ? nearNpc.npcId === 'gideon'
        ? this.prologueCompleted
        : nearNpc.npcId === 'bartolomeu' || nearNpc.npcId === 'clara'
        ? this.scene02Completed
        : true
      : false;
    const nearNpcPrompt = nearNpc
      ? {
          x: nearNpc.x,
          y: nearNpc.y,
          text:
            giftItemId && nearNpcIntroDone
              ? `${isXbox ? '[A]' : '[E]'} ${this.i18n.t(nearNpc.nameKey)} · [X] ${this.i18n.t('npcActionGiveGift')}`
              : `${isXbox ? '[A]' : '[E]'} ${this.i18n.t(nearNpc.nameKey)}`,
        }
      : null;

    const nearPickup = canShowWorldPrompts
      ? this.cards.getNearestPickup(
          this.currentMap,
          this.player.x,
          this.player.y,
          timeSnap.nightCardWindow,
          this.timeManager.isEveningCardWindow(),
          timeSnap.season
        )
      : null;
    const pickupPrompt = nearPickup
      ? {
          x: nearPickup.x,
          y: nearPickup.y,
          text: isXbox
            ? this.i18n.t('pickupCardPromptXbox')
            : this.i18n.t('pickupCardPromptKeyboard'),
        }
      : null;

    let worldPrompt: { x: number; y: number; text: string } | null = null;
    if (canShowWorldPrompts && !nearPickup) {
      const nearStation = this.map.getNearestCraftingStation(this.player.x, this.player.y);
      const nearShop = this.map.getNearestShopZone(this.player.x, this.player.y);
      const nearGym = this.map.getNearestGymZone(this.player.x, this.player.y);
      const nearDoor = this.map.getNearestDoor(this.player.x, this.player.y);
      const nearBlockade = this.map.getNearestExpansionBlockade(
        this.player.x,
        this.player.y,
        this.unlockedExpansions
      );
      if (this.boatState.mounted) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.boatState.x,
          y: this.boatState.y - 34,
          text: isXbox
            ? lang === 'pt-BR'
              ? '[A] Desembarcar · [X] Pescar (+25%)'
              : '[A] Disembark · [X] Fish (+25%)'
            : lang === 'pt-BR'
            ? '[E] Desembarcar · [Espaço] Pescar (+25%)'
            : '[E] Disembark · [Space] Fish (+25%)',
        };
      } else if (
        this.currentMap === 'waterfall' &&
        !this.waterfallChestOpened &&
        this.map.waterfallChestZone &&
        Math.hypot(
          this.player.x - this.map.waterfallChestZone.x,
          this.player.y - this.map.waterfallChestZone.y
        ) <= this.map.waterfallChestZone.radius + 14
      ) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.waterfallChestZone.x,
          y: this.map.waterfallChestZone.y - 26,
          text: isXbox
            ? lang === 'pt-BR'
              ? '[A] Abrir Baú Secreto da Cachoeira'
              : '[A] Open Hidden Waterfall Chest'
            : lang === 'pt-BR'
            ? '[E] Abrir Baú Secreto da Cachoeira'
            : '[E] Open Hidden Waterfall Chest',
        };
      } else if (
        (this.boatState.unlocked ||
          this.builtBlueprints.has('shipyard') ||
          this.completedValleyProjects.has('shipyard_river')) &&
        this.boatState.mapId === this.currentMap &&
        Math.hypot(this.player.x - this.boatState.x, this.player.y - this.boatState.y) <= 76
      ) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.boatState.x,
          y: this.boatState.y - 28,
          text: isXbox
            ? lang === 'pt-BR'
              ? '[A] Embarcar no Barco'
              : '[A] Board River Boat'
            : lang === 'pt-BR'
            ? '[E] Embarcar no Barco'
            : '[E] Board River Boat',
        };
      } else if (
        this.map.boatPiers.some(
          (p) => Math.hypot(this.player.x - p.x, this.player.y - p.y) <= 64
        )
      ) {
        const pier = this.map.boatPiers.find(
          (p) => Math.hypot(this.player.x - p.x, this.player.y - p.y) <= 64
        )!;
        const lang = this.i18n.getLanguage();
        const unlocked =
          this.boatState.unlocked ||
          this.builtBlueprints.has('shipyard') ||
          this.completedValleyProjects.has('shipyard_river');
        worldPrompt = {
          x: pier.x,
          y: pier.y - 28,
          text: unlocked
            ? isXbox
              ? lang === 'pt-BR'
                ? '[A] Embarcar no Barco'
                : '[A] Board River Boat'
              : lang === 'pt-BR'
              ? '[E] Embarcar no Barco'
              : '[E] Board River Boat'
            : lang === 'pt-BR'
            ? 'Cais (Restaure o Estaleiro do Rio)'
            : 'Pier (Restore River Shipyard)',
        };
      } else if (
        this.currentMap === 'interior_gym' &&
        this.map.danceMatZone &&
        Math.hypot(
          this.player.x - this.map.danceMatZone.x,
          this.player.y - this.map.danceMatZone.y
        ) <= this.map.danceMatZone.radius
      ) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.danceMatZone.x,
          y: this.map.danceMatZone.y - 26,
          text: `${isXbox ? '[A]' : '[E]'} ${
            lang === 'pt-BR'
              ? 'Tapete de Dança — Aula com Camila'
              : 'Dance Mat — Class with Camila'
          }`,
        };
      } else if (
        this.currentMap === 'interior_gym' &&
        this.map.armWrestleZone &&
        Math.hypot(
          this.player.x - this.map.armWrestleZone.x,
          this.player.y - this.map.armWrestleZone.y
        ) <= this.map.armWrestleZone.radius
      ) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.armWrestleZone.x,
          y: this.map.armWrestleZone.y - 30,
          text: `${isXbox ? '[A]' : '[E]'} ${
            lang === 'pt-BR'
              ? 'Mesa de Queda de Braço — Mestre Bruto'
              : 'Arm-Wrestling Table — Master Bruto'
          }`,
        };
      } else if (this.map.bakeryCounterZone && this.isNearBakeryCounter()) {
        worldPrompt = {
          x: this.map.bakeryCounterZone.x,
          y: this.map.bakeryCounterZone.y - 30,
          text: isXbox
            ? this.i18n.t('bakeryCounterPromptXbox')
            : this.i18n.t('bakeryCounterPromptKeyboard'),
        };
      } else if (nearShop) {
        let shopPrompt: string;
        if (nearShop.shopId === 'general') {
          shopPrompt = isXbox
            ? this.i18n.t('shopGeneralPromptXbox')
            : this.i18n.t('shopGeneralPromptKeyboard');
        } else if (nearShop.shopId === 'furniture') {
          shopPrompt = isXbox
            ? this.i18n.t('shopFurniturePromptXbox')
            : this.i18n.t('shopFurniturePromptKeyboard');
        } else if (nearShop.shopId === 'tailor') {
          shopPrompt = isXbox
            ? this.i18n.t('shopTailorPromptXbox')
            : this.i18n.t('shopTailorPromptKeyboard');
        } else if (nearShop.shopId === 'forge') {
          shopPrompt = isXbox
            ? this.i18n.t('shopForgePromptXbox')
            : this.i18n.t('shopForgePromptKeyboard');
        } else if (nearShop.shopId === 'pets') {
          const lang = this.i18n.getLanguage();
          shopPrompt = `${isXbox ? '[A]' : '[E]'} ${
            lang === 'pt-BR' ? 'Loja de Pets' : 'Pet Shop'
          }`;
        } else if (nearShop.shopId === 'gym') {
          shopPrompt = isXbox
            ? this.i18n.t('gymShopPromptXbox')
            : this.i18n.t('gymShopPromptKeyboard');
        } else {
          shopPrompt = isXbox
            ? this.i18n.t('shopBeachPromptXbox')
            : this.i18n.t('shopBeachPromptKeyboard');
        }
        worldPrompt = {
          x: nearShop.x,
          y: nearShop.y - 36,
          text: shopPrompt,
        };
      } else if (nearBlockade) {
        const bText =
          nearBlockade.key === 'capitalBridge'
            ? isXbox
              ? this.i18n.t('blockadeBridgePromptXbox')
              : this.i18n.t('blockadeBridgePromptKeyboard')
            : nearBlockade.key === 'sanctuaryGate'
            ? isXbox
              ? this.i18n.t('blockadeGatePromptXbox')
              : this.i18n.t('blockadeGatePromptKeyboard')
            : isXbox
            ? this.i18n.t('blockadeBoatPromptXbox')
            : this.i18n.t('blockadeBoatPromptKeyboard');
        worldPrompt = {
          x: nearBlockade.x,
          y: nearBlockade.y - 38,
          text: bText,
        };
      } else if (nearGym) {
        let gymPrompt: string;
        if (nearGym.activityId === 'weights') {
          gymPrompt = isXbox
            ? this.i18n.t('gymWeightsPromptXbox')
            : this.i18n.t('gymWeightsPromptKeyboard');
        } else if (nearGym.activityId === 'bench_press') {
          gymPrompt = isXbox
            ? this.i18n.t('gymBenchPressPromptXbox')
            : this.i18n.t('gymBenchPressPromptKeyboard');
        } else if (nearGym.activityId === 'punching_bag') {
          gymPrompt = isXbox
            ? this.i18n.t('gymPunchingBagPromptXbox')
            : this.i18n.t('gymPunchingBagPromptKeyboard');
        } else if (nearGym.activityId === 'mirror') {
          gymPrompt = isXbox
            ? this.i18n.t('gymMirrorPromptXbox')
            : this.i18n.t('gymMirrorPromptKeyboard');
        } else {
          gymPrompt = isXbox
            ? this.i18n.t('gymRopesPromptXbox')
            : this.i18n.t('gymRopesPromptKeyboard');
        }
        worldPrompt = {
          x: nearGym.x,
          y: nearGym.y - 38,
          text: gymPrompt,
        };
      } else if (this.map.chapelLecternZone && this.isNearChapelLectern()) {
        worldPrompt = {
          x: this.map.chapelLecternZone.x,
          y: this.map.chapelLecternZone.y - 32,
          text: isXbox
            ? this.i18n.t('churchLecternPromptXbox')
            : this.i18n.t('churchLecternPromptKeyboard'),
        };
      } else if (this.map.bedZone && this.isNearBed()) {
        worldPrompt = {
          x: this.map.bedZone.x - 16,
          y: this.map.bedZone.y - 38,
          text: isXbox
            ? this.i18n.t('sleepBedPromptXbox')
            : this.i18n.t('sleepBedPromptKeyboard'),
        };
      } else if (this.map.getNearestChestZone(this.player.x, this.player.y)) {
        const chest = this.map.getNearestChestZone(this.player.x, this.player.y)!;
        worldPrompt = {
          x: chest.x,
          y: chest.y - 30,
          text: isXbox
            ? this.i18n.t('houseChestPromptXbox')
            : this.i18n.t('houseChestPromptKeyboard'),
        };
      } else if (this.map.wardrobeZone && this.isNearHouseWardrobe()) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.wardrobeZone.x,
          y: this.map.wardrobeZone.y - 42,
          text: isXbox
            ? lang === 'pt-BR'
              ? '[A] Abrir Guarda-Roupa'
              : '[A] Open Wardrobe'
            : lang === 'pt-BR'
            ? '[E] Abrir Guarda-Roupa'
            : '[E] Open Wardrobe',
        };
      } else if (this.map.tvZone && this.isNearHouseTv()) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.tvZone.x,
          y: this.map.tvZone.y - 36,
          text: isXbox
            ? lang === 'pt-BR'
              ? '[A] Assistir TV'
              : '[A] Watch TV'
            : lang === 'pt-BR'
            ? '[E] Assistir TV'
            : '[E] Watch TV',
        };
      } else if ((this.map.kitchenStoveZone || this.map.fireplaceZone) && this.isNearFireplace()) {
        const cookZone = (this.map.kitchenStoveZone ?? this.map.fireplaceZone)!;
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: cookZone.x,
          y: cookZone.y - 38,
          text: this.map.kitchenStoveZone
            ? isXbox
              ? lang === 'pt-BR'
                ? '[A] Cozinhar (Fogão)'
                : '[A] Cook (Stove)'
              : lang === 'pt-BR'
              ? '[E] Cozinhar'
              : '[E] Cook'
            : isXbox
            ? this.i18n.t('fireplacePromptXbox')
            : this.i18n.t('fireplacePromptKeyboard'),
        };
      } else if (this.map.plushieShelfZone && this.isNearPlushieShelf()) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.plushieShelfZone.x,
          y: this.map.plushieShelfZone.y - 36,
          text: isXbox
            ? lang === 'pt-BR'
              ? `[A] Prateleira de Pelúcias (${this.unlockedPlushieIds.size}/20)`
              : `[A] Plushie Shelf (${this.unlockedPlushieIds.size}/20)`
            : lang === 'pt-BR'
            ? `[E] Prateleira de Pelúcias (${this.unlockedPlushieIds.size}/20)`
            : `[E] Plushie Shelf (${this.unlockedPlushieIds.size}/20)`,
        };
      } else if (this.map.nurseryCribZone && this.isNearNurseryCrib()) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.nurseryCribZone.x,
          y: this.map.nurseryCribZone.y - 34,
          text: this.relationships.hasChild
            ? isXbox
              ? lang === 'pt-BR'
                ? '[A] Ninar Bebê ♥'
                : '[A] Rock Baby ♥'
              : lang === 'pt-BR'
              ? '[E] Ninar Bebê ♥'
              : '[E] Rock Baby ♥'
            : isXbox
            ? lang === 'pt-BR'
              ? '[A] Berçário'
              : '[A] Nursery'
            : lang === 'pt-BR'
            ? '[E] Berçário'
            : '[E] Nursery',
        };
      } else if (this.map.museumCounterZone && this.isNearMuseumCounter()) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.museumCounterZone.x,
          y: this.map.museumCounterZone.y - 36,
          text: isXbox
            ? lang === 'pt-BR'
              ? `[A] Doar ao Museu (${this.museumDonatedIds.size}/9)`
              : `[A] Donate to Museum (${this.museumDonatedIds.size}/9)`
            : lang === 'pt-BR'
            ? `[E] Doar ao Museu (${this.museumDonatedIds.size}/9)`
            : `[E] Donate to Museum (${this.museumDonatedIds.size}/9)`,
        };
      } else if (this.map.noticeBoardZone && this.isNearNoticeBoard()) {
        worldPrompt = {
          x: this.map.noticeBoardZone.x,
          y: this.map.noticeBoardZone.y - 34,
          text: isXbox
            ? this.i18n.t('noticeBoardPromptXbox')
            : this.i18n.t('noticeBoardPromptKeyboard'),
        };
      } else if (nearStation) {
        const stSnap = this.crafting.getStationSnapshot(nearStation.stationId);
        let text: string;
        if (stSnap.status === 'ready') {
          text = isXbox
            ? this.i18n.t('stationCollectPromptXbox')
            : this.i18n.t('stationCollectPromptKeyboard');
        } else if (nearStation.stationId === 'mill') {
          text = isXbox
            ? this.i18n.t('stationPromptMillXbox')
            : this.i18n.t('stationPromptMillKeyboard');
        } else if (nearStation.stationId === 'oven') {
          text = isXbox
            ? this.i18n.t('stationPromptOvenXbox')
            : this.i18n.t('stationPromptOvenKeyboard');
        } else if (nearStation.stationId === 'furnace') {
          text = isXbox
            ? this.i18n.t('stationPromptFurnaceXbox')
            : this.i18n.t('stationPromptFurnaceKeyboard');
        } else {
          text = isXbox
            ? this.i18n.t('stationPromptAlchemyXbox')
            : this.i18n.t('stationPromptAlchemyKeyboard');
        }
        worldPrompt = {
          x: nearStation.x,
          y: nearStation.y - 34,
          text,
        };
      } else if (this.map.beehiveZone && this.isNearBeehive()) {
        const ready = this.beehiveDaysElapsed >= 2;
        worldPrompt = {
          x: this.map.beehiveZone.x,
          y: this.map.beehiveZone.y - 34,
          text: ready
            ? isXbox
              ? this.i18n.t('beehiveCollectPromptXbox')
              : this.i18n.t('beehiveCollectPromptKeyboard')
            : isXbox
            ? this.i18n.t('beehiveStatusPromptXbox')
            : this.i18n.t('beehiveStatusPromptKeyboard'),
        };
      } else if (this.map.shippingBoxZone && this.isNearShippingBox()) {
        worldPrompt = {
          x: this.map.shippingBoxZone.x,
          y: this.map.shippingBoxZone.y - 24,
          text: isXbox
            ? this.i18n.t('shippingBoxPromptXbox')
            : this.i18n.t('shippingBoxPromptKeyboard'),
        };
      } else if (nearDoor) {
        const lang = this.i18n.getLanguage();
        const hoursStatus = isInteriorOpenAt(
          nearDoor.targetMap,
          this.timeManager.getMinutes(),
          lang,
          this.timeManager.getWeekdayIndex(),
          this.timeManager.getWeather()
        );
        const prefix = isXbox
          ? this.i18n.t('enterDoorPrefixXbox')
          : this.i18n.t('enterDoorPrefixKeyboard');
        let doorPromptText = hoursStatus.open
          ? `${prefix} ${nearDoor.names[lang]}`
          : `🔒 ${nearDoor.names[lang]} · ${hoursStatus.closedText}`;
        if (hoursStatus.open && isFamilyInterior(nearDoor.targetMap)) {
          const famMeta = FAMILY_HOUSES_METADATA[nearDoor.targetMap];
          if (famMeta) {
            const bestHearts = Math.max(
              ...famMeta.residentIds.map((rid) => this.relationships.getHearts(rid))
            );
            if (bestHearts < famMeta.requiredEntryHearts) {
              doorPromptText = `🔒 ${nearDoor.names[lang]} · ${famMeta.requiredEntryHearts}♥`;
            }
          }
        }
        worldPrompt = {
          x: nearDoor.x,
          y: nearDoor.y - 44,
          text: doorPromptText,
        };
      } else if (this.isNearInteriorExitMat() && this.map.exitMatZone) {
        worldPrompt = {
          x: this.map.exitMatZone.x + this.map.exitMatZone.w * 0.5,
          y: this.map.exitMatZone.y - 26,
          text: isXbox
            ? this.i18n.t('exitInteriorPromptXbox')
            : this.i18n.t('exitInteriorPromptKeyboard'),
        };
      } else if (isFamilyInterior(this.currentMap)) {
        const lang = this.i18n.getLanguage();
        const keyHint = isXbox ? '[A]' : '[E]';
        const nearObj = this.map.getNearestFamilyBedroomObject(this.player.x, this.player.y);
        const nearBedDoor = this.map.getNearestFamilyBedroomDoor(this.player.x, this.player.y);
        if (nearObj) {
          worldPrompt = {
            x: nearObj.objectX,
            y: nearObj.objectY - 26,
            text: `${keyHint} ${lang === 'pt-BR' ? 'Ler' : 'Read'}: ${nearObj.objectName[lang]}`,
          };
        } else if (nearBedDoor && !nearBedDoor.unlocked) {
          const ownerName = NPC_CATALOG[nearBedDoor.ownerNpcId]?.names[lang] ?? '';
          worldPrompt = {
            x: nearBedDoor.doorX,
            y: nearBedDoor.doorY - 40,
            text: `🔒 ${nearBedDoor.roomTitle[lang]} (${nearBedDoor.requiredHearts}♥ ${ownerName})`,
          };
        }
      } else if (
        this.currentMap === 'quarry' &&
        this.map.mineEntranceZone &&
        Math.hypot(
          this.player.x - this.map.mineEntranceZone.x,
          this.player.y - this.map.mineEntranceZone.y
        ) <= this.map.mineEntranceZone.radius
      ) {
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: this.map.mineEntranceZone.x,
          y: this.map.mineEntranceZone.y - 46,
          text: `${isXbox ? '[A]' : '[E]'} ${
            lang === 'pt-BR' ? 'Entrar nas Minas de Cinzaverde' : 'Enter Cinzaverde Mines'
          }`,
        };
      } else if (
        this.currentMap === 'farm' &&
        this.automation.getNearestGolem(this.player.x, this.player.y)
      ) {
        const g = this.automation.getNearestGolem(this.player.x, this.player.y)!;
        const lang = this.i18n.getLanguage();
        worldPrompt = {
          x: g.x,
          y: g.y - 44,
          text: `${isXbox ? '[A]' : '[E]'} ${
            lang === 'pt-BR' ? `Configurar ${g.name}` : `Configure ${g.name}`
          }`,
        };
      } else if (
        this.currentMap === 'farm' &&
        this.automation.getNearestMachine(this.player.x, this.player.y)
      ) {
        const m = this.automation.getNearestMachine(this.player.x, this.player.y)!;
        const lang = this.i18n.getLanguage();
        const title = getMachineKindTitle(m.kind, lang);
        const mx = m.col * WORLD.TILE_SIZE + 16;
        const my = m.row * WORLD.TILE_SIZE - 18;
        const btn = isXbox ? '[A]' : '[E]';
        const craftingStId = getCraftingStationIdForMachineKind(m.kind);
        if (m.kind === 'campfire') {
          worldPrompt = {
            x: mx,
            y: my,
            text:
              m.lit === false
                ? `${btn} ${lang === 'pt-BR' ? 'Reacender Fogueira' : 'Relight Campfire'}`
                : `${btn} ${lang === 'pt-BR' ? 'Cozinhar na Fogueira' : 'Cook at Campfire'}`,
          };
        } else if (craftingStId) {
          const stSnap = this.crafting.getStationSnapshot(craftingStId);
          worldPrompt = {
            x: mx,
            y: my,
            text:
              stSnap.status === 'ready'
                ? `${btn} ${lang === 'pt-BR' ? `Coletar (${title})` : `Collect (${title})`}`
                : `${btn} ${title}`,
          };
        } else {
          worldPrompt = {
            x: mx,
            y: my,
            text:
              m.status === 'ready'
                ? `${btn} ${lang === 'pt-BR' ? `Coletar (${title})` : `Collect (${title})`}`
                : `${btn} ${title}`,
          };
        }
      } else if (this.currentMap === 'woods' || this.currentMap === 'graveyard') {
        const nearForage = this.map.getNearestForageNode(this.player.x, this.player.y);
        if (nearForage) {
          worldPrompt = {
            x: nearForage.x,
            y: nearForage.y - 24,
            text: isXbox
              ? this.i18n.t('foragePromptXbox')
              : this.i18n.t('foragePromptKeyboard'),
          };
        }
      } else if (
        this.currentMap === 'beach' ||
        this.currentMap === 'quarry' ||
        this.currentMap === 'waterfall' ||
        this.currentMap === 'swamp'
      ) {
        const nearFish = this.map.getFishingZoneAt(this.player.x, this.player.y);
        if (nearFish) {
          worldPrompt = {
            x: this.player.x,
            y: this.player.y - 44,
            text: isXbox
              ? this.i18n.t('fishingPromptXbox')
              : this.i18n.t('fishingPromptKeyboard'),
          };
        }
      } else if (this.currentMap === 'catacombs') {
        const lang = this.i18n.getLanguage();
        const keyBtn = isXbox ? '[A]' : '[E]';
        if (
          this.map.catacombExitZone &&
          Math.hypot(
            this.player.x - this.map.catacombExitZone.x,
            this.player.y - this.map.catacombExitZone.y
          ) <= this.map.catacombExitZone.radius
        ) {
          worldPrompt = {
            x: this.map.catacombExitZone.x,
            y: this.map.catacombExitZone.y - 32,
            text: `${keyBtn} ${
              lang === 'pt-BR' ? 'Subir Escadaria de Pedra' : 'Climb Stone Staircase'
            }`,
          };
        } else {
          const nearCTomb = this.map.catacombTombZones.find(
            (t) => Math.hypot(this.player.x - t.x, this.player.y - t.y) <= t.radius
          );
          if (nearCTomb) {
            worldPrompt = {
              x: nearCTomb.x,
              y: nearCTomb.y - 34,
              text: `${keyBtn} ${lang === 'pt-BR' ? 'Inspecionar Tumba' : 'Inspect Tomb'}`,
            };
          }
        }
      } else if (this.currentMap === 'mines' && this.mines.floorState) {
        const fl = this.mines.floorState;
        const lang = this.i18n.getLanguage();
        const keyBtn = isXbox ? '[A]' : '[E]';
        const nearMech = fl.mechanisms.find(
          (m) => !m.activated && Math.hypot(this.player.x - m.x, this.player.y - m.y) <= m.radius
        );
        if (Math.hypot(this.player.x - fl.upLadder.x, this.player.y - fl.upLadder.y) <= fl.upLadder.radius) {
          worldPrompt = {
            x: fl.upLadder.x,
            y: fl.upLadder.y - 28,
            text: isXbox
              ? this.i18n.t('minesUpLadderPromptXbox')
              : this.i18n.t('minesUpLadderPromptKeyboard'),
          };
        } else if (
          fl.downLadder &&
          Math.hypot(this.player.x - fl.downLadder.x, this.player.y - fl.downLadder.y) <= 42
        ) {
          worldPrompt = {
            x: fl.downLadder.x,
            y: fl.downLadder.y - 28,
            text: isXbox
              ? this.i18n.t('minesDownLadderPromptXbox')
              : this.i18n.t('minesDownLadderPromptKeyboard'),
          };
        } else if (
          fl.elevatorZone &&
          Math.hypot(this.player.x - fl.elevatorZone.x, this.player.y - fl.elevatorZone.y) <= fl.elevatorZone.radius
        ) {
          worldPrompt = {
            x: fl.elevatorZone.x,
            y: fl.elevatorZone.y - 30,
            text: isXbox
              ? this.i18n.t('minesElevatorPromptXbox')
              : this.i18n.t('minesElevatorPromptKeyboard'),
          };
        } else if (
          fl.brokenElevatorZone &&
          Math.hypot(
            this.player.x - fl.brokenElevatorZone.x,
            this.player.y - fl.brokenElevatorZone.y
          ) <= fl.brokenElevatorZone.radius
        ) {
          worldPrompt = {
            x: fl.brokenElevatorZone.x,
            y: fl.brokenElevatorZone.y - 34,
            text: `${keyBtn} ${
              fl.brokenElevatorZone.canRepair
                ? lang === 'pt-BR'
                  ? `Consertar Elevador (Andar ${fl.brokenElevatorZone.floor})`
                  : `Repair Elevator (Floor ${fl.brokenElevatorZone.floor})`
                : lang === 'pt-BR'
                ? 'Elevador Quebrado (Derrote o Chefão)'
                : 'Broken Elevator (Defeat Boss)'
            }`,
          };
        } else if (nearMech) {
          worldPrompt = {
            x: nearMech.x,
            y: nearMech.y - 28,
            text: `${keyBtn} ${
              nearMech.kind === 'rune'
                ? lang === 'pt-BR'
                  ? 'Ativar Runa da Caverna'
                  : 'Activate Cavern Rune'
                : lang === 'pt-BR'
                ? 'Puxar Alavanca Selada'
                : 'Pull Sealed Lever'
            }`,
          };
        } else if (
          fl.vaultZone &&
          !fl.vaultZone.opened &&
          Math.hypot(this.player.x - fl.vaultZone.x, this.player.y - fl.vaultZone.y) <= fl.vaultZone.radius
        ) {
          worldPrompt = {
            x: fl.vaultZone.x,
            y: fl.vaultZone.y - 30,
            text: isXbox
              ? this.i18n.t('minesVaultPromptXbox')
              : this.i18n.t('minesVaultPromptKeyboard'),
          };
        }
      }
      if (!worldPrompt && !nearNpcPrompt) {
        const lang = this.i18n.getLanguage();
        const keyBtn = isXbox ? '[A]' : '[E]';
        const inZone = (z: { x: number; y: number; radius: number } | null): boolean =>
          z !== null && Math.hypot(this.player.x - z.x, this.player.y - z.y) <= z.radius;
        const nearChair = this.map.salonChairZones.find((c) => inZone(c)) ?? null;
        if (inZone(this.map.salonMirrorZone) && this.map.salonMirrorZone) {
          worldPrompt = {
            x: this.map.salonMirrorZone.x,
            y: this.map.salonMirrorZone.y - 34,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Espelho Dourado (Cortar Cabelo · 50g)' : 'Golden Mirror (Hair Salon · 50g)'}`,
          };
        } else if (nearChair) {
          worldPrompt = {
            x: nearChair.x,
            y: nearChair.y - 34,
            text: isXbox
              ? this.i18n.t('salonChairPromptXbox')
              : this.i18n.t('salonChairPromptKeyboard'),
          };
        } else if (inZone(this.map.dartboardZone) && this.map.dartboardZone) {
          worldPrompt = {
            x: this.map.dartboardZone.x,
            y: this.map.dartboardZone.y - 32,
            text: isXbox
              ? this.i18n.t('tavernDartsPromptXbox')
              : this.i18n.t('tavernDartsPromptKeyboard'),
          };
        } else if (inZone(this.map.poolTableZone) && this.map.poolTableZone) {
          worldPrompt = {
            x: this.map.poolTableZone.x,
            y: this.map.poolTableZone.y - 34,
            text: isXbox
              ? this.i18n.t('tavernPoolPromptXbox')
              : this.i18n.t('tavernPoolPromptKeyboard'),
          };
        } else if (inZone(this.map.pokerTableZone) && this.map.pokerTableZone) {
          worldPrompt = {
            x: this.map.pokerTableZone.x,
            y: this.map.pokerTableZone.y - 34,
            text: isXbox
              ? this.i18n.t('tavernPokerPromptXbox')
              : this.i18n.t('tavernPokerPromptKeyboard'),
          };
        } else if (inZone(this.map.arcadeShooterZone) && this.map.arcadeShooterZone) {
          worldPrompt = {
            x: this.map.arcadeShooterZone.x,
            y: this.map.arcadeShooterZone.y - 34,
            text: isXbox
              ? this.i18n.t('arcadeShooterPromptXbox')
              : this.i18n.t('arcadeShooterPromptKeyboard'),
          };
        } else if (inZone(this.map.arcadeSnakeZone) && this.map.arcadeSnakeZone) {
          worldPrompt = {
            x: this.map.arcadeSnakeZone.x,
            y: this.map.arcadeSnakeZone.y - 34,
            text: isXbox
              ? this.i18n.t('arcadeSnakePromptXbox')
              : this.i18n.t('arcadeSnakePromptKeyboard'),
          };
        } else if (inZone(this.map.arcadeBreakoutZone) && this.map.arcadeBreakoutZone) {
          worldPrompt = {
            x: this.map.arcadeBreakoutZone.x,
            y: this.map.arcadeBreakoutZone.y - 34,
            text: isXbox
              ? this.i18n.t('arcadeBreakoutPromptXbox')
              : this.i18n.t('arcadeBreakoutPromptKeyboard'),
          };
        } else if (inZone(this.map.arcadeFishingZone) && this.map.arcadeFishingZone) {
          worldPrompt = {
            x: this.map.arcadeFishingZone.x,
            y: this.map.arcadeFishingZone.y - 34,
            text: isXbox
              ? this.i18n.t('arcadeFishingPromptXbox')
              : this.i18n.t('arcadeFishingPromptKeyboard'),
          };
        } else if (inZone(this.map.arcadeRacingZone) && this.map.arcadeRacingZone) {
          worldPrompt = {
            x: this.map.arcadeRacingZone.x,
            y: this.map.arcadeRacingZone.y - 34,
            text: isXbox
              ? this.i18n.t('arcadeRacingPromptXbox')
              : this.i18n.t('arcadeRacingPromptKeyboard'),
          };
        } else if (inZone(this.map.arcadeMemoryZone) && this.map.arcadeMemoryZone) {
          worldPrompt = {
            x: this.map.arcadeMemoryZone.x,
            y: this.map.arcadeMemoryZone.y - 34,
            text: isXbox
              ? this.i18n.t('arcadeMemoryPromptXbox')
              : this.i18n.t('arcadeMemoryPromptKeyboard'),
          };
        } else if (inZone(this.map.arcadeClawZone) && this.map.arcadeClawZone) {
          worldPrompt = {
            x: this.map.arcadeClawZone.x,
            y: this.map.arcadeClawZone.y - 34,
            text: isXbox
              ? this.i18n.t('arcadeClawPromptXbox')
              : this.i18n.t('arcadeClawPromptKeyboard'),
          };
        } else if (inZone(this.map.arcadePrizeZone) && this.map.arcadePrizeZone) {
          worldPrompt = {
            x: this.map.arcadePrizeZone.x,
            y: this.map.arcadePrizeZone.y - 34,
            text: isXbox
              ? this.i18n.t('arcadePrizePromptXbox')
              : this.i18n.t('arcadePrizePromptKeyboard'),
          };
        } else if (inZone(this.map.jukeboxZone) && this.map.jukeboxZone) {
          worldPrompt = {
            x: this.map.jukeboxZone.x,
            y: this.map.jukeboxZone.y - 30,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Vitrola da Taberna (Trocar Música)' : 'Tavern Jukebox (Switch Music)'}`,
          };
        } else if (inZone(this.map.greenhouseFountainZone) && this.map.greenhouseFountainZone) {
          worldPrompt = {
            x: this.map.greenhouseFountainZone.x,
            y: this.map.greenhouseFountainZone.y - 28,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Fonte da Estufa (Regar Tudo)' : 'Greenhouse Spring (Water All)'}`,
          };
        } else if (inZone(this.map.barnHatchZone) && this.map.barnHatchZone) {
          worldPrompt = {
            x: this.map.barnHatchZone.x,
            y: this.map.barnHatchZone.y - 36,
            text: isXbox
              ? this.i18n.t('barnHatchPromptXbox')
              : this.i18n.t('barnHatchPromptKeyboard'),
          };
        } else if (inZone(this.map.barnAlistairHatchZone) && this.map.barnAlistairHatchZone) {
          worldPrompt = {
            x: this.map.barnAlistairHatchZone.x,
            y: this.map.barnAlistairHatchZone.y - 28,
            text: `${keyBtn} ${
              lang === 'pt-BR'
                ? 'Baú & Alçapão de Alistair'
                : "Alistair's Trunk & Hatch"
            }`,
          };
        } else if (inZone(this.map.barnMistBenchZone) && this.map.barnMistBenchZone) {
          worldPrompt = {
            x: this.map.barnMistBenchZone.x,
            y: this.map.barnMistBenchZone.y - 28,
            text: `${keyBtn} ${
              lang === 'pt-BR'
                ? 'Bancada de Sementes da Bruma'
                : 'Mist-Seed & Compost Bench'
            }`,
          };
        } else if (inZone(this.map.barnStableRestZone) && this.map.barnStableRestZone) {
          const hasLivestockBuildings =
            this.builtBlueprints.has('barn') || this.builtBlueprints.has('coop');
          worldPrompt = {
            x: this.map.barnStableRestZone.x,
            y: this.map.barnStableRestZone.y - 28,
            text: `${keyBtn} ${
              hasLivestockBuildings
                ? lang === 'pt-BR'
                  ? 'Baias & Feno (Descansar / Animais)'
                  : 'Hay Stalls (Rest / Livestock)'
                : lang === 'pt-BR'
                ? 'Baias de Feno (Descansar)'
                : 'Cozy Hay Stalls (Rest)'
            }`,
          };
        } else if (inZone(this.map.coopZone) && this.map.coopZone) {
          worldPrompt = {
            x: this.map.coopZone.x,
            y: this.map.coopZone.y - 34,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Galinheiro (Adotar Animais)' : 'Coop (Adopt Livestock)'}`,
          };
        } else if (inZone(this.map.barnLivestockZone) && this.map.barnLivestockZone) {
          worldPrompt = {
            x: this.map.barnLivestockZone.x,
            y: this.map.barnLivestockZone.y - 34,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Estábulo (Adotar Animais)' : 'Barn (Adopt Livestock)'}`,
          };
        } else if (inZone(this.map.cryptZone) && this.map.cryptZone) {
          worldPrompt = {
            x: this.map.cryptZone.x,
            y: this.map.cryptZone.y - 40,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Cripta de Alistair Vane' : "Alistair Vane's Crypt"}`,
          };
        } else if (inZone(this.map.stagecoachZone) && this.map.stagecoachZone) {
          worldPrompt = {
            x: this.map.stagecoachZone.x,
            y: this.map.stagecoachZone.y - 38,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Estação da Diligência' : 'Capital Stagecoach'}`,
          };
        } else if (inZone(this.map.waterfallOverlookZone) && this.map.waterfallOverlookZone) {
          worldPrompt = {
            x: this.map.waterfallOverlookZone.x,
            y: this.map.waterfallOverlookZone.y - 30,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Mirante da Cachoeira' : 'Waterfall Overlook'}`,
          };
        } else if (inZone(this.map.sewerEntranceZone) && this.map.sewerEntranceZone) {
          worldPrompt = {
            x: this.map.sewerEntranceZone.x,
            y: this.map.sewerEntranceZone.y - 28,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Descer aos Esgotos Urbanos' : 'Descend to Urban Sewers'}`,
          };
        } else if (inZone(this.map.engineerBlueprintsZone) && this.map.engineerBlueprintsZone) {
          worldPrompt = {
            x: this.map.engineerBlueprintsZone.x,
            y: this.map.engineerBlueprintsZone.y - 42,
            text: `${keyBtn} ${
              lang === 'pt-BR' ? 'Oficina do Engenheiro (Plantas)' : 'Engineer Workshop (Blueprints)'
            }`,
          };
        } else if (inZone(this.map.shadowMerchantZone) && this.map.shadowMerchantZone) {
          const shadowOpen = isShadowMerchantOpenAt(this.timeManager.getMinutes());
          worldPrompt = {
            x: this.map.shadowMerchantZone.x,
            y: this.map.shadowMerchantZone.y - 38,
            text: shadowOpen
              ? `${keyBtn} ${lang === 'pt-BR' ? 'Mercador das Sombras' : 'Shadow Merchant'}`
              : lang === 'pt-BR'
              ? '🔒 Mercador das Sombras · Todos os dias, 20:00–02:00'
              : '🔒 Shadow Merchant · Daily, 20:00–02:00',
          };
        } else if (inZone(this.map.pentagramGateZone) && this.map.pentagramGateZone) {
          worldPrompt = {
            x: this.map.pentagramGateZone.x,
            y: this.map.pentagramGateZone.y - 46,
            text: `${keyBtn} ${
              this.pentagramKeyUnlocked
                ? lang === 'pt-BR'
                  ? 'Abrir Portão do Pentagrama'
                  : 'Enter Pentagram Gate'
                : lang === 'pt-BR'
                ? 'Inspecionar Portão Selado'
                : 'Inspect Sealed Gate'
            }`,
          };
        } else if (inZone(this.map.cultAltarZone) && this.map.cultAltarZone) {
          worldPrompt = {
            x: this.map.cultAltarZone.x,
            y: this.map.cultAltarZone.y - 44,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Altar do Pentagrama (Pactos)' : 'Pentagram Altar (Pacts)'}`,
          };
        } else if (this.map.cultMemberZones.some((cm) => inZone(cm))) {
          const cm = this.map.cultMemberZones.find((z) => inZone(z))!;
          const memberName = NPC_CATALOG[cm.npcId]?.names[lang] ?? cm.npcId;
          worldPrompt = {
            x: cm.x,
            y: cm.y - 42,
            text: `${keyBtn} ${lang === 'pt-BR' ? `Falar com ${memberName}` : `Speak with ${memberName}`}`,
          };
        } else if (inZone(this.map.evangelicalPulpitZone) && this.map.evangelicalPulpitZone) {
          worldPrompt = {
            x: this.map.evangelicalPulpitZone.x,
            y: this.map.evangelicalPulpitZone.y - 42,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Ouvir Mensagem no Púlpito' : 'Listen to Pulpit Message'}`,
          };
        } else if (this.map.evangelicalPewZones.some((p) => inZone(p))) {
          const pew = this.map.evangelicalPewZones.find((p) => inZone(p))!;
          worldPrompt = {
            x: pew.x,
            y: pew.y - 32,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Sentar e Orar / Ouvir Mensagem' : 'Sit & Pray / Listen to Message'}`,
          };
        } else {
          const nearTomb = this.map.tombstoneZones.find((t) => inZone(t)) ?? null;
          if (nearTomb) {
            worldPrompt = {
              x: nearTomb.x,
              y: nearTomb.y - 26,
              text: `${keyBtn} ${
                this.restoredTombstoneIds.has(nearTomb.id)
                  ? lang === 'pt-BR'
                    ? 'Ler Epitáfio'
                    : 'Read Epitaph'
                  : lang === 'pt-BR'
                  ? 'Ler Epitáfio / Restaurar Lápide'
                  : 'Read Epitaph / Restore'
              }`,
            };
          }
        }
      }
      if (!worldPrompt && !nearNpcPrompt) {
        const lang = this.i18n.getLanguage();
        const keyBtn = isXbox ? '[A]' : '[E]';
        const actionBtn = isXbox ? '[X]' : '[Espaço]';
        const nearHarvestProp = this.map.getNearestHarvestableProp(this.player.x, this.player.y);
        const nearFlower = this.map.getNearestFlowerNode(this.player.x, this.player.y);
        const nearAnimal = this.map.getNearestAnimal(this.player.x, this.player.y);
        const nearCitizen = this.map.getNearestCitizen(
          this.player.x,
          this.player.y,
          this.timeManager.getMinutes(),
          this.timeManager.getWeather()
        );
        const nearBench = !this.player.isMountedOnHorse
          ? this.map.getNearestBench(this.player.x, this.player.y)
          : null;
        if (this.player.isSeatedOnBench) {
          worldPrompt = {
            x: this.player.x,
            y: this.player.y - 46,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Levantar' : 'Stand Up'}`,
          };
        } else if (nearHarvestProp && nearHarvestProp.harvestKind) {
          const harvestLabel =
            nearHarvestProp.harvestKind === 'berries'
              ? lang === 'pt-BR'
                ? 'Colher Frutas Silvestres'
                : 'Pick Wild Berries'
              : nearHarvestProp.harvestKind === 'pinecone'
              ? lang === 'pt-BR'
                ? 'Colher Pinhas'
                : 'Gather Pinecones'
              : nearHarvestProp.harvestKind === 'swamp_mushroom'
              ? lang === 'pt-BR'
                ? 'Colher Cogumelo do Pântano'
                : 'Gather Swamp Mushroom'
              : lang === 'pt-BR'
              ? 'Colher Maçãs'
              : 'Pick Apples';
          worldPrompt = {
            x: nearHarvestProp.x + nearHarvestProp.w * 0.5,
            y:
              nearHarvestProp.kind === 'tree'
                ? nearHarvestProp.sortY - 46
                : nearHarvestProp.y - 10,
            text: `${keyBtn} ${harvestLabel}`,
          };
        } else if (nearFlower) {
          const flName = ITEM_CATALOG[nearFlower.itemId].names[lang];
          worldPrompt = {
            x: nearFlower.x,
            y: nearFlower.y - 26,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Colher' : 'Pick'} ${flName}`,
          };
        } else if (nearAnimal) {
          let animText: string;
          if (nearAnimal.role === 'mount') {
            animText = isXbox
              ? this.i18n.t('horseMountPromptXbox')
              : this.i18n.t('horseMountPromptKeyboard');
          } else if (nearAnimal.role === 'pet') {
            const hasFood = this.farming.getEquippedSlot().id === 'pet_food';
            animText = `${keyBtn} ${
              hasFood
                ? lang === 'pt-BR'
                  ? 'Dar Ração'
                  : 'Feed Pet'
                : lang === 'pt-BR'
                ? 'Fazer carinho'
                : 'Pet'
            } (${nearAnimal.names[lang]})`;
          } else if (nearAnimal.role === 'livestock') {
            animText = `${keyBtn} ${
              nearAnimal.collectedToday
                ? lang === 'pt-BR'
                  ? 'Acariciar'
                  : 'Pet'
                : lang === 'pt-BR'
                ? 'Coletar'
                : 'Collect'
            } (${nearAnimal.names[lang]})`;
          } else {
            animText = `${keyBtn} ${nearAnimal.names[lang]}`;
          }
          worldPrompt = {
            x: nearAnimal.x,
            y: nearAnimal.y - nearAnimal.size * 0.72,
            text: animText,
          };
        } else if (nearCitizen) {
          worldPrompt = {
            x: nearCitizen.x,
            y: nearCitizen.y - 44,
            text: `${keyBtn} ${nearCitizen.names[lang]}`,
          };
        } else if (nearBench) {
          worldPrompt = {
            x: nearBench.x + nearBench.w * 0.5,
            y: nearBench.y - 8,
            text: `${keyBtn} ${lang === 'pt-BR' ? 'Sentar' : 'Sit'}`,
          };
        } else if (this.currentMap === 'farm') {
          const nearPlotPrompt = this.map.getNearestBuildPlot(this.player.x, this.player.y);
          if (nearPlotPrompt) {
            worldPrompt = {
              x: nearPlotPrompt.x + nearPlotPrompt.w * 0.5,
              y: nearPlotPrompt.y - 10,
              text: `${keyBtn} ${lang === 'pt-BR' ? 'Ler Placa' : 'Read Sign'}`,
            };
          }
        }
        if (
          !worldPrompt &&
          !isInteriorMap(this.currentMap) &&
          this.currentMap !== 'mines' &&
          this.farming.getEquippedSlot().id === 'axe'
        ) {
          const nearTree = this.map.findTargetChoppableTree(
            this.player.x,
            this.player.y,
            this.player.facing
          );
          const nearTwig = !nearTree
            ? this.map.findTargetFarmTwig(this.player.x, this.player.y, this.player.facing)
            : null;
          if (nearTree) {
            worldPrompt = {
              x: nearTree.x + 22,
              y: nearTree.sortY - (nearTree.stump ? 24 : 40),
              text: `${actionBtn} ${
                nearTree.stump
                  ? lang === 'pt-BR'
                    ? 'Remover Toco'
                    : 'Clear Stump'
                  : lang === 'pt-BR'
                  ? 'Cortar Árvore'
                  : 'Chop Tree'
              }`,
            };
          } else if (nearTwig) {
            worldPrompt = {
              x: nearTwig.x + nearTwig.w * 0.5,
              y: nearTwig.y - 8,
              text: `${actionBtn} ${lang === 'pt-BR' ? 'Cortar Galhos' : 'Chop Twigs'}`,
            };
          }
        } else if (this.currentMap === 'house') {
          const nearPlush = this.getNearestPlacedHousePlushie();
          const eqSlot = this.farming.getEquippedSlot();
          if (nearPlush) {
            const def = getPlushieDef(nearPlush.itemId);
            worldPrompt = {
              x: nearPlush.x,
              y: nearPlush.y - 26,
              text: `${keyBtn} ${lang === 'pt-BR' ? 'Recolher' : 'Pick up'} ${def.names[lang]}`,
            };
          } else if (eqSlot.id && isPlushieItemId(eqSlot.id)) {
            const def = getPlushieDef(eqSlot.id);
            worldPrompt = {
              x: this.player.x,
              y: this.player.y - 52,
              text: `${actionBtn} ${lang === 'pt-BR' ? 'Colocar' : 'Place'} ${def.names[lang]}`,
            };
          }
        }
      }
    }

    // Directional transition sign cues across all connected maps (supports expanded 48x34 edges)
    let exitSignPrompt: { x: number; y: number; text: string } | null = null;
    if (canShowWorldPrompts) {
      const T = WORLD.TILE_SIZE;
      if (
        this.currentMap === 'farm' &&
        this.player.x >= this.map.width - 5 * T &&
        this.player.y >= 8.5 * T &&
        this.player.y <= 13.5 * T
      ) {
        exitSignPrompt = {
          x: this.map.width - 2 * T,
          y: 10 * T - 4,
          text: this.i18n.t('exitToSquarePrompt'),
        };
      } else if (
        this.currentMap === 'farm' &&
        this.player.y <= 4.5 * T &&
        this.player.x >= 18 * T &&
        this.player.x <= 23 * T
      ) {
        exitSignPrompt = {
          x: 20.5 * T,
          y: 2 * T,
          text: this.i18n.t('exitToWoodsPrompt'),
        };
      } else if (this.currentMap === 'woods' && this.player.y >= this.map.height - 4 * T) {
        exitSignPrompt = {
          x: 15 * T,
          y: this.map.height - 1.8 * T,
          text: this.i18n.t('exitFromWoodsToFarmPrompt'),
        };
      } else if (isInteriorMap(this.currentMap) && this.map.exitMatZone && !worldPrompt) {
        const mz = this.map.exitMatZone;
        if (this.player.y >= mz.y - 40) {
          exitSignPrompt = {
            x: mz.x + mz.w * 0.5,
            y: mz.y - 8,
            text: this.i18n.t('exitInteriorPrompt'),
          };
        }
      } else if (this.currentMap === 'square') {
        if (this.player.x <= 5 * T && this.player.y >= 8.5 * T && this.player.y <= 13.5 * T) {
          exitSignPrompt = {
            x: 2 * T + 8,
            y: 10 * T - 4,
            text: this.i18n.t('exitToFarmPrompt'),
          };
        } else if (this.player.y <= 4 * T && this.player.x >= 10 * T && this.player.x <= 14 * T) {
          exitSignPrompt = {
            x: 12 * T,
            y: 1.5 * T,
            text: this.i18n.t('exitToChurchPrompt'),
          };
        } else if (
          this.player.x >= this.map.width - 5 * T &&
          this.player.y >= 8.5 * T &&
          this.player.y <= 13.5 * T
        ) {
          exitSignPrompt = {
            x: this.map.width - 2.4 * T,
            y: 10 * T - 4,
            text: this.i18n.t('exitToGymPrompt'),
          };
        } else if (
          this.player.y >= this.map.height - 4 * T &&
          this.player.x >= 12.5 * T &&
          this.player.x <= 17.5 * T
        ) {
          exitSignPrompt = {
            x: 15 * T,
            y: this.map.height - 1.8 * T,
            text: this.i18n.t('exitToBeachPrompt'),
          };
        }
      } else if (this.currentMap === 'woods' && this.player.x <= 4 * T && this.player.y >= 11 * T && this.player.y <= 18 * T) {
        exitSignPrompt = {
          x: 2.2 * T,
          y: 14.5 * T,
          text:
            this.i18n.getLanguage() === 'pt-BR'
              ? '← Cachoeira Escondida'
              : '← Hidden Waterfall',
        };
      } else if (this.currentMap === 'church') {
        if (this.player.y >= this.map.height - 4 * T) {
          exitSignPrompt = {
            x: 15 * T,
            y: this.map.height - 1.8 * T,
            text: this.i18n.t('exitToSquareSouthPrompt'),
          };
        } else if (this.player.x >= this.map.width - 5 * T && this.player.y >= 11 * T && this.player.y <= 17 * T) {
          exitSignPrompt = {
            x: this.map.width - 2.4 * T,
            y: 14 * T,
            text:
              this.i18n.getLanguage() === 'pt-BR'
                ? 'Cemitério Antigo →'
                : 'Ancient Graveyard →',
          };
        } else if (this.player.y <= 4.5 * T && this.player.x >= 34 * T && this.player.x <= 43 * T) {
          exitSignPrompt = {
            x: 38.5 * T,
            y: 2 * T,
            text:
              this.i18n.getLanguage() === 'pt-BR'
                ? '↑ Pedreira do Norte'
                : '↑ Northern Quarry',
          };
        }
      } else if (this.currentMap === 'graveyard' && this.player.x <= 4.5 * T) {
        exitSignPrompt = {
          x: 2.2 * T,
          y: 11 * T,
          text:
            this.i18n.getLanguage() === 'pt-BR'
              ? '← Praça da Igreja'
              : '← Church Square',
        };
      } else if (this.currentMap === 'quarry' && this.player.y >= this.map.height - 4 * T) {
        exitSignPrompt = {
          x: 15 * T,
          y: this.map.height - 1.8 * T,
          text:
            this.i18n.getLanguage() === 'pt-BR'
              ? '↓ Praça da Igreja'
              : '↓ Church Square',
        };
      } else if (this.currentMap === 'waterfall' && this.player.x >= this.map.width - 4.5 * T) {
        exitSignPrompt = {
          x: this.map.width - 2.2 * T,
          y: 11 * T,
          text:
            this.i18n.getLanguage() === 'pt-BR'
              ? 'Bosque Sussurrante →'
              : 'Whispering Woods →',
        };
      } else if (this.currentMap === 'sewers' && this.player.y <= 4.5 * T) {
        exitSignPrompt = {
          x: 15 * T,
          y: 2 * T,
          text:
            this.i18n.getLanguage() === 'pt-BR'
              ? '↑ Subir para Praça Central'
              : '↑ Climb to Cinzaverde Square',
        };
      } else if (this.currentMap === 'gym' && this.player.x <= 5 * T) {
        exitSignPrompt = {
          x: 2.5 * T,
          y: 10 * T,
          text: this.i18n.t('exitToSquareWestPrompt'),
        };
      } else if (this.currentMap === 'beach' && this.player.y <= 4 * T) {
        exitSignPrompt = {
          x: 15 * T,
          y: 1.5 * T,
          text: this.i18n.t('exitToSquareNorthPrompt'),
        };
      }
    }

    const assetStats = this.assets.getStats();
    const debugAssetsText = `Assets: ${assetStats.loaded}/${assetStats.total} ${this.i18n.t(
      'debugAssetsSuffix'
    )}`;

    const showGhostShipShimmer =
      this.currentMap === 'beach' &&
      timeSnap.season === 'spring' &&
      !this.cards.isUnlocked(10) &&
      (this.timeManager.isEveningFishWindow() || timeSnap.weekdayIndex === 6);

    const chargeVis = this.getActiveChargeHighlight();

    // Adult Parrot Companion outdoor radar: detects nearby undiscovered Legend Cards, rare flowers, or dig spots
    const hasAdultParrot =
      !isInteriorMap(this.currentMap) &&
      this.currentMap !== 'mines' &&
      this.ownedPets.some((p) => p.species === 'papagaio' && p.stage === 'adult');
    let parrotAlertX: number | null = null;
    let parrotAlertY: number | null = null;
    if (hasAdultParrot) {
      let bestDist = 260;
      for (const wp of this.cards.worldPickups) {
        if (
          this.cards.isPickupVisible(
            wp,
            this.currentMap,
            timeSnap.nightCardWindow,
            this.player.x,
            this.player.y,
            this.timeManager.isEveningCardWindow(),
            timeSnap.season
          )
        ) {
          const d = Math.hypot(wp.x - this.player.x, wp.y - this.player.y);
          if (d < bestDist) {
            bestDist = d;
            parrotAlertX = wp.x;
            parrotAlertY = wp.y;
          }
        }
      }
      if (parrotAlertX === null) {
        for (const ds of this.map.digSpots) {
          if (ds.dug) continue;
          const d = Math.hypot(ds.x - this.player.x, ds.y - this.player.y);
          if (d < bestDist) {
            bestDist = d;
            parrotAlertX = ds.x;
            parrotAlertY = ds.y;
          }
        }
      }
      if (parrotAlertX === null) {
        for (const fl of this.map.flowerNodes) {
          if (fl.collected) continue;
          const d = Math.hypot(fl.x - this.player.x, fl.y - this.player.y);
          if (d < bestDist) {
            bestDist = d;
            parrotAlertX = fl.x;
            parrotAlertY = fl.y;
          }
        }
      }
    }

    this.renderer.render(
      this.gameState,
      this.map,
      this.player,
      this.farming,
      this.cards,
      timeSnap,
      fogMultiplier,
      this.elapsedTime,
      this.showSafeArea,
      nearNpcPrompt,
      pickupPrompt,
      worldPrompt,
      exitSignPrompt,
      debugAssetsText,
      this.fadeAlpha,
      this.crafting.getAllSnapshots(),
      this.civic.isWorkCompleted('work_bakery_restoration'),
      this.currentMap === 'mines' ? this.mines.floorState : null,
      this.mines.activeSlash,
      showGhostShipShimmer,
      {
        beehiveReady: this.beehiveDaysElapsed >= 2,
        beehiveMagical: this.isBeehiveMagical(),
        chargeHighlightTiles: chargeVis.tiles,
        chargeTierColor: chargeVis.tierColor,
        hasMagnetRing: this.equipment.amulet === 'gear_magnet_ring',
        equippedArmorId: this.equipment.armor,
        placedHousePlushies: this.placedHousePlushies,
        placedMachines: this.currentMap === 'farm' ? this.automation.machines : [],
        mossGolems: this.currentMap === 'farm' ? this.automation.golems : [],
        cosmetics: this.cosmetics,
        language: this.i18n.getLanguage(),
        adultParrotRadar: hasAdultParrot
          ? { active: true, alertX: parrotAlertX, alertY: parrotAlertY }
          : undefined,
        houseUpgraded:
          this.buildingLevels.house >= 2 || this.builtBlueprints.has('house_upgrade'),
        unlockedPlushieIds: Array.from(this.unlockedPlushieIds),
        cribInstalled: this.relationships.cribInstalled,
        hasChild: this.relationships.hasChild,
        museumDonatedIds: Array.from(this.museumDonatedIds),
        equipment: this.equipment,
        buildingLevels: this.buildingLevels,
        attackCooldownRatio: this.getAttackCooldownRatio(),
        toolLevels: this.toolLevels,
        equippedItemId: this.farming.getEquippedSlot().id,
        boat: {
          ...this.boatState,
          unlocked:
            this.boatState.unlocked ||
            this.builtBlueprints.has('shipyard') ||
            this.completedValleyProjects.has('shipyard_river'),
        },
        boatWakeParticles: this.boatWakeParticles,
        completedValleyProjects: Array.from(this.completedValleyProjects),
        waterfallChestOpened: this.waterfallChestOpened,
        celebrationFireworks: this.celebrationFireworks,
        ambientApparitions: this.ambientApparitions,
        pentagramKeyUnlocked: this.pentagramKeyUnlocked,
        groundDrops: this.worldGroundDrops,
        valdirAnim: (() => {
          const valdirEnt = this.map.getValdirEntity();
          if (!valdirEnt) return null;
          // Never render floating Valdir bubbles/tantrum outdoors during rain/storm/night shelter
          if (
            !isInteriorMap(this.currentMap) &&
            (timeSnap.weather === 'rain' ||
              timeSnap.weather === 'storm' ||
              timeSnap.minutes >= 20 * 60)
          ) {
            return null;
          }
          let birraFrame: 0 | 1 | 2 | 3 | null = null;
          let huffSteam = false;
          if (this.valdirTantrum.active) {
            if (this.valdirTantrum.phase === 'raise') birraFrame = 1;
            else if (this.valdirTantrum.phase === 'slam') birraFrame = 2;
            else if (this.valdirTantrum.phase === 'pause') birraFrame = 0;
            else if (this.valdirTantrum.phase === 'huff') {
              birraFrame = 3;
              huffSteam = true;
            }
          } else if (
            this.dialogue.isActive() &&
            this.dialogue.getSnapshot(this.getPlayerIdentityContext())?.scriptId ===
              'valdir_square_pamphlet'
          ) {
            birraFrame = 0;
          }
          if (birraFrame === null && !this.valdirBubbleText) return null;
          return {
            birraFrame,
            bubbleText: this.valdirBubbleText,
            bubbleX: valdirEnt.x,
            bubbleY: valdirEnt.y,
            huffSteam,
          };
        })(),
        sleepCutscene:
          this.sleepFadePhase === 'night_fade_in' ||
          this.sleepFadePhase === 'night_hold' ||
          this.sleepFadePhase === 'dawn_fade_out'
            ? {
                phase: this.sleepFadePhase,
                progress:
                  this.sleepFadePhase === 'night_fade_in'
                    ? Math.min(1, this.sleepCutsceneTimer / 0.85)
                    : this.sleepFadePhase === 'night_hold'
                    ? Math.min(1, this.sleepCutsceneTimer / 1.45)
                    : Math.min(1, this.sleepCutsceneTimer / 1.15),
                fromDay: this.sleepFromDay,
                toDay: this.sleepToDay,
                exhausted: this.pendingExhausted,
              }
            : null,
        farmBrickTiles: this.currentMap === 'farm' ? this.exportFarmBrickTiles() : undefined,
        farmGrassTiles: this.currentMap === 'farm' ? this.exportFarmGrassTiles() : undefined,
        builderPreview:
          this.gameState === 'PLAYING' && this.isBuilderModeActive()
            ? (() => {
                const ahead = this.farming.getTargetTileAhead(
                  this.player.x,
                  this.player.y,
                  this.player.facing,
                  this.map.cols,
                  this.map.rows
                );
                const tool: BuilderToolId = this.builderMode ? this.builderTool : 'brick';
                const key = `${ahead.col},${ahead.row}`;
                const exists =
                  tool === 'grass'
                    ? this.farmGrassTiles.has(key)
                    : this.farmBrickTiles.has(key);
                const valid = exists ? true : this.isFarmTileValidForBrick(ahead.col, ahead.row).ok;
                return {
                  col: ahead.col,
                  row: ahead.row,
                  exists,
                  valid,
                  hasBricks: tool === 'grass' ? true : this.farming.getItemCount('tijolo') > 0,
                  tool,
                };
              })()
            : null,
        pendingUprootTile:
          this.pendingUprootTarget &&
          this.pendingUprootTarget.timer > 0 &&
          ((this.currentMap === 'farm' && !this.pendingUprootTarget.inGreenhouse) ||
            (this.currentMap === 'interior_greenhouse' && this.pendingUprootTarget.inGreenhouse))
            ? { col: this.pendingUprootTarget.col, row: this.pendingUprootTarget.row }
            : null,
        timeWarp:
          this.timeWarpRemainingSec > 0 && this.timeWarpStacks > 0
            ? {
                remainingSec: this.timeWarpRemainingSec,
                scale: this.getTimeWarpScale(),
                stacks: this.timeWarpStacks,
              }
            : null,
        twinsSwapped: isTwinsPersonaSwappedToday(timeSnap.day, timeSnap.season),
      }
    );

    this.emitSnapshot();
  }

  private updateCraftingModal(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.cancel) {
      this.closeCraftingStation();
      return;
    }
    if (jp.menuUp || jp.menuLeft) {
      this.selectCraftingRecipe(this.craftingSelectedIndex - 1);
      return;
    }
    if (jp.menuDown || jp.menuRight) {
      this.selectCraftingRecipe(this.craftingSelectedIndex + 1);
      return;
    }
    if (jp.confirm) {
      this.startSelectedRecipe();
    }
  }

  private updateCivicBoardModal(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.cancel) {
      this.closeCivicBoard();
      return;
    }
    const tabs: CivicBoardTab[] = ['decrees', 'jobs', 'works', 'restoration'];
    const curTabIdx = Math.max(0, tabs.indexOf(this.civicBoardTab));
    if (jp.tabPrev || jp.hotbarPrev || jp.menuLeft) {
      this.setCivicBoardTab(tabs[(curTabIdx - 1 + tabs.length) % tabs.length]);
      return;
    }
    if (jp.tabNext || jp.hotbarNext || jp.menuRight) {
      this.setCivicBoardTab(tabs[(curTabIdx + 1) % tabs.length]);
      return;
    }
    if (jp.menuUp) {
      this.selectCivicBoardIndex(this.civicBoardSelectedIndex - 1);
      return;
    }
    if (jp.menuDown) {
      this.selectCivicBoardIndex(this.civicBoardSelectedIndex + 1);
      return;
    }
    if (jp.confirm) {
      if (this.civicBoardTab === 'decrees') {
        const decree = ECONOMY_DATA.decrees[this.civicBoardSelectedIndex];
        if (decree) this.deliverDecree(decree.id);
      } else if (this.civicBoardTab === 'jobs') {
        const job = this.civic.getJobs()[this.civicBoardSelectedIndex];
        if (job && job.status === 'available') this.acceptCivicJob(job.id);
      } else if (this.civicBoardTab === 'works') {
        const work = ECONOMY_DATA.civicWorks[this.civicBoardSelectedIndex];
        if (work) this.buildCivicWork(work.id);
      } else {
        const proj = VALLEY_RESTORATION_PROJECTS[this.civicBoardSelectedIndex];
        if (proj) this.contributeValleyProjectSlot(proj.id);
      }
    }
  }

  private updateNpcActionMenu(input: ReturnType<InputManager['update']>): void {
    if (!this.npcActionMenu) return;
    const jp = input.justPressed;
    if (jp.cancel) {
      this.closeNpcActionMenu();
      return;
    }
    const opts = this.npcActionMenu.availableOptions;
    const currentIdx = Math.max(0, opts.indexOf(this.npcActionMenu.selectedOption));
    if (jp.menuUp || jp.menuLeft) {
      this.setNpcActionMenuOption(opts[(currentIdx - 1 + opts.length) % opts.length]);
      return;
    }
    if (jp.menuDown || jp.menuRight) {
      this.setNpcActionMenuOption(opts[(currentIdx + 1) % opts.length]);
      return;
    }
    if (jp.useItem && opts.includes('gift')) {
      this.confirmNpcActionMenu('gift');
      return;
    }
    if (jp.confirm || jp.harvestOrInteract) {
      this.confirmNpcActionMenu();
    }
  }

  private updateProfessionModal(input: ReturnType<InputManager['update']>): void {
    const skillId = this.characterStats.getPendingProfessionSkill();
    if (!skillId) return;
    const jp = input.justPressed;
    if (jp.menuLeft || jp.menuUp || jp.tabPrev) {
      this.setProfessionChoiceIndex(0);
      return;
    }
    if (jp.menuRight || jp.menuDown || jp.tabNext) {
      this.setProfessionChoiceIndex(1);
      return;
    }
    if (jp.confirm || jp.harvestOrInteract) {
      const prof = SKILL_CATALOG[skillId].professions[this.professionChoiceIndex];
      if (prof) {
        this.chooseProfession(skillId, prof.id);
      }
    }
  }

  private updateShopModal(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.cancel) {
      this.closeShop();
      return;
    }

    const availableTabs: ShopTab[] = ['buy'];
    if (SHOPS_CATALOG[this.activeShopId].supportsSellTab) availableTabs.push('sell');
    if (this.activeShopId === 'forge') {
      availableTabs.push('upgrades');
      availableTabs.push('repair');
    }

    if (availableTabs.length > 1 && (jp.tabPrev || jp.hotbarPrev || jp.menuLeft)) {
      const idx = availableTabs.indexOf(this.shopTab);
      this.setShopTab(availableTabs[(idx - 1 + availableTabs.length) % availableTabs.length]);
      return;
    }
    if (availableTabs.length > 1 && (jp.tabNext || jp.hotbarNext || jp.menuRight)) {
      const idx = availableTabs.indexOf(this.shopTab);
      this.setShopTab(availableTabs[(idx + 1) % availableTabs.length]);
      return;
    }

    if (jp.menuUp) {
      this.selectShopIndex(this.shopSelectedIndex - 1);
      return;
    }
    if (jp.menuDown) {
      this.selectShopIndex(this.shopSelectedIndex + 1);
      return;
    }

    if (this.shopTab === 'buy') {
      if (jp.confirm) {
        this.buyShopEntry(this.shopSelectedIndex);
      }
    } else if (this.shopTab === 'upgrades') {
      if (jp.confirm) {
        const toolId = ALL_UPGRADABLE_TOOL_IDS[this.shopSelectedIndex];
        if (toolId) this.upgradeTool(toolId);
      }
    } else if (this.shopTab === 'repair') {
      if (jp.confirm) {
        const repairableIds = this.getForgeRepairableItemIds();
        const targetId = repairableIds[this.shopSelectedIndex];
        if (targetId) this.repairUniversalItem(targetId);
      }
    } else {
      if (jp.eatItem) {
        this.sellShopEntry(this.shopSelectedIndex, true);
      } else if (jp.confirm) {
        this.sellShopEntry(this.shopSelectedIndex, false);
      }
    }
  }

  private updateDialogue(dt: number, input: ReturnType<InputManager['update']>): void {
    const callbacks = this.getDialogueCallbacks();
    const playerCtx = this.getPlayerIdentityContext();
    this.dialogue.update(dt, playerCtx, callbacks);

    const jp = input.justPressed;
    const snap = this.dialogue.getSnapshot(playerCtx);
    if (!snap) return;

    if (snap.isLineComplete && snap.choices.length > 0) {
      if (jp.menuUp || jp.menuLeft) {
        if (this.dialogue.moveChoice(-1)) {
          this.playTone(460, 0.04, 0.035);
        }
      } else if (jp.menuDown || jp.menuRight) {
        if (this.dialogue.moveChoice(1)) {
          this.playTone(500, 0.04, 0.035);
        }
      }
    }

    if (jp.confirm || jp.harvestOrInteract) {
      this.advanceDialogue();
    }
  }

  private updatePauseModal(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.cancel || jp.start) {
      this.togglePause(false);
      return;
    }
    const opt = PAUSE_OPTIONS[this.pauseSelectedIndex];
    const isAudioSlider =
      opt === 'volume_master' || opt === 'volume_music' || opt === 'volume_sfx';

    if (jp.menuUp) {
      this.selectPauseIndex(this.pauseSelectedIndex - 1);
      return;
    }
    if (jp.menuDown) {
      this.selectPauseIndex(this.pauseSelectedIndex + 1);
      return;
    }
    if (jp.menuLeft) {
      if (isAudioSlider) {
        this.adjustPauseVolume(opt, -0.1);
      } else {
        this.selectPauseIndex(this.pauseSelectedIndex - 1);
      }
      return;
    }
    if (jp.menuRight) {
      if (isAudioSlider) {
        this.adjustPauseVolume(opt, 0.1);
      } else {
        this.selectPauseIndex(this.pauseSelectedIndex + 1);
      }
      return;
    }
    if (jp.confirm) {
      if (opt !== 'import') {
        this.executePauseOption(opt);
      }
    }
  }

  private updateElevatorModal(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.cancel) {
      this.closeElevatorModal();
      return;
    }
    if (jp.menuUp || jp.menuLeft) {
      this.selectElevatorIndex(this.elevatorSelectedIndex - 1);
      return;
    }
    if (jp.menuDown || jp.menuRight) {
      this.selectElevatorIndex(this.elevatorSelectedIndex + 1);
      return;
    }
    if (jp.confirm || jp.harvestOrInteract) {
      this.confirmElevatorFloor();
    }
  }

  private updateFishing(dt: number, input: ReturnType<InputManager['update']>): void {
    if (input.justPressed.cancel) {
      this.cancelFishing();
      return;
    }

    const res = this.fishing.update(dt, input.fishingHold || this.fishingMouseHold);
    if (!res || !res.finished) return;

    this.fishingMouseHold = false;
    if (res.caught) {
      const spec = FISH_SPECIES.find((f) => f.id === res.fishId) ?? FISH_SPECIES[0];
      const added = this.farming.addItemToInventory(res.fishId, 1);
      const lang = this.i18n.getLanguage();
      const fishName = spec.names[lang];

      // Phase 3C: Record catch in 8-Species Fishing Album (count + max length in cm)
      const prev = this.fishingAlbum[res.fishId];
      const isNewRecord = !prev || res.lengthCm > prev.maxLengthCm;
      this.fishingAlbum[res.fishId] = {
        fishId: res.fishId,
        caughtCount: (prev?.caughtCount ?? 0) + 1,
        maxLengthCm: Math.max(prev?.maxLengthCm ?? 0, res.lengthCm),
      };
      const caughtUniqueSpecies = FISH_SPECIES.filter(
        (f) => (this.fishingAlbum[f.id]?.caughtCount ?? 0) > 0
      ).length;
      if (caughtUniqueSpecies >= FISH_SPECIES.length) {
        this.unlockAchievement('master_angler');
      }

      this.grantSkillXp('fishing', spec.xpReward);
      this.characterStats.addAttribute('dexterity', 1);
      this.farming.spawnBurst(this.player.x, this.player.y - 20, '#3FE0A0', '#D9B45B', 16);
      this.farming.spawnFloatingText(
        this.player.x,
        this.player.y - 36,
        `+1 ${fishName} (${res.lengthCm}cm)`,
        '#3FE0A0'
      );
      this.pushToast(
        added
          ? `${this.i18n.t('fishingCaughtToast')}: ${fishName} — ${res.lengthCm} cm${
              isNewRecord ? (lang === 'pt-BR' ? ' (Novo Recorde!)' : ' (New Record!)') : ''
            }`
          : this.i18n.t('inventoryFullToast'),
        added ? 'reward' : 'warning'
      );
      this.playCardDiscoveryChime();
      if (res.isCard10Catch) {
        this.pushToast(this.i18n.t('fishingCard10Toast'), 'reward');
        this.collectCardPickup(10, this.player.x, this.player.y);
      } else if ((spec.rare || spec.difficulty >= 0.68) && Math.random() < 0.35) {
        const fishChapter = this.currentMap === 'swamp' ? 9 : this.currentMap === 'beach' ? 10 : 4;
        const curSeason = this.timeManager.getSnapshot().season;
        const bonusCard = this.cards.getRandomUndiscoveredCard(fishChapter, curSeason);
        if (bonusCard) {
          this.collectCardPickup(bonusCard.id, this.player.x, this.player.y);
        }
      }
    } else {
      this.pushToast(this.i18n.t('fishingEscapedToast'), 'warning');
      this.playTone(190, 0.12, 0.055);
    }
    this.emitSnapshot(true);
  }

  private updateTitleMenu(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    const activeSlotInfo = this.saveSlots.find((s) => s.slot === this.activeSaveSlot);
    const activeSlotOccupied = Boolean(activeSlotInfo?.occupied);
    const activeSlotFocus: TitleFocus = `slot-${this.activeSaveSlot}` as TitleFocus;

    if (jp.start) {
      if (activeSlotOccupied) {
        this.continueSavedGame(this.activeSaveSlot);
      } else {
        this.startGame(this.activeSaveSlot);
      }
      return;
    }

    if (jp.menuLeft) {
      if (this.titleFocus === 'slot-2') {
        this.titleFocus = 'slot-1';
        this.selectSaveSlot(1);
      } else if (this.titleFocus === 'slot-3') {
        this.titleFocus = 'slot-2';
        this.selectSaveSlot(2);
      } else if (this.titleFocus === 'lang-en') {
        this.titleFocus = 'lang-pt';
        this.i18n.setLanguage('pt-BR');
        this.playTone(440, 0.055, 0.045);
      } else if (this.titleFocus !== 'slot-1' && this.titleFocus !== 'lang-pt') {
        this.titleFocus = 'lang-pt';
        this.i18n.setLanguage('pt-BR');
        this.playTone(440, 0.055, 0.045);
      }
    } else if (jp.menuRight) {
      if (this.titleFocus === 'slot-1') {
        this.titleFocus = 'slot-2';
        this.selectSaveSlot(2);
      } else if (this.titleFocus === 'slot-2') {
        this.titleFocus = 'slot-3';
        this.selectSaveSlot(3);
      } else if (this.titleFocus === 'lang-pt') {
        this.titleFocus = 'lang-en';
        this.i18n.setLanguage('en');
        this.playTone(494, 0.055, 0.045);
      } else if (this.titleFocus !== 'slot-3' && this.titleFocus !== 'lang-en') {
        this.titleFocus = 'lang-en';
        this.i18n.setLanguage('en');
        this.playTone(494, 0.055, 0.045);
      }
    } else if (jp.menuDown) {
      if (this.titleFocus === 'lang-pt' || this.titleFocus === 'lang-en') {
        this.titleFocus = activeSlotFocus;
        this.playTone(520, 0.055, 0.045);
      } else if (
        this.titleFocus === 'slot-1' ||
        this.titleFocus === 'slot-2' ||
        this.titleFocus === 'slot-3'
      ) {
        this.titleFocus = activeSlotOccupied ? 'continue' : 'play';
        this.playTone(554, 0.055, 0.045);
      } else if (this.titleFocus === 'continue') {
        this.titleFocus = 'play';
        this.playTone(554, 0.055, 0.045);
      }
    } else if (jp.menuUp) {
      if (this.titleFocus === 'play') {
        this.titleFocus = activeSlotOccupied ? 'continue' : activeSlotFocus;
        this.playTone(466, 0.055, 0.045);
      } else if (this.titleFocus === 'continue') {
        this.titleFocus = activeSlotFocus;
        this.playTone(466, 0.055, 0.045);
      } else if (
        this.titleFocus === 'slot-1' ||
        this.titleFocus === 'slot-2' ||
        this.titleFocus === 'slot-3'
      ) {
        this.titleFocus = this.i18n.getLanguage() === 'pt-BR' ? 'lang-pt' : 'lang-en';
        this.playTone(466, 0.055, 0.045);
      }
    }

    if (jp.confirm) {
      if (this.titleFocus === 'lang-pt') {
        this.i18n.setLanguage('pt-BR');
        this.titleFocus = activeSlotFocus;
        this.playTone(554, 0.06, 0.05);
      } else if (this.titleFocus === 'lang-en') {
        this.i18n.setLanguage('en');
        this.titleFocus = activeSlotFocus;
        this.playTone(554, 0.06, 0.05);
      } else if (
        this.titleFocus === 'slot-1' ||
        this.titleFocus === 'slot-2' ||
        this.titleFocus === 'slot-3'
      ) {
        const chosenSlot = Number(this.titleFocus.slice(-1)) as SaveSlotId;
        this.selectSaveSlot(chosenSlot);
        const slotInfo = this.saveSlots.find((s) => s.slot === chosenSlot);
        this.titleFocus = slotInfo?.occupied ? 'continue' : 'play';
      } else if (this.titleFocus === 'continue') {
        this.continueSavedGame(this.activeSaveSlot);
      } else if (this.titleFocus === 'play') {
        this.startGame(this.activeSaveSlot);
      }
    }
  }

  private updateCharacterCreator(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;

    // Virtual Keyboard navigation mode (100% Xbox Controller + Keyboard)
    if (this.virtualKeyboardOpen) {
      if (jp.start) {
        this.pressVirtualKeyboardKey('OK');
        return;
      }
      if (jp.cancel) {
        this.toggleVirtualKeyboard(false);
        return;
      }
      if (jp.useItem || jp.eatItem) {
        this.backspacePlayerName();
        return;
      }
      if (jp.menuUp) {
        this.setVirtualKeyboardCursor(this.virtualKeyboardRow - 1, this.virtualKeyboardCol);
        return;
      }
      if (jp.menuDown) {
        this.setVirtualKeyboardCursor(this.virtualKeyboardRow + 1, this.virtualKeyboardCol);
        return;
      }
      if (jp.menuLeft) {
        let nextCol = this.virtualKeyboardCol - 1;
        if (this.virtualKeyboardRow === 3 && this.virtualKeyboardCol === 9) {
          nextCol = 7;
        }
        this.setVirtualKeyboardCursor(this.virtualKeyboardRow, nextCol);
        return;
      }
      if (jp.menuRight) {
        let nextCol = this.virtualKeyboardCol + 1;
        if (this.virtualKeyboardRow === 3 && this.virtualKeyboardCol === 8) {
          nextCol = 0;
        }
        this.setVirtualKeyboardCursor(this.virtualKeyboardRow, nextCol);
        return;
      }
      if (jp.confirm) {
        this.pressVirtualKeyboardKey();
      }
      return;
    }

    if (jp.start) {
      this.confirmCharacterCreation();
      return;
    }

    const rowIdx = CREATOR_ROWS_ORDER.indexOf(this.creatorFocusRow);
    if (jp.menuUp) {
      const next =
        CREATOR_ROWS_ORDER[(rowIdx - 1 + CREATOR_ROWS_ORDER.length) % CREATOR_ROWS_ORDER.length];
      this.setCreatorFocusRow(next);
      return;
    }
    if (jp.menuDown) {
      const next = CREATOR_ROWS_ORDER[(rowIdx + 1) % CREATOR_ROWS_ORDER.length];
      this.setCreatorFocusRow(next);
      return;
    }

    if (this.creatorFocusRow !== 'confirm' && this.creatorFocusRow !== 'name') {
      if (jp.menuLeft) {
        this.cycleCreatorOption(this.creatorFocusRow, -1);
        return;
      }
      if (jp.menuRight) {
        this.cycleCreatorOption(this.creatorFocusRow, 1);
        return;
      }
    }

    if (jp.confirm) {
      if (this.creatorFocusRow === 'name') {
        this.toggleVirtualKeyboard(true);
      } else if (this.creatorFocusRow === 'confirm') {
        this.confirmCharacterCreation();
      } else {
        this.setCreatorFocusRow('confirm');
      }
    }
  }

  private updateSleepPrompt(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.cancel) {
      this.cancelSleepPrompt();
      return;
    }
    const canInstallCrib =
      this.relationships.spouseId !== null && !this.relationships.cribInstalled;
    const options: SleepPromptFocus[] = canInstallCrib ? ['yes', 'no', 'crib'] : ['yes', 'no'];
    const idx = Math.max(0, options.indexOf(this.sleepFocus));

    if (jp.menuLeft || jp.menuUp) {
      this.setSleepFocus(options[(idx - 1 + options.length) % options.length]);
    } else if (jp.menuRight || jp.menuDown) {
      this.setSleepFocus(options[(idx + 1) % options.length]);
    }
    if (jp.confirm) {
      if (this.sleepFocus === 'yes') {
        this.confirmSleep(false);
      } else if (this.sleepFocus === 'crib') {
        this.installNurseryCrib();
      } else {
        this.cancelSleepPrompt();
      }
    }
  }

  private updateSleepTransition(dt: number, input: ReturnType<InputManager['update']>): void {
    const FADE_SPEED = 2.2;
    const NIGHT_FADE_IN_DUR = 0.85;
    const NIGHT_HOLD_DUR = 1.45;
    const DAWN_FADE_OUT_DUR = 1.15;

    // 1. Full-screen Night Sky -> Dawn sleep transition (used by [E] Dormir & 02:00 cutoff)
    if (this.sleepFadePhase === 'night_fade_in') {
      this.sleepCutsceneTimer += dt;
      this.fadeAlpha = Math.min(1, this.sleepCutsceneTimer / NIGHT_FADE_IN_DUR);
      if (this.sleepCutsceneTimer >= NIGHT_FADE_IN_DUR) {
        this.sleepCutsceneTimer = 0;
        this.fadeAlpha = 1;
        this.sleepFadePhase = 'night_hold';
      }
      return;
    }

    if (this.sleepFadePhase === 'night_hold') {
      this.sleepCutsceneTimer += dt;
      this.fadeAlpha = 1;
      if (!this.sleepDayAdvanced && this.sleepCutsceneTimer >= 0.32) {
        this.sleepDayAdvanced = true;
        this.completeNightToDawnAdvance();
      }
      if (this.sleepCutsceneTimer >= NIGHT_HOLD_DUR) {
        this.sleepCutsceneTimer = 0;
        this.sleepFadePhase = 'dawn_fade_out';
        this.playTone(523.25, 0.08, 0.045);
        setTimeout(() => this.playTone(659.25, 0.12, 0.04), 80);
      }
      return;
    }

    if (this.sleepFadePhase === 'dawn_fade_out') {
      this.sleepCutsceneTimer += dt;
      this.fadeAlpha = Math.max(0, 1 - this.sleepCutsceneTimer / DAWN_FADE_OUT_DUR);
      if (this.sleepCutsceneTimer >= DAWN_FADE_OUT_DUR) {
        this.sleepCutsceneTimer = 0;
        this.fadeAlpha = 0;
        this.sleepFadePhase = 'none';
        if (this.pendingChildArrival && this.relationships.spouseId) {
          this.pendingChildArrival = false;
          this.dialogue.start(
            'family_quest_new_generation',
            buildFamilyQuestScene(this.relationships.spouseId, this.player.appearance.gender),
            'fq_1',
            this.getDialogueCallbacks()
          );
          this.playCardDiscoveryChime();
          this.emitSnapshot(true);
        } else {
          this.emitSnapshot(true);
        }
      }
      return;
    }

    // 2. Clinic Faint Rescue dark fade transition (0 HP combat defeat)
    if (this.sleepFadePhase === 'fading_out') {
      this.fadeAlpha = Math.min(1, this.fadeAlpha + dt * FADE_SPEED);
      if (this.fadeAlpha >= 1) {
        if (this.pendingClinicFaint) {
          this.faintHoldTimer += dt;
          if (this.faintHoldTimer >= 1.15) {
            this.faintHoldTimer = 0;
            this.wakeUpInClinicAfterFaint();
          }
          return;
        }
        // Fallback if any non-clinic caller reaches fading_out
        this.sleepCutsceneTimer = 0;
        this.sleepDayAdvanced = false;
        this.sleepFadePhase = 'night_hold';
      }
    } else if (this.sleepFadePhase === 'summary') {
      if (input.justPressed.confirm || input.justPressed.harvestOrInteract) {
        this.wakeUpNextDay();
      }
    } else if (this.sleepFadePhase === 'fading_in') {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * FADE_SPEED);
      if (this.fadeAlpha <= 0) {
        this.fadeAlpha = 0;
        this.sleepFadePhase = 'none';
        if (this.pendingClinicWakeDialogue) {
          const { attendant, feePaid, reason, energyPct } = this.pendingClinicWakeDialogue;
          this.pendingClinicWakeDialogue = null;
          this.relationships.markMet(attendant);
          const nodes = buildClinicFaintWakeDialogue(attendant, feePaid, reason, energyPct);
          this.dialogue.start('clinic_faint_wake', nodes, 'wake_1', this.getDialogueCallbacks());
          this.emitSnapshot(true);
        } else if (this.pendingChildArrival && this.relationships.spouseId) {
          this.pendingChildArrival = false;
          this.dialogue.start(
            'family_quest_new_generation',
            buildFamilyQuestScene(this.relationships.spouseId, this.player.appearance.gender),
            'fam_1',
            this.getDialogueCallbacks()
          );
          this.emitSnapshot(true);
        }
      }
    }
  }

  private updateCardLoreModal(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;
    if (jp.confirm || jp.cancel || jp.harvestOrInteract) {
      this.closeCardLoreModal();
    }
  }

  private updateLedger(input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;

    if (jp.toggleLedger || jp.cancel) {
      this.toggleLedger(false);
      return;
    }

    if (jp.tabPrev) {
      this.cycleLedgerTab(-1);
      return;
    }
    if (jp.tabNext) {
      this.cycleLedgerTab(1);
      return;
    }

    if (this.ledgerTab === 'inventory') {
      const total = this.farming.inventory.length;
      const cols = 6;
      if (jp.menuRight) {
        this.selectInventorySlot((this.inventorySelectedIndex + 1) % total);
      } else if (jp.menuLeft) {
        this.selectInventorySlot((this.inventorySelectedIndex - 1 + total) % total);
      } else if (jp.menuDown) {
        this.selectInventorySlot((this.inventorySelectedIndex + cols) % total);
      } else if (jp.menuUp) {
        this.selectInventorySlot((this.inventorySelectedIndex - cols + total) % total);
      }

      if (jp.eatItem) {
        this.eatSelectedInventoryItem(this.inventorySelectedIndex);
      }
      if (jp.confirm) {
        this.equipSelectedInventoryItem(this.inventorySelectedIndex);
      }
    } else if (this.ledgerTab === 'character') {
      const total = EQUIP_SLOT_ORDER.length;
      if (jp.menuRight) {
        this.selectEquipSlot((this.characterEquipSelectedIndex + 1) % total);
      } else if (jp.menuLeft) {
        this.selectEquipSlot((this.characterEquipSelectedIndex - 1 + total) % total);
      } else if (jp.menuDown) {
        this.selectEquipSlot((this.characterEquipSelectedIndex + 3) % total);
      } else if (jp.menuUp) {
        this.selectEquipSlot((this.characterEquipSelectedIndex - 3 + total) % total);
      }
      if (jp.confirm) {
        this.interactEquipmentSlot(this.characterEquipSelectedIndex);
      }
    } else if (this.ledgerTab === 'cards') {
      const cols = 4;
      const total = LEGEND_CARDS_CATALOG.length;
      if (jp.menuRight) {
        this.selectAlbumCard((this.albumSelectedIndex + 1) % total);
      } else if (jp.menuLeft) {
        this.selectAlbumCard((this.albumSelectedIndex - 1 + total) % total);
      } else if (jp.menuDown) {
        this.selectAlbumCard((this.albumSelectedIndex + cols) % total);
      } else if (jp.menuUp) {
        this.selectAlbumCard((this.albumSelectedIndex - cols + total) % total);
      }
    }
  }

  private updatePlaying(dt: number, input: ReturnType<InputManager['update']>): void {
    const jp = input.justPressed;

    // Tick Time-Warp Potion countdown in real-time (unscaled) & pending crop uproot timer
    if (this.pendingUprootTarget) {
      this.pendingUprootTarget.timer -= dt;
      if (this.pendingUprootTarget.timer <= 0) {
        this.pendingUprootTarget = null;
      }
    }
    if (this.timeWarpRemainingSec > 0) {
      this.timeWarpRemainingSec = Math.max(0, this.timeWarpRemainingSec - dt);
      if (this.timeWarpRemainingSec <= 0) {
        this.timeWarpRemainingSec = 0;
        this.timeWarpStacks = 0;
        const lang = this.i18n.getLanguage();
        this.pushToast(
          lang === 'pt-BR'
            ? '⏳ Efeito da Poção Alterar Tempo encerrado — relógio voltou ao normal (1.0x).'
            : '⏳ Time-Warp Potion expired — clock restored to normal (1.0x).',
          'affinity'
        );
        this.playTone(330, 0.09, 0.04);
        this.emitSnapshot(true);
      }
    }
    const timeWarpScale = this.getTimeWarpScale();

    // 1. Handle Radial Tool Wheel ([LT] held on Xbox / [Q] held on Keyboard)
    if (input.radialHeld) {
      if (!this.radialOpen) {
        this.radialOpen = true;
        this.radialHoveredIndex = Math.max(0, this.farming.selectedSlot);
        this.playTone(494, 0.045, 0.035);
      }

      const beforeRadialMin = this.timeManager.getMinutes();
      const hitExhaustion = this.timeManager.update(dt * 0.25 * timeWarpScale, false);
      this.advanceCraftingByClockDelta(beforeRadialMin, this.timeManager.getMinutes());
      if (hitExhaustion) {
        this.radialOpen = false;
        this.triggerClinicFaint('midnight');
        return;
      }

      const aimX = Math.hypot(input.rawStickX, input.rawStickY) > 0.28 ? input.rawStickX : input.moveX;
      const aimY = Math.hypot(input.rawStickX, input.rawStickY) > 0.28 ? input.rawStickY : input.moveY;
      if (Math.hypot(aimX, aimY) > 0.28) {
        const idx = this.angleToRadialSlice(Math.atan2(aimY, aimX));
        if (idx !== this.radialHoveredIndex) {
          this.radialHoveredIndex = idx;
          this.playTone(480 + idx * 28, 0.03, 0.025);
        }
      }
      return;
    } else if (this.radialOpen) {
      this.radialOpen = false;
      this.farming.selectSlot(this.radialHoveredIndex);
      this.player.cancelAction();
      this.mines.activeSlash = null;
      this.playTone(587.33, 0.055, 0.045);
    }

    // 2. Advance real-time in-game clock (scaled by active Time-Warp Potion!) & crafting benches
    const beforeMin = this.timeManager.getMinutes();
    const hitExhaustion = this.timeManager.update(dt * timeWarpScale, false);
    this.advanceCraftingByClockDelta(beforeMin, this.timeManager.getMinutes());
    if (hitExhaustion) {
      this.triggerClinicFaint('midnight');
      return;
    }

    // 2a. Dismount Horse ([F] Keyboard or [B] Xbox while riding outdoors)
    if (
      this.player.isMountedOnHorse &&
      (jp.dismountHorse || (jp.cancel && input.activeMode === 'gamepad'))
    ) {
      this.dismountHorse(false);
      return;
    }

    // 2a-new. Dedicated Builder Mode toggle ([B]) & Safe Crop Uproot ([R])
    if (jp.toggleBuilderMode) {
      this.toggleBuilderMode();
      return;
    }
    if (jp.uprootCrop) {
      this.uprootCropAhead();
      return;
    }

    // 2b. Pause Menu ([Menu/Start] Xbox or [Esc] Keyboard)
    if (jp.start || jp.cancel) {
      this.togglePause(true);
      return;
    }

    // 3. Toggle Livro-Caixa ([Y] Xbox or [I] / [Tab] Keyboard), World Map ([M] / [View]) & Calendar ([C])
    if (jp.toggleWorldMap) {
      this.toggleWorldMap(true);
      return;
    }
    if (jp.toggleCalendar) {
      this.toggleCalendar(true);
      return;
    }
    if (jp.toggleLedger) {
      this.toggleLedger(true);
      return;
    }

    // 4. Hotbar slot switching ([LB/RB], [1-6], Mouse Wheel)
    if (jp.selectSlotIndex !== null) {
      this.selectHotbarSlot(jp.selectSlotIndex);
    } else if (jp.hotbarPrev) {
      this.farming.cycleSlot(-1);
      this.player.cancelAction();
      this.mines.activeSlash = null;
      this.playTone(460 + this.farming.selectedSlot * 24, 0.04, 0.032);
    } else if (jp.hotbarNext) {
      this.farming.cycleSlot(1);
      this.player.cancelAction();
      this.mines.activeSlash = null;
      this.playTone(460 + this.farming.selectedSlot * 24, 0.04, 0.032);
    }

    // 4b. Phase 3D: Active River Boat Sailing Mode
    if (this.boatState.mounted) {
      this.updateBoatSailing(dt, input);
      return;
    }

    // 5. Player movement & collisions (Endurance + Boots + Horse +55% outdoors + Fish Stew +10%)
    const eqBonuses = this.getEquipmentBonuses();
    const horseMult =
      this.player.isMountedOnHorse && !isInteriorMap(this.currentMap) && this.currentMap !== 'mines'
        ? 1.55
        : 1;
    const stewMult = this.stewSpeedBuffMinutes > 0 ? 1.1 : 1;
    const coffeeMult = this.coffeeSpeedBuffMinutes > 0 ? 1.25 : 1;
    const foodSpeedMult = 1 + this.getFoodBuffPct('speed') / 100;
    const goodnessSpeedMult = 1 + this.getGoodnessPhysicalBonuses().moveSpeedPct / 100;
    const timeSnapForCols = this.timeManager.getSnapshot();
    const mapActiveColliders = this.map.getActiveColliders(
      timeSnapForCols.minutes,
      timeSnapForCols.weekdayIndex,
      timeSnapForCols.weather
    );
    const plantedTreeColliders =
      this.currentMap === 'farm' ? this.farming.getPlantedTreeColliders() : [];
    const activeColliders =
      this.currentMap === 'farm' &&
      (this.automation.machines.length > 0 || plantedTreeColliders.length > 0)
        ? [
            ...mapActiveColliders,
            ...this.automation.getMachineColliders(),
            ...plantedTreeColliders,
          ]
        : mapActiveColliders;
    const overloadMult =
      this.farming.getInventoryWeightKg() > this.getEffectiveMaxCarryWeightKg()
        ? 0.65
        : 1;
    // +10% brisk pace when walking on the built Farm Cobblestone Road
    const playerCol = Math.floor(this.player.x / WORLD.TILE_SIZE);
    const playerRow = Math.floor(this.player.y / WORLD.TILE_SIZE);
    const onFarmStoneRoad =
      this.currentMap === 'farm' &&
      this.map.tiles[playerRow]?.[playerCol] === TileType.Cobblestone;
    const roadSpeedMult = onFarmStoneRoad ? 1.1 : 1;
    // Live rain auto-extinguish for outdoor Farm campfires
    const curWeatherNow = this.timeManager.getWeather();
    if (curWeatherNow === 'rain' || curWeatherNow === 'storm') {
      const extinguishedLive = this.automation.extinguishCampfiresForRain();
      if (extinguishedLive > 0) {
        const langNow = this.i18n.getLanguage();
        this.pushToast(
          langNow === 'pt-BR'
            ? '🌧️ A chuva apagou sua fogueira na Fazenda!'
            : '🌧️ Rain extinguished your Farm campfire!',
          'warning'
        );
        this.emitSnapshot(true);
      }
    }
    this.player.update(
      dt,
      input,
      activeColliders,
      this.characterStats.getMoveSpeedMultiplier() *
        (1 + eqBonuses.speedBonusPct / 100) *
        horseMult *
        stewMult *
        coffeeMult *
        foodSpeedMult *
        goodnessSpeedMult *
        overloadMult *
        roadSpeedMult,
      this.map.getSurfaceAt(this.player.x, this.player.y),
      this.map.bridgeZones
    );
    this.updateGroundDropPickups(dt);

    // 5a-bench. Gentle +2 Energy/sec recovery while resting on any park/chapel/waterfall bench
    if (this.player.isSeatedOnBench) {
      if (this.farming.energy < this.farming.maxEnergy) {
        this.benchEnergyAccum += dt * 2;
        if (this.benchEnergyAccum >= 1) {
          const gain = Math.floor(this.benchEnergyAccum);
          this.benchEnergyAccum -= gain;
          this.farming.energy = Math.min(this.farming.maxEnergy, this.farming.energy + gain);
          if (Math.floor(this.player.seatRestTimer) % 2 === 0 && gain > 0) {
            this.farming.spawnFloatingText(this.player.x, this.player.y - 38, `+${gain} ⚡`, '#3FE0A0');
          }
        }
      } else {
        this.benchEnergyAccum = 0;
      }
    }

    // 5b. Check Map Transition Triggers (guarded by 0.6s post-arrival cooldown to prevent bounce loops)
    if (this.mapTransitionCooldown > 0) {
      this.mapTransitionCooldown = Math.max(0, this.mapTransitionCooldown - dt);
    }
    const T = WORLD.TILE_SIZE;
    if (this.mapTransitionCooldown > 0) {
      // Skip border transition checks while arrival cooldown is active
    } else if (this.currentMap === 'farm') {
      if (this.map.eastExitZone) {
        const ez = this.map.eastExitZone;
        if (this.player.x >= ez.x && this.player.y >= ez.y && this.player.y <= ez.y + ez.h) {
          this.beginMapTransition('square', 2.8 * T, 11 * T, 'east');
          return;
        }
      }
      if (this.map.northExitZone) {
        const nz = this.map.northExitZone;
        if (this.player.y <= nz.y + nz.h && this.player.x >= nz.x && this.player.x <= nz.x + nz.w) {
          this.beginMapTransition('woods', 15 * T, this.woodsMap.height - 2.8 * T, 'north');
          return;
        }
      }
    } else if (this.currentMap === 'woods') {
      if (this.map.southExitZone) {
        const sz = this.map.southExitZone;
        if (this.player.y >= sz.y && this.player.x >= sz.x && this.player.x <= sz.x + sz.w) {
          this.beginMapTransition('farm', 20.5 * T, 3.2 * T, 'south');
          return;
        }
      }
      if (this.map.westExitZone) {
        const wz = this.map.westExitZone;
        if (this.player.x <= wz.x + wz.w && this.player.y >= wz.y && this.player.y <= wz.y + wz.h) {
          this.beginMapTransition('waterfall', this.waterfallMap.width - 2.8 * T, 13.5 * T, 'west');
          return;
        }
      }
    } else if (isInteriorMap(this.currentMap) && this.map.exitMatZone) {
      const mz = this.map.exitMatZone;
      if (this.player.y >= mz.y && this.player.x >= mz.x && this.player.x <= mz.x + mz.w) {
        this.exitCurrentInterior();
        return;
      }
    } else if (this.currentMap === 'square') {
      if (this.map.westExitZone) {
        const wz = this.map.westExitZone;
        if (this.player.x <= wz.x + wz.w && this.player.y >= wz.y && this.player.y <= wz.y + wz.h) {
          this.beginMapTransition('farm', this.farmMap.width - 2.8 * T, 11 * T, 'west');
          return;
        }
      }
      if (this.map.northExitZone) {
        const nz = this.map.northExitZone;
        if (this.player.y <= nz.y + nz.h && this.player.x >= nz.x && this.player.x <= nz.x + nz.w) {
          this.beginMapTransition('church', 15 * T, this.churchMap.height - 2.8 * T, 'north');
          return;
        }
      }
      if (this.map.eastExitZone) {
        const ez = this.map.eastExitZone;
        if (this.player.x >= ez.x && this.player.y >= ez.y && this.player.y <= ez.y + ez.h) {
          this.beginMapTransition('gym', 2.8 * T, 10.5 * T, 'east');
          return;
        }
      }
      if (this.map.southExitZone) {
        const sz = this.map.southExitZone;
        if (this.player.y >= sz.y && this.player.x >= sz.x && this.player.x <= sz.x + sz.w) {
          this.beginMapTransition('beach', 15 * T, 2.8 * T, 'south');
          return;
        }
      }
      if (this.map.swampExitZone) {
        const sw = this.map.swampExitZone;
        if (this.player.y >= sw.y && this.player.x >= sw.x && this.player.x <= sw.x + sw.w) {
          this.beginMapTransition('swamp', 17.5 * T, 2.8 * T, 'south');
          return;
        }
      }
    } else if (this.currentMap === 'church') {
      if (this.map.southExitZone) {
        const sz = this.map.southExitZone;
        if (this.player.y >= sz.y && this.player.x >= sz.x && this.player.x <= sz.x + sz.w) {
          this.beginMapTransition('square', 13 * T, 2.8 * T, 'south');
          return;
        }
      }
      if (this.map.eastExitZone) {
        const ez = this.map.eastExitZone;
        if (this.player.x >= ez.x && this.player.y >= ez.y && this.player.y <= ez.y + ez.h) {
          this.beginMapTransition('graveyard', 2.8 * T, 10.5 * T, 'east');
          return;
        }
      }
      if (this.map.northeastExitZone) {
        const nez = this.map.northeastExitZone;
        if (
          this.player.y <= nez.y + nez.h &&
          this.player.x >= nez.x &&
          this.player.x <= nez.x + nez.w
        ) {
          this.beginMapTransition('quarry', 15 * T, this.quarryMap.height - 2.8 * T, 'north');
          return;
        }
      }
    } else if (this.currentMap === 'graveyard' && this.map.westExitZone) {
      const wz = this.map.westExitZone;
      if (this.player.x <= wz.x + wz.w && this.player.y >= wz.y && this.player.y <= wz.y + wz.h) {
        this.beginMapTransition('church', this.churchMap.width - 2.8 * T, 12.5 * T, 'west');
        return;
      }
    } else if (this.currentMap === 'quarry' && this.map.southExitZone) {
      const sz = this.map.southExitZone;
      if (this.player.y >= sz.y && this.player.x >= sz.x && this.player.x <= sz.x + sz.w) {
        this.beginMapTransition('church', 37 * T, 3.0 * T, 'south');
        return;
      }
    } else if (this.currentMap === 'waterfall' && this.map.eastExitZone) {
      const ez = this.map.eastExitZone;
      if (this.player.x >= ez.x && this.player.y >= ez.y && this.player.y <= ez.y + ez.h) {
        this.beginMapTransition('woods', 2.8 * T, 15.5 * T, 'east');
        return;
      }
    } else if (this.currentMap === 'sewers' && this.map.northExitZone) {
      const nz = this.map.northExitZone;
      if (this.player.y <= nz.y + nz.h && this.player.x >= nz.x && this.player.x <= nz.x + nz.w) {
        this.audio.playDoorClose();
        this.beginMapTransition('square', 35 * T, 26.2 * T, 'south', 6.5, false);
        return;
      }
    } else if (this.currentMap === 'gym' && this.map.westExitZone) {
      const wz = this.map.westExitZone;
      if (this.player.x <= wz.x + wz.w && this.player.y >= wz.y && this.player.y <= wz.y + wz.h) {
        this.beginMapTransition('square', this.squareMap.width - 2.8 * T, 11 * T, 'west');
        return;
      }
    } else if (this.currentMap === 'beach') {
      if (this.map.northExitZone) {
        const nz = this.map.northExitZone;
        if (this.player.y <= nz.y + nz.h && this.player.x >= nz.x && this.player.x <= nz.x + nz.w) {
          this.beginMapTransition('square', 15 * T, this.squareMap.height - 2.8 * T, 'north');
          return;
        }
      }
      if (this.map.eastExitZone) {
        const ez = this.map.eastExitZone;
        if (this.player.x >= ez.x && this.player.y >= ez.y && this.player.y <= ez.y + ez.h) {
          this.beginMapTransition('swamp', 2.8 * T, 14.5 * T, 'east');
          return;
        }
      }
    } else if (this.currentMap === 'swamp') {
      if (this.map.northExitZone) {
        const nz = this.map.northExitZone;
        if (this.player.y <= nz.y + nz.h && this.player.x >= nz.x && this.player.x <= nz.x + nz.w) {
          this.beginMapTransition('square', 37.5 * T, this.squareMap.height - 2.8 * T, 'north');
          return;
        }
      }
      if (this.map.westExitZone) {
        const wz = this.map.westExitZone;
        if (this.player.x <= wz.x + wz.w && this.player.y >= wz.y && this.player.y <= wz.y + wz.h) {
          this.beginMapTransition('beach', this.beachMap.width - 2.8 * T, 8.5 * T, 'west');
          return;
        }
      }
    }

    // 5c. Real-time Mines Enemies, Bombs, Mist Staff Projectiles, Magnetic Drops & Contact Damage
    if (this.currentMap === 'mines') {
      this.mines.setCurrentSeasonIndex(this.getCurrentSeasonIndex());
      const magnetRadius = this.equipment.amulet === 'gear_magnet_ring' ? 190 : 42;
      const foodDefenseBoost = Math.round(this.getFoodBuffPct('defense') * 0.45);
      const mineTick = this.mines.update(
        dt,
        this.player.x,
        this.player.y,
        eqBonuses.defense + foodDefenseBoost,
        magnetRadius,
        this.characterStats.hasProfession('mining_miner'),
        this.characterStats.hasProfession('mining_geologist')
      );
      if (mineTick.cameraShake > 0) {
        this.renderer.triggerCameraShake(
          mineTick.cameraShake,
          mineTick.playerDamaged > 0 ? 0.22 : 0.18
        );
      }
      for (const stomp of mineTick.stompPoints) {
        this.farming.spawnBurst(stomp.x, stomp.y, '#7F8898', '#4A3528', 6);
      }
      for (const blast of mineTick.bombExplosions) {
        this.farming.spawnBurst(blast.x, blast.y, '#E87A35', '#FFF0B8', 24);
        this.farming.spawnBurst(blast.x, blast.y, '#7F8898', '#4A3528', 14);
        this.audio.playPickaxe(true);
        if (blast.miningXp > 0) {
          this.grantSkillXp('mining', blast.miningXp);
        }
        if (blast.combatXp > 0) {
          this.grantSkillXp('combat', blast.combatXp);
        }
        if (blast.bossDefeatedFloor) {
          this.handleMineBossDefeated(blast.bossDefeatedFloor, blast.x, blast.y);
        } else if (blast.revealedLadder) {
          this.pushToast(this.i18n.t('minesLadderRevealedToast'), 'reward');
          this.playTone(659.25, 0.08, 0.05);
        }
        if (blast.foundCard11) {
          this.pushToast(this.i18n.t('minesCard11Toast'), 'reward');
          this.collectCardPickup(11, blast.x, blast.y);
        }
        if (blast.golemFlowerItem) {
          this.notifyGolemFlowerDrop(blast.x, blast.y, blast.golemFlowerItem);
        }
      }
      for (const ph of mineTick.projectileHits) {
        this.farming.spawnBurst(ph.x, ph.y, '#3FE0A0', '#A6FFE0', ph.defeated ? 14 : 7);
        this.audio.playSword(true, ph.defeated);
        if (ph.defeated) {
          this.grantSkillXp('combat', ph.xp);
        }
        if (ph.bossDefeatedFloor) {
          this.handleMineBossDefeated(ph.bossDefeatedFloor, ph.x, ph.y);
        } else if (ph.revealedLadder) {
          this.pushToast(this.i18n.t('minesLadderRevealedToast'), 'reward');
          this.playTone(659.25, 0.08, 0.05);
        }
        if (ph.golemFlowerItem) {
          this.notifyGolemFlowerDrop(ph.x, ph.y, ph.golemFlowerItem);
        }
      }
      if (mineTick.collectedDrops.length > 0) {
        const lang = this.i18n.getLanguage();
        for (const drop of mineTick.collectedDrops) {
          if (drop.gold > 0) {
            this.farming.gold += drop.gold;
            this.farming.dailyGoldEarned += drop.gold;
            this.farming.spawnFloatingText(this.player.x, this.player.y - 34, `+${drop.gold}g`, '#D9B45B');
          }
          if (drop.itemId && drop.qty > 0) {
            this.tryCollectItem(drop.itemId, drop.qty, this.player.x, this.player.y - 8, '#3FE0A0');
          }
        }
        this.audio.playCoins();
        this.emitSnapshot(true);
      }
      if (mineTick.playerDamaged > 0) {
        this.wearEquippedDefenseGear(1);
        // Apply physical knockback away from Crystal Slime / Mine enemy, strictly clamped inside playable walls
        const safeKb = this.minesMap.applySafeKnockback(
          this.player.x,
          this.player.y,
          mineTick.playerKnockbackX,
          mineTick.playerKnockbackY,
          false
        );
        this.player.x = safeKb.x;
        this.player.y = safeKb.y;
        this.farming.spawnFloatingText(
          this.player.x,
          this.player.y - 38,
          `-${mineTick.playerDamaged} HP`,
          '#9E2A2B'
        );
        this.farming.spawnBurst(this.player.x, this.player.y - 12, '#9E2A2B', '#EFE4CE', 8);
        this.audio.playPlayerDamage();
      }
      if (mineTick.playerDefeated) {
        const lang = this.i18n.getLanguage();
        this.triggerClinicFaint(
          'hp',
          lang === 'pt-BR' ? 'nas Minas de Cinzaverde' : 'in the Cinzaverde Mines'
        );
        return;
      }
    }

    const nearest = this.map.getNearestNpc(
      this.player.x,
      this.player.y,
      this.currentMap,
      this.timeManager.getMinutes(),
      this.timeManager.getWeekdayIndex(),
      this.timeManager.getWeather()
    );
    this.nearNpcId = nearest ? nearest.id : null;

    // 5d. Hold-to-charge Upgraded Hoe & Watering Can (Lv 2-5) on Farm & Glass Greenhouse
    const equippedNow = this.farming.getEquippedSlot();
    const isUpgradedFarmTool =
      (this.currentMap === 'farm' || this.currentMap === 'interior_greenhouse') &&
      (equippedNow.id === 'hoe' || equippedNow.id === 'watering_can') &&
      this.toolLevels[equippedNow.id] >= 2;

    if (this.toolChargeActive) {
      if (!isUpgradedFarmTool || !input.useItemHeld) {
        const wasCharged = this.toolChargeTimer >= 0.35;
        this.toolChargeActive = false;
        this.toolChargeTimer = 0;
        if (isUpgradedFarmTool) {
          if (wasCharged) {
            this.fireChargedFarmTool();
          } else {
            const ahead = this.farming.getTargetTileAhead(
              this.player.x,
              this.player.y,
              this.player.facing,
              this.map.cols,
              this.map.rows
            );
            this.performUseItemOn(ahead.col, ahead.row);
          }
          return;
        }
      } else {
        this.toolChargeTimer += dt;
        return;
      }
    }

    // 6. Use equipped tool/seed/food/rod/sword/pickaxe/bomb — OR give gift directly via [X] beside NPC!
    if (jp.useItem) {
      const giftItemId = this.getEquippedGiftableItem();
      const introDone = nearest
        ? nearest.npcId === 'gideon'
          ? this.prologueCompleted
          : nearest.npcId === 'bartolomeu' || nearest.npcId === 'clara'
          ? this.scene02Completed
          : true
        : false;

      if (nearest && giftItemId && introDone) {
        this.giveEquippedGiftToNpc(nearest.npcId);
        return;
      }

      if (
        (this.currentMap === 'beach' ||
          this.currentMap === 'quarry' ||
          this.currentMap === 'waterfall' ||
          this.currentMap === 'swamp') &&
        this.map.getFishingZoneAt(this.player.x, this.player.y)
      ) {
        if (this.tryStartFishing()) return;
      }

      if (this.currentMap === 'mines') {
        const equipped = this.farming.getEquippedSlot();
        if (equipped.id === 'mine_bomb') {
          this.tryUseStage11B2Tool();
          return;
        }
        if (this.isHeldWeaponItemId(equipped.id)) {
          this.performMineSwordAttack();
          return;
        }
        if (equipped.id === 'iron_pickaxe' || equipped.id === 'axe') {
          this.performMinePickaxeStrike();
          return;
        }
        if (equipped.id && isEdibleItem(equipped.kind)) {
          this.eatSelectedInventoryItem(this.farming.selectedSlot);
          return;
        }
        const fl = this.mines.floorState;
        const enemyNearby = Boolean(
          fl && fl.enemies.some((e) => Math.hypot(this.player.x - e.x, this.player.y - e.y) <= 64)
        );
        if (
          !enemyNearby &&
          fl &&
          fl.rocks.some((r) => Math.hypot(this.player.x - r.x, this.player.y - r.y) <= 42)
        ) {
          this.pushToast(this.i18n.t('needPickaxeToast'), 'warning');
          this.playTone(210, 0.08, 0.045);
        } else {
          this.performMineUnarmedPunch();
        }
      } else if (this.currentMap === 'farm' || this.currentMap === 'interior_greenhouse') {
        if (this.currentMap === 'farm' && this.isBuilderModeActive()) {
          const ahead = this.farming.getTargetTileAhead(
            this.player.x,
            this.player.y,
            this.player.facing,
            this.map.cols,
            this.map.rows
          );
          this.interactBuilderTile(ahead.col, ahead.row, false);
          return;
        }
        const spaceEquipId = this.farming.getEquippedSlot().id;
        const holdingGatherTool = spaceEquipId === 'axe' || spaceEquipId === 'iron_pickaxe';
        if (this.currentMap === 'farm' && holdingGatherTool && this.tryChopOrMineOutdoor()) {
          return;
        }
        if (this.currentMap === 'farm' && this.tryAttackWorldHostiles()) {
          return;
        }
        if (this.tryUseStage11B2Tool()) {
          return;
        }
        if (this.currentMap === 'farm' && this.tryChopOrMineOutdoor()) {
          return;
        }
        // Safe crop uproot check BEFORE upgraded-hoe charge so a Hoe facing a crop always enters 2-step safe confirm
        if (spaceEquipId === 'hoe') {
          const aheadCrop = this.farming.getTargetTileAhead(
            this.player.x,
            this.player.y,
            this.player.facing,
            this.map.cols,
            this.map.rows
          );
          if (this.farming.getTile(aheadCrop.col, aheadCrop.row, this.currentMap === 'interior_greenhouse')?.crop) {
            this.handleUprootCropAt(aheadCrop.col, aheadCrop.row, false);
            return;
          }
        }
        if (isUpgradedFarmTool) {
          if (this.chargedToolMode) {
            this.fireChargedFarmTool();
          } else {
            this.toolChargeActive = true;
            this.toolChargeTimer = 0;
          }
          return;
        }
        const ahead = this.farming.getTargetTileAhead(
          this.player.x,
          this.player.y,
          this.player.facing,
          this.map.cols,
          this.map.rows
        );
        this.performUseItemOn(ahead.col, ahead.row);
      } else if (!isInteriorMap(this.currentMap)) {
        // All outdoor maps & Catacombs support tree chopping (Axe), rock mining (Pickaxe), hostile combat, Stage 11B-2 tools & eating
        const spaceEquipId = this.farming.getEquippedSlot().id;
        const holdingGatherTool = spaceEquipId === 'axe' || spaceEquipId === 'iron_pickaxe';
        if (holdingGatherTool && this.tryChopOrMineOutdoor()) {
          return;
        }
        if (this.tryAttackWorldHostiles()) {
          return;
        }
        if (this.tryUseStage11B2Tool()) {
          return;
        }
        if (this.tryChopOrMineOutdoor()) {
          return;
        }
        const slot = this.farming.inventory[this.farming.selectedSlot];
        if (slot?.id === 'axe') {
          this.player.triggerAction('axe');
          this.audio.playHoe();
        } else if (slot?.id === 'iron_pickaxe') {
          this.player.triggerAction('iron_pickaxe');
          this.audio.playPickaxe(false);
        } else if (slot?.id && isEdibleItem(slot.kind)) {
          this.eatSelectedInventoryItem(this.farming.selectedSlot);
        }
      } else {
        if (this.tryPlaceEquippedPlushieInHouse()) {
          return;
        }
        if (this.tryUseStage11B2Tool()) {
          return;
        }
        const slot = this.farming.inventory[this.farming.selectedSlot];
        if (slot?.id && isEdibleItem(slot.kind)) {
          this.eatSelectedInventoryItem(this.farming.selectedSlot);
        }
      }
    }

    // 7. Pick up card, talk/gift NPC, Shop, Forage, Mines ladders/vault, Notice Board, Shipping Box, sleep, or harvest ([A] / [E])
    if (jp.harvestOrInteract) {
      this.performHarvestOrInteract();
    }

    // 8. Debug shortcut ([T] Keyboard): accelerate clock +2 hours
    if (jp.simulateNextDay) {
      this.debugAdvanceTime();
    }
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.input.destroy();
    this.assets.destroy();
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerdown', this.handleGlobalAudioUnlock);
      window.removeEventListener('keydown', this.handleGlobalAudioUnlock);
    }
    this.audio.destroy();
    this.listeners.clear();
  }
}

export { ITEM_CATALOG };
