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
import type {
  BackpackTier,
  CropId,
  FarmWeedState,
  FertilizerType,
  ItemId,
  PlantedTreeState,
} from './game/farming';
import type { FamilyMode, FamilyStatus, NpcId } from './relationships';
import type { SavedMossGolem, SavedPlacedMachine } from './game/automation';
import type { SeasonId, WeatherId } from './time';
import type { CosmeticsState } from './cosmeticsRegistry';
import type { FarmBlueprintId } from './data/blueprints';
import type { ValleyProjectId } from './data/restorationProjects';
import type { CivicJobOrder } from './game/civic';

export const SAVE_STORAGE_KEY = 'amf_save_v1';
export const SAVE_SCHEMA_VERSION = 1;
/** One-time Collectible Cards reset version: resets legacy loose-pickup cards once so all 100 cards are earned via real events */
export const CARDS_MIGRATION_VERSION = 1;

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
  /** Tracks one-time card collection migration reset so legacy saves reset cards exactly once */
  cardsMigrationVersion?: number;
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
  plantedTrees?: PlantedTreeState[];
  farmWeeds?: FarmWeedState[];
  farmBrickTiles?: Array<{ col: number; row: number }>;
  farmGrassTiles?: Array<{ col: number; row: number }>;
  felledTreesByMap?: Record<string, { felled: string[]; stumps: string[] }>;
  craftingStations: SavedCraftingStation[];
  placedMachines?: SavedPlacedMachine[];
  mossGolems?: SavedMossGolem[];
  wateringCanWater?: number;
  beehiveDays?: number;
  toolLevels?: ToolUpgradeLevels;
  toolDurability?: ToolDurabilityMap;
  gearDurability?: Record<string, number>;
  cosmetics?: CosmeticsState;
  builtBlueprints?: FarmBlueprintId[];
  buildingLevels?: BuildingLevels;
  constructionQueue?: ConstructionOrder[];
  ownedFarmAnimals?: Array<'chicken' | 'duck' | 'cow' | 'goat' | 'sheep' | 'pig' | 'horse'>;
  ownedPets?: OwnedPetState[];
  civic: {
    completedDecreeIds: DecreeId[];
    completedWorkIds: CivicWorkId[];
    jobs?: CivicJobOrder[];
    lastJobsRefreshDay?: number;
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
    extraWorkoutsToday?: number;
    strengthXp?: number;
    enduranceProgress?: number;
    hasLiftingBelt?: boolean;
    proteinShakeBuffActive?: boolean;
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
    defeatedBossFloors?: number[];
    repairedElevatorFloors?: number[];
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
    /** Irmão Valdir progression (4-heart Mystic Card secret + pamphlets accepted) */
    valdirFourHeartUnlocked?: boolean;
    valdirPamphletsAccepted?: number;
    /** Persisted rotation of already-used country IDs for Matheus Henrique's 100-country Flag & Location Quizzes */
    usedFlagIds?: string[];
    usedCountryLocationIds?: string[];
    /** True once the player triggers and claims the legendary 100/100 Legend Cards event at Alistair's Crypt */
    crypt100CardsEventCompleted?: boolean;
    /** Active Time-Warp Potion real-time countdown (seconds) and stack count */
    timeWarpRemainingSec?: number;
    timeWarpStacks?: number;
    /** Mirrored card migration version flag inside progression */
    cardsMigrationVersion?: number;
  };
  equipment?: EquipmentLoadout;
  settings?: {
    audio: AudioSettings;
  };
}

export type SaveSlotId = 1 | 2 | 3;
export const SAVE_SLOT_IDS: readonly SaveSlotId[] = [1, 2, 3];

export interface SavedGameSummary {
  playerName: string;
  day: number;
  season: SeasonId;
}

export interface SaveSlotSummary {
  slot: SaveSlotId;
  occupied: boolean;
  playerName: string | null;
  day: number;
  season: SeasonId;
  year: number;
  gold: number;
  savedAt: string | null;
}

export function getSaveSlotStorageKey(slot: SaveSlotId): string {
  return `${SAVE_STORAGE_KEY}_slot_${slot}`;
}

/**
 * Seamlessly migrates any legacy single-slot `amf_save_v1` entry into Slot 1
 * if Slot 1 has not yet been populated.
 */
function ensureLegacySlotMigrated(): void {
  try {
    const slot1Key = getSaveSlotStorageKey(1);
    if (!window.localStorage.getItem(slot1Key)) {
      const legacyRaw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (legacyRaw && parseSaveJson(legacyRaw)) {
        window.localStorage.setItem(slot1Key, legacyRaw);
      }
    }
  } catch {
    // Ignore storage access restrictions
  }
}

