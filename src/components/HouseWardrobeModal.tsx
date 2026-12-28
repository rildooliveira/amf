import { useEffect, useState } from 'react';
import { Check, Crown, RotateCcw, Shirt, Sparkles, X } from 'lucide-react';
import { getLoadedAssetUrl } from '../assetManager';
import { normalizeBodyType, normalizeHairStyle } from '../characterCreator';
import {
  COSMETIC_CATEGORIES,
  COSMETIC_CATEGORY_LABELS,
  COSMETIC_ORIGIN_LABELS,
  COSMETIC_RARITY_META,
  CosmeticCategory,
  getCosmeticById,
  getCosmeticsByCategory,
  isCosmeticUnlocked,
} from '../cosmeticsRegistry';
import { OUTFIT_CATALOG, OutfitId } from '../data/shops';
import { GameSnapshot } from '../game/config';
import { subscribeEntitlements } from '../game/entitlements';
import { ModularPlayerPreview } from './ModularPlayerPreview';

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
  const [activeCategory, setActiveCategory] = useState<'outfits' | CosmeticCategory>('traje');
  const [entitlementTick, setEntitlementTick] = useState(0);

  // Staged live preview state so players inspect combinations in real time before confirming
  const [draftOutfitId, setDraftOutfitId] = useState<OutfitId>(
    (OUTFIT_CATALOG[snapshot.playerAppearance.outfitId as OutfitId]
      ? snapshot.playerAppearance.outfitId
      : 'farm_default') as OutfitId
  );
  const [draftEquipped, setDraftEquipped] = useState<Record<CosmeticCategory, string | null>>({
    ...snapshot.cosmetics.equipped,
  });

  useEffect(() => {
    return subscribeEntitlements(() => {
      setEntitlementTick((n) => n + 1);
    });
  }, []);

  // Keep draft synced if external state changes after confirming
  useEffect(() => {
    setDraftEquipped({ ...snapshot.cosmetics.equipped });
  }, [snapshot.cosmetics.equipped]);

  useEffect(() => {
    if (OUTFIT_CATALOG[snapshot.playerAppearance.outfitId as OutfitId]) {
      setDraftOutfitId(snapshot.playerAppearance.outfitId as OutfitId);
    }
  }, [snapshot.playerAppearance.outfitId]);

  const ownedOutfits = snapshot.ownedOutfitIds.filter((id) => Boolean(OUTFIT_CATALOG[id]));

  // Includes all unlocked in-game ('jogo') cosmetics + paid ('loja_especial') cosmetics unlocked via hasEntitlement(id)
  const getUnlockedForCategory = (cat: CosmeticCategory) => {
    void entitlementTick;
    return getCosmeticsByCategory(cat).filter((c) =>
      isCosmeticUnlocked(c, snapshot.cosmetics.unlockedIds)
    );
  };

  const unlockedCosmetics =
    activeCategory === 'outfits' ? [] : getUnlockedForCategory(activeCategory);

  const hasPendingChanges =
    draftOutfitId !== snapshot.playerAppearance.outfitId ||
    COSMETIC_CATEGORIES.some((cat) => draftEquipped[cat] !== snapshot.cosmetics.equipped[cat]);

  const handleConfirmLook = () => {
    if (draftOutfitId !== snapshot.playerAppearance.outfitId) {
      onEquipOutfit(draftOutfitId);
    }
    for (const cat of COSMETIC_CATEGORIES) {
      if (draftEquipped[cat] !== snapshot.cosmetics.equipped[cat]) {
        onEquipCosmetic(cat, draftEquipped[cat]);
      }
    }
  };

  const handleResetDraft = () => {
    setDraftOutfitId(
      (OUTFIT_CATALOG[snapshot.playerAppearance.outfitId as OutfitId]
        ? snapshot.playerAppearance.outfitId
        : 'farm_default') as OutfitId
    );
    setDraftEquipped({ ...snapshot.cosmetics.equipped });
  };

  const previewOutfitId =
    draftEquipped.traje && draftEquipped.traje !== 'traje_classico_vale'
      ? draftEquipped.traje
      : draftOutfitId !== 'farm_default'
      ? draftOutfitId
      : snapshot.playerAppearance.starterOutfitColor ?? 'traje_classico_vale';

  const previewAccessoryId =
    draftEquipped.acessorio && draftEquipped.acessorio !== 'acessorio_nenhum'
      ? draftEquipped.acessorio
      : null;

  const activeOutfitLabel =
    (draftEquipped.traje && draftEquipped.traje !== 'traje_classico_vale'
      ? getCosmeticById(draftEquipped.traje)?.names[lang]
      : OUTFIT_CATALOG[draftOutfitId]?.names[lang]) ??
    getCosmeticById('traje_classico_vale')?.names[lang] ??
    '';

  const activeAccessoryLabel =
    getCosmeticById(draftEquipped.acessorio)?.names[lang] ??
    (lang === 'pt-BR' ? 'Sem Acessório' : 'No Accessory');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Guarda-Roupa da Casa' : 'Farmhouse Wardrobe'}
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-[#0D0B0A]/80 p-2 sm:p-4"
    >
      <div className="parchment-frame w-full max-w-[900px] max-h-[88vh] flex flex-col overflow-hidden">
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
                  ? 'Combine gratuitamente itens do jogo e cosméticos da Loja Especial antes de confirmar.'
                  : 'Freely mix unlocked in-game items and Special Store cosmetics before confirming.'}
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
          {COSMETIC_CATEGORIES.map((cat) => {
            const count = getUnlockedForCategory(cat).length;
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
        </div>

        {/* Main 2-Column Body: Live Modular Preview (Left) + Unlocked Items Grid (Right) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[224px_1fr] overflow-hidden">
          {/* Live Dressing-Room Preview Column */}
          <aside className="border-b md:border-b-0 md:border-r border-[#D9B45B]/25 bg-[#161310] p-3.5 flex flex-col items-center justify-between gap-3">
            <div className="w-full flex flex-col items-center gap-2">
              <div className="font-pixel text-[10px] text-[#D9B45B] uppercase tracking-wide">
                {lang === 'pt-BR' ? 'Prévia ao Vivo' : 'Live Preview'}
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
                outfitId={previewOutfitId}
                accessoryId={previewAccessoryId}
                theme="wardrobe"
                sizeClass="w-36 h-36 sm:w-44 sm:h-44"
                ariaLabel={lang === 'pt-BR' ? 'Prévia do guarda-roupa' : 'Wardrobe preview'}
              />

              <div className="w-full flex flex-col gap-1 text-[10px] font-pixel bg-[#1D1815] border border-[#4A3528] p-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#EFE4CE]/60">
                    {lang === 'pt-BR' ? 'Traje:' : 'Outfit:'}
                  </span>
                  <span className="text-[#EFE4CE] truncate">{activeOutfitLabel}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#EFE4CE]/60">
                    {lang === 'pt-BR' ? 'Acessório:' : 'Accessory:'}
                  </span>
                  <span className="text-[#3FE0A0] truncate">{activeAccessoryLabel}</span>
                </div>
              </div>
            </div>

            <div className="w-full flex flex-col gap-1.5">
              <button
                type="button"
                disabled={!hasPendingChanges}
                onClick={handleConfirmLook}
                className={`w-full py-2 px-3 font-gothic font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                  hasPendingChanges
                    ? 'parchment-cta cursor-pointer'
                    : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                }`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {hasPendingChanges
                    ? lang === 'pt-BR'
                      ? 'Confirmar Visual (Grátis)'
                      : 'Confirm Look (Free)'
                    : lang === 'pt-BR'
                    ? 'Visual Equipado'
                    : 'Look Equipped'}
                </span>
              </button>

              {hasPendingChanges && (
                <button
                  type="button"
                  onClick={handleResetDraft}
                  className="parchment-button cursor-pointer w-full py-1.5 px-2 font-pixel text-[10px] flex items-center justify-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>{lang === 'pt-BR' ? 'Desfazer Prévia' : 'Reset Preview'}</span>
                </button>
              )}
            </div>
          </aside>

          {/* Unlocked Items List */}
          <div className="flex-1 overflow-y-auto p-3.5">
            {activeCategory === 'outfits' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ownedOutfits.map((outfitId) => {
                  const def = OUTFIT_CATALOG[outfitId];
                  const isPreviewing = draftOutfitId === outfitId;
                  const isSaved = snapshot.playerAppearance.outfitId === outfitId;
                  return (
                    <button
                      key={outfitId}
                      type="button"
                      onClick={() => {
                        setDraftOutfitId(outfitId);
                        setDraftEquipped((prev) => ({
                          ...prev,
                          traje: 'traje_classico_vale',
                        }));
                      }}
                      className={`cursor-pointer text-left p-3 rounded border transition-colors flex items-center gap-3 ${
                        isPreviewing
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
                          {isPreviewing && (
                            <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#3FE0A0] shrink-0">
                              <Check className="w-3 h-3" aria-hidden="true" />
                              {isSaved
                                ? lang === 'pt-BR'
                                  ? 'Vestindo'
                                  : 'Equipped'
                                : lang === 'pt-BR'
                                ? 'Prévia'
                                : 'Preview'}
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
                    ? 'Nenhum item desbloqueado nesta categoria ainda. Visite a Alfaiataria, Ateliê, Forja ou Loja Especial!'
                    : 'No items unlocked in this category yet. Visit the Tailor, Atelier, Forge, or Special Store!'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {unlockedCosmetics.map((item) => {
                  const isPreviewing = draftEquipped[activeCategory] === item.id;
                  const isSaved = snapshot.cosmetics.equipped[activeCategory] === item.id;
                  const rarityMeta = COSMETIC_RARITY_META[item.rarity];
                  const iconUrl = item.iconAssetKey ? getLoadedAssetUrl(item.iconAssetKey) : null;
                  const isSpecialStore = item.origin === 'loja_especial';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setDraftEquipped((prev) => ({
                          ...prev,
                          [activeCategory]: item.id,
                        }))
                      }
                      className={`cursor-pointer text-left p-3 rounded border transition-colors flex items-center gap-3 ${
                        isPreviewing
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
                          {isPreviewing && (
                            <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#3FE0A0] shrink-0">
                              <Check className="w-3 h-3" aria-hidden="true" />
                              {isSaved
                                ? lang === 'pt-BR'
                                  ? 'Em uso'
                                  : 'Equipped'
                                : lang === 'pt-BR'
                                ? 'Prévia'
                                : 'Preview'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className={`inline-flex items-center gap-1 font-pixel text-[9px] px-1.5 py-0.5 border ${
                              isSpecialStore
                                ? 'bg-[#2B1D3B] border-[#C48BFF]/70 text-[#E5C9FF]'
                                : 'bg-[#262018] border-[#D9B45B]/55 text-[#D9B45B]'
                            }`}
                          >
                            {isSpecialStore && <Crown className="w-2.5 h-2.5" aria-hidden="true" />}
                            {COSMETIC_ORIGIN_LABELS[item.origin][lang]}
                          </span>
                          <span className="font-pixel text-[9px]" style={{ color: rarityMeta.color }}>
                            {rarityMeta.labels[lang]}
                          </span>
                        </div>
                        <p className="font-ui text-[11px] text-[#EFE4CE]/70 line-clamp-2 mt-1">
                          {item.descriptions[lang]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Tip */}
        <div className="px-4 py-2.5 border-t border-[#D9B45B]/30 bg-[#161310] flex items-center justify-between gap-2 text-[11px] font-ui text-[#EFE4CE]/75">
          <span>
            {lang === 'pt-BR'
              ? 'Troque gratuitamente entre itens do jogo e da Loja Especial. Novos estilos podem ser experimentados nas lojas de Cinzaverde.'
              : 'Swap freely between in-game and Special Store items. Try on new styles at Cinzaverde shops.'}
          </span>
        </div>
      </div>
    </div>
  );
}
