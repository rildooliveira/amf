import type { Language, Rect } from './config';
import { WORLD } from './config';
import type { FarmingSystem, ItemId } from './farming';
import type { GameMap } from './map';

export type PlaceableMachineKind =
  | 'ore_furnace'
  | 'cheese_jam_press'
  | 'mead_barrel'
  | 'station_mill'
  | 'station_oven'
  | 'station_alchemy'
  | 'station_furnace'
  | 'campfire';

export type MossGolemTask = 'water' | 'harvest' | 'collect_animals';

export interface MachineCraftRecipe {
  id: string;
  outputItemId: ItemId;
  ingredients: Array<{ itemId: ItemId; quantity: number }>;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
}

export interface MachineProcessRecipe {
  id: string;
  machineKind: PlaceableMachineKind;
  outputItemId: ItemId;
  outputQuantity: number;
  ingredients: Array<{ itemId: ItemId; quantity: number }>;
  durationMinutes: number;
  names: Record<Language, string>;
}

export interface PlacedFarmMachine {
  id: string;
  kind: PlaceableMachineKind;
  col: number;
  row: number;
  status: 'idle' | 'processing' | 'ready';
  recipeId: string | null;
  outputItemId: ItemId | null;
  outputQuantity: number;
  elapsedMinutes: number;
  totalMinutes: number;
  /** Outdoor campfires burn when lit===true and extinguish in rain (lit===false) */
  lit?: boolean;
}

export interface SavedPlacedMachine {
  id: string;
  kind: PlaceableMachineKind;
  col: number;
  row: number;
  status: 'idle' | 'processing' | 'ready';
  recipeId: string | null;
  outputItemId: ItemId | null;
  outputQuantity: number;
  elapsedMinutes: number;
  totalMinutes: number;
  lit?: boolean;
}

export interface MossGolemEntity {
  id: string;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 0=south, 1=west, 2=east, 3=north (4x4 spritesheet) */
  facingDir: 0 | 1 | 2 | 3;
  animTime: number;
  isMoving: boolean;
  task: MossGolemTask;
  workCooldown: number;
  wanderTimer: number;
  wanderAngle: number;
  targetX: number | null;
  targetY: number | null;
  particleTimer: number;
  itemsProcessedToday: number;
}

export interface SavedMossGolem {
  id: string;
  name: string;
  x: number;
  y: number;
  task: MossGolemTask;
}

export const MAX_MOSS_GOLEMS = 2;

export const MOSS_GOLEM_AWAKEN_COST: ReadonlyArray<{ itemId: ItemId; quantity: number }> = [
  { itemId: 'emerald_crystal', quantity: 3 },
  { itemId: 'wood', quantity: 10 },
  { itemId: 'stone', quantity: 10 },
];

/**
 * 4 Craftable Automation & Artisan Machines available in the Inventory Crafting Tab.
 */
