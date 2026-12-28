import { useEffect, useRef, useState } from 'react';
import { ASSET_MANIFEST, getLoadedAssetUrl, type AssetKey, type DrawableAsset } from '../assetManager';
import {
  normalizeBodyType,
  normalizeHairStyle,
  type BodyTypeId,
  type GenderId,
  type HairColorId,
  type HairStyleId,
  type SkinToneId,
  type StartingOutfitColorId,
} from '../characterCreator';
import type { Direction as SpriteDirection } from '../data/playerAnchors';
import { PLAYER_FRAME_SIZE, type ModularHairStyleId } from '../data/playerLayers';
import {
  composeModularPreviewCanvas,
  getBaseCompletePlayerSheetKey,
  getCompletePlayerSheetKey,
  getRagnarokAssetKeys,
  loadRagnarokAnchors,
  shouldUseRagnarokPrototype,
} from '../playerCustomizer';

export interface ModularPlayerPreviewProps {
  gender: GenderId;
  bodyType: BodyTypeId;
  skinTone: SkinToneId;
  hairStyle: ModularHairStyleId | HairStyleId;
  hairColor: HairColorId;
  outfitId?: string | null;
  starterOutfitColor?: StartingOutfitColorId;
  accessoryId?: string | null;
  direction?: SpriteDirection;
  sizeClass?: string;
  className?: string;
  theme?: 'default' | 'salon' | 'wardrobe' | 'shop';
  ariaLabel?: string;
}

const IMAGE_CACHE = new Map<AssetKey, HTMLImageElement>();
const FAILED_KEYS = new Set<AssetKey>();
const PENDING_LISTENERS = new Map<AssetKey, Set<() => void>>();

function getCachedPreviewImage(key: AssetKey): HTMLImageElement | null {
  const existing = IMAGE_CACHE.get(key);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return existing;
  }
  return null;
}

function requestPreviewImage(key: AssetKey, onReady: () => void): () => void {
  const ready = getCachedPreviewImage(key);
  if (ready) {
    return () => {};
  }
  if (FAILED_KEYS.has(key)) {
    return () => {};
  }

  let listeners = PENDING_LISTENERS.get(key);
  const alreadyLoading = Boolean(listeners);
  if (!listeners) {
    listeners = new Set<() => void>();
    PENDING_LISTENERS.set(key, listeners);
  }
  listeners.add(onReady);

  if (!alreadyLoading && typeof Image !== 'undefined') {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      IMAGE_CACHE.set(key, img);
      const pending = PENDING_LISTENERS.get(key);
      PENDING_LISTENERS.delete(key);
      pending?.forEach((cb) => cb());
    };
    img.onerror = () => {
      FAILED_KEYS.add(key);
      const pending = PENDING_LISTENERS.get(key);
      PENDING_LISTENERS.delete(key);
      pending?.forEach((cb) => cb());
    };
    const manifestEntry = ASSET_MANIFEST[key];
    img.src = getLoadedAssetUrl(key) ?? manifestEntry?.path ?? '';
  }

  return () => {
    PENDING_LISTENERS.get(key)?.delete(onReady);
  };
}

const THEME_BG_CLASS: Readonly<Record<NonNullable<ModularPlayerPreviewProps['theme']>, string>> = {
  default:
    'bg-[radial-gradient(circle_at_50%_42%,#243446_0%,#151E28_70%,#10151C_100%)] border-[#D9B45B]/55',
  salon:
    'bg-[radial-gradient(circle_at_50%_42%,#1E3B33_0%,#132621_70%,#0E1916_100%)] border-[#D9B45B]/70',
  wardrobe:
    'bg-[radial-gradient(circle_at_50%_42%,#2F261D_0%,#1B1612_72%,#120F0C_100%)] border-[#D9B45B]/55',
  shop:
    'bg-[radial-gradient(circle_at_50%_42%,#2A2232_0%,#18141E_72%,#110E15_100%)] border-[#D9B45B]/60',
};

/**
 * Reusable pixel-crisp 128x128 protagonist preview powered by `composeModularPreviewCanvas(...)`
 * using Path A complete 4x4 (512x512 RGBA) spritesheets from `public/assets/sprites/player/complete/`
 * (including any dedicated `outfitSheetKey` mapped in `cosmeticsRegistry.ts`) with strict
 * nearest-neighbor pixel rendering (`imageSmoothingEnabled = false` + `image-rendering: pixelated`).
 */
