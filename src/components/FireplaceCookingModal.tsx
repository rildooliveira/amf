import { Flame, Sparkles, Utensils, X, Zap } from 'lucide-react';
import { FIREPLACE_RECIPES } from '../data/fireplaceRecipes';
import { InventorySlotSnapshot, Language } from '../game/config';
import { ItemId } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';

interface FireplaceCookingModalProps {
  inventorySlots: InventorySlotSnapshot[];
  selectedIndex: number;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onSelectIndex: (idx: number) => void;
  onCook: (idx: number) => void;
  onClose: () => void;
}

function countInSlots(slots: InventorySlotSnapshot[], acceptedIds: readonly ItemId[]): number {
  let total = 0;
  for (const s of slots) {
    if (s.id && acceptedIds.includes(s.id)) {
      total += s.quantity ?? 1;
    }
  }
  return total;
}

/**
 * Gamepad-First Home Cooking Modal for the Farmhouse Fireplace (interior_casa.jpg).
 * Offers Turnip Soup, Flower Tea, and Fish Stew (+95 Energy & +10% temporary movement speed).
 */
export function FireplaceCookingModal({
  inventorySlots,
  selectedIndex,
  language,
  isXbox,
  t,
  onSelectIndex,
  onCook,
  onClose,
}: FireplaceCookingModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.fireplaceTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/76 p-2 sm:p-4"
    >
      <div className="parchment-frame w-full max-w-[min(96%,560px)] max-h-full p-3.5 sm:p-4 flex flex-col gap-3 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Flame className="w-5 h-5 text-[#E8A849] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.95rem,1.6vw,1.25rem)] leading-tight truncate">
                {t.fireplaceTitle}
              </h2>
              <p className="font-ui text-[#EFE4CE]/75 text-[clamp(0.58rem,0.9vw,0.74rem)] truncate">
                {t.fireplaceSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.promptBack}
            className="cursor-pointer p-1.5 bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#D9B45B] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Recipe List */}
        <div className="flex flex-col gap-2 overflow-y-auto min-h-0">
          {FIREPLACE_RECIPES.map((recipe, idx) => {
            const isSelected = selectedIndex === idx;
            const ingredientStatus = recipe.ingredients.map((req) => {
              const have = countInSlots(inventorySlots, req.acceptedIds);
              return {
                req,
                have,
                ok: have >= req.quantity,
              };
            });
            const canCook = ingredientStatus.every((st) => st.ok);

            return (
              <div
                key={recipe.id}
                onMouseEnter={() => onSelectIndex(idx)}
                onClick={() => onSelectIndex(idx)}
                className={`p-2.5 flex items-center justify-between gap-3 transition-colors ${
                  isSelected
                    ? 'bg-[#352B25] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.24)]'
                    : 'bg-[#1D1816] border border-[#4A3528] hover:border-[#D9B45B]/55'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-11 h-11 shrink-0 bg-[#241E1C] border border-[#4A3528] flex items-center justify-center">
                    <HotbarItemIcon
                      itemId={recipe.outputItemId}
                      className="w-8 h-8 pixel-canvas"
                    />
                  </div>
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-gothic font-bold text-sm text-[#EFE4CE]">
                        {recipe.names[language]}
                      </span>
                      <span className="inline-flex items-center gap-0.5 font-pixel text-[10px] text-[#3FE0A0]">
                        <Zap className="w-3 h-3" aria-hidden="true" />+{recipe.energyRestore}
                      </span>
                      {recipe.speedBuffPercent && (
                        <span className="inline-flex items-center gap-0.5 font-pixel text-[10px] text-[#E8A849]">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          {t.fireplaceSpeedBuffTag}
                        </span>
                      )}
                    </div>

                    <p className="font-ui text-[11px] text-[#EFE4CE]/75 leading-snug">
                      {recipe.descriptions[language]}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {ingredientStatus.map((st, sIdx) => (
                        <span
                          key={sIdx}
                          className={`font-pixel text-[10px] px-1.5 py-0.5 border tabular-nums ${
                            st.ok
                              ? 'bg-[#1E3328] border-[#3FE0A0]/70 text-[#3FE0A0]'
                              : 'bg-[#2B1B1B] border-[#9E2A2B]/80 text-[#E87A7A]'
                          }`}
                        >
                          {st.req.label[language]}: {st.have}/{st.req.quantity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canCook}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectIndex(idx);
                    onCook(idx);
                  }}
                  className={`cursor-pointer px-3 py-2 font-pixel text-xs inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                    canCook
                      ? 'parchment-cta'
                      : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/40 cursor-not-allowed'
                  }`}
                >
                  <Utensils className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.fireplaceCookButton}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer Prompts */}
        <div className="pt-1.5 border-t border-[#4A3528] flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <span className="inline-flex items-center gap-1">
            <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            <span>{t.fireplaceCookButton}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