export const MACHINE_CRAFT_RECIPES: readonly MachineCraftRecipe[] = [
  {
    id: 'craft_machine_campfire',
    outputItemId: 'machine_campfire',
    ingredients: [
      { itemId: 'wood', quantity: 10 },
      { itemId: 'stone', quantity: 8 },
    ],
    names: {
      'pt-BR': 'Fogueira de Acampamento',
      en: 'Outdoor Campfire',
    },
    descriptions: {
      'pt-BR': 'Cozinhe ao ar livre e ilumine a Fazenda à noite! Apaga automaticamente na chuva.',
      en: 'Cook outdoors and light up your Farm at night! Extinguishes automatically in rain.',
    },
  },
  {
    id: 'craft_machine_stone_mill',
    outputItemId: 'machine_stone_mill',
    ingredients: [
      { itemId: 'stone', quantity: 16 },
      { itemId: 'wood', quantity: 10 },
    ],
    names: {
      'pt-BR': 'Moinho de Pedra',
      en: 'Stone Mill',
    },
    descriptions: {
      'pt-BR': 'Estação móvel para moer Trigo Dourado em Farinha. Posicione e mova onde quiser na Fazenda!',
      en: 'Movable station to mill Golden Wheat into Flour. Place and relocate anywhere on your Farm!',
    },
  },
  {
    id: 'craft_machine_rustic_oven',
    outputItemId: 'machine_rustic_oven',
    ingredients: [
      { itemId: 'stone', quantity: 20 },
      { itemId: 'wood', quantity: 12 },
      { itemId: 'copper_ore', quantity: 3 },
    ],
    names: {
      'pt-BR': 'Forno Rústico',
      en: 'Rustic Oven',
    },
    descriptions: {
      'pt-BR': 'Estação móvel para assar Pão da Clara, Geleias, Queijos e Maionese. Pode ser movida depois!',
      en: 'Movable station to bake Clara Bread, Jams, Cheese, and Mayo. Relocatable anytime!',
    },
  },
  {
    id: 'craft_machine_alchemy_bench',
    outputItemId: 'machine_alchemy_bench',
    ingredients: [
      { itemId: 'wood', quantity: 16 },
      { itemId: 'stone', quantity: 10 },
      { itemId: 'copper_ore', quantity: 3 },
    ],
    names: {
      'pt-BR': 'Bancada de Alquimia',
      en: 'Alchemy Bench',
    },
    descriptions: {
      'pt-BR': 'Estação móvel para fabricar Biofertilizantes e compostos da Fazenda. Pode ser recolhida!',
      en: 'Movable station for Bio-Fertilizer and Farm blends. Pick up and relocate anytime!',
    },
  },
  {
    id: 'craft_machine_smelting_furnace',
    outputItemId: 'machine_smelting_furnace',
    ingredients: [
      { itemId: 'stone', quantity: 22 },
      { itemId: 'copper_ore', quantity: 5 },
    ],
    names: {
      'pt-BR': 'Fornalha de Fundição',
      en: 'Smelting Furnace',
    },
    descriptions: {
      'pt-BR': 'Estação móvel para fundir minérios em barras de Cobre, Ferro, Ouro e Cristal. Recolhível!',
      en: 'Movable station to smelt ore into Copper, Iron, Gold, and Crystal bars. Relocatable!',
    },
  },
  {
    id: 'craft_machine_ore_furnace',
    outputItemId: 'machine_ore_furnace',
    ingredients: [
      { itemId: 'stone', quantity: 8 },
      { itemId: 'copper_ore', quantity: 4 },
    ],
    names: {
      'pt-BR': 'Fornalha de Minérios',
      en: 'Ore Furnace',
    },
    descriptions: {
      'pt-BR': 'Funde 3 Minérios (Cobre/Ferro/Ouro/Cristal) + 1 Madeira em Barra de Metal.',
      en: 'Smelts 3 Ores (Copper/Iron/Gold/Crystal) + 1 Wood into a Metal Bar.',
    },
  },
  {
    id: 'craft_machine_auto_sprinkler',
    outputItemId: 'machine_auto_sprinkler',
    ingredients: [
      { itemId: 'bar_copper', quantity: 1 },
      { itemId: 'bar_iron', quantity: 1 },
      { itemId: 'stone', quantity: 2 },
    ],
    names: {
      'pt-BR': 'Aspersor Automático',
      en: 'Automatic Sprinkler',
    },
    descriptions: {
      'pt-BR': 'Rega automaticamente os 8 tiles ao redor (grade 3×3) toda manhã ao amanhecer!',
      en: 'Automatically waters all 8 surrounding tiles (3×3 grid) every morning at dawn!',
    },
  },
  {
    id: 'craft_machine_cheese_jam_press',
    outputItemId: 'machine_cheese_jam_press',
    ingredients: [
      { itemId: 'wood', quantity: 6 },
      { itemId: 'bar_iron', quantity: 2 },
      { itemId: 'stone', quantity: 4 },
    ],
    names: {
      'pt-BR': 'Prensa de Queijo e Geleia',
      en: 'Cheese & Jam Press',
    },
    descriptions: {
      'pt-BR': 'Transforma Leite em Queijo Artesanal ou Frutas em Geleia Artesanal (2,5× valor base!).',
      en: 'Turns Milk into Artisan Cheese or Fruits into Artisan Jam (2.5× base value!).',
    },
  },
  {
    id: 'craft_machine_mead_barrel',
    outputItemId: 'machine_mead_barrel',
    ingredients: [
      { itemId: 'wood', quantity: 8 },
      { itemId: 'bar_copper', quantity: 1 },
      { itemId: 'bar_iron', quantity: 1 },
    ],
    names: {
      'pt-BR': 'Barril de Hidromel',
      en: 'Mead Barrel',
    },
    descriptions: {
      'pt-BR': 'Fermenta Mel, Frutas ou Pinhas em Hidromel Real de altíssimo valor e ótimo presente.',
      en: 'Ferments Honey, Fruits, or Pinecones into prized Royal Mead and cherished gifts.',
    },
  },
];

