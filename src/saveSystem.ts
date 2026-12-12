import type { AudioSettings } from './audio';
import type { PlayerAppearance } from './characterCreator';
import type { CivicWorkId, CraftingStationId, DecreeId } from './data/economy';
import type { FurnitureId, OutfitId } from './data/shops';
import type { AttributeId, ProfessionId, SkillId } from './game/characterStats';
import type { AchievementId } from './game/achievements';
import type {
  ActiveFoodBuffState,
  BoatSnapshot,
  BuildingLevels,
  ConstructionOrder,
  FishAlbumEntry,
  InventorySlotSnapshot,
  Language,
  MapId,
  OwnedPetState,
  PlacedHousePlushie,
  PlacedSprinkler,
  StoryAct,
  ToolDurabilityMap,
  ToolUpgradeLevels,
} from './game/config';
import type { PlushieItemId } from './data/plushies';
import type { EquipmentLoadout, UnlockedExpansions } from './equipment';
import type { BackpackTier, CropId, FertilizerType, ItemId } from './game/farming';
import type { FamilyMode, FamilyStatus, NpcId } from './relationships';
import type { SavedMossGolem, SavedPlacedMachine } from './game/automation';
import type { SeasonId, WeatherId } from './time';
import type { CosmeticsState } from './cosmeticsRegistry';
import type { FarmBlueprintId } from './data/blueprints';
import type { ValleyProjectId } from './data/restorationProjects';

export const SAVE_STORAGE_KEY = 'amf_save_v1';
export const SAVE_SCHEMA_VERSION = 1;

export interface SavedFarmPlot {
  col: number;
  row: number;
  tilled: boolean;
  watered: boolean;
  fertilizer: FertilizerType;
  cropId: CropId | null;
  cropDaysGrown: number;
  cropMature: boolean;
  cropRegrowing: boolean;
}

export interface SavedCraftingStation {
  stationId: CraftingStationId;
  status: 'idle' | 'processing' | 'ready';
  recipeId: string | null;
  outputItemId: ItemId | null;
  outputQuantity: number;
  elapsedMinutes: number;
  totalMinutes: number;
}

export interface SavedNpcRelation {
  id: NpcId;
  met: boolean;
  points: number;
  giftedToday: boolean;
  talkedToday?: boolean;
  isDating: boolean;
  lovePoints?: number;
}

export interface SavedSkillState {
  id: SkillId;
  level: number;
  xp: number;
  professionId: ProfessionId | null;
}

/**
 * Clean Unity-ready JSON save schema (`amf_save_v1`) persisting 100% of player progress.
 */
