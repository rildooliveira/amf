import type { Language } from './config';

/**
 * Dedicated persistence key for paid / special-store cosmetic entitlements
 * (`origin: 'loja_especial'`), intentionally decoupled from per-run game saves
 * (`src/saveSystem.ts`) so account-level unlocks survive new saves or resets.
 */
export const ENTITLEMENTS_STORAGE_KEY = 'amf_entitlements_v1' as const;
export const SPECIAL_STORE_ORIGIN = 'loja_especial' as const;

export type EntitlementOrigin = typeof SPECIAL_STORE_ORIGIN;

export interface EntitlementStorePayload {
  version: 1;
  origin: EntitlementOrigin;
  unlockedIds: string[];
  updatedAt: string;
}

/**
 * Bilingual PT-BR / EN labels for cosmetic store / entitlement states.
 */
export const ENTITLEMENT_LABELS: Readonly<{
  storeName: Record<Language, string>;
  unlocked: Record<Language, string>;
  locked: Record<Language, string>;
}> = {
  storeName: {
    'pt-BR': 'Loja Especial',
    en: 'Special Store',
  },
  unlocked: {
    'pt-BR': 'Desbloqueado na Conta',
    en: 'Unlocked on Account',
  },
  locked: {
    'pt-BR': 'Disponível na Loja Especial',
    en: 'Available in Special Store',
  },
};

type EntitlementListener = (unlockedIds: string[]) => void;

const listeners = new Set<EntitlementListener>();
let memoryCache: Set<string> | null = null;

function sanitizeItemId(itemId: string): string {
  return typeof itemId === 'string' ? itemId.trim() : '';
}

function isDevEnvironment(): boolean {
  try {
    const metaEnv = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env;
    if (metaEnv && typeof metaEnv.DEV === 'boolean') {
      return metaEnv.DEV;
    }
  } catch {
    // Ignore when import.meta.env is unavailable
  }

  if (typeof window !== 'undefined' && window.location) {
    const host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1';
  }
  return false;
}

function readPersistedIds(): Set<string> {
  const result = new Set<string>();
  if (typeof window === 'undefined' || !window.localStorage) {
    return result;
  }

  try {
    const raw = window.localStorage.getItem(ENTITLEMENTS_STORAGE_KEY);
    if (!raw) return result;

    const parsed: unknown = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed &&
          typeof parsed === 'object' &&
          Array.isArray((parsed as Partial<EntitlementStorePayload>).unlockedIds)
        ? (parsed as Partial<EntitlementStorePayload>).unlockedIds!
        : [];

    for (const entry of list) {
      const id = sanitizeItemId(String(entry));
      if (id.length > 0) {
        result.add(id);
      }
    }
  } catch {
    // Corrupted or inaccessible localStorage falls back safely to empty set
  }

  return result;
}

function ensureCache(): Set<string> {
  if (!memoryCache) {
    memoryCache = readPersistedIds();
  }
  return memoryCache;
}

function persistCache(cache: Set<string>): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    const payload: EntitlementStorePayload = {
      version: 1,
      origin: SPECIAL_STORE_ORIGIN,
      unlockedIds: Array.from(cache).sort(),
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(ENTITLEMENTS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or private-browsing storage restrictions
  }
}

function notifyListeners(cache: Set<string>): void {
  const snapshot = Array.from(cache).sort();
  listeners.forEach((listener) => listener(snapshot));
}

/**
 * Checks whether a paid/special-store cosmetic (`origin: 'loja_especial'`) is unlocked.
 */
export function hasEntitlement(itemId: string): boolean {
  const normalized = sanitizeItemId(itemId);
  if (!normalized) return false;
  return ensureCache().has(normalized);
}

/**
 * Returns a sorted copy of all unlocked entitlement IDs currently known on this client.
 */
export function getUnlockedEntitlements(): string[] {
  return Array.from(ensureCache()).sort();
}

/**
 * Synchronizes account-level entitlements and returns the updated list of unlocked item IDs.
 *
 * FUTURE PLATFORM / BACKEND INTEGRATION POINT:
 * Plug in remote receipt / ownership verification right here before persisting to localStorage:
 *  - Steam: query Steamworks Inventory Service (`ISteamInventory::GetAllItems`) or DLC ownership
 *    via Electron IPC and map Steam itemdef IDs -> internal cosmetic item IDs.
 *  - Google Play: query BillingClient `queryPurchasesAsync(ProductType.INAPP)` and validate
 *    purchase tokens against the backend.
 *  - Stripe / Web Backend: fetch signed entitlement list from `/api/entitlements` using the
 *    authenticated player session and merge verified IDs into `merged`.
 */
export async function syncEntitlements(): Promise<string[]> {
  const persisted = readPersistedIds();
  const current = ensureCache();
  const merged = new Set<string>([...persisted, ...current]);

  // Future SDK/backend verified IDs will be merged into `merged` here.

  memoryCache = merged;
  persistCache(merged);
  notifyListeners(merged);
  return Array.from(merged).sort();
}

/**
 * Local development helper to test paid (`origin: 'loja_especial'`) cosmetics without a store SDK.
 * Safely ignored in production builds.
 */
export function grantEntitlementForDev(itemId: string): void {
  if (!isDevEnvironment()) {
    return;
  }

  const normalized = sanitizeItemId(itemId);
  if (!normalized) return;

  const cache = ensureCache();
  if (!cache.has(normalized)) {
    cache.add(normalized);
    persistCache(cache);
    notifyListeners(cache);
  }
}

/**
 * Subscribes to entitlement updates so future Cosmetic Shop / Wardrobe UIs stay reactive.
 */
export function subscribeEntitlements(listener: EntitlementListener): () => void {
  listeners.add(listener);
  listener(getUnlockedEntitlements());
  return () => {
    listeners.delete(listener);
  };
}