export const MACHINE_PROCESS_RECIPES: readonly MachineProcessRecipe[] = [
  // Ore Furnace
  {
    id: 'proc_furnace_copper',
    machineKind: 'ore_furnace',
    outputItemId: 'bar_copper',
    outputQuantity: 1,
    ingredients: [
      { itemId: 'copper_ore', quantity: 3 },
      { itemId: 'wood', quantity: 1 },
    ],
    durationMinutes: 90,
    names: { 'pt-BR': 'Barra de Cobre', en: 'Copper Bar' },
  },
  {
    id: 'proc_furnace_iron',
    machineKind: 'ore_furnace',
    outputItemId: 'bar_iron',
    outputQuantity: 1,
    ingredients: [
      { itemId: 'iron_ore', quantity: 3 },
      { itemId: 'wood', quantity: 1 },
    ],
    durationMinutes: 120,
    names: { 'pt-BR': 'Barra de Ferro', en: 'Iron Bar' },
  },
  {
    id: 'proc_furnace_gold',
    machineKind: 'ore_furnace',
    outputItemId: 'bar_gold',
    outputQuantity: 1,
    ingredients: [
      { itemId: 'gold_ore', quantity: 3 },
      { itemId: 'wood', quantity: 1 },
    ],
    durationMinutes: 150,
    names: { 'pt-BR': 'Barra de Ouro', en: 'Gold Bar' },
  },
  {
    id: 'proc_furnace_crystal',
    machineKind: 'ore_furnace',
    outputItemId: 'bar_crystal',
    outputQuantity: 1,
    ingredients: [
      { itemId: 'emerald_crystal', quantity: 3 },
      { itemId: 'wood', quantity: 1 },
    ],
    durationMinutes: 180,
    names: { 'pt-BR': 'Barra de Cristal da Bruma', en: 'Mist Crystal Bar' },
  },
  // Cheese & Jam Press
  {
    id: 'proc_press_cheese_cow',
    machineKind: 'cheese_jam_press',
    outputItemId: 'proc_artisan_cheese',
    outputQuantity: 1,
    ingredients: [{ itemId: 'animal_milk', quantity: 1 }],
    durationMinutes: 120,
    names: { 'pt-BR': 'Queijo Artesanal (Vaca)', en: 'Artisan Cheese (Cow)' },
  },
  {
    id: 'proc_press_cheese_goat',
    machineKind: 'cheese_jam_press',
    outputItemId: 'proc_artisan_cheese',
    outputQuantity: 1,
    ingredients: [{ itemId: 'animal_goat_milk', quantity: 1 }],
    durationMinutes: 120,
    names: { 'pt-BR': 'Queijo Artesanal (Cabra)', en: 'Artisan Cheese (Goat)' },
  },
  {
    id: 'proc_press_jam_berries',
    machineKind: 'cheese_jam_press',
    outputItemId: 'food_artisan_jam',
    outputQuantity: 1,
    ingredients: [{ itemId: 'forage_wild_berries', quantity: 2 }],
    durationMinutes: 120,
    names: { 'pt-BR': 'Geleia Artesanal (Frutas)', en: 'Artisan Jam (Berries)' },
  },
  {
    id: 'proc_press_jam_apples',
    machineKind: 'cheese_jam_press',
    outputItemId: 'food_artisan_jam',
    outputQuantity: 1,
    ingredients: [{ itemId: 'forage_apple', quantity: 2 }],
    durationMinutes: 120,
    names: { 'pt-BR': 'Geleia Artesanal (Maçã)', en: 'Artisan Jam (Apples)' },
  },
  {
    id: 'proc_press_jam_strawberry',
    machineKind: 'cheese_jam_press',
    outputItemId: 'food_strawberry_jam',
    outputQuantity: 1,
    ingredients: [{ itemId: 'crop_wall_strawberry', quantity: 2 }],
    durationMinutes: 150,
    names: { 'pt-BR': 'Compota de Morango', en: 'Wall-Strawberry Jam' },
  },
  // Mead Barrel
  {
    id: 'proc_mead_honey',
    machineKind: 'mead_barrel',
    outputItemId: 'food_royal_mead',
    outputQuantity: 1,
    ingredients: [{ itemId: 'honey_wild', quantity: 1 }],
    durationMinutes: 180,
    names: { 'pt-BR': 'Hidromel Real (Mel)', en: 'Royal Mead (Honey)' },
  },
  {
    id: 'proc_mead_mist_honey',
    machineKind: 'mead_barrel',
    outputItemId: 'food_royal_mead',
    outputQuantity: 2,
    ingredients: [{ itemId: 'honey_mist', quantity: 1 }],
    durationMinutes: 180,
    names: { 'pt-BR': 'Hidromel Real ×2 (Mel Mágico)', en: 'Royal Mead ×2 (Mist Honey)' },
  },
  {
    id: 'proc_mead_berries',
    machineKind: 'mead_barrel',
    outputItemId: 'food_royal_mead',
    outputQuantity: 1,
    ingredients: [{ itemId: 'forage_wild_berries', quantity: 3 }],
    durationMinutes: 180,
    names: { 'pt-BR': 'Hidromel Real (Frutas)', en: 'Royal Mead (Berries)' },
  },
  {
    id: 'proc_mead_apples',
    machineKind: 'mead_barrel',
    outputItemId: 'food_royal_mead',
    outputQuantity: 1,
    ingredients: [{ itemId: 'forage_apple', quantity: 3 }],
    durationMinutes: 180,
    names: { 'pt-BR': 'Hidromel Real (Maçãs)', en: 'Royal Mead (Apples)' },
  },
  {
    id: 'proc_mead_pinecone',
    machineKind: 'mead_barrel',
    outputItemId: 'food_royal_mead',
    outputQuantity: 1,
    ingredients: [{ itemId: 'forage_pinecone', quantity: 3 }],
    durationMinutes: 180,
    names: { 'pt-BR': 'Hidromel Real (Pinhas)', en: 'Royal Mead (Pinecones)' },
  },
];