export function hasSavedGame(slot?: SaveSlotId): boolean {
  ensureLegacySlotMigrated();
  try {
    const slotsToCheck: readonly SaveSlotId[] = slot ? [slot] : SAVE_SLOT_IDS;
    for (const s of slotsToCheck) {
      const raw = window.localStorage.getItem(getSaveSlotStorageKey(s));
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<SaveGameData>;
      if (typeof parsed === 'object' && parsed !== null && typeof parsed.version === 'number') {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

export function getSaveSlotSummary(
  slot: SaveSlotId,
  fallbackLanguage: Language = 'pt-BR'
): SaveSlotSummary {
  const saved = loadFromLocalStorage(slot);
  if (!saved) {
    return {
      slot,
      occupied: false,
      playerName: null,
      day: 1,
      season: 'spring',
      year: 1,
      gold: 0,
      savedAt: null,
    };
  }
  const lang = saved.language ?? fallbackLanguage;
  const defaultName = lang === 'pt-BR' ? 'Aventureiro' : 'Adventurer';
  const name =
    typeof saved.playerName === 'string' && saved.playerName.trim().length > 0
      ? saved.playerName.trim()
      : defaultName;
  return {
    slot,
    occupied: true,
    playerName: name,
    day: saved.time?.day ?? 1,
    season: saved.time?.season ?? 'spring',
    year: saved.time?.year ?? 1,
    gold: Math.max(0, Math.round(saved.economy?.gold ?? 0)),
    savedAt: saved.savedAt ?? null,
  };
}

export function getAllSaveSlotSummaries(fallbackLanguage: Language = 'pt-BR'): SaveSlotSummary[] {
  ensureLegacySlotMigrated();
  return SAVE_SLOT_IDS.map((slot) => getSaveSlotSummary(slot, fallbackLanguage));
}

export function getMostRecentOccupiedSlot(fallbackLanguage: Language = 'pt-BR'): SaveSlotId | null {
  const summaries = getAllSaveSlotSummaries(fallbackLanguage).filter((s) => s.occupied);
  if (summaries.length === 0) return null;
  summaries.sort((a, b) => {
    const ta = a.savedAt ? Date.parse(a.savedAt) : 0;
    const tb = b.savedAt ? Date.parse(b.savedAt) : 0;
    return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
  });
  return summaries[0].slot;
}

export function getSavedGameSummary(
  fallbackLanguage: Language = 'pt-BR',
  slot?: SaveSlotId
): SavedGameSummary | null {
  const targetSlot = slot ?? getMostRecentOccupiedSlot(fallbackLanguage) ?? 1;
  const info = getSaveSlotSummary(targetSlot, fallbackLanguage);
  if (!info.occupied || !info.playerName) return null;
  return {
    playerName: info.playerName,
    day: info.day,
    season: info.season,
  };
}

export function saveToLocalStorage(data: SaveGameData, slot: SaveSlotId = 1): boolean {
  try {
    window.localStorage.setItem(getSaveSlotStorageKey(slot), JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

let lastLoadTriggeredCardsReset = false;

export function consumeLastLoadCardsMigratedFlag(): boolean {
  const triggered = lastLoadTriggeredCardsReset;
  lastLoadTriggeredCardsReset = false;
  return triggered;
}

export function loadFromLocalStorage(slot: SaveSlotId = 1): SaveGameData | null {
  ensureLegacySlotMigrated();
  lastLoadTriggeredCardsReset = false;
  try {
    const raw = window.localStorage.getItem(getSaveSlotStorageKey(slot));
    if (!raw) return null;
    const parsed = parseSaveJson(raw);
    if (parsed && lastLoadTriggeredCardsReset) {
      // Immediately persist the one-time cards reset migration so it never runs twice
      saveToLocalStorage(parsed, slot);
    }
    return parsed;
  } catch {
    return null;
  }
}

export function deleteSaveSlot(slot: SaveSlotId): boolean {
  ensureLegacySlotMigrated();
  try {
    window.localStorage.removeItem(getSaveSlotStorageKey(slot));
    if (slot === 1) {
      window.localStorage.removeItem(SAVE_STORAGE_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

const LEGACY_FISH_MIGRATION: Record<string, ItemId> = {
  fish_needle: 'fish_truta_cachoeira',
  fish_catfish: 'fish_bagre_pantano',
  fish_ghost_salmon: 'fish_peixe_lua_bruma',
};

const LEGACY_ITEM_MIGRATION: Record<string, ItemId> = {
  ...LEGACY_FISH_MIGRATION,
  sprinkler_basic: 'machine_auto_sprinkler',
  sprinkler_quality: 'machine_auto_sprinkler',
  sprinkler_mist: 'machine_auto_sprinkler',
};

function migrateLegacyItemId(id: string | null | undefined): ItemId | null {
  if (!id) return null;
  return (LEGACY_ITEM_MIGRATION[id] ?? id) as ItemId;
}

function migrateLegacySlots(
  slots: InventorySlotSnapshot[] | undefined
): InventorySlotSnapshot[] | undefined {
  if (!Array.isArray(slots)) return slots;
  return slots.map((slot) => {
    if (!slot || !slot.id) return slot;
    const mapped = migrateLegacyItemId(slot.id);
    if (!mapped || mapped === slot.id) return slot;
    return { ...slot, id: mapped };
  });
}

function migrateLegacySaveData(data: SaveGameData): SaveGameData {
  // 1. Migrate legacy prototype fish & sprinkler items in inventory and chest
  if (data.economy) {
    if (Array.isArray(data.economy.inventorySlots)) {
      data.economy.inventorySlots = migrateLegacySlots(data.economy.inventorySlots) ?? [];
    }
    if (Array.isArray(data.economy.chestSlots)) {
      data.economy.chestSlots = migrateLegacySlots(data.economy.chestSlots);
    }
  }

  // 2. Migrate any in-flight crafting station outputs referencing legacy sprinklers
  if (Array.isArray(data.craftingStations)) {
    data.craftingStations = data.craftingStations.map((st) => {
      if (!st || !st.outputItemId) return st;
      const mapped = migrateLegacyItemId(st.outputItemId);
      if (!mapped || mapped === st.outputItemId) return st;
      return { ...st, outputItemId: mapped };
    });
  }

  // 3. Migrate legacy fish album entries into the canonical 8-Fish Album species
  if (data.progression?.fishingAlbum && typeof data.progression.fishingAlbum === 'object') {
    const migratedAlbum: Record<string, FishAlbumEntry> = {};
    for (const [rawKey, entry] of Object.entries(data.progression.fishingAlbum)) {
      if (!entry) continue;
      const targetId = LEGACY_FISH_MIGRATION[rawKey] ?? rawKey;
      const existing = migratedAlbum[targetId];
      if (existing) {
        migratedAlbum[targetId] = {
          fishId: targetId,
          caughtCount: (existing.caughtCount ?? 0) + (entry.caughtCount ?? 0),
          maxLengthCm: Math.max(existing.maxLengthCm ?? 0, entry.maxLengthCm ?? 0),
        };
      } else {
        migratedAlbum[targetId] = {
          fishId: targetId,
          caughtCount: entry.caughtCount ?? 0,
          maxLengthCm: entry.maxLengthCm ?? 0,
        };
      }
    }
    data.progression.fishingAlbum = migratedAlbum;
  }

  // 4. Migrate any discovered NPC favorites referencing legacy fish/sprinklers
  if (
    data.progression?.discoveredNpcFavorites &&
    typeof data.progression.discoveredNpcFavorites === 'object'
  ) {
    for (const [npcId, favs] of Object.entries(data.progression.discoveredNpcFavorites)) {
      if (!Array.isArray(favs)) continue;
      const deduped = new Set<ItemId>();
      for (const rawId of favs) {
        const mapped = migrateLegacyItemId(rawId);
        if (mapped) deduped.add(mapped);
      }
      data.progression.discoveredNpcFavorites[npcId] = Array.from(deduped);
    }
  }

  // 5. Mandatory one-time Collectible Cards reset migration (all cards now earned via real events)
  const existingCardMigration =
    typeof data.cardsMigrationVersion === 'number'
      ? data.cardsMigrationVersion
      : typeof data.progression?.cardsMigrationVersion === 'number'
        ? data.progression.cardsMigrationVersion
        : 0;
  if (existingCardMigration < CARDS_MIGRATION_VERSION) {
    lastLoadTriggeredCardsReset = true;
    if (data.progression) {
      data.progression.unlockedCardIds = [];
      data.progression.eternalPactUnlocked = false;
      data.progression.crypt100CardsEventCompleted = false;
      data.progression.cardsMigrationVersion = CARDS_MIGRATION_VERSION;
    }
    data.cardsMigrationVersion = CARDS_MIGRATION_VERSION;
  }

  return data;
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
    return migrateLegacySaveData(parsed as SaveGameData);
  } catch {
    return null;
  }
}

export function exportSaveToJsonFile(data: SaveGameData, slot: SaveSlotId = 1): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `aventura_magica_fazenda_slot${slot}_d${data.time.day}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
