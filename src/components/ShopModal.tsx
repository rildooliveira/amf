import { useEffect, useState } from 'react';
import {
  Check,
  Coins,
  Crown,
  Eye,
  Hammer,
  Home,
  RotateCcw,
  Shirt,
  ShoppingBag,
  Sparkles,
  Sprout,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { getLoadedAssetUrl } from '../assetManager';
import { normalizeBodyType, normalizeHairStyle } from '../characterCreator';
import {
  COSMETIC_CATEGORY_LABELS,
  COSMETIC_RARITY_META,
  COSMETICS_CATALOG,
  CosmeticCategory,
  CosmeticItemDef,
  isCosmeticUnlocked,
} from '../cosmeticsRegistry';
import {
  FURNITURE_CATALOG,
  OUTFIT_CATALOG,
  ShopOfferEntry,
  SHOPS_CATALOG,
} from '../data/shops';
import {
  ALL_UPGRADABLE_TOOL_IDS,
  GameSnapshot,
  ShopTab,
  UpgradableToolId,
} from '../game/config';
import {
  ENTITLEMENT_LABELS,
  grantEntitlementForDev,
  hasEntitlement,
  subscribeEntitlements,
} from '../game/entitlements';
import {
  CROP_CATALOG,
  isSellableGoodsKind,
  ITEM_CATALOG,
  ItemId,
  ItemKind,
} from '../game/farming';
import {
  formatGearBonusSummary,
  GEAR_STATS_CATALOG,
  getItemMaxDurability,
  getItemRepairRecipe,
  getToolDisplayName,
  getToolMaxDurability,
  getToolRepairCost,
  getToolTierDef,
  getToolTooltipDescription,
  getToolUpgradeRecipe,
  isDurableItem,
  UPGRADABLE_TOOL_SET,
} from '../equipment';
import { TranslationDictionary } from '../game/i18n';
import { NPC_CATALOG } from '../relationships';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';
import { ModularPlayerPreview } from './ModularPlayerPreview';
import { PortraitView } from './PortraitView';

const UPGRADABLE_TOOLS: readonly UpgradableToolId[] = ALL_UPGRADABLE_TOOL_IDS;

const COSMETIC_SHOWCASE_SHOP_IDS = new Set([
  'tailor',
  'atelier',
  'forge',
  'witch',
  'sewer',
  'general',
]);

const WEARABLE_GEAR_TRYON_MAP: Readonly<
  Record<string, { outfitId?: string; accessoryId?: string }>
> = {
  gear_straw_hat: { accessoryId: 'acessorio_chapeu_palha' },
  gear_witch_hat: { accessoryId: 'acessorio_chapeu_bruxo' },
  gear_winged_boots: { accessoryId: 'acessorio_botas_aladas' },
  gear_shadow_emerald_amulet: { accessoryId: 'acessorio_amuleto_esmeralda_sombras' },
  gear_leather_tunic: { outfitId: 'traje_couro_explorador' },
  gear_gothic_coat: { outfitId: 'traje_casaco_nobre_gotico' },
  gear_crystal_armor: { outfitId: 'traje_armadura_cristal_bruma' },
  gear_royal_gala: { outfitId: 'traje_real_gala' },
};

function getOfferTryOnPatch(
  offer: ShopOfferEntry
): { outfitId?: string; accessoryId?: string } | null {
  if (offer.kind === 'outfit' && offer.outfitId) {
    return { outfitId: offer.outfitId };
  }
  if (offer.kind === 'item' && offer.itemId) {
    return WEARABLE_GEAR_TRYON_MAP[offer.itemId] ?? null;
  }
  return null;
}

interface ShopModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onClose: () => void;
  onSelectTab: (tab: ShopTab) => void;
  onSelectIndex: (index: number) => void;
  onBuy: (index: number) => void;
  onSell: (listIndex: number, sellAll: boolean) => void;
  onUpgradeTool?: (toolId: UpgradableToolId) => void;
  onRepairTool?: (toolId: UpgradableToolId) => void;
  onRepairAllTools?: () => void;
  onRepairUniversalItem?: (itemId: ItemId) => void;
  onEquipCosmetic?: (category: CosmeticCategory, cosmeticId: string | null) => void;
  onBuyCosmeticWithGold?: (cosmeticId: string) => void;
}

function OutfitSwatchIcon({
  coat,
  scarf,
  trim,
  className = 'w-7 h-7',
}: {
  coat: string;
  scarf: string;
  trim: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="4" y="2" width="8" height="3" fill={scarf} />
      <rect x="3" y="5" width="10" height="9" fill={coat} />
      <rect x="2" y="6" width="2" height="6" fill={coat} />
      <rect x="12" y="6" width="2" height="6" fill={coat} />
      <rect x="7" y="5" width="2" height="9" fill={trim} />
      <rect x="6" y="7" width="1" height="1" fill="#EFE4CE" />
      <rect x="6" y="10" width="1" height="1" fill="#EFE4CE" />
    </svg>
  );
}

/**
 * Unified 5-Shop Modal (strictly inside 90% Title-Safe Area):
 * - Bakery & Seeds (Dona Clara)
 * - South-Wind General Store (Lucas — seeds, biofertilizer, Expanded 18-Slot Backpack)
 * - Strong-Wood Furniture & Decor (Rafael — 5 home furniture pieces + Wooden Crib)
 * - Golden-Needle Tailor Shop (Beatriz — 4 live-equipped outfits)
 * - Beach & Pier Tackle Shop (Sofia — Fishing Rods + Mist Bait)
 */