export function getRecipesForMachineKind(kind: PlaceableMachineKind): MachineProcessRecipe[] {
  return MACHINE_PROCESS_RECIPES.filter((r) => r.machineKind === kind);
}

export function getMachineKindTitle(kind: PlaceableMachineKind, lang: Language): string {
  switch (kind) {
    case 'ore_furnace':
      return lang === 'pt-BR' ? 'Fornalha de Minérios' : 'Ore Furnace';
    case 'cheese_jam_press':
      return lang === 'pt-BR' ? 'Prensa de Queijo e Geleia' : 'Cheese & Jam Press';
    case 'mead_barrel':
      return lang === 'pt-BR' ? 'Barril de Hidromel' : 'Mead Barrel';
    case 'station_mill':
      return lang === 'pt-BR' ? 'Moinho de Pedra' : 'Stone Mill';
    case 'station_oven':
      return lang === 'pt-BR' ? 'Forno Rústico' : 'Rustic Oven';
    case 'station_alchemy':
      return lang === 'pt-BR' ? 'Bancada de Alquimia' : 'Alchemy Bench';
    case 'station_furnace':
      return lang === 'pt-BR' ? 'Fornalha de Fundição' : 'Smelting Furnace';
    case 'campfire':
      return lang === 'pt-BR' ? 'Fogueira' : 'Campfire';
  }
}

export function getItemIdForMachineKind(kind: PlaceableMachineKind): ItemId {
  switch (kind) {
    case 'ore_furnace':
      return 'machine_ore_furnace';
    case 'cheese_jam_press':
      return 'machine_cheese_jam_press';
    case 'mead_barrel':
      return 'machine_mead_barrel';
    case 'station_mill':
      return 'machine_stone_mill';
    case 'station_oven':
      return 'machine_rustic_oven';
    case 'station_alchemy':
      return 'machine_alchemy_bench';
    case 'station_furnace':
      return 'machine_smelting_furnace';
    case 'campfire':
      return 'machine_campfire';
  }
}

export function getMachineKindForItemId(itemId: ItemId): PlaceableMachineKind | null {
  switch (itemId) {
    case 'machine_ore_furnace':
      return 'ore_furnace';
    case 'machine_cheese_jam_press':
      return 'cheese_jam_press';
    case 'machine_mead_barrel':
      return 'mead_barrel';
    case 'machine_stone_mill':
      return 'station_mill';
    case 'machine_rustic_oven':
      return 'station_oven';
    case 'machine_alchemy_bench':
      return 'station_alchemy';
    case 'machine_smelting_furnace':
      return 'station_furnace';
    case 'machine_campfire':
      return 'campfire';
    default:
      return null;
  }
}

export function getCraftingStationIdForMachineKind(
  kind: PlaceableMachineKind
): 'mill' | 'oven' | 'alchemy' | 'furnace' | null {
  if (kind === 'station_mill') return 'mill';
  if (kind === 'station_oven') return 'oven';
  if (kind === 'station_alchemy') return 'alchemy';
  if (kind === 'station_furnace') return 'furnace';
  return null;
}

export interface GolemTickResult {
  wateredTiles: Array<{ x: number; y: number }>;
  harvestedItems: Array<{ itemId: ItemId; qty: number; x: number; y: number }>;
  collectedAnimalItems: Array<{ itemId: ItemId; qty: number; x: number; y: number }>;
  leafTrails: Array<{ x: number; y: number }>;
}

/**
 * Manages player-placed Farm Automation Machines (with physical collision, live progress,
 * animated embers/steam) and up to 2 autonomous Moss Golem farm helpers awakened at
 * Witch Vespera's Hut.
 */
export class FarmAutomationSystem {
  public machines: PlacedFarmMachine[] = [];
  public golems: MossGolemEntity[] = [];
  private nextMachineSeq = 1;
  private nextGolemSeq = 1;

  public reset(): void {
    this.machines = [];
    this.golems = [];
    this.nextMachineSeq = 1;
    this.nextGolemSeq = 1;
  }

  public getMachineCollider(m: PlacedFarmMachine): Rect {
    const T = WORLD.TILE_SIZE;
    return {
      x: m.col * T + 3,
      y: m.row * T + 6,
      w: T - 6,
      h: T - 8,
    };
  }

