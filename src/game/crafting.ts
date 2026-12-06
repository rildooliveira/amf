import {
  CraftingRecipeDef,
  CraftingStationId,
  ECONOMY_DATA,
  getRecipeById,
} from '../data/economy';
import type { CraftingStationSnapshot } from './config';
import type { FarmingSystem, ItemId } from './farming';

export interface CraftingStartResult {
  started: boolean;
  reason?: 'busy' | 'missing_ingredients' | 'invalid_recipe';
  recipe?: CraftingRecipeDef;
}

export interface CraftingCollectResult {
  collected: boolean;
  inventoryFull: boolean;
  itemId?: ItemId;
  quantity: number;
}

interface StationRuntimeState {
  stationId: CraftingStationId;
  status: 'idle' | 'processing' | 'ready';
  recipeId: string | null;
  outputItemId: ItemId | null;
  outputQuantity: number;
  elapsedMinutes: number;
  totalMinutes: number;
}

/**
 * Manages the 3 Cozy-Gothic crafting stations on Deep-Root Farm:
 * - Stone Mill (`mill`)
 * - Rustic Oven (`oven`)
 * - Alchemy & Compost Bench (`alchemy`)
 *
 * Advances smoothly with the in-game clock (even when visiting Cinzaverde Square)
 * and finishes all active jobs overnight when sleeping.
 */
export class CraftingSystem {
  private stations = new Map<CraftingStationId, StationRuntimeState>();

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.stations.clear();
    for (const def of ECONOMY_DATA.stations) {
      this.stations.set(def.id, {
        stationId: def.id,
        status: 'idle',
        recipeId: null,
        outputItemId: null,
        outputQuantity: 0,
        elapsedMinutes: 0,
        totalMinutes: 0,
      });
    }
  }

  public getStationSnapshot(stationId: CraftingStationId): CraftingStationSnapshot {
    const st = this.stations.get(stationId)!;
    const progress =
      st.status === 'ready'
        ? 1
        : st.status === 'processing' && st.totalMinutes > 0
        ? Math.min(1, st.elapsedMinutes / st.totalMinutes)
        : 0;

    return {
      stationId: st.stationId,
      status: st.status,
      recipeId: st.recipeId,
      outputItemId: st.outputItemId,
      elapsedMinutes: Math.floor(st.elapsedMinutes),
      totalMinutes: st.totalMinutes,
      progress,
    };
  }

  public getAllSnapshots(): CraftingStationSnapshot[] {
    return ECONOMY_DATA.stations.map((s) => this.getStationSnapshot(s.id));
  }

  public hasIngredients(recipe: CraftingRecipeDef, farming: FarmingSystem): boolean {
    for (const ing of recipe.ingredients) {
      if (farming.getItemCount(ing.itemId) < ing.quantity) {
        return false;
      }
    }
    return true;
  }

  public startRecipe(
    stationId: CraftingStationId,
    recipeId: string,
    farming: FarmingSystem
  ): CraftingStartResult {
    const st = this.stations.get(stationId);
    const recipe = getRecipeById(recipeId);
    if (!st || !recipe || recipe.stationId !== stationId) {
      return { started: false, reason: 'invalid_recipe' };
    }
    if (st.status !== 'idle') {
      return { started: false, reason: 'busy' };
    }
    if (!this.hasIngredients(recipe, farming)) {
      return { started: false, reason: 'missing_ingredients' };
    }

    for (const ing of recipe.ingredients) {
      farming.consumeItemsById(ing.itemId, ing.quantity);
    }

    st.status = 'processing';
    st.recipeId = recipe.id;
    st.outputItemId = recipe.outputItemId;
    st.outputQuantity = recipe.outputQuantity;
    st.elapsedMinutes = 0;
    st.totalMinutes = recipe.durationMinutes;

    return { started: true, recipe };
  }

  /**
   * Advances processing timers by `deltaGameMinutes`.
   * Returns list of stations that just became ready on this tick.
   */
  public advanceMinutes(deltaGameMinutes: number): CraftingStationId[] {
    if (deltaGameMinutes <= 0) return [];
    const newlyReady: CraftingStationId[] = [];

    this.stations.forEach((st) => {
      if (st.status !== 'processing') return;
      st.elapsedMinutes = Math.min(st.totalMinutes, st.elapsedMinutes + deltaGameMinutes);
      if (st.elapsedMinutes >= st.totalMinutes) {
        st.status = 'ready';
        newlyReady.push(st.stationId);
      }
    });

    return newlyReady;
  }

  /**
   * Called when sleeping overnight: all currently processing benches finish by 06:00.
   */
  public completeAllOvernight(): void {
    this.stations.forEach((st) => {
      if (st.status === 'processing') {
        st.elapsedMinutes = st.totalMinutes;
        st.status = 'ready';
      }
    });
  }

  public collectReady(
    stationId: CraftingStationId,
    farming: FarmingSystem
  ): CraftingCollectResult {
    const st = this.stations.get(stationId);
    if (!st || st.status !== 'ready' || !st.outputItemId) {
      return { collected: false, inventoryFull: false, quantity: 0 };
    }

    const added = farming.addItemToInventory(st.outputItemId, st.outputQuantity);
    if (!added) {
      return {
        collected: false,
        inventoryFull: true,
        itemId: st.outputItemId,
        quantity: 0,
      };
    }

    const itemId = st.outputItemId;
    const quantity = st.outputQuantity;

    st.status = 'idle';
    st.recipeId = null;
    st.outputItemId = null;
    st.outputQuantity = 0;
    st.elapsedMinutes = 0;
    st.totalMinutes = 0;

    return { collected: true, inventoryFull: false, itemId, quantity };
  }

  public exportState(): StationRuntimeState[] {
    return ECONOMY_DATA.stations.map((s) => ({ ...this.stations.get(s.id)! }));
  }

  public restoreState(saved: StationRuntimeState[]): void {
    this.reset();
    for (const st of saved) {
      if (!this.stations.has(st.stationId)) continue;
      this.stations.set(st.stationId, {
        stationId: st.stationId,
        status: st.status,
        recipeId: st.recipeId,
        outputItemId: st.outputItemId,
        outputQuantity: st.outputQuantity ?? 1,
        elapsedMinutes: st.elapsedMinutes ?? 0,
        totalMinutes: st.totalMinutes ?? 0,
      });
    }
  }
}
