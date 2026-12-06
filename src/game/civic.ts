import {
  CivicDecreeDef,
  CivicWorkDef,
  CivicWorkId,
  DecreeId,
  ECONOMY_DATA,
} from '../data/economy';
import type { FarmingSystem } from './farming';
import type { RelationshipSystem } from '../relationships';

export interface DecreeDeliverResult {
  delivered: boolean;
  reason?: 'already_completed' | 'missing_items' | 'invalid';
  decree?: CivicDecreeDef;
}

export interface CivicWorkBuildResult {
  built: boolean;
  reason?: 'already_built' | 'insufficient_resources' | 'invalid';
  work?: CivicWorkDef;
}

/**
 * Manages Cinzaverde's Civic Seals currency, Town Hall Decrees (municipal orders),
 * and Public Works reconstruction (Benefactor vs. Tycoon paths).
 */
export class CivicSystem {
  public civicSeals = 0;
  private completedDecrees = new Set<DecreeId>();
  private completedWorks = new Set<CivicWorkId>();

  public reset(): void {
    this.civicSeals = 0;
    this.completedDecrees.clear();
    this.completedWorks.clear();
  }

  public isDecreeCompleted(id: DecreeId): boolean {
    return this.completedDecrees.has(id);
  }

  public isWorkCompleted(id: CivicWorkId): boolean {
    return this.completedWorks.has(id);
  }

  public getCompletedDecreeIds(): DecreeId[] {
    return Array.from(this.completedDecrees);
  }

  public getCompletedWorkIds(): CivicWorkId[] {
    return Array.from(this.completedWorks);
  }

  /** Permanent Clara Shop discount (15% once Central Bakery Restoration is built) */
  public getShopDiscountRate(): number {
    let rate = 0;
    for (const work of ECONOMY_DATA.civicWorks) {
      if (this.completedWorks.has(work.id) && work.shopDiscountRate) {
        rate = Math.max(rate, work.shopDiscountRate);
      }
    }
    return rate;
  }

  /** Daily dawn passive gold income (+80 once Experimental Mist Distillery is built) */
  public getDailyPassiveGold(): number {
    let total = 0;
    for (const work of ECONOMY_DATA.civicWorks) {
      if (this.completedWorks.has(work.id) && work.dailyPassiveGold) {
        total += work.dailyPassiveGold;
      }
    }
    return total;
  }

  public deliverDecree(
    decreeId: DecreeId,
    farming: FarmingSystem,
    relationships: RelationshipSystem
  ): DecreeDeliverResult {
    const decree = ECONOMY_DATA.decrees.find((d) => d.id === decreeId);
    if (!decree) return { delivered: false, reason: 'invalid' };
    if (this.completedDecrees.has(decreeId)) {
      return { delivered: false, reason: 'already_completed' };
    }
    if (farming.getItemCount(decree.requiredItemId) < decree.requiredQuantity) {
      return { delivered: false, reason: 'missing_items' };
    }

    farming.consumeItemsById(decree.requiredItemId, decree.requiredQuantity);
    farming.gold += decree.rewardGold;
    this.civicSeals += decree.rewardSeals;
    if (decree.rewardBenefactor) {
      relationships.addReputation('benefactor', decree.rewardBenefactor);
    }
    if (decree.rewardTycoon) {
      relationships.addReputation('tycoon', decree.rewardTycoon);
    }

    this.completedDecrees.add(decreeId);
    return { delivered: true, decree };
  }

  public buildCivicWork(
    workId: CivicWorkId,
    farming: FarmingSystem,
    relationships: RelationshipSystem
  ): CivicWorkBuildResult {
    const work = ECONOMY_DATA.civicWorks.find((w) => w.id === workId);
    if (!work) return { built: false, reason: 'invalid' };
    if (this.completedWorks.has(workId)) {
      return { built: false, reason: 'already_built' };
    }
    if (farming.gold < work.costGold || this.civicSeals < work.costSeals) {
      return { built: false, reason: 'insufficient_resources' };
    }

    farming.gold -= work.costGold;
    this.civicSeals -= work.costSeals;
    if (work.reputationEffect.benefactor !== 0) {
      relationships.addReputation('benefactor', work.reputationEffect.benefactor);
    }
    if (work.reputationEffect.tycoon !== 0) {
      relationships.addReputation('tycoon', work.reputationEffect.tycoon);
    }

    this.completedWorks.add(workId);
    return { built: true, work };
  }

  public restoreState(data: {
    civicSeals: number;
    completedDecreeIds: DecreeId[];
    completedWorkIds: CivicWorkId[];
  }): void {
    this.reset();
    this.civicSeals = Math.max(0, Math.round(data.civicSeals));
    for (const d of data.completedDecreeIds) this.completedDecrees.add(d);
    for (const w of data.completedWorkIds) this.completedWorks.add(w);
  }
}