export function ModularPlayerPreview({
  gender,
  bodyType,
  skinTone,
  hairStyle,
  hairColor,
  outfitId = 'traje_classico_vale',
  starterOutfitColor,
  accessoryId = null,
  direction = 'down',
  sizeClass = 'w-32 h-32 sm:w-36 sm:h-36',
  className = '',
  theme = 'default',
  ariaLabel,
}: ModularPlayerPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadTick, setLoadTick] = useState(0);
  const [hasComposed, setHasComposed] = useState(false);

  const normalizedBody = normalizeBodyType(bodyType);
  const normalizedHair = normalizeHairStyle(hairStyle);
  const useRagnarok = shouldUseRagnarokPrototype({
    gender,
    hairStyle: normalizedHair,
    outfitId,
    starterOutfitColor,
  });
  const ragnarokKeys = getRagnarokAssetKeys(gender);
  const completeKey = getCompletePlayerSheetKey(
    {
      gender,
      hairStyle: normalizedHair,
      hairColor,
      outfitId,
    },
    outfitId
  );
  const baseCompleteKey = getBaseCompletePlayerSheetKey({
    gender,
    hairStyle: normalizedHair,
    hairColor,
  });
  const hatAssetKey: AssetKey | null =
    accessoryId === 'chapeu_palha' || accessoryId === 'acc_chapeu_palha'
      ? 'accChapeuPalha'
      : accessoryId === 'chapeu_bruxo' || accessoryId === 'acc_chapeu_bruxo'
      ? 'accChapeuBruxo'
      : null;

  // Load gender-specific Ragnarok sheets (when matched) plus complete 4x4 spritesheet fallback
  useEffect(() => {
    let active = true;
    const notify = () => {
      if (active) setLoadTick((n) => n + 1);
    };

    const keys: AssetKey[] = [completeKey];
    if (baseCompleteKey !== completeKey) {
      keys.push(baseCompleteKey);
    }
    if (useRagnarok) {
      keys.push(ragnarokKeys.bodyKey, ragnarokKeys.headKey);
    }
    if (hatAssetKey) {
      keys.push(hatAssetKey);
    }

    const cleanups = keys.map((k) => requestPreviewImage(k, notify));
    if (useRagnarok) {
      cleanups.push(loadRagnarokAnchors(notify));
    }
    return () => {
      active = false;
      cleanups.forEach((fn) => fn());
    };
  }, [
    completeKey,
    baseCompleteKey,
    hatAssetKey,
    useRagnarok,
    ragnarokKeys.bodyKey,
    ragnarokKeys.headKey,
  ]);

  // Compose & blit pixel-crisp onto the visible 128x128 canvas whenever appearance or loaded assets update
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const getAsset = (key: AssetKey): DrawableAsset | null => getCachedPreviewImage(key);
    const completeImg = getCachedPreviewImage(completeKey) ?? getCachedPreviewImage(baseCompleteKey);

    const composed = composeModularPreviewCanvas({
      gender,
      bodyType: normalizedBody,
      skinTone,
      hairStyle,
      hairColor,
      outfitId,
      starterOutfitColor,
      accessoryId,
      direction,
      getAsset,
      fallbackCompleteSheet: completeImg,
    });

    ctx.clearRect(0, 0, PLAYER_FRAME_SIZE, PLAYER_FRAME_SIZE);
    ctx.imageSmoothingEnabled = false;

    if (composed) {
      ctx.drawImage(composed, 0, 0, PLAYER_FRAME_SIZE, PLAYER_FRAME_SIZE);
      setHasComposed(true);
    } else {
      setHasComposed(false);
    }
  }, [
    gender,
    normalizedBody,
    skinTone,
    hairStyle,
    hairColor,
    outfitId,
    starterOutfitColor,
    accessoryId,
    direction,
    completeKey,
    baseCompleteKey,
    hatAssetKey,
    loadTick,
  ]);

  return (
    <div
      role="img"
      aria-label={ariaLabel ?? 'Character preview'}
      className={`relative flex items-center justify-center border shadow-[inset_0_0_18px_rgba(10,14,20,0.88)] overflow-hidden select-none ${THEME_BG_CLASS[theme]} ${sizeClass} ${className}`}
    >
      {/* Thematic stone pedestal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 w-[66%] h-3 rounded-full bg-[#0C1219]/65 border-t border-[#D9B45B]/45"
      />

      {!hasComposed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(217,180,91,0.22)_0%,rgba(63,224,160,0.08)_55%,transparent_75%)] animate-pulse"
        />
      )}

      <canvas
        ref={canvasRef}
        width={PLAYER_FRAME_SIZE}
        height={PLAYER_FRAME_SIZE}
        className="relative z-10 w-full h-full block pixel-canvas [image-rendering:pixelated]"
      />
    </div>
  );
}