  public getMachineColliders(): Rect[] {
    return this.machines.map((m) => this.getMachineCollider(m));
  }

  public getMachineAtTile(col: number, row: number): PlacedFarmMachine | null {
    return this.machines.find((m) => m.col === col && m.row === row) ?? null;
  }

  public getNearestMachine(px: number, py: number, maxDist = 52): PlacedFarmMachine | null {
    const T = WORLD.TILE_SIZE;
    let best: PlacedFarmMachine | null = null;
    let bestD = maxDist;
    for (const m of this.machines) {
      const mx = m.col * T + T * 0.5;
      const my = m.row * T + T * 0.5;
      const d = Math.hypot(mx - px, my - py);
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    }
    return best;
  }

  public placeMachine(
    kind: PlaceableMachineKind,
    col: number,
    row: number,
    farmMap: GameMap,
    farming: FarmingSystem,
    isRaining = false
  ): PlacedFarmMachine | null {
    if (this.getMachineAtTile(col, row)) return null;
    if (col < 1 || row < 1 || col >= farmMap.cols - 1 || row >= farmMap.rows - 1) return null;
    // Allow placing on any unobstructed walkable ground tile on the farm (grass, soil, dirt, cobblestone)
    const T = WORLD.TILE_SIZE;
    const tile = farmMap.tiles[row]?.[col];
    if (tile === undefined || tile === 5 || tile === 6) return null; // Water or WoodBridge
    const probe: Rect = { x: col * T + 4, y: row * T + 4, w: T - 8, h: T - 8 };
    const blockedByCollider = farmMap.colliders.some(
      (c) =>
        probe.x < c.x + c.w &&
        probe.x + probe.w > c.x &&
        probe.y < c.y + c.h &&
        probe.y + probe.h > c.y
    );
    if (blockedByCollider) return null;
    // Prevent placing on an existing sprinkler
    if (farming.sprinklers.some((s) => s.col === col && s.row === row)) return null;
    // Prevent placing directly on a planted crop
    const plot = farming.getPlot(col, row);
    if (plot?.crop) return null;

    const machine: PlacedFarmMachine = {
      id: `pm-${this.nextMachineSeq++}-${col}-${row}`,
      kind,
      col,
      row,
      status: 'idle',
      recipeId: null,
      outputItemId: null,
      outputQuantity: 0,
      elapsedMinutes: 0,
      totalMinutes: 0,
      ...(kind === 'campfire' ? { lit: !isRaining } : {}),
    };
    this.machines.push(machine);
    return machine;
  }

  public pickupMachine(
    machineId: string,
    farming: FarmingSystem
  ): { pickedUp: boolean; inventoryFull: boolean; busy: boolean; kind?: PlaceableMachineKind } {
    const idx = this.machines.findIndex((m) => m.id === machineId);
    if (idx < 0) return { pickedUp: false, inventoryFull: false, busy: false };
    const m = this.machines[idx];
    if (m.status === 'processing' || m.status === 'ready') {
      return { pickedUp: false, inventoryFull: false, busy: true, kind: m.kind };
    }
    const itemId = getItemIdForMachineKind(m.kind);
    const added = farming.addItemToInventory(itemId, 1);
    if (!added) {
      return { pickedUp: false, inventoryFull: true, busy: false, kind: m.kind };
    }
    this.machines.splice(idx, 1);
    return { pickedUp: true, inventoryFull: false, busy: false, kind: m.kind };
  }

  public extinguishCampfiresForRain(): number {
    let count = 0;
    for (const m of this.machines) {
      if (m.kind === 'campfire' && m.lit !== false) {
        m.lit = false;
        count++;
      }
    }
    return count;
  }

  public relightCampfire(machineId: string): boolean {
    const m = this.machines.find((item) => item.id === machineId && item.kind === 'campfire');
    if (!m) return false;
    m.lit = true;
    return true;
  }

  public startMachineRecipe(
    machineId: string,
    recipeId: string,
    farming: FarmingSystem
  ): { started: boolean; reason?: 'busy' | 'missing' | 'invalid'; recipe?: MachineProcessRecipe } {
    const m = this.machines.find((item) => item.id === machineId);
    const rec = MACHINE_PROCESS_RECIPES.find((r) => r.id === recipeId);
    if (!m || !rec || rec.machineKind !== m.kind) return { started: false, reason: 'invalid' };
    if (m.status !== 'idle') return { started: false, reason: 'busy' };
    for (const ing of rec.ingredients) {
      if (farming.getItemCount(ing.itemId) < ing.quantity) {
        return { started: false, reason: 'missing' };
      }
    }
    for (const ing of rec.ingredients) {
      farming.consumeItemsById(ing.itemId, ing.quantity);
    }
    m.status = 'processing';
    m.recipeId = rec.id;
    m.outputItemId = rec.outputItemId;
    m.outputQuantity = rec.outputQuantity;
    m.elapsedMinutes = 0;
    m.totalMinutes = rec.durationMinutes;
    return { started: true, recipe: rec };
  }