export interface SaveGameData {
  version: number;
  savedAt: string;
  language: Language;
  playerName?: string;
  appearance: PlayerAppearance;
  currentMap: MapId;
  playerX: number;
  playerY: number;
  time: {
    minutes: number;
    day: number;
    season: SeasonId;
    year: number;
    totalDaysElapsed: number;
    weather?: WeatherId;
    tomorrowWeather?: WeatherId;
  };
  economy: {
    gold: number;
    civicSeals: number;
    energy: number;
    maxEnergy: number;
    hp: number;
    selectedSlot: number;
    backpackTier?: BackpackTier;
    backpackUpgraded: boolean;
    inventorySlots: InventorySlotSnapshot[];
    chestSlots?: InventorySlotSnapshot[];
    ownedFurnitureIds: FurnitureId[];
    ownedOutfitIds: OutfitId[];
  };
  farmPlots: SavedFarmPlot[];
  sprinklers?: PlacedSprinkler[];
  greenhousePlots?: SavedFarmPlot[];
  greenhouseSprinklers?: PlacedSprinkler[];
  craftingStations: SavedCraftingStation[];
  placedMachines?: SavedPlacedMachine[];
  mossGolems?: SavedMossGolem[];
  wateringCanWater?: number;
  beehiveDays?: number;
  toolLevels?: ToolUpgradeLevels;
  toolDurability?: ToolDurabilityMap;
  cosmetics?: CosmeticsState;
  builtBlueprints?: FarmBlueprintId[];
  buildingLevels?: BuildingLevels;
  constructionQueue?: ConstructionOrder[];
  ownedFarmAnimals?: Array<'chicken' | 'duck' | 'cow' | 'goat' | 'sheep' | 'pig' | 'horse'>;
  ownedPets?: OwnedPetState[];
  civic: {
    completedDecreeIds: DecreeId[];
    completedWorkIds: CivicWorkId[];
  };
  relationships: {
    npcs: SavedNpcRelation[];
    benefactor: number;
    tycoon: number;
    spouseId: NpcId | null;
    cribInstalled: boolean;
    hasChild: boolean;
    familyStatus: FamilyStatus;
    familyMode: FamilyMode | null;
    familyProgressDays: number;
  };
  characterStats: {
    attributes: Record<AttributeId, number>;
    skills: SavedSkillState[];
    workoutsToday: number;
    churchCharityDoneToday: boolean;
    churchStudyDoneToday: boolean;
    mariaTaskDoneToday: boolean;
  };
  progression: {
    prologueCompleted: boolean;
    scene02Completed: boolean;
    scene03Completed: boolean;
    unlockedCardIds: number[];
    unlockedAchievementIds: AchievementId[];
    unlockedElevatorFloors: number[];
    eternalPactUnlocked: boolean;
    unlockedExpansions?: UnlockedExpansions;
    enteredBuildingNpcs?: NpcId[];
    totalFlowersHarvested?: number;
    totalAnimalProductsCollected?: number;
    totalAnimalsPetted?: number;
    restoredTombstoneIds?: string[];
    adoptedAnimals?: Array<'chicken' | 'duck' | 'cow' | 'goat' | 'sheep' | 'pig' | 'horse'>;
    waterfallDateDoneToday?: boolean;
    arcadeTickets?: number;
    salonCharismaBuffActive?: boolean;
    unlockedPlushieIds?: PlushieItemId[];
    placedHousePlushies?: PlacedHousePlushie[];
    arcadeHighScores?: Record<string, number>;
    animalFriendship?: Record<string, number>;
    claimedNpcStoryMilestones?: string[];
    completedFestivalKeys?: string[];
    fishingAlbum?: Record<string, FishAlbumEntry>;
    museumDonatedIds?: string[];
    museumClaimedMilestones?: number[];
    secretCookingRecipeUnlocked?: boolean;
    activeFoodBuffs?: ActiveFoodBuffState[];
    discoveredNpcFavorites?: Record<string, ItemId[]>;
    completedNpcSecretQuests?: string[];
    storyAct?: StoryAct;
    introCutsceneSeen?: boolean;
    act3PorchSceneSeen?: boolean;
    totalHarvestsSold?: number;
    completedValleyProjects?: ValleyProjectId[];
    valleyProjectProgress?: Record<string, Record<string, number>>;
    boat?: BoatSnapshot;
    cookedRecipeIds?: string[];
    mineFloor5Discovered?: boolean;
    waterfallChestOpened?: boolean;
    seenHeartEvents?: string[];
    daysMarried?: number;
    /** 100% hidden morality/karma (-100 max goodness to +100 max evil, starts 0) */
    morality?: number;
    pentagramKeyUnlocked?: boolean;
    churchBlessedDay?: number;
    evangelicalPrayedToday?: boolean;
    cultPactsSigned?: string[];
    /** Continuous season index ((year - 1) * 4 + seasonIdx) of the last Mine Golem flower drop (once every 4 seasons) */
    lastGolemFlowerDropSeason?: number | null;
  };
  equipment?: EquipmentLoadout;
  settings?: {
    audio: AudioSettings;
  };
}

export interface SavedGameSummary {
  playerName: string;
  day: number;
  season: SeasonId;
}

export function hasSavedGame(): boolean {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<SaveGameData>;
    return typeof parsed === 'object' && parsed !== null && typeof parsed.version === 'number';
  } catch {
    return false;
  }
}

export function getSavedGameSummary(fallbackLanguage: Language = 'pt-BR'): SavedGameSummary | null {
  const saved = loadFromLocalStorage();
  if (!saved) return null;
  const lang = saved.language ?? fallbackLanguage;
  const defaultName = lang === 'pt-BR' ? 'Aventureiro' : 'Adventurer';
  const name =
    typeof saved.playerName === 'string' && saved.playerName.trim().length > 0
      ? saved.playerName.trim()
      : defaultName;
  return {
    playerName: name,
    day: saved.time?.day ?? 1,
    season: saved.time?.season ?? 'spring',
  };
}

export function saveToLocalStorage(data: SaveGameData): boolean {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadFromLocalStorage(): SaveGameData | null {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    return parseSaveJson(raw);
  } catch {
    return null;
  }
}

export function parseSaveJson(rawText: string): SaveGameData | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<SaveGameData>;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.version !== 'number' ||
      !parsed.economy ||
      !parsed.time ||
      !parsed.progression
    ) {
      return null;
    }
    return parsed as SaveGameData;
  } catch {
    return null;
  }
}

export function exportSaveToJsonFile(data: SaveGameData): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aventura_magica_fazenda_save_d${data.time.day}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
