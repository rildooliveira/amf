import { Clock, Flame, Hammer, Scale, Sparkles, X, Zap } from 'lucide-react';
import {
  CraftingStationId,
  getRecipeById,
  getRecipesForStation,
  getStationDef,
} from '../data/economy';
import { GameSnapshot } from '../game/config';
import { ITEM_CATALOG } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';

interface CraftingModalProps {
  stationId: CraftingStationId;
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onClose: () => void;
  onSelectRecipe: (index: number) => void;
  onStartRecipe: (recipeId: string) => void;
  onPickupStation?: () => void;
}

/**
 * Cozy-Gothic Crafting Bench Modal (Stone Mill, Rustic Oven, Alchemy / Compost Bench).
 * Strictly inside the 90% Title-Safe Area; Gamepad-first ([D-Pad/LS] navigate, [A]/[Enter] craft, [B]/[Esc] close).
 */
export function CraftingModal({
  stationId,
  snapshot,
  t,
  onClose,
  onSelectRecipe,
  onStartRecipe,
  onPickupStation,
}: CraftingModalProps) {
  const isXbox = snapshot.activeInput === 'gamepad';
  const lang = snapshot.language;

  const stationDef = getStationDef(stationId);
  const recipes = getRecipesForStation(stationId);
  const stationState = snapshot.craftingStations.find((s) => s.stationId === stationId);
  const isBusy = stationState?.status === 'processing';
  const activeRecipe = stationState?.recipeId ? getRecipeById(stationState.recipeId) : null;

  const focusedRecipe = recipes[snapshot.craftingSelectedIndex] ?? recipes[0];
  const focusedOutDef = focusedRecipe ? ITEM_CATALOG[focusedRecipe.outputItemId] : null;

  const countOwned = (itemId: string): number => {
    let total = 0;
    for (const slot of snapshot.inventorySlots) {
      if (slot.id === itemId && slot.quantity !== null) {
        total += slot.quantity;
      }
    }
    return total;
  };

  const hasAllIngredients = (recipeId: string): boolean => {
    const rec = recipes.find((r) => r.id === recipeId);
    if (!rec) return false;
    return rec.ingredients.every((ing) => countOwned(ing.itemId) >= ing.quantity);
  };

  const formatDuration = (minutes: number): string => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    return `${m}m`;
  };

  const remainingMin =
    stationState && stationState.status === 'processing'
      ? Math.max(0, stationState.totalMinutes - stationState.elapsedMinutes)
      : 0;
  const progressPct = stationState ? Math.round(stationState.progress * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={stationDef.names[lang]}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/78 p-1.5 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,720px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 shrink-0 bg-[#1D1816] border border-[#D9B45B]/80 flex items-center justify-center">
              {stationId === 'oven' || stationId === 'furnace' ? (
                <Flame
                  className={`w-4 h-4 ${stationId === 'furnace' ? 'text-[#E87A35]' : 'text-[#E8A849]'}`}
                  aria-hidden="true"
                />
              ) : stationId === 'alchemy' ? (
                <Sparkles className="w-4 h-4 text-[#3FE0A0]" aria-hidden="true" />
              ) : (
                <Hammer className="w-4 h-4 text-[#D9B45B]" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.9rem,1.55vw,1.22rem)] leading-tight truncate">
                {stationDef.names[lang]}
              </h2>
              <p className="font-ui text-[#EFE4CE]/72 text-[clamp(0.56rem,0.88vw,0.72rem)] truncate">
                {stationDef.subtitles[lang]}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.cardsAlbumClose}
            className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active Processing Banner (if bench is currently running a batch) */}
        {isBusy && activeRecipe && (
          <div className="bg-[#1D1816] border border-[#D9B45B]/75 px-3 py-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 font-pixel text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#E8A849]">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {t.craftingBusyTitle}: {ITEM_CATALOG[activeRecipe.outputItemId].names[lang]}
                </span>
              </span>
              <span className="text-[#EFE4CE] tabular-nums whitespace-nowrap">
                {t.craftingRemainingLabel}: {formatDuration(remainingMin)} ({progressPct}%)
              </span>
            </div>

            <svg
              viewBox="0 0 100 6"
              preserveAspectRatio="none"
              className="w-full h-1.5 block bg-[#120F0E] border border-[#4A3528]"
              aria-hidden="true"
            >
              <rect x="0" y="0" width={progressPct} height="6" fill="#D9B45B" />
            </svg>
          </div>
        )}

        {/* Recipe List + Selected Recipe Details */}
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
          <div className="flex flex-col gap-2">
            {recipes.map((recipe, idx) => {
              const outDef = ITEM_CATALOG[recipe.outputItemId];
              const isFocused = snapshot.craftingSelectedIndex === idx;
              const craftable = !isBusy && hasAllIngredients(recipe.id);

              return (
                <button
                  key={recipe.id}
                  type="button"
                  onMouseEnter={() => onSelectRecipe(idx)}
                  onClick={() => {
                    onSelectRecipe(idx);
                    if (craftable) onStartRecipe(recipe.id);
                  }}
                  className={`cursor-pointer w-full px-2.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                    isFocused
                      ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.3)]'
                      : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 shrink-0 bg-[#1D1816] border border-[#4A3528] flex items-center justify-center">
                      <HotbarItemIcon itemId={recipe.outputItemId} className="w-7 h-7 pixel-canvas" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                        {outDef.names[lang]}
                      </div>
                      <div className="font-pixel text-[10px] text-[#EFE4CE]/70 flex flex-wrap items-center gap-2 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5 text-[#D9B45B]" aria-hidden="true" />
                          {formatDuration(recipe.durationMinutes)}
                        </span>
                        {outDef.sellPrice !== null && (
                          <span className="text-[#D9B45B] tabular-nums">
                            {outDef.sellPrice} {t.goldLabel}
                          </span>
                        )}
                        {outDef.energyRestore !== null && (
                          <span className="text-[#3FE0A0] tabular-nums">
                            +{outDef.energyRestore} E
                          </span>
                        )}
                        {outDef.growthBonusDays && (
                          <span className="text-[#3FE0A0] tabular-nums">
                            +{outDef.growthBonusDays}
                            {t.daysUnit}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`font-pixel text-[10px] sm:text-xs whitespace-nowrap shrink-0 ${
                      craftable ? 'text-[#3FE0A0]' : 'text-[#EFE4CE]/45'
                    }`}
                  >
                    {isBusy
                      ? t.craftingBusyTitle
                      : craftable
                      ? t.craftingStartAction
                      : t.craftingMissingIngredients}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Focused Recipe Requirements & Craft CTA */}
          <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
            {focusedRecipe && focusedOutDef && (
              <>
                <div className="flex flex-col gap-2">
                  <div className="flex items-start gap-2.5">
                    <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#D9B45B]/75 flex items-center justify-center">
                      <HotbarItemIcon
                        itemId={focusedRecipe.outputItemId}
                        className="w-8 h-8 pixel-canvas"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-pixel text-[10px] text-[#D9B45B] mb-0.5">
                        {t.craftingTimeLabel}: {formatDuration(focusedRecipe.durationMinutes)}
                      </div>
                      <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                        {focusedOutDef.names[lang]}
                      </h3>
                    </div>
                  </div>

                  <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                    {focusedOutDef.descriptions[lang]}
                  </p>

                  {/* Required Ingredients vs Owned */}
                  <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1.5">
                    <div className="font-pixel text-[10px] text-[#D9B45B] uppercase tracking-wide">
                      {t.craftingIngredientsLabel}
                    </div>
                    {focusedRecipe.ingredients.map((ing) => {
                      const ingDef = ITEM_CATALOG[ing.itemId];
                      const owned = countOwned(ing.itemId);
                      const enough = owned >= ing.quantity;

                      return (
                        <div
                          key={ing.itemId}
                          className="flex items-center justify-between gap-2 bg-[#241E1C] border border-[#4A3528]/80 px-2 py-1.5"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <HotbarItemIcon
                              itemId={ing.itemId}
                              className="w-5 h-5 shrink-0 pixel-canvas"
                            />
                            <span className="font-pixel text-[11px] text-[#EFE4CE] truncate">
                              {ingDef.names[lang]}
                            </span>
                          </div>
                          <span
                            className={`font-pixel text-xs font-bold tabular-nums whitespace-nowrap ${
                              enough ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                            }`}
                          >
                            {owned}/{ing.quantity}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Bonus Energy / Fertilizer / Reputation Warning */}
                  <div className="flex flex-col gap-1 pt-1 font-pixel text-[11px]">
                    {focusedOutDef.energyRestore !== null && (
                      <div className="flex items-center justify-between">
                        <span className="text-[#EFE4CE]/70">{t.inventoryEnergyRestore}</span>
                        <span className="inline-flex items-center gap-1 text-[#3FE0A0] font-bold">
                          <Zap className="w-3 h-3" aria-hidden="true" />+
                          {focusedOutDef.energyRestore} {t.energyLabel}
                        </span>
                      </div>
                    )}
                    {focusedOutDef.growthBonusDays && (
                      <div className="flex items-center justify-between">
                        <span className="text-[#EFE4CE]/70">{t.inventoryGrowthBonus}</span>
                        <span className="text-[#3FE0A0] font-bold">
                          +{focusedOutDef.growthBonusDays}
                          {t.daysUnit}
                        </span>
                      </div>
                    )}
                    {focusedRecipe.reputationEffect && (
                      <div className="mt-1 pt-1.5 border-t border-[#4A3528]/80 flex items-center gap-1.5 text-[#E8A849]">
                        <Scale className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          +{focusedRecipe.reputationEffect.tycoon ?? 0} {t.reputationTycoon} ·{' '}
                          {focusedRecipe.reputationEffect.benefactor ?? 0} {t.reputationBenefactor}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onStartRecipe(focusedRecipe.id)}
                  disabled={isBusy || !hasAllIngredients(focusedRecipe.id)}
                  className={`w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap ${
                    !isBusy && hasAllIngredients(focusedRecipe.id)
                      ? 'parchment-cta cursor-pointer'
                      : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                  }`}
                >
                  <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                  <span>
                    {isBusy
                      ? t.craftingBusyTitle
                      : hasAllIngredients(focusedRecipe.id)
                      ? t.craftingStartAction
                      : t.craftingMissingIngredients}
                  </span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Footer Prompts */}
        <div className="pt-2 border-t border-[#4A3528] flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
              <span>{t.craftingStartAction}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
              <span>{t.promptBack}</span>
            </span>
          </div>
          {onPickupStation && !isBusy && (
            <button
              type="button"
              onClick={onPickupStation}
              className="parchment-button cursor-pointer px-2.5 py-1 text-[10px] sm:text-xs text-[#D9B45B] hover:text-[#EFE4CE]"
            >
              {lang === 'pt-BR' ? 'Recolher / Mover' : 'Pick Up / Move'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
