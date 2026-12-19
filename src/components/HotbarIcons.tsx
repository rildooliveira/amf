import { useState } from 'react';
import { AssetKey, getLoadedAssetUrl } from '../assetManager';
import {
  getItemPixelSvgDataUrl,
  ITEM_FALLBACK_PNG_MAP,
  ITEM_PNG_ASSET_MAP,
} from '../data/itemSprites';
import { ItemId } from '../game/farming';

interface HotbarIconProps {
  itemId: ItemId;
  className?: string;
  toolLevel?: number;
}

const MASTER_TOOL_ASSET_MAP: Partial<Record<ItemId, AssetKey>> = {
  hoe: 'toolEnxadaDourada',
  watering_can: 'toolRegadorEsmeralda',
  iron_pickaxe: 'toolPicaretaArcana',
  axe: 'toolMachadoObsidiana',
  rusty_sword: 'weaponEspadaSolarMitica',
};

function getTieredToolAssetKey(itemId: ItemId, level: number): AssetKey | undefined {
  if (level >= 5 && MASTER_TOOL_ASSET_MAP[itemId]) {
    const masterKey = MASTER_TOOL_ASSET_MAP[itemId]!;
    if (getLoadedAssetUrl(masterKey)) return masterKey;
  }
  if (itemId === 'hoe') {
    return level >= 2 ? 'toolEnxadaFerro' : 'toolEnxadaMadeira';
  }
  if (itemId === 'axe') {
    return level >= 2 ? 'toolMachadoFerro' : 'toolMachadoMadeira';
  }
  if (itemId === 'iron_pickaxe') {
    return level >= 2 ? 'toolPicaretaFerro' : 'toolPicaretaMadeira';
  }
  if (itemId === 'watering_can') {
    return level >= 2 ? 'toolRegadorCobre' : 'toolRegadorMadeira';
  }
  if (itemId === 'rusty_sword') {
    if (level >= 5) return 'weaponEspadaSolarMitica';
    if (level >= 2) return 'uiSword';
    return 'weaponEspadaMadeira';
  }
  return undefined;
}

function getTierMaterialFilter(itemId: ItemId, level: number, hasDedicatedMasterPng: boolean): string | undefined {
  const isTieredTool =
    itemId === 'hoe' ||
    itemId === 'axe' ||
    itemId === 'iron_pickaxe' ||
    itemId === 'watering_can' ||
    itemId === 'rusty_sword';
  if (!isTieredTool || level <= 1) return undefined;
  if (level >= 5 && hasDedicatedMasterPng) {
    return level >= 6
      ? 'drop-shadow(0 0 3px rgba(63,224,160,0.85))'
      : 'drop-shadow(0 0 2.5px rgba(242,201,76,0.75))';
  }
  if (level === 2) {
    // Stone tier: subtle cool slate steel tint
    return 'saturate(0.35) brightness(0.92) contrast(1.08)';
  }
  if (level === 3) {
    // Copper tier: warm bronze-copper sheen (watering_can already uses copper PNG natively)
    return itemId === 'watering_can'
      ? 'saturate(1.08) brightness(1.02)'
      : 'sepia(0.58) saturate(1.65) hue-rotate(-14deg) brightness(0.98)';
  }
  if (level === 4) {
    // Iron tier: crisp forged silver-steel
    return itemId === 'watering_can'
      ? 'saturate(0.28) brightness(1.12) contrast(1.06)'
      : 'contrast(1.06) brightness(1.06)';
  }
  if (level === 5) {
    // Gold tier: radiant gilded metal
    return 'sepia(0.88) saturate(2.5) hue-rotate(8deg) brightness(1.12) drop-shadow(0 0 2.5px rgba(242,201,76,0.78))';
  }
  // Level 6: Obsidian / Arcane Mist Crystal
  if (itemId === 'axe') {
    return 'hue-rotate(225deg) saturate(1.85) brightness(0.84) contrast(1.2) drop-shadow(0 0 3px rgba(196,139,255,0.88))';
  }
  return 'hue-rotate(115deg) saturate(2.05) brightness(1.1) drop-shadow(0 0 3px rgba(63,224,160,0.88))';
}

/**
 * Renders real Cozy-Gothic pixel-art PNGs from public/assets/ui/, public/assets/items/, and public/assets/gear/
 * across Hotbar, Inventory, Radial Wheel, Shops, Crafting, and Gifts, upgrading visually
 * across the 6 Minecraft-style tiers (Wood -> Stone -> Copper -> Iron -> Gold -> Obsidian/Mist).
 */