  public collectMachine(
    machineId: string,
    farming: FarmingSystem
  ): { collected: boolean; inventoryFull: boolean; itemId?: ItemId; qty: number } {
    const m = this.machines.find((item) => item.id === machineId);
    if (!m || m.status !== 'ready' || !m.outputItemId) {
      return { collected: false, inventoryFull: false, qty: 0 };
    }
    const added = farming.addItemToInventory(m.outputItemId, m.outputQuantity);
    if (!added) {
      return { collected: false, inventoryFull: true, itemId: m.outputItemId, qty: 0 };
    }
    const itemId = m.outputItemId;
    const qty = m.outputQuantity;
    m.status = 'idle';
    m.recipeId = null;
    m.outputItemId = null;
    m.outputQuantity = 0;
    m.elapsedMinutes = 0;
    m.totalMinutes = 0;
    return { collected: true, inventoryFull: false, itemId, qty };
  }

  public advanceMinutes(deltaMinutes: number): PlacedFarmMachine[] {
    if (deltaMinutes <= 0) return [];
    const newlyReady: PlacedFarmMachine[] = [];
    for (const m of this.machines) {
      if (m.status !== 'processing') continue;
      m.elapsedMinutes = Math.min(m.totalMinutes, m.elapsedMinutes + deltaMinutes);
      if (m.elapsedMinutes >= m.totalMinutes) {
        m.status = 'ready';
        newlyReady.push(m);
      }
    }
    return newlyReady;
  }

  public completeAllOvernight(): void {
    for (const m of this.machines) {
      if (m.status === 'processing') {
        m.elapsedMinutes = m.totalMinutes;
        m.status = 'ready';
      }
    }
    for (const g of this.golems) {
      g.itemsProcessedToday = 0;
    }
  }

  // ===================== MOSS GOLEM FARM HELPERS =====================

  public canAwakenGolem(farming: FarmingSystem): { ok: boolean; reason?: 'max' | 'missing' } {
    if (this.golems.length >= MAX_MOSS_GOLEMS) {
      return { ok: false, reason: 'max' };
    }
    for (const req of MOSS_GOLEM_AWAKEN_COST) {
      if (farming.getItemCount(req.itemId) < req.quantity) {
        return { ok: false, reason: 'missing' };
      }
    }
    return { ok: true };
  }

  public awakenGolem(farming: FarmingSystem, lang: Language): MossGolemEntity | null {
    const check = this.canAwakenGolem(farming);
    if (!check.ok) return null;
    for (const req of MOSS_GOLEM_AWAKEN_COST) {
      farming.consumeItemsById(req.itemId, req.quantity);
    }
    const idx = this.golems.length;
    const T = WORLD.TILE_SIZE;
    const defaultTask: MossGolemTask = idx === 0 ? 'water' : 'harvest';
    const golem: MossGolemEntity = {
      id: `golem-${this.nextGolemSeq++}`,
      name:
        idx === 0
          ? lang === 'pt-BR'
            ? 'Musgo I'
            : 'Moss I'
          : lang === 'pt-BR'
          ? 'Musgo II'
          : 'Moss II',
      x: (11 + idx * 3) * T,
      y: 12 * T,
      vx: 0,
      vy: 0,
      facingDir: 0,
      animTime: idx * 1.4,
      isMoving: false,
      task: defaultTask,
      workCooldown: 0.8,
      wanderTimer: 1.5,
      wanderAngle: idx * Math.PI,
      targetX: null,
      targetY: null,
      particleTimer: 0,
      itemsProcessedToday: 0,
    };
    this.golems.push(golem);
    return golem;
  }

  public setGolemTask(golemId: string, task: MossGolemTask): boolean {
    const g = this.golems.find((item) => item.id === golemId);
    if (!g) return false;
    g.task = task;
    g.targetX = null;
    g.targetY = null;
    g.workCooldown = 0.25;
    return true;
  }

  public getNearestGolem(px: number, py: number, maxDist = 54): MossGolemEntity | null {
    let best: MossGolemEntity | null = null;
    let bestD = maxDist;
    for (const g of this.golems) {
      const d = Math.hypot(g.x - px, g.y - py);
      if (d < bestD) {
        bestD = d;
        best = g;
      }
    }
    return best;
  }