export function ShopModal({
  snapshot,
  t,
  onClose,
  onSelectTab,
  onSelectIndex,
  onBuy,
  onSell,
  onUpgradeTool,
  onRepairTool,
  onRepairAllTools,
  onRepairUniversalItem,
  onEquipCosmetic,
  onBuyCosmeticWithGold,
}: ShopModalProps) {
  const isXbox = snapshot.activeInput === 'gamepad';
  const lang = snapshot.language;
  const shopDef = SHOPS_CATALOG[snapshot.activeShopId];
  const isForge = snapshot.activeShopId === 'forge';
  const supportsCosmeticsShowcase = COSMETIC_SHOWCASE_SHOP_IDS.has(snapshot.activeShopId);
  const keeperDef = NPC_CATALOG[shopDef.keeperNpcId];

  const [cosmeticsTabActive, setCosmeticsTabActive] = useState(false);
  const [cosmeticFilter, setCosmeticFilter] = useState<'all' | 'loja_especial' | 'traje' | 'acessorio'>('all');
  const [selectedCosmeticId, setSelectedCosmeticId] = useState<string>('traje_guardiao_bruma');
  const [tryOnOutfitId, setTryOnOutfitId] = useState<string | null>(null);
  const [tryOnAccessoryId, setTryOnAccessoryId] = useState<string | null>(null);
  const [buyTabTryOnOfferId, setBuyTabTryOnOfferId] = useState<string | null>(null);
  const [entitlementTick, setEntitlementTick] = useState(0);

  useEffect(() => {
    return subscribeEntitlements(() => {
      setEntitlementTick((n) => n + 1);
    });
  }, []);

  useEffect(() => {
    setCosmeticsTabActive(false);
    setTryOnOutfitId(null);
    setTryOnAccessoryId(null);
    setBuyTabTryOnOfferId(null);
  }, [snapshot.activeShopId]);

  const basePlayerOutfitId =
    snapshot.cosmetics.equipped.traje &&
    snapshot.cosmetics.equipped.traje !== 'traje_classico_vale'
      ? snapshot.cosmetics.equipped.traje
      : snapshot.playerAppearance.outfitId &&
        snapshot.playerAppearance.outfitId !== 'farm_default'
      ? snapshot.playerAppearance.outfitId
      : snapshot.playerAppearance.starterOutfitColor ?? 'traje_classico_vale';

  const basePlayerAccessoryId =
    snapshot.cosmetics.equipped.acessorio &&
    snapshot.cosmetics.equipped.acessorio !== 'acessorio_nenhum'
      ? snapshot.cosmetics.equipped.acessorio
      : null;

  const showcaseCosmetics: CosmeticItemDef[] = COSMETICS_CATALOG.filter((item) => {
    if (cosmeticFilter === 'loja_especial') return item.origin === 'loja_especial';
    if (cosmeticFilter === 'traje') return item.category === 'traje';
    if (cosmeticFilter === 'acessorio') return item.category === 'acessorio';
    return item.category === 'traje' || item.category === 'acessorio';
  });

  const focusedCosmetic =
    showcaseCosmetics.find((c) => c.id === selectedCosmeticId) ?? showcaseCosmetics[0] ?? null;

  const handleTryOnCosmetic = (item: CosmeticItemDef) => {
    setSelectedCosmeticId(item.id);
    if (item.category === 'traje') {
      setTryOnOutfitId(item.id);
    } else if (item.category === 'acessorio') {
      setTryOnAccessoryId(item.id === 'acessorio_nenhum' ? null : item.id);
    }
  };

  const hasCosmeticTryOn = tryOnOutfitId !== null || tryOnAccessoryId !== null;
  const isDevMode = Boolean((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV);
  void entitlementTick;

  const sellableSlots = snapshot.inventorySlots.filter(
    (slot) => slot.id !== null && isSellableGoodsKind(slot.kind) && (slot.quantity ?? 0) > 0
  );

  const countOwnedItem = (itemId: string): number => {
    let total = 0;
    for (const slot of snapshot.inventorySlots) {
      if (slot.id === itemId && slot.quantity !== null) {
        total += slot.quantity;
      }
    }
    return total;
  };

  // Universal Forge Repair List: ALL damaged or broken tools, weapons & active gear (equipped or in backpack)
  const repairableItems = (() => {
    if (!isForge) return [];
    const seen = new Set<ItemId>();
    const candidates: ItemId[] = [];
    for (const tid of UPGRADABLE_TOOLS) {
      if (!seen.has(tid)) {
        seen.add(tid);
        candidates.push(tid);
      }
    }
    const eqIds: Array<ItemId | null> = [
      snapshot.equipment.weapon,
      snapshot.equipment.helmet,
      snapshot.equipment.armor,
      snapshot.equipment.boots,
      snapshot.equipment.amulet,
    ];
    for (const id of eqIds) {
      if (id && isDurableItem(id) && !seen.has(id)) {
        seen.add(id);
        candidates.push(id);
      }
    }
    for (const slot of snapshot.inventorySlots) {
      if (slot.id && isDurableItem(slot.id) && !seen.has(slot.id)) {
        seen.add(slot.id);
        candidates.push(slot.id);
      }
    }

    return candidates
      .map((itemId) => {
        const isUpgradable = UPGRADABLE_TOOL_SET.has(itemId);
        const toolLevel = isUpgradable
          ? Math.min(6, snapshot.toolLevels[itemId as UpgradableToolId] ?? 1)
          : 1;
        const maxDur = getItemMaxDurability(itemId, toolLevel);
        const curDur = isUpgradable
          ? Math.min(maxDur, snapshot.toolDurability[itemId as UpgradableToolId] ?? maxDur)
          : Math.min(maxDur, snapshot.gearDurability?.[itemId] ?? maxDur);
        const recipe = getItemRepairRecipe(itemId, curDur, maxDur, toolLevel);
        return { itemId, isUpgradable, toolLevel, curDur, maxDur, recipe };
      })
      .filter((entry) => entry.curDur < entry.maxDur && entry.recipe !== null);
  })();

  const hasDiscount = snapshot.shopDiscountRate > 0;
  const discountPct = Math.round(snapshot.shopDiscountRate * 100);
  const getBuyPrice = (basePrice: number): number =>
    hasDiscount ? Math.round(basePrice * (1 - snapshot.shopDiscountRate)) : basePrice;

  const hasTiller = snapshot.characterStats.skills.some(
    (s) => s.professionId === 'farming_tiller'
  );
  const hasArtisan = snapshot.characterStats.skills.some(
    (s) => s.professionId === 'farming_artisan'
  );
  const hasFisher = snapshot.characterStats.skills.some(
    (s) => s.professionId === 'fishing_fisher'
  );

  const getSellUnitPrice = (basePrice: number, kind: ItemKind): number => {
    let mult = 1;
    if (kind === 'crop') {
      if (snapshot.card01BonusActive) mult += 0.1;
      if (hasTiller) mult += 0.15;
    } else if (kind === 'processed' || kind === 'food') {
      if (hasArtisan) mult += 0.25;
    } else if (kind === 'fish') {
      if (hasFisher) mult += 0.25;
    }
    return Math.round(basePrice * mult);
  };

  const getSellCategoryLabel = (kind: ItemKind): string => {
    if (kind === 'processed') return t.inventoryCategoryProcessed;
    if (kind === 'fertilizer') return t.inventoryCategoryFertilizer;
    if (kind === 'food') return t.inventoryCategoryFood;
    if (kind === 'fish') return t.inventoryCategoryFish;
    if (kind === 'forage') return t.inventoryCategoryForage;
    if (kind === 'ore') return t.inventoryCategoryOre;
    if (kind === 'drop') return t.inventoryCategoryDrop;
    if (kind === 'gear') return t.inventoryCategoryGear;
    return t.inventoryCategoryCrop;
  };

  const getOfferMeta = (offer: ShopOfferEntry) => {
    if (offer.kind === 'backpack_upgrade') {
      const targetTier = offer.backpackTierTarget ?? 2;
      const owned = snapshot.backpackTier >= targetTier;
      return {
        title: offer.names?.[lang] ?? t.shopBackpackUpgradedBadge,
        description: offer.descriptions?.[lang] ?? '',
        category: t.shopBackpackUpgradedBadge,
        alreadyOwned: owned,
        isEquipped: false,
        badge: owned ? t.shopBackpackUpgradedBadge : null,
      };
    }
    if (offer.kind === 'furniture' && offer.furnitureId) {
      const f = FURNITURE_CATALOG[offer.furnitureId];
      const owned = snapshot.ownedFurnitureIds.includes(offer.furnitureId);
      return {
        title: f.names[lang],
        description: f.descriptions[lang],
        category: t.shopFurnitureInstalledBadge,
        alreadyOwned: owned,
        isEquipped: false,
        badge: owned ? t.shopFurnitureInstalledBadge : null,
      };
    }
    if (offer.kind === 'outfit' && offer.outfitId) {
      const o = OUTFIT_CATALOG[offer.outfitId];
      const owned = snapshot.ownedOutfitIds.includes(offer.outfitId);
      const wearing = snapshot.playerAppearance.outfitId === offer.outfitId;
      return {
        title: o.names[lang],
        description: o.descriptions[lang],
        category: t.shopEquipOutfitAction,
        alreadyOwned: owned,
        isEquipped: wearing,
        badge: wearing ? t.shopEquippedBadge : owned ? t.shopOwnedBadge : null,
      };
    }
    if (offer.kind === 'animal') {
      const missingBp =
        offer.requiredBlueprint &&
        !snapshot.builtBlueprints.includes(offer.requiredBlueprint);
      const lockText =
        missingBp === true
          ? offer.requiredBlueprint === 'coop'
            ? lang === 'pt-BR'
              ? 'Requer Galinheiro (Marcos)'
              : 'Requires Coop (Marcos)'
            : lang === 'pt-BR'
            ? 'Requer Celeiro (Marcos)'
            : 'Requires Barn (Marcos)'
          : null;
      return {
        title: offer.names?.[lang] ?? '',
        description: offer.descriptions?.[lang] ?? '',
        category: lang === 'pt-BR' ? 'Criação da Fazenda' : 'Farm Livestock',
        alreadyOwned: false,
        isEquipped: false,
        lockedReason: lockText,
        badge: lockText,
      };
    }
    if (offer.kind === 'pet' && offer.petSpecies) {
      const existing = snapshot.ownedPets.find((p) => p.species === offer.petSpecies);
      const stageBadge = existing
        ? existing.stage === 'adult'
          ? lang === 'pt-BR'
            ? 'Adotado (Adulto)'
            : 'Adopted (Adult)'
          : lang === 'pt-BR'
          ? `Adotado (Filhote · ${existing.daysCared}/5d)`
          : `Adopted (Baby · ${existing.daysCared}/5d)`
        : null;
      return {
        title: offer.names?.[lang] ?? '',
        description: offer.descriptions?.[lang] ?? '',
        category: lang === 'pt-BR' ? 'Pet Companheiro' : 'Companion Pet',
        alreadyOwned: Boolean(existing),
        isEquipped: false,
        badge: stageBadge,
      };
    }
    const itemDef = offer.itemId ? ITEM_CATALOG[offer.itemId] : null;
    const isOwnedTool =
      (itemDef?.kind === 'tool' &&
        snapshot.inventorySlots.some((s) => s.id === itemDef.id)) ||
      (offer.itemId === 'gym_lifting_belt' && snapshot.characterStats.hasLiftingBelt);
    return {
      title: itemDef?.names[lang] ?? '',
      description: itemDef?.descriptions[lang] ?? '',
      category:
        itemDef?.kind === 'food'
          ? t.inventoryCategoryFood
          : itemDef?.kind === 'fertilizer'
          ? t.inventoryCategoryFertilizer
          : itemDef?.kind === 'tool'
          ? t.inventoryCategoryTool
          : itemDef?.kind === 'gear'
          ? t.inventoryCategoryGear
          : itemDef?.kind === 'bait'
          ? t.inventoryCategoryBait
          : t.inventoryCategorySeed,
      alreadyOwned: Boolean(isOwnedTool),
      isEquipped: false,
      badge: isOwnedTool ? t.shopOwnedBadge : null,
    };
  };

  const renderOfferIcon = (offer: ShopOfferEntry, large = false) => {
    const size = large ? 'w-8 h-8' : 'w-7 h-7';
    if (offer.kind === 'backpack_upgrade') {
      const bagSrc =
        offer.backpackTierTarget === 4
          ? '/assets/items/bolsa_explorador.png'
          : offer.backpackTierTarget === 3
          ? '/assets/items/bolsa_grande.png'
          : '/assets/items/bolsa_media.png';
      return (
        <img
          src={bagSrc}
          alt=""
          className={`${size} object-contain`}
          aria-hidden="true"
        />
      );
    }
    if (offer.kind === 'furniture') {
      return <Home className={`${size} text-[#E8A849]`} aria-hidden="true" />;
    }
    if (offer.kind === 'outfit' && offer.outfitId) {
      const o = OUTFIT_CATALOG[offer.outfitId];
      return (
        <OutfitSwatchIcon
          coat={o.swatchCoat}
          scarf={o.swatchScarf}
          trim={o.swatchTrim}
          className={`${size} pixel-canvas`}
        />
      );
    }
    if (offer.kind === 'animal' || offer.kind === 'pet') {
      return <Sparkles className={`${size} text-[#3FE0A0]`} aria-hidden="true" />;
    }
    if (offer.itemId) {
      return <HotbarItemIcon itemId={offer.itemId} className={`${size} pixel-canvas`} />;
    }
    return <Shirt className={`${size} text-[#D9B45B]`} aria-hidden="true" />;
  };

  const activeOffers: ShopOfferEntry[] =
    snapshot.activeShopId === 'bakery' && snapshot.eternalPactUnlocked
      ? [
          ...shopDef.offers,
          {
            offerId: 'bakery_eternal_pact_flower',
            kind: 'item',
            itemId: 'seed_eternal_pact_flower',
            price: 350,
          },
        ]
      : shopDef.offers;

  const focusedOffer =
    snapshot.shopTab === 'buy'
      ? activeOffers[snapshot.shopSelectedIndex] ?? activeOffers[0] ?? null
      : null;
  const focusedMeta = focusedOffer ? getOfferMeta(focusedOffer) : null;
  const focusedItemDef = focusedOffer?.itemId ? ITEM_CATALOG[focusedOffer.itemId] : null;

  const focusedSellSlot =
    snapshot.shopTab === 'sell'
      ? sellableSlots[snapshot.shopSelectedIndex] ?? sellableSlots[0] ?? null
      : null;
  const focusedSellDef = focusedSellSlot?.id ? ITEM_CATALOG[focusedSellSlot.id] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={shopDef.titles[lang]}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/78 p-1.5 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,760px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header Bar: Shopkeeper Portrait + Shop Title + Gold + Close */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId={shopDef.keeperNpcId}
              expression="happy"
              imageUrl={snapshot.npcPortraitUrls[shopDef.keeperNpcId]}
              alt={keeperDef.names[lang]}
              sizeClass="w-11 h-11 sm:w-12 sm:h-12"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.9rem,1.55vw,1.22rem)] leading-tight truncate">
                {shopDef.titles[lang]}
              </h2>
              <p className="font-ui text-[#EFE4CE]/72 text-[clamp(0.56rem,0.88vw,0.72rem)] truncate">
                {shopDef.subtitles[lang]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-[#1D1816] border border-[#D9B45B]/75 px-2.5 py-1 flex items-center gap-1.5 font-pixel text-xs sm:text-sm">
              <Coins className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
              <span className="text-[#D9B45B] font-bold font-num tabular-nums">{snapshot.gold}</span>
              <span className="text-[#EFE4CE]/70 text-[10px] sm:text-xs">{t.goldLabel}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.cardsAlbumClose}
              className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {shopDef.supportsSellTab && (
              <ControlPromptBadge isXbox={isXbox} xboxButton="LB" keyboardKey="Q" />
            )}

            <button
              type="button"
              role="tab"
              aria-selected={!cosmeticsTabActive && snapshot.shopTab === 'buy'}
              onClick={() => {
                setCosmeticsTabActive(false);
                onSelectTab('buy');
              }}
              className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                !cosmeticsTabActive && snapshot.shopTab === 'buy'
                  ? 'bg-[#352B25] border-2 border-[#D9B45B] text-[#D9B45B]'
                  : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/60'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.shopTabBuy}</span>
            </button>

            {supportsCosmeticsShowcase && (
              <button
                type="button"
                role="tab"
                aria-selected={cosmeticsTabActive}
                onClick={() => setCosmeticsTabActive(true)}
                className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  cosmeticsTabActive
                    ? 'bg-[#2B1D3B] border-2 border-[#C48BFF] text-[#E5C9FF]'
                    : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#C48BFF]/70'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C48BFF]" aria-hidden="true" />
                <span>{lang === 'pt-BR' ? 'Vitrine Cosmética' : 'Cosmetics'}</span>
              </button>
            )}

            {shopDef.supportsSellTab && (
              <>
                <button
                  type="button"
                  role="tab"
                  aria-selected={!cosmeticsTabActive && snapshot.shopTab === 'sell'}
                  onClick={() => {
                    setCosmeticsTabActive(false);
                    onSelectTab('sell');
                  }}
                  className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    !cosmeticsTabActive && snapshot.shopTab === 'sell'
                      ? 'bg-[#352B25] border-2 border-[#D9B45B] text-[#D9B45B]'
                      : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/60'
                  }`}
                >
                  <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-num tabular-nums">
                    {t.shopTabSell} ({sellableSlots.length})
                  </span>
                </button>

                {isForge && (
                  <>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={!cosmeticsTabActive && snapshot.shopTab === 'upgrades'}
                      onClick={() => {
                        setCosmeticsTabActive(false);
                        onSelectTab('upgrades');
                      }}
                      className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        !cosmeticsTabActive && snapshot.shopTab === 'upgrades'
                          ? 'bg-[#352B25] border-2 border-[#3FE0A0] text-[#3FE0A0]'
                          : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#3FE0A0]/60'
                      }`}
                    >
                      <Hammer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.shopTabUpgrades}</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={!cosmeticsTabActive && snapshot.shopTab === 'repair'}
                      onClick={() => {
                        setCosmeticsTabActive(false);
                        onSelectTab('repair');
                      }}
                      className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        !cosmeticsTabActive && snapshot.shopTab === 'repair'
                          ? 'bg-[#352B25] border-2 border-[#E8A849] text-[#E8A849]'
                          : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#E8A849]/60'
                      }`}
                    >
                      <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-num tabular-nums">
                        {lang === 'pt-BR' ? 'Consertar Equipamentos' : 'Repair Gear'}
                        {repairableItems.length > 0 ? ` (${repairableItems.length})` : ''}
                      </span>
                    </button>
                  </>
                )}

                <ControlPromptBadge isXbox={isXbox} xboxButton="RB" keyboardKey="E" />
              </>
            )}
          </div>

          {hasDiscount && snapshot.shopTab === 'buy' && (
            <span className="inline-flex items-center gap-1 font-pixel text-[10px] sm:text-xs text-[#3FE0A0] whitespace-nowrap">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>
                -{discountPct}% {t.shopCharismaDiscountNote}
              </span>
            </span>
          )}

          {snapshot.card01BonusActive && snapshot.shopTab === 'sell' && (
            <span className="inline-flex items-center gap-1 font-pixel text-[10px] sm:text-xs text-[#3FE0A0] whitespace-nowrap">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>{t.card01BonusTag}</span>
            </span>
          )}
        </div>

        {/* Main Content Grid */}
        {cosmeticsTabActive && supportsCosmeticsShowcase ? (
          /* ================= COSMETICS SHOWCASE & LIVE TRY-ON (JOGO vs LOJA ESPECIAL) ================= */
          <div className="flex flex-col gap-2 min-h-0 flex-1 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1D1816] border border-[#4A3528] px-2.5 py-1.5">
              <div className="flex flex-wrap items-center gap-1">
                {(
                  [
                    { id: 'all', pt: 'Todos', en: 'All' },
                    { id: 'loja_especial', pt: 'Loja Especial', en: 'Special Store' },
                    { id: 'traje', pt: 'Trajes', en: 'Outfits' },
                    { id: 'acessorio', pt: 'Acessórios', en: 'Accessories' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCosmeticFilter(f.id)}
                    className={`cursor-pointer px-2 py-0.5 font-pixel text-[10px] border transition-colors ${
                      cosmeticFilter === f.id
                        ? f.id === 'loja_especial'
                          ? 'bg-[#2B1D3B] border-[#C48BFF] text-[#E5C9FF] font-bold'
                          : 'bg-[#352B25] border-[#D9B45B] text-[#D9B45B] font-bold'
                        : 'bg-[#241E1C] border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/60'
                    }`}
                  >
                    {lang === 'pt-BR' ? f.pt : f.en}
                  </button>
                ))}
              </div>
              <span className="font-ui text-[10px] text-[#EFE4CE]/70">
                {lang === 'pt-BR'
                  ? 'Clique em "Experimentar" para testar no seu personagem real.'
                  : 'Click "Try On" to preview on your real character.'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
              {/* Cosmetics List */}
              <div className="flex flex-col gap-1.5">
                {showcaseCosmetics.map((item) => {
                  const isSpecial = item.origin === 'loja_especial';
                  const owned = isSpecial
                    ? hasEntitlement(item.id)
                    : isCosmeticUnlocked(item, snapshot.cosmetics.unlockedIds);
                  const equipped = snapshot.cosmetics.equipped[item.category] === item.id;
                  const isFocused = focusedCosmetic?.id === item.id;
                  const isTrying =
                    (item.category === 'traje' && tryOnOutfitId === item.id) ||
                    (item.category === 'acessorio' && tryOnAccessoryId === item.id);
                  const rarityMeta = COSMETIC_RARITY_META[item.rarity];
                  const iconUrl = item.iconAssetKey ? getLoadedAssetUrl(item.iconAssetKey) : null;

                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedCosmeticId(item.id)}
                      className={`cursor-pointer w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                        isFocused
                          ? isSpecial
                            ? 'bg-[#2A1E36] border-2 border-[#C48BFF] shadow-[inset_0_0_10px_rgba(196,139,255,0.22)]'
                            : 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.28)]'
                          : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div
                          className="w-9 h-9 shrink-0 bg-[#1D1816] border flex items-center justify-center"
                          style={{ borderColor: rarityMeta.border }}
                        >
                          {iconUrl ? (
                            <img src={iconUrl} alt="" className="w-7 h-7 object-contain" aria-hidden="true" />
                          ) : (
                            <span
                              className="w-5 h-5 rounded-full border border-[#EFE4CE]/45"
                              style={{ backgroundColor: item.swatchHex }}
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                            {item.names[lang]}
                          </div>
                          <div className="flex flex-wrap items-center gap-1 mt-0.5">
                            <span
                              className={`inline-flex items-center gap-1 font-pixel text-[9px] px-1.5 py-0.5 border ${
                                isSpecial
                                  ? 'bg-[#2B1D3B] border-[#C48BFF]/75 text-[#E5C9FF]'
                                  : 'bg-[#252017] border-[#D9B45B]/65 text-[#D9B45B]'
                              }`}
                            >
                              {isSpecial ? (
                                <Crown className="w-2.5 h-2.5" aria-hidden="true" />
                              ) : (
                                <Coins className="w-2.5 h-2.5" aria-hidden="true" />
                              )}
                              <span>
                                {isSpecial
                                  ? lang === 'pt-BR'
                                    ? 'Loja Especial'
                                    : 'Special Store'
                                  : lang === 'pt-BR'
                                  ? 'Ouro do Jogo'
                                  : 'In-Game Gold'}
                              </span>
                            </span>
                            {owned && (
                              <span className="inline-flex items-center gap-0.5 font-pixel text-[9px] text-[#3FE0A0]">
                                <Check className="w-2.5 h-2.5" aria-hidden="true" />
                                {equipped
                                  ? lang === 'pt-BR'
                                    ? 'Equipado'
                                    : 'Equipped'
                                  : lang === 'pt-BR'
                                  ? 'Desbloqueado'
                                  : 'Owned'}
                              </span>
                            )}
                            {!owned && !isSpecial && typeof item.unlockGold === 'number' && (
                              <span className="font-pixel text-[9px] text-[#D9B45B] tabular-nums">
                                {item.unlockGold} {t.goldLabel}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTryOnCosmetic(item);
                        }}
                        className={`cursor-pointer shrink-0 px-2 py-1 font-pixel text-[10px] border inline-flex items-center gap-1 transition-colors ${
                          isTrying
                            ? 'bg-[#3FE0A0] text-[#14221C] border-[#3FE0A0] font-bold'
                            : 'bg-[#1D1816] text-[#EFE4CE] border-[#D9B45B]/60 hover:border-[#D9B45B] hover:text-[#D9B45B]'
                        }`}
                      >
                        <Eye className="w-3 h-3" aria-hidden="true" />
                        <span>{lang === 'pt-BR' ? 'Experimentar' : 'Try On'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Right Column: Live ModularPlayerPreview + Details + Entitlements / Purchase */}
              <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col justify-between gap-2.5">
                {focusedCosmetic && (() => {
                  const isSpecial = focusedCosmetic.origin === 'loja_especial';
                  const owned = isSpecial
                    ? hasEntitlement(focusedCosmetic.id)
                    : isCosmeticUnlocked(focusedCosmetic, snapshot.cosmetics.unlockedIds);
                  const equipped =
                    snapshot.cosmetics.equipped[focusedCosmetic.category] === focusedCosmetic.id;
                  const rarityMeta = COSMETIC_RARITY_META[focusedCosmetic.rarity];

                  return (
                    <>
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-full flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 font-pixel text-[10px] px-2 py-0.5 border ${
                              isSpecial
                                ? 'bg-[#2B1D3B] border-[#C48BFF] text-[#E5C9FF]'
                                : 'bg-[#252017] border-[#D9B45B] text-[#D9B45B]'
                            }`}
                          >
                            {isSpecial ? (
                              <Crown className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <Coins className="w-3 h-3" aria-hidden="true" />
                            )}
                            <span>
                              {isSpecial
                                ? ENTITLEMENT_LABELS.storeName[lang]
                                : lang === 'pt-BR'
                                ? 'Ouro do Jogo'
                                : 'In-Game Gold'}
                            </span>
                          </span>
                          <span className="font-pixel text-[10px]" style={{ color: rarityMeta.color }}>
                            {COSMETIC_CATEGORY_LABELS[focusedCosmetic.category][lang]} ·{' '}
                            {rarityMeta.labels[lang]}
                          </span>
                        </div>

                        <ModularPlayerPreview
                          gender={snapshot.playerAppearance.gender}
                          bodyType={normalizeBodyType(snapshot.playerAppearance.bodyType)}
                          skinTone={snapshot.playerAppearance.skinTone}
                          hairStyle={
                            snapshot.playerAppearance.modularHairStyle ??
                            normalizeHairStyle(snapshot.playerAppearance.hairStyle)
                          }
                          hairColor={snapshot.playerAppearance.hairColor}
                          outfitId={tryOnOutfitId ?? basePlayerOutfitId}
                          accessoryId={
                            tryOnAccessoryId !== null ? tryOnAccessoryId : basePlayerAccessoryId
                          }
                          theme="shop"
                          sizeClass="w-36 h-36"
                          ariaLabel={focusedCosmetic.names[lang]}
                        />

                        <div className="w-full flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTryOnCosmetic(focusedCosmetic)}
                            className="cursor-pointer px-2.5 py-1 bg-[#241E1C] border border-[#D9B45B]/75 hover:bg-[#352B25] font-pixel text-[10px] text-[#D9B45B] inline-flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" aria-hidden="true" />
                            <span>{lang === 'pt-BR' ? 'Experimentar' : 'Try On'}</span>
                          </button>
                          {hasCosmeticTryOn && (
                            <button
                              type="button"
                              onClick={() => {
                                setTryOnOutfitId(null);
                                setTryOnAccessoryId(null);
                              }}
                              className="cursor-pointer px-2 py-1 bg-[#1D1816] border border-[#4A3528] hover:border-[#EFE4CE]/60 font-pixel text-[10px] text-[#EFE4CE]/80 inline-flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" aria-hidden="true" />
                              <span>{lang === 'pt-BR' ? 'Meu Visual' : 'My Look'}</span>
                            </button>
                          )}
                        </div>

                        <div className="w-full text-center">
                          <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                            {focusedCosmetic.names[lang]}
                          </h3>
                          <p className="font-ui text-xs text-[#EFE4CE]/80 leading-relaxed mt-1">
                            {focusedCosmetic.descriptions[lang]}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {isSpecial ? (
                          owned ? (
                            <>
                              <div className="text-center font-pixel text-[10px] text-[#3FE0A0]">
                                ✓ {ENTITLEMENT_LABELS.unlocked[lang]}
                              </div>
                              <button
                                type="button"
                                disabled={equipped}
                                onClick={() =>
                                  onEquipCosmetic?.(focusedCosmetic.category, focusedCosmetic.id)
                                }
                                className={`w-full py-2 px-3 min-h-[38px] font-pixel text-xs flex items-center justify-center gap-1.5 ${
                                  equipped
                                    ? 'bg-[#241E1C] border border-[#4A3528] text-[#3FE0A0] cursor-default'
                                    : 'parchment-cta cursor-pointer'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {equipped
                                    ? lang === 'pt-BR'
                                      ? 'Equipado'
                                      : 'Equipped'
                                    : lang === 'pt-BR'
                                    ? 'Equipar Agora (Grátis)'
                                    : 'Equip Now (Free)'}
                                </span>
                              </button>
                            </>
                          ) : (
                            <>
                              <div className="bg-[#231830] border border-[#C48BFF]/60 px-2.5 py-2 text-center font-pixel text-[10px] text-[#E5C9FF]">
                                {ENTITLEMENT_LABELS.locked[lang]}
                              </div>
                              {isDevMode && (
                                <button
                                  type="button"
                                  onClick={() => grantEntitlementForDev(focusedCosmetic.id)}
                                  className="cursor-pointer w-full py-1.5 px-2.5 bg-[#2B1D3B] border border-[#C48BFF] hover:bg-[#3A2750] font-pixel text-[10px] text-[#F2E4FF] flex items-center justify-center gap-1.5"
                                >
                                  <Crown className="w-3 h-3 text-[#F2C94C]" aria-hidden="true" />
                                  <span>
                                    {lang === 'pt-BR'
                                      ? '[DEV] Desbloquear p/ Teste'
                                      : '[DEV] Grant Entitlement (Dev)'}
                                  </span>
                                </button>
                              )}
                            </>
                          )
                        ) : owned ? (
                          <button
                            type="button"
                            disabled={equipped}
                            onClick={() =>
                              onEquipCosmetic?.(focusedCosmetic.category, focusedCosmetic.id)
                            }
                            className={`w-full py-2 px-3 min-h-[38px] font-pixel text-xs flex items-center justify-center gap-1.5 ${
                              equipped
                                ? 'bg-[#241E1C] border border-[#4A3528] text-[#3FE0A0] cursor-default'
                                : 'parchment-cta cursor-pointer'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {equipped
                                ? lang === 'pt-BR'
                                  ? 'Equipado'
                                  : 'Equipped'
                                : lang === 'pt-BR'
                                ? 'Equipar Agora'
                                : 'Equip Now'}
                            </span>
                          </button>
                        ) : typeof focusedCosmetic.unlockGold === 'number' ? (
                          <button
                            type="button"
                            disabled={snapshot.gold < focusedCosmetic.unlockGold}
                            onClick={() => onBuyCosmeticWithGold?.(focusedCosmetic.id)}
                            className={`w-full py-2 px-3 min-h-[38px] font-pixel text-xs flex items-center justify-center gap-1.5 ${
                              snapshot.gold >= focusedCosmetic.unlockGold
                                ? 'parchment-cta cursor-pointer'
                                : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="font-num tabular-nums">
                              {lang === 'pt-BR'
                                ? `Comprar (${focusedCosmetic.unlockGold} ${t.goldLabel})`
                                : `Buy (${focusedCosmetic.unlockGold} ${t.goldLabel})`}
                            </span>
                          </button>
                        ) : (
                          <div className="bg-[#241E1C] border border-[#4A3528] px-2.5 py-2 text-center font-pixel text-[10px] text-[#EFE4CE]/70">
                            {lang === 'pt-BR'
                              ? 'Desbloqueado por conquistas no vale'
                              : 'Unlocked via valley achievements'}
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        ) : snapshot.shopTab === 'buy' ? (
          <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
            {/* Buy Catalog List */}
            <div className="flex flex-col gap-1.5">
              {activeOffers.map((offer, idx) => {
                const meta = getOfferMeta(offer);
                const isFocused = snapshot.shopSelectedIndex === idx;
                const finalPrice = getBuyPrice(offer.price);
                const canAfford = snapshot.gold >= finalPrice;
                const itemDef = offer.itemId ? ITEM_CATALOG[offer.itemId] : null;
                const ownedQty = offer.itemId ? countOwnedItem(offer.itemId) : 0;

                return (
                  <button
                    key={offer.offerId}
                    type="button"
                    onMouseEnter={() => onSelectIndex(idx)}
                    onClick={() => {
                      onSelectIndex(idx);
                      onBuy(idx);
                    }}
                    className={`cursor-pointer w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                      isFocused
                        ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.3)]'
                        : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 shrink-0 bg-[#1D1816] border border-[#4A3528] flex items-center justify-center">
                        {renderOfferIcon(offer, false)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                          {meta.title}
                        </div>
                        <div className="font-pixel text-[10px] text-[#EFE4CE]/68 flex items-center gap-2 mt-0.5">
                          {offer.kind === 'item' && itemDef?.kind !== 'tool' && (
                            <span className="font-num tabular-nums">
                              {t.shopOwnedLabel}: {ownedQty}
                            </span>
                          )}
                          {itemDef?.energyRestore && (
                            <span className="text-[#3FE0A0] font-num tabular-nums">+{itemDef.energyRestore} E</span>
                          )}
                          {offer.itemId && GEAR_STATS_CATALOG[offer.itemId] && (
                            <span className="text-[#3FE0A0]">
                              {formatGearBonusSummary(offer.itemId, lang)}
                            </span>
                          )}
                          {meta.badge && (
                            <span className="inline-flex items-center gap-0.5 text-[#3FE0A0]">
                              <Check className="w-2.5 h-2.5" aria-hidden="true" />
                              <span>{meta.badge}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {offer.kind === 'outfit' && meta.alreadyOwned ? (
                      <span className="font-pixel font-bold text-[10px] sm:text-xs text-[#3FE0A0] whitespace-nowrap">
                        {meta.isEquipped ? t.shopEquippedBadge : t.shopEquipOutfitAction}
                      </span>
                    ) : meta.alreadyOwned ? (
                      <span className="font-pixel font-bold text-[10px] sm:text-xs text-[#3FE0A0] whitespace-nowrap">
                        {meta.badge}
                      </span>
                    ) : (
                      <span
                        className={`font-pixel font-bold text-xs sm:text-sm tabular-nums whitespace-nowrap flex items-center gap-1.5 ${
                          canAfford ? 'text-[#D9B45B]' : 'text-[#E87A7A]'
                        }`}
                      >
                        {hasDiscount && offer.price > 0 && (
                          <span className="line-through text-[#EFE4CE]/45 text-[10px]">
                            {offer.price}
                          </span>
                        )}
                        <span>
                          {finalPrice} {t.goldLabel}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Buy Item Details Panel */}
            <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
              {focusedOffer && focusedMeta && (
                <>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#D9B45B]/75 flex items-center justify-center">
                        {renderOfferIcon(focusedOffer, true)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-pixel text-[10px] text-[#D9B45B] mb-0.5">
                          {focusedMeta.category}
                        </div>
                        <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                          {focusedMeta.title}
                        </h3>
                      </div>
                    </div>

                    <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                      {focusedMeta.description}
                    </p>

                    {(() => {
                      const tryOnPatch = getOfferTryOnPatch(focusedOffer);
                      if (!tryOnPatch) return null;
                      const isTryingThisOffer = buyTabTryOnOfferId === focusedOffer.offerId;
                      return (
                        <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col items-center gap-2">
                          <div className="w-full flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 font-pixel text-[9px] px-1.5 py-0.5 bg-[#252017] border border-[#D9B45B]/65 text-[#D9B45B]">
                              <Coins className="w-2.5 h-2.5" aria-hidden="true" />
                              <span>{lang === 'pt-BR' ? 'Ouro do Jogo' : 'In-Game Gold'}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setBuyTabTryOnOfferId(
                                  isTryingThisOffer ? null : focusedOffer.offerId
                                )
                              }
                              className={`cursor-pointer px-2 py-0.5 font-pixel text-[10px] border inline-flex items-center gap-1 transition-colors ${
                                isTryingThisOffer
                                  ? 'bg-[#3FE0A0] text-[#14221C] border-[#3FE0A0] font-bold'
                                  : 'bg-[#241E1C] text-[#D9B45B] border-[#D9B45B]/75 hover:bg-[#352B25]'
                              }`}
                            >
                              <Eye className="w-3 h-3" aria-hidden="true" />
                              <span>
                                {isTryingThisOffer
                                  ? lang === 'pt-BR'
                                    ? 'Ocultar Prévia'
                                    : 'Hide Preview'
                                  : lang === 'pt-BR'
                                  ? 'Experimentar'
                                  : 'Try On'}
                              </span>
                            </button>
                          </div>
                          {isTryingThisOffer && (
                            <ModularPlayerPreview
                              gender={snapshot.playerAppearance.gender}
                              bodyType={normalizeBodyType(snapshot.playerAppearance.bodyType)}
                              skinTone={snapshot.playerAppearance.skinTone}
                              hairStyle={
                                snapshot.playerAppearance.modularHairStyle ??
                                normalizeHairStyle(snapshot.playerAppearance.hairStyle)
                              }
                              hairColor={snapshot.playerAppearance.hairColor}
                              outfitId={tryOnPatch.outfitId ?? basePlayerOutfitId}
                              accessoryId={tryOnPatch.accessoryId ?? basePlayerAccessoryId}
                              theme="shop"
                              sizeClass="w-32 h-32"
                              ariaLabel={focusedMeta.title}
                            />
                          )}
                        </div>
                      );
                    })()}

                    {focusedItemDef?.cropId && (
                      <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1 font-pixel text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#EFE4CE]/70">{t.inventorySellPrice}</span>
                          <span className="text-[#D9B45B] tabular-nums">
                            {CROP_CATALOG[focusedItemDef.cropId].sellPrice} {t.goldLabel}
                            {CROP_CATALOG[focusedItemDef.cropId].harvestYield > 1
                              ? ` ×${CROP_CATALOG[focusedItemDef.cropId].harvestYield}`
                              : ''}
                          </span>
                        </div>
                      </div>
                    )}

                    {focusedItemDef?.id && GEAR_STATS_CATALOG[focusedItemDef.id] && (
                      <div className="pt-2 border-t border-[#4A3528]/80 flex items-center justify-between font-pixel text-xs">
                        <span className="text-[#EFE4CE]/70">{t.equipPanelTitle}</span>
                        <span className="text-[#3FE0A0] font-bold">
                          {formatGearBonusSummary(focusedItemDef.id, lang)}
                        </span>
                      </div>
                    )}

                    {focusedItemDef?.energyRestore !== null &&
                      focusedItemDef?.energyRestore !== undefined && (
                        <div className="pt-2 border-t border-[#4A3528]/80 flex items-center justify-between font-pixel text-xs">
                          <span className="text-[#EFE4CE]/70">{t.inventoryEnergyRestore}</span>
                          <span className="inline-flex items-center gap-1 text-[#3FE0A0] font-bold tabular-nums">
                            <Zap className="w-3 h-3" aria-hidden="true" />+
                            {focusedItemDef.energyRestore} {t.energyLabel}
                          </span>
                        </div>
                      )}
                  </div>

                  {(() => {
                    const price = getBuyPrice(focusedOffer.price);
                    const isOwnedNonOutfit =
                      focusedOffer.kind !== 'outfit' && focusedMeta.alreadyOwned;
                    const isWearingOutfit =
                      focusedOffer.kind === 'outfit' && focusedMeta.isEquipped;
                    const isEquipOwnedOutfit =
                      focusedOffer.kind === 'outfit' &&
                      focusedMeta.alreadyOwned &&
                      !focusedMeta.isEquipped;
                    const lockedReason =
                      'lockedReason' in focusedMeta ? focusedMeta.lockedReason : null;
                    const disabled =
                      Boolean(lockedReason) ||
                      isOwnedNonOutfit ||
                      isWearingOutfit ||
                      (!focusedMeta.alreadyOwned && snapshot.gold < price);

                    const buttonLabel = lockedReason
                      ? lockedReason
                      : isWearingOutfit
                      ? t.shopEquippedBadge
                      : isOwnedNonOutfit
                      ? focusedMeta.badge ?? t.shopOwnedBadge
                      : isEquipOwnedOutfit
                      ? t.shopEquipOutfitAction
                      : `${t.shopBuyAction} (${price} ${t.goldLabel})`;

                    return (
                      <button
                        type="button"
                        onClick={() => onBuy(snapshot.shopSelectedIndex)}
                        disabled={disabled}
                        className={`w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap ${
                          !disabled
                            ? 'parchment-cta cursor-pointer'
                            : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                        }`}
                      >
                        {!disabled && (
                          <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                        )}
                        <span className="font-num tabular-nums">{buttonLabel}</span>
                      </button>
                    );
                  })()}
                </>
              )}
            </div>
          </div>
        ) : snapshot.shopTab === 'upgrades' && isForge ? (
          /* ================= 6-TIER MINECRAFT TOOL UPGRADES & REPAIR TAB ================= */
          <div className="flex flex-col gap-2 min-h-0 flex-1 overflow-hidden">
            {(() => {
              const totalRepairCost = UPGRADABLE_TOOLS.reduce((sum, tid) => {
                const lvl = Math.min(6, snapshot.toolLevels[tid] ?? 1);
                const maxDur = snapshot.toolMaxDurability[tid] ?? getToolMaxDurability(lvl);
                const curDur = snapshot.toolDurability[tid] ?? maxDur;
                return sum + getToolRepairCost(lvl, curDur, maxDur);
              }, 0);
              return (
                <div className="bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-ui text-[11px] text-[#EFE4CE]/80">
                    {lang === 'pt-BR'
                      ? 'Progressão em 6 níveis: Madeira → Pedra → Cobre → Ferro → Ouro → Obsidiana/Cristal'
                      : '6-Tier Progression: Wood → Stone → Copper → Iron → Gold → Obsidian/Crystal'}
                  </span>
                  {totalRepairCost > 0 && (
                    <button
                      type="button"
                      disabled={snapshot.gold < totalRepairCost}
                      onClick={() => onRepairAllTools?.()}
                      className={`px-2.5 py-1 font-pixel text-[10px] flex items-center gap-1.5 whitespace-nowrap ${
                        snapshot.gold >= totalRepairCost
                          ? 'bg-[#1D3228] border border-[#3FE0A0] text-[#3FE0A0] hover:bg-[#244033] cursor-pointer'
                          : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                      }`}
                    >
                      <Wrench className="w-3 h-3" aria-hidden="true" />
                      <span className="font-num tabular-nums">
                        {lang === 'pt-BR'
                          ? `Reparar Todas (${totalRepairCost} ${t.goldLabel})`
                          : `Repair All (${totalRepairCost} ${t.goldLabel})`}
                      </span>
                    </button>
                  )}
                </div>
              );
            })()}

            <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
              <div className="flex flex-col gap-1.5">
                {UPGRADABLE_TOOLS.map((toolId, idx) => {
                  const def = ITEM_CATALOG[toolId];
                  const curLevel = Math.min(6, snapshot.toolLevels[toolId] ?? 1);
                  const curTier = getToolTierDef(curLevel);
                  const nextTier = getToolUpgradeRecipe(toolId, curLevel + 1);
                  const maxDur = snapshot.toolMaxDurability[toolId] ?? getToolMaxDurability(curLevel);
                  const curDur = Math.min(maxDur, snapshot.toolDurability[toolId] ?? maxDur);
                  const durPct = Math.round((curDur / Math.max(1, maxDur)) * 100);
                  const durColor =
                    durPct > 55 ? '#3FE0A0' : durPct > 25 ? '#F2C94C' : '#E85D5D';
                  const isFocused = snapshot.shopSelectedIndex === idx;
                  const matCount = nextTier?.materialId ? countOwnedItem(nextTier.materialId) : 0;
                  const secCount = nextTier?.secondaryMaterialId
                    ? countOwnedItem(nextTier.secondaryMaterialId)
                    : 0;
                  const canAfford =
                    nextTier !== null &&
                    snapshot.gold >= nextTier.costGold &&
                    (!nextTier.materialId || matCount >= nextTier.materialQty) &&
                    (!nextTier.secondaryMaterialId ||
                      secCount >= (nextTier.secondaryMaterialQty ?? 0));
                  const displayName = getToolDisplayName(toolId, curLevel, lang, def.names[lang]);

                  return (
                    <button
                      key={toolId}
                      type="button"
                      onMouseEnter={() => onSelectIndex(idx)}
                      onClick={() => onSelectIndex(idx)}
                      className={`cursor-pointer w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                        isFocused
                          ? 'bg-[#382E28] border-2 border-[#3FE0A0] shadow-[inset_0_0_10px_rgba(63,224,160,0.22)]'
                          : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="w-9 h-9 shrink-0 bg-[#1D1816] border border-[#4A3528] flex items-center justify-center">
                          <HotbarItemIcon
                            itemId={toolId}
                            toolLevel={curLevel}
                            className="w-7 h-7 pixel-canvas"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                            {displayName}
                          </div>
                          <div className="font-pixel text-[10px] mt-0.5 flex items-center gap-1.5 truncate">
                            <span className="font-num tabular-nums" style={{ color: curTier.accentColor }}>
                              Nv.{curLevel}/6
                            </span>
                            {nextTier && (
                              <span className="text-[#EFE4CE]/70 truncate">
                                → {nextTier.names[lang]}
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5">
                            <div className="w-20 h-1.5 bg-[#14100E] border border-[#4A3528]/80 overflow-hidden">
                              <div
                                className="h-full"
                                style={{ width: `${durPct}%`, backgroundColor: durColor }}
                              />
                            </div>
                            <span className="font-pixel text-[9px] tabular-nums" style={{ color: durColor }}>
                              {curDur}/{maxDur}
                            </span>
                          </div>
                        </div>
                      </div>

                      {nextTier ? (
                        <span
                          className={`font-pixel font-bold text-xs tabular-nums whitespace-nowrap ${
                            canAfford ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                          }`}
                        >
                          {nextTier.costGold} {t.goldLabel}
                        </span>
                      ) : (
                        <span className="font-pixel font-bold text-[10px] text-[#3FE0A0] whitespace-nowrap">
                          ★ MAX
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {(() => {
                const focusToolId = UPGRADABLE_TOOLS[snapshot.shopSelectedIndex] ?? UPGRADABLE_TOOLS[0];
                const def = ITEM_CATALOG[focusToolId];
                const curLevel = Math.min(6, snapshot.toolLevels[focusToolId] ?? 1);
                const curTier = getToolTierDef(curLevel);
                const nextTier = getToolUpgradeRecipe(focusToolId, curLevel + 1);
                const maxDur = snapshot.toolMaxDurability[focusToolId] ?? getToolMaxDurability(curLevel);
                const curDur = Math.min(maxDur, snapshot.toolDurability[focusToolId] ?? maxDur);
                const repairCost = getToolRepairCost(curLevel, curDur, maxDur);
                const durPct = Math.round((curDur / Math.max(1, maxDur)) * 100);
                const durColor =
                  durPct > 55 ? '#3FE0A0' : durPct > 25 ? '#F2C94C' : '#E85D5D';
                const isAreaTool = focusToolId === 'hoe' || focusToolId === 'watering_can';
                const matDef = nextTier?.materialId ? ITEM_CATALOG[nextTier.materialId] : null;
                const matOwned = nextTier?.materialId ? countOwnedItem(nextTier.materialId) : 0;
                const secDef = nextTier?.secondaryMaterialId
                  ? ITEM_CATALOG[nextTier.secondaryMaterialId]
                  : null;
                const secOwned = nextTier?.secondaryMaterialId
                  ? countOwnedItem(nextTier.secondaryMaterialId)
                  : 0;
                const canUpgrade =
                  nextTier !== null &&
                  snapshot.gold >= nextTier.costGold &&
                  (!nextTier.materialId || matOwned >= nextTier.materialQty) &&
                  (!nextTier.secondaryMaterialId ||
                    secOwned >= (nextTier.secondaryMaterialQty ?? 0));
                const displayName = getToolDisplayName(focusToolId, curLevel, lang, def.names[lang]);
                const currentDesc = getToolTooltipDescription(
                  focusToolId,
                  curLevel,
                  lang,
                  isAreaTool ? curTier.areaSummary[lang] : curTier.strikeSummary[lang]
                );

                return (
                  <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start gap-2.5">
                        <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#3FE0A0]/70 flex items-center justify-center">
                          <HotbarItemIcon
                            itemId={focusToolId}
                            toolLevel={nextTier ? nextTier.level : curLevel}
                            className="w-8 h-8 pixel-canvas"
                          />
                        </div>
                        <div className="min-w-0">
                          <div
                            className="font-pixel text-[10px] font-bold mb-0.5"
                            style={{ color: curTier.accentColor }}
                          >
                            {t.toolUpgradeCurrentLabel}: Nv.{curLevel}/6 {curTier.names[lang]}
                          </div>
                          <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                            {displayName}
                          </h3>
                        </div>
                      </div>

                      <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                        {currentDesc}
                      </p>

                      {/* Live Durability & Watering Tank Info */}
                      <div className="bg-[#151110] border border-[#4A3528] p-2 flex flex-col gap-1 font-pixel text-[10px]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#EFE4CE]/75">
                            {lang === 'pt-BR' ? 'Durabilidade' : 'Durability'}
                          </span>
                          <span className="font-bold tabular-nums" style={{ color: durColor }}>
                            {curDur} / {maxDur} ({durPct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-[#0F0C0B] border border-[#4A3528]/80 overflow-hidden">
                          <div
                            className="h-full transition-all"
                            style={{ width: `${durPct}%`, backgroundColor: durColor }}
                          />
                        </div>
                        {focusToolId === 'watering_can' && (
                          <div className="flex items-center justify-between text-[#78C7F0] pt-0.5">
                            <span>{lang === 'pt-BR' ? 'Tanque de Água' : 'Water Tank'}</span>
                            <span className="tabular-nums font-bold">
                              {snapshot.wateringCanWater}/{curTier.waterTankCapacity}
                              {nextTier ? ` → ${nextTier.waterTankCapacity}` : ''}
                            </span>
                          </div>
                        )}
                      </div>

                      {nextTier ? (
                        <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1.5 font-pixel text-[11px]">
                          <div className="font-bold" style={{ color: nextTier.accentColor }}>
                            {t.toolUpgradeNextLabel}: Nv.{nextTier.level} {nextTier.names[lang]}
                          </div>
                          <div className="text-[#EFE4CE]/85 font-ui text-xs">
                            {isAreaTool ? nextTier.areaSummary[lang] : nextTier.strikeSummary[lang]}
                          </div>
                          <div className="text-[#3FE0A0] font-pixel text-[10px]">
                            {lang === 'pt-BR'
                              ? `Durabilidade sobe para ${nextTier.maxDurability} (restaurada ao forjar)`
                              : `Durability increases to ${nextTier.maxDurability} (restored on forge)`}
                          </div>
                          <div className="pt-1 flex items-center justify-between">
                            <span className="text-[#EFE4CE]/70">{t.toolUpgradeCostLabel}</span>
                            <span
                              className={`font-bold tabular-nums ${
                                snapshot.gold >= nextTier.costGold
                                  ? 'text-[#D9B45B]'
                                  : 'text-[#E87A7A]'
                              }`}
                            >
                              {nextTier.costGold} {t.goldLabel}
                            </span>
                          </div>
                          {matDef && (
                            <div className="flex items-center justify-between">
                              <span className="text-[#EFE4CE]/75 truncate">{matDef.names[lang]}</span>
                              <span
                                className={`font-bold tabular-nums ${
                                  matOwned >= nextTier.materialQty
                                    ? 'text-[#3FE0A0]'
                                    : 'text-[#E87A7A]'
                                }`}
                              >
                                {matOwned} / {nextTier.materialQty}
                              </span>
                            </div>
                          )}
                          {secDef && nextTier.secondaryMaterialQty && (
                            <div className="flex items-center justify-between">
                              <span className="text-[#EFE4CE]/75 truncate">{secDef.names[lang]}</span>
                              <span
                                className={`font-bold tabular-nums ${
                                  secOwned >= nextTier.secondaryMaterialQty
                                    ? 'text-[#3FE0A0]'
                                    : 'text-[#E87A7A]'
                                }`}
                              >
                                {secOwned} / {nextTier.secondaryMaterialQty}
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-[#4A3528]/80 font-pixel text-xs text-[#3FE0A0]">
                          ★ {t.toolUpgradeMaxBadge}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      {repairCost > 0 && (
                        <button
                          type="button"
                          disabled={snapshot.gold < repairCost}
                          onClick={() => onRepairTool?.(focusToolId)}
                          className={`w-full py-1.5 px-3 min-h-[36px] flex items-center justify-center gap-2 font-pixel text-xs whitespace-nowrap ${
                            snapshot.gold >= repairCost
                              ? 'bg-[#1D3228] border border-[#3FE0A0] text-[#3FE0A0] hover:bg-[#264234] cursor-pointer'
                              : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                          }`}
                        >
                          <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="font-num tabular-nums">
                            {lang === 'pt-BR'
                              ? `Reparar na Bigorna (${repairCost} ${t.goldLabel})`
                              : `Repair at Anvil (${repairCost} ${t.goldLabel})`}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={!canUpgrade}
                        onClick={() => onUpgradeTool?.(focusToolId)}
                        className={`w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap ${
                          canUpgrade
                            ? 'parchment-cta cursor-pointer'
                            : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                        }`}
                      >
                        {canUpgrade && (
                          <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                        )}
                        <span>{nextTier ? t.toolUpgradeButton : t.toolUpgradeMaxBadge}</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        ) : snapshot.shopTab === 'repair' && isForge ? (
          /* ================= UNIVERSAL EQUIPMENT & TOOL REPAIR TAB ================= */
          <div className="flex flex-col gap-2 min-h-0 flex-1 overflow-hidden">
            <div className="bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="font-ui text-[11px] text-[#EFE4CE]/85">
                {lang === 'pt-BR'
                  ? 'Bigorna Ferro-Frio: restaure 100% da durabilidade de ferramentas, armas e equipamentos usando Ouro + o material original da peça.'
                  : 'Cold-Iron Anvil: restore 100% durability of tools, weapons, and gear using Gold + the piece’s original forging material.'}
              </span>
            </div>

            {repairableItems.length === 0 ? (
              <div className="flex-1 bg-[#1D1816] border border-[#4A3528] flex flex-col items-center justify-center p-6 text-center gap-2">
                <Check className="w-8 h-8 text-[#3FE0A0]" aria-hidden="true" />
                <div className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base">
                  {lang === 'pt-BR'
                    ? 'Todos os seus itens estão com 100% de durabilidade!'
                    : 'All of your gear and tools are at 100% durability!'}
                </div>
                <p className="font-ui text-xs text-[#EFE4CE]/70 max-w-md">
                  {lang === 'pt-BR'
                    ? 'Quando ferramentas, armas, armaduras ou acessórios desgastarem ou quebrarem (0/Max), eles aparecerão aqui para conserto.'
                    : 'When tools, weapons, armor, or accessories wear down or break (0/Max), they will appear here for forging repair.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
                <div className="flex flex-col gap-1.5">
                  {repairableItems.map((entry, idx) => {
                    const def = ITEM_CATALOG[entry.itemId];
                    const isFocused = snapshot.shopSelectedIndex === idx;
                    const durPct = Math.round((entry.curDur / Math.max(1, entry.maxDur)) * 100);
                    const isBroken = entry.curDur <= 0;
                    const durColor = isBroken
                      ? '#FF4D4D'
                      : durPct > 55
                      ? '#3FE0A0'
                      : durPct > 25
                      ? '#F2C94C'
                      : '#E85D5D';
                    const displayName = entry.isUpgradable
                      ? getToolDisplayName(entry.itemId, entry.toolLevel, lang, def.names[lang])
                      : def.names[lang];
                    const recipe = entry.recipe!;
                    const matOwned = countOwnedItem(recipe.materialId);
                    const secOwned = recipe.secondaryMaterialId
                      ? countOwnedItem(recipe.secondaryMaterialId)
                      : 0;
                    const secOk =
                      !recipe.secondaryMaterialId ||
                      secOwned >= (recipe.secondaryMaterialQty ?? 1);
                    const canAfford =
                      snapshot.gold >= recipe.gold && matOwned >= recipe.materialQty && secOk;

                    return (
                      <button
                        key={entry.itemId}
                        type="button"
                        onMouseEnter={() => onSelectIndex(idx)}
                        onClick={() => onSelectIndex(idx)}
                        className={`cursor-pointer w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                          isFocused
                            ? 'bg-[#382E28] border-2 border-[#E8A849] shadow-[inset_0_0_10px_rgba(232,168,73,0.22)]'
                            : isBroken
                            ? 'bg-[#2C1A1A] border border-[#E85D5D]/80 hover:border-[#FF7373]'
                            : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="w-9 h-9 shrink-0 bg-[#1D1816] border border-[#4A3528] flex items-center justify-center relative">
                            <HotbarItemIcon
                              itemId={entry.itemId}
                              toolLevel={entry.toolLevel}
                              className={`w-7 h-7 pixel-canvas ${isBroken ? 'opacity-65 grayscale' : ''}`}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                                {displayName}
                              </span>
                              {isBroken && (
                                <span className="px-1.5 py-0.5 bg-[#8C1D1D] text-[#FFE2E2] font-pixel text-[9px] shrink-0">
                                  {lang === 'pt-BR' ? 'QUEBRADO' : 'BROKEN'}
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                              <div className="w-24 h-1.5 bg-[#14100E] border border-[#4A3528]/80 overflow-hidden">
                                <div
                                  className="h-full"
                                  style={{ width: `${durPct}%`, backgroundColor: durColor }}
                                />
                              </div>
                              <span className="font-pixel text-[9px] tabular-nums" style={{ color: durColor }}>
                                {entry.curDur}/{entry.maxDur}
                              </span>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`font-pixel font-bold text-xs tabular-nums whitespace-nowrap ${
                            canAfford ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                          }`}
                        >
                          {recipe.gold} {t.goldLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const focused =
                    repairableItems[snapshot.shopSelectedIndex] ?? repairableItems[0];
                  if (!focused || !focused.recipe) return null;
                  const def = ITEM_CATALOG[focused.itemId];
                  const recipe = focused.recipe;
                  const matDef = ITEM_CATALOG[recipe.materialId];
                  const matOwned = countOwnedItem(recipe.materialId);
                  const matLabel = matDef.names[lang];
                  const secDef = recipe.secondaryMaterialId
                    ? ITEM_CATALOG[recipe.secondaryMaterialId]
                    : null;
                  const secOwned = recipe.secondaryMaterialId
                    ? countOwnedItem(recipe.secondaryMaterialId)
                    : 0;
                  const secQty = recipe.secondaryMaterialQty ?? 1;
                  const secOk = !recipe.secondaryMaterialId || secOwned >= secQty;
                  const canAfford =
                    snapshot.gold >= recipe.gold && matOwned >= recipe.materialQty && secOk;
                  const isBroken = focused.curDur <= 0;
                  const durPct = Math.round((focused.curDur / Math.max(1, focused.maxDur)) * 100);
                  const durColor = isBroken
                    ? '#FF4D4D'
                    : durPct > 55
                    ? '#3FE0A0'
                    : durPct > 25
                    ? '#F2C94C'
                    : '#E85D5D';
                  const displayName = focused.isUpgradable
                    ? getToolDisplayName(focused.itemId, focused.toolLevel, lang, def.names[lang])
                    : def.names[lang];

                  return (
                    <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-start gap-2.5">
                          <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#E8A849]/75 flex items-center justify-center">
                            <HotbarItemIcon
                              itemId={focused.itemId}
                              toolLevel={focused.toolLevel}
                              className="w-8 h-8 pixel-canvas"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-pixel text-[10px] font-bold text-[#E8A849]">
                              {isBroken
                                ? lang === 'pt-BR'
                                  ? 'ESTADO: QUEBRADO (INUTILIZÁVEL)'
                                  : 'STATUS: BROKEN (UNUSABLE)'
                                : lang === 'pt-BR'
                                ? 'ESTADO: DESGASTADO'
                                : 'STATUS: WORN'}
                            </div>
                            <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                              {displayName}
                            </h3>
                          </div>
                        </div>

                        <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                          {def.descriptions[lang]}
                        </p>

                        <div className="bg-[#151110] border border-[#4A3528] p-2.5 flex flex-col gap-1.5 font-pixel text-[10px]">
                          <div className="flex items-center justify-between">
                            <span className="text-[#EFE4CE]/75">
                              {lang === 'pt-BR' ? 'Durabilidade Atual' : 'Current Durability'}
                            </span>
                            <span className="font-bold tabular-nums" style={{ color: durColor }}>
                              {focused.curDur} / {focused.maxDur} ({durPct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-[#0F0C0B] border border-[#4A3528]/80 overflow-hidden">
                            <div
                              className="h-full"
                              style={{ width: `${durPct}%`, backgroundColor: durColor }}
                            />
                          </div>
                          <div className="text-[#3FE0A0] pt-0.5">
                            {lang === 'pt-BR'
                              ? `Após conserto: ${focused.maxDur}/${focused.maxDur} (100%)`
                              : `After repair: ${focused.maxDur}/${focused.maxDur} (100%)`}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1.5 font-pixel text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className="text-[#EFE4CE]/75">
                              {lang === 'pt-BR' ? 'Mão de obra (Ouro)' : 'Forging Fee (Gold)'}
                            </span>
                            <span
                              className={`font-bold tabular-nums ${
                                snapshot.gold >= recipe.gold ? 'text-[#D9B45B]' : 'text-[#E87A7A]'
                              }`}
                            >
                              {recipe.gold} {t.goldLabel}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#EFE4CE]/75 truncate">{matLabel}</span>
                            <span
                              className={`font-bold tabular-nums ${
                                matOwned >= recipe.materialQty ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                              }`}
                            >
                              {matOwned} / {recipe.materialQty}
                            </span>
                          </div>
                          {secDef && (
                            <div className="flex items-center justify-between">
                              <span className="text-[#EFE4CE]/75 truncate">{secDef.names[lang]}</span>
                              <span
                                className={`font-bold tabular-nums ${
                                  secOwned >= secQty ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                                }`}
                              >
                                {secOwned} / {secQty}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onRepairUniversalItem?.(focused.itemId)}
                        className={`w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap ${
                          canAfford
                            ? 'parchment-cta cursor-pointer'
                            : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                        }`}
                      >
                        <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {lang === 'pt-BR' ? 'Consertar 100% na Forja' : 'Repair to 100% at Forge'}
                        </span>
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        ) : (
          /* ================= SELL HARVESTED CROPS TAB ================= */
          <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
            {sellableSlots.length === 0 ? (
              <div className="md:col-span-2 bg-[#1D1816] border border-[#4A3528] p-6 flex flex-col items-center justify-center text-center gap-2">
                <Sprout className="w-7 h-7 text-[#D9B45B]/60" aria-hidden="true" />
                <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/80 max-w-md">
                  {t.shopNoSellableCrops}
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1.5">
                  {sellableSlots.map((slot, listIdx) => {
                    if (!slot.id) return null;
                    const def = ITEM_CATALOG[slot.id];
                    const isFocused = snapshot.shopSelectedIndex === listIdx;
                    const unitPrice = getSellUnitPrice(def.sellPrice ?? 0, def.kind);

                    return (
                      <button
                        key={slot.index}
                        type="button"
                        onMouseEnter={() => onSelectIndex(listIdx)}
                        onClick={() => onSelectIndex(listIdx)}
                        className={`cursor-pointer w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                          isFocused
                            ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.3)]'
                            : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 shrink-0 bg-[#1D1816] border border-[#4A3528] flex items-center justify-center">
                            <HotbarItemIcon itemId={slot.id} className="w-7 h-7 pixel-canvas" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                              {def.names[lang]}
                            </div>
                            <div className="font-pixel text-[10px] text-[#EFE4CE]/70 mt-0.5 tabular-nums">
                              ×{slot.quantity ?? 0} {t.shopOwnedLabel}
                            </div>
                          </div>
                        </div>

                        <span className="font-pixel font-bold text-xs sm:text-sm text-[#D9B45B] tabular-nums whitespace-nowrap">
                          {unitPrice} {t.goldLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
                  {focusedSellSlot && focusedSellDef && (
                    <>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-start gap-2.5">
                          <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#D9B45B]/75 flex items-center justify-center">
                            <HotbarItemIcon
                              itemId={focusedSellDef.id}
                              className="w-8 h-8 pixel-canvas"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-pixel text-[10px] text-[#D9B45B] mb-0.5">
                              {getSellCategoryLabel(focusedSellDef.kind)} · ×
                              {focusedSellSlot.quantity ?? 0}
                            </div>
                            <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                              {focusedSellDef.names[lang]}
                            </h3>
                          </div>
                        </div>

                        <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                          {focusedSellDef.descriptions[lang]}
                        </p>

                        <div className="pt-2 border-t border-[#4A3528]/80 flex items-center justify-between font-pixel text-xs">
                          <span className="text-[#EFE4CE]/70">{t.shopPriceLabel}</span>
                          <span className="text-[#D9B45B] font-bold tabular-nums">
                            {getSellUnitPrice(focusedSellDef.sellPrice ?? 0, focusedSellDef.kind)}{' '}
                            {t.goldLabel}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSell(snapshot.shopSelectedIndex, false)}
                          className="parchment-cta cursor-pointer w-full py-1.5 px-3 min-h-[38px] flex items-center justify-center gap-2 font-pixel text-xs whitespace-nowrap"
                        >
                          <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                          <span className="font-num tabular-nums">
                            {t.shopSellOneAction} (+
                            {getSellUnitPrice(focusedSellDef.sellPrice ?? 0, focusedSellDef.kind)})
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSell(snapshot.shopSelectedIndex, true)}
                          className="parchment-button cursor-pointer w-full py-1.5 px-3 min-h-[38px] flex items-center justify-center gap-2 font-pixel text-xs whitespace-nowrap"
                        >
                          <ControlPromptBadge isXbox={isXbox} xboxButton="X" keyboardKey="C" />
                          <span className="font-num tabular-nums">
                            {t.shopSellAllAction} (+
                            {getSellUnitPrice(focusedSellDef.sellPrice ?? 0, focusedSellDef.kind) *
                              (focusedSellSlot.quantity ?? 0)}
                            )
                          </span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* Footer Prompts */}
        <div className="pt-2 border-t border-[#4A3528] flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <div className="flex flex-wrap items-center gap-3">
            {shopDef.supportsSellTab && (
              <span className="inline-flex items-center gap-1">
                <ControlPromptBadge isXbox={isXbox} xboxButton="LBRB" keyboardKey="Q / E" />
                <span>{t.promptTabs}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
              <span>
                {snapshot.shopTab === 'buy'
                  ? t.shopBuyAction
                  : snapshot.shopTab === 'upgrades'
                  ? t.toolUpgradeButton
                  : snapshot.shopTab === 'repair'
                  ? lang === 'pt-BR'
                    ? 'Consertar Peça'
                    : 'Repair Item'
                  : t.shopSellOneAction}
              </span>
            </span>
            {snapshot.shopTab === 'sell' && sellableSlots.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <ControlPromptBadge isXbox={isXbox} xboxButton="X" keyboardKey="C" />
                <span>{t.shopSellAllAction}</span>
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