export function HotbarItemIcon({
  itemId,
  className = 'w-6 h-6 sm:w-7 sm:h-7 pixel-canvas',
  toolLevel,
}: HotbarIconProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const lv = toolLevel ?? 1;
  const masterKey = MASTER_TOOL_ASSET_MAP[itemId];
  const hasDedicatedMasterPng = Boolean(lv >= 5 && masterKey && getLoadedAssetUrl(masterKey));
  const tieredKey = getTieredToolAssetKey(itemId, lv);
  const primaryKey = tieredKey ?? ITEM_PNG_ASSET_MAP[itemId];
  const fallbackKey = ITEM_FALLBACK_PNG_MAP[itemId] ?? ITEM_PNG_ASSET_MAP[itemId];

  const primaryPngUrl = primaryKey ? getLoadedAssetUrl(primaryKey) : null;
  const fallbackPngUrl = fallbackKey ? getLoadedAssetUrl(fallbackKey) : null;
  const customPixelSvgUrl = !primaryKey ? getItemPixelSvgDataUrl(itemId) : null;
  const pngUrl = primaryPngUrl ?? fallbackPngUrl ?? customPixelSvgUrl;
  const tierFilter = getTierMaterialFilter(itemId, lv, hasDedicatedMasterPng);

  if (pngUrl && !imgFailed) {
    return (
      <img
        src={pngUrl}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        style={
          customPixelSvgUrl && pngUrl === customPixelSvgUrl
            ? { imageRendering: 'pixelated' }
            : tierFilter
            ? { filter: tierFilter }
            : undefined
        }
        className={`${className} object-contain select-none pointer-events-none`}
      />
    );
  }

  switch (itemId) {
    case 'hoe':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="11" width="2" height="2" fill="#4A3528" />
          <rect x="5" y="9" width="2" height="2" fill="#5C4232" />
          <rect x="7" y="7" width="2" height="2" fill="#755640" />
          <rect x="9" y="5" width="2" height="2" fill="#5C4232" />
          <rect x="10" y="3" width="2" height="2" fill="#D9B45B" />
          <rect x="7" y="2" width="5" height="2" fill="#808A99" />
          <rect x="6" y="3" width="3" height="2" fill="#363D4A" />
          <rect x="12" y="4" width="2" height="4" fill="#808A99" />
          <rect x="11" y="6" width="2" height="3" fill="#4E5869" />
        </svg>
      );

    case 'watering_can':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="11" y="5" width="3" height="1" fill="#808A99" />
          <rect x="13" y="6" width="1" height="5" fill="#808A99" />
          <rect x="11" y="10" width="3" height="1" fill="#4E5869" />
          <rect x="5" y="6" width="7" height="7" fill="#363D4A" />
          <rect x="6" y="7" width="5" height="5" fill="#4E5869" />
          <rect x="6" y="7" width="2" height="4" fill="#808A99" />
          <rect x="6" y="5" width="5" height="1" fill="#D9B45B" />
          <rect x="3" y="7" width="2" height="2" fill="#4E5869" />
          <rect x="2" y="5" width="2" height="2" fill="#808A99" />
          <rect x="1" y="8" width="2" height="2" fill="#3FE0A0" />
        </svg>
      );

    case 'seed_mist_turnip':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="9" fill="#4A3528" />
          <rect x="5" y="5" width="6" height="7" fill="#5C4232" />
          <rect x="5" y="3" width="6" height="2" fill="#D9B45B" />
          <rect x="7" y="5" width="2" height="2" fill="#3E6B48" />
          <rect x="6" y="7" width="4" height="4" fill="#EFE4CE" />
          <rect x="7" y="8" width="2" height="2" fill="#3FE0A0" />
        </svg>
      );

    case 'seed_golden_wheat':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="9" fill="#4A3528" />
          <rect x="5" y="5" width="6" height="7" fill="#5C4232" />
          <rect x="5" y="3" width="6" height="2" fill="#D9B45B" />
          <rect x="7" y="6" width="2" height="5" fill="#E8A849" />
          <rect x="6" y="6" width="1" height="3" fill="#FFF0B8" />
          <rect x="9" y="6" width="1" height="3" fill="#D9B45B" />
        </svg>
      );

    case 'seed_ash_fennel':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="9" fill="#4A3528" />
          <rect x="5" y="5" width="6" height="7" fill="#5C4232" />
          <rect x="5" y="3" width="6" height="2" fill="#D9B45B" />
          <rect x="6" y="6" width="4" height="2" fill="#808A99" />
          <rect x="7" y="8" width="2" height="3" fill="#EFE4CE" />
          <rect x="7" y="5" width="2" height="1" fill="#D9B45B" />
        </svg>
      );

    case 'seed_wall_strawberry':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="9" fill="#4A3528" />
          <rect x="5" y="5" width="6" height="7" fill="#5C4232" />
          <rect x="5" y="3" width="6" height="2" fill="#D9B45B" />
          <rect x="6" y="6" width="4" height="1" fill="#3E6B48" />
          <rect x="6" y="7" width="4" height="3" fill="#A65238" />
          <rect x="7" y="10" width="2" height="1" fill="#A65238" />
          <rect x="7" y="8" width="1" height="1" fill="#D9B45B" />
        </svg>
      );

    case 'crop_mist_turnip':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Leafy emerald crown */}
          <rect x="6" y="2" width="4" height="2" fill="#4C7E56" />
          <rect x="5" y="3" width="6" height="2" fill="#3E6B48" />
          {/* Plump luminous Mist-Turnip bulb */}
          <rect x="4" y="5" width="8" height="6" fill="#5B587A" />
          <rect x="5" y="5" width="6" height="6" fill="#EFE4CE" />
          <rect x="6" y="6" width="3" height="3" fill="#A6FFE0" />
          <rect x="8" y="8" width="2" height="2" fill="#3FE0A0" />
          {/* Root tip */}
          <rect x="7" y="11" width="2" height="3" fill="#EFE4CE" />
          <rect x="7" y="13" width="1" height="1" fill="#3FE0A0" />
        </svg>
      );

    case 'crop_golden_wheat':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Tied sheaf of golden wheat */}
          <rect x="6" y="10" width="4" height="4" fill="#9E7832" />
          <rect x="5" y="9" width="6" height="2" fill="#A65238" />
          <rect x="4" y="3" width="2" height="7" fill="#E8A849" />
          <rect x="7" y="2" width="2" height="8" fill="#FFF0B8" />
          <rect x="10" y="3" width="2" height="7" fill="#D9B45B" />
          <rect x="5" y="4" width="2" height="4" fill="#FFF0B8" />
          <rect x="9" y="4" width="2" height="4" fill="#E8A849" />
        </svg>
      );

    case 'crop_ash_fennel':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Feathery silver-sage fronds + golden umbels */}
          <rect x="4" y="3" width="2" height="2" fill="#D9B45B" />
          <rect x="10" y="3" width="2" height="2" fill="#D9B45B" />
          <rect x="7" y="2" width="2" height="2" fill="#D9B45B" />
          <rect x="5" y="4" width="6" height="4" fill="#6C8478" />
          <rect x="6" y="5" width="4" height="3" fill="#808A99" />
          {/* Plump aromatic bulb */}
          <rect x="4" y="8" width="8" height="5" fill="#646D7A" />
          <rect x="5" y="8" width="6" height="4" fill="#EFE4CE" />
          <rect x="6" y="9" width="2" height="2" fill="#FFF0B8" />
        </svg>
      );

    case 'crop_wall_strawberry':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Calyx leaves */}
          <rect x="5" y="3" width="6" height="2" fill="#3E6B48" />
          <rect x="7" y="2" width="2" height="2" fill="#4C7E56" />
          {/* Ruby-terracotta berry body */}
          <rect x="4" y="5" width="8" height="5" fill="#7C3A27" />
          <rect x="5" y="5" width="6" height="6" fill="#A65238" />
          <rect x="6" y="11" width="4" height="2" fill="#A65238" />
          <rect x="7" y="13" width="2" height="1" fill="#7C3A27" />
          {/* Highlight & golden seeds */}
          <rect x="5" y="6" width="2" height="2" fill="#BF6446" />
          <rect x="8" y="7" width="1" height="1" fill="#D9B45B" />
          <rect x="6" y="9" width="1" height="1" fill="#D9B45B" />
          <rect x="9" y="10" width="1" height="1" fill="#D9B45B" />
        </svg>
      );

    case 'food_clara_bread':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Rising warm steam */}
          <rect x="5" y="2" width="1" height="2" fill="#EFE4CE" opacity="0.7" />
          <rect x="9" y="1" width="1" height="2" fill="#EFE4CE" opacity="0.7" />
          {/* Rustic golden hearth-baked loaf */}
          <rect x="2" y="7" width="12" height="6" fill="#7C3A27" />
          <rect x="3" y="5" width="10" height="7" fill="#A65238" />
          <rect x="4" y="6" width="8" height="4" fill="#E8A849" />
          <rect x="5" y="6" width="5" height="2" fill="#FFF0B8" />
          {/* Crust score slashes */}
          <rect x="5" y="7" width="1" height="3" fill="#7C3A27" />
          <rect x="8" y="7" width="1" height="3" fill="#7C3A27" />
          <rect x="11" y="7" width="1" height="2" fill="#7C3A27" />
          {/* Herbal infusion leaf garnish */}
          <rect x="6" y="4" width="3" height="2" fill="#3E6B48" />
          <rect x="7" y="4" width="2" height="1" fill="#3FE0A0" />
        </svg>
      );

    case 'proc_golden_flour':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Tied burlap flour sack */}
          <rect x="5" y="2" width="6" height="2" fill="#D9B45B" />
          <rect x="6" y="4" width="4" height="1" fill="#9E2A2B" />
          <rect x="3" y="5" width="10" height="9" fill="#9C8365" />
          <rect x="4" y="6" width="8" height="7" fill="#EFE4CE" />
          {/* Golden wheat crest on sack */}
          <rect x="7" y="7" width="2" height="5" fill="#D9B45B" />
          <rect x="6" y="8" width="1" height="2" fill="#E8A849" />
          <rect x="9" y="8" width="1" height="2" fill="#E8A849" />
          <rect x="4" y="13" width="8" height="1" fill="#755640" />
        </svg>
      );

    case 'food_strawberry_jam':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Gingham lid & gold tie */}
          <rect x="4" y="2" width="8" height="3" fill="#EFE4CE" />
          <rect x="5" y="2" width="2" height="2" fill="#9E2A2B" />
          <rect x="9" y="2" width="2" height="2" fill="#9E2A2B" />
          <rect x="5" y="5" width="6" height="1" fill="#D9B45B" />
          {/* Glass jar filled with ruby strawberry preserve */}
          <rect x="4" y="6" width="8" height="8" fill="#4E5869" />
          <rect x="5" y="7" width="6" height="6" fill="#9E2A2B" />
          <rect x="6" y="8" width="4" height="4" fill="#A65238" />
          <rect x="6" y="8" width="1" height="3" fill="#EFE4CE" opacity="0.65" />
          {/* Tiny cream label */}
          <rect x="6" y="10" width="4" height="2" fill="#EFE4CE" />
        </svg>
      );

    case 'fert_organic_bio':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Moss-green compost pouch */}
          <rect x="4" y="3" width="8" height="2" fill="#3E6B48" />
          <rect x="3" y="5" width="10" height="9" fill="#4A3528" />
          <rect x="4" y="6" width="8" height="7" fill="#5C4232" />
          {/* Glowing organic leaf emblem */}
          <rect x="7" y="7" width="2" height="5" fill="#3E6B48" />
          <rect x="5" y="8" width="2" height="2" fill="#3FE0A0" />
          <rect x="9" y="8" width="2" height="2" fill="#3FE0A0" />
          <rect x="7" y="6" width="2" height="2" fill="#A6FFE0" />
        </svg>
      );

    case 'fert_corrosive_silas':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          {/* Cork & alchemical flask neck */}
          <rect x="6" y="2" width="4" height="2" fill="#755640" />
          <rect x="6" y="4" width="4" height="2" fill="#808A99" />
          {/* Dark glass flask */}
          <rect x="4" y="6" width="8" height="8" fill="#363D4A" />
          <rect x="3" y="8" width="10" height="5" fill="#363D4A" />
          {/* Glowing emerald/amber corrosive reagent */}
          <rect x="4" y="9" width="8" height="4" fill="#3FE0A0" />
          <rect x="5" y="10" width="6" height="2" fill="#E8A849" />
          <rect x="6" y="8" width="2" height="1" fill="#A6FFE0" />
          {/* Crimson warning band */}
          <rect x="5" y="6" width="6" height="1" fill="#9E2A2B" />
        </svg>
      );

    case 'fishing_rod_basic':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="12" width="2" height="2" fill="#4A3528" />
          <rect x="4" y="10" width="2" height="2" fill="#5C4232" />
          <rect x="6" y="8" width="2" height="2" fill="#755640" />
          <rect x="8" y="6" width="2" height="2" fill="#9A7952" />
          <rect x="10" y="4" width="2" height="2" fill="#B8956A" />
          <rect x="12" y="2" width="2" height="2" fill="#D9B45B" />
          <rect x="13" y="4" width="1" height="7" fill="#EFE4CE" opacity="0.85" />
          <rect x="12" y="11" width="2" height="2" fill="#9E2A2B" />
          <rect x="12" y="13" width="2" height="1" fill="#EFE4CE" />
        </svg>
      );

    case 'fishing_rod_fiber':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="12" width="2" height="2" fill="#241E1C" />
          <rect x="4" y="10" width="2" height="2" fill="#363D4A" />
          <rect x="6" y="8" width="2" height="2" fill="#4E5869" />
          <rect x="8" y="6" width="2" height="2" fill="#808A99" />
          <rect x="10" y="4" width="2" height="2" fill="#D9B45B" />
          <rect x="12" y="2" width="2" height="2" fill="#3FE0A0" />
          <rect x="5" y="11" width="2" height="2" fill="#D9B45B" />
          <rect x="13" y="4" width="1" height="7" fill="#A6FFE0" />
          <rect x="12" y="11" width="2" height="2" fill="#3FE0A0" />
        </svg>
      );

    case 'bait_mist':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="9" fill="#2B3A4E" />
          <rect x="5" y="5" width="6" height="7" fill="#363D4A" />
          <rect x="5" y="3" width="6" height="2" fill="#D9B45B" />
          <rect x="6" y="7" width="4" height="3" fill="#3FE0A0" />
          <rect x="7" y="6" width="2" height="2" fill="#A6FFE0" />
          <rect x="7" y="10" width="2" height="1" fill="#EFE4CE" />
        </svg>
      );

    case 'iron_pickaxe':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="12" width="2" height="2" fill="#4A3528" />
          <rect x="4" y="10" width="2" height="2" fill="#5C4232" />
          <rect x="6" y="8" width="2" height="2" fill="#755640" />
          <rect x="8" y="6" width="2" height="2" fill="#5C4232" />
          <rect x="10" y="4" width="2" height="2" fill="#D9B45B" />
          <rect x="4" y="2" width="7" height="2" fill="#808A99" />
          <rect x="3" y="3" width="3" height="2" fill="#4E5869" />
          <rect x="11" y="3" width="2" height="7" fill="#808A99" />
          <rect x="12" y="8" width="2" height="3" fill="#4E5869" />
          <rect x="6" y="2" width="3" height="1" fill="#EFE4CE" />
        </svg>
      );

    case 'rusty_sword':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="12" width="2" height="2" fill="#4A3528" />
          <rect x="3" y="11" width="2" height="2" fill="#5C4232" />
          <rect x="3" y="8" width="5" height="2" fill="#D9B45B" />
          <rect x="6" y="10" width="2" height="3" fill="#D9B45B" />
          <rect x="6" y="7" width="2" height="2" fill="#808A99" />
          <rect x="7" y="6" width="3" height="2" fill="#A65238" />
          <rect x="8" y="5" width="3" height="2" fill="#808A99" />
          <rect x="9" y="4" width="3" height="2" fill="#B8C4D4" />
          <rect x="11" y="2" width="3" height="3" fill="#EFE4CE" />
          <rect x="12" y="2" width="2" height="2" fill="#808A99" />
        </svg>
      );

    case 'seed_eternal_pact_flower':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="9" fill="#1B2A38" />
          <rect x="5" y="5" width="6" height="7" fill="#241E1C" />
          <rect x="4" y="3" width="8" height="2" fill="#D9B45B" />
          <rect x="7" y="6" width="2" height="5" fill="#3FE0A0" />
          <rect x="6" y="7" width="4" height="3" fill="#D9B45B" />
          <rect x="7" y="8" width="2" height="1" fill="#FFF0B8" />
        </svg>
      );

    case 'crop_eternal_pact_flower':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="7" y="9" width="2" height="5" fill="#3E6B48" />
          <rect x="5" y="11" width="2" height="2" fill="#3FE0A0" />
          <rect x="9" y="11" width="2" height="2" fill="#3FE0A0" />
          <rect x="4" y="4" width="8" height="6" fill="#D9B45B" />
          <rect x="6" y="2" width="4" height="9" fill="#E8A849" />
          <rect x="5" y="5" width="6" height="4" fill="#3FE0A0" />
          <rect x="7" y="6" width="2" height="2" fill="#FFF0B8" />
        </svg>
      );

    case 'fish_needle':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="7" width="3" height="2" fill="#4E5869" />
          <rect x="5" y="6" width="7" height="4" fill="#7FB2C4" />
          <rect x="6" y="7" width="6" height="2" fill="#EFE4CE" />
          <rect x="12" y="7" width="3" height="2" fill="#808A99" />
          <rect x="10" y="7" width="1" height="1" fill="#1B2A38" />
          <rect x="1" y="6" width="2" height="4" fill="#3C6A82" />
        </svg>
      );

    case 'fish_catfish':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="6" width="2" height="4" fill="#363D4A" />
          <rect x="4" y="5" width="9" height="6" fill="#4E5869" />
          <rect x="5" y="6" width="7" height="4" fill="#646D7A" />
          <rect x="6" y="9" width="5" height="2" fill="#9EA8B5" />
          <rect x="11" y="6" width="1" height="1" fill="#E8A849" />
          <rect x="13" y="8" width="2" height="1" fill="#3FE0A0" />
          <rect x="13" y="10" width="2" height="1" fill="#3FE0A0" />
        </svg>
      );

    case 'fish_ghost_salmon':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="1" y="5" width="3" height="6" fill="#3FE0A0" />
          <rect x="4" y="4" width="9" height="8" fill="#5B587A" />
          <rect x="5" y="5" width="7" height="6" fill="#3FE0A0" />
          <rect x="6" y="6" width="5" height="4" fill="#A6FFE0" />
          <rect x="11" y="6" width="1" height="2" fill="#1B2A38" />
          <rect x="13" y="7" width="2" height="2" fill="#D9B45B" />
        </svg>
      );

    case 'hardwood':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="6" width="12" height="6" fill="#4A3528" />
          <rect x="3" y="5" width="10" height="6" fill="#5C4232" />
          <rect x="4" y="6" width="8" height="2" fill="#755640" />
          <rect x="11" y="6" width="3" height="5" fill="#9A7952" />
          <rect x="12" y="7" width="1" height="3" fill="#D9B45B" />
          <rect x="4" y="9" width="5" height="1" fill="#3E6B48" />
        </svg>
      );

    case 'phosphor_mushroom':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="8" width="4" height="6" fill="#EFE4CE" />
          <rect x="7" y="9" width="2" height="4" fill="#A6FFE0" />
          <rect x="3" y="4" width="10" height="5" fill="#2E6F5E" />
          <rect x="4" y="3" width="8" height="5" fill="#3FE0A0" />
          <rect x="5" y="4" width="2" height="2" fill="#A6FFE0" />
          <rect x="9" y="5" width="2" height="2" fill="#FFF0B8" />
        </svg>
      );

    case 'rare_herb':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="7" y="6" width="2" height="8" fill="#3E6B48" />
          <rect x="4" y="7" width="3" height="3" fill="#4C7E56" />
          <rect x="9" y="7" width="3" height="3" fill="#4C7E56" />
          <rect x="5" y="4" width="6" height="3" fill="#3FE0A0" />
          <rect x="7" y="2" width="2" height="3" fill="#D9B45B" />
          <rect x="4" y="5" width="2" height="2" fill="#FFF0B8" />
        </svg>
      );

    case 'copper_ore':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="5" width="10" height="8" fill="#363D4A" />
          <rect x="4" y="4" width="8" height="8" fill="#4E5869" />
          <rect x="5" y="6" width="4" height="4" fill="#A65238" />
          <rect x="9" y="5" width="3" height="3" fill="#E8A849" />
          <rect x="6" y="7" width="2" height="2" fill="#E8A849" />
        </svg>
      );

    case 'iron_ore':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="5" width="10" height="8" fill="#2A313D" />
          <rect x="4" y="4" width="8" height="8" fill="#4E5869" />
          <rect x="5" y="5" width="4" height="4" fill="#808A99" />
          <rect x="9" y="7" width="3" height="3" fill="#B8C4D4" />
          <rect x="6" y="6" width="2" height="2" fill="#EFE4CE" />
        </svg>
      );

    case 'gold_ore':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="5" width="10" height="8" fill="#363D4A" />
          <rect x="4" y="4" width="8" height="8" fill="#5C4232" />
          <rect x="5" y="5" width="5" height="5" fill="#D9B45B" />
          <rect x="9" y="6" width="3" height="4" fill="#E8A849" />
          <rect x="6" y="6" width="2" height="2" fill="#FFF0B8" />
        </svg>
      );

    case 'mist_quartz':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="2" width="4" height="11" fill="#7FB2C4" />
          <rect x="4" y="5" width="8" height="7" fill="#A6D2E8" />
          <rect x="7" y="3" width="2" height="8" fill="#EFE4CE" />
          <rect x="5" y="8" width="2" height="4" fill="#5B587A" />
        </svg>
      );

    case 'emerald_crystal':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="2" width="4" height="12" fill="#2E6F5E" />
          <rect x="4" y="5" width="8" height="7" fill="#3FE0A0" />
          <rect x="6" y="4" width="3" height="7" fill="#A6FFE0" />
          <rect x="7" y="5" width="1" height="4" fill="#FFF0B8" />
        </svg>
      );

    case 'mist_essence':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="3" width="6" height="10" fill="#5B587A" />
          <rect x="4" y="5" width="8" height="6" fill="#3FE0A0" />
          <rect x="6" y="5" width="4" height="5" fill="#A6FFE0" />
          <rect x="7" y="6" width="2" height="2" fill="#FFF0B8" />
        </svg>
      );

    case 'shadow_wing':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="5" width="11" height="4" fill="#241E1C" />
          <rect x="3" y="4" width="9" height="5" fill="#5B587A" />
          <rect x="4" y="9" width="3" height="3" fill="#363D4A" />
          <rect x="8" y="9" width="3" height="2" fill="#363D4A" />
          <rect x="5" y="5" width="6" height="1" fill="#D9B45B" />
        </svg>
      );

    case 'ancient_bone':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="4" width="3" height="3" fill="#EFE4CE" />
          <rect x="4" y="3" width="3" height="3" fill="#EFE4CE" />
          <rect x="5" y="6" width="6" height="4" fill="#D8CCB4" />
          <rect x="6" y="7" width="4" height="2" fill="#EFE4CE" />
          <rect x="10" y="9" width="3" height="3" fill="#EFE4CE" />
          <rect x="9" y="10" width="3" height="3" fill="#EFE4CE" />
        </svg>
      );

    case 'gear_sword_iron':
    case 'gear_sword_mist':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="12" width="2" height="2" fill="#4A3528" />
          <rect x="3" y="9" width="5" height="2" fill="#D9B45B" />
          <rect x="6" y="10" width="2" height="3" fill="#D9B45B" />
          <rect x="6" y="7" width="3" height="2" fill={itemId === 'gear_sword_mist' ? '#3FE0A0' : '#808A99'} />
          <rect x="8" y="5" width="3" height="2" fill={itemId === 'gear_sword_mist' ? '#A6FFE0' : '#B8C4D4'} />
          <rect x="10" y="3" width="3" height="3" fill="#EFE4CE" />
        </svg>
      );

    case 'gear_helmet_iron':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="3" width="8" height="3" fill="#808A99" />
          <rect x="3" y="6" width="10" height="6" fill="#4E5869" />
          <rect x="5" y="8" width="6" height="2" fill="#1B2A38" />
          <rect x="7" y="4" width="2" height="6" fill="#D9B45B" />
        </svg>
      );

    case 'gear_armor_plate':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="3" width="10" height="10" fill="#363D4A" />
          <rect x="4" y="4" width="8" height="8" fill="#808A99" />
          <rect x="6" y="5" width="4" height="6" fill="#4E5869" />
          <rect x="7" y="4" width="2" height="8" fill="#D9B45B" />
        </svg>
      );

    case 'gear_boots_iron':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="4" width="4" height="8" fill="#4A3528" />
          <rect x="2" y="10" width="6" height="3" fill="#808A99" />
          <rect x="9" y="4" width="4" height="8" fill="#4A3528" />
          <rect x="8" y="10" width="6" height="3" fill="#808A99" />
          <rect x="4" y="5" width="2" height="2" fill="#D9B45B" />
          <rect x="10" y="5" width="2" height="2" fill="#D9B45B" />
        </svg>
      );

    case 'gear_amulet_mist':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="1" fill="#D9B45B" />
          <rect x="4" y="3" width="1" height="4" fill="#D9B45B" />
          <rect x="11" y="3" width="1" height="4" fill="#D9B45B" />
          <rect x="5" y="6" width="6" height="7" fill="#D9B45B" />
          <rect x="6" y="7" width="4" height="5" fill="#3FE0A0" />
          <rect x="7" y="8" width="2" height="3" fill="#A6FFE0" />
        </svg>
      );

    case 'food_turnip_soup':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="2" width="1" height="2" fill="#EFE4CE" opacity="0.8" />
          <rect x="9" y="1" width="1" height="3" fill="#EFE4CE" opacity="0.8" />
          <rect x="3" y="6" width="10" height="2" fill="#E8A849" />
          <rect x="4" y="6" width="8" height="2" fill="#FFF0B8" />
          <rect x="6" y="6" width="2" height="1" fill="#3FE0A0" />
          <rect x="2" y="8" width="12" height="4" fill="#5C4232" />
          <rect x="3" y="9" width="10" height="3" fill="#755640" />
          <rect x="4" y="12" width="8" height="2" fill="#3A281E" />
        </svg>
      );

    case 'food_flower_tea':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="2" width="1" height="2" fill="#A6FFE0" opacity="0.8" />
          <rect x="9" y="1" width="1" height="2" fill="#EFE4CE" opacity="0.7" />
          <rect x="3" y="6" width="8" height="7" fill="#EFE4CE" />
          <rect x="4" y="7" width="6" height="5" fill="#D9B45B" />
          <rect x="4" y="6" width="6" height="2" fill="#3FE0A0" />
          <rect x="11" y="7" width="2" height="4" fill="#EFE4CE" />
          <rect x="11" y="8" width="1" height="2" fill="#241E1C" />
          <rect x="2" y="13" width="11" height="1" fill="#808A99" />
        </svg>
      );

    case 'food_fish_stew':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="1" width="1" height="3" fill="#EFE4CE" opacity="0.8" />
          <rect x="10" y="2" width="1" height="2" fill="#3FE0A0" opacity="0.8" />
          <rect x="3" y="6" width="10" height="2" fill="#A65238" />
          <rect x="5" y="5" width="6" height="2" fill="#E8A849" />
          <rect x="6" y="6" width="4" height="1" fill="#7FB2C4" />
          <rect x="2" y="8" width="12" height="5" fill="#363D4A" />
          <rect x="3" y="9" width="10" height="3" fill="#4E5869" />
          <rect x="4" y="13" width="8" height="1" fill="#1B2A38" />
        </svg>
      );

    case 'animal_egg':
    case 'animal_duck_egg':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="3" width="4" height="2" fill={itemId === 'animal_duck_egg' ? '#CFE8DA' : '#EFE4CE'} />
          <rect x="5" y="5" width="6" height="7" fill={itemId === 'animal_duck_egg' ? '#DCEFE4' : '#FFF4DE'} />
          <rect x="6" y="12" width="4" height="2" fill={itemId === 'animal_duck_egg' ? '#9CC4B0' : '#D9C7A6'} />
          <rect x="6" y="5" width="2" height="3" fill="#FFFFFF" opacity="0.7" />
        </svg>
      );

    case 'animal_duck_feather':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="12" width="2" height="2" fill="#EFE4CE" />
          <rect x="5" y="10" width="2" height="2" fill="#D9B45B" />
          <rect x="6" y="7" width="4" height="4" fill="#3E6B48" />
          <rect x="8" y="4" width="5" height="5" fill="#3FE0A0" />
          <rect x="10" y="2" width="3" height="3" fill="#A6FFE0" />
        </svg>
      );

    case 'animal_milk':
    case 'animal_goat_milk':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="2" width="4" height="2" fill={itemId === 'animal_goat_milk' ? '#D9B45B' : '#9E2A2B'} />
          <rect x="6" y="4" width="4" height="2" fill="#B8C4D4" />
          <rect x="4" y="6" width="8" height="8" fill="#EFE4CE" />
          <rect x="5" y="7" width="6" height="6" fill="#FFFFFF" />
          <rect x="5" y="9" width="6" height="2" fill={itemId === 'animal_goat_milk' ? '#D9B45B' : '#7FB2C4'} />
        </svg>
      );

    case 'animal_wool':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="8" fill="#EFE4CE" />
          <rect x="3" y="6" width="10" height="5" fill="#FFF8EA" />
          <rect x="5" y="3" width="6" height="10" fill="#EFE4CE" />
          <rect x="5" y="6" width="2" height="2" fill="#D8CCB4" />
          <rect x="9" y="8" width="2" height="2" fill="#D8CCB4" />
        </svg>
      );

    case 'animal_mist_truffle':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="5" width="8" height="7" fill="#3A281E" />
          <rect x="3" y="7" width="10" height="4" fill="#4A3528" />
          <rect x="5" y="4" width="6" height="9" fill="#5C4232" />
          <rect x="6" y="6" width="2" height="2" fill="#3FE0A0" />
          <rect x="9" y="8" width="2" height="2" fill="#D9B45B" />
        </svg>
      );

    case 'bar_copper':
    case 'bar_iron':
    case 'bar_gold': {
      const main =
        itemId === 'bar_gold' ? '#E8A849' : itemId === 'bar_iron' ? '#808A99' : '#C46E42';
      const light =
        itemId === 'bar_gold' ? '#FFF0B8' : itemId === 'bar_iron' ? '#CFD9E6' : '#E89B6E';
      const dark =
        itemId === 'bar_gold' ? '#9C6D24' : itemId === 'bar_iron' ? '#4E5869' : '#7C3A27';
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="7" width="10" height="5" fill={dark} />
          <rect x="4" y="5" width="8" height="5" fill={main} />
          <rect x="5" y="6" width="6" height="2" fill={light} />
          <rect x="3" y="11" width="10" height="1" fill="#241E1C" />
        </svg>
      );
    }

    case 'honey_wild':
    case 'honey_mist':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="2" fill="#755640" />
          <rect x="4" y="4" width="8" height="9" fill="#5C4232" />
          <rect
            x="5"
            y="5"
            width="6"
            height="7"
            fill={itemId === 'honey_mist' ? '#3FE0A0' : '#E8A849'}
          />
          <rect
            x="6"
            y="6"
            width="4"
            height="4"
            fill={itemId === 'honey_mist' ? '#A6FFE0' : '#FFF0B8'}
          />
          <rect x="6" y="4" width="4" height="1" fill="#D9B45B" />
        </svg>
      );

    case 'proc_mayonnaise':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="2" fill="#D9B45B" />
          <rect x="4" y="4" width="8" height="9" fill="#B8C4D4" />
          <rect x="5" y="5" width="6" height="7" fill="#FFF7DC" />
          <rect x="6" y="7" width="4" height="3" fill="#E8A849" />
          <rect x="7" y="8" width="2" height="1" fill="#FFF0B8" />
        </svg>
      );

    case 'proc_artisan_cheese':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="7" width="10" height="6" fill="#C98A2E" />
          <rect x="4" y="5" width="9" height="5" fill="#E8A849" />
          <rect x="5" y="4" width="6" height="3" fill="#FFF0B8" />
          <rect x="5" y="8" width="2" height="2" fill="#9E6A20" />
          <rect x="9" y="9" width="2" height="2" fill="#9E6A20" />
        </svg>
      );

    case 'proc_fine_fabric':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="4" width="10" height="8" fill="#EFE4CE" />
          <rect x="4" y="5" width="8" height="6" fill="#D9B45B" />
          <rect x="5" y="6" width="6" height="4" fill="#9E2A2B" />
          <rect x="3" y="7" width="10" height="2" fill="#EFE4CE" opacity="0.65" />
        </svg>
      );

    case 'hay_bundle':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="5" width="10" height="7" fill="#C99A3B" />
          <rect x="4" y="4" width="8" height="7" fill="#E8A849" />
          <rect x="5" y="5" width="6" height="3" fill="#FFF0B8" />
          <rect x="7" y="4" width="2" height="8" fill="#9E2A2B" />
        </svg>
      );

    case 'pet_food':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="8" width="12" height="5" fill="#9E2A2B" />
          <rect x="3" y="9" width="10" height="3" fill="#C44345" />
          <rect x="4" y="6" width="8" height="3" fill="#B57B42" />
          <rect x="5" y="5" width="2" height="2" fill="#E8A849" />
          <rect x="9" y="5" width="2" height="2" fill="#E8A849" />
          <rect x="7" y="6" width="2" height="2" fill="#D9B45B" />
          <rect x="6" y="10" width="4" height="1" fill="#EFE4CE" />
        </svg>
      );

    case 'ancient_relic':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="3" fill="#D9B45B" />
          <rect x="4" y="5" width="8" height="7" fill="#5B587A" />
          <rect x="5" y="6" width="6" height="5" fill="#D9B45B" />
          <rect x="7" y="7" width="2" height="3" fill="#3FE0A0" />
          <rect x="3" y="12" width="10" height="2" fill="#7C5E2A" />
        </svg>
      );

    case 'food_barley_cider':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="5" width="7" height="8" fill="#8C5320" />
          <rect x="5" y="6" width="5" height="6" fill="#E8A849" />
          <rect x="4" y="4" width="7" height="2" fill="#FFF7DC" />
          <rect x="11" y="6" width="2" height="5" fill="#D9B45B" />
          <rect x="6" y="7" width="2" height="4" fill="#FFF0B8" />
        </svg>
      );

    case 'food_lantern_soup':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="8" width="10" height="5" fill="#4A3528" />
          <rect x="4" y="7" width="8" height="3" fill="#D96B2B" />
          <rect x="5" y="7" width="3" height="2" fill="#E8A849" />
          <rect x="9" y="8" width="2" height="1" fill="#3FE0A0" />
          <rect x="5" y="4" width="1" height="2" fill="#EFE4CE" opacity="0.7" />
          <rect x="9" y="3" width="1" height="3" fill="#EFE4CE" opacity="0.7" />
        </svg>
      );

    case 'food_mist_coffee':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="6" width="7" height="6" fill="#EFE4CE" />
          <rect x="5" y="7" width="5" height="4" fill="#3B2216" />
          <rect x="11" y="7" width="2" height="3" fill="#D9B45B" />
          <rect x="3" y="12" width="9" height="1" fill="#B8C4D4" />
          <rect x="6" y="3" width="1" height="2" fill="#3FE0A0" />
          <rect x="8" y="4" width="1" height="2" fill="#A6FFE0" />
        </svg>
      );

    case 'food_mist_cocktail':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <polygon points="3,4 13,4 8,9" fill="#3FE0A0" />
          <rect x="4" y="4" width="8" height="2" fill="#A6FFE0" />
          <rect x="7" y="9" width="2" height="4" fill="#EFE4CE" />
          <rect x="5" y="13" width="6" height="1" fill="#D9B45B" />
          <rect x="10" y="2" width="2" height="2" fill="#D9667B" />
        </svg>
      );

    case 'gear_lucky_ring':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="4" width="6" height="2" fill="#D9B45B" />
          <rect x="4" y="6" width="2" height="5" fill="#D9B45B" />
          <rect x="10" y="6" width="2" height="5" fill="#D9B45B" />
          <rect x="5" y="11" width="6" height="2" fill="#E8A849" />
          <rect x="6" y="3" width="4" height="3" fill="#3FE0A0" />
          <rect x="7" y="4" width="2" height="1" fill="#A6FFE0" />
        </svg>
      );

    case 'farm_warp_totem':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="11" fill="#5C4232" />
          <rect x="6" y="3" width="4" height="9" fill="#755640" />
          <rect x="4" y="12" width="8" height="2" fill="#3A281E" />
          <rect x="6" y="5" width="4" height="3" fill="#3FE0A0" />
          <rect x="7" y="6" width="2" height="1" fill="#FFF0B8" />
          <rect x="7" y="9" width="2" height="2" fill="#D9B45B" />
        </svg>
      );

    case 'forage_apple':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="7" y="2" width="2" height="3" fill="#5C4232" />
          <rect x="9" y="2" width="3" height="2" fill="#3E6B48" />
          <rect x="4" y="5" width="8" height="7" fill="#9E2A2B" />
          <rect x="3" y="6" width="10" height="5" fill="#B83232" />
          <rect x="5" y="12" width="6" height="2" fill="#7C2020" />
          <rect x="5" y="6" width="2" height="3" fill="#E87A6B" />
          <rect x="6" y="7" width="1" height="1" fill="#FFF0B8" />
        </svg>
      );

    case 'relic_fossil_bruma':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="4" width="10" height="9" fill="#4E5869" />
          <rect x="4" y="3" width="8" height="10" fill="#646D7A" />
          <rect x="5" y="5" width="6" height="6" fill="#EFE4CE" />
          <rect x="6" y="6" width="4" height="4" fill="#3FE0A0" />
          <rect x="7" y="7" width="2" height="2" fill="#A6FFE0" />
        </svg>
      );

    case 'relic_sol_antigo':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="7" y="1" width="2" height="3" fill="#FFF0B8" />
          <rect x="7" y="12" width="2" height="3" fill="#E8A849" />
          <rect x="1" y="7" width="3" height="2" fill="#E8A849" />
          <rect x="12" y="7" width="3" height="2" fill="#FFF0B8" />
          <rect x="4" y="4" width="8" height="8" fill="#D9B45B" />
          <rect x="5" y="5" width="6" height="6" fill="#E8A849" />
          <rect x="6" y="6" width="4" height="4" fill="#FFF0B8" />
          <rect x="7" y="7" width="2" height="2" fill="#9E2A2B" />
        </svg>
      );

    case 'bar_crystal':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="7" width="10" height="5" fill="#1F8F64" />
          <rect x="4" y="5" width="8" height="5" fill="#3FE0A0" />
          <rect x="5" y="6" width="6" height="2" fill="#A6FFE0" />
          <rect x="3" y="11" width="10" height="1" fill="#1B2A38" />
        </svg>
      );

    case 'food_artisan_jam':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="2" width="8" height="3" fill="#EFE4CE" />
          <rect x="5" y="5" width="6" height="1" fill="#D9B45B" />
          <rect x="4" y="6" width="8" height="8" fill="#4E5869" />
          <rect x="5" y="7" width="6" height="6" fill="#9E2A2B" />
          <rect x="6" y="8" width="4" height="3" fill="#D9667B" />
          <rect x="6" y="10" width="4" height="2" fill="#FFF0B8" />
        </svg>
      );

    case 'food_royal_mead':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="1" width="4" height="2" fill="#D9B45B" />
          <rect x="6" y="3" width="4" height="2" fill="#755640" />
          <rect x="4" y="5" width="8" height="9" fill="#5C4232" />
          <rect x="5" y="6" width="6" height="7" fill="#E8A849" />
          <rect x="6" y="7" width="3" height="5" fill="#FFF0B8" />
          <rect x="6" y="9" width="4" height="2" fill="#9E2A2B" />
        </svg>
      );

    case 'machine_ore_furnace':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="1" width="6" height="3" fill="#363D4A" />
          <rect x="3" y="4" width="10" height="10" fill="#4E5869" />
          <rect x="4" y="5" width="8" height="8" fill="#363D4A" />
          <rect x="5" y="8" width="6" height="5" fill="#E87A35" />
          <rect x="6" y="9" width="4" height="3" fill="#FFF0B8" />
        </svg>
      );

    case 'machine_auto_sprinkler':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="3" width="4" height="10" fill="#808A99" />
          <rect x="3" y="6" width="10" height="4" fill="#B8C4D4" />
          <rect x="6" y="6" width="4" height="4" fill="#3FE0A0" />
          <rect x="7" y="7" width="2" height="2" fill="#A6FFE0" />
          <rect x="2" y="7" width="2" height="2" fill="#7FB2C4" />
          <rect x="12" y="7" width="2" height="2" fill="#7FB2C4" />
        </svg>
      );

    case 'machine_cheese_jam_press':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="2" width="8" height="2" fill="#D9B45B" />
          <rect x="7" y="4" width="2" height="4" fill="#808A99" />
          <rect x="3" y="6" width="2" height="8" fill="#5C4232" />
          <rect x="11" y="6" width="2" height="8" fill="#5C4232" />
          <rect x="5" y="8" width="6" height="5" fill="#E8A849" />
          <rect x="6" y="9" width="4" height="3" fill="#FFF0B8" />
          <rect x="2" y="13" width="12" height="2" fill="#3A281E" />
        </svg>
      );

    case 'machine_mead_barrel':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="2" width="8" height="12" fill="#5C4232" />
          <rect x="3" y="4" width="10" height="8" fill="#755640" />
          <rect x="3" y="5" width="10" height="1" fill="#D9B45B" />
          <rect x="3" y="10" width="10" height="1" fill="#D9B45B" />
          <rect x="7" y="7" width="2" height="2" fill="#E8A849" />
          <rect x="12" y="8" width="2" height="2" fill="#D9B45B" />
        </svg>
      );

    case 'food_sopa_cogumelos':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="8" width="10" height="5" fill="#5C4232" />
          <rect x="4" y="13" width="8" height="1" fill="#3A281E" />
          <rect x="4" y="7" width="8" height="3" fill="#468C6B" />
          <rect x="5" y="6" width="2" height="2" fill="#3FE0A0" />
          <rect x="9" y="6" width="2" height="2" fill="#EFE4CE" />
          <rect x="6" y="3" width="1" height="2" fill="#A6FFE0" opacity="0.7" />
          <rect x="10" y="2" width="1" height="2" fill="#A6FFE0" opacity="0.7" />
        </svg>
      );

    case 'valdir_pamphlet':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="2" width="10" height="12" fill="#E8C547" />
          <rect x="4" y="3" width="8" height="10" fill="#F7DF74" />
          <rect x="7" y="2" width="1" height="12" fill="#C29B2B" />
          <rect x="5" y="4" width="2" height="1" fill="#8C2F39" />
          <rect x="9" y="4" width="3" height="1" fill="#3B2B1E" />
          <rect x="5" y="6" width="2" height="1" fill="#3B2B1E" />
          <rect x="9" y="6" width="3" height="1" fill="#3B2B1E" />
          <rect x="5" y="8" width="2" height="1" fill="#3B2B1E" />
          <rect x="9" y="8" width="2" height="1" fill="#8C2F39" />
          <rect x="5" y="10" width="2" height="1" fill="#3B2B1E" />
          <rect x="9" y="10" width="3" height="1" fill="#3B2B1E" />
        </svg>
      );

    case 'food_torta_frutas':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="8" width="12" height="5" fill="#C98D42" />
          <rect x="3" y="6" width="10" height="3" fill="#E8B85B" />
          <rect x="4" y="7" width="8" height="2" fill="#8C2B4B" />
          <rect x="5" y="7" width="2" height="1" fill="#D94B6A" />
          <rect x="9" y="7" width="2" height="1" fill="#5B3B8C" />
          <rect x="3" y="12" width="10" height="2" fill="#9E6A2E" />
        </svg>
      );

    case 'food_maca_mel':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="7" y="2" width="2" height="3" fill="#5C4232" />
          <rect x="9" y="2" width="2" height="2" fill="#3E6B48" />
          <rect x="4" y="5" width="8" height="8" fill="#B53838" />
          <rect x="5" y="5" width="6" height="3" fill="#E8A849" />
          <rect x="6" y="8" width="2" height="3" fill="#F2C94C" />
          <rect x="10" y="7" width="1" height="3" fill="#F2C94C" />
          <rect x="3" y="13" width="10" height="1" fill="#D9B45B" />
        </svg>
      );

    case 'food_bolo_pinha':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="7" width="10" height="6" fill="#9C6838" />
          <rect x="3" y="6" width="10" height="2" fill="#EFE4CE" />
          <rect x="4" y="9" width="8" height="1" fill="#E8A849" />
          <rect x="6" y="3" width="4" height="3" fill="#D9B45B" />
          <rect x="7" y="2" width="2" height="1" fill="#FFF0B8" />
          <rect x="2" y="13" width="12" height="1" fill="#D9B45B" />
        </svg>
      );

    case 'food_peixe_grelhado':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="11" width="12" height="2" fill="#EFE4CE" />
          <rect x="3" y="6" width="8" height="5" fill="#C9793B" />
          <rect x="11" y="5" width="3" height="7" fill="#A65E2B" />
          <rect x="5" y="7" width="1" height="3" fill="#5C3118" />
          <rect x="7" y="7" width="1" height="3" fill="#5C3118" />
          <rect x="9" y="7" width="1" height="3" fill="#5C3118" />
          <rect x="4" y="5" width="2" height="1" fill="#3FE0A0" />
        </svg>
      );

    case 'food_cha_bruma':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="6" width="7" height="7" fill="#EFE4CE" />
          <rect x="11" y="7" width="2" height="4" fill="#D9B45B" />
          <rect x="5" y="7" width="5" height="2" fill="#3FE0A0" />
          <rect x="3" y="13" width="9" height="1" fill="#D9B45B" />
          <rect x="6" y="3" width="1" height="2" fill="#A6FFE0" />
          <rect x="8" y="2" width="1" height="3" fill="#A6FFE0" />
        </svg>
      );

    case 'fish_truta_cachoeira':
    case 'fish_carpa_dourada':
    case 'fish_salmao_real':
    case 'fish_esturjao_antigo':
    case 'fish_bagre_pantano':
    case 'fish_enguia_luminosa':
    case 'fish_cavala_mar':
    case 'fish_peixe_lua_bruma': {
      const fishColors: Record<string, { body: string; accent: string; belly: string }> = {
        fish_truta_cachoeira: { body: '#6EAEC4', accent: '#3B6F85', belly: '#E2F2F7' },
        fish_carpa_dourada: { body: '#E8B849', accent: '#C47B2B', belly: '#FFF2C2' },
        fish_salmao_real: { body: '#D46E61', accent: '#8E3D36', belly: '#F7D0C6' },
        fish_esturjao_antigo: { body: '#5D8A9E', accent: '#365463', belly: '#C7DCE3' },
        fish_bagre_pantano: { body: '#5F786B', accent: '#394D43', belly: '#B8C9BE' },
        fish_enguia_luminosa: { body: '#27B882', accent: '#186B50', belly: '#A6FFE0' },
        fish_cavala_mar: { body: '#4985B8', accent: '#27507A', belly: '#D6EBFA' },
        fish_peixe_lua_bruma: { body: '#9FB0E8', accent: '#5D6EA8', belly: '#EFE4CE' },
      };
      const pal = fishColors[itemId] ?? { body: '#7FB2C4', accent: '#365463', belly: '#EFE4CE' };
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="6" width="3" height="4" fill={pal.accent} />
          <rect x="1" y="5" width="2" height="2" fill={pal.body} />
          <rect x="1" y="9" width="2" height="2" fill={pal.body} />
          <rect x="4" y="5" width="8" height="6" fill={pal.body} />
          <rect x="6" y="3" width="4" height="2" fill={pal.accent} />
          <rect x="5" y="9" width="6" height="2" fill={pal.belly} />
          <rect x="12" y="6" width="2" height="4" fill={pal.body} />
          <rect x="11" y="6" width="1" height="1" fill="#1B2A38" />
        </svg>
      );
    }

    case 'coal':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="8" height="8" fill="#1F2229" />
          <rect x="3" y="6" width="10" height="5" fill="#2D313B" />
          <rect x="5" y="5" width="3" height="2" fill="#4D5466" />
          <rect x="9" y="8" width="2" height="2" fill="#14161B" />
        </svg>
      );

    case 'marble_block':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="4" width="12" height="9" fill="#DCE2E8" />
          <rect x="2" y="10" width="12" height="3" fill="#B2BCC7" />
          <rect x="3" y="5" width="10" height="2" fill="#F4F7FA" />
          <rect x="5" y="7" width="3" height="1" fill="#8C99A8" />
          <rect x="9" y="8" width="3" height="1" fill="#8C99A8" />
          <rect x="7" y="9" width="2" height="2" fill="#8C99A8" />
        </svg>
      );

    case 'shadow_potion':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="6" y="2" width="4" height="2" fill="#D9B45B" />
          <rect x="7" y="4" width="2" height="2" fill="#6F4CA8" />
          <rect x="4" y="6" width="8" height="7" fill="#321F4D" />
          <rect x="5" y="7" width="6" height="5" fill="#7D4CD9" />
          <rect x="6" y="8" width="2" height="2" fill="#D5B8FF" />
        </svg>
      );

    case 'crop_forbidden_mist':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="7" y="8" width="2" height="6" fill="#2D5A4A" />
          <rect x="4" y="4" width="8" height="5" fill="#7A3FD9" />
          <rect x="6" y="2" width="4" height="7" fill="#A67BFF" />
          <rect x="7" y="5" width="2" height="2" fill="#3FE0A0" />
        </svg>
      );

    case 'clandestine_relic':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="3" width="8" height="10" fill="#4A3528" />
          <rect x="5" y="4" width="6" height="8" fill="#D9B45B" />
          <rect x="7" y="6" width="2" height="4" fill="#7A3FD9" />
          <rect x="6" y="7" width="4" height="2" fill="#A67BFF" />
        </svg>
      );

    case 'unlock_scroll':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="3" width="10" height="2" fill="#D9B45B" />
          <rect x="4" y="5" width="8" height="6" fill="#EFE4CE" />
          <rect x="3" y="11" width="10" height="2" fill="#D9B45B" />
          <rect x="6" y="7" width="4" height="2" fill="#3FE0A0" />
        </svg>
      );

    case 'gear_occult_amulet':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="1" fill="#D9B45B" />
          <rect x="4" y="3" width="1" height="4" fill="#D9B45B" />
          <rect x="11" y="3" width="1" height="4" fill="#D9B45B" />
          <rect x="5" y="7" width="6" height="6" fill="#2F1D4A" />
          <rect x="6" y="8" width="4" height="4" fill="#A67BFF" />
          <rect x="7" y="9" width="2" height="2" fill="#3FE0A0" />
        </svg>
      );

    case 'meat_poultry':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="4" width="6" height="6" fill="#C97B5A" />
          <rect x="5" y="5" width="4" height="4" fill="#E39D7B" />
          <rect x="9" y="9" width="3" height="2" fill="#EFE4CE" />
          <rect x="11" y="10" width="2" height="2" fill="#D8C8AE" />
        </svg>
      );

    case 'meat_beef':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="4" width="10" height="8" fill="#8C242B" />
          <rect x="4" y="5" width="8" height="6" fill="#B8333D" />
          <rect x="5" y="6" width="2" height="2" fill="#EFE4CE" />
          <rect x="9" y="8" width="2" height="2" fill="#F4C7C3" />
        </svg>
      );

    case 'meat_pork':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="5" width="10" height="7" fill="#B8525E" />
          <rect x="4" y="6" width="8" height="5" fill="#E38B96" />
          <rect x="5" y="7" width="6" height="1" fill="#F8D8DC" />
          <rect x="10" y="9" width="2" height="2" fill="#EFE4CE" />
        </svg>
      );

    case 'meat_game':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="4" width="9" height="8" fill="#6E2028" />
          <rect x="4" y="5" width="7" height="6" fill="#9A303B" />
          <rect x="6" y="6" width="3" height="1" fill="#D9B45B" />
          <rect x="11" y="7" width="2" height="2" fill="#EFE4CE" />
        </svg>
      );

    case 'food_assado_cacador':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="9" width="12" height="4" fill="#4A3528" />
          <rect x="3" y="10" width="10" height="2" fill="#D9B45B" />
          <rect x="4" y="5" width="8" height="5" fill="#7B2D1E" />
          <rect x="5" y="6" width="6" height="3" fill="#B64A2B" />
          <rect x="6" y="4" width="2" height="2" fill="#3FE0A0" />
          <rect x="9" y="4" width="2" height="2" fill="#6EA057" />
        </svg>
      );

    case 'machine_campfire':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="11" width="12" height="3" fill="#6B7280" />
          <rect x="4" y="10" width="8" height="3" fill="#6E4427" />
          <rect x="5" y="9" width="6" height="2" fill="#8C5934" />
          <rect x="5" y="5" width="6" height="5" fill="#E86A24" />
          <rect x="6" y="3" width="4" height="6" fill="#F5A623" />
          <rect x="7" y="5" width="2" height="4" fill="#FFF3B0" />
        </svg>
      );

    case 'machine_stone_mill':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="8" width="10" height="6" fill="#6F7682" />
          <rect x="4" y="5" width="8" height="4" fill="#8B93A0" />
          <rect x="5" y="6" width="6" height="2" fill="#B4BCC8" />
          <rect x="7" y="2" width="2" height="5" fill="#8C5934" />
          <rect x="5" y="3" width="6" height="1" fill="#D9B45B" />
        </svg>
      );

    case 'machine_rustic_oven':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="4" width="10" height="10" fill="#7C4A32" />
          <rect x="4" y="3" width="8" height="2" fill="#5A3322" />
          <rect x="6" y="1" width="4" height="3" fill="#4A3528" />
          <rect x="5" y="8" width="6" height="5" fill="#1C1410" />
          <rect x="6" y="10" width="4" height="3" fill="#F59E0B" />
          <rect x="7" y="11" width="2" height="2" fill="#FEF08A" />
        </svg>
      );

    case 'machine_alchemy_bench':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="8" width="12" height="3" fill="#6E4427" />
          <rect x="3" y="11" width="2" height="4" fill="#4A2E1A" />
          <rect x="11" y="11" width="2" height="4" fill="#4A2E1A" />
          <rect x="4" y="4" width="3" height="4" fill="#3FE0A0" />
          <rect x="9" y="3" width="3" height="5" fill="#A67BFF" />
          <rect x="5" y="3" width="1" height="1" fill="#EFE4CE" />
          <rect x="10" y="2" width="1" height="1" fill="#EFE4CE" />
        </svg>
      );

    case 'food_caldo_abobora_nabo':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="3" y="8" width="10" height="5" fill="#5C3B28" />
          <rect x="4" y="7" width="8" height="3" fill="#E8A849" />
          <rect x="5" y="8" width="6" height="1" fill="#FDE68A" />
          <rect x="6" y="4" width="1" height="2" fill="#EFE4CE" />
          <rect x="9" y="3" width="1" height="3" fill="#EFE4CE" />
        </svg>
      );

    case 'food_pao_alho_ervas':
    case 'food_pao_mel_dourado':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="7" width="12" height="6" fill="#A6652A" />
          <rect x="3" y="5" width="10" height="5" fill="#D99B43" />
          <rect x="5" y="6" width="2" height="2" fill={itemId === 'food_pao_mel_dourado' ? '#FEF08A' : '#3FE0A0'} />
          <rect x="9" y="6" width="2" height="2" fill={itemId === 'food_pao_mel_dourado' ? '#F59E0B' : '#6EA057'} />
        </svg>
      );

    case 'food_cha_lavanda':
    case 'food_cha_frutas_quente':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="4" y="7" width="7" height="6" fill="#EFE4CE" />
          <rect x="11" y="8" width="2" height="3" fill="#D8C8AE" />
          <rect x="5" y="8" width="5" height="3" fill={itemId === 'food_cha_lavanda' ? '#A67BFF' : '#D94B4B'} />
          <rect x="6" y="4" width="1" height="2" fill="#EFE4CE" />
          <rect x="8" y="3" width="1" height="3" fill="#EFE4CE" />
        </svg>
      );

    case 'food_espetinho_fogueira':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="12" width="12" height="2" fill="#A88254" />
          <rect x="3" y="6" width="3" height="5" fill="#A63A2B" />
          <rect x="7" y="5" width="3" height="6" fill="#C49A6C" />
          <rect x="11" y="6" width="3" height="5" fill="#8C2C20" />
          <rect x="8" y="4" width="2" height="1" fill="#3FE0A0" />
        </svg>
      );

    case 'food_prato_mineiro':
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="9" width="12" height="4" fill="#EFE4CE" />
          <rect x="3" y="6" width="4" height="4" fill="#D99B43" />
          <rect x="7" y="5" width="4" height="5" fill="#8C2B22" />
          <rect x="10" y="7" width="3" height="3" fill="#FEF08A" />
          <rect x="11" y="8" width="1" height="1" fill="#F59E0B" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
          <rect x="2" y="3" width="12" height="10" fill="#2B1D14" />
          <rect x="3" y="4" width="10" height="8" fill="#8C6242" />
          <rect x="4" y="5" width="8" height="6" fill="#B5855A" />
          <rect x="7" y="4" width="2" height="8" fill="#D9B45B" />
          <rect x="3" y="7" width="10" height="2" fill="#D9B45B" />
          <rect x="6" y="6" width="4" height="4" fill="#3FE0A0" />
          <rect x="7" y="7" width="2" height="2" fill="#C9FFEE" />
        </svg>
      );
  }
}