  /**
   * Smoothly updates active Moss Golems on the Farm with obstacle avoidance, 4x4 animation,
   * leaf/firefly trails, and automatic execution of their assigned daily task.
   */
  public updateGolems(
    dt: number,
    farmMap: GameMap,
    farming: FarmingSystem,
    depositItem: (itemId: ItemId, qty: number) => boolean
  ): GolemTickResult {
    const result: GolemTickResult = {
      wateredTiles: [],
      harvestedItems: [],
      collectedAnimalItems: [],
      leafTrails: [],
    };
    if (this.golems.length === 0) return result;

    const T = WORLD.TILE_SIZE;
    const speed = 56;
    const allColliders = [...farmMap.colliders, ...this.getMachineColliders()];

    const isBlocked = (nx: number, ny: number): boolean => {
      if (nx < 3 * T || nx > farmMap.width - 3 * T || ny < 4 * T || ny > farmMap.height - 3 * T) {
        return true;
      }
      const box = { x: nx - 9, y: ny - 7, w: 18, h: 14 };
      for (const c of allColliders) {
        if (
          box.x < c.x + c.w &&
          box.x + box.w > c.x &&
          box.y < c.y + c.h &&
          box.y + box.h > c.y
        ) {
          return true;
        }
      }
      return false;
    };

    for (const g of this.golems) {
      if (g.workCooldown > 0) g.workCooldown = Math.max(0, g.workCooldown - dt);

      // 1. Find nearest task objective for this Golem
      let goalX: number | null = null;
      let goalY: number | null = null;
      let workAction: (() => void) | null = null;

      if (g.task === 'water') {
        let bestDist = Infinity;
        let bestPlotKey: string | null = null;
        farming.plots.forEach((plot, key) => {
          if (!plot.tilled || plot.watered) return;
          const tx = plot.col * T + T * 0.5;
          const ty = plot.row * T + T * 0.5;
          const d = Math.hypot(tx - g.x, ty - g.y);
          if (d < bestDist) {
            bestDist = d;
            bestPlotKey = key;
            goalX = tx;
            goalY = ty;
          }
        });
        if (bestPlotKey !== null) {
          const targetKey = bestPlotKey;
          workAction = () => {
            const p = farming.plots.get(targetKey);
            if (p && p.tilled && !p.watered) {
              p.watered = true;
              g.itemsProcessedToday += 1;
              result.wateredTiles.push({ x: p.col * T + T * 0.5, y: p.row * T + T * 0.5 });
            }
          };
        }
      } else if (g.task === 'harvest') {
        let bestDist = Infinity;
        let bestCol = -1;
        let bestRow = -1;
        farming.plots.forEach((plot) => {
          if (!plot.crop || plot.crop.stage < 4) return;
          const tx = plot.col * T + T * 0.5;
          const ty = plot.row * T + T * 0.5;
          const d = Math.hypot(tx - g.x, ty - g.y);
          if (d < bestDist) {
            bestDist = d;
            bestCol = plot.col;
            bestRow = plot.row;
            goalX = tx;
            goalY = ty;
          }
        });
        if (bestCol >= 0) {
          const c = bestCol;
          const r = bestRow;
          workAction = () => {
            const res = farming.harvestMatureCropAtTile(c, r, true);
            if (res && res.harvested && res.cropItemId) {
              const deposited = depositItem(res.cropItemId, res.quantity);
              if (deposited) {
                g.itemsProcessedToday += res.quantity;
                result.harvestedItems.push({
                  itemId: res.cropItemId,
                  qty: res.quantity,
                  x: c * T + T * 0.5,
                  y: r * T + T * 0.5,
                });
              }
            }
          };
        }
      } else if (g.task === 'collect_animals') {
        let bestDist = Infinity;
        let bestAnimalId: string | null = null;
        for (const a of farmMap.animals) {
          if (a.collectedToday || !a.produceItemId) continue;
          const d = Math.hypot(a.x - g.x, a.y - g.y);
          if (d < bestDist) {
            bestDist = d;
            bestAnimalId = a.id;
            goalX = a.x;
            goalY = a.y;
          }
        }
        if (bestAnimalId !== null) {
          const aid = bestAnimalId;
          workAction = () => {
            const animal = farmMap.animals.find((a) => a.id === aid);
            if (animal && !animal.collectedToday && animal.produceItemId) {
              const itemId = animal.produceItemId;
              const deposited = depositItem(itemId, 1);
              if (deposited) {
                animal.collectedToday = true;
                g.itemsProcessedToday += 1;
                result.collectedAnimalItems.push({
                  itemId,
                  qty: 1,
                  x: animal.x,
                  y: animal.y,
                });
              }
            }
          };
        }
      }

      // 2. Steer toward objective or gently patrol the Farm clearing
      let desiredVx = 0;
      let desiredVy = 0;

      if (goalX !== null && goalY !== null) {
        g.targetX = goalX;
        g.targetY = goalY;
        const dx = goalX - g.x;
        const dy = goalY - g.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 26) {
          if (g.workCooldown <= 0 && workAction) {
            workAction();
            g.workCooldown = 0.85;
          }
        } else {
          desiredVx = (dx / dist) * speed;
          desiredVy = (dy / dist) * speed;
        }
      } else {
        g.targetX = null;
        g.targetY = null;
        g.wanderTimer -= dt;
        if (g.wanderTimer <= 0) {
          g.wanderTimer = 2.2 + Math.random() * 2.5;
          g.wanderAngle = Math.random() * Math.PI * 2;
        }
        if (g.wanderTimer > 0.9) {
          desiredVx = Math.cos(g.wanderAngle) * (speed * 0.42);
          desiredVy = Math.sin(g.wanderAngle) * (speed * 0.42);
        }
      }

      // Smooth obstacle avoidance (slide along X or Y, or rotate steering angle)
      const stepX = desiredVx * dt;
      const stepY = desiredVy * dt;
      let movedX = 0;
      let movedY = 0;

      if (Math.abs(stepX) > 0.01 || Math.abs(stepY) > 0.01) {
        if (!isBlocked(g.x + stepX, g.y + stepY)) {
          movedX = stepX;
          movedY = stepY;
        } else if (!isBlocked(g.x + stepX, g.y)) {
          movedX = stepX;
        } else if (!isBlocked(g.x, g.y + stepY)) {
          movedY = stepY;
        } else {
          // Gentle perpendicular nudge to get around fences/trees/machines
          const perpX = -desiredVy * dt;
          const perpY = desiredVx * dt;
          if (!isBlocked(g.x + perpX, g.y + perpY)) {
            movedX = perpX;
            movedY = perpY;
          } else {
            g.wanderAngle += Math.PI * 0.65;
          }
        }
      }

      g.x += movedX;
      g.y += movedY;
      g.vx = dt > 0 ? movedX / dt : 0;
      g.vy = dt > 0 ? movedY / dt : 0;
      g.isMoving = Math.hypot(g.vx, g.vy) > 4;

      if (g.isMoving) {
        g.animTime += dt * 5.8;
        if (Math.abs(g.vx) >= Math.abs(g.vy)) {
          g.facingDir = g.vx < 0 ? 1 : 2;
        } else {
          g.facingDir = g.vy < 0 ? 3 : 0;
        }
        g.particleTimer += dt;
        if (g.particleTimer >= 0.34) {
          g.particleTimer = 0;
          result.leafTrails.push({ x: g.x, y: g.y + 4 });
        }
      } else {
        g.animTime += dt * 1.4;
      }
    }

