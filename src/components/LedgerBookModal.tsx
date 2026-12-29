import {
  ArrowLeftRight,
  Award,
  Baby,
  Backpack,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dumbbell,
  Fish,
  Footprints,
  Gift,
  Hammer,
  Heart,
  Landmark,
  Lock,
  Scale,
  Shield,
  Shirt,
  Sparkles,
  Sword,
  Trash2,
  Trophy,
  User,
  Users,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { ASSET_MANIFEST, getLoadedAssetUrl } from '../assetManager';
import { getCosmeticById } from '../cosmeticsRegistry';
import { BUILDING_UPGRADE_CATALOG } from '../data/blueprints';
import { ECONOMY_DATA } from '../data/economy';
import { NPC_NARRATIVE_CATALOG } from '../data/npcStories';
import { PLUSHIE_CATALOG } from '../data/plushies';
import { OUTFIT_CATALOG, OutfitId } from '../data/shops';
import {
  composeRagnarokSheet,
  getRagnarokAccessoryAsset,
  getRagnarokAnchors,
  getRagnarokAssetKeys,
  loadRagnarokAnchors,
} from '../playerCustomizer';
import {
  EQUIP_SLOT_ORDER,
  EquipSlotId,
  formatGearBonusSummary,
  GEAR_STATS_CATALOG,
  getToolDisplayName,
  getToolMaxDurability,
  getToolTooltipDescription,
} from '../equipment';
import { ACHIEVEMENTS_CATALOG } from '../game/achievements';
import { MACHINE_CRAFT_RECIPES } from '../game/automation';
import {
  CARD_CHAPTERS,
  CARD_MILESTONES,
  CARD_SEASON_META,
  CARD_SEASONS_ORDER,
  CardSeason,
  getCardsForChapter,
  getCardsForSeason,
  LEGEND_CARDS_CATALOG,
} from '../game/cards';
import {
  ATTRIBUTE_CATALOG,
  ATTRIBUTE_ORDER,
  getProfessionDef,
  SKILL_CATALOG,
} from '../game/characterStats';
import {
  ALL_UPGRADABLE_TOOL_IDS,
  GameSnapshot,
  LedgerTab,
  UpgradableToolId,
} from '../game/config';
import { HOTBAR_SIZE, ITEM_CATALOG, ItemId } from '../game/farming';
import { FISH_SPECIES } from '../game/fishing';
import { TranslationDictionary } from '../game/i18n';
import { formatDialogue, resolveDisplayName } from '../pronouns';
import {
  DEEP_ROMANCE_NPC_IDS,
  FRIENDSHIP_FULL_POINTS,
  NPC_CATALOG,
  NpcId,
  RELATIONSHIP_CONFIG,
} from '../relationships';
import { CardArtwork } from './CardArtFallback';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';
import { WorldMapView } from './WorldMapModal';

const UPGRADABLE_TOOL_IDS: ReadonlySet<string> = new Set<UpgradableToolId>(ALL_UPGRADABLE_TOOL_IDS);

interface LedgerBookModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onClose: () => void;
  onSelectTab: (tab: LedgerTab) => void;
  onSelectInventorySlot: (index: number) => void;
  onEatItem: (index: number) => void;
  onEquipItem: (index: number) => void;
  onSwapInventorySlots?: (indexA: number, indexB: number) => void;
  onDiscardInventorySlot?: (index: number) => void;
  onClearBackpack?: () => void;
  onSelectEquipSlot: (slotIndex: number) => void;
  onInteractEquipSlot: (slotIndex: number) => void;
  onSelectAlbumCard: (index: number) => void;
  onAskToDate: (npcId: NpcId) => void;
  onPropose: (npcId: NpcId) => void;
  onStartFamilyQuest: (npcId: NpcId) => void;
  onCompleteNpcQuest?: (questId: string) => void;
  onCraftMachine: (recipeId: string) => void;
}

/**
 * Live 4-Direction Customized Protagonist Preview Canvas for the Wardrobe / Cosmetics Tab.
 * Shows the exact 100% uniform tunic recolor & wearable accessories across Front, Left, Right, Back.
 */
