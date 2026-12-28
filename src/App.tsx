import { MouseEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Baby,
  Backpack,
  Cake,
  Calendar,
  Compass,
  Download,
  Droplets,
  Flame,
  Footprints,
  Gamepad2,
  Hammer,
  Heart,
  Keyboard,
  Moon,
  Pause,
  Save,
  Scale,
  Shield,
  Skull,
  Sparkles,
  Sun,
  Sword,
  Ticket,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';
import { getMineBiomeForFloor, MINE_CONFIG } from './game/mines';
import { ASSET_MANIFEST } from './assetManager';
import { DEFAULT_AUDIO_SETTINGS } from './audio';
import { DEFAULT_APPEARANCE } from './characterCreator';
import { createDefaultCosmeticsState } from './cosmeticsRegistry';
import {
  computeEquipmentBonuses,
  DEFAULT_EQUIPMENT,
  DEFAULT_UNLOCKED_EXPANSIONS,
  getItemMaxDurability,
  getToolDisplayName,
  isDurableItem,
} from './equipment';
import { getInteriorDefinition } from './interiors';
import { useActiveVersion } from './hooks/useActiveVersion';
import { BlueprintsModal } from './components/BlueprintsModal';
import { CalendarModal, WeatherGlyph } from './components/CalendarModal';
import { CardArtwork } from './components/CardArtFallback';
import { CharacterCreatorModal } from './components/CharacterCreatorModal';
import { CivicBoardModal } from './components/CivicBoardModal';
import { getFestivalForSeason, getWeatherLabel } from './data/calendar';
import { DynamicControlLegend } from './components/ControlPrompts';
import { ArmWrestlingModal } from './components/ArmWrestlingModal';
import { CountryQuizModal } from './components/CountryQuizModal';
import { CraftingModal } from './components/CraftingModal';
import { DanceClassModal } from './components/DanceClassModal';
import { DialogueBox } from './components/DialogueBox';
import { ElevatorModal } from './components/ElevatorModal';
import { FireplaceCookingModal } from './components/FireplaceCookingModal';
import { FishingModal } from './components/FishingModal';
import { FlagQuizModal } from './components/FlagQuizModal';
import { GolemModal, PlacedMachineModal } from './components/GolemAndMachineModal';
import { HotbarItemIcon } from './components/HotbarIcons';
import { HouseChestModal } from './components/HouseChestModal';
import { HouseTvModal } from './components/HouseTvModal';
import { HouseWardrobeModal } from './components/HouseWardrobeModal';
import { IntroCutsceneOverlay } from './components/IntroCutsceneOverlay';
import { LedgerBookModal } from './components/LedgerBookModal';
import { MuseumModal } from './components/MuseumModal';
import { NpcActionMenu } from './components/NpcActionMenu';
import { Achievements1000GPanel, PauseMenuModal } from './components/PauseMenuModal';
import { ProfessionModal } from './components/ProfessionModal';
import { RadialWheel } from './components/RadialWheel';
import { ArcadeMinigamesModal } from './components/ArcadeMinigamesModal';
import { RpsMinigameModal } from './components/RpsMinigameModal';
import { SalonModal } from './components/SalonModal';
import { ShippingBoxModal } from './components/ShippingBoxModal';
import { ShopModal } from './components/ShopModal';
import { StudioSplashOverlay } from './components/StudioSplashOverlay';
import { TavernMinigamesModal } from './components/TavernMinigamesModal';
import { WorldMapModal } from './components/WorldMapModal';
import { getAchievementDef, MAX_GAMERSCORE } from './game/achievements';
import { LEGEND_CARDS_CATALOG, MATHEUS_MINIGAME_CARD_IDS } from './game/cards';
import { SKILL_ORDER } from './game/characterStats';
import {
  ALL_UPGRADABLE_TOOL_IDS,
  DEFAULT_BUILDING_LEVELS,
  DEFAULT_TOOL_DURABILITY,
  DEFAULT_TOOL_LEVELS,
  GameSnapshot,
  InventorySlotSnapshot,
  SCREEN,
  UpgradableToolId,
} from './game/config';
import { CHEST_SIZE, CROP_CATALOG, ENERGY_CONFIG, ITEM_CATALOG, ItemId } from './game/farming';
import { DICTIONARY } from './game/i18n';
import { GameEngine } from './game/main';
import { NPC_CATALOG, NpcId } from './relationships';

const UPGRADABLE_TOOL_IDS: ReadonlySet<string> = new Set<UpgradableToolId>(ALL_UPGRADABLE_TOOL_IDS);

const INITIAL_INVENTORY: InventorySlotSnapshot[] = [
  { index: 0, id: 'hoe', kind: 'tool', quantity: null },
  { index: 1, id: 'watering_can', kind: 'tool', quantity: null },
  { index: 2, id: 'axe', kind: 'tool', quantity: null },
  { index: 3, id: 'iron_pickaxe', kind: 'tool', quantity: null },
  { index: 4, id: 'seed_mist_turnip', kind: 'seed', cropId: 'mist_turnip', quantity: 10 },
  { index: 5, id: 'seed_golden_wheat', kind: 'seed', cropId: 'golden_wheat', quantity: 10 },
  { index: 6, id: 'scythe', kind: 'tool', quantity: null },
  { index: 7, id: 'milk_pail', kind: 'tool', quantity: null },
  { index: 8, id: 'shears', kind: 'tool', quantity: null },
  { index: 9, id: 'shovel', kind: 'tool', quantity: null },
  { index: 10, id: 'seed_wall_strawberry', kind: 'seed', cropId: 'wall_strawberry', quantity: 6 },
  { index: 11, id: null, kind: null, quantity: null },
];

const INITIAL_SNAPSHOT: GameSnapshot = {
  gameState: 'STUDIO_SPLASH',
  currentMap: 'farm',
  language: 'pt-BR',
  activeInput: 'keyboard',
  isGamepadConnected: false,
  showSafeArea: false,
  titleFocus: 'lang-pt',
  nearNpcId: null,
  assetsLoaded: 0,
  assetsTotal: Object.keys(ASSET_MANIFEST).length,
  cardSealedUrl: null,
  npcPortraitUrls: {
    gideon: null,
    bartolomeu: null,
    clara: null,
    helena: null,
    silas: null,
    livia: null,
    camila: null,
    mateus: null,
    tenorio: null,
    maria_helena: null,
    bruto: null,
    lucas: null,
    rafael: null,
    beatriz: null,
    sofia: null,
    arthur: null,
    valentin: null,
    samira: null,
    henrique: null,
    joselia: null,
    bento: null,
    vespera: null,
    marcos: null,
    shadow_merchant: null,
    valdir: null,
    otavio_alencar: null,
    cecilia_alencar: null,
    marina_alencar: null,
    pastor_jonas: null,
    ester_nogueira: null,
    gabriel_nogueira: null,
    vitor_vasconcelos: null,
    monica_vasconcelos: null,
    isabela_vasconcelos: null,
    pedrinho_vasconcelos: null,
    tereza_ferraz: null,
    caua_ferraz: null,
    bia_ferraz: null,
    raimundo_moreira: null,
    lucia_moreira: null,
    taina_moreira: null,
    rildo_fernandes: null,
    samuel_fernandes: null,
    matheus_henrique: null,
    heitor: null,
  },
  audioSettings: { ...DEFAULT_AUDIO_SETTINGS },
  gold: 100,
  civicSeals: 0,
  shopDiscountRate: 0,
  shippedGoldToday: 0,
  day: 1,
  selectedSlot: 0,
  hotbarSlots: INITIAL_INVENTORY.slice(0, 6),
  inventorySlots: INITIAL_INVENTORY,
  backpackTier: 1,
  backpackUpgraded: false,
  inventoryWeightKg: 2.0,
  maxInventoryWeightKg: 40,
  isOverencumbered: false,
  unlockedCardIds: [],
  recentCardBannerId: null,
  card01BonusActive: false,
  card02BonusActive: false,
  timeFormatted: '06:00',
  season: 'spring',
  weekdayIndex: 0,
  dayPhase: 'morning',
  lanternActive: false,
  weather: 'sunny',
  tomorrowWeather: 'sunny',
  calendarOpen: false,
  todayBirthdayNpcIds: [],
  todayFestivalId: null,
  festivalCompletedThisSeason: false,
  sleepPromptOpen: false,
  sleepFocus: 'yes',
  daySummary: null,
  cardLoreModalId: null,
  fadeAlpha: 0,
  energy: ENERGY_CONFIG.MAX,
  maxEnergy: ENERGY_CONFIG.MAX,
  energyWarningActive: false,
  ledgerOpen: false,
  ledgerTab: 'inventory',
  inventorySelectedIndex: 0,
  albumSelectedIndex: 0,
  radialOpen: false,
  radialHoveredIndex: 0,
  dialogue: null,
  dialoguePortraitUrl: null,
  relationships: {
    npcs: (Object.keys(NPC_CATALOG) as NpcId[]).map((id) => ({
      id,
      met: false,
      points: 0,
      hearts: 0,
      maxHearts: 10,
      progressInHeart: 0,
      giftedToday: false,
      talkedToday: false,
      romanceEligible: NPC_CATALOG[id].romanceEligible,
      romanceCompatible: NPC_CATALOG[id].romanceEligible,
      loveUnlocked: false,
      lovePoints: 0,
      loveHearts: 0,
      storyStage: 1,
      isDating: false,
      isSpouse: false,
      canDate: false,
      canPropose: false,
      canFamilyQuest: false,
    })),
    benefactor: 0,
    tycoon: 0,
    civicProfile: 'balanced',
    spouseId: null,
    cribInstalled: false,
    hasChild: false,
    familyStatus: 'none',
    familyMode: null,
    familyProgressDays: 0,
    familyTotalDays: 14,
  },
  toasts: [],
  prologueCompleted: false,
  scene02Completed: false,
  shopOpen: false,
  activeShopId: 'bakery',
  shopTab: 'buy',
  shopSelectedIndex: 0,
  ownedFurnitureIds: [],
  ownedOutfitIds: ['farm_default'],
  npcActionMenu: null,
  craftingOpenStation: null,
  craftingSelectedIndex: 0,
  craftingStations: [
    {
      stationId: 'mill',
      status: 'idle',
      recipeId: null,
      outputItemId: null,
      elapsedMinutes: 0,
      totalMinutes: 0,
      progress: 0,
    },
    {
      stationId: 'oven',
      status: 'idle',
      recipeId: null,
      outputItemId: null,
      elapsedMinutes: 0,
      totalMinutes: 0,
      progress: 0,
    },
    {
      stationId: 'alchemy',
      status: 'idle',
      recipeId: null,
      outputItemId: null,
      elapsedMinutes: 0,
      totalMinutes: 0,
      progress: 0,
    },
    {
      stationId: 'furnace',
      status: 'idle',
      recipeId: null,
      outputItemId: null,
      elapsedMinutes: 0,
      totalMinutes: 0,
      progress: 0,
    },
  ],
  civicBoardOpen: false,
  civicBoardTab: 'decrees',
  civicBoardSelectedIndex: 0,
  completedDecreeIds: [],
  completedWorkIds: [],
  civicJobs: [],
  civicJobsDaysUntilRefresh: 3,
  civicLastJobsRefreshDay: 1,
  playerName: 'Aventureiro',
  playerAppearance: { ...DEFAULT_APPEARANCE },
  creatorFocusRow: 'name',
  virtualKeyboardOpen: false,
  virtualKeyboardRow: 0,
  virtualKeyboardCol: 0,
  unlockedAchievementIds: [],
  activeAchievementBanner: null,
  characterStats: {
    attributes: {
      strength: 1,
      charisma: 0,
      endurance: 0,
      wisdom: 0,
      dexterity: 0,
      faith: 0,
    },
    skills: SKILL_ORDER.map((id) => ({
      id,
      level: 1,
      xp: 0,
      xpToNext: 100,
      professionId: null,
    })),
    workoutsToday: 0,
    maxWorkoutsPerDay: 3,
    extraWorkoutsToday: 0,
    strengthXp: 0,
    strengthXpToNext: 40,
    strengthCarryBonusKg: 0,
    hasLiftingBelt: false,
    liftingBeltBonusKg: 0,
    proteinShakeBuffActive: false,
    churchCharityDoneToday: false,
    churchStudyDoneToday: false,
    mariaTaskDoneToday: false,
    pendingProfessionSkill: null,
  },
  professionChoiceIndex: 0,
  hasSavedGame: false,
  savedGameSummary: null,
  pauseOpen: false,
  pauseSelectedIndex: 0,
  lastSavedAt: null,
  fishing: null,
  scene03Completed: false,
  mineFloor: 1,
  mineHp: 100,
  mineMaxHp: 100,
  unlockedElevatorFloors: [1],
  defeatedBossFloors: [],
  repairedElevatorFloors: [],
  activeMineBoss: null,
  elevatorModalOpen: false,
  elevatorSelectedIndex: 0,
  eternalPactUnlocked: false,
  equipment: { ...DEFAULT_EQUIPMENT },
  equipmentBonuses: computeEquipmentBonuses(DEFAULT_EQUIPMENT, DEFAULT_APPEARANCE.outfitId),
  characterEquipSelectedIndex: 0,
  worldMapOpen: false,
  worldMapUrl: null,
  unlockedExpansions: { ...DEFAULT_UNLOCKED_EXPANSIONS },
  chestOpen: false,
  chestSlots: Array.from({ length: CHEST_SIZE }, (_, i) => ({
    index: i,
    id: null,
    kind: null,
    quantity: null,
  })),
  chestFocusPane: 'bag',
  chestBagSelectedIndex: 0,
  chestBoxSelectedIndex: 0,
  cookingOpen: false,
  cookingSelectedIndex: 0,
  cookingSource: 'fireplace',
  isMountedOnHorse: false,
  stewSpeedBuffMinutes: 0,
  totalFlowersHarvested: 0,
  totalAnimalProductsCollected: 0,
  totalAnimalsPetted: 0,
  toolLevels: { ...DEFAULT_TOOL_LEVELS },
  beehiveReady: true,
  beehiveMagical: true,
  placedSprinklersCount: 0,
  hasMagnetRing: false,
  salonOpen: false,
  salonContext: 'atelier',
  salonCharismaBuffActive: false,
  arcadeTickets: 0,
  activeMinigame: null,
  restoredTombstoneIds: [],
  tavernTrackIndex: 0,
  charismaBuffMinutes: 0,
  coffeeSpeedBuffMinutes: 0,
  greenhousePlotsCount: 0,
  waterfallDateDoneToday: false,
  unlockedPlushieIds: [],
  placedHousePlushies: [],
  arcadeHighScores: {},
  faintOverlayMessage: null,
  animalFriendship: {},
  claimedNpcStoryMilestones: [],
  placedMachines: [],
  mossGolems: [],
  golemModalMode: null,
  golemModalTargetId: null,
  activePlacedMachineId: null,
  chargedToolMode: false,
  wateringCanWater: 20,
  wateringCanMaxWater: 20,
  cosmetics: createDefaultCosmeticsState(),
  builtBlueprints: [],
  blueprintsModalOpen: false,
  mineObjective: null,
  ownedPets: [],
  houseUpgraded: false,
  activeFoodBuffs: [],
  fishingAlbum: {},
  museumModalOpen: false,
  houseWardrobeOpen: false,
  houseTvOpen: false,
  museumDonatedIds: [],
  museumClaimedMilestones: [],
  secretCookingRecipeUnlocked: false,
  attackCooldownRatio: 0,
  toolDurability: { ...DEFAULT_TOOL_DURABILITY },
  toolMaxDurability: { ...DEFAULT_TOOL_DURABILITY },
  gearDurability: {},
  buildingLevels: { ...DEFAULT_BUILDING_LEVELS },
  constructionQueue: [],
  shippingBoxOpen: false,
  shippedItemsToday: [],
  discoveredNpcFavorites: {},
  completedNpcSecretQuests: [],
  storyAct: 1,
  act3PorchSceneSeen: false,
  activeCutsceneMode: null,
  completedValleyProjects: [],
  valleyProjectProgress: {},
  boat: {
    unlocked: false,
    mounted: false,
    mapId: 'farm',
    x: 21 * 32,
    y: 32 * 32 + 6,
    facing: 'east',
    visitedWaterfall: false,
    visitedSea: false,
  },
  cookedRecipeIds: [],
  mineFloor5Discovered: false,
  waterfallChestOpened: false,
  renaissanceFestivalActive: false,
  celebrationBanner: null,
  seenHeartEvents: [],
  totalGamerscore: 0,
  activeSaveSlot: 1,
  saveSlots: [
    { slot: 1, occupied: false, playerName: null, day: 1, season: 'spring', year: 1, gold: 0, savedAt: null },
    { slot: 2, occupied: false, playerName: null, day: 1, season: 'spring', year: 1, gold: 0, savedAt: null },
    { slot: 3, occupied: false, playerName: null, day: 1, season: 'spring', year: 1, gold: 0, savedAt: null },
  ],
  morality: 0,
  builderMode: false,
  builderTool: 'brick',
  brickCount: 0,
  canUprootCropAhead: false,
  timeWarpRemainingSec: 0,
  timeWarpScale: 1,
};

export default function App() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot>(INITIAL_SNAPSHOT);
  const [titleAchievementsOpen, setTitleAchievementsOpen] = useState(false);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<1 | 2 | 3 | null>(null);
  const activeVersion = useActiveVersion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, 'pt-BR');
    engineRef.current = engine;
    const syncViewport = () => {
      engine.resizeViewport(window.innerWidth, window.innerHeight);
    };
    syncViewport();
    window.addEventListener('resize', syncViewport);
    const unsubscribe = engine.subscribe((next) => {
      setSnapshot(next);
    });
    engine.start();

    return () => {
      window.removeEventListener('resize', syncViewport);
      unsubscribe();
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    engine.handleCanvasClick(normX, normY);
  };

  const handleCanvasContextMenu = (e: MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    engine.handleCanvasRightClick(normX, normY);
  };

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    const engine = engineRef.current;
    if (!stage || !engine || !snapshot.radialOpen) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    const normY = (e.clientY - rect.top) / rect.height;
    engine.updateRadialPointer(normX, normY);
  };

  const t = DICTIONARY[snapshot.language];
  const isXbox = snapshot.activeInput === 'gamepad';
  const seasonLabel = t.seasons[snapshot.season];
  const weekdayLabel = t.civicWeekdays[snapshot.weekdayIndex] ?? t.civicWeekdays[0];
  const isNightPhase = snapshot.dayPhase === 'twilight' || snapshot.dayPhase === 'night';

  const getToolLevelForItem = (itemId: ItemId | null): number | undefined => {
    if (!itemId || !UPGRADABLE_TOOL_IDS.has(itemId)) return undefined;
    return snapshot.toolLevels[itemId as UpgradableToolId] ?? 1;
  };

  const activeSlot = snapshot.hotbarSlots[snapshot.selectedSlot];
  const activeToolLevel = getToolLevelForItem(activeSlot?.id ?? null);
  const canToggleChargedMode =
    (activeSlot?.id === 'hoe' || activeSlot?.id === 'watering_can') &&
    (activeToolLevel ?? 1) >= 2;
  const activeItemLabel = (() => {
    if (!activeSlot || !activeSlot.id) return t.inventoryEmptySlot;
    const def = ITEM_CATALOG[activeSlot.id];
    if (activeToolLevel !== undefined) {
      const upgradedName = getToolDisplayName(
        activeSlot.id as UpgradableToolId,
        activeToolLevel,
        snapshot.language,
        def.names[snapshot.language]
      );
      if (activeSlot.id === 'watering_can') {
        return `${upgradedName} (${snapshot.wateringCanWater}/${snapshot.wateringCanMaxWater})`;
      }
      return upgradedName;
    }
    if (activeSlot.kind === 'seed' && activeSlot.cropId) {
      const cropDef = CROP_CATALOG[activeSlot.cropId];
      const regrowInfo = cropDef.regrowDays
        ? ` · ${t.regrowBadge} ${cropDef.regrowDays}${t.daysUnit}`
        : '';
      return `${cropDef.seedNames[snapshot.language]} (${cropDef.daysToMature}${t.daysUnit}${regrowInfo})`;
    }
    if (
      (activeSlot.kind === 'crop' ||
        activeSlot.kind === 'food' ||
        activeSlot.kind === 'fish' ||
        activeSlot.kind === 'forage') &&
      def.energyRestore
    ) {
      return `${def.names[snapshot.language]} (+${def.energyRestore} ${t.energyLabel})`;
    }
    if (activeSlot.kind === 'fertilizer' && def.growthBonusDays) {
      return `${def.names[snapshot.language]} (+${def.growthBonusDays}${t.daysUnit})`;
    }
    return def.names[snapshot.language];
  })();

  const energyRatio = Math.max(0, Math.min(1, snapshot.energy / snapshot.maxEnergy));
  const energyFillColor =
    energyRatio < 0.2 ? '#9E2A2B' : energyRatio < 0.4 ? '#E8A849' : '#3E6B48';
  const energyTextClass =
    energyRatio < 0.2
      ? 'text-[#E87A7A]'
      : energyRatio < 0.4
      ? 'text-[#E8A849]'
      : 'text-[#EFE4CE]';

  const loreModalCard = snapshot.cardLoreModalId
    ? LEGEND_CARDS_CATALOG.find((c) => c.id === snapshot.cardLoreModalId) ?? null
    : null;

  const activePlacedMachine = snapshot.activePlacedMachineId
    ? snapshot.placedMachines.find((m) => m.id === snapshot.activePlacedMachineId) ?? null
    : null;

  const anyBlockingModal =
    snapshot.dialogue !== null ||
    snapshot.ledgerOpen ||
    snapshot.worldMapOpen ||
    snapshot.calendarOpen ||
    snapshot.chestOpen ||
    snapshot.cookingOpen ||
    snapshot.salonOpen ||
    snapshot.activeMinigame !== null ||
    snapshot.shopOpen ||
    snapshot.craftingOpenStation !== null ||
    snapshot.civicBoardOpen ||
    snapshot.npcActionMenu !== null ||
    snapshot.sleepPromptOpen ||
    snapshot.daySummary !== null ||
    snapshot.cardLoreModalId !== null ||
    snapshot.characterStats.pendingProfessionSkill !== null ||
    snapshot.pauseOpen ||
    snapshot.elevatorModalOpen ||
    snapshot.fishing !== null ||
    snapshot.golemModalMode !== null ||
    activePlacedMachine !== null ||
    snapshot.blueprintsModalOpen ||
    snapshot.museumModalOpen ||
    snapshot.houseWardrobeOpen ||
    snapshot.houseTvOpen ||
    snapshot.shippingBoxOpen ||
    snapshot.activeCutsceneMode !== null;

  return (
    <main className="w-screen h-screen bg-[#1B2A38] overflow-hidden">
      {/* True 100% Monitor Widescreen Viewport — exact 1:1 square pixels, zero stretching */}
      <div
        ref={stageRef}
        onMouseMove={handleStageMouseMove}
        className="relative w-screen h-screen overflow-hidden bg-[#1B2A38]"
      >
        {/* Dynamic Full-Viewport HD/4K Canvas */}
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onContextMenu={handleCanvasContextMenu}
          className="block w-full h-full cursor-crosshair"
        />

        {/* 90% Title-Safe Area Container (exact 5% margin on all four edges for Xbox / TV) */}
        <div className="pointer-events-none absolute inset-[5%] flex flex-col justify-between">
          {snapshot.gameState === 'STUDIO_SPLASH' ? (
            <div className="pointer-events-none flex-1" aria-hidden="true" />
          ) : snapshot.gameState === 'TITLE_MENU' ? (
            /* ================= TITLE SCREEN / LANGUAGE SELECTOR ================= */
            <div className="pointer-events-auto relative flex-1 flex flex-col items-center justify-center px-4 animate-title-reveal">
              <div
                className="pointer-events-none absolute -inset-[6%] bg-[radial-gradient(ellipse_at_center,rgba(27,42,56,0.72)_0%,rgba(27,42,56,0.34)_62%,rgba(27,42,56,0.14)_100%)]"
                aria-hidden="true"
              />

              <section
                aria-label={t.gameTitle}
                className="relative z-10 w-full max-w-[min(86%,540px)] flex flex-col items-center text-center"
              >
                <h1 className="font-gothic font-bold text-[#EFE4CE] tracking-wide leading-tight text-balance text-[clamp(1.35rem,3.3vw,2.7rem)] drop-shadow-[0_3px_10px_rgba(27,42,56,0.95)]">
                  {t.gameTitle}
                </h1>

                <div
                  className="mt-2 mb-3 h-[2px] w-32 bg-gradient-to-r from-transparent via-[#D9B45B] to-transparent"
                  aria-hidden="true"
                />

                <p className="font-ui text-[#EFE4CE]/90 tracking-[0.01em] text-[clamp(0.72rem,1.25vw,0.96rem)] drop-shadow-[0_2px_6px_rgba(27,42,56,0.95)] mb-5">
                  {t.gameSubtitle}
                </p>

                <div className="parchment-frame w-full max-w-[min(100%,460px)] p-3.5 sm:p-4 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-[#D9B45B] font-pixel tracking-wide text-xs sm:text-sm">
                    <span>{t.selectLanguage}</span>
                    <span className="inline-flex items-center gap-1.5 text-[#EFE4CE]/75 font-pixel text-[11px] sm:text-xs">
                      <span className="text-[#D9B45B]/85 tabular-nums">
                        v{activeVersion}
                      </span>
                      <span className="text-[#D9B45B]/45" aria-hidden="true">
                        ·
                      </span>
                      <span>{isXbox ? t.inputXbox : t.inputKeyboard}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-focused={snapshot.titleFocus === 'lang-pt'}
                      aria-pressed={snapshot.language === 'pt-BR'}
                      onMouseEnter={() => engineRef.current?.setTitleFocus('lang-pt')}
                      onClick={() => engineRef.current?.selectLanguage('pt-BR', `slot-${snapshot.activeSaveSlot}`)}
                      className="parchment-button cursor-pointer px-3 py-2 min-h-[38px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D9B45B]"
                    >
                      <span
                        className={`text-xs ${
                          snapshot.language === 'pt-BR' ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/35'
                        }`}
                        aria-hidden="true"
                      >
                        ◆
                      </span>
                      <span>{t.languagePtBr}</span>
                    </button>

                    <button
                      type="button"
                      data-focused={snapshot.titleFocus === 'lang-en'}
                      aria-pressed={snapshot.language === 'en'}
                      onMouseEnter={() => engineRef.current?.setTitleFocus('lang-en')}
                      onClick={() => engineRef.current?.selectLanguage('en', `slot-${snapshot.activeSaveSlot}`)}
                      className="parchment-button cursor-pointer px-3 py-2 min-h-[38px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D9B45B]"
                    >
                      <span
                        className={`text-xs ${
                          snapshot.language === 'en' ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/35'
                        }`}
                        aria-hidden="true"
                      >
                        ◆
                      </span>
                      <span>{t.languageEn}</span>
                    </button>
                  </div>

                  {/* 3 Independent Save Slots (auto-saved at end of day upon sleeping) */}
                  <div className="flex flex-col gap-1.5 pt-0.5">
                    <div className="flex items-center justify-between text-[11px] font-pixel">
                      <span className="inline-flex items-center gap-1.5 text-[#D9B45B]">
                        <Save className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>
                          {snapshot.language === 'pt-BR' ? 'Slots de Salvamento (3)' : 'Save Slots (3)'}
                        </span>
                      </span>
                      <span className="text-[#EFE4CE]/65 text-[10px]">
                        {snapshot.language === 'pt-BR' ? 'Salva ao dormir' : 'Saves on sleep'}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {snapshot.saveSlots.map((slotInfo) => {
                        const isSelected = snapshot.activeSaveSlot === slotInfo.slot;
                        const isFocused = snapshot.titleFocus === `slot-${slotInfo.slot}`;
                        return (
                          <div
                            key={slotInfo.slot}
                            data-focused={isFocused}
                            onMouseEnter={() => engineRef.current?.setTitleFocus(`slot-${slotInfo.slot}`)}
                            onClick={() => {
                              setConfirmDeleteSlot(null);
                              engineRef.current?.selectSaveSlot(slotInfo.slot);
                            }}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setConfirmDeleteSlot(null);
                                engineRef.current?.selectSaveSlot(slotInfo.slot);
                              }
                            }}
                            className={`relative cursor-pointer p-2 text-left border transition-colors flex flex-col justify-between min-h-[64px] ${
                              isSelected || isFocused
                                ? 'bg-[#352B23] border-2 border-[#D9B45B] shadow-[inset_0_0_8px_rgba(217,180,91,0.28)]'
                                : 'bg-[#1D1816]/90 border border-[#4A3528] hover:border-[#D9B45B]/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={`font-pixel text-[10px] font-bold ${
                                  isSelected ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/75'
                                }`}
                              >
                                SLOT {slotInfo.slot}
                              </span>
                              {slotInfo.occupied && (
                                <button
                                  type="button"
                                  aria-label={
                                    snapshot.language === 'pt-BR'
                                      ? `Apagar Slot ${slotInfo.slot}`
                                      : `Delete Slot ${slotInfo.slot}`
                                  }
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    engineRef.current?.selectSaveSlot(slotInfo.slot);
                                    setConfirmDeleteSlot(slotInfo.slot);
                                  }}
                                  className="p-0.5 text-[#EFE4CE]/55 hover:text-[#E55B6C] cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            {slotInfo.occupied ? (
                              <div className="mt-1 flex flex-col gap-0.5 min-w-0">
                                <span className="font-ui font-bold text-[11px] text-[#EFE4CE] truncate leading-tight">
                                  {slotInfo.playerName}
                                </span>
                                <span className="font-pixel text-[9px] text-[#3FE0A0] leading-tight truncate">
                                  {t.seasons[slotInfo.season]} · D{slotInfo.day}
                                </span>
                                <span className="font-pixel text-[9px] text-[#D9B45B] tabular-nums leading-tight">
                                  {slotInfo.gold}g
                                </span>
                              </div>
                            ) : (
                              <span className="mt-2 font-pixel text-[10px] text-[#EFE4CE]/45 italic">
                                {snapshot.language === 'pt-BR' ? 'Vazio' : 'Empty'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {confirmDeleteSlot !== null && (
                      <div className="bg-[#2B1718] border border-[#C94A5A] px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px] font-ui">
                        <span className="text-[#EFE4CE]">
                          {snapshot.language === 'pt-BR'
                            ? `Apagar o Slot ${confirmDeleteSlot}?`
                            : `Erase Slot ${confirmDeleteSlot}?`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              engineRef.current?.deleteSaveSlotById(confirmDeleteSlot);
                              setConfirmDeleteSlot(null);
                            }}
                            className="cursor-pointer px-2 py-0.5 bg-[#9E2A2B] border border-[#E55B6C] text-[#EFE4CE] font-pixel text-[10px]"
                          >
                            {snapshot.language === 'pt-BR' ? 'Apagar' : 'Erase'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteSlot(null)}
                            className="cursor-pointer px-2 py-0.5 bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/85 font-pixel text-[10px]"
                          >
                            {snapshot.language === 'pt-BR' ? 'Cancelar' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {(() => {
                    const activeSlot =
                      snapshot.saveSlots.find((s) => s.slot === snapshot.activeSaveSlot) ??
                      snapshot.saveSlots[0];
                    const activeOccupied = Boolean(activeSlot?.occupied);
                    return (
                      <>
                        {activeOccupied && (
                          <button
                            type="button"
                            data-focused={snapshot.titleFocus === 'continue'}
                            onMouseEnter={() => engineRef.current?.setTitleFocus('continue')}
                            onClick={() => engineRef.current?.continueSavedGame(snapshot.activeSaveSlot)}
                            className="parchment-cta cursor-pointer w-full py-2 px-5 min-h-[44px] flex flex-col items-center justify-center gap-0.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#EFE4CE]"
                          >
                            <span className="font-gothic font-bold tracking-wider text-sm sm:text-base leading-tight">
                              {t.titleContinueButton} · Slot {snapshot.activeSaveSlot}
                            </span>
                            <span className="font-pixel text-[10px] sm:text-[11px] text-[#EFE4CE]/90 tracking-wide leading-none">
                              {activeSlot.playerName} · {t.seasons[activeSlot.season]}, {t.dayLabel}{' '}
                              {activeSlot.day}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          data-focused={snapshot.titleFocus === 'play'}
                          onMouseEnter={() => engineRef.current?.setTitleFocus('play')}
                          onClick={() => engineRef.current?.startGame(snapshot.activeSaveSlot)}
                          className={`${
                            activeOccupied ? 'parchment-button' : 'parchment-cta'
                          } cursor-pointer w-full py-2 px-5 min-h-[40px] flex items-center justify-center gap-2 font-gothic font-bold tracking-wider text-sm sm:text-base whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#EFE4CE]`}
                        >
                          <span>
                            {activeOccupied
                              ? snapshot.language === 'pt-BR'
                                ? `Novo Jogo (Sobrescrever Slot ${snapshot.activeSaveSlot})`
                                : `New Game (Overwrite Slot ${snapshot.activeSaveSlot})`
                              : `${t.titleNewGameButton} · Slot ${snapshot.activeSaveSlot}`}
                          </span>
                        </button>
                      </>
                    );
                  })()}

                  <button
                    type="button"
                    onClick={() => setTitleAchievementsOpen(true)}
                    className="parchment-button cursor-pointer w-full py-1.5 px-4 min-h-[32px] flex items-center justify-center gap-2 font-pixel text-xs text-[#D9B45B] hover:border-[#D9B45B] whitespace-nowrap shrink-0"
                  >
                    <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      {snapshot.language === 'pt-BR' ? 'Conquistas Xbox' : 'Xbox Achievements'} ·{' '}
                      {snapshot.totalGamerscore}/{MAX_GAMERSCORE}G
                    </span>
                  </button>

                  {!(
                    typeof window !== 'undefined' &&
                    (navigator.userAgent.toLowerCase().includes('electron') ||
                      Boolean((window as unknown as { electronAPI?: unknown }).electronAPI) ||
                      Boolean((window as unknown as { amfUpdater?: unknown }).amfUpdater))
                  ) && (
                    <button
                      type="button"
                      onClick={() =>
                        window.open(
                          'https://github.com/rildooliveira/amf-releases/releases/latest',
                          '_blank',
                          'noopener,noreferrer'
                        )
                      }
                      className="cursor-pointer w-full py-1.5 px-4 min-h-[32px] bg-[#181412]/90 border border-[#D9B45B]/45 hover:border-[#D9B45B] hover:bg-[#241D18] text-[#EFE4CE]/90 hover:text-[#D9B45B] transition-colors flex items-center justify-center gap-2 font-pixel text-xs whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5 text-[#D9B45B] shrink-0" aria-hidden="true" />
                      <span>
                        {snapshot.language === 'pt-BR'
                          ? 'Baixar Versão PC (.exe)'
                          : 'Download Windows (.exe)'}
                      </span>
                    </button>
                  )}
                </div>

                <p className="mt-3 font-pixel text-[#EFE4CE]/90 text-[clamp(0.65rem,1.05vw,0.82rem)] drop-shadow-[0_1px_4px_rgba(27,42,56,0.95)] tracking-wide">
                  {isXbox ? t.titleHintXbox : t.titleHintKeyboard}
                </p>
              </section>

              {titleAchievementsOpen && (
                <div
                  role="dialog"
                  aria-modal="true"
                  className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#1B2A38]/85 p-3"
                >
                  <div className="parchment-frame w-full max-w-[min(96%,520px)] max-h-full overflow-hidden p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between border-b border-[#4A3528] pb-2">
                      <span className="font-gothic font-bold text-[#D9B45B] text-base">
                        {snapshot.language === 'pt-BR'
                          ? 'Conquistas · 1000G'
                          : 'Achievements · 1000G'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setTitleAchievementsOpen(false)}
                        className="parchment-button cursor-pointer px-2.5 py-1 font-pixel text-xs text-[#EFE4CE]"
                      >
                        {snapshot.language === 'pt-BR' ? 'Fechar' : 'Close'}
                      </button>
                    </div>
                    <Achievements1000GPanel
                      unlockedIds={snapshot.unlockedAchievementIds}
                      language={snapshot.language}
                      snapshot={snapshot.hasSavedGame ? snapshot : null}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : snapshot.gameState === 'CHARACTER_CREATOR' ? (
            /* ================= CHARACTER CREATOR (STAGE 08A + CUSTOM NAME / XBOX VKB) ================= */
            <CharacterCreatorModal
              playerName={snapshot.playerName}
              appearance={snapshot.playerAppearance}
              focusRow={snapshot.creatorFocusRow}
              virtualKeyboardOpen={snapshot.virtualKeyboardOpen}
              virtualKeyboardRow={snapshot.virtualKeyboardRow}
              virtualKeyboardCol={snapshot.virtualKeyboardCol}
              language={snapshot.language}
              isXbox={isXbox}
              t={t}
              onFocusRow={(row) => engineRef.current?.setCreatorFocusRow(row)}
              onChangeName={(name) => engineRef.current?.setPlayerName(name)}
              onToggleVirtualKeyboard={(open) => engineRef.current?.toggleVirtualKeyboard(open)}
              onHoverVirtualKey={(r, c) => engineRef.current?.setVirtualKeyboardCursor(r, c)}
              onPressVirtualKey={(key) => engineRef.current?.pressVirtualKeyboardKey(key)}
              onBackspaceName={() => engineRef.current?.backspacePlayerName()}
              onCycleOption={(row, delta) => engineRef.current?.cycleCreatorOption(row, delta)}
              onSetField={(patch) => engineRef.current?.setPlayerAppearanceField(patch)}
              onConfirm={() => engineRef.current?.confirmCharacterCreation()}
            />
          ) : snapshot.gameState === 'INTRO_CUTSCENE' ? (
            <div className="pointer-events-none flex-1" aria-hidden="true" />
          ) : (
            /* ================= GAMEPLAY HUD (STRICTLY INSIDE 90% SAFE AREA) ================= */
            <>
              {/* Xbox Achievement Unlock Golden Toast (Bottom-Center of 90% Title-Safe Area) */}
              {snapshot.activeAchievementBanner && (() => {
                const achDef = getAchievementDef(snapshot.activeAchievementBanner.id);
                return (
                  <div
                    role="status"
                    aria-live="polite"
                    className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 z-50 parchment-frame border-2 border-[#D9B45B] px-4 py-2.5 shadow-[0_8px_28px_rgba(13,11,10,0.95)] flex items-center gap-3 min-w-[260px] max-w-[92%]"
                  >
                    <div className="w-9 h-9 shrink-0 bg-[#3A2E1E] border border-[#D9B45B] flex items-center justify-center text-[#D9B45B]">
                      <Trophy className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex flex-col">
                      <span className="font-pixel text-[9px] sm:text-[10px] text-[#D9B45B] uppercase tracking-wider leading-none">
                        {t.achievementUnlockedBannerLabel}
                      </span>
                      <span className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate mt-0.5">
                        {achDef.titles[snapshot.language]}
                      </span>
                    </div>
                    <span className="ml-auto pl-2 font-pixel text-sm font-bold text-[#D9B45B] tabular-nums shrink-0">
                      +{achDef.gamerscore}G
                    </span>
                  </div>
                );
              })()}

              {/* Phase 3D: Valley Restoration Project Celebration Banner with Villager Reaction */}
              {snapshot.celebrationBanner && (
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-40 parchment-frame border-2 border-[#3FE0A0] px-4 py-2.5 shadow-[0_10px_28px_rgba(13,11,10,0.94)] max-w-[min(92%,520px)] text-center"
                >
                  <div className="font-pixel text-[10px] text-[#D9B45B] uppercase tracking-widest">
                    ✨{' '}
                    {snapshot.language === 'pt-BR'
                      ? 'Projeto do Vale Concluído!'
                      : 'Valley Project Restored!'}{' '}
                    ✨
                  </div>
                  <div className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base mt-0.5">
                    {snapshot.celebrationBanner.title[snapshot.language]}
                  </div>
                  <p className="font-ui text-xs text-[#3FE0A0] italic mt-1">
                    {snapshot.celebrationBanner.quote[snapshot.language]}
                  </p>
                  <div className="font-pixel text-[10px] text-[#EFE4CE]/75 mt-0.5">
                    — {snapshot.celebrationBanner.speaker[snapshot.language]}
                  </div>
                </div>
              )}

              {/* Phase 3D: Compact River Boat Sailing Controls Bar */}
              {snapshot.boat.mounted && (
                <div className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 z-30 bg-[#1B2A38]/92 border border-[#6EC6E6]/80 px-3.5 py-1.5 font-pixel text-[10px] sm:text-xs text-[#EFE4CE] shadow-[0_4px_16px_rgba(13,11,10,0.85)] whitespace-nowrap">
                  ⛵{' '}
                  {snapshot.language === 'pt-BR'
                    ? isXbox
                      ? '[LS] Navegar · [A] Desembarcar no Cais · [X] Pescar do Barco (+25% Sorte)'
                      : '[WASD] Navegar · [E] Desembarcar no Cais · [Espaço] Pescar do Barco (+25% Sorte)'
                    : isXbox
                    ? '[LS] Sail · [A] Disembark at Pier · [X] Fish from Boat (+25% Luck)'
                    : '[WASD] Sail · [E] Disembark at Pier · [Space] Fish from Boat (+25% Luck)'}
                </div>
              )}
              <header className="flex items-start justify-between gap-3 w-full">
                {/* Top-Left: Location Name + Compact System Controls & Discreet Affinity/Reputation Toasts */}
                <div className="flex flex-col items-start gap-1.5">
                  <div className="parchment-frame px-3 py-1.5 sm:px-3.5 sm:py-2 pointer-events-auto flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-gothic font-bold text-[#EFE4CE] tracking-wide whitespace-nowrap block leading-none text-[clamp(0.74rem,1.25vw,0.98rem)]">
                        {(() => {
                          const interiorDef = getInteriorDefinition(snapshot.currentMap);
                          if (interiorDef) {
                            return interiorDef.names[snapshot.language];
                          }
                          if (snapshot.currentMap === 'square') return t.locationSquareName;
                          if (snapshot.currentMap === 'church') return t.locationChurchName;
                          if (snapshot.currentMap === 'gym') return t.locationGymName;
                          if (snapshot.currentMap === 'beach') return t.locationBeachName;
                          if (snapshot.currentMap === 'woods') return t.locationWoodsName;
                          if (snapshot.currentMap === 'graveyard') return t.locationGraveyardName;
                          if (snapshot.currentMap === 'quarry') return t.locationQuarryName;
                          if (snapshot.currentMap === 'waterfall') return t.locationWaterfallName;
                          if (snapshot.currentMap === 'sewers') return t.locationSewersName;
                          if (snapshot.currentMap === 'swamp') return t.locationSwampName;
                          if (snapshot.currentMap === 'catacombs') return t.locationCatacombsName;
                          if (snapshot.currentMap === 'mines') {
                            const biome = getMineBiomeForFloor(snapshot.mineFloor);
                            return `${t.locationMinesName} · ${t.mineFloorBadge} ${snapshot.mineFloor}/${MINE_CONFIG.MAX_FLOOR} · ${biome.names[snapshot.language]}`;
                          }
                          return t.locationName;
                        })()}
                      </span>
                      <span className="font-pixel text-[clamp(0.48rem,0.72vw,0.62rem)] text-[#D9B45B]/75 tabular-nums leading-none shrink-0">
                        v{activeVersion}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2 font-pixel text-[#EFE4CE]/90 leading-none text-[clamp(0.54rem,0.85vw,0.72rem)] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 shrink-0">
                        {isXbox ? (
                          <Gamepad2 className="w-3 h-3 text-[#D9B45B]" aria-hidden="true" />
                        ) : (
                          <Keyboard className="w-3 h-3 text-[#D9B45B]" aria-hidden="true" />
                        )}
                        <span>{isXbox ? t.inputXbox : t.inputKeyboard}</span>
                      </span>

                      <span className="text-[#D9B45B]/50" aria-hidden="true">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.toggleLanguage()}
                        className="cursor-pointer hover:text-[#D9B45B] transition-colors shrink-0"
                      >
                        {isXbox ? t.langHudBadgeGamepad : t.langHudBadge}
                      </button>

                      <span className="text-[#D9B45B]/50" aria-hidden="true">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.toggleSafeArea()}
                        aria-pressed={snapshot.showSafeArea}
                        className={`cursor-pointer transition-colors shrink-0 ${
                          snapshot.showSafeArea ? 'text-[#D9B45B]' : 'hover:text-[#D9B45B]'
                        }`}
                      >
                        {t.safeAreaHud}
                      </button>

                      <span className="text-[#D9B45B]/50" aria-hidden="true">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.toggleLedger(true, 'inventory')}
                        className="cursor-pointer inline-flex items-center gap-1 text-[#D9B45B] hover:text-[#EFE4CE] transition-colors shrink-0"
                      >
                        <Backpack className="w-3 h-3" aria-hidden="true" />
                        <span>{t.ledgerHudLabel}</span>
                      </button>

                      <span className="text-[#D9B45B]/50" aria-hidden="true">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.toggleLedger(true, 'inventory')}
                        title={
                          snapshot.language === 'pt-BR'
                            ? `Peso da Mochila: ${snapshot.inventoryWeightKg.toFixed(1)} / ${snapshot.maxInventoryWeightKg.toFixed(1)} kg${
                                snapshot.isOverencumbered ? ' (Sobrecarregado: velocidade reduzida!)' : ''
                              }`
                            : `Carry Weight: ${snapshot.inventoryWeightKg.toFixed(1)} / ${snapshot.maxInventoryWeightKg.toFixed(1)} kg${
                                snapshot.isOverencumbered ? ' (Overweight: reduced speed!)' : ''
                              }`
                        }
                        className={`cursor-pointer inline-flex items-center gap-1 tabular-nums transition-colors shrink-0 ${
                          snapshot.isOverencumbered
                            ? 'text-[#FF7A7A] animate-pulse'
                            : snapshot.inventoryWeightKg >= snapshot.maxInventoryWeightKg * 0.85
                            ? 'text-[#E8A849] hover:text-[#EFE4CE]'
                            : 'text-[#EFE4CE]/85 hover:text-[#D9B45B]'
                        }`}
                      >
                        <Scale className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>
                          {snapshot.inventoryWeightKg.toFixed(1)}/{snapshot.maxInventoryWeightKg.toFixed(0)}kg
                        </span>
                      </button>

                      <span className="text-[#D9B45B]/50" aria-hidden="true">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.toggleWorldMap(true)}
                        className="cursor-pointer inline-flex items-center gap-1 text-[#EFE4CE]/90 hover:text-[#D9B45B] transition-colors shrink-0"
                      >
                        <Compass className="w-3 h-3 text-[#D9B45B]" aria-hidden="true" />
                        <span>{t.worldMapHudButton}</span>
                      </button>

                      <span className="text-[#D9B45B]/50" aria-hidden="true">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.toggleLedger(true, 'cards')}
                        className="cursor-pointer text-[#3FE0A0] hover:text-[#D9B45B] transition-colors tabular-nums shrink-0"
                      >
                        {t.cardsHudLabel} {snapshot.unlockedCardIds.length}/100
                      </button>

                      <span className="text-[#D9B45B]/50" aria-hidden="true">
                        ·
                      </span>

                      <button
                        type="button"
                        onClick={() => engineRef.current?.togglePause(true)}
                        className="cursor-pointer inline-flex items-center gap-1 text-[#EFE4CE]/90 hover:text-[#D9B45B] transition-colors shrink-0"
                      >
                        <Pause className="w-3 h-3" aria-hidden="true" />
                        <span>{t.pauseHudButton}</span>
                      </button>
                    </div>
                  </div>

                  {/* Compact Mine Floor Challenge HUD (30 Progressive Floors + 3 Biomes) */}
                  {snapshot.currentMap === 'mines' &&
                    snapshot.mineObjective &&
                    !anyBlockingModal && (
                      <div className="parchment-frame px-3 py-1.5 border border-[#D9B45B]/90 flex flex-col gap-0.5 max-w-[360px]">
                        <div className="flex items-center justify-between gap-3 font-pixel text-[clamp(0.56rem,0.88vw,0.74rem)]">
                          <span className="text-[#D9B45B] font-bold">
                            {snapshot.language === 'pt-BR'
                              ? `Andar ${snapshot.mineObjective.floor}/${MINE_CONFIG.MAX_FLOOR}`
                              : `Floor ${snapshot.mineObjective.floor}/${MINE_CONFIG.MAX_FLOOR}`}
                          </span>
                          <span
                            className={`font-bold tabular-nums ${
                              snapshot.mineObjective.completed
                                ? 'text-[#3FE0A0]'
                                : 'text-[#EFE4CE]'
                            }`}
                          >
                            {snapshot.mineObjective.completed ? '✓ ' : ''}
                            {snapshot.mineObjective.progress}/{snapshot.mineObjective.target}
                          </span>
                        </div>
                        <span className="font-ui text-[clamp(0.54rem,0.82vw,0.68rem)] text-[#EFE4CE]/90 leading-snug">
                          {snapshot.mineObjective.title[snapshot.language]}
                        </span>
                      </div>
                    )}

                  {/* Floor 10 / 20 / 30 Dedicated Boss HP Bar */}
                  {snapshot.currentMap === 'mines' &&
                    snapshot.activeMineBoss &&
                    !anyBlockingModal && (
                      <div
                        className="parchment-frame px-3.5 py-2 border-2 flex flex-col gap-1.5 w-full max-w-[420px] shadow-[0_6px_22px_rgba(0,0,0,0.65)]"
                        style={{ borderColor: snapshot.activeMineBoss.accentColor }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Skull
                              className="w-4 h-4 shrink-0"
                              style={{ color: snapshot.activeMineBoss.accentColor }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="font-gothic font-bold text-sm text-[#EFE4CE] leading-tight truncate">
                                {snapshot.activeMineBoss.name[snapshot.language]}
                              </div>
                              <div className="font-pixel text-[9px] text-[#EFE4CE]/75 leading-none mt-0.5 truncate">
                                {snapshot.activeMineBoss.subtitle[snapshot.language]}
                              </div>
                            </div>
                          </div>
                          <span className="font-pixel text-[11px] font-bold text-[#EFE4CE] tabular-nums shrink-0">
                            {snapshot.activeMineBoss.hp} / {snapshot.activeMineBoss.maxHp}
                          </span>
                        </div>
                        <div className="w-full h-3 bg-[#151110] border border-[#4A3528] overflow-hidden">
                          <div
                            className="h-full transition-all duration-150"
                            style={{
                              width: `${Math.max(
                                0,
                                Math.min(
                                  100,
                                  (snapshot.activeMineBoss.hp /
                                    Math.max(1, snapshot.activeMineBoss.maxHp)) *
                                    100
                                )
                              )}%`,
                              background: `linear-gradient(90deg, #9E2A2B 0%, ${snapshot.activeMineBoss.accentColor} 100%)`,
                            }}
                          />
                        </div>
                      </div>
                    )}

                  {/* Phase 3C: Active Timed Cooking Buffs HUD (Icon + Live Countdown) */}
                  {snapshot.activeFoodBuffs.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {snapshot.activeFoodBuffs.map((buff) => {
                        const mins = Math.floor(buff.remainingSec / 60);
                        const secs = Math.floor(buff.remainingSec % 60);
                        const timerLabel = buff.untilSleep
                          ? snapshot.language === 'pt-BR'
                            ? 'Dia'
                            : 'Day'
                          : `${mins}:${secs.toString().padStart(2, '0')}`;
                        const meta =
                          buff.id === 'defense'
                            ? {
                                label: snapshot.language === 'pt-BR' ? '+20% DEF' : '+20% DEF',
                                color: 'text-[#89C5D6] border-[#5B98C7]/80',
                                icon: <Shield className="w-3 h-3 shrink-0" aria-hidden="true" />,
                              }
                            : buff.id === 'speed'
                            ? {
                                label: snapshot.language === 'pt-BR' ? '+20% VEL' : '+20% SPD',
                                color: 'text-[#3FE0A0] border-[#3FE0A0]/80',
                                icon: <Footprints className="w-3 h-3 shrink-0" aria-hidden="true" />,
                              }
                            : buff.id === 'luck'
                            ? {
                                label: snapshot.language === 'pt-BR' ? '+15% SORTE' : '+15% LUCK',
                                color: 'text-[#F2C94C] border-[#D9B45B]/85',
                                icon: <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />,
                              }
                            : buff.id === 'friendship'
                            ? {
                                label: snapshot.language === 'pt-BR' ? '+25% AMIZ.' : '+25% FRND',
                                color: 'text-[#F5B0BC] border-[#E87A8A]/80',
                                icon: <Heart className="w-3 h-3 shrink-0" aria-hidden="true" />,
                              }
                            : buff.id === 'damage'
                            ? {
                                label: snapshot.language === 'pt-BR' ? '+25% DANO' : '+25% DMG',
                                color: 'text-[#E8A849] border-[#E8A849]/85',
                                icon: <Sword className="w-3 h-3 shrink-0" aria-hidden="true" />,
                              }
                            : {
                                label: snapshot.language === 'pt-BR' ? 'REGEN E' : 'E REGEN',
                                color: 'text-[#3FE0A0] border-[#3FE0A0]/80',
                                icon: <Zap className="w-3 h-3 shrink-0" aria-hidden="true" />,
                              };
                        return (
                          <div
                            key={buff.id}
                            className={`px-2 py-0.5 bg-[#1D1816]/92 border shadow-[0_2px_8px_rgba(27,42,56,0.75)] flex items-center gap-1 font-pixel text-[clamp(0.54rem,0.82vw,0.68rem)] leading-none tabular-nums ${meta.color}`}
                          >
                            {meta.icon}
                            <span>{meta.label}</span>
                            <span className="text-[#EFE4CE]/85">{timerLabel}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Discreet Affinity / Civic Reputation / Welcome Gift Toasts */}
                  {snapshot.toasts.length > 0 && (
                    <div
                      aria-live="polite"
                      className="flex flex-col items-start gap-1"
                    >
                      {snapshot.toasts.map((toast) => (
                        <div
                          key={toast.id}
                          className={`px-2.5 py-1 bg-[#241E1C]/95 border shadow-[0_3px_10px_rgba(27,42,56,0.85)] flex items-center gap-1.5 font-pixel text-[clamp(0.58rem,0.9vw,0.75rem)] leading-none ${
                            toast.tone === 'warning' ? 'border-[#9E2A2B]' : 'border-[#D9B45B]'
                          }`}
                        >
                          {toast.tone === 'affinity' && (
                            <Heart
                              className="w-3 h-3 text-[#A65238] fill-[#A65238] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {(toast.tone === 'benefactor' || toast.tone === 'tycoon') && (
                            <Scale
                              className={`w-3 h-3 shrink-0 ${
                                toast.tone === 'benefactor' ? 'text-[#3FE0A0]' : 'text-[#E8A849]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          {toast.tone === 'reward' && (
                            <Sparkles
                              className="w-3 h-3 text-[#D9B45B] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          {toast.tone === 'warning' && (
                            <AlertTriangle
                              className="w-3 h-3 text-[#E8A849] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={
                              toast.tone === 'benefactor'
                                ? 'text-[#3FE0A0]'
                                : toast.tone === 'tycoon' || toast.tone === 'reward'
                                ? 'text-[#D9B45B]'
                                : toast.tone === 'warning'
                                ? 'text-[#E8A849]'
                                : 'text-[#EFE4CE]'
                            }
                          >
                            {toast.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Top-Right: Civic Ledger Clock Box + Energy Bar + [T] +2h Debug Shortcut */}
                <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
                  <div className="parchment-frame px-3 py-1.5 sm:px-3.5 sm:py-2 min-w-[clamp(155px,19vw,234px)] flex flex-col gap-1">
                    {/* Clock + Season & Day */}
                    <div className="flex items-center justify-between gap-2 leading-none">
                      <span className="inline-flex items-center gap-1.5 font-pixel font-bold text-[#EFE4CE] tabular-nums text-[clamp(0.76rem,1.25vw,1rem)]">
                        {isNightPhase ? (
                          <Moon className="w-3.5 h-3.5 text-[#3FE0A0]" aria-hidden="true" />
                        ) : (
                          <Sun className="w-3.5 h-3.5 text-[#E8A849]" aria-hidden="true" />
                        )}
                        <span>{snapshot.timeFormatted}</span>
                      </span>

                      <span className="font-pixel text-[#EFE4CE]/90 tabular-nums whitespace-nowrap text-[clamp(0.58rem,0.9vw,0.76rem)]">
                        {seasonLabel} — {t.dayLabel} {snapshot.day}
                      </span>
                    </div>

                    {/* Civic Weekday + Dynamic Weather Icon + Calendar [C] shortcut */}
                    <div className="flex items-center justify-between gap-2 leading-none">
                      <span className="font-pixel text-[#D9B45B] whitespace-nowrap text-[clamp(0.54rem,0.84vw,0.72rem)]">
                        {weekdayLabel}
                      </span>

                      <div className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-flex items-center gap-1 font-pixel text-[#EFE4CE]/90 whitespace-nowrap text-[clamp(0.52rem,0.8vw,0.68rem)]"
                          title={getWeatherLabel(snapshot.weather, snapshot.season, snapshot.language)}
                        >
                          <WeatherGlyph
                            weather={snapshot.weather}
                            season={snapshot.season}
                            className="w-3.5 h-3.5"
                          />
                          <span>
                            {getWeatherLabel(snapshot.weather, snapshot.season, snapshot.language)}
                          </span>
                        </span>

                        <button
                          type="button"
                          onClick={() => engineRef.current?.toggleCalendar(true)}
                          title={
                            snapshot.language === 'pt-BR'
                              ? 'Calendário, Clima & Festivais [C]'
                              : 'Calendar, Weather & Festivals [C]'
                          }
                          className="cursor-pointer inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#2A221D] border border-[#D9B45B]/55 hover:border-[#D9B45B] text-[#D9B45B] hover:text-[#EFE4CE] font-pixel text-[clamp(0.48rem,0.74vw,0.62rem)] transition-colors"
                        >
                          <Calendar className="w-3 h-3" aria-hidden="true" />
                          <span>[C]</span>
                        </button>
                      </div>
                    </div>

                    {/* Ledger Divider + Gold + Civic Seals */}
                    <div className="mt-0.5 pt-1 border-t border-[#4A3528] flex items-center justify-between gap-2 leading-none font-pixel text-[clamp(0.58rem,0.92vw,0.78rem)]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#EFE4CE]/70">{t.goldLabel}</span>
                        <span className="font-bold text-[#D9B45B] tabular-nums">
                          {snapshot.gold}
                        </span>
                        {snapshot.shippedGoldToday > 0 && (
                          <span className="text-[#3FE0A0] text-[clamp(0.5rem,0.76vw,0.65rem)] tabular-nums">
                            (+{snapshot.shippedGoldToday})
                          </span>
                        )}
                      </div>

                      <div
                        title={t.civicSealsLabel}
                        className="inline-flex items-center gap-1 pl-2 border-l border-[#4A3528]"
                      >
                        <svg
                          viewBox="0 0 12 12"
                          className="w-3 h-3 shrink-0"
                          aria-hidden="true"
                        >
                          <circle
                            cx="6"
                            cy="6"
                            r="5"
                            fill="#9E2A2B"
                            stroke="#D9B45B"
                            strokeWidth="1.2"
                          />
                          <circle cx="6" cy="6" r="2" fill="#D9B45B" />
                        </svg>
                        <span className="font-bold text-[#EFE4CE] tabular-nums">
                          {snapshot.civicSeals}
                        </span>
                        <span className="text-[#EFE4CE]/65 text-[clamp(0.48rem,0.72vw,0.62rem)]">
                          {t.civicSealsShort}
                        </span>
                      </div>
                    </div>

                    {/* Energy / Stamina Bar */}
                    <div className="mt-0.5 pt-1 border-t border-[#4A3528]/80 flex flex-col gap-1">
                      <div className="flex items-center justify-between leading-none font-pixel text-[clamp(0.52rem,0.82vw,0.68rem)]">
                        <span className="inline-flex items-center gap-1 text-[#EFE4CE]/80">
                          <Zap className="w-3 h-3 text-[#D9B45B]" aria-hidden="true" />
                          <span>{t.energyLabel}</span>
                        </span>
                        <span className={`font-bold tabular-nums ${energyTextClass}`}>
                          {snapshot.energy}/{snapshot.maxEnergy}
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 100 8"
                        preserveAspectRatio="none"
                        role="progressbar"
                        aria-label={t.energyLabel}
                        aria-valuenow={snapshot.energy}
                        aria-valuemin={0}
                        aria-valuemax={snapshot.maxEnergy}
                        className="w-full h-2 block bg-[#191513] border border-[#4A3528]"
                      >
                        <rect
                          x="0"
                          y="0"
                          width={Math.round(energyRatio * 100)}
                          height="8"
                          fill={energyFillColor}
                        />
                        <rect
                          x="0"
                          y="0"
                          width={Math.round(energyRatio * 100)}
                          height="2"
                          fill="#EFE4CE"
                          opacity="0.22"
                        />
                      </svg>
                    </div>

                    {/* Temporary Morality Bar (Bondade <-> Maldade) — kept visible for testing, to be removed in future */}
                    {(() => {
                      const m = Math.max(-100, Math.min(100, Math.round(snapshot.morality ?? 0)));
                      const markerPct = (m + 100) / 2;
                      const isGood = m < 0;
                      const isEvil = m > 0;
                      const fillX = isGood ? markerPct : 50;
                      const fillW = Math.abs(m) / 2;
                      const statusText = isGood
                        ? snapshot.language === 'pt-BR'
                          ? `Bondade ${Math.abs(m)}`
                          : `Good ${Math.abs(m)}`
                        : isEvil
                        ? snapshot.language === 'pt-BR'
                          ? `Maldade ${m}`
                          : `Evil ${m}`
                        : snapshot.language === 'pt-BR'
                        ? 'Neutro 0'
                        : 'Neutral 0';
                      const statusColor = isGood
                        ? 'text-[#3FE0A0]'
                        : isEvil
                        ? 'text-[#E85D5D]'
                        : 'text-[#D9B45B]';
                      return (
                        <div className="mt-0.5 pt-1 border-t border-[#4A3528]/80 flex flex-col gap-1">
                          <div className="flex items-center justify-between leading-none font-pixel text-[clamp(0.5rem,0.78vw,0.64rem)]">
                            <span className="text-[#3FE0A0]/90">
                              {snapshot.language === 'pt-BR' ? 'Bondade' : 'Good'}
                            </span>
                            <span className={`font-num font-bold tabular-nums ${statusColor}`}>
                              {statusText}
                            </span>
                            <span className="text-[#E85D5D]/90">
                              {snapshot.language === 'pt-BR' ? 'Maldade' : 'Evil'}
                            </span>
                          </div>
                          <svg
                            viewBox="0 0 100 8"
                            preserveAspectRatio="none"
                            role="progressbar"
                            aria-label={
                              snapshot.language === 'pt-BR'
                                ? 'Nível de Bondade e Maldade'
                                : 'Goodness and Evil Level'
                            }
                            aria-valuenow={m}
                            aria-valuemin={-100}
                            aria-valuemax={100}
                            className="w-full h-2 block bg-[#191513] border border-[#4A3528]"
                          >
                            <rect x="0" y="0" width="50" height="8" fill="#17271F" />
                            <rect x="50" y="0" width="50" height="8" fill="#2A1718" />
                            {fillW > 0 && (
                              <rect
                                x={fillX}
                                y="0"
                                width={fillW}
                                height="8"
                                fill={isGood ? '#3FE0A0' : '#E85D5D'}
                              />
                            )}
                            <rect x="49.5" y="0" width="1" height="8" fill="#EFE4CE" opacity="0.55" />
                            <rect
                              x={Math.max(0, Math.min(98, markerPct - 1))}
                              y="0"
                              width="2"
                              height="8"
                              fill="#D9B45B"
                            />
                          </svg>
                        </div>
                      );
                    })()}

                    {/* Mines / Catacombs / Swamp HP Bar */}
                    {(snapshot.currentMap === 'mines' ||
                      snapshot.currentMap === 'catacombs' ||
                      snapshot.currentMap === 'swamp') && (() => {
                      const hpRatio = Math.max(
                        0,
                        Math.min(1, snapshot.mineHp / Math.max(1, snapshot.mineMaxHp))
                      );
                      return (
                        <div className="mt-0.5 pt-1 border-t border-[#4A3528]/80 flex flex-col gap-1">
                          <div className="flex items-center justify-between leading-none font-pixel text-[clamp(0.52rem,0.82vw,0.68rem)]">
                            <span className="inline-flex items-center gap-1 text-[#E87A7A]">
                              <Shield className="w-3 h-3 text-[#9E2A2B]" aria-hidden="true" />
                              <span>{t.minesHpLabel}</span>
                            </span>
                            <span className="font-bold tabular-nums text-[#EFE4CE]">
                              {snapshot.mineHp}/{snapshot.mineMaxHp}
                            </span>
                          </div>
                          <svg
                            viewBox="0 0 100 8"
                            preserveAspectRatio="none"
                            role="progressbar"
                            aria-label={t.minesHpLabel}
                            aria-valuenow={snapshot.mineHp}
                            aria-valuemin={0}
                            aria-valuemax={snapshot.mineMaxHp}
                            className="w-full h-2 block bg-[#191513] border border-[#4A3528]"
                          >
                            <rect
                              x="0"
                              y="0"
                              width={Math.round(hpRatio * 100)}
                              height="8"
                              fill="#9E2A2B"
                            />
                            <rect
                              x="0"
                              y="0"
                              width={Math.round(hpRatio * 100)}
                              height="2"
                              fill="#EFE4CE"
                              opacity="0.22"
                            />
                          </svg>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Subtle Today's Birthday & Seasonal Festival HUD Notices */}
                  {!anyBlockingModal && snapshot.todayBirthdayNpcIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.toggleCalendar(true)}
                      className="parchment-frame cursor-pointer px-2.5 py-1 border border-[#E8A849]/90 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#EFE4CE] hover:border-[#D9B45B] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Cake className="w-3.5 h-3.5 text-[#E8A849] shrink-0" aria-hidden="true" />
                      <span>
                        {snapshot.language === 'pt-BR'
                          ? `Hoje é aniversário de ${snapshot.todayBirthdayNpcIds
                              .map((id) => NPC_CATALOG[id]?.names['pt-BR'] ?? id)
                              .join(' & ')}!`
                          : `Today is ${snapshot.todayBirthdayNpcIds
                              .map((id) => NPC_CATALOG[id]?.names.en ?? id)
                              .join(' & ')}'s birthday!`}
                      </span>
                    </button>
                  )}

                  {!anyBlockingModal && snapshot.todayFestivalId && !snapshot.festivalCompletedThisSeason && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.toggleCalendar(true)}
                      className="parchment-cta cursor-pointer px-2.5 py-1 border border-[#D9B45B] font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#EFE4CE] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#D9B45B] shrink-0" aria-hidden="true" />
                      <span>
                        {snapshot.language === 'pt-BR'
                          ? `Festival Hoje: ${getFestivalForSeason(snapshot.season).titles['pt-BR']} [C]`
                          : `Festival Today: ${getFestivalForSeason(snapshot.season).titles.en} [C]`}
                      </span>
                    </button>
                  )}

                  {/* Active Gameplay Buff Badges (Mounted Horse + Fish Stew Speed Buff) + Debug Shortcuts */}
                  {!anyBlockingModal && (
                    <div className="flex flex-col items-end gap-1">
                      {snapshot.isMountedOnHorse && (
                        <button
                          type="button"
                          onClick={() => engineRef.current?.dismountHorse()}
                          className="parchment-button cursor-pointer px-2.5 py-1 border border-[#D9B45B] font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#D9B45B] hover:text-[#EFE4CE] flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <span>{t.horseMountedHudBadge}</span>
                          <span className="text-[#EFE4CE]/85">· {t.horseDismountButton}</span>
                        </button>
                      )}

                      {snapshot.stewSpeedBuffMinutes > 0 && (
                        <div className="parchment-frame px-2.5 py-1 border border-[#3FE0A0]/80 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#3FE0A0] flex items-center gap-1 whitespace-nowrap shrink-0">
                          <Flame className="w-3 h-3 text-[#E8A849]" aria-hidden="true" />
                          <span>{t.stewSpeedBuffHudBadge}</span>
                          <span className="text-[#EFE4CE]/75 tabular-nums">
                            ({snapshot.stewSpeedBuffMinutes}m)
                          </span>
                        </div>
                      )}

                      {snapshot.coffeeSpeedBuffMinutes > 0 && (
                        <div className="parchment-frame px-2.5 py-1 border border-[#E8A849]/85 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#E8A849] flex items-center gap-1 whitespace-nowrap shrink-0">
                          <Zap className="w-3 h-3 text-[#D9B45B]" aria-hidden="true" />
                          <span>
                            {snapshot.language === 'pt-BR' ? '+25% Vel.' : '+25% Speed'}
                          </span>
                          <span className="text-[#EFE4CE]/75 tabular-nums">
                            ({snapshot.coffeeSpeedBuffMinutes}m)
                          </span>
                        </div>
                      )}

                      {snapshot.charismaBuffMinutes > 0 && (
                        <div className="parchment-frame px-2.5 py-1 border border-[#D9667B]/85 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#EFE4CE] flex items-center gap-1 whitespace-nowrap shrink-0">
                          <Sparkles className="w-3 h-3 text-[#D9667B]" aria-hidden="true" />
                          <span>
                            {snapshot.language === 'pt-BR' ? '+6 Carisma' : '+6 Charisma'}
                          </span>
                          <span className="text-[#EFE4CE]/75 tabular-nums">
                            ({snapshot.charismaBuffMinutes}m)
                          </span>
                        </div>
                      )}

                      {snapshot.salonCharismaBuffActive && (
                        <div className="parchment-frame px-2.5 py-1 border border-[#42B883]/85 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#9FE6C5] flex items-center gap-1 whitespace-nowrap shrink-0">
                          <Sparkles className="w-3 h-3 text-[#D9B45B]" aria-hidden="true" />
                          <span>{t.salonCharismaBuffHudBadge}</span>
                        </div>
                      )}

                      {(snapshot.currentMap === 'interior_arcade' ||
                        snapshot.arcadeTickets > 0) && (
                        <div className="parchment-frame px-2.5 py-1 border border-[#E39CF7]/85 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#E39CF7] flex items-center gap-1 whitespace-nowrap shrink-0">
                          <Ticket className="w-3 h-3 text-[#E39CF7]" aria-hidden="true" />
                          <span className="tabular-nums">
                            {snapshot.arcadeTickets} {t.arcadeTicketsHudLabel}
                          </span>
                        </div>
                      )}

                      {snapshot.hasMagnetRing && (
                        <div className="parchment-frame px-2.5 py-1 border border-[#3FE0A0]/70 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#3FE0A0] flex items-center gap-1 whitespace-nowrap shrink-0">
                          <Sparkles className="w-3 h-3 text-[#D9B45B]" aria-hidden="true" />
                          <span>{t.magnetRingHudBadge}</span>
                        </div>
                      )}

                      {snapshot.constructionQueue.length > 0 && (
                        <div className="parchment-frame px-2.5 py-1 border border-[#E8A849]/85 font-pixel text-[clamp(0.54rem,0.82vw,0.7rem)] text-[#F6D365] flex items-center gap-1.5 whitespace-nowrap shrink-0">
                          <Hammer className="w-3 h-3 text-[#E8A849] shrink-0" aria-hidden="true" />
                          <span>
                            {snapshot.language === 'pt-BR'
                              ? `Obra em andamento: ${snapshot.constructionQueue[0].names['pt-BR']} — amanhã às 06:00`
                              : `Building: ${snapshot.constructionQueue[0].names.en} — tomorrow 06:00`}
                          </span>
                        </div>
                      )}

                      <div
                        className="flex items-center gap-1 shrink-0"
                        role="group"
                        aria-label={snapshot.language === 'pt-BR' ? 'Acelerador de Tempo' : 'Time Accelerator'}
                      >
                        <button
                          type="button"
                          onClick={() => engineRef.current?.advanceTimeByHour()}
                          title={snapshot.language === 'pt-BR' ? 'Avançar +1 Hora (Tecla T)' : 'Advance +1 Hour (Key T)'}
                          className="parchment-button cursor-pointer px-2 py-1 font-pixel text-[clamp(0.5rem,0.78vw,0.66rem)] text-[#D9B45B] hover:text-[#EFE4CE] whitespace-nowrap"
                        >
                          {isXbox ? '[RB] +1h' : '+1h'}
                        </button>
                        <button
                          type="button"
                          onClick={() => engineRef.current?.advanceTimeByDay()}
                          title={
                            snapshot.language === 'pt-BR'
                              ? 'Avançar +1 Dia (simula ciclo completo de lavouras, árvores, ervas e clima)'
                              : 'Advance +1 Day (runs full dawn cycle: crops, trees, weeds & weather)'
                          }
                          className="parchment-button cursor-pointer px-2 py-1 font-pixel text-[clamp(0.5rem,0.78vw,0.66rem)] text-[#3FE0A0] hover:text-[#EFE4CE] whitespace-nowrap"
                        >
                          {snapshot.language === 'pt-BR' ? '+1 Dia' : '+1 Day'}
                        </button>
                        <button
                          type="button"
                          onClick={() => engineRef.current?.advanceTimeBySeason()}
                          title={
                            snapshot.language === 'pt-BR'
                              ? 'Avançar +1 Mês / Próxima Estação (Dia 1)'
                              : 'Advance +1 Month / Next Season (Day 1)'
                          }
                          className="parchment-button cursor-pointer px-2 py-1 font-pixel text-[clamp(0.5rem,0.78vw,0.66rem)] text-[#F5CC58] hover:text-[#EFE4CE] whitespace-nowrap"
                        >
                          {snapshot.language === 'pt-BR' ? '+1 Mês' : '+1 Mo'}
                        </button>
                      </div>

                      {snapshot.showSafeArea && (
                        <>
                          <button
                            type="button"
                            onClick={() => engineRef.current?.debugBoostNearestNpcAffinity()}
                            className="parchment-button cursor-pointer px-2.5 py-1 font-pixel text-[clamp(0.52rem,0.78vw,0.68rem)] text-[#3FE0A0] hover:text-[#EFE4CE] whitespace-nowrap shrink-0"
                          >
                            {t.debugAffinityButton}
                          </button>
                          <button
                            type="button"
                            onClick={() => engineRef.current?.debugAddSkillXp()}
                            className="parchment-button cursor-pointer px-2.5 py-1 font-pixel text-[clamp(0.52rem,0.78vw,0.68rem)] text-[#D9B45B] hover:text-[#EFE4CE] whitespace-nowrap shrink-0"
                          >
                            {t.debugSkillXpButton}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </header>

              {/* Bilingual Out-of-Energy Warning Banner */}
              {snapshot.energyWarningActive && !anyBlockingModal && (
                <div
                  role="alert"
                  className="self-center px-3.5 py-1.5 bg-[#241E1C]/95 border-2 border-[#9E2A2B] shadow-[0_4px_14px_rgba(27,42,56,0.9)] font-pixel text-[#EFE4CE] text-[clamp(0.66rem,1.05vw,0.86rem)] flex items-center gap-2"
                >
                  <Zap className="w-3.5 h-3.5 text-[#E8A849] shrink-0" aria-hidden="true" />
                  <span>{t.outOfEnergyWarning}</span>
                </div>
              )}

              {/* Bottom-Center: 6-Slot Quick Hotbar + Dynamic Xbox/Keyboard Legend */}
              {!anyBlockingModal && (
                <footer className="flex flex-col items-center gap-1.5 w-full">
                  <div className="flex items-center gap-2">
                    <div className="font-pixel text-[#EFE4CE] text-[clamp(0.6rem,0.95vw,0.78rem)] drop-shadow-[0_1px_4px_rgba(27,42,56,0.95)] whitespace-nowrap flex items-center gap-1.5">
                      {activeSlot?.id === 'watering_can' && (
                        <Droplets className="w-3.5 h-3.5 text-[#58C7E8] shrink-0" aria-hidden="true" />
                      )}
                      <span>{activeItemLabel}</span>
                    </div>

                    {snapshot.attackCooldownRatio > 0.02 && (
                      <div
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#1B2A38]/90 border border-[#D9B45B]/80"
                        aria-hidden="true"
                      >
                        <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 -rotate-90">
                          <circle
                            cx="10"
                            cy="10"
                            r="7"
                            fill="none"
                            stroke="#4A3528"
                            strokeWidth="2.6"
                          />
                          <circle
                            cx="10"
                            cy="10"
                            r="7"
                            fill="none"
                            stroke="#E8A849"
                            strokeWidth="2.6"
                            strokeDasharray={44}
                            strokeDashoffset={44 * (1 - snapshot.attackCooldownRatio)}
                          />
                        </svg>
                      </div>
                    )}

                    {canToggleChargedMode && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.toggleChargedToolMode()}
                        className={`pointer-events-auto cursor-pointer px-2 py-0.5 font-pixel text-[10px] border transition-colors whitespace-nowrap ${
                          snapshot.chargedToolMode
                            ? 'bg-[#253B2E] border-[#3FE0A0] text-[#3FE0A0]'
                            : 'bg-[#241E1C]/90 border-[#D9B45B]/65 text-[#EFE4CE]/85 hover:border-[#D9B45B]'
                        }`}
                      >
                        {snapshot.chargedToolMode
                          ? snapshot.language === 'pt-BR'
                            ? `Modo Área (${(activeToolLevel ?? 2) >= 3 ? '3×3' : '3×1'})`
                            : `Area Mode (${(activeToolLevel ?? 2) >= 3 ? '3×3' : '3×1'})`
                          : snapshot.language === 'pt-BR'
                          ? 'Modo 1×1 · Trocar'
                          : '1×1 Mode · Toggle'}
                      </button>
                    )}

                    {snapshot.currentMap === 'farm' && (
                      <div className="pointer-events-auto flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => engineRef.current?.toggleBuilderMode()}
                          className={`cursor-pointer px-2 py-0.5 font-pixel text-[10px] border transition-colors whitespace-nowrap ${
                            snapshot.builderMode
                              ? 'bg-[#3D221B] border-[#E89274] text-[#FFD7B8]'
                              : 'bg-[#241E1C]/90 border-[#D9B45B]/65 text-[#EFE4CE]/85 hover:border-[#E89274]'
                          }`}
                          title={
                            snapshot.language === 'pt-BR'
                              ? 'Ativar/Desativar Modo Construtor [B] (Tijolos e Plantar Grama)'
                              : 'Toggle Builder Mode [B] (Bricks & Plant Grass)'
                          }
                        >
                          {snapshot.language === 'pt-BR'
                            ? `Construtor [B]${snapshot.brickCount > 0 ? ` (${snapshot.brickCount})` : ''}`
                            : `Builder [B]${snapshot.brickCount > 0 ? ` (${snapshot.brickCount})` : ''}`}
                        </button>
                        {snapshot.builderMode && (
                          <>
                            <button
                              type="button"
                              onClick={() => engineRef.current?.setBuilderTool('brick')}
                              className={`cursor-pointer px-2 py-0.5 font-pixel text-[10px] border transition-colors whitespace-nowrap ${
                                snapshot.builderTool === 'brick'
                                  ? 'bg-[#4E281C] border-[#F0A47A] text-[#FFE0C4]'
                                  : 'bg-[#241E1C]/90 border-[#6E5644] text-[#EFE4CE]/80 hover:border-[#E89274]'
                              }`}
                            >
                              {snapshot.language === 'pt-BR'
                                ? `Tijolo (${snapshot.brickCount})`
                                : `Brick (${snapshot.brickCount})`}
                            </button>
                            <button
                              type="button"
                              onClick={() => engineRef.current?.setBuilderTool('grass')}
                              className={`cursor-pointer px-2 py-0.5 font-pixel text-[10px] border transition-colors whitespace-nowrap ${
                                snapshot.builderTool === 'grass'
                                  ? 'bg-[#1F3A22] border-[#78D872] text-[#C8F8C2]'
                                  : 'bg-[#241E1C]/90 border-[#4A6B4A] text-[#EFE4CE]/80 hover:border-[#78D872]'
                              }`}
                            >
                              {snapshot.language === 'pt-BR' ? 'Plantar Grama' : 'Plant Grass'}
                            </button>
                          </>
                        )}
                      </div>
                    )}

                    {snapshot.canUprootCropAhead && (
                      <button
                        type="button"
                        onClick={() => engineRef.current?.uprootCropAhead()}
                        className="pointer-events-auto cursor-pointer px-2 py-0.5 font-pixel text-[10px] border bg-[#3A1E1E]/95 border-[#E85C5C] text-[#FFD0D0] hover:bg-[#4D2424] transition-colors whitespace-nowrap"
                        title={
                          snapshot.language === 'pt-BR'
                            ? 'Arrancar a planta à frente com segurança [R]'
                            : 'Safely uproot the planted crop ahead [R]'
                        }
                      >
                        {snapshot.language === 'pt-BR' ? 'Arrancar Planta [R]' : 'Uproot Crop [R]'}
                      </button>
                    )}
                  </div>

                  <div
                    role="toolbar"
                    aria-label="Hotbar"
                    className="pointer-events-auto parchment-frame p-1 sm:p-1.5 flex items-center gap-1 sm:gap-1.5"
                  >
                    {snapshot.hotbarSlots.map((slot, idx) => {
                      const isSelected = snapshot.selectedSlot === idx;
                      const qty = slot.quantity;
                      const isDepleted = qty !== null && qty <= 0;
                      const slotToolLevel = getToolLevelForItem(slot.id);
                      const isUpgradableTool = Boolean(slot.id && UPGRADABLE_TOOL_IDS.has(slot.id));
                      const isUniversalDurable = Boolean(slot.id && isDurableItem(slot.id));
                      const durMax = isUpgradableTool
                        ? snapshot.toolMaxDurability[slot.id as UpgradableToolId]
                        : isUniversalDurable && slot.id
                        ? getItemMaxDurability(slot.id)
                        : undefined;
                      const durCur = isUpgradableTool
                        ? snapshot.toolDurability[slot.id as UpgradableToolId]
                        : isUniversalDurable && slot.id && durMax !== undefined
                        ? snapshot.gearDurability[slot.id] ?? durMax
                        : undefined;
                      const durRatio =
                        durCur !== undefined && durMax && durMax > 0
                          ? Math.max(0, Math.min(1, durCur / durMax))
                          : null;
                      const durColor =
                        durRatio !== null
                          ? durRatio > 0.5
                            ? '#3FE0A0'
                            : durRatio > 0.2
                            ? '#F2C94C'
                            : '#E85C5C'
                          : '#3FE0A0';
                      const waterRatio =
                        slot.id === 'watering_can' && snapshot.wateringCanMaxWater > 0
                          ? Math.max(
                              0,
                              Math.min(1, snapshot.wateringCanWater / snapshot.wateringCanMaxWater)
                            )
                          : null;

                      const isBrokenTool = durCur !== undefined && durCur <= 0;

                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => engineRef.current?.selectHotbarSlot(idx)}
                          aria-pressed={isSelected}
                          className={`relative cursor-pointer w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#D9B45B] ${
                            isBrokenTool
                              ? isSelected
                                ? 'bg-[#3A1717] border-2 border-[#FF4D4D] shadow-[inset_0_0_10px_rgba(255,77,77,0.45)]'
                                : 'bg-[#2B1414] border border-[#E85C5C] hover:border-[#FF7070]'
                              : isSelected
                              ? 'bg-[#352B25] border-2 border-[#D9B45B] shadow-[inset_0_0_8px_rgba(217,180,91,0.32)]'
                              : 'bg-[#241E1C] border border-[#4A3528] hover:border-[#D9B45B]/60'
                          } ${isDepleted ? 'opacity-45' : ''}`}
                        >
                          <span className="absolute top-0.5 left-1 font-num text-[9px] sm:text-[10px] leading-none text-[#EFE4CE]/65 tabular-nums">
                            {idx + 1}
                          </span>

                          {slotToolLevel && slotToolLevel > 1 && !isBrokenTool && (
                            <span
                              className={`absolute top-0.5 right-1 font-num text-[8px] leading-none font-bold ${
                                slotToolLevel >= 6
                                  ? 'text-[#3FE0A0]'
                                  : slotToolLevel >= 5
                                  ? 'text-[#F5CC58]'
                                  : 'text-[#D9B45B]'
                              }`}
                            >
                              {slotToolLevel >= 6 ? '★' : `N${slotToolLevel}`}
                            </span>
                          )}

                          {slot.id ? (
                            <div className={isBrokenTool ? 'opacity-55 saturate-50 hue-rotate-[-25deg]' : ''}>
                              <HotbarItemIcon itemId={slot.id} toolLevel={slotToolLevel} />
                            </div>
                          ) : (
                            <span className="font-pixel text-[10px] text-[#EFE4CE]/20">—</span>
                          )}

                          {isBrokenTool && (
                            <span
                              title={snapshot.language === 'pt-BR' ? 'Quebrada — Repare na Ferraria' : 'Broken — Repair at Forge'}
                              className="pointer-events-none absolute inset-0 flex items-center justify-center"
                            >
                              <svg viewBox="0 0 24 24" className="w-7 h-7 text-[#FF4D4D] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]" fill="none" stroke="currentColor" strokeWidth="2.2">
                                <path d="M14 2L9 10l5 3-4 9" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M4 4l16 16" strokeLinecap="round" strokeOpacity="0.65" />
                              </svg>
                            </span>
                          )}

                          {qty !== null && qty >= 1 && (
                            <span className="absolute bottom-0.5 right-1 font-num text-[10px] sm:text-[11px] font-bold leading-none text-[#EFE4CE] drop-shadow-[0_1px_1px_#1B2A38] tabular-nums">
                              {qty}
                            </span>
                          )}

                          {/* Watering Can Tank Bar (Blue) */}
                          {waterRatio !== null && (
                            <div className="absolute left-1 right-1 bottom-2 h-[3px] bg-[#14110F] border border-[#2C241E] overflow-hidden">
                              <div
                                className="h-full bg-[#58C7E8]"
                                style={{ width: `${Math.round(waterRatio * 100)}%` }}
                              />
                            </div>
                          )}

                          {/* Minecraft-style Tool Durability Bar (Green/Yellow/Red) */}
                          {durRatio !== null && (
                            <div className="absolute left-1 right-1 bottom-0.5 h-[3px] bg-[#14110F] border border-[#2C241E] overflow-hidden">
                              <div
                                className="h-full"
                                style={{
                                  width: isBrokenTool ? '100%' : `${Math.round(durRatio * 100)}%`,
                                  backgroundColor: isBrokenTool ? '#FF3B3B' : durColor,
                                }}
                              />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <DynamicControlLegend isXbox={isXbox} t={t} language={snapshot.language} />
                </footer>
              )}

              {/* ================= BRANCHING DIALOGUE BOX (SCENE 01 & GIDEON BARKS) ================= */}
              {snapshot.dialogue && (
                <DialogueBox
                  dialogue={snapshot.dialogue}
                  portraitUrl={snapshot.dialoguePortraitUrl}
                  language={snapshot.language}
                  isXbox={isXbox}
                  t={t}
                  onAdvance={(choiceIdx) => engineRef.current?.advanceDialogue(choiceIdx)}
                  onHoverChoice={(choiceIdx) => engineRef.current?.selectDialogueChoice(choiceIdx)}
                />
              )}

              {/* ================= XBOX / KEYBOARD RADIAL TOOL WHEEL ([LT] / [Q] HELD) ================= */}
              {snapshot.radialOpen && !anyBlockingModal && (
                <RadialWheel
                  slots={snapshot.hotbarSlots}
                  hoveredIndex={snapshot.radialHoveredIndex}
                  selectedSlot={snapshot.selectedSlot}
                  language={snapshot.language}
                  isXbox={isXbox}
                  t={t}
                  onHoverSlice={(idx) => engineRef.current?.setRadialHoveredIndex(idx)}
                />
              )}

              {/* ================= SLEEP CONFIRMATION PROMPT ================= */}
              {snapshot.sleepPromptOpen && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={t.sleepModalQuestion}
                  className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/55 p-3"
                >
                  <div className="parchment-frame w-full max-w-[min(90%,360px)] p-4 sm:p-5 flex flex-col items-center text-center gap-4">
                    <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.95rem,1.6vw,1.25rem)] leading-snug">
                      {t.sleepModalQuestion}
                    </h2>

                    <div className="grid grid-cols-2 gap-3 w-full">
                      <button
                        type="button"
                        data-focused={snapshot.sleepFocus === 'yes'}
                        onMouseEnter={() => engineRef.current?.setSleepFocus('yes')}
                        onClick={() => engineRef.current?.confirmSleep(false)}
                        className="parchment-cta cursor-pointer py-2 px-4 min-h-[42px] font-pixel text-sm sm:text-base whitespace-nowrap"
                      >
                        {t.sleepYes}
                      </button>

                      <button
                        type="button"
                        data-focused={snapshot.sleepFocus === 'no'}
                        onMouseEnter={() => engineRef.current?.setSleepFocus('no')}
                        onClick={() => engineRef.current?.cancelSleepPrompt()}
                        className="parchment-button cursor-pointer py-2 px-4 min-h-[42px] font-pixel text-sm sm:text-base whitespace-nowrap"
                      >
                        {t.sleepNo}
                      </button>
                    </div>

                    {snapshot.relationships.spouseId !== null &&
                      !snapshot.relationships.cribInstalled && (
                        <button
                          type="button"
                          data-focused={snapshot.sleepFocus === 'crib'}
                          onMouseEnter={() => engineRef.current?.setSleepFocus('crib')}
                          onClick={() => engineRef.current?.installNurseryCrib()}
                          className="parchment-button cursor-pointer w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-1.5 font-pixel text-xs sm:text-sm text-[#3FE0A0] hover:text-[#EFE4CE]"
                        >
                          <Baby className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{t.cribInstallAction}</span>
                        </button>
                      )}

                    <p className="font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/75">
                      {isXbox ? t.sleepHintXbox : t.sleepHintKeyboard}
                    </p>
                  </div>
                </div>
              )}

              {/* ================= DAY SUMMARY ("BALANÇO DO DIA") ================= */}
              {snapshot.daySummary && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={t.daySummaryTitle}
                  className="pointer-events-auto absolute inset-0 flex items-center justify-center p-3"
                >
                  <div className="parchment-frame w-full max-w-[min(92%,440px)] p-4 sm:p-6 flex flex-col gap-4">
                    <div className="text-center border-b border-[#4A3528] pb-3">
                      <h2 className="font-gothic font-bold text-[#D9B45B] text-[clamp(1.1rem,2vw,1.5rem)] tracking-wide">
                        {t.daySummaryTitle}
                      </h2>
                      <p className="font-pixel text-xs sm:text-sm text-[#EFE4CE]/90 mt-1">
                        {t.seasons[snapshot.daySummary.season]} — {t.dayLabel}{' '}
                        {snapshot.daySummary.day} ·{' '}
                        {t.civicWeekdays[snapshot.daySummary.weekdayIndex]}
                      </p>
                      {snapshot.daySummary.exhausted && (
                        <p className="font-ui text-xs text-[#E8A849] mt-1.5">
                          {t.daySummaryExhaustedNote}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-2.5 font-pixel text-xs sm:text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-[#EFE4CE]/80">{t.daySummaryClosedDay}</span>
                        <span className="text-[#EFE4CE] tabular-nums">
                          {t.dayLabel} {snapshot.daySummary.day}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#EFE4CE]/80">{t.daySummaryHarvests}</span>
                        <span className="text-[#3FE0A0] tabular-nums font-bold">
                          {snapshot.daySummary.harvestsCount}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#EFE4CE]/80">{t.daySummaryShippedItems}</span>
                        <span className="text-[#EFE4CE] tabular-nums font-bold">
                          {snapshot.daySummary.shippedItemsCount}
                        </span>
                      </div>
                      {snapshot.daySummary.passiveGoldEarned > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#3FE0A0]">{t.daySummaryPassiveGold}</span>
                          <span className="text-[#3FE0A0] tabular-nums font-bold">
                            +{snapshot.daySummary.passiveGoldEarned} {t.goldLabel}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-2 border-t border-[#4A3528]">
                        <span className="text-[#EFE4CE]">{t.daySummaryGoldEarned}</span>
                        <span className="text-[#D9B45B] tabular-nums font-bold text-sm sm:text-base">
                          +{snapshot.daySummary.goldEarned + snapshot.daySummary.passiveGoldEarned}{' '}
                          {t.goldLabel}
                        </span>
                      </div>
                    </div>

                    {snapshot.daySummary.familyMilestoneNote && (
                      <div className="border border-[#D9B45B]/70 bg-[#2C231D] px-3 py-2 text-center font-ui text-xs text-[#3FE0A0] leading-relaxed">
                        {snapshot.daySummary.familyMilestoneNote}
                      </div>
                    )}

                    <button
                      type="button"
                      data-focused="true"
                      onClick={() => engineRef.current?.wakeUpNextDay()}
                      className="parchment-cta cursor-pointer w-full py-2.5 px-4 min-h-[44px] font-pixel text-sm sm:text-base tracking-wide whitespace-nowrap"
                    >
                      {isXbox ? t.daySummaryWakeXbox : t.daySummaryWakeKeyboard}
                    </button>
                  </div>
                </div>
              )}

              {/* ================= CARD DISCOVERY LORE MODAL (E.G. CARD #01 / #02) ================= */}
              {loreModalCard && (
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={loreModalCard.names[snapshot.language]}
                  className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/75 p-3"
                >
                  <div className="parchment-frame w-full max-w-[min(94%,540px)] p-4 sm:p-5 flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-[#4A3528] pb-2">
                      <span className="inline-flex items-center gap-1.5 font-pixel text-xs sm:text-sm text-[#3FE0A0]">
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.cardsDiscoveredToast}</span>
                      </span>
                      <span className="font-pixel text-xs text-[#D9B45B] tabular-nums">
                        {snapshot.unlockedCardIds.length} / 100
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                      <div className="shrink-0">
                        <CardArtwork
                          cardId={loreModalCard.id}
                          imageUrl={snapshot.cardSealedUrl}
                          alt={loreModalCard.names[snapshot.language]}
                        />
                      </div>

                      <div className="flex flex-col text-left gap-1.5">
                        <span className="font-pixel text-xs text-[#D9B45B]">
                          {loreModalCard.titles[snapshot.language]}
                        </span>
                        <h2 className="font-gothic font-bold text-[#EFE4CE] text-base sm:text-lg leading-snug">
                          {loreModalCard.names[snapshot.language]}
                        </h2>
                        <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/90 leading-relaxed">
                          {loreModalCard.lore[snapshot.language]}
                        </p>
                        <div className="mt-1 pt-1.5 border-t border-[#4A3528]/80 font-pixel text-xs text-[#3FE0A0]">
                          {t.cardPassiveBonusLabel}: {loreModalCard.passiveBonus[snapshot.language]}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      data-focused="true"
                      onClick={() => engineRef.current?.closeCardLoreModal()}
                      className="parchment-cta cursor-pointer w-full py-2.5 px-4 min-h-[42px] font-pixel text-sm sm:text-base whitespace-nowrap"
                    >
                      {isXbox ? t.cardLoreContinueXbox : t.cardLoreContinueKeyboard}
                    </button>
                  </div>
                </div>
              )}

              {/* ================= "LIVRO-CAIXA" (INVENTÁRIO 24 SLOTS + EQUIPAMENTOS + MAPA + 12 CARTAS + RELAÇÕES + CONQUISTAS) ================= */}
              {snapshot.ledgerOpen && (
                <LedgerBookModal
                  snapshot={snapshot}
                  t={t}
                  onClose={() => engineRef.current?.toggleLedger(false)}
                  onSelectTab={(tab) => engineRef.current?.setLedgerTab(tab)}
                  onSelectInventorySlot={(idx) => engineRef.current?.selectInventorySlot(idx)}
                  onEatItem={(idx) => engineRef.current?.eatSelectedInventoryItem(idx)}
                  onEquipItem={(idx) => engineRef.current?.equipSelectedInventoryItem(idx)}
                  onSwapInventorySlots={(a, b) => engineRef.current?.swapInventorySlots(a, b)}
                  onDiscardInventorySlot={(idx) => engineRef.current?.discardInventorySlot(idx)}
                  onClearBackpack={() => engineRef.current?.clearBackpackKeepingHotbar()}
                  onSelectEquipSlot={(idx) => engineRef.current?.selectEquipSlot(idx)}
                  onInteractEquipSlot={(idx) => engineRef.current?.interactEquipmentSlot(idx)}
                  onSelectAlbumCard={(idx) => engineRef.current?.selectAlbumCard(idx)}
                  onAskToDate={(npcId) => engineRef.current?.askNpcToDate(npcId)}
                  onPropose={(npcId) => engineRef.current?.proposeToNpc(npcId)}
                  onStartFamilyQuest={(npcId) => engineRef.current?.startFamilyQuest(npcId)}
                  onCompleteNpcQuest={(questId) =>
                    engineRef.current?.completeNpcSecretQuest(questId)
                  }
                  onCraftMachine={(recipeId) => engineRef.current?.craftMachineRecipe(recipeId)}
                />
              )}

              {/* ================= ENGINEER MARCOS WORKSHOP BLUEPRINTS & BUILD QUEUE MODAL ================= */}
              {snapshot.blueprintsModalOpen && (
                <BlueprintsModal
                  snapshot={snapshot}
                  t={t}
                  onOrderUpgrade={(id) => engineRef.current?.orderBuildingUpgrade(id)}
                  onClose={() => engineRef.current?.closeBlueprintsModal()}
                />
              )}

              {/* ================= INTERACTIVE FARM SHIPPING BOX MODAL ================= */}
              {snapshot.shippingBoxOpen && (
                <ShippingBoxModal
                  snapshot={snapshot}
                  t={t}
                  onShipSlot={(slotIndex, qty) =>
                    engineRef.current?.shipInventorySlot(slotIndex, qty)
                  }
                  onUnshipItem={(itemId, qty) =>
                    engineRef.current?.unshipInventoryItem(itemId, qty)
                  }
                  onClose={() => engineRef.current?.closeShippingBox()}
                />
              )}

              {/* ================= MOSS GOLEM AWAKENING & CONFIGURATION MODAL ================= */}
              {snapshot.golemModalMode !== null && (
                <GolemModal
                  mode={snapshot.golemModalMode}
                  golemId={snapshot.golemModalTargetId}
                  snapshot={snapshot}
                  t={t}
                  onAwaken={() => engineRef.current?.awakenMossGolem()}
                  onSetTask={(golemId, task) => engineRef.current?.setMossGolemTask(golemId, task)}
                  onClose={() => engineRef.current?.closeGolemModal()}
                />
              )}

              {/* ================= PLACED FARM AUTOMATION MACHINE MODAL ================= */}
              {activePlacedMachine !== null && (
                <PlacedMachineModal
                  machine={activePlacedMachine}
                  snapshot={snapshot}
                  t={t}
                  onStartRecipe={(machineId, recipeId) =>
                    engineRef.current?.startPlacedMachineRecipe(machineId, recipeId)
                  }
                  onPickupMachine={(machineId) =>
                    engineRef.current?.pickupPlacedMachine(machineId)
                  }
                  onClose={() => engineRef.current?.closePlacedMachineModal()}
                />
              )}

              {/* ================= REGIONAL WORLD MAP MODAL ([M] / [View]) ================= */}
              {snapshot.worldMapOpen && (
                <WorldMapModal
                  snapshot={snapshot}
                  t={t}
                  onClose={() => engineRef.current?.closeWorldMap()}
                />
              )}

              {/* ================= FARMHOUSE 36-SLOT STORAGE CHEST MODAL ================= */}
              {snapshot.chestOpen && (
                <HouseChestModal
                  bagSlots={snapshot.inventorySlots}
                  chestSlots={snapshot.chestSlots}
                  focusPane={snapshot.chestFocusPane}
                  bagSelectedIndex={snapshot.chestBagSelectedIndex}
                  chestSelectedIndex={snapshot.chestBoxSelectedIndex}
                  language={snapshot.language}
                  isXbox={isXbox}
                  t={t}
                  onClose={() => engineRef.current?.closeHouseChest()}
                  onSelectPane={(pane) => engineRef.current?.setChestPane(pane)}
                  onSelectBagSlot={(idx) => engineRef.current?.selectChestBagSlot(idx)}
                  onSelectChestSlot={(idx) => engineRef.current?.selectChestBoxSlot(idx)}
                  onTransferFromBag={(idx) => engineRef.current?.transferBagToChest(idx)}
                  onTransferFromChest={(idx) => engineRef.current?.transferChestToBag(idx)}
                />
              )}

              {/* ================= FARMHOUSE KITCHEN & FIREPLACE COOKING BOOK MODAL ================= */}
              {snapshot.cookingOpen && (
                <FireplaceCookingModal
                  snapshot={snapshot}
                  t={t}
                  onSelectRecipe={(idx) => engineRef.current?.selectCookingRecipe(idx)}
                  onCookRecipe={(idx) => engineRef.current?.cookFireplaceRecipe(idx)}
                  onPickupCampfire={
                    snapshot.cookingSource === 'campfire'
                      ? () => engineRef.current?.pickupActiveCampfire()
                      : undefined
                  }
                  onClose={() => engineRef.current?.closeFireplaceCooking()}
                />
              )}

              {/* ================= CINZAVERDE MUSEUM DONATION & EXHIBITS MODAL ================= */}
              {snapshot.museumModalOpen && (
                <MuseumModal
                  snapshot={snapshot}
                  t={t}
                  onDonateItem={(itemId) => engineRef.current?.donateMuseumItem(itemId)}
                  onClose={() => engineRef.current?.closeMuseumModal()}
                />
              )}

              {/* ================= FARMHOUSE WARDROBE FURNITURE MODAL (OWNED ITEMS ONLY) ================= */}
              {snapshot.houseWardrobeOpen && (
                <HouseWardrobeModal
                  snapshot={snapshot}
                  onEquipOutfit={(outfitId) => engineRef.current?.equipHouseOutfit(outfitId)}
                  onEquipCosmetic={(cat, id) => engineRef.current?.equipCosmetic(cat, id)}
                  onClose={() => engineRef.current?.closeHouseWardrobe()}
                />
              )}

              {/* ================= FARMHOUSE INTERACTIVE TV MODAL (4 DAILY CHANNELS) ================= */}
              {snapshot.houseTvOpen && (
                <HouseTvModal
                  snapshot={snapshot}
                  onClose={() => engineRef.current?.closeHouseTv()}
                />
              )}

              {/* ================= SHOPS & FORGE ANVIL MODAL ================= */}
              {snapshot.shopOpen && (
                <ShopModal
                  snapshot={snapshot}
                  t={t}
                  onClose={() => engineRef.current?.closeShop()}
                  onSelectTab={(tab) => engineRef.current?.setShopTab(tab)}
                  onSelectIndex={(idx) => engineRef.current?.selectShopIndex(idx)}
                  onBuy={(idx) => engineRef.current?.buyShopEntry(idx)}
                  onSell={(listIdx, sellAll) =>
                    engineRef.current?.sellShopEntry(listIdx, sellAll)
                  }
                  onUpgradeTool={(toolId) => engineRef.current?.upgradeTool(toolId)}
                  onRepairTool={(toolId) => engineRef.current?.repairTool(toolId)}
                  onRepairAllTools={() => engineRef.current?.repairAllTools()}
                  onRepairUniversalItem={(itemId) => engineRef.current?.repairUniversalItem(itemId)}
                  onEquipCosmetic={(cat, id) => engineRef.current?.equipCosmetic(cat, id)}
                  onBuyCosmeticWithGold={(id) => engineRef.current?.unlockCosmeticWithGold(id)}
                />
              )}

              {/* ================= CRAFTING BENCH MODAL (MILL / OVEN / ALCHEMY) ================= */}
              {snapshot.craftingOpenStation && (
                <CraftingModal
                  stationId={snapshot.craftingOpenStation}
                  snapshot={snapshot}
                  t={t}
                  onClose={() => engineRef.current?.closeCraftingStation()}
                  onSelectRecipe={(idx) => engineRef.current?.selectCraftingRecipe(idx)}
                  onStartRecipe={(recipeId) => engineRef.current?.startSelectedRecipe(recipeId)}
                  onPickupStation={
                    snapshot.currentMap === 'farm'
                      ? () => engineRef.current?.pickupActiveCraftingStation()
                      : undefined
                  }
                />
              )}

              {/* ================= TOWN HALL CIVIC DECREES & WORKS BOARD ================= */}
              {snapshot.civicBoardOpen && (
                <CivicBoardModal
                  snapshot={snapshot}
                  t={t}
                  onClose={() => engineRef.current?.closeCivicBoard()}
                  onOpenCalendar={() => {
                    engineRef.current?.closeCivicBoard();
                    engineRef.current?.toggleCalendar(true);
                  }}
                  onSelectTab={(tab) => engineRef.current?.setCivicBoardTab(tab)}
                  onSelectIndex={(idx) => engineRef.current?.selectCivicBoardIndex(idx)}
                  onDeliverDecree={(id) => engineRef.current?.deliverDecree(id)}
                  onAcceptJob={(jobId) => engineRef.current?.acceptCivicJob(jobId)}
                  onBuildWork={(id) => engineRef.current?.buildCivicWork(id)}
                  onContributeProject={(projectId, slotId) =>
                    engineRef.current?.contributeValleyProjectSlot(projectId, slotId)
                  }
                />
              )}

              {/* ================= MONTHLY CALENDAR, 4 SEASONAL FESTIVALS & NPC BIRTHDAYS ([C]) ================= */}
              {snapshot.calendarOpen && (
                <CalendarModal
                  snapshot={snapshot}
                  onClose={() => engineRef.current?.closeCalendar()}
                  onJoinFestival={(partnerNpcId) =>
                    engineRef.current?.participateInCurrentFestival(partnerNpcId)
                  }
                />
              )}

              {/* ================= CONTEXTUAL NPC ACTION MENU (TALK / GIFT / ROMANCE / FAMILY) ================= */}
              {snapshot.npcActionMenu && (
                <NpcActionMenu
                  menu={snapshot.npcActionMenu}
                  portraitUrls={snapshot.npcPortraitUrls}
                  playerGender={snapshot.playerAppearance.gender}
                  language={snapshot.language}
                  isXbox={isXbox}
                  t={t}
                  onSelectOption={(opt) => engineRef.current?.setNpcActionMenuOption(opt)}
                  onConfirm={(opt) => engineRef.current?.confirmNpcActionMenu(opt)}
                  onClose={() => engineRef.current?.closeNpcActionMenu()}
                />
              )}

              {/* ================= LEVEL 5 PROFESSION CHOICE MODAL (STAGE 08B) ================= */}
              {snapshot.characterStats.pendingProfessionSkill && (
                <ProfessionModal
                  skillId={snapshot.characterStats.pendingProfessionSkill}
                  selectedIndex={snapshot.professionChoiceIndex}
                  language={snapshot.language}
                  isXbox={isXbox}
                  t={t}
                  onHoverIndex={(idx) => engineRef.current?.setProfessionChoiceIndex(idx)}
                  onChoose={(skillId, profId) =>
                    engineRef.current?.chooseProfession(skillId, profId)
                  }
                />
              )}

              {/* ================= FISHING MINIGAME MODAL (STAGE 08C) ================= */}
              {snapshot.fishing && snapshot.fishing.active && (
                <FishingModal
                  fishing={snapshot.fishing}
                  language={snapshot.language}
                  isXbox={isXbox}
                  t={t}
                  onHoldChange={(held) => engineRef.current?.setFishingMouseHold(held)}
                  onCancel={() => engineRef.current?.cancelFishing()}
                />
              )}

              {/* ================= MINES ELEVATOR MODAL (FLOORS 1–30) ================= */}
              {snapshot.elevatorModalOpen && (
                <ElevatorModal
                  unlockedFloors={snapshot.unlockedElevatorFloors}
                  defeatedBossFloors={snapshot.defeatedBossFloors}
                  repairedElevatorFloors={snapshot.repairedElevatorFloors}
                  selectedIndex={snapshot.elevatorSelectedIndex}
                  currentFloor={snapshot.mineFloor}
                  language={snapshot.language}
                  isXbox={isXbox}
                  t={t}
                  onSelectIndex={(idx) => engineRef.current?.selectElevatorIndex(idx)}
                  onConfirmFloor={(floor) => engineRef.current?.confirmElevatorFloor(floor)}
                  onClose={() => engineRef.current?.closeElevatorModal()}
                />
              )}

              {/* ================= HAIR SALON MODAL (VALENTIN ATELIER & SAMIRA SALON) ================= */}
              {snapshot.salonOpen && (
                <SalonModal
                  appearance={snapshot.playerAppearance}
                  equippedArmorId={snapshot.equipment.armor}
                  equippedCosmeticOutfitId={snapshot.cosmetics.equipped.traje}
                  equippedCosmeticAccessoryId={snapshot.cosmetics.equipped.acessorio}
                  gold={snapshot.gold}
                  language={snapshot.language}
                  context={snapshot.salonContext}
                  salonCharismaBuffActive={snapshot.salonCharismaBuffActive}
                  onClose={() => engineRef.current?.closeSalon()}
                  onConfirm={(style, color, bodyType, modularHairStyle) =>
                    engineRef.current?.confirmSalonHaircut(style, color, bodyType, modularHairStyle)
                  }
                  onRefreshLook={() => engineRef.current?.confirmSalonRefresh()}
                />
              )}

              {/* ================= TAVERN BAR MINIGAMES (DARTS, POOL, POKER) ================= */}
              {(snapshot.activeMinigame === 'tavern_darts' ||
                snapshot.activeMinigame === 'tavern_pool' ||
                snapshot.activeMinigame === 'tavern_poker') && (
                <TavernMinigamesModal
                  game={snapshot.activeMinigame}
                  gold={snapshot.gold}
                  language={snapshot.language}
                  onClose={() => engineRef.current?.closeMinigame()}
                  onSpendGold={(amount) =>
                    engineRef.current?.spendGoldForMinigame(amount) ?? false
                  }
                  onGrantReward={(reward) =>
                    engineRef.current?.grantTavernMinigameReward(reward)
                  }
                />
              )}

              {/* ================= CAMILA RITMO DANCE CLASS MINIGAME ================= */}
              {snapshot.activeMinigame === 'gym_dance' && (
                <DanceClassModal
                  language={snapshot.language}
                  camilaPortraitUrl={snapshot.npcPortraitUrls.camila ?? null}
                  onComplete={(result) => engineRef.current?.completeDanceClass(result)}
                  onClose={() => engineRef.current?.closeMinigame()}
                />
              )}

              {/* ================= MESTRE BRUTO ARM-WRESTLING CHALLENGE ================= */}
              {snapshot.activeMinigame === 'gym_arm_wrestle' && (
                <ArmWrestlingModal
                  language={snapshot.language}
                  playerStrength={snapshot.characterStats.attributes.strength}
                  brutoPortraitUrl={snapshot.npcPortraitUrls.bruto ?? null}
                  onComplete={(result) => engineRef.current?.completeArmWrestling(result)}
                  onClose={() => engineRef.current?.closeMinigame()}
                />
              )}

              {/* ================= MATHEUS HENRIQUE 3 MINIGAMES (FLAGS, GEOGRAPHY, RPS) ================= */}
              {snapshot.activeMinigame === 'flag_quiz' && (
                <FlagQuizModal
                  language={snapshot.language}
                  matheusPortraitUrl={snapshot.npcPortraitUrls.matheus_henrique ?? null}
                  cardAlreadyOwned={snapshot.unlockedCardIds.includes(MATHEUS_MINIGAME_CARD_IDS.flag_quiz)}
                  drawRound={() => engineRef.current?.drawFlagQuizRound() ?? []}
                  onAnswerFeedback={(ok) => engineRef.current?.playFlagQuizAnswerSound(ok)}
                  onCompleteMatch={(wins, roundsPlayed) =>
                    engineRef.current?.completeMatheusMinigame('flag_quiz', wins, roundsPlayed) ?? {
                      awardedCardId: null,
                      awardedCardName: null,
                      awardedLollipop: false,
                      sentToChest: false,
                      affinityBonus: 0,
                    }
                  }
                  onClose={() => engineRef.current?.closeMinigame()}
                />
              )}

              {snapshot.activeMinigame === 'country_quiz' && (
                <CountryQuizModal
                  language={snapshot.language}
                  matheusPortraitUrl={snapshot.npcPortraitUrls.matheus_henrique ?? null}
                  cardAlreadyOwned={snapshot.unlockedCardIds.includes(MATHEUS_MINIGAME_CARD_IDS.country_quiz)}
                  drawBatch={() => engineRef.current?.drawCountryLocationBatch() ?? []}
                  onAnswerFeedback={(ok) => engineRef.current?.playFlagQuizAnswerSound(ok)}
                  onCompleteMatch={(wins, roundsPlayed) =>
                    engineRef.current?.completeMatheusMinigame('country_quiz', wins, roundsPlayed) ?? {
                      awardedCardId: null,
                      awardedCardName: null,
                      awardedLollipop: false,
                      sentToChest: false,
                      affinityBonus: 0,
                    }
                  }
                  onClose={() => engineRef.current?.closeMinigame()}
                />
              )}

              {snapshot.activeMinigame === 'rps_game' && (
                <RpsMinigameModal
                  language={snapshot.language}
                  matheusPortraitUrl={snapshot.npcPortraitUrls.matheus_henrique ?? null}
                  cardAlreadyOwned={snapshot.unlockedCardIds.includes(MATHEUS_MINIGAME_CARD_IDS.rps_game)}
                  onRoundFeedback={(outcome) => engineRef.current?.playRpsRoundSound(outcome)}
                  onCompleteMatch={(wins, roundsPlayed) =>
                    engineRef.current?.completeMatheusMinigame('rps_game', wins, roundsPlayed) ?? {
                      awardedCardId: null,
                      awardedCardName: null,
                      awardedLollipop: false,
                      sentToChest: false,
                      affinityBonus: 0,
                    }
                  }
                  onClose={() => engineRef.current?.closeMinigame()}
                />
              )}

              {/* ================= ARCADE 2.0 MINIGAMES (6 GAMES), CLAW MACHINE & PRIZE COUNTER ================= */}
              {(snapshot.activeMinigame === 'arcade_shooter' ||
                snapshot.activeMinigame === 'arcade_snake' ||
                snapshot.activeMinigame === 'arcade_breakout' ||
                snapshot.activeMinigame === 'arcade_fishing' ||
                snapshot.activeMinigame === 'arcade_racing' ||
                snapshot.activeMinigame === 'arcade_memory' ||
                snapshot.activeMinigame === 'arcade_claw' ||
                snapshot.activeMinigame === 'arcade_prizes') && (
                <ArcadeMinigamesModal
                  station={snapshot.activeMinigame}
                  gold={snapshot.gold}
                  tickets={snapshot.arcadeTickets}
                  ownedFurniture={snapshot.ownedFurnitureIds}
                  unlockedPlushieIds={snapshot.unlockedPlushieIds}
                  arcadeHighScores={snapshot.arcadeHighScores}
                  unlockedCardIds={snapshot.unlockedCardIds}
                  language={snapshot.language}
                  onClose={() => engineRef.current?.closeMinigame()}
                  onSpendGold={(amount) =>
                    engineRef.current?.spendGoldForMinigame(amount) ?? false
                  }
                  onGrantArcadeReward={(reward) =>
                    engineRef.current?.grantArcadeReward(reward)
                  }
                  onRecordArcadeScore={(gameId, score) =>
                    engineRef.current?.recordArcadeScore(gameId, score)
                  }
                  onGrantPlushie={(plushieId, rollNumber) =>
                    engineRef.current?.grantPlushie(plushieId, rollNumber) ?? {
                      addedToBag: false,
                      isNew: false,
                      totalUnlocked: snapshot.unlockedPlushieIds.length,
                      unlockedAchievement: false,
                    }
                  }
                  onRedeemPrize={(prizeId) =>
                    engineRef.current?.redeemArcadePrize(prizeId)
                  }
                />
              )}

              {/* ================= MIDNIGHT 00:00 EXHAUSTION OVERLAY ================= */}
              {snapshot.faintOverlayMessage && (
                <div className="pointer-events-none absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 px-6 text-center backdrop-blur-[2px]">
                  <div className="rounded-xl border border-[#D9B45B]/50 bg-[#12161E]/95 px-8 py-6 shadow-[0_0_40px_rgba(0,0,0,0.9)]">
                    <div className="mb-2 text-xs font-semibold tracking-[0.26em] text-[#D9B45B] uppercase">
                      00:00 · {snapshot.language === 'pt-BR' ? 'CLÍNICA DE CINZAVERDE' : 'CINZAVERDE CLINIC'}
                    </div>
                    <div className="font-serif text-2xl font-bold text-[#F5EFE2]">
                      {snapshot.faintOverlayMessage}
                    </div>
                  </div>
                </div>
              )}

              {/* ================= PAUSE, AUDIO SLIDERS & SAVE/LOAD JSON MENU MODAL ================= */}
              {snapshot.pauseOpen && (
                <PauseMenuModal
                  selectedIndex={snapshot.pauseSelectedIndex}
                  lastSavedAt={snapshot.lastSavedAt}
                  language={snapshot.language}
                  audioSettings={snapshot.audioSettings}
                  isXbox={isXbox}
                  t={t}
                  snapshot={snapshot}
                  onSelectIndex={(idx) => engineRef.current?.selectPauseIndex(idx)}
                  onExecute={(opt) => engineRef.current?.executePauseOption(opt)}
                  onChangeAudioSetting={(channel, value) =>
                    engineRef.current?.setAudioVolume(channel, value)
                  }
                  onImportJson={(rawText) => engineRef.current?.importSaveFromText(rawText)}
                  onClose={() => engineRef.current?.togglePause(false)}
                />
              )}
            </>
          )}
        </div>

        {/* Full-screen 1920x1080 Studio Splash Screen ("Forklabs") */}
        {snapshot.gameState === 'STUDIO_SPLASH' && (
          <StudioSplashOverlay
            onComplete={() => engineRef.current?.completeStudioSplash()}
          />
        )}

        {/* Full-screen 1920x1080 Cinematic Cutscene (Opening Bankruptcy Intro & Act 3 Evening Porch Reflection) */}
        {(snapshot.gameState === 'INTRO_CUTSCENE' || snapshot.activeCutsceneMode !== null) && (
          <IntroCutsceneOverlay
            mode={snapshot.activeCutsceneMode ?? 'opening_intro'}
            language={snapshot.language}
            isXbox={isXbox}
            onComplete={() => engineRef.current?.completeActiveCutscene()}
            onSlideCue={(idx) => engineRef.current?.playCutsceneSlideCue(idx)}
          />
        )}
      </div>
    </main>
  );
}
