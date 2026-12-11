import { useState } from 'react';
import { Check, Shirt, Sparkles, X } from 'lucide-react';
import { getLoadedAssetUrl } from '../assetManager';
import {
  COSMETIC_CATEGORIES,
  COSMETIC_CATEGORY_LABELS,
  COSMETIC_RARITY_META,
  CosmeticCategory,
  getCosmeticsByCategory,
} from '../cosmeticsRegistry';
import { OUTFIT_CATALOG, OutfitId } from '../data/shops';
import { GameSnapshot } from '../game/config';

interface HouseWardrobeModalProps {
  snapshot: GameSnapshot;
  onEquipOutfit: (outfitId: OutfitId) => void;
  onEquipCosmetic: (category: CosmeticCategory, cosmeticId: string | null) => void;
  onClose: () => void;
}

export function HouseWardrobeModal({
  snapshot,
  onEquipOutfit,
  onEquipCosmetic,
  onClose,
}: HouseWardrobeModalProps) {
  const lang = snapshot.language;
  const isXbox = snapshot.activeInput === 'gamepad';
  const [activeCategory, setActiveCategory] = useState<'outfits' | CosmeticCategory>('outfits');

  const ownedOutfits = snapshot.ownedOutfitIds.filter((id) => Boolean(OUTFIT_CATALOG[id]));
  const unlockedCosmetics =
    activeCategory === 'outfits'
      ? []
      : getCosmeticsByCategory(activeCategory).filter((c) =>
          snapshot.cosmetics.unlockedIds.includes(c.id)
        );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Guarda-Roupa da Casa' : 'Farmhouse Wardrobe'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#0D0B0A]/80 p-2 sm:p-4"
    >
      <div className="parchment-frame w-full max-w-[820px] max-h-[86vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#D9B45B]/35 bg-[#1B1714]/90">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/assets/furniture/guarda_roupa_casa.png"
              alt=""
              className="w-9 h-9 object-contain shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-base sm:text-lg leading-tight truncate">
                {lang === 'pt-BR' ? 'Guarda-Roupa da Casa' : 'Farmhouse Wardrobe'}
              </h2>
              <p className="font-ui text-[11px] sm:text-xs text-[#EFE4CE]/75 truncate">
                {lang === 'pt-BR'
                  ? 'Vista apenas trajes e estilos já adquiridos nas lojas de Cinzaverde.'
                  : 'Equip outfits and styles already owned from Cinzaverde shops.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="parchment-button cursor-pointer px-3 py-1.5 font-pixel text-xs flex items-center gap-1.5 shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isXbox ? '[B] Fechar' : lang === 'pt-BR' ? '[ESC] Fechar' : '[ESC] Close'}</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b border-[#D9B45B]/25 bg-[#1E1915]">
          <button
            type="button"
            onClick={() => setActiveCategory('outfits')}
            data-focused={activeCategory === 'outfits'}
            className={`parchment-button cursor-pointer px-2.5 py-1 font-pixel text-[11px] flex items-center gap-1.5 ${
              activeCategory === 'outfits' ? 'ring-1 ring-[#D9B45B] text-[#F2C94C]' : ''
            }`}
          >
            <Shirt className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {lang === 'pt-BR'
                ? `Alfaiataria & Ateliê (${ownedOutfits.length})`
                : `Tailored Outfits (${ownedOutfits.length})`}
            </span>
          </button>
          {COSMETIC_CATEGORIES.map((cat) => {
            const count = getCosmeticsByCategory(cat).filter((c) =>
              snapshot.cosmetics.unlockedIds.includes(c.id)
            ).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                data-focused={activeCategory === cat}
                className={`parchment-button cursor-pointer px-2.5 py-1 font-pixel text-[11px] flex items-center gap-1.5 ${
                  activeCategory === cat ? 'ring-1 ring-[#D9B45B] text-[#F2C94C]' : ''
                }`}
              >
                <Sparkles className="w-3 h-3 text-[#3FE0A0]" aria-hidden="true" />
                <span>
                  {COSMETIC_CATEGORY_LABELS[cat][lang]} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Content Grid — Strictly Owned Items Only (Zero Buy Buttons) */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeCategory === 'outfits' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ownedOutfits.map((outfitId) => {
                const def = OUTFIT_CATALOG[outfitId];
                const isWearing = snapshot.playerAppearance.outfitId === outfitId;
                return (
                  <button
                    key={outfitId}
                    type="button"
                    onClick={() => onEquipOutfit(outfitId)}
                    className={`cursor-pointer text-left p-3 rounded border transition-colors flex items-center gap-3 ${
                      isWearing
                        ? 'bg-[#2C2418] border-[#D9B45B] shadow-[0_0_14px_rgba(217,180,91,0.22)]'
                        : 'bg-[#1D1916] border-[#D9B45B]/30 hover:border-[#D9B45B]/75'
                    }`}
                  >
                    <div
                      className="w-11 h-11 rounded border border-[#D9B45B]/45 flex flex-col items-center justify-center shrink-0 overflow-hidden"
                      style={{ backgroundColor: def.swatchCoat }}
                    >
                      <div className="w-full h-2.5" style={{ backgroundColor: def.swatchScarf }} />
                      <div className="w-4 h-1.5 mt-1 rounded-xs" style={{ backgroundColor: def.swatchTrim }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-pixel text-xs sm:text-sm text-[#EFE4CE] truncate">
                          {def.names[lang]}
                        </span>
                        {isWearing && (
                          <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#3FE0A0] shrink-0">
                            <Check className="w-3 h-3" aria-hidden="true" />
                            {lang === 'pt-BR' ? 'Vestindo' : 'Equipped'}
                          </span>
                        )}
                      </div>
                      <p className="font-ui text-[11px] text-[#EFE4CE]/70 line-clamp-2 mt-0.5">
                        {def.descriptions[lang]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : unlockedCosmetics.length === 0 ? (
            <div className="p-6 text-center rounded border border-[#D9B45B]/25 bg-[#1B1714]/80">
              <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/80">
                {lang === 'pt-BR'
                  ? 'Nenhum item adquirido nesta categoria ainda. Visite a Alfaiataria, Ateliê, Forja ou Mercador das Sombras!'
                  : 'No items owned in this category yet. Visit the Tailor, Atelier, Forge, or Shadow Merchant!'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {unlockedCosmetics.map((item) => {
                const isEquipped = snapshot.cosmetics.equipped[activeCategory] === item.id;
                const rarityMeta = COSMETIC_RARITY_META[item.rarity];
                const iconUrl = item.iconAssetKey ? getLoadedAssetUrl(item.iconAssetKey) : null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onEquipCosmetic(activeCategory, item.id)}
                    className={`cursor-pointer text-left p-3 rounded border transition-colors flex items-center gap-3 ${
                      isEquipped
                        ? 'bg-[#2C2418] border-[#3FE0A0] shadow-[0_0_14px_rgba(63,224,160,0.2)]'
                        : 'bg-[#1D1916] border-[#D9B45B]/30 hover:border-[#D9B45B]/75'
                    }`}
                  >
                    <div
                      className="w-11 h-11 rounded border flex items-center justify-center shrink-0 bg-[#141210]"
                      style={{ borderColor: rarityMeta.border }}
                    >
                      {iconUrl ? (
                        <img src={iconUrl} alt="" className="w-9 h-9 object-contain" aria-hidden="true" />
                      ) : (
                        <span
                          className="w-6 h-6 rounded-full border border-[#EFE4CE]/40"
                          style={{ backgroundColor: item.swatchHex }}
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-pixel text-xs sm:text-sm text-[#EFE4CE] truncate">
                          {item.names[lang]}
                        </span>
                        {isEquipped && (
                          <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#3FE0A0] shrink-0">
                            <Check className="w-3 h-3" aria-hidden="true" />
                            {lang === 'pt-BR' ? 'Em uso' : 'Equipped'}
                          </span>
                        )}
                      </div>
                      <p className="font-ui text-[11px] text-[#EFE4CE]/70 line-clamp-2 mt-0.5">
                        {item.descriptions[lang]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Tip */}
        <div className="px-4 py-2.5 border-t border-[#D9B45B]/30 bg-[#161310] flex items-center justify-between gap-2 text-[11px] font-ui text-[#EFE4CE]/75">
          <span>
            {lang === 'pt-BR'
              ? 'Novos trajes e acessórios são comprados exclusivamente na Alfaiataria da Beatriz, Ateliê do Valentin, Forja da Helena e lojas de Cinzaverde.'
              : 'New outfits and accessories are bought exclusively at Beatriz’s Tailor, Valentin’s Atelier, Helena’s Forge, and Cinzaverde shops.'}
          </span>
        </div>
      </div>
    </div>
  );
}