function WardrobePreviewCanvas({
  snapshot,
  previewOutfitId,
  previewAccessoryId,
  directionRow,
}: {
  snapshot: GameSnapshot;
  previewOutfitId: string | null;
  previewAccessoryId: string | null;
  directionRow: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeHairStyle =
    snapshot.playerAppearance.modularHairStyle ?? snapshot.playerAppearance.hairStyle;
  const { bodyKey, headKey, isDedicatedOutfitBody } = getRagnarokAssetKeys(
    snapshot.playerAppearance.gender,
    previewOutfitId,
    { hairStyle: activeHairStyle }
  );
  const bodyUrl = getLoadedAssetUrl(bodyKey) ?? ASSET_MANIFEST[bodyKey]?.path ?? null;
  const headUrl = getLoadedAssetUrl(headKey) ?? ASSET_MANIFEST[headKey]?.path ?? null;

  const previewHdAcc = getRagnarokAccessoryAsset(previewAccessoryId);
  const helmetHdAcc =
    previewHdAcc?.layer !== 'front'
      ? getRagnarokAccessoryAsset(snapshot.equipment.helmet ?? null)
      : null;
  const activeCloakKey =
    previewHdAcc?.layer === 'back_except_down_clasp' ? previewHdAcc.assetKey : null;
  const activeHeadAccKey =
    previewHdAcc?.layer === 'front'
      ? previewHdAcc.assetKey
      : helmetHdAcc?.layer === 'front'
      ? helmetHdAcc.assetKey
      : null;
  const cloakUrl = activeCloakKey
    ? getLoadedAssetUrl(activeCloakKey) ?? ASSET_MANIFEST[activeCloakKey]?.path ?? null
    : null;
  const headAccUrl = activeHeadAccKey
    ? getLoadedAssetUrl(activeHeadAccKey) ?? ASSET_MANIFEST[activeHeadAccKey]?.path ?? null
    : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !bodyUrl || !headUrl) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    let bodyLoaded = false;
    let headLoaded = false;
    let cloakLoaded = !cloakUrl;
    let headAccLoaded = !headAccUrl;
    const bodyImg = new Image();
    const headImg = new Image();
    const cloakImg = cloakUrl ? new Image() : null;
    const headAccImg = headAccUrl ? new Image() : null;
    bodyImg.crossOrigin = 'anonymous';
    headImg.crossOrigin = 'anonymous';
    if (cloakImg) cloakImg.crossOrigin = 'anonymous';
    if (headAccImg) headAccImg.crossOrigin = 'anonymous';

    const renderPreview = () => {
      if (cancelled || !bodyLoaded || !headLoaded || !cloakLoaded || !headAccLoaded) return;
      const hasComposedCloak = Boolean(cloakImg && cloakImg.complete && cloakImg.naturalWidth > 0);
      const hasComposedHeadAcc = Boolean(
        headAccImg && headAccImg.complete && headAccImg.naturalWidth > 0
      );
      const custom = composeRagnarokSheet(
        bodyImg,
        headImg,
        getRagnarokAnchors(),
        snapshot.playerAppearance.skinTone,
        snapshot.playerAppearance.gender,
        {
          hairColor: snapshot.playerAppearance.hairColor,
          outfitId: previewOutfitId,
          starterOutfitColor: snapshot.playerAppearance.starterOutfitColor,
          equippedArmorId: snapshot.equipment.armor ?? null,
          isDedicatedOutfitBody,
          cloakImg: hasComposedCloak ? cloakImg : null,
          headAccessoryImg: hasComposedHeadAcc ? headAccImg : null,
        }
      );
      const fw = Math.floor(custom.width / 4);
      const fh = Math.floor(custom.height / 4);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;

      // Ground pedestal shadow
      ctx.fillStyle = 'rgba(12, 18, 26, 0.55)';
      ctx.beginPath();
      ctx.ellipse(64, 110, 26, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      const drawW = 92;
      const drawH = 92;
      const drawX = Math.round(64 - drawW * 0.5);
      const drawY = Math.round(112 - drawH);

      ctx.drawImage(
        custom,
        0,
        directionRow * fh,
        fw,
        fh,
        drawX,
        drawY,
        drawW,
        drawH
      );

      // Helper to asynchronously layer crisp HD PNG gear/hat/weapon sprites onto the 4-direction preview
      const drawOverlayPng = (
        assetKey: Parameters<typeof getLoadedAssetUrl>[0],
        dx: number,
        dy: number,
        dw: number,
        dh: number
      ) => {
        const url = getLoadedAssetUrl(assetKey);
        if (!url) return false;
        const ov = new Image();
        ov.crossOrigin = 'anonymous';
        ov.onload = () => {
          if (cancelled) return;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(ov, dx, dy, dw, dh);
        };
        ov.src = url;
        return true;
      };

      // Visual overlays for all 6 equipped RPG gear slots (Helmet, Armor, Boots, Weapon, Amulet)
      const eq = snapshot.equipment;
      const acc = previewAccessoryId ? getCosmeticById(previewAccessoryId) : null;

      if (eq.amulet) {
        const isEmeraldShadow = eq.amulet === 'gear_shadow_emerald_amulet';
        const amuletColor = isEmeraldShadow
          ? '#3FE0A0'
          : eq.amulet === 'gear_occult_amulet'
          ? '#B469F5'
          : eq.amulet === 'gear_amulet_mist'
          ? '#3FE0A0'
          : '#F2C94C';
        const aura = ctx.createRadialGradient(64, drawY + 48, 2, 64, drawY + 48, isEmeraldShadow ? 24 : 18);
        aura.addColorStop(0, `${amuletColor}77`);
        aura.addColorStop(1, `${amuletColor}00`);
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(64, drawY + 48, isEmeraldShadow ? 24 : 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = amuletColor;
        ctx.beginPath();
        ctx.arc(64, drawY + 48, isEmeraldShadow ? 4.2 : 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (eq.armor) {
        const trimColor =
          eq.armor === 'gear_crystal_armor'
            ? '#7FFFD4'
            : eq.armor === 'gear_royal_gala'
            ? '#F2C94C'
            : eq.armor === 'gear_gothic_coat'
            ? '#C0A464'
            : eq.armor === 'gear_armor_plate'
            ? '#E4EEF7'
            : '#D9B45B';
        // Crisp shoulder/collar trim (the entire tunic sprite itself is recolored natively via getCustomizedPlayerSheet!)
        ctx.fillStyle = trimColor;
        ctx.fillRect(49, drawY + 39, 7, 3);
        ctx.fillRect(72, drawY + 39, 7, 3);
      }
      if (eq.boots || acc?.accessoryKind === 'winged_boots') {
        if (eq.boots === 'gear_winged_boots' || acc?.accessoryKind === 'winged_boots') {
          ctx.fillStyle = '#7A4E2D';
          ctx.fillRect(50, drawY + drawH - 15, 11, 9);
          ctx.fillRect(67, drawY + drawH - 15, 11, 9);
          ctx.fillStyle = '#FFF0B8';
          ctx.fillRect(43, drawY + drawH - 16, 7, 5);
          ctx.fillRect(78, drawY + drawH - 16, 7, 5);
        } else {
          const bootColor = eq.boots === 'gear_boots_iron' ? '#70859B' : '#3FE0A0';
          ctx.fillStyle = bootColor;
          ctx.fillRect(50, drawY + drawH - 15, 11, 9);
          ctx.fillRect(67, drawY + drawH - 15, 11, 9);
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(50, drawY + drawH - 15, 11, 2);
          ctx.fillRect(67, drawY + drawH - 15, 11, 2);
        }
      }
      if (eq.weapon) {
        const weaponAssetMap: Partial<Record<string, Parameters<typeof getLoadedAssetUrl>[0]>> = {
          gear_forest_bow: 'weaponArcoBosque',
          gear_shadow_blade: 'weaponAdagaSombras',
          gear_solar_sword: 'weaponEspadaSolarMitica',
          gear_sword_mist: 'gearSwordMist',
          gear_mist_staff: 'gearCajadoBruma',
          gear_war_hammer: 'gearMarteloGuerra',
          gear_sword_iron: 'uiSword',
        };
        const wKey = weaponAssetMap[eq.weapon];
        if (!wKey || !drawOverlayPng(wKey, 76, drawY + 34, 34, 34)) {
          const bladeColor =
            eq.weapon === 'gear_shadow_blade'
              ? '#9B5DE5'
              : eq.weapon === 'gear_solar_sword'
              ? '#FFE27A'
              : eq.weapon === 'gear_sword_mist' || eq.weapon === 'gear_mist_staff' || eq.weapon === 'gear_forest_bow'
              ? '#3FE0A0'
              : eq.weapon === 'gear_sword_iron'
              ? '#CBD8E6'
              : '#D9A760';
          ctx.save();
          ctx.translate(82, drawY + 58);
          ctx.rotate(-0.35);
          ctx.fillStyle = bladeColor;
          ctx.fillRect(-2, -24, 5, 24);
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(-6, -2, 13, 3);
          ctx.fillStyle = '#5C3D26';
          ctx.fillRect(-1.5, 1, 4, 8);
          ctx.restore();
        }
      }
      if (
        eq.helmet &&
        !hasComposedHeadAcc &&
        acc?.accessoryKind !== 'straw_hat' &&
        acc?.accessoryKind !== 'witch_hat'
      ) {
        const drewHat =
          eq.helmet === 'gear_straw_hat'
            ? drawOverlayPng('accChapeuPalha', 37, drawY - 10, 54, 42)
            : eq.helmet === 'gear_witch_hat'
            ? drawOverlayPng('accChapeuBruxo', 36, drawY - 18, 56, 48)
            : eq.helmet === 'gear_helmet_iron'
            ? drawOverlayPng('gearHelmetIron', 44, drawY - 6, 40, 36)
            : false;
        if (!drewHat) {
          const helmColor = eq.helmet === 'gear_helmet_iron' ? '#A4B8CC' : '#7A5434';
          ctx.fillStyle = helmColor;
          ctx.beginPath();
          ctx.arc(64, drawY + 19, 15, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#D9B45B';
          ctx.fillRect(49, drawY + 17, 30, 3);
        }
      }

      // Accessory visual overlay in preview (skip hats/cloaks already composed natively in HD v4 sheet)
      if (acc?.accessoryKind === 'emerald_aura' || acc?.accessoryKind === 'emerald_shadow_amulet') {
        const grad = ctx.createRadialGradient(64, 68, 6, 64, 68, 46);
        grad.addColorStop(0, 'rgba(63, 224, 160, 0.34)');
        grad.addColorStop(1, 'rgba(63, 224, 160, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(64, 68, 46, 0, Math.PI * 2);
        ctx.fill();
      } else if (acc?.accessoryKind === 'straw_hat' && !hasComposedHeadAcc) {
        if (!drawOverlayPng('accChapeuPalha', 37, drawY - 10, 54, 42)) {
          ctx.fillStyle = '#D9B15E';
          ctx.beginPath();
          ctx.ellipse(64, drawY + 18, 22, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#C69742';
          ctx.fillRect(52, drawY + 6, 24, 12);
          ctx.fillStyle = '#A63A32';
          ctx.fillRect(52, drawY + 13, 24, 4);
        }
      } else if (acc?.accessoryKind === 'witch_hat' && !hasComposedHeadAcc) {
        if (!drawOverlayPng('accChapeuBruxo', 36, drawY - 18, 56, 48)) {
          ctx.fillStyle = '#2A2344';
          ctx.beginPath();
          ctx.ellipse(64, drawY + 18, 22, 7, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(50, drawY + 17);
          ctx.lineTo(78, drawY + 17);
          ctx.lineTo(66, drawY - 6);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#3FE0A0';
          ctx.fillRect(53, drawY + 13, 22, 3);
        }
      } else if (acc?.accessoryKind === 'solar_crown' && !hasComposedHeadAcc) {
        ctx.fillStyle = '#F2C94C';
        ctx.fillRect(52, drawY + 11, 24, 5);
        ctx.fillRect(52, drawY + 4, 4, 7);
        ctx.fillRect(62, drawY + 1, 4, 10);
        ctx.fillRect(72, drawY + 4, 4, 7);
        ctx.fillStyle = '#3FE0A0';
        ctx.fillRect(62, drawY + 12, 4, 3);
      } else if (acc?.accessoryKind === 'mist_cloak' && !hasComposedCloak) {
        ctx.fillStyle = 'rgba(42, 74, 96, 0.72)';
        ctx.beginPath();
        ctx.moveTo(49, drawY + 38);
        ctx.lineTo(79, drawY + 38);
        ctx.lineTo(84, 100);
        ctx.lineTo(44, 100);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#D9B45B';
        ctx.fillRect(59, drawY + 36, 10, 4);
      }
    };

    const cleanupAnchors = loadRagnarokAnchors(renderPreview);
    bodyImg.onload = () => {
      bodyLoaded = true;
      renderPreview();
    };
    headImg.onload = () => {
      headLoaded = true;
      renderPreview();
    };
    if (cloakImg && cloakUrl) {
      cloakImg.onload = () => {
        cloakLoaded = true;
        renderPreview();
      };
      cloakImg.onerror = () => {
        cloakLoaded = true;
        renderPreview();
      };
      cloakImg.src = cloakUrl;
    }
    if (headAccImg && headAccUrl) {
      headAccImg.onload = () => {
        headAccLoaded = true;
        renderPreview();
      };
      headAccImg.onerror = () => {
        headAccLoaded = true;
        renderPreview();
      };
      headAccImg.src = headAccUrl;
    }
    bodyImg.src = bodyUrl;
    headImg.src = headUrl;

    return () => {
      cancelled = true;
      cleanupAnchors();
    };
  }, [
    bodyUrl,
    headUrl,
    cloakUrl,
    headAccUrl,
    isDedicatedOutfitBody,
    snapshot.playerAppearance,
    snapshot.equipment,
    previewOutfitId,
    previewAccessoryId,
    directionRow,
  ]);

  return (
    <canvas
      ref={canvasRef}
      width={128}
      height={128}
      className="w-28 h-28 sm:w-32 sm:h-32 pixel-canvas mx-auto"
    />
  );
}

/**
 * "Livro-Caixa" — Unified Cozy-Gothic Player Ledger Modal (strictly inside 90% Title-Safe Area).
 */
export function LedgerBookModal({
  snapshot,
  t,
  onClose,
  onSelectTab,
  onSelectInventorySlot,
  onEatItem,
  onEquipItem,
  onSwapInventorySlots,
  onDiscardInventorySlot,
  onClearBackpack,
  onSelectEquipSlot,
  onInteractEquipSlot,
  onSelectAlbumCard,
  onAskToDate,
  onPropose,
  onStartFamilyQuest,
  onCompleteNpcQuest,
  onCraftMachine,
}: LedgerBookModalProps) {
  const [activeCardChapter, setActiveCardChapter] = useState<number>(1);
  const [dragSourceIndex, setDragSourceIndex] = useState<number | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [dragOverEquip, setDragOverEquip] = useState<boolean>(false);
  const dragMetaRef = useRef<{
    sourceIndex: number;
    startX: number;
    startY: number;
    active: boolean;
    overIndex: number | null;
    overEquip: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);
  const dragLatestRef = useRef({
    onSwapInventorySlots,
    onSelectInventorySlot,
    onEquipItem,
    inventorySlots: snapshot.inventorySlots,
  });
  dragLatestRef.current = {
    onSwapInventorySlots,
    onSelectInventorySlot,
    onEquipItem,
    inventorySlots: snapshot.inventorySlots,
  };
  const [confirmDiscardIndex, setConfirmDiscardIndex] = useState<number | null>(null);
  const [confirmClearBag, setConfirmClearBag] = useState<boolean>(false);
  const [activeCardSeason, setActiveCardSeason] = useState<CardSeason | null>(null);
  const isXbox = snapshot.activeInput === 'gamepad';
  const lang = snapshot.language;

  useEffect(() => {
    if (dragSourceIndex === null) return;

    const resetDrag = () => {
      dragMetaRef.current = null;
      setDragSourceIndex(null);
      setDragPos(null);
      setDragOverIndex(null);
      setDragOverEquip(false);
    };

    const handlePointerMove = (ev: PointerEvent) => {
      const meta = dragMetaRef.current;
      if (!meta) return;
      if (!meta.active) {
        if (Math.hypot(ev.clientX - meta.startX, ev.clientY - meta.startY) < 5) {
          return;
        }
        meta.active = true;
      }

      setDragPos({ x: ev.clientX, y: ev.clientY });

      let hoveredSlot: number | null = null;
      let hoveredEquip = false;
      const srcSlot = dragLatestRef.current.inventorySlots[meta.sourceIndex];
      const isGearSource = srcSlot?.kind === 'gear';

      const elems = document.elementsFromPoint(ev.clientX, ev.clientY);
      for (const el of elems) {
        if (!(el instanceof HTMLElement)) continue;
        const slotAttr = el.dataset.invSlotIndex;
        if (slotAttr !== undefined) {
          const parsed = Number.parseInt(slotAttr, 10);
          if (!Number.isNaN(parsed)) {
            hoveredSlot = parsed;
            break;
          }
        }
        if (isGearSource && el.dataset.equipDropZone === 'true') {
          hoveredEquip = true;
          break;
        }
      }

      meta.overIndex = hoveredSlot;
      meta.overEquip = hoveredEquip;
      setDragOverIndex(hoveredSlot);
      setDragOverEquip(hoveredEquip);
    };

    const handlePointerUp = () => {
      const meta = dragMetaRef.current;
      if (!meta) {
        resetDrag();
        return;
      }
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 0);

      const {
        onSwapInventorySlots: swapFn,
        onSelectInventorySlot: selectFn,
        onEquipItem: equipFn,
        inventorySlots: slots,
      } = dragLatestRef.current;

      if (meta.active) {
        if (meta.overEquip && slots[meta.sourceIndex]?.kind === 'gear') {
          equipFn(meta.sourceIndex);
        } else if (meta.overIndex !== null && meta.overIndex !== meta.sourceIndex) {
          swapFn?.(meta.sourceIndex, meta.overIndex);
          selectFn(meta.overIndex);
        }
      } else {
        setConfirmDiscardIndex(null);
        selectFn(meta.sourceIndex);
      }
      resetDrag();
    };

    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        resetDrag();
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', resetDrag);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', resetDrag);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dragSourceIndex]);

  useEffect(() => {
    if (snapshot.ledgerTab !== 'inventory' && dragSourceIndex !== null) {
      dragMetaRef.current = null;
      setDragSourceIndex(null);
      setDragPos(null);
      setDragOverIndex(null);
      setDragOverEquip(false);
    }
  }, [snapshot.ledgerTab, dragSourceIndex]);

  const getToolLevelForItem = (itemId: ItemId | null): number | undefined => {
    if (!itemId || !UPGRADABLE_TOOL_IDS.has(itemId)) return undefined;
    return snapshot.toolLevels[itemId as UpgradableToolId] ?? 1;
  };

  const countOwnedItem = (itemId: ItemId): number => {
    let total = 0;
    for (const slot of snapshot.inventorySlots) {
      if (slot.id === itemId && slot.quantity !== null) total += slot.quantity;
    }
    return total;
  };

  const focusedInvSlot =
    snapshot.inventorySlots[snapshot.inventorySelectedIndex] ?? snapshot.inventorySlots[0];
  const focusedItemDef = focusedInvSlot?.id ? ITEM_CATALOG[focusedInvSlot.id] : null;
  const focusedToolLevel = getToolLevelForItem(focusedItemDef?.id ?? null);
  const isFocusedEdible =
    focusedItemDef !== null &&
    focusedItemDef.energyRestore !== null &&
    (focusedInvSlot?.quantity ?? 0) > 0;
  const isFocusedInHotbar = snapshot.inventorySelectedIndex < HOTBAR_SIZE;
  const sellPriceDisplay =
    focusedItemDef?.sellPrice !== null && focusedItemDef?.sellPrice !== undefined
      ? focusedItemDef.kind === 'crop' && snapshot.card01BonusActive
        ? Math.round(focusedItemDef.sellPrice * 1.1)
        : focusedItemDef.sellPrice
      : null;

  const selectedCard =
    LEGEND_CARDS_CATALOG[snapshot.albumSelectedIndex] ?? LEGEND_CARDS_CATALOG[0];
  const selectedCardUnlocked = snapshot.unlockedCardIds.includes(selectedCard.id);

  const rel = snapshot.relationships;
  const totalRep = rel.benefactor + rel.tycoon;
  const benefactorPct = totalRep > 0 ? Math.round((rel.benefactor / totalRep) * 100) : 50;
  const civicProfileLabel =
    rel.civicProfile === 'benefactor'
      ? t.reputationBenefactor
      : rel.civicProfile === 'tycoon'
      ? t.reputationTycoon
      : t.reputationBalanced;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.ledgerTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/76 p-1.5 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,800px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header Bar: Title + 3-Tab Switcher ([LB / RB]) + Close */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Backpack className="w-4 h-4 sm:w-5 sm:h-5 text-[#D9B45B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.9rem,1.55vw,1.2rem)] leading-tight truncate">
                {t.ledgerTitle}
              </h2>
              <p className="font-ui text-[#EFE4CE]/70 text-[clamp(0.56rem,0.88vw,0.72rem)] truncate">
                {t.ledgerSubtitle}
              </p>
            </div>
          </div>

          {/* Rotational Tab Carousel navigable via < / > arrows, [LB / RB], [Q / E], or direct click */}
          {(() => {
            const caughtFishCount = FISH_SPECIES.filter(
              (f) => (snapshot.fishingAlbum[f.id]?.caughtCount ?? 0) > 0
            ).length;
            const metNpcsCount = snapshot.relationships.npcs.filter((n) => n.met).length;
            const carouselTabs: ReadonlyArray<{
              id: LedgerTab;
              label: string;
              count?: string;
              icon: typeof Backpack;
            }> = [
              {
                id: 'inventory',
                label: lang === 'pt-BR' ? 'Mochila' : 'Bag',
                count: `${snapshot.inventorySlots.length}`,
                icon: Backpack,
              },
              {
                id: 'crafting',
                label: lang === 'pt-BR' ? 'Fabricação' : 'Crafting',
                icon: Hammer,
              },
              {
                id: 'character',
                label: t.ledgerTabCharacter,
                icon: User,
              },
              {
                id: 'characters',
                label: lang === 'pt-BR' ? 'Personagens' : 'Characters',
                count: `${metNpcsCount}/${snapshot.relationships.npcs.length}`,
                icon: BookOpen,
              },
              {
                id: 'map',
                label: t.ledgerTabMap,
                icon: Compass,
              },
              {
                id: 'cards',
                label: t.cardsHudLabel,
                count: `${snapshot.unlockedCardIds.length}/${LEGEND_CARDS_CATALOG.length}`,
                icon: Sparkles,
              },
              {
                id: 'fishing',
                label: lang === 'pt-BR' ? 'Pesca' : 'Fishing',
                count: `${caughtFishCount}/${FISH_SPECIES.length}`,
                icon: Fish,
              },
              {
                id: 'plushies',
                label: lang === 'pt-BR' ? 'Pelúcias' : 'Plushies',
                count: `${snapshot.unlockedPlushieIds.length}/20`,
                icon: Gift,
              },
              {
                id: 'relationships',
                label: t.ledgerTabRelationships,
                icon: Users,
              },
              {
                id: 'goals',
                label: t.ledgerTabGoals,
                icon: Landmark,
              },
              {
                id: 'achievements',
                label: t.ledgerTabAchievements,
                count: `${snapshot.unlockedAchievementIds.length}/${ACHIEVEMENTS_CATALOG.length}`,
                icon: Trophy,
              },
            ];
            const totalTabs = carouselTabs.length;
            const activeIdx = Math.max(
              0,
              carouselTabs.findIndex((tb) => tb.id === snapshot.ledgerTab)
            );
            const rotateTab = (delta: number) => {
              const nextIdx = (activeIdx + delta + totalTabs) % totalTabs;
              onSelectTab(carouselTabs[nextIdx].id);
            };
            // Always show a rotational 5-slot window centered cleanly on the active tab so nothing clips or overflows!
            const visibleOffsets = [-2, -1, 0, 1, 2];

            return (
              <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 max-w-full">
                <div className="hidden sm:flex items-center shrink-0">
                  <ControlPromptBadge isXbox={isXbox} xboxButton="LB" keyboardKey="Q" />
                </div>

                <button
                  type="button"
                  onClick={() => rotateTab(-1)}
                  aria-label={lang === 'pt-BR' ? 'Aba anterior' : 'Previous tab'}
                  title={lang === 'pt-BR' ? 'Aba anterior (Q / LB)' : 'Previous tab (Q / LB)'}
                  className="parchment-button cursor-pointer p-1.5 text-[#D9B45B] hover:text-[#EFE4CE] shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div
                  role="tablist"
                  aria-label={lang === 'pt-BR' ? 'Abas do Menu' : 'Menu Tabs'}
                  className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-0.5 px-0.5 min-w-0"
                >
                  {visibleOffsets.map((offset) => {
                    const idx = (activeIdx + offset + totalTabs) % totalTabs;
                    const tabDef = carouselTabs[idx];
                    const IconComp = tabDef.icon;
                    const isActive = offset === 0;
                    const isEdge = Math.abs(offset) === 2;
                    return (
                      <button
                        key={`${tabDef.id}-${offset}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onSelectTab(tabDef.id)}
                        className={`cursor-pointer px-2 sm:px-2.5 py-1.5 font-ui font-semibold text-[11px] sm:text-xs flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[#3A2D24] border-2 border-[#D9B45B] text-[#F5CC58] shadow-[0_0_12px_rgba(217,180,91,0.28)]'
                            : isEdge
                            ? 'hidden md:flex bg-[#1A1513] border border-[#4A3528]/70 text-[#EFE4CE]/60 hover:text-[#EFE4CE] hover:border-[#D9B45B]/60'
                            : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:text-[#EFE4CE] hover:border-[#D9B45B]/70'
                        }`}
                      >
                        <IconComp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{tabDef.label}</span>
                        {tabDef.count && (
                          <span
                            className={`font-num tabular-nums text-[10px] sm:text-[11px] font-bold ${
                              isActive ? 'text-[#3FE0A0]' : 'text-[#D9B45B]/80'
                            }`}
                          >
                            ({tabDef.count})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => rotateTab(1)}
                  aria-label={lang === 'pt-BR' ? 'Próxima aba' : 'Next tab'}
                  title={lang === 'pt-BR' ? 'Próxima aba (E / RB)' : 'Next tab (E / RB)'}
                  className="parchment-button cursor-pointer p-1.5 text-[#D9B45B] hover:text-[#EFE4CE] shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="hidden sm:flex items-center shrink-0">
                  <ControlPromptBadge isXbox={isXbox} xboxButton="RB" keyboardKey="E" />
                </div>

                <span className="hidden lg:inline-block font-num tabular-nums text-[11px] font-semibold text-[#EFE4CE]/65 px-1 shrink-0">
                  {activeIdx + 1}/{totalTabs}
                </span>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.cardsAlbumClose}
                  className="ml-0.5 parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })()}
        </div>

        {/* ================= TAB 1: MINECRAFT-STYLE 6-SLOT HOTBAR + BACKPACK ================= */}
        {snapshot.ledgerTab === 'inventory' && (() => {
          const hotbarSlots = snapshot.inventorySlots.slice(0, HOTBAR_SIZE);
          const backpackSlots = snapshot.inventorySlots.slice(HOTBAR_SIZE);
          const backpackUsedCount = backpackSlots.filter((s) => s.id !== null).length;

          const handleSlotClick = (idx: number) => {
            if (suppressNextClickRef.current) return;
            setConfirmDiscardIndex(null);
            onSelectInventorySlot(idx);
          };

          const handleSlotPointerDown = (
            e: ReactPointerEvent<HTMLButtonElement>,
            idx: number,
            hasItem: boolean
          ) => {
            if (!hasItem || e.button !== 0) return;
            e.preventDefault();
            dragMetaRef.current = {
              sourceIndex: idx,
              startX: e.clientX,
              startY: e.clientY,
              active: false,
              overIndex: null,
              overEquip: false,
            };
            setDragSourceIndex(idx);
            setDragPos(null);
            setDragOverIndex(null);
            setDragOverEquip(false);
          };

          const isDraggingItem = dragSourceIndex !== null && dragPos !== null;

          const renderSlotTile = (slot: (typeof snapshot.inventorySlots)[number], idx: number) => {
            const isFocused = snapshot.inventorySelectedIndex === idx;
            const isBeingDragged = isDraggingItem && dragSourceIndex === idx;
            const isDropTarget = isDraggingItem && dragOverIndex === idx && dragSourceIndex !== idx;
            const isInHotbar = idx < HOTBAR_SIZE;
            const isActiveHotbar = idx === snapshot.selectedSlot;
            const toolLvl = getToolLevelForItem(slot.id);
            const isUpgradableTool = slot.id !== null && UPGRADABLE_TOOL_IDS.has(slot.id);
            const toolDur = isUpgradableTool
              ? snapshot.toolDurability[slot.id as UpgradableToolId]
              : undefined;
            const toolMaxDur = isUpgradableTool
              ? snapshot.toolMaxDurability[slot.id as UpgradableToolId] ??
                getToolMaxDurability(toolLvl ?? 1)
              : undefined;
            const durPct =
              toolDur !== undefined && toolMaxDur !== undefined
                ? Math.round((toolDur / Math.max(1, toolMaxDur)) * 100)
                : null;
            const waterPct =
              slot.id === 'watering_can'
                ? Math.round(
                    (snapshot.wateringCanWater / Math.max(1, snapshot.wateringCanMaxWater)) * 100
                  )
                : null;

            const isBrokenTool = toolDur !== undefined && toolDur <= 0;

            return (
              <button
                key={idx}
                type="button"
                data-inv-slot-index={idx}
                onPointerDown={(e) => handleSlotPointerDown(e, idx, slot.id !== null)}
                onClick={() => handleSlotClick(idx)}
                className={`relative select-none touch-none p-2 min-h-[54px] sm:min-h-[64px] flex flex-col items-center justify-center transition-all ${
                  isDraggingItem
                    ? 'cursor-grabbing'
                    : slot.id
                    ? 'cursor-grab active:cursor-grabbing'
                    : 'cursor-pointer'
                } ${
                  isDropTarget
                    ? 'bg-[#1D3228] border-2 border-[#3FE0A0] shadow-[inset_0_0_12px_rgba(63,224,160,0.48)] scale-[1.03] z-10'
                    : isBeingDragged
                    ? 'bg-[#221C18] border-2 border-dashed border-[#D9B45B]/75 opacity-40'
                    : isBrokenTool
                    ? isFocused
                      ? 'bg-[#3A1717] border-2 border-[#FF4D4D] shadow-[inset_0_0_10px_rgba(255,77,77,0.45)]'
                      : 'bg-[#2B1414] border border-[#E85C5C] hover:border-[#FF7070]'
                    : isFocused
                    ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.34)]'
                    : isInHotbar
                    ? 'bg-[#2E2520] border border-[#D9B45B]/45 hover:border-[#D9B45B]'
                    : slot.id
                    ? 'bg-[#241E1C] border border-[#4A3528] hover:border-[#D9B45B]/65'
                    : 'bg-[#191412] border border-[#4A3528]/60 hover:border-[#D9B45B]/40'
                }`}
              >
                {isInHotbar && (
                  <span
                    className={`absolute top-1 left-1.5 font-num text-[9px] leading-none tabular-nums ${
                      isActiveHotbar ? 'text-[#D9B45B] font-bold' : 'text-[#EFE4CE]/55'
                    }`}
                  >
                    {idx + 1}
                  </span>
                )}

                {slot.id &&
                  ITEM_CATALOG[slot.id].energyRestore !== null &&
                  (slot.quantity ?? 0) > 0 && (
                    <span className="absolute top-1 right-1.5 font-num text-[9px] leading-none text-[#3FE0A0]">
                      +E
                    </span>
                  )}
                {slot.kind === 'fertilizer' && (slot.quantity ?? 0) > 0 && (
                  <span className="absolute top-1 right-1.5 font-num text-[9px] leading-none text-[#3FE0A0]">
                    +{slot.id ? ITEM_CATALOG[slot.id].growthBonusDays ?? 1 : 1}
                    {t.daysUnit}
                  </span>
                )}
                {slot.kind === 'gear' && (
                  <span className="absolute top-1 right-1.5 font-pixel text-[8px] leading-none text-[#D9B45B]">
                    EQ
                  </span>
                )}

                {slot.id ? (
                  <div className={isBrokenTool ? 'opacity-55 saturate-50 hue-rotate-[-25deg]' : ''}>
                    <HotbarItemIcon
                      itemId={slot.id}
                      toolLevel={toolLvl}
                      className="w-7 h-7 sm:w-8 sm:h-8 pixel-canvas"
                    />
                  </div>
                ) : (
                  <span className="font-pixel text-[10px] text-[#EFE4CE]/20">—</span>
                )}

                {isBrokenTool && (
                  <span
                    title={snapshot.language === 'pt-BR' ? 'Quebrada — Repare na Ferraria' : 'Broken — Repair at Forge'}
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <svg viewBox="0 0 24 24" className="w-8 h-8 text-[#FF4D4D] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]" fill="none" stroke="currentColor" strokeWidth="2.2">
                      <path d="M14 2L9 10l5 3-4 9" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M4 4l16 16" strokeLinecap="round" strokeOpacity="0.65" />
                    </svg>
                  </span>
                )}

                {slot.quantity !== null && slot.quantity >= 1 && (
                  <span className="absolute bottom-1 right-1.5 font-num text-[10px] sm:text-[11px] font-bold leading-none text-[#EFE4CE] tabular-nums">
                    {slot.quantity}
                  </span>
                )}

                {waterPct !== null && (
                  <div className="absolute bottom-2 left-1.5 right-1.5 h-1 bg-[#0E1620] overflow-hidden">
                    <div
                      className="h-full bg-[#4DB8FF]"
                      style={{ width: `${Math.max(0, Math.min(100, waterPct))}%` }}
                    />
                  </div>
                )}

                {durPct !== null && (
                  <div className="absolute bottom-0.5 left-1.5 right-1.5 h-1 bg-[#100D0B] overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: isBrokenTool ? '100%' : `${Math.max(0, Math.min(100, durPct))}%`,
                        backgroundColor: isBrokenTool
                          ? '#FF3B3B'
                          : durPct > 55
                          ? '#3FE0A0'
                          : durPct > 25
                          ? '#F2C94C'
                          : '#E85D5D',
                      }}
                    />
                  </div>
                )}
              </button>
            );
          };

          const isRareOrTool =
            focusedItemDef !== null &&
            (focusedItemDef.kind === 'tool' ||
              focusedItemDef.kind === 'gear' ||
              focusedItemDef.id === 'clandestine_relic' ||
              focusedItemDef.id === 'unlock_scroll');

          return (
            <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
              <div className="flex flex-col gap-2 min-h-0">
                {/* COMPACT 6-SLOT EQUIPMENT BAR (CLICK TO UNEQUIP BACK TO BACKPACK) */}
                <div
                  data-equip-drop-zone="true"
                  className={`bg-[#1B1614] border p-2 flex flex-col gap-1.5 transition-all ${
                    dragOverEquip
                      ? 'border-[#3FE0A0] shadow-[0_0_12px_rgba(63,224,160,0.4)] bg-[#1A2822]'
                      : 'border-[#3FE0A0]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] text-[#3FE0A0] font-bold">
                      {lang === 'pt-BR'
                        ? 'Equipamentos (6 Slots · Clique p/ Desequipar)'
                        : 'Equipment (6 Slots · Click to Unequip)'}
                    </span>
                    <span className="font-pixel text-[9px] text-[#EFE4CE]/65">
                      +{snapshot.equipmentBonuses.attack} {lang === 'pt-BR' ? 'ATQ' : 'ATK'} · +
                      {snapshot.equipmentBonuses.defense} DEF
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {EQUIP_SLOT_ORDER.map((slotId, eqIdx) => {
                      const isOutfit = slotId === 'outfit';
                      const eqItemId = isOutfit ? null : snapshot.equipment[slotId];
                      const eqDef = eqItemId ? ITEM_CATALOG[eqItemId] : null;
                      const outfitDef =
                        OUTFIT_CATALOG[snapshot.playerAppearance.outfitId as OutfitId] ??
                        OUTFIT_CATALOG.farm_default;
                      const shortLabels: Record<EquipSlotId, string> = {
                        helmet: lang === 'pt-BR' ? 'Cap.' : 'Helm',
                        armor: lang === 'pt-BR' ? 'Arm.' : 'Arm.',
                        outfit: lang === 'pt-BR' ? 'Traje' : 'Outfit',
                        boots: lang === 'pt-BR' ? 'Botas' : 'Boots',
                        weapon: lang === 'pt-BR' ? 'Arma' : 'Wpn',
                        amulet: lang === 'pt-BR' ? 'Amul.' : 'Amul.',
                      };
                      return (
                        <button
                          key={slotId}
                          type="button"
                          onClick={() => {
                            onSelectEquipSlot(eqIdx);
                            onInteractEquipSlot(eqIdx);
                          }}
                          title={
                            isOutfit
                              ? outfitDef.names[lang]
                              : eqDef
                              ? `${eqDef.names[lang]} (${t.equipUnequipAction})`
                              : shortLabels[slotId]
                          }
                          className={`cursor-pointer px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 border transition-colors ${
                            eqDef || isOutfit
                              ? 'bg-[#28211C] border-[#D9B45B]/65 hover:border-[#3FE0A0]'
                              : 'bg-[#161210] border-[#4A3528]/70 hover:border-[#D9B45B]/45'
                          }`}
                        >
                          <span className="font-pixel text-[8px] text-[#D9B45B] leading-none">
                            {shortLabels[slotId]}
                          </span>
                          <div className="w-6 h-6 flex items-center justify-center">
                            {isOutfit ? (
                              <div
                                className="w-5 h-5 border border-[#D9B45B] flex items-center justify-center"
                                style={{ backgroundColor: outfitDef.swatchCoat }}
                              >
                                <Shirt
                                  className="w-3 h-3"
                                  style={{ color: outfitDef.swatchTrim }}
                                  aria-hidden="true"
                                />
                              </div>
                            ) : eqDef ? (
                              <HotbarItemIcon itemId={eqDef.id} className="w-6 h-6 pixel-canvas" />
                            ) : (
                              <span className="font-pixel text-[9px] text-[#EFE4CE]/25">—</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* QUICK HOTBAR (6 PROTECTED SLOTS) */}
                <div className="bg-[#1B1614] border border-[#D9B45B]/65 p-2 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[10px] text-[#D9B45B] font-bold">
                      {lang === 'pt-BR'
                        ? 'Barra Rápida (Slots 1–6 · Protegidos)'
                        : 'Quick Hotbar (Slots 1–6 · Protected)'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-pixel text-[9px] transition-colors ${
                        isDraggingItem ? 'text-[#3FE0A0]' : 'text-[#EFE4CE]/60'
                      }`}
                    >
                      <ArrowLeftRight className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>
                        {isDraggingItem
                          ? lang === 'pt-BR'
                            ? 'Solte em outro slot para trocar'
                            : 'Drop onto any slot to swap'
                          : lang === 'pt-BR'
                          ? 'Arraste para trocar'
                          : 'Drag to swap'}
                      </span>
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {hotbarSlots.map((slot, idx) => renderSlotTile(slot, idx))}
                  </div>
                </div>

                {/* BACKPACK SECTION (SLOTS 7..N) */}
                <div className="bg-[#181311] border border-[#4A3528] p-2 flex flex-col gap-1.5 min-h-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-pixel text-[10px] text-[#EFE4CE]/85">
                        {lang === 'pt-BR'
                          ? `Mochila (${backpackUsedCount}/${backpackSlots.length} espaços)`
                          : `Backpack (${backpackUsedCount}/${backpackSlots.length} slots)`}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 border font-pixel text-[9px] tabular-nums ${
                          snapshot.isOverencumbered
                            ? 'bg-[#3D1618] border-[#FF7A7A] text-[#FFB2B2]'
                            : snapshot.inventoryWeightKg >= snapshot.maxInventoryWeightKg * 0.85
                            ? 'bg-[#352614] border-[#E8A849] text-[#F5CC58]'
                            : 'bg-[#201A17] border-[#4A3528] text-[#EFE4CE]/85'
                        }`}
                      >
                        <Scale className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        <span>
                          {snapshot.inventoryWeightKg.toFixed(1)} / {snapshot.maxInventoryWeightKg.toFixed(1)} kg
                        </span>
                        {snapshot.isOverencumbered && (
                          <span className="text-[#FF7A7A]">
                            {lang === 'pt-BR' ? '· Pesado!' : '· Heavy!'}
                          </span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#1E241E] border border-[#3FE0A0]/45 font-pixel text-[9px] text-[#3FE0A0] tabular-nums">
                        {lang === 'pt-BR'
                          ? `+${snapshot.characterStats.strengthCarryBonusKg} kg pela Força`
                          : `+${snapshot.characterStats.strengthCarryBonusKg} kg from Strength`}
                        {snapshot.characterStats.hasLiftingBelt
                          ? lang === 'pt-BR'
                            ? ` · +${snapshot.characterStats.liftingBeltBonusKg} kg Cinto`
                            : ` · +${snapshot.characterStats.liftingBeltBonusKg} kg Belt`
                          : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {backpackUsedCount > 0 &&
                        (confirmClearBag ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onClearBackpack?.();
                                setConfirmClearBag(false);
                              }}
                              className="cursor-pointer px-2 py-0.5 bg-[#7A2324] border border-[#E87A7A] font-pixel text-[9px] text-[#EFE4CE]"
                            >
                              {lang === 'pt-BR' ? 'Confirmar Limpeza' : 'Confirm Clear'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmClearBag(false)}
                              className="cursor-pointer px-1.5 py-0.5 bg-[#241E1C] border border-[#4A3528] font-pixel text-[9px] text-[#EFE4CE]/80"
                            >
                              {lang === 'pt-BR' ? 'Cancelar' : 'Cancel'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmClearBag(true)}
                            className="cursor-pointer inline-flex items-center gap-1 px-2 py-0.5 bg-[#2A1919] border border-[#9E2A2B]/80 hover:border-[#E87A7A] font-pixel text-[9px] text-[#E87A7A]"
                          >
                            <Trash2 className="w-2.5 h-2.5" aria-hidden="true" />
                            <span>
                              {lang === 'pt-BR'
                                ? 'Esvaziar Mochila (Mantém 1–6)'
                                : 'Clear Backpack (Keeps 1–6)'}
                            </span>
                          </button>
                        ))}
                    </div>
                  </div>
                  {/* Weight Fill Bar */}
                  <div className="w-full h-1.5 bg-[#120E0D] border border-[#3A2B22] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        snapshot.isOverencumbered
                          ? 'bg-[#D94A4A]'
                          : snapshot.inventoryWeightKg >= snapshot.maxInventoryWeightKg * 0.85
                          ? 'bg-[#E8A849]'
                          : 'bg-[#3FE0A0]'
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (snapshot.inventoryWeightKg /
                              Math.max(1, snapshot.maxInventoryWeightKg)) *
                              100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 content-start overflow-y-auto pr-0.5 max-h-[195px] sm:max-h-[225px]">
                    {backpackSlots.map((slot, offset) =>
                      renderSlotTile(slot, HOTBAR_SIZE + offset)
                    )}
                  </div>
                </div>
              </div>

              {/* INSPECTOR & MINECRAFT ACTIONS PANEL */}
              <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-2.5">
                {focusedItemDef ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#D9B45B]/70 flex items-center justify-center">
                        <HotbarItemIcon
                          itemId={focusedItemDef.id}
                          toolLevel={focusedToolLevel}
                          className="w-8 h-8 pixel-canvas"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-pixel text-[10px] sm:text-[11px] text-[#D9B45B] leading-none mb-1">
                          {focusedItemDef.kind === 'tool'
                            ? t.inventoryCategoryTool
                            : focusedItemDef.kind === 'seed'
                            ? t.inventoryCategorySeed
                            : focusedItemDef.kind === 'food'
                            ? t.inventoryCategoryFood
                            : focusedItemDef.kind === 'processed'
                            ? t.inventoryCategoryProcessed
                            : focusedItemDef.kind === 'fertilizer'
                            ? t.inventoryCategoryFertilizer
                            : focusedItemDef.kind === 'bait'
                            ? t.inventoryCategoryBait
                            : focusedItemDef.kind === 'fish'
                            ? t.inventoryCategoryFish
                            : focusedItemDef.kind === 'forage'
                            ? t.inventoryCategoryForage
                            : focusedItemDef.kind === 'ore'
                            ? t.inventoryCategoryOre
                            : focusedItemDef.kind === 'drop'
                            ? t.inventoryCategoryDrop
                            : focusedItemDef.kind === 'gear'
                            ? t.inventoryCategoryGear
                            : t.inventoryCategoryCrop}
                          {focusedToolLevel ? ` · Nv.${focusedToolLevel}/6` : ''}
                          {isFocusedInHotbar ? ` · ${t.inventoryEquippedBadge}` : ''}
                        </div>
                        <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                          {focusedToolLevel
                            ? getToolDisplayName(
                                focusedItemDef.id as UpgradableToolId,
                                focusedToolLevel,
                                lang,
                                focusedItemDef.names[lang]
                              )
                            : focusedItemDef.names[lang]}
                        </h3>
                      </div>
                    </div>

                    <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                      {focusedToolLevel
                        ? getToolTooltipDescription(
                            focusedItemDef.id as UpgradableToolId,
                            focusedToolLevel,
                            lang,
                            focusedItemDef.descriptions[lang]
                          )
                        : focusedItemDef.descriptions[lang]}
                    </p>

                    <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1.5 font-pixel text-xs">
                      {focusedToolLevel && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#EFE4CE]/70">
                            {lang === 'pt-BR' ? 'Durabilidade' : 'Durability'}
                          </span>
                          <span className="text-[#3FE0A0] font-bold tabular-nums">
                            {snapshot.toolDurability[focusedItemDef.id as UpgradableToolId] ??
                              getToolMaxDurability(focusedToolLevel)}
                            /
                            {snapshot.toolMaxDurability[focusedItemDef.id as UpgradableToolId] ??
                              getToolMaxDurability(focusedToolLevel)}
                          </span>
                        </div>
                      )}

                      {focusedItemDef.id === 'watering_can' && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#EFE4CE]/70">
                            {lang === 'pt-BR' ? 'Água no Tanque' : 'Water Tank'}
                          </span>
                          <span className="text-[#68C4F5] font-bold tabular-nums">
                            {snapshot.wateringCanWater}/{snapshot.wateringCanMaxWater}
                          </span>
                        </div>
                      )}

                      {sellPriceDisplay !== null && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#EFE4CE]/70">{t.inventorySellPrice}</span>
                          <span className="text-[#D9B45B] font-bold tabular-nums">
                            {sellPriceDisplay} {t.goldLabel}
                          </span>
                        </div>
                      )}

                      {focusedItemDef.energyRestore !== null && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#EFE4CE]/70">{t.inventoryEnergyRestore}</span>
                          <span className="inline-flex items-center gap-1 text-[#3FE0A0] font-bold tabular-nums">
                            <Zap className="w-3 h-3" aria-hidden="true" />+{focusedItemDef.energyRestore}{' '}
                            {t.energyLabel}
                          </span>
                        </div>
                      )}

                      {GEAR_STATS_CATALOG[focusedItemDef.id] && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#EFE4CE]/70">{t.equipPanelTitle}</span>
                          <span className="text-[#3FE0A0] font-bold">
                            {formatGearBonusSummary(focusedItemDef.id, lang)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-gothic font-bold text-[#EFE4CE]/65 text-sm sm:text-base">
                      {t.inventoryEmptySlot}
                    </h3>
                    <p className="font-ui text-xs text-[#EFE4CE]/60 leading-relaxed">
                      {t.inventoryEmptyDesc}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-1.5 pt-2 border-t border-[#4A3528]/80">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {isFocusedEdible && (
                      <button
                        type="button"
                        onClick={() => onEatItem(snapshot.inventorySelectedIndex)}
                        className="parchment-cta cursor-pointer flex-1 py-1.5 px-2 flex items-center justify-center gap-1.5 font-pixel text-[11px] whitespace-nowrap"
                      >
                        <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {t.inventoryEatAction} (+{focusedItemDef?.energyRestore})
                        </span>
                      </button>
                    )}

                    {focusedItemDef && focusedItemDef.kind === 'gear' && (
                      <button
                        type="button"
                        onClick={() => onEquipItem(snapshot.inventorySelectedIndex)}
                        className="parchment-button cursor-pointer flex-1 py-1.5 px-2 flex items-center justify-center gap-1.5 font-pixel text-[11px] whitespace-nowrap"
                      >
                        <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                        <span>{t.promptEquip}</span>
                      </button>
                    )}
                  </div>

                  {/* Discard Item (Swapping is strictly Drag & Drop) */}
                  {focusedItemDef && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {confirmDiscardIndex === snapshot.inventorySelectedIndex ? (
                        <button
                          type="button"
                          onClick={() => {
                            onDiscardInventorySlot?.(snapshot.inventorySelectedIndex);
                            setConfirmDiscardIndex(null);
                          }}
                          className="cursor-pointer flex-1 py-1.5 px-2 bg-[#7A2324] border border-[#E87A7A] font-pixel text-[10px] text-[#EFE4CE] whitespace-nowrap"
                        >
                          {lang === 'pt-BR' ? 'Confirmar Descarte?' : 'Confirm Discard?'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (isRareOrTool) {
                              setConfirmDiscardIndex(snapshot.inventorySelectedIndex);
                            } else {
                              onDiscardInventorySlot?.(snapshot.inventorySelectedIndex);
                            }
                          }}
                          className="cursor-pointer flex-1 py-1.5 px-2 bg-[#2A1919] border border-[#9E2A2B]/80 hover:border-[#E87A7A] flex items-center justify-center gap-1 font-pixel text-[10px] text-[#E87A7A] whitespace-nowrap"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                          <span>{lang === 'pt-BR' ? 'Descartar' : 'Discard'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* FLOATING DRAG GHOST */}
              {isDraggingItem &&
                dragSourceIndex !== null &&
                snapshot.inventorySlots[dragSourceIndex]?.id && (() => {
                  const draggedSlot = snapshot.inventorySlots[dragSourceIndex];
                  if (!draggedSlot || !draggedSlot.id) return null;
                  const draggedToolLvl = getToolLevelForItem(draggedSlot.id);
                  return (
                    <div
                      className="pointer-events-none fixed z-[120] -translate-x-1/2 -translate-y-1/2 w-14 h-14 bg-[#2E2520]/95 border-2 border-[#D9B45B] shadow-[0_8px_24px_rgba(0,0,0,0.75)] flex items-center justify-center scale-105"
                      style={{ left: dragPos.x, top: dragPos.y }}
                    >
                      <HotbarItemIcon
                        itemId={draggedSlot.id}
                        toolLevel={draggedToolLvl}
                        className="w-9 h-9 pixel-canvas"
                      />
                      {draggedSlot.quantity !== null && draggedSlot.quantity >= 1 && (
                        <span className="absolute bottom-1 right-1.5 font-num text-[11px] font-bold leading-none text-[#EFE4CE] tabular-nums drop-shadow">
                          {draggedSlot.quantity}
                        </span>
                      )}
                    </div>
                  );
                })()}
            </div>
          );
        })()}

        {/* ================= TAB 1B: FABRICAÇÃO / FARM AUTOMATION MACHINES ================= */}
        {snapshot.ledgerTab === 'crafting' && (
          <div className="flex flex-col gap-2.5 min-h-0 flex-1 overflow-y-auto pr-0.5">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1D1816] border border-[#4A3528] px-3 py-2">
              <div className="min-w-0">
                <div className="font-gothic font-bold text-[#D9B45B] text-xs sm:text-sm">
                  {lang === 'pt-BR'
                    ? 'Oficina de Máquinas de Automação da Fazenda'
                    : 'Farm Automation Machine Crafting'}
                </div>
                <p className="font-ui text-[11px] text-[#EFE4CE]/75">
                  {lang === 'pt-BR'
                    ? 'Fabrique máquinas artesanais e equipe-as na Hotbar para posicionar livremente na sua Fazenda.'
                    : 'Craft artisan machines, then equip them in your Hotbar to place freely on your Farm.'}
                </p>
              </div>
              <span className="font-pixel text-[10px] sm:text-xs text-[#3FE0A0] whitespace-nowrap">
                {lang === 'pt-BR'
                  ? `Instaladas: ${snapshot.placedMachines.length} · Golens: ${snapshot.mossGolems.length}/2`
                  : `Placed: ${snapshot.placedMachines.length} · Golems: ${snapshot.mossGolems.length}/2`}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {MACHINE_CRAFT_RECIPES.map((recipe) => {
                const canCraft = recipe.ingredients.every(
                  (ing) => countOwnedItem(ing.itemId) >= ing.quantity
                );
                const ownedMachineCount = countOwnedItem(recipe.outputItemId);

                return (
                  <div
                    key={recipe.id}
                    className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#D9B45B]/75 flex items-center justify-center">
                        <HotbarItemIcon
                          itemId={recipe.outputItemId}
                          className="w-9 h-9 pixel-canvas"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm leading-tight truncate">
                            {recipe.names[lang]}
                          </h3>
                          {ownedMachineCount > 0 && (
                            <span className="font-pixel text-[10px] text-[#D9B45B] shrink-0">
                              {lang === 'pt-BR' ? `Mochila: ${ownedMachineCount}` : `Bag: ${ownedMachineCount}`}
                            </span>
                          )}
                        </div>
                        <p className="font-ui text-[11px] text-[#EFE4CE]/78 leading-snug mt-1">
                          {recipe.descriptions[lang]}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#4A3528]/80">
                      {recipe.ingredients.map((ing) => {
                        const owned = countOwnedItem(ing.itemId);
                        const ok = owned >= ing.quantity;
                        return (
                          <span
                            key={ing.itemId}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 bg-[#151110] border font-pixel text-[10px] tabular-nums ${
                              ok
                                ? 'border-[#3FE0A0]/60 text-[#3FE0A0]'
                                : 'border-[#9E2A2B]/65 text-[#E87A7A]'
                            }`}
                          >
                            <HotbarItemIcon itemId={ing.itemId} className="w-3.5 h-3.5 pixel-canvas" />
                            <span>
                              {ITEM_CATALOG[ing.itemId].names[lang]}: {owned}/{ing.quantity}
                            </span>
                          </span>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={!canCraft}
                      onClick={() => onCraftMachine(recipe.id)}
                      className={`w-full py-2 px-3 flex items-center justify-center gap-1.5 font-pixel text-xs ${
                        canCraft
                          ? 'parchment-cta cursor-pointer'
                          : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                      }`}
                    >
                      <Hammer className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {canCraft
                          ? lang === 'pt-BR'
                            ? 'Fabricar Máquina'
                            : 'Craft Machine'
                          : lang === 'pt-BR'
                          ? 'Materiais Insuficientes'
                          : 'Missing Materials'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 2: CHARACTER (IDENTITY + 6 ATTRIBUTES + 5 SKILLS & PROFESSIONS) ================= */}
        {snapshot.ledgerTab === 'character' && (() => {
          const displayName = resolveDisplayName(snapshot.playerName, lang);
          const genderLabel =
            snapshot.playerAppearance.gender === 'male'
              ? t.genderMale
              : snapshot.playerAppearance.gender === 'female'
              ? t.genderFemale
              : t.genderOther;
          const pronounBadge =
            lang === 'pt-BR'
              ? formatDialogue('{pron} / {art}', {
                  name: displayName,
                  gender: snapshot.playerAppearance.gender,
                  language: lang,
                })
              : formatDialogue('{pron}/{obj}', {
                  name: displayName,
                  gender: snapshot.playerAppearance.gender,
                  language: lang,
                });

          return (
            <div className="flex flex-col gap-2.5 min-h-0 flex-1 overflow-y-auto">
              {/* Protagonist Identity Banner (Name + Gender & Dynamic Pronouns) */}
              <div className="bg-[#1D1816] border border-[#D9B45B]/75 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-7 h-7 bg-[#2B231F] border border-[#D9B45B] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-[#D9B45B]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-pixel text-[9px] text-[#D9B45B] uppercase tracking-wider leading-none">
                      {t.characterNameLabel}
                    </span>
                    <span className="block font-gothic font-bold text-sm sm:text-base text-[#EFE4CE] leading-tight truncate mt-0.5">
                      {displayName}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-pixel text-[10px] sm:text-xs">
                  <span className="px-2 py-1 bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE] whitespace-nowrap">
                    {genderLabel}
                  </span>
                  <span className="px-2 py-1 bg-[#241E1C] border border-[#D9B45B]/60 text-[#D9B45B] whitespace-nowrap">
                    {t.characterPronounLabel}: {pronounBadge}
                  </span>
                </div>
              </div>

              {/* 6-Slot Visual Equipment Panel (Helmet, Armor, Outfit, Boots, Weapon, Amulet) */}
              {(() => {
                const bonuses = snapshot.equipmentBonuses;
                const slotLabelMap: Record<EquipSlotId, string> = {
                  helmet: t.equipSlotHelmet,
                  armor: t.equipSlotArmor,
                  outfit: t.equipSlotOutfit,
                  boots: t.equipSlotBoots,
                  weapon: t.equipSlotWeapon,
                  amulet: t.equipSlotAmulet,
                };
                const outfitDef =
                  OUTFIT_CATALOG[snapshot.playerAppearance.outfitId as OutfitId] ??
                  OUTFIT_CATALOG.farm_default;

                return (
                  <div className="bg-[#1D1816] border border-[#4A3528] p-2.5 sm:p-3 flex flex-col gap-2 shrink-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3528] pb-1.5">
                      <h3 className="font-gothic font-bold text-[#D9B45B] text-sm sm:text-base leading-tight">
                        {t.equipPanelTitle}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 font-pixel text-[10px] tabular-nums">
                        <span className="px-1.5 py-0.5 bg-[#2B2320] border border-[#A65238]/80 text-[#E8A849]">
                          +{bonuses.attack} {lang === 'pt-BR' ? 'ATQ' : 'ATK'}
                        </span>
                        <span className="px-1.5 py-0.5 bg-[#2B2320] border border-[#4E5869] text-[#EFE4CE]">
                          +{bonuses.defense} DEF
                        </span>
                        <span className="px-1.5 py-0.5 bg-[#1F3027] border border-[#3E6B48] text-[#3FE0A0]">
                          +{bonuses.maxHpBonus} HP
                        </span>
                        {bonuses.speedBonusPct > 0 && (
                          <span className="px-1.5 py-0.5 bg-[#242B36] border border-[#6FA7C7]/70 text-[#A6D2E8]">
                            +{bonuses.speedBonusPct}% {lang === 'pt-BR' ? 'Vel.' : 'Spd'}
                          </span>
                        )}
                        {bonuses.charismaBonus > 0 && (
                          <span className="px-1.5 py-0.5 bg-[#342429] border border-[#D9B45B]/75 text-[#D9B45B]">
                            +{bonuses.charismaBonus} {lang === 'pt-BR' ? 'Car.' : 'Cha'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-[124px_1fr] gap-2.5 items-center">
                      <div className="bg-[#141A22] border border-[#4A3528] p-1 flex flex-col items-center justify-center">
                        <WardrobePreviewCanvas
                          snapshot={snapshot}
                          previewOutfitId={snapshot.cosmetics.equipped.traje}
                          previewAccessoryId={snapshot.cosmetics.equipped.acessorio}
                          directionRow={0}
                        />
                        <span className="font-pixel text-[8px] text-[#D9B45B]/80 mt-0.5">
                          {lang === 'pt-BR' ? 'Visual Equipado' : 'Equipped Look'}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {EQUIP_SLOT_ORDER.map((slotId, idx) => {
                          const isFocused = snapshot.characterEquipSelectedIndex === idx;
                          const itemId =
                            slotId === 'outfit' ? null : snapshot.equipment[slotId];
                          const itemDef = itemId ? ITEM_CATALOG[itemId] : null;
                          const isOutfit = slotId === 'outfit';

                          return (
                            <button
                              key={slotId}
                              type="button"
                              onMouseEnter={() => onSelectEquipSlot(idx)}
                              onClick={() => {
                                onSelectEquipSlot(idx);
                                onInteractEquipSlot(idx);
                              }}
                              className={`cursor-pointer p-2 flex flex-col items-center justify-between gap-1 text-center transition-colors min-h-[76px] ${
                                isFocused
                                  ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.34)]'
                                  : itemDef || isOutfit
                                  ? 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/70'
                                  : 'bg-[#161210] border border-[#4A3528]/70 hover:border-[#D9B45B]/50'
                              }`}
                            >
                              <span className="font-pixel text-[9px] text-[#D9B45B] leading-none truncate max-w-full">
                                {slotLabelMap[slotId]}
                              </span>

                              <div className="w-8 h-8 flex items-center justify-center">
                                {isOutfit ? (
                                  <div
                                    className="w-7 h-7 border border-[#D9B45B] flex items-center justify-center"
                                    style={{ backgroundColor: outfitDef.swatchCoat }}
                                  >
                                    <Shirt
                                      className="w-4 h-4"
                                      style={{ color: outfitDef.swatchTrim }}
                                      aria-hidden="true"
                                    />
                                  </div>
                                ) : itemDef ? (
                                  <HotbarItemIcon
                                    itemId={itemDef.id}
                                    className="w-8 h-8 pixel-canvas"
                                  />
                                ) : slotId === 'weapon' ? (
                                  <Sword className="w-4 h-4 text-[#EFE4CE]/22" aria-hidden="true" />
                                ) : slotId === 'boots' ? (
                                  <Footprints className="w-4 h-4 text-[#EFE4CE]/22" aria-hidden="true" />
                                ) : slotId === 'amulet' ? (
                                  <Sparkles className="w-4 h-4 text-[#EFE4CE]/22" aria-hidden="true" />
                                ) : (
                                  <Shield className="w-4 h-4 text-[#EFE4CE]/22" aria-hidden="true" />
                                )}
                              </div>

                              <span className="font-pixel text-[8px] text-[#EFE4CE]/85 leading-tight truncate max-w-full">
                                {isOutfit
                                  ? outfitDef.names[lang]
                                  : itemDef
                                  ? itemDef.names[lang]
                                  : t.equipEmptyLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch min-h-0 flex-1">
                {/* Left Column: 6 Trainable Attributes */}
                <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-1.5">
                <h3 className="font-gothic font-bold text-[#D9B45B] text-sm sm:text-base leading-tight">
                  {t.characterAttributesTitle}
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#241E1C] border border-[#4A3528] font-pixel text-[10px] text-[#EFE4CE] tabular-nums whitespace-nowrap">
                  <Dumbbell className="w-3 h-3 text-[#E8A849]" aria-hidden="true" />
                  <span>
                    {t.gymWorkoutsHudLabel}: {snapshot.characterStats.workoutsToday}/
                    {snapshot.characterStats.maxWorkoutsPerDay}
                  </span>
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {ATTRIBUTE_ORDER.map((attrId) => {
                  const def = ATTRIBUTE_CATALOG[attrId];
                  const lvl = snapshot.characterStats.attributes[attrId] ?? 0;
                  const fillPct = Math.min(100, Math.round((lvl / 20) * 100));

                  const isStrength = attrId === 'strength';
                  const strXp = snapshot.characterStats.strengthXp ?? 0;
                  const strXpMax = Math.max(1, snapshot.characterStats.strengthXpToNext ?? 40);
                  const strXpPct = Math.min(100, Math.round((strXp / strXpMax) * 100));

                  return (
                    <div
                      key={attrId}
                      className="bg-[#241E1C] border border-[#4A3528]/85 px-2.5 py-2 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-gothic font-bold text-xs sm:text-sm text-[#EFE4CE] leading-none">
                          {def.names[lang]}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isStrength && snapshot.characterStats.proteinShakeBuffActive && (
                            <span className="px-1.5 py-0.5 bg-[#1B3328] border border-[#3FE0A0]/70 font-pixel text-[9px] text-[#3FE0A0] leading-none">
                              {lang === 'pt-BR' ? '2× XP Academia' : '2× Gym XP'}
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 bg-[#352B25] border border-[#D9B45B]/75 font-pixel text-[10px] text-[#D9B45B] tabular-nums leading-none">
                            {t.characterLevelShort} {lvl}
                          </span>
                        </div>
                      </div>

                      <svg
                        viewBox="0 0 100 5"
                        preserveAspectRatio="none"
                        className="w-full h-1.5 block bg-[#15110F] border border-[#4A3528]"
                        aria-hidden="true"
                      >
                        <rect x="0" y="0" width={fillPct} height="5" fill="#D9B45B" />
                      </svg>

                      {isStrength && lvl < 20 && (
                        <div className="flex items-center gap-2 mt-0.5">
                          <svg
                            viewBox="0 0 100 4"
                            preserveAspectRatio="none"
                            className="flex-1 h-1 block bg-[#15110F] border border-[#4A3528]/70"
                            aria-hidden="true"
                          >
                            <rect x="0" y="0" width={strXpPct} height="4" fill="#3FE0A0" />
                          </svg>
                          <span className="font-pixel text-[9px] text-[#EFE4CE]/75 tabular-nums whitespace-nowrap">
                            XP {strXp}/{strXpMax}
                          </span>
                        </div>
                      )}

                      <p className="font-pixel text-[10px] text-[#3FE0A0]/95 leading-snug">
                        {def.effectSummary(lvl, lang)}
                        {isStrength && snapshot.characterStats.hasLiftingBelt
                          ? lang === 'pt-BR'
                            ? ` · +${snapshot.characterStats.liftingBeltBonusKg} kg Cinto`
                            : ` · +${snapshot.characterStats.liftingBeltBonusKg} kg Belt`
                          : ''}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: 5 Skills & Level-5 Professions */}
            <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-1.5">
                <h3 className="font-gothic font-bold text-[#D9B45B] text-sm sm:text-base leading-tight">
                  {t.characterSkillsTitle}
                </h3>
                <span className="font-pixel text-[10px] text-[#EFE4CE]/65">
                  {t.characterLevelShort} 1–10
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {snapshot.characterStats.skills.map((sk) => {
                  const def = SKILL_CATALOG[sk.id];
                  const prof = sk.professionId ? getProfessionDef(sk.professionId) : null;
                  const isMax = sk.level >= 10;
                  const xpPct = isMax
                    ? 100
                    : Math.min(100, Math.round((sk.xp / Math.max(1, sk.xpToNext)) * 100));

                  return (
                    <div
                      key={sk.id}
                      className="bg-[#241E1C] border border-[#4A3528]/85 px-2.5 py-2 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-gothic font-bold text-xs sm:text-sm text-[#EFE4CE] leading-none">
                          {def.names[lang]}
                        </span>
                        <div className="flex items-center gap-2 font-pixel text-[10px] tabular-nums">
                          <span className="text-[#EFE4CE]/70">
                            {isMax ? 'MAX' : `${sk.xp}/${sk.xpToNext} XP`}
                          </span>
                          <span className="px-1.5 py-0.5 bg-[#1F3027] border border-[#3E6B48] text-[#3FE0A0] leading-none">
                            {t.characterLevelShort} {sk.level}/10
                          </span>
                        </div>
                      </div>

                      <svg
                        viewBox="0 0 100 5"
                        preserveAspectRatio="none"
                        className="w-full h-1.5 block bg-[#15110F] border border-[#4A3528]"
                        aria-hidden="true"
                      >
                        <rect x="0" y="0" width={xpPct} height="5" fill="#3E6B48" />
                      </svg>

                      {prof ? (
                        <div className="bg-[#2E251B] border border-[#D9B45B]/75 px-2 py-1 flex items-start gap-1.5">
                          <Award
                            className="w-3.5 h-3.5 text-[#D9B45B] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <span className="font-pixel text-[10px] text-[#D9B45B] font-bold">
                              {prof.names[lang]}
                            </span>
                            <span className="font-ui text-[11px] text-[#EFE4CE]/85">
                              {' — '}
                              {prof.descriptions[lang]}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span className="font-pixel text-[10px] text-[#EFE4CE]/55">
                          {t.characterProfessionNone}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
              </div>
            </div>
          );
        })()}

        {/* ================= TAB 3: WORLD MAP (MAPA DE CINZAVERDE) ================= */}
        {snapshot.ledgerTab === 'map' && <WorldMapView snapshot={snapshot} t={t} />}

        {/* ================= TAB 4: 100-CARD ALBUM (25 PER SEASON · 10 CHAPTERS + MILESTONES) ================= */}
        {snapshot.ledgerTab === 'cards' && (() => {
          const unlockedTotal = snapshot.unlockedCardIds.length;
          const chapterDef =
            CARD_CHAPTERS.find((c) => c.id === activeCardChapter) ?? CARD_CHAPTERS[0];
          const displayedCards = activeCardSeason
            ? getCardsForSeason(activeCardSeason)
            : getCardsForChapter(chapterDef.id);
          const selectedSeasonMeta = CARD_SEASON_META[selectedCard.season];
          const selectedCardAvailableNow = selectedCard.season === snapshot.season;

          return (
            <div className="flex flex-col gap-2 min-h-0 flex-1 overflow-y-auto pr-0.5">
              {/* Progressive Milestones Strip (10 / 25 / 50 / 75 / 100 Cards) */}
              <div className="bg-[#1D1816] border border-[#4A3528] px-2.5 py-2 flex flex-col gap-1.5 shrink-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-gothic font-bold text-xs sm:text-sm text-[#D9B45B]">
                    {lang === 'pt-BR'
                      ? `Grimório das 100 Cartas Lendárias (${unlockedTotal}/100)`
                      : `Grimoire of 100 Legend Cards (${unlockedTotal}/100)`}
                  </span>
                  <span className="font-pixel text-[10px] text-[#3FE0A0] tabular-nums">
                    {Math.round((unlockedTotal / LEGEND_CARDS_CATALOG.length) * 100)}%
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {CARD_MILESTONES.map((ms) => {
                    const reached = unlockedTotal >= ms.threshold;
                    return (
                      <div
                        key={ms.threshold}
                        title={ms.rewards[lang]}
                        className={`px-1.5 py-1 border text-center ${
                          reached
                            ? 'bg-[#182E25] border-[#3FE0A0] text-[#3FE0A0]'
                            : 'bg-[#151110] border-[#4A3528]/80 text-[#EFE4CE]/55'
                        }`}
                      >
                        <div className="font-pixel text-[9px] font-bold leading-none">
                          {reached ? '✓ ' : ''}
                          {ms.labels[lang]}
                        </div>
                        <div className="font-ui text-[8px] leading-tight truncate mt-0.5">
                          {ms.rewards[lang]}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4-Season Filter & Progress Strip (25 Cards per Season) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 shrink-0">
                {CARD_SEASONS_ORDER.map((s) => {
                  const meta = CARD_SEASON_META[s];
                  const seasonCards = getCardsForSeason(s);
                  const seasonUnlocked = seasonCards.filter((c) =>
                    snapshot.unlockedCardIds.includes(c.id)
                  ).length;
                  const isCurrentSeason = snapshot.season === s;
                  const isSelected = activeCardSeason === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setActiveCardSeason(null);
                        } else {
                          setActiveCardSeason(s);
                          const firstIdx = LEGEND_CARDS_CATALOG.findIndex((c) => c.season === s);
                          if (firstIdx >= 0) onSelectAlbumCard(firstIdx);
                        }
                      }}
                      className={`cursor-pointer px-2 py-1 border flex items-center justify-between gap-1.5 transition-colors ${
                        isSelected
                          ? 'bg-[#352B25] border-[#D9B45B] text-[#EFE4CE]'
                          : isCurrentSeason
                          ? 'bg-[#1E251F] border-[#3FE0A0]/75 text-[#EFE4CE] hover:border-[#D9B45B]'
                          : 'bg-[#181412] border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/60'
                      }`}
                    >
                      <span className="flex items-center gap-1 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: meta.accentColor }}
                          aria-hidden="true"
                        />
                        <span className="font-pixel text-[9px] font-bold truncate">
                          {meta.labels[lang]}
                        </span>
                        {isCurrentSeason && (
                          <span className="font-pixel text-[8px] text-[#3FE0A0] shrink-0">
                            {lang === 'pt-BR' ? '(Atual)' : '(Now)'}
                          </span>
                        )}
                      </span>
                      <span className="font-pixel text-[9px] tabular-nums text-[#D9B45B] shrink-0">
                        {seasonUnlocked}/25
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 10 Chapter Tabs (Cap. I .. Cap. X) */}
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 shrink-0">
                {CARD_CHAPTERS.map((ch) => {
                  const chCards = getCardsForChapter(ch.id);
                  const chUnlocked = chCards.filter((c) =>
                    snapshot.unlockedCardIds.includes(c.id)
                  ).length;
                  const active = activeCardSeason === null && ch.id === activeCardChapter;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setActiveCardSeason(null);
                        setActiveCardChapter(ch.id);
                        const firstIdx = LEGEND_CARDS_CATALOG.findIndex((c) => c.chapter === ch.id);
                        if (firstIdx >= 0) onSelectAlbumCard(firstIdx);
                      }}
                      className={`cursor-pointer px-1.5 py-1 border text-center transition-colors ${
                        active
                          ? 'bg-[#352B25] border-[#D9B45B] text-[#D9B45B]'
                          : 'bg-[#181412] border-[#4A3528] text-[#EFE4CE]/70 hover:border-[#D9B45B]/60'
                      }`}
                    >
                      <div className="font-pixel text-[9px] font-bold leading-none">
                        {lang === 'pt-BR' ? `Cap.${ch.id}` : `Ch.${ch.id}`}
                      </div>
                      <div className="font-pixel text-[8px] tabular-nums mt-0.5 opacity-80">
                        {chUnlocked}/10
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Card Grid (10 by Chapter OR 25 by Season) + Lore/Hint Inspector */}
              <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-3 items-stretch min-h-0 flex-1">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="font-gothic font-bold text-xs text-[#D9B45B]">
                      {activeCardSeason
                        ? `${CARD_SEASON_META[activeCardSeason].labels[lang]} · #${String(
                            CARD_SEASON_META[activeCardSeason].startId
                          ).padStart(3, '0')}–#${String(
                            CARD_SEASON_META[activeCardSeason].endId
                          ).padStart(3, '0')}`
                        : chapterDef.titles[lang]}
                    </span>
                    <span className="font-ui text-[10px] text-[#EFE4CE]/65">
                      {activeCardSeason
                        ? lang === 'pt-BR'
                          ? '25 cartas desta estação'
                          : '25 cards in this season'
                        : chapterDef.subtitles[lang]}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 content-start max-h-[260px] overflow-y-auto pr-0.5">
                    {displayedCards.map((card) => {
                      const globalIdx = LEGEND_CARDS_CATALOG.findIndex((c) => c.id === card.id);
                      const unlocked = snapshot.unlockedCardIds.includes(card.id);
                      const focused = snapshot.albumSelectedIndex === globalIdx;
                      const numStr = String(card.id).padStart(3, '0');
                      const seasonMeta = CARD_SEASON_META[card.season];

                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => onSelectAlbumCard(globalIdx)}
                          className={`relative cursor-pointer p-2 flex flex-col items-center justify-center gap-1 min-h-[68px] transition-colors ${
                            focused
                              ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.34)]'
                              : unlocked
                              ? 'bg-[#2C241E] border border-[#D9B45B]/70 hover:border-[#D9B45B]'
                              : 'bg-[#191513] border border-[#4A3528]/75 hover:border-[#D9B45B]/40'
                          }`}
                        >
                          <span
                            className={`absolute top-1 left-1.5 font-pixel text-[8px] leading-none tabular-nums ${
                              unlocked ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/30'
                            }`}
                          >
                            #{numStr}
                          </span>
                          <span
                            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: seasonMeta.accentColor }}
                            title={seasonMeta.labels[lang]}
                            aria-hidden="true"
                          />

                          {unlocked ? (
                            <>
                              <span className="font-gothic font-bold text-xs sm:text-sm leading-none text-[#D9B45B]">
                                {card.roman}
                              </span>
                              <span className="font-pixel text-[8px] sm:text-[9px] leading-tight truncate max-w-full text-[#EFE4CE]">
                                {card.names[lang]}
                              </span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5 text-[#EFE4CE]/28" aria-hidden="true" />
                              <span className="font-pixel text-[8px] leading-tight truncate max-w-full text-[#EFE4CE]/35">
                                {card.region[lang]}
                              </span>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col justify-between gap-2">
                  {selectedCardUnlocked ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start gap-3">
                        <div className="shrink-0">
                          <CardArtwork
                            cardId={selectedCard.id}
                            imageUrl={snapshot.cardSealedUrl}
                            alt={selectedCard.names[lang]}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-pixel text-[10px] text-[#D9B45B] mb-0.5">
                            {selectedCard.titles[lang]}
                          </div>
                          <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                            {selectedCard.names[lang]}
                          </h3>
                          <div className="font-pixel text-[10px] text-[#EFE4CE]/65 mt-1">
                            {t.cardRegionLabel}: {selectedCard.region[lang]}
                          </div>
                          <div className="inline-flex items-center gap-1 mt-1 font-pixel text-[9px]">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: selectedSeasonMeta.accentColor }}
                              aria-hidden="true"
                            />
                            <span style={{ color: selectedSeasonMeta.accentColor }}>
                              {selectedSeasonMeta.labels[lang]}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="font-ui text-xs text-[#EFE4CE]/88 leading-relaxed">
                        {selectedCard.lore[lang]}
                      </p>

                      <div className="pt-2 border-t border-[#4A3528]/80">
                        <div className="font-pixel text-[10px] text-[#3FE0A0] uppercase tracking-wider">
                          {t.cardPassiveBonusLabel}
                        </div>
                        <p className="font-pixel text-xs text-[#EFE4CE] mt-0.5">
                          {selectedCard.passiveBonus[lang]}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-11 h-14 shrink-0 bg-[#151210] border border-[#4A3528] flex flex-col items-center justify-center gap-1">
                          <Lock className="w-4 h-4 text-[#EFE4CE]/35" aria-hidden="true" />
                          <span className="font-gothic text-[10px] text-[#EFE4CE]/35">
                            {selectedCard.roman}
                          </span>
                        </div>
                        <div>
                          <div className="font-pixel text-[10px] text-[#D9B45B]/80">
                            #{String(selectedCard.id).padStart(3, '0')} · {t.cardsUndiscovered}
                          </div>
                          <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                            {selectedCard.region[lang]}
                          </h3>
                          <div className="inline-flex items-center gap-1 mt-0.5 font-pixel text-[9px]">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: selectedSeasonMeta.accentColor }}
                              aria-hidden="true"
                            />
                            <span style={{ color: selectedSeasonMeta.accentColor }}>
                              {lang === 'pt-BR'
                                ? `Estação: ${selectedSeasonMeta.labels[lang]}${
                                    selectedCardAvailableNow ? ' (Ativa agora!)' : ''
                                  }`
                                : `Season: ${selectedSeasonMeta.labels[lang]}${
                                    selectedCardAvailableNow ? ' (Active now!)' : ''
                                  }`}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#4A3528]/80">
                        <div className="font-pixel text-[10px] text-[#D9B45B] mb-1">
                          {t.cardHintLabel}
                        </div>
                        <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/80 leading-relaxed italic">
                          “{selectedCard.hint[lang]}”
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* ================= TAB 3: RELATIONSHIPS & CIVIC REPUTATION ================= */}
        {snapshot.ledgerTab === 'relationships' && (
          <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
            {/* Left: Met NPCs with Friendship Hearts, Story Chapters & Secret Love Bar (strictly hidden until 3♥) */}
            <div className="flex flex-col gap-2.5">
              {rel.npcs
                .filter((npc) => npc.id === 'gideon' || npc.met)
                .map((npc) => {
                  const def = NPC_CATALOG[npc.id];
                  const heartPct = Math.round(
                    (npc.progressInHeart / RELATIONSHIP_CONFIG.POINTS_PER_HEART) * 100
                  );
                  const loveProgressPct =
                    npc.loveHearts >= npc.maxHearts
                      ? 100
                      : npc.lovePoints % RELATIONSHIP_CONFIG.POINTS_PER_HEART;
                  const romanStage =
                    npc.storyStage === 4
                      ? 'IV'
                      : npc.storyStage === 3
                      ? 'III'
                      : npc.storyStage === 2
                      ? 'II'
                      : 'I';
                  const familyBtnLabel =
                    snapshot.playerAppearance.gender === 'other'
                      ? t.romanceAdoptionAction
                      : t.romanceChildAction;

                  return (
                    <div
                      key={npc.id}
                      className={`bg-[#1D1816] border p-2.5 sm:p-3 flex items-start gap-3 ${
                        npc.isSpouse
                          ? 'border-[#D9B45B]'
                          : npc.isDating || npc.loveUnlocked
                          ? 'border-[#D15A7C]'
                          : 'border-[#4A3528]'
                      }`}
                    >
                      <PortraitView
                        speakerId={npc.id}
                        expression={npc.points >= 20 ? 'happy' : 'neutral'}
                        imageUrl={snapshot.npcPortraitUrls[npc.id]}
                        alt={def.names[lang]}
                        sizeClass="w-14 h-14 sm:w-16 sm:h-16"
                      />

                      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-none truncate">
                            {def.names[lang]}
                          </h3>
                          <span className="font-pixel text-[10px] sm:text-xs text-[#D9B45B] tabular-nums whitespace-nowrap">
                            {npc.hearts}/{npc.maxHearts} ♥ · {npc.points} {t.affinityPointsUnit}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="font-pixel text-[10px] text-[#D9B45B]/85 leading-none">
                            {def.roles[lang]}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-1.5 py-0.5 bg-[#241E1C] border border-[#4A3528] font-pixel text-[9px] text-[#EFE4CE]/85 leading-none whitespace-nowrap">
                              {lang === 'pt-BR' ? `Cap. ${romanStage}/IV` : `Ch. ${romanStage}/IV`}
                            </span>

                            {npc.isSpouse ? (
                              <span className="px-1.5 py-0.5 bg-[#3B2E1E] border border-[#D9B45B] font-pixel text-[9px] text-[#D9B45B] leading-none whitespace-nowrap">
                                {t.romanceSpouseBadge}
                              </span>
                            ) : npc.isDating ? (
                              <span className="px-1.5 py-0.5 bg-[#3A2124] border border-[#D15A7C] font-pixel text-[9px] text-[#F7A8BE] leading-none whitespace-nowrap">
                                {t.romanceDatingBadge}
                              </span>
                            ) : npc.loveUnlocked ? (
                              <span className="px-1.5 py-0.5 bg-[#3A1E2B] border border-[#E0688B] font-pixel text-[9px] text-[#FFADCA] leading-none whitespace-nowrap">
                                {lang === 'pt-BR' ? 'Amor Despertado' : 'Love Awakened'}
                              </span>
                            ) : null}

                            {npc.isSpouse && rel.hasChild && (
                              <span className="px-1.5 py-0.5 bg-[#1B3025] border border-[#3FE0A0] font-pixel text-[9px] text-[#3FE0A0] leading-none whitespace-nowrap">
                                {t.familyQuestCompletedBadge}
                              </span>
                            )}

                            {npc.isSpouse && rel.cribInstalled && !rel.hasChild && (
                              <span className="px-1.5 py-0.5 bg-[#202B24] border border-[#3E6B48] font-pixel text-[9px] text-[#3FE0A0] leading-none whitespace-nowrap">
                                {t.cribInstalledBadge}
                              </span>
                            )}

                            {npc.giftedToday && (
                              <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#3FE0A0] leading-none whitespace-nowrap">
                                <Gift className="w-2.5 h-2.5" aria-hidden="true" />
                                <span>{t.npcGiftedTodayBadge}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="font-ui text-[11px] sm:text-xs text-[#EFE4CE]/80 leading-snug">
                          {def.bio[lang]}
                        </p>

                        {/* Friendship 10-Heart Row */}
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="font-pixel text-[9px] text-[#D9B45B]/85 uppercase tracking-wide">
                            {lang === 'pt-BR' ? 'Amizade' : 'Friendship'}
                          </span>
                          <div className="flex items-center gap-0.5" aria-label={t.affinityHeartsLabel}>
                            {Array.from({ length: npc.maxHearts }).map((_, idx) => {
                              const filled = idx < npc.hearts;
                              return (
                                <Heart
                                  key={idx}
                                  className={`w-3.5 h-3.5 ${
                                    filled
                                      ? 'text-[#E8A849] fill-[#E8A849]'
                                      : 'text-[#4A3528] fill-[#241E1C]'
                                  }`}
                                  aria-hidden="true"
                                />
                              );
                            })}
                          </div>
                        </div>

                        {/* Sub-heart Friendship progress bar */}
                        <svg
                          viewBox="0 0 100 5"
                          preserveAspectRatio="none"
                          className="w-full h-1.5 block bg-[#15110F] border border-[#4A3528]"
                          aria-hidden="true"
                        >
                          <rect x="0" y="0" width={heartPct} height="5" fill="#E8A849" />
                        </svg>

                        {/* HIDDEN LOVE BAR — Strictly rendered ONLY after 3+ Friendship hearts on the 6 secret NPCs! */}
                        {npc.loveUnlocked && (
                          <div className="mt-0.5 bg-[#2A1720] border border-[#D15A7C]/75 px-2 py-1.5 flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-pixel text-[9px] text-[#FF9EC0] uppercase tracking-wide">
                                {lang === 'pt-BR' ? 'Amor Secreto' : 'Secret Love'} · {npc.loveHearts}/10
                              </span>
                              <div className="flex items-center gap-0.5">
                                {Array.from({ length: npc.maxHearts }).map((_, idx) => {
                                  const filled = idx < npc.loveHearts;
                                  return (
                                    <Heart
                                      key={idx}
                                      className={`w-3 h-3 ${
                                        filled
                                          ? 'text-[#F05A89] fill-[#F05A89]'
                                          : 'text-[#5A2D3D] fill-[#211219]'
                                      }`}
                                      aria-hidden="true"
                                    />
                                  );
                                })}
                              </div>
                            </div>
                            <svg
                              viewBox="0 0 100 4"
                              preserveAspectRatio="none"
                              className="w-full h-1.5 block bg-[#180C12] border border-[#6E2C42]"
                              aria-hidden="true"
                            >
                              <rect x="0" y="0" width={loveProgressPct} height="4" fill="#F05A89" />
                            </svg>
                          </div>
                        )}

                        {/* 14-Day Pregnancy / Adoption Progression Bar */}
                        {npc.isSpouse && rel.familyStatus === 'in_progress' && (
                          <div className="mt-1 bg-[#241E1C] border border-[#D9B45B]/75 px-2 py-1.5 flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2 font-pixel text-[10px]">
                              <span className="inline-flex items-center gap-1 text-[#3FE0A0]">
                                <Baby className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>
                                  {rel.familyMode === 'adoption'
                                    ? t.familyAdoptionProgress
                                    : t.familyPregnancyProgress}
                                </span>
                              </span>
                              <span className="text-[#D9B45B] tabular-nums">
                                {t.dayLabel} {rel.familyProgressDays} {t.familyDaysUnitOf14}
                              </span>
                            </div>
                            <svg
                              viewBox="0 0 100 5"
                              preserveAspectRatio="none"
                              className="w-full h-1.5 block bg-[#15110F] border border-[#4A3528]"
                              aria-hidden="true"
                            >
                              <rect
                                x="0"
                                y="0"
                                width={Math.min(
                                  100,
                                  Math.round(
                                    (rel.familyProgressDays / Math.max(1, rel.familyTotalDays)) *
                                      100
                                  )
                                )}
                                height="5"
                                fill="#3FE0A0"
                              />
                            </svg>
                          </div>
                        )}

                        {/* Direct Romance / Marriage / Family Quest Actions */}
                        {(npc.canDate ||
                          npc.canPropose ||
                          npc.canFamilyQuest ||
                          (npc.isSpouse &&
                            !rel.cribInstalled &&
                            !rel.hasChild &&
                            rel.familyStatus === 'none')) && (
                          <div className="pt-1 flex flex-wrap items-center gap-1.5">
                            {npc.canDate && (
                              <button
                                type="button"
                                onClick={() => onAskToDate(npc.id)}
                                className="cursor-pointer px-2.5 py-1 bg-[#3D2628] border border-[#D9B45B] hover:bg-[#4F2F32] font-pixel text-[10px] sm:text-xs text-[#EFE4CE] inline-flex items-center gap-1"
                              >
                                <Heart
                                  className="w-3 h-3 text-[#E87A7A] fill-[#E87A7A]"
                                  aria-hidden="true"
                                />
                                <span>{t.romanceAskDateAction}</span>
                              </button>
                            )}

                            {npc.canPropose && (
                              <button
                                type="button"
                                onClick={() => onPropose(npc.id)}
                                className="parchment-cta cursor-pointer px-2.5 py-1 font-pixel text-[10px] sm:text-xs inline-flex items-center gap-1"
                              >
                                <Sparkles className="w-3 h-3" aria-hidden="true" />
                                <span>{t.romanceProposeAction}</span>
                              </button>
                            )}

                            {npc.canFamilyQuest && (
                              <button
                                type="button"
                                onClick={() => onStartFamilyQuest(npc.id)}
                                className="cursor-pointer px-2.5 py-1 bg-[#1E3328] border border-[#3FE0A0] hover:bg-[#274234] font-pixel text-[10px] sm:text-xs text-[#3FE0A0] inline-flex items-center gap-1"
                              >
                                <Baby className="w-3 h-3" aria-hidden="true" />
                                <span>{familyBtnLabel}</span>
                              </button>
                            )}

                            {npc.isSpouse &&
                              !rel.cribInstalled &&
                              !rel.hasChild &&
                              rel.familyStatus === 'none' && (
                                <span className="font-pixel text-[10px] text-[#E8A849]">
                                  {t.familyNeedsFurnitureShopHint}
                                </span>
                              )}
                          </div>
                        )}
                        {/* INTERTWINED STORY CHAPTERS, SECRET FAVORITE GIFTS & TRUST QUESTS (2♥ / 4♥ / 6♥) */}
                        {(() => {
                          const narrative = NPC_NARRATIVE_CATALOG[npc.id];
                          if (!narrative) return null;
                          const discoveredFavs = snapshot.discoveredNpcFavorites[npc.id] ?? [];
                          const unlockedChapters = narrative.chapters.filter(
                            (ch) =>
                              ch.stage === 1 ||
                              (npc.hearts >= ch.minHearts && snapshot.day >= ch.minDay) ||
                              npc.storyStage >= ch.stage
                          );
                          const latestChapter =
                            unlockedChapters[unlockedChapters.length - 1] ?? narrative.chapters[0];
                          const nextLockedChapter = narrative.chapters.find(
                            (ch) => !unlockedChapters.includes(ch)
                          );

                          return (
                            <div className="mt-1 pt-1.5 border-t border-[#4A3528]/70 flex flex-col gap-1.5">
                              {/* Latest Intertwined Story Chapter */}
                              {latestChapter && (
                                <div className="bg-[#151110] border border-[#4A3528]/80 px-2 py-1.5 flex flex-col gap-0.5">
                                  <div className="flex flex-wrap items-center justify-between gap-1">
                                    <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#D9B45B] font-bold">
                                      <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
                                      <span>{latestChapter.title[lang]}</span>
                                    </span>
                                    {latestChapter.connectionTag && (
                                      <span className="font-pixel text-[8px] px-1 py-0.5 bg-[#241E1C] border border-[#D9B45B]/45 text-[#3FE0A0]">
                                        {latestChapter.connectionTag[lang]}
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-ui text-[10px] text-[#EFE4CE]/82 leading-snug">
                                    {latestChapter.body[lang]}
                                  </p>
                                  {nextLockedChapter && (
                                    <div className="font-pixel text-[8px] text-[#EFE4CE]/45 mt-0.5">
                                      🔒 {nextLockedChapter.title[lang]} ({nextLockedChapter.minHearts}♥ ·{' '}
                                      {lang === 'pt-BR' ? `Dia ${nextLockedChapter.minDay}+` : `Day ${nextLockedChapter.minDay}+`})
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Secret Favorite Gifts (hidden as ??? until discovered) */}
                              <div className="flex flex-wrap items-center gap-1 font-pixel text-[9px]">
                                <span className="text-[#EFE4CE]/65">
                                  {lang === 'pt-BR' ? 'Favoritos:' : 'Favorites:'}
                                </span>
                                {narrative.secretFavorites.map((favId, fIdx) => {
                                  const revealed = discoveredFavs.includes(favId);
                                  const favDef = ITEM_CATALOG[favId];
                                  return (
                                    <span
                                      key={`${favId}_${fIdx}`}
                                      className={`px-1.5 py-0.5 border ${
                                        revealed
                                          ? 'bg-[#1D3228] border-[#3FE0A0]/70 text-[#3FE0A0]'
                                          : 'bg-[#171312] border-[#4A3528] text-[#EFE4CE]/45'
                                      }`}
                                    >
                                      {revealed && favDef ? favDef.names[lang] : '???'}
                                    </span>
                                  );
                                })}
                              </div>

                              {/* Secret Trust Quests (2♥ / 4♥ / 6♥) */}
                              <div className="flex flex-col gap-1">
                                {narrative.secretQuests.map((quest) => {
                                  const isDone = snapshot.completedNpcSecretQuests.includes(quest.id);
                                  const isUnlocked = npc.hearts >= quest.minHearts;
                                  const reqQty = quest.requiredQty ?? 1;
                                  const ownedQty = quest.requiredItemId
                                    ? countOwnedItem(quest.requiredItemId)
                                    : reqQty;
                                  const canTurnIn = !isDone && isUnlocked && ownedQty >= reqQty;
                                  const reqDef = quest.requiredItemId
                                    ? ITEM_CATALOG[quest.requiredItemId]
                                    : null;

                                  return (
                                    <div
                                      key={quest.id}
                                      className={`px-2 py-1 border flex flex-wrap items-center justify-between gap-1.5 ${
                                        isDone
                                          ? 'bg-[#182820] border-[#3FE0A0]/60'
                                          : isUnlocked
                                          ? 'bg-[#221B18] border-[#D9B45B]/55'
                                          : 'bg-[#151110] border-[#4A3528]/60 opacity-70'
                                      }`}
                                    >
                                      <div className="min-w-0 flex-1">
                                        <div className="font-pixel text-[9px] text-[#EFE4CE] flex items-center gap-1">
                                          <span className="text-[#D9B45B]">{quest.minHearts}♥</span>
                                          <span className="truncate font-bold">{quest.title[lang]}</span>
                                        </div>
                                        {isUnlocked && !isDone && (
                                          <div className="font-ui text-[10px] text-[#EFE4CE]/75 leading-tight">
                                            {quest.description[lang]}
                                            {reqDef && (
                                              <span className="ml-1 font-pixel text-[9px] text-[#D9B45B]">
                                                ({ownedQty}/{reqQty} {reqDef.names[lang]})
                                              </span>
                                            )}
                                          </div>
                                        )}
                                      </div>

                                      {isDone ? (
                                        <span className="font-pixel text-[8px] text-[#3FE0A0] whitespace-nowrap">
                                          ✓ {lang === 'pt-BR' ? 'Concluída' : 'Done'}
                                        </span>
                                      ) : !isUnlocked ? (
                                        <span className="font-pixel text-[8px] text-[#EFE4CE]/45 whitespace-nowrap">
                                          🔒 {quest.minHearts}♥
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          disabled={!canTurnIn}
                                          onClick={() => onCompleteNpcQuest?.(quest.id)}
                                          className={`px-2 py-0.5 font-pixel text-[9px] whitespace-nowrap ${
                                            canTurnIn
                                              ? 'parchment-cta cursor-pointer'
                                              : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                                          }`}
                                        >
                                          {canTurnIn
                                            ? lang === 'pt-BR'
                                              ? `Entregar (+${quest.rewardGold}g)`
                                              : `Complete (+${quest.rewardGold}g)`
                                            : lang === 'pt-BR'
                                            ? 'Em Andamento'
                                            : 'In Progress'}
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* Right: Civic Reputation, Works & Persistent Animal Friendship */}
            <div className="bg-[#1D1816] border border-[#4A3528] p-3.5 flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2 border-b border-[#4A3528] pb-2">
                  <Scale className="w-4 h-4 text-[#D9B45B]" aria-hidden="true" />
                  <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base">
                    {t.civicReputationTitle}
                  </h3>
                </div>

                <p className="font-ui text-xs text-[#EFE4CE]/80 leading-relaxed">
                  {t.relationshipsSubtitle}
                </p>

                <div className="bg-[#241E1C] border border-[#D9B45B]/60 p-2.5 flex items-center justify-between">
                  <span className="font-pixel text-xs text-[#EFE4CE]/75">
                    {t.civicProfileLabel}
                  </span>
                  <span className="font-gothic font-bold text-sm text-[#D9B45B]">
                    {civicProfileLabel}
                  </span>
                </div>

                {/* Benefactor vs Tycoon Scores & Balance SVG Bar */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <div className="flex items-center justify-between font-pixel text-xs tabular-nums">
                    <span className="text-[#3FE0A0]">
                      {t.reputationBenefactor}: {rel.benefactor}
                    </span>
                    <span className="text-[#E8A849]">
                      {t.reputationTycoon}: {rel.tycoon}
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 100 10"
                    preserveAspectRatio="none"
                    className="w-full h-2.5 block bg-[#15110F] border border-[#4A3528]"
                    aria-label={t.civicReputationTitle}
                  >
                    <rect x="0" y="0" width={benefactorPct} height="10" fill="#3E6B48" />
                    <rect
                      x={benefactorPct}
                      y="0"
                      width={100 - benefactorPct}
                      height="10"
                      fill="#E8A849"
                    />
                    <rect x="49.5" y="0" width="1" height="10" fill="#EFE4CE" opacity="0.65" />
                  </svg>
                </div>

                {/* Cinzaverde Civic Works Status (Benefactor vs. Tycoon reconstruction) */}
                <div className="pt-2.5 border-t border-[#4A3528] flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 font-pixel text-[11px] text-[#D9B45B]">
                    <Landmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.ledgerCivicWorksTitle}</span>
                  </div>

                  {ECONOMY_DATA.civicWorks.map((work) => {
                    const built = snapshot.completedWorkIds.includes(work.id);
                    return (
                      <div
                        key={work.id}
                        className="bg-[#241E1C] border border-[#4A3528]/85 px-2.5 py-1.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-gothic font-bold text-xs text-[#EFE4CE] leading-tight truncate">
                            {work.titles[lang]}
                          </div>
                          <div
                            className={`font-pixel text-[9px] leading-none mt-0.5 ${
                              work.path === 'benefactor' ? 'text-[#3FE0A0]' : 'text-[#E8A849]'
                            }`}
                          >
                            {work.subtitles[lang]}
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 font-pixel text-[10px] whitespace-nowrap shrink-0 ${
                            built ? 'text-[#3FE0A0]' : 'text-[#EFE4CE]/45'
                          }`}
                        >
                          {built && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                          <span>{built ? t.civicWorkStatusBuilt : t.civicWorkStatusPending}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Persistent Animal Friendship Meter (Silent animals across Farm, Valley & Swamp) */}
                <div className="pt-2.5 border-t border-[#4A3528] flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[11px] text-[#3FE0A0]">
                      {lang === 'pt-BR' ? 'Amizade com Animais' : 'Animal Friendship'}
                    </span>
                    <span className="font-pixel text-[9px] text-[#EFE4CE]/65">
                      {lang === 'pt-BR' ? '3+♥ = +Qualidade' : '3+♥ = +Quality'}
                    </span>
                  </div>

                  {Object.keys(snapshot.animalFriendship ?? {}).length === 0 ? (
                    <p className="font-ui text-[11px] text-[#EFE4CE]/65 italic">
                      {lang === 'pt-BR'
                        ? 'Faça carinho nos animais da fazenda, bosque e pântano com [E] / [A] para cultivar laços.'
                        : 'Pet animals on the farm, woods, and swamp with [E] / [A] to build quiet bonds.'}
                    </p>
                  ) : (
                    <div className="flex flex-col gap-1.5 max-h-44 overflow-y-auto pr-0.5">
                      {Object.entries(snapshot.animalFriendship ?? {})
                        .sort((a, b) => b[1] - a[1])
                        .map(([speciesKey, pts]) => {
                          const hearts = Math.min(5, Math.floor(pts / 20));
                          const labelMap: Record<string, { pt: string; en: string }> = {
                            vaca: { pt: 'Vaca Leiteira', en: 'Dairy Cow' },
                            galinha: { pt: 'Galinha Caipira', en: 'Farm Hen' },
                            ovelha: { pt: 'Ovelha Lanuda', en: 'Woolly Sheep' },
                            porco: { pt: 'Porco Farejador', en: 'Truffle Pig' },
                            cavalo: { pt: 'Cavalo de Montaria', en: 'Riding Horse' },
                            cachorro: { pt: 'Cão Pastor', en: 'Shepherd Dog' },
                            gato: { pt: 'Gato da Bruma', en: 'Mist Cat' },
                            pato: { pt: 'Pato da Lagoa', en: 'Pond Duck' },
                            coelho: { pt: 'Coelho do Bosque', en: 'Woodland Rabbit' },
                            cervo: { pt: 'Cervo Silvestre', en: 'Forest Deer' },
                            raposa: { pt: 'Raposa Dourada', en: 'Golden Fox' },
                            coruja: { pt: 'Coruja da Bruma', en: 'Mist Owl' },
                            sapo: { pt: 'Sapo do Pântano', en: 'Swamp Frog' },
                            jacare: { pt: 'Jacaré do Pântano', en: 'Swamp Gator' },
                            garca: { pt: 'Garça Esmeralda', en: 'Emerald Heron' },
                          };
                          const name = labelMap[speciesKey]
                            ? lang === 'pt-BR'
                              ? labelMap[speciesKey].pt
                              : labelMap[speciesKey].en
                            : speciesKey;

                          return (
                            <div
                              key={speciesKey}
                              className="bg-[#241E1C] border border-[#4A3528]/85 px-2.5 py-1.5 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="font-gothic font-bold text-xs text-[#EFE4CE] leading-tight truncate">
                                  {name}
                                </div>
                                {hearts >= 3 && (
                                  <div className="font-pixel text-[9px] text-[#3FE0A0] leading-none mt-0.5">
                                    {lang === 'pt-BR' ? 'Amigo Fiel (+Bônus)' : 'Loyal Friend (+Bonus)'}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-0.5 shrink-0">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Heart
                                    key={i}
                                    className={`w-3 h-3 ${
                                      i < hearts
                                        ? 'text-[#3FE0A0] fill-[#3FE0A0]'
                                        : 'text-[#4A3528] fill-[#15110F]'
                                    }`}
                                    aria-hidden="true"
                                  />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: XBOX ACHIEVEMENTS ================= */}
        {snapshot.ledgerTab === 'achievements' && (
          <div className="flex flex-col gap-3 min-h-0 flex-1 overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1D1816] border border-[#4A3528] px-3 py-2">
              <div className="min-w-0">
                <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-tight">
                  {t.achievementsTitle}
                </h3>
                <p className="font-ui text-xs text-[#EFE4CE]/75">{t.achievementsSubtitle}</p>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-[#241E1C] border border-[#D9B45B] font-pixel text-xs text-[#D9B45B] tabular-nums">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {ACHIEVEMENTS_CATALOG.filter((a) =>
                    snapshot.unlockedAchievementIds.includes(a.id)
                  ).reduce((acc, a) => acc + a.gamerscore, 0)}{' '}
                  / {ACHIEVEMENTS_CATALOG.reduce((acc, a) => acc + a.gamerscore, 0)} G
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ACHIEVEMENTS_CATALOG.map((ach) => {
                const unlocked = snapshot.unlockedAchievementIds.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-3 flex items-start gap-3 border transition-colors ${
                      unlocked
                        ? 'bg-[#28211B] border-[#D9B45B] shadow-[inset_0_0_12px_rgba(217,180,91,0.18)]'
                        : 'bg-[#191513] border-[#4A3528]/80 opacity-80'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 shrink-0 flex items-center justify-center border ${
                        unlocked
                          ? 'bg-[#3A2E1E] border-[#D9B45B] text-[#D9B45B]'
                          : 'bg-[#14110F] border-[#4A3528] text-[#EFE4CE]/30'
                      }`}
                    >
                      {unlocked ? (
                        <Trophy className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Lock className="w-4 h-4" aria-hidden="true" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4
                          className={`font-gothic font-bold text-sm leading-snug ${
                            unlocked ? 'text-[#EFE4CE]' : 'text-[#EFE4CE]/65'
                          }`}
                        >
                          {ach.titles[lang]}
                        </h4>
                        <span
                          className={`font-pixel text-[10px] px-1.5 py-0.5 border tabular-nums shrink-0 ${
                            unlocked
                              ? 'bg-[#3A2E1E] border-[#D9B45B] text-[#D9B45B]'
                              : 'bg-[#1D1816] border-[#4A3528] text-[#EFE4CE]/45'
                          }`}
                        >
                          {ach.gamerscore}G
                        </span>
                      </div>

                      <p className="font-ui text-xs text-[#EFE4CE]/80 leading-relaxed">
                        {ach.descriptions[lang]}
                      </p>

                      <div className="pt-0.5">
                        <span
                          className={`font-pixel text-[10px] ${
                            unlocked ? 'text-[#3FE0A0]' : 'text-[#EFE4CE]/45'
                          }`}
                        >
                          {unlocked ? t.achievementUnlockedTag : t.achievementLockedLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= VALLEY GOALS TAB ("METAS DO VALE") ================= */}
        {snapshot.ledgerTab === 'goals' && (() => {
          const civicTotal = ECONOMY_DATA.civicWorks.length + ECONOMY_DATA.decrees.length;
          const civicDone = snapshot.completedWorkIds.length + snapshot.completedDecreeIds.length;
          const cardsDone = snapshot.unlockedCardIds.length;
          const maxFloorUnlocked = Math.max(1, ...snapshot.unlockedElevatorFloors, snapshot.mineFloor);
          const animalGoalTarget = 12;
          const animalProgress = Math.min(
            animalGoalTarget,
            snapshot.totalAnimalProductsCollected + snapshot.totalAnimalsPetted
          );
          const familyStepsDone =
            (snapshot.relationships.spouseId ? 1 : 0) +
            (snapshot.relationships.cribInstalled ? 1 : 0) +
            (snapshot.relationships.hasChild ? 1 : 0);

          const valleyGoals = [
            {
              id: 'civic',
              title: lang === 'pt-BR' ? 'Obras Cívicas & Decretos de Cinzaverde' : 'Cinzaverde Civic Works & Decrees',
              desc:
                lang === 'pt-BR'
                  ? 'Conclua as obras públicas da Prefeitura e entregue os decretos cívicos do vale.'
                  : 'Complete Town Hall public works and fulfill Cinzaverde civic decrees.',
              current: civicDone,
              target: civicTotal,
              unit: lang === 'pt-BR' ? 'obras/decretos' : 'works/decrees',
              done: civicDone >= civicTotal,
            },
            {
              id: 'cards',
              title: lang === 'pt-BR' ? 'As 100 Cartas Lendárias de Cinzaverde' : 'The 100 Legend Cards of Cinzaverde',
              desc:
                lang === 'pt-BR'
                  ? 'Explore todo o vale, pesque espécies raras e conclua missões secretas para reunir as 100 Cartas (marcos em 10, 25, 50, 75 e 100).'
                  : 'Explore the entire valley, catch rare fish, and finish secret quests to gather all 100 Cards (milestones at 10, 25, 50, 75 & 100).',
              current: cardsDone,
              target: LEGEND_CARDS_CATALOG.length,
              unit: lang === 'pt-BR' ? 'cartas' : 'cards',
              done: cardsDone >= LEGEND_CARDS_CATALOG.length,
            },
            {
              id: 'catacombs',
              title: lang === 'pt-BR' ? 'Andar 10 das Catacumbas Antigas' : 'Ancient Catacombs — Floor 10',
              desc:
                lang === 'pt-BR'
                  ? 'Desça pelas Catacumbas abaixo do Celeiro, derrote os guardiões e destrave o Elevador até o Andar 10.'
                  : 'Descend beneath the Barn, brave the guardians, and unlock the Elevator down to Floor 10.',
              current: Math.min(10, maxFloorUnlocked),
              target: 10,
              unit: lang === 'pt-BR' ? 'andares' : 'floors',
              done: snapshot.unlockedElevatorFloors.includes(10) || maxFloorUnlocked >= 10,
            },
            {
              id: 'livestock',
              title: lang === 'pt-BR' ? 'Criação de Animais & Botânica do Vale' : 'Farm Livestock & Valley Botany',
              desc:
                lang === 'pt-BR'
                  ? `Cuide dos animais da fazenda, colha produtos no cercado e colete flores silvestres (${snapshot.totalFlowersHarvested} flores colhidas).`
                  : `Care for your farm animals, gather corral produce, and harvest wildflowers (${snapshot.totalFlowersHarvested} flowers picked).`,
              current: animalProgress,
              target: animalGoalTarget,
              unit: lang === 'pt-BR' ? 'cuidados' : 'care actions',
              done: animalProgress >= animalGoalTarget,
            },
            {
              id: 'family',
              title: lang === 'pt-BR' ? 'Casamento & Nova Geração' : 'Marriage & New Generation',
              desc:
                lang === 'pt-BR'
                  ? 'Construa um lar amoroso: case-se em Cinzaverde, instale o Berço de Madeira e celebre a Nova Geração.'
                  : 'Build a warm home: marry in Cinzaverde, install the Wooden Crib, and welcome the New Generation.',
              current: familyStepsDone,
              target: 3,
              unit: lang === 'pt-BR' ? 'etapas' : 'milestones',
              done: snapshot.relationships.hasChild,
            },
          ];

          const completedGoalsCount = valleyGoals.filter((g) => g.done).length;

          return (
            <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-hidden">
              <div className="bg-[#1D1816] border border-[#4A3528] px-3 py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-gothic font-bold text-sm text-[#D9B45B] truncate">
                    {t.goalsTitle}
                  </h3>
                  <p className="font-ui text-[11px] text-[#EFE4CE]/75 truncate">
                    {t.goalsSubtitle}
                  </p>
                </div>
                <span className="font-pixel text-xs font-bold text-[#3FE0A0] tabular-nums shrink-0">
                  {completedGoalsCount}/{valleyGoals.length}
                </span>
              </div>

              {/* Engineer Marcos's Active Construction Queue (Strictly 1 Build/Day) */}
              <div className="bg-[#18221D] border border-[#3FE0A0]/55 px-3 py-2 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2 font-pixel text-[10px]">
                  <span className="inline-flex items-center gap-1.5 text-[#3FE0A0] font-bold">
                    <Hammer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {lang === 'pt-BR'
                        ? 'Fila de Obras do Engenheiro Marcos (1 entrega/manhã)'
                        : "Engineer Marcos's Build Queue (1 completion/morning)"}
                    </span>
                  </span>
                  <span className="text-[#D9B45B] tabular-nums">
                    {snapshot.constructionQueue.length}{' '}
                    {lang === 'pt-BR' ? 'na fila' : 'queued'}
                  </span>
                </div>
                {snapshot.constructionQueue.length === 0 ? (
                  <p className="font-ui text-[10px] text-[#EFE4CE]/70">
                    {lang === 'pt-BR'
                      ? 'Nenhuma reforma em andamento. Visite a Oficina do Engenheiro Marcos na Praça para encomendar upgrades (Nv.1 → Nv.3).'
                      : "No active builds. Visit Engineer Marcos's Workshop in the Square to order evolutionary upgrades (Lv.1 → Lv.3)."}
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {snapshot.constructionQueue.map((order, idx) => {
                      const line = BUILDING_UPGRADE_CATALOG.find((b) => b.id === order.structureId);
                      return (
                        <span
                          key={`${order.structureId}_${order.targetLevel}_${idx}`}
                          className={`px-2 py-0.5 font-pixel text-[9px] border ${
                            idx === 0
                              ? 'bg-[#24382D] border-[#3FE0A0] text-[#3FE0A0]'
                              : 'bg-[#1D1816] border-[#4A3528] text-[#EFE4CE]/80'
                          }`}
                        >
                          #{idx + 1}{' '}
                          {line ? line.names[lang] : order.structureId} → Nv.{order.targetLevel}
                          {idx === 0
                            ? lang === 'pt-BR'
                              ? ' (Pronto amanhã!)'
                              : ' (Ready tomorrow!)'
                            : ''}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 overflow-y-auto pr-1 min-h-0">
                {valleyGoals.map((goal) => {
                  const pct = Math.max(0, Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100)));
                  return (
                    <div
                      key={goal.id}
                      className={`p-2.5 border flex flex-col gap-1.5 ${
                        goal.done
                          ? 'bg-[#1D2D24] border-[#3FE0A0]'
                          : 'bg-[#1D1816] border-[#4A3528]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {goal.done ? (
                            <CheckCircle2 className="w-4 h-4 text-[#3FE0A0] shrink-0" aria-hidden="true" />
                          ) : (
                            <Sparkles className="w-4 h-4 text-[#D9B45B] shrink-0" aria-hidden="true" />
                          )}
                          <span className="font-gothic font-bold text-xs sm:text-sm text-[#EFE4CE] truncate">
                            {goal.title}
                          </span>
                        </div>
                        <span
                          className={`font-pixel text-[10px] px-1.5 py-0.5 border tabular-nums shrink-0 ${
                            goal.done
                              ? 'bg-[#1E3328] border-[#3FE0A0] text-[#3FE0A0]'
                              : 'bg-[#241E1C] border-[#4A3528] text-[#D9B45B]'
                          }`}
                        >
                          {goal.done ? t.goalsDoneTag : `${goal.current}/${goal.target} ${goal.unit}`}
                        </span>
                      </div>

                      <p className="font-ui text-[11px] text-[#EFE4CE]/80 leading-snug">
                        {goal.desc}
                      </p>

                      <svg
                        viewBox="0 0 100 6"
                        preserveAspectRatio="none"
                        className="w-full h-1.5 block bg-[#141110] border border-[#4A3528]"
                        aria-hidden="true"
                      >
                        <rect
                          x="0"
                          y="0"
                          width={pct}
                          height="6"
                          fill={goal.done ? '#3FE0A0' : '#D9B45B'}
                        />
                      </svg>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ================= TAB: ÁLBUM DE PESCA (8 ESPÉCIES POR BIOMA) ================= */}
        {snapshot.ledgerTab === 'fishing' && (() => {
          const caughtSpeciesCount = FISH_SPECIES.filter(
            (f) => (snapshot.fishingAlbum[f.id]?.caughtCount ?? 0) > 0
          ).length;
          const pct = Math.round((caughtSpeciesCount / FISH_SPECIES.length) * 100);
          return (
            <div className="flex flex-col gap-2.5 min-h-0 flex-1 overflow-y-auto pr-0.5">
              <div className="bg-[#1D1816] border border-[#4A3528] px-3 py-2 flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-gothic font-bold text-[#D9B45B] text-sm sm:text-base leading-tight">
                      {lang === 'pt-BR'
                        ? `Álbum de Pesca de Cinzaverde (${caughtSpeciesCount}/${FISH_SPECIES.length})`
                        : `Cinzaverde Fishing Album (${caughtSpeciesCount}/${FISH_SPECIES.length})`}
                    </h3>
                    <p className="font-ui text-[11px] text-[#EFE4CE]/75">
                      {lang === 'pt-BR'
                        ? 'Pesque nos Rios/Cachoeira, no Pântano da Bruma e no Mar/Cais em diferentes horários e climas!'
                        : 'Fish in Rivers/Waterfall, Mist Swamp, and Sea/Pier across times of day and weather!'}
                    </p>
                  </div>
                  {caughtSpeciesCount >= FISH_SPECIES.length ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#182E25] border border-[#3FE0A0] font-pixel text-[10px] text-[#3FE0A0]">
                      <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {lang === 'pt-BR' ? 'Mestre Pescador!' : 'Master Angler!'}
                      </span>
                    </span>
                  ) : (
                    <span className="font-pixel text-xs text-[#3FE0A0] tabular-nums">
                      {pct}%
                    </span>
                  )}
                </div>
                <div className="w-full h-2 bg-[#120F0E] border border-[#4A3528] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#5B98C7] to-[#3FE0A0]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {FISH_SPECIES.map((fish) => {
                  const record = snapshot.fishingAlbum[fish.id];
                  const caught = (record?.caughtCount ?? 0) > 0;
                  return (
                    <div
                      key={fish.id}
                      className={`p-2.5 border flex flex-col justify-between gap-2 ${
                        caught
                          ? 'bg-[#221E1C] border-[#D9B45B]/80'
                          : 'bg-[#141211] border-[#3B2E26]/75'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-12 h-12 shrink-0 border flex items-center justify-center ${
                            caught
                              ? 'bg-[#182631] border-[#3FE0A0]/65'
                              : 'bg-[#0C0E12] border-[#2C313A]'
                          }`}
                        >
                          <HotbarItemIcon
                            itemId={fish.id}
                            className={`w-9 h-9 pixel-canvas ${
                              caught ? '' : 'brightness-0 contrast-200 opacity-50'
                            }`}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-pixel text-[9px] text-[#7FB2C4] truncate">
                            {caught ? fish.biomeLabels[lang] : '???'}
                          </div>
                          <h4 className="font-gothic font-bold text-[#EFE4CE] text-xs leading-tight truncate">
                            {caught ? fish.names[lang] : '???'}
                          </h4>
                          <div className="font-ui text-[10px] text-[#EFE4CE]/65 truncate">
                            {caught ? fish.timeHint[lang] : '???'}
                          </div>
                        </div>
                      </div>

                      {caught ? (
                        <p className="font-ui text-[10px] text-[#EFE4CE]/75 leading-snug">
                          {ITEM_CATALOG[fish.id]?.descriptions[lang] ?? fish.timeHint[lang]}
                        </p>
                      ) : (
                        <p className="font-ui text-[10px] text-[#EFE4CE]/40 italic leading-snug">
                          {lang === 'pt-BR'
                            ? 'Pesque esta espécie pela primeira vez para revelar sua imagem e detalhes.'
                            : 'Catch this species for the first time to reveal its artwork and details.'}
                        </p>
                      )}

                      <div className="pt-1.5 border-t border-[#4A3528]/70 flex items-center justify-between font-pixel text-[10px] tabular-nums">
                        {caught ? (
                          <>
                            <span className="text-[#D9B45B]">
                              {lang === 'pt-BR' ? 'Recorde:' : 'Record:'} {record?.maxLengthCm ?? 0} cm
                            </span>
                            <span className="text-[#3FE0A0]">
                              ×{record?.caughtCount ?? 0}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-[#EFE4CE]/35">
                              {lang === 'pt-BR' ? 'Recorde: --' : 'Record: --'}
                            </span>
                            <span className="text-[#EFE4CE]/35">???</span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* ================= TAB: ÁLBUM DE PELÚCIAS (20 COLECIONÁVEIS DA GARRA) ================= */}
        {snapshot.ledgerTab === 'plushies' && (
          <div className="flex flex-col gap-2.5 min-h-0 flex-1 overflow-y-auto pr-0.5">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#1D1816] border border-[#4A3528] px-3 py-2">
              <div>
                <h3 className="font-gothic font-bold text-[#D9B45B] text-sm sm:text-base leading-tight">
                  {lang === 'pt-BR'
                    ? `Álbum de Pelúcias de Cinzaverde (${snapshot.unlockedPlushieIds.length}/20)`
                    : `Cinzaverde Plushie Album (${snapshot.unlockedPlushieIds.length}/20)`}
                </h3>
                <p className="font-pixel text-[10px] text-[#EFE4CE]/75">
                  {lang === 'pt-BR'
                    ? 'Ganhe na Garra de Esferas (100g) no Fliperama! Decore sua Casa com [X]/[E] ou presenteie qualquer morador (+90 Afinidade)!'
                    : 'Win from the Capsule Claw (100g) at the Arcade! Place inside your Farmhouse with [X]/[E] or gift any villager (+90 Affinity)!'}
                </p>
              </div>
              {snapshot.unlockedPlushieIds.length >= 20 && (
                <span className="px-2.5 py-1 bg-[#162C25] border border-[#3FE0A0] font-pixel text-[10px] text-[#3FE0A0]">
                  ★ {lang === 'pt-BR' ? 'Mestre da Garra Completo!' : 'Claw Master Complete!'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {PLUSHIE_CATALOG.map((plush) => {
                const unlocked = snapshot.unlockedPlushieIds.includes(plush.id);
                const imgUrl =
                  getLoadedAssetUrl(plush.assetKey) ?? `/assets/items/plushies/${plush.id}.png`;
                const placedCount = snapshot.placedHousePlushies.filter(
                  (p) => p.itemId === plush.id
                ).length;

                return (
                  <div
                    key={plush.id}
                    className={`p-2 border flex flex-col items-center text-center gap-1.5 ${
                      unlocked
                        ? 'bg-[#241E1C] border-[#D9B45B]/80'
                        : 'bg-[#171312] border-[#3A2B22] opacity-80'
                    }`}
                  >
                    <div className="relative w-14 h-14 flex items-center justify-center bg-[#151110] border border-[#4A3528]/70">
                      {unlocked ? (
                        <img
                          src={imgUrl}
                          alt={plush.names[lang]}
                          className="w-12 h-12 object-contain pixel-canvas"
                        />
                      ) : (
                        <Lock className="w-5 h-5 text-[#EFE4CE]/30" aria-hidden="true" />
                      )}
                      <span className="absolute top-0.5 left-1 font-pixel text-[8px] text-[#EFE4CE]/55">
                        #{String(plush.number).padStart(2, '0')}
                      </span>
                      {placedCount > 0 && (
                        <span className="absolute bottom-0.5 right-0.5 px-1 bg-[#162C25] border border-[#3FE0A0] font-pixel text-[7px] text-[#3FE0A0]">
                          🏠{placedCount}
                        </span>
                      )}
                    </div>
                    <div className="font-gothic font-bold text-[11px] leading-tight text-[#EFE4CE] line-clamp-2">
                      {unlocked ? plush.names[lang] : '???'}
                    </div>
                    <div className="font-pixel text-[8px] text-[#D9B45B]/75">
                      {String(plush.rollMin).padStart(2, '0')}–{String(plush.rollMax).padStart(2, '0')} (5%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB: PERSONAGENS (DESCOBERTA PROGRESSIVA + REGRA ESTRITA AMIZADE → AMOR) ================= */}
        {snapshot.ledgerTab === 'characters' && (() => {
          const metNpcs = rel.npcs.filter((n) => n.met);
          const unmetNpcs = rel.npcs.filter((n) => !n.met);

          return (
            <div className="flex flex-col gap-2.5 min-h-0 flex-1 overflow-y-auto pr-0.5">
              <div className="bg-[#1D1816] border border-[#4A3528] px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <h3 className="font-gothic font-bold text-[#D9B45B] text-sm sm:text-base leading-tight">
                    {lang === 'pt-BR'
                      ? `Diário de Personagens (${metNpcs.length}/${rel.npcs.length} conhecidos)`
                      : `Characters Directory (${metNpcs.length}/${rel.npcs.length} met)`}
                  </h3>
                  <p className="font-ui text-[11px] text-[#EFE4CE]/75">
                    {lang === 'pt-BR'
                      ? 'Converse com os moradores para revelar retratos, histórias e presentes favoritos. A amizade cresce com conversas e presentes.'
                      : 'Speak with villagers to reveal portraits, stories, and favorite gifts. Build friendship through daily chats and gifts.'}
                  </p>
                </div>
                <span className="font-pixel text-[10px] text-[#3FE0A0] tabular-nums shrink-0">
                  {Math.round((metNpcs.length / Math.max(1, rel.npcs.length)) * 100)}%
                </span>
              </div>

              {metNpcs.length === 0 ? (
                <div className="bg-[#191513] border border-[#4A3528] p-6 text-center">
                  <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/70">
                    {lang === 'pt-BR'
                      ? 'Nenhum morador registrado ainda. Converse com alguém pela primeira vez para abrir seu perfil aqui!'
                      : 'No villagers recorded yet. Speak with someone for the first time to unlock their profile here!'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {metNpcs.map((npc) => {
                    const def = NPC_CATALOG[npc.id];
                    const narrative = NPC_NARRATIVE_CATALOG[npc.id];
                    const discoveredFavs = snapshot.discoveredNpcFavorites[npc.id] ?? [];
                    const friendshipPct = Math.min(
                      100,
                      Math.round((npc.points / FRIENDSHIP_FULL_POINTS) * 100)
                    );
                    const friendshipHearts = Math.min(5, Math.floor(npc.points / 100));
                    // STRICT LOVE BAR RULE: Completely hidden unless Friendship is 100% full
                    // AND NPC belongs to the exact 7 deep-story romanceable NPCs!
                    const showLoveBar =
                      friendshipPct >= 100 &&
                      DEEP_ROMANCE_NPC_IDS.includes(npc.id) &&
                      npc.loveUnlocked;
                    const lovePct = Math.min(
                      100,
                      Math.round((npc.lovePoints / RELATIONSHIP_CONFIG.MAX_POINTS) * 100)
                    );
                    const unlockedChapters = narrative
                      ? narrative.chapters.filter(
                          (ch) =>
                            ch.stage === 1 ||
                            (npc.hearts >= ch.minHearts && snapshot.day >= ch.minDay) ||
                            npc.storyStage >= ch.stage
                        )
                      : [];
                    const latestStory =
                      unlockedChapters[unlockedChapters.length - 1]?.body[lang] ?? def.bio[lang];

                    return (
                      <div
                        key={npc.id}
                        className={`bg-[#1D1816] border p-2.5 flex flex-col gap-2 ${
                          npc.isSpouse
                            ? 'border-[#D9B45B]'
                            : showLoveBar
                            ? 'border-[#D15A7C]'
                            : 'border-[#4A3528]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <PortraitView
                            speakerId={npc.id}
                            expression={npc.points >= 200 ? 'happy' : 'neutral'}
                            imageUrl={snapshot.npcPortraitUrls[npc.id]}
                            alt={def.names[lang]}
                            sizeClass="w-14 h-14 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1.5">
                              <h4 className="font-gothic font-bold text-sm text-[#EFE4CE] truncate">
                                {def.names[lang]}
                              </h4>
                              {npc.isSpouse ? (
                                <span className="px-1.5 py-0.5 bg-[#3B2E1E] border border-[#D9B45B] font-pixel text-[8px] text-[#D9B45B] shrink-0">
                                  {t.romanceSpouseBadge}
                                </span>
                              ) : npc.isDating ? (
                                <span className="px-1.5 py-0.5 bg-[#3A2124] border border-[#D15A7C] font-pixel text-[8px] text-[#F7A8BE] shrink-0">
                                  {t.romanceDatingBadge}
                                </span>
                              ) : null}
                            </div>
                            <div className="font-pixel text-[9px] text-[#D9B45B]/85 truncate mt-0.5">
                              {def.roles[lang]}
                            </div>
                            <p className="font-ui text-[10px] text-[#EFE4CE]/80 leading-snug mt-1 line-clamp-3">
                              {latestStory}
                            </p>
                          </div>
                        </div>

                        {/* Friendship Bar (0% - 100% / 5 Hearts) */}
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between font-pixel text-[9px]">
                            <span className="text-[#E8A849]">
                              {lang === 'pt-BR' ? 'Amizade' : 'Friendship'} · {friendshipPct}%
                            </span>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Heart
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < friendshipHearts
                                      ? 'text-[#E8A849] fill-[#E8A849]'
                                      : 'text-[#4A3528] fill-[#15110F]'
                                  }`}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          </div>
                          <div className="w-full h-1.5 bg-[#120F0E] border border-[#4A3528] overflow-hidden">
                            <div
                              className="h-full bg-[#E8A849]"
                              style={{ width: `${friendshipPct}%` }}
                            />
                          </div>
                        </div>

                        {/* STRICT LOVE BAR: Rendered ONLY when Friendship == 100% AND NPC is one of the 7 deep-story romanceable NPCs */}
                        {showLoveBar && (
                          <div className="bg-[#2A1720] border border-[#D15A7C]/80 px-2 py-1.5 flex flex-col gap-1">
                            <div className="flex items-center justify-between font-pixel text-[9px]">
                              <span className="text-[#FF9EC0]">
                                {lang === 'pt-BR' ? 'Amor / Romance' : 'Love / Romance'} · {lovePct}%
                              </span>
                              <span className="text-[#F7A8BE] tabular-nums">
                                {npc.loveHearts}/10 ♥
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-[#180C12] border border-[#6E2C42] overflow-hidden">
                              <div
                                className="h-full bg-[#F05A89]"
                                style={{ width: `${lovePct}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Discovered Favorite Gifts (??? until discovered) */}
                        {narrative && (
                          <div className="flex flex-wrap items-center gap-1 font-pixel text-[9px] pt-1 border-t border-[#4A3528]/65">
                            <span className="text-[#EFE4CE]/60">
                              {lang === 'pt-BR' ? 'Presentes Favoritos:' : 'Favorite Gifts:'}
                            </span>
                            {narrative.secretFavorites.map((favId, fIdx) => {
                              const revealed = discoveredFavs.includes(favId);
                              const favDef = ITEM_CATALOG[favId];
                              return (
                                <span
                                  key={`${favId}_${fIdx}`}
                                  className={`px-1.5 py-0.5 border ${
                                    revealed
                                      ? 'bg-[#1D3228] border-[#3FE0A0]/70 text-[#3FE0A0]'
                                      : 'bg-[#151110] border-[#4A3528] text-[#EFE4CE]/40'
                                  }`}
                                >
                                  {revealed && favDef ? favDef.names[lang] : '???'}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        {/* Direct Romance Actions when unlocked */}
                        {showLoveBar && (npc.canDate || npc.canPropose || npc.canFamilyQuest) && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {npc.canDate && (
                              <button
                                type="button"
                                onClick={() => onAskToDate(npc.id)}
                                className="cursor-pointer px-2 py-1 bg-[#3D2628] border border-[#D9B45B] font-pixel text-[9px] text-[#EFE4CE]"
                              >
                                ♥ {t.romanceAskDateAction}
                              </button>
                            )}
                            {npc.canPropose && (
                              <button
                                type="button"
                                onClick={() => onPropose(npc.id)}
                                className="parchment-cta cursor-pointer px-2 py-1 font-pixel text-[9px]"
                              >
                                ✦ {t.romanceProposeAction}
                              </button>
                            )}
                            {npc.canFamilyQuest && (
                              <button
                                type="button"
                                onClick={() => onStartFamilyQuest(npc.id)}
                                className="cursor-pointer px-2 py-1 bg-[#1E3328] border border-[#3FE0A0] font-pixel text-[9px] text-[#3FE0A0]"
                              >
                                {t.romanceChildAction}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Undiscovered Villagers — Strictly Hidden Silhouettes (??? until first conversation) */}
              {unmetNpcs.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-1">
                  <div className="font-pixel text-[10px] text-[#EFE4CE]/55">
                    {lang === 'pt-BR'
                      ? `Moradores Ainda Não Conhecidos (${unmetNpcs.length})`
                      : `Undiscovered Villagers (${unmetNpcs.length})`}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5">
                    {unmetNpcs.map((npc) => (
                      <div
                        key={npc.id}
                        className="bg-[#141110] border border-[#3B2E26]/70 p-2 flex items-center gap-2 opacity-75"
                      >
                        <div className="w-8 h-8 shrink-0 bg-[#0D0B0A] border border-[#4A3528]/60 flex items-center justify-center">
                          <Lock className="w-3.5 h-3.5 text-[#EFE4CE]/30" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-gothic font-bold text-xs text-[#EFE4CE]/45">???</div>
                          <div className="font-pixel text-[8px] text-[#EFE4CE]/30 truncate">
                            {lang === 'pt-BR' ? 'Não encontrado' : 'Not met yet'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Modal Footer with Dynamic Xbox / Keyboard Prompts */}
        <div className="pt-2 border-t border-[#4A3528] flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="LBRB" keyboardKey="Q / E" />
              <span>{t.promptTabs}</span>
            </span>
            {snapshot.ledgerTab === 'inventory' && (
              <>
                <span className="inline-flex items-center gap-1 text-[#D9B45B]">
                  <ArrowLeftRight className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {lang === 'pt-BR' ? 'Arrastar: Trocar Itens' : 'Drag: Swap Items'}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <ControlPromptBadge isXbox={isXbox} xboxButton="X" keyboardKey="C" />
                  <span>{t.promptEat}</span>
                </span>
              </>
            )}
            {snapshot.ledgerTab === 'character' && (
              <span className="inline-flex items-center gap-1">
                <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                <span>{t.equipUnequipAction}</span>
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