    return result;
  }

  public exportMachines(): SavedPlacedMachine[] {
    return this.machines.map((m) => ({ ...m }));
  }

  public restoreMachines(saved: SavedPlacedMachine[] | undefined): void {
    this.machines = [];
    if (!Array.isArray(saved)) return;
    const validKinds = new Set<PlaceableMachineKind>([
      'ore_furnace',
      'cheese_jam_press',
      'mead_barrel',
      'station_mill',
      'station_oven',
      'station_alchemy',
      'station_furnace',
      'campfire',
    ]);
    for (const m of saved) {
      if (!validKinds.has(m.kind)) {
        continue;
      }
      this.machines.push({
        id: m.id || `pm-${this.nextMachineSeq++}`,
        kind: m.kind,
        col: m.col,
        row: m.row,
        status: m.status ?? 'idle',
        recipeId: m.recipeId ?? null,
        outputItemId: m.outputItemId ?? null,
        outputQuantity: m.outputQuantity ?? 1,
        elapsedMinutes: m.elapsedMinutes ?? 0,
        totalMinutes: m.totalMinutes ?? 0,
        ...(m.kind === 'campfire' ? { lit: m.lit !== false } : {}),
      });
    }
  }

  public exportGolems(): SavedMossGolem[] {
    return this.golems.map((g) => ({
      id: g.id,
      name: g.name,
      x: Math.round(g.x),
      y: Math.round(g.y),
      task: g.task,
    }));
  }

  public restoreGolems(saved: SavedMossGolem[] | undefined): void {
    this.golems = [];
    if (!Array.isArray(saved)) return;
    for (const s of saved.slice(0, MAX_MOSS_GOLEMS)) {
      this.golems.push({
        id: s.id || `golem-${this.nextGolemSeq++}`,
        name: s.name || 'Musgo',
        x: s.x,
        y: s.y,
        vx: 0,
        vy: 0,
        facingDir: 0,
        animTime: 0,
        isMoving: false,
        task: s.task === 'harvest' || s.task === 'collect_animals' ? s.task : 'water',
        workCooldown: 0.6,
        wanderTimer: 1.5,
        wanderAngle: 0,
        targetX: null,
        targetY: null,
        particleTimer: 0,
        itemsProcessedToday: 0,
      });
    }
  }
}
