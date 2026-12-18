import { ChefHat, Flame, Heart, Lock, Sparkles, UtensilsCrossed, X, Zap } from 'lucide-react';
import {
  COOKING_RECIPES,
  FireplaceRecipeDef,
} from '../data/fireplaceRecipes';
import { GameSnapshot } from '../game/config';
import { ItemId } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';

interface FireplaceCookingModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onSelectRecipe: (index: number) => void;
  onCookRecipe: (index: number) => void;
  onPickupCampfire?: () => void;
  onClose: () => void;
}

function countMatchingInSlots(
  snapshot: GameSnapshot,
  acceptedIds: readonly ItemId[]
): number {
  let total = 0;
  for (const slot of snapshot.inventorySlots) {
    if (slot.id && acceptedIds.includes(slot.id) && slot.quantity !== null) {
      total += slot.quantity;
    }
  }
  return total;
}

/**
 * Gamepad-First Cooking Book Modal (strictly inside 90% Title-Safe Area).
 * Supports Farmhouse Kitchen Stove, Outdoor Campfire & Hearth with Energy/HP preview and Timed HUD Buffs.
 */
export function FireplaceCookingModal({
  snapshot,
  t,
  onSelectRecipe,
  onCookRecipe,
  onPickupCampfire,
  onClose,
}: FireplaceCookingModalProps) {
  const lang = snapshot.language;
  const isXbox = snapshot.activeInput === 'gamepad';
  const secretUnlocked = snapshot.secretCookingRecipeUnlocked;
  const isCampfire = snapshot.cookingSource === 'campfire';
  const isStove = snapshot.cookingSource === 'stove' || snapshot.houseUpgraded;
  const recipeCount = COOKING_RECIPES.length;
  const selectedRecipe: FireplaceRecipeDef =
    COOKING_RECIPES[snapshot.cookingSelectedIndex] ?? COOKING_RECIPES[0];

  const isRecipeLocked = (recipe: FireplaceRecipeDef) =>
    Boolean(recipe.requiresMuseumSecret && !secretUnlocked);

  const canCook = (recipe: FireplaceRecipeDef) =>
    !isRecipeLocked(recipe) &&
    recipe.ingredients.every(
      (req) => countMatchingInSlots(snapshot, req.acceptedIds) >= req.quantity
    );

  const selectedLocked = isRecipeLocked(selectedRecipe);
  const selectedCanCook = canCook(selectedRecipe);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Livro de Culinária' : 'Cooking Book'}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/76 p-2 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,760px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            {isStove && !isCampfire ? (
              <ChefHat className="w-5 h-5 text-[#E8A849] shrink-0" aria-hidden="true" />
            ) : (
              <Flame className="w-5 h-5 text-[#E8A849] shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-lg leading-tight truncate">
                {lang === 'pt-BR'
                  ? isCampfire
                    ? 'Culinária na Fogueira — Fazenda ao Ar Livre'
                    : isStove
                    ? 'Livro de Culinária — Fogão da Cozinha'
                    : 'Livro de Culinária da Lareira'
                  : isCampfire
                  ? 'Campfire Cooking — Outdoor Hearth'
                  : isStove
                  ? 'Cooking Book — Farmhouse Stove'
                  : 'Hearth Cooking Book'}
              </h2>
              <p className="font-ui text-[#EFE4CE]/72 text-[10px] sm:text-xs truncate">
                {lang === 'pt-BR'
                  ? `Prepare ${recipeCount} receitas (sopas, assados, pães, chás e pratos energéticos) com buffs!`
                  : `Cook ${recipeCount} recipes (soups, roasts, breads, teas & energy platters) with buffs!`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isCampfire && onPickupCampfire && (
              <button
                type="button"
                onClick={onPickupCampfire}
                className="parchment-button cursor-pointer px-2 py-1 font-pixel text-[10px] text-[#D9B45B] hover:text-[#EFE4CE]"
              >
                {lang === 'pt-BR' ? 'Recolher Fogueira' : 'Pick Up Campfire'}
              </button>
            )}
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

        {/* 2-Column Body: 8 Recipes Grid (Left) + Selected Recipe Details & Cook CTA (Right) */}
        <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-3 min-h-0 flex-1 overflow-y-auto pr-0.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 content-start overflow-y-auto max-h-[300px] sm:max-h-[340px] pr-0.5">
            {COOKING_RECIPES.map((recipe, idx) => {
              const isSelected = snapshot.cookingSelectedIndex === idx;
              const locked = isRecipeLocked(recipe);
              const cookable = canCook(recipe);

              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => onSelectRecipe(idx)}
                  onDoubleClick={() => {
                    onSelectRecipe(idx);
                    if (cookable) onCookRecipe(idx);
                  }}
                  className={`cursor-pointer p-2 flex items-center gap-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.3)]'
                      : locked
                      ? 'bg-[#181412] border border-[#4A3528]/60 opacity-75 hover:border-[#D9B45B]/45'
                      : 'bg-[#241E1C] border border-[#4A3528] hover:border-[#D9B45B]/65'
                  }`}
                >
                  <div className="relative w-10 h-10 shrink-0 bg-[#1B1614] border border-[#D9B45B]/60 flex items-center justify-center">
                    <HotbarItemIcon
                      itemId={recipe.outputItemId}
                      className={`w-7 h-7 pixel-canvas ${locked ? 'brightness-0 opacity-45' : ''}`}
                    />
                    {locked && (
                      <Lock
                        className="w-3.5 h-3.5 text-[#D9B45B] absolute bottom-0.5 right-0.5"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="font-gothic font-bold text-[#EFE4CE] text-xs leading-tight truncate">
                      {recipe.names[lang]}
                    </div>
                    <div className="flex flex-wrap items-center gap-1 mt-0.5 font-pixel text-[9px] tabular-nums">
                      <span className="text-[#3FE0A0]">+{recipe.energyRestore}E</span>
                      {recipe.hpRestore && (
                        <span className="text-[#E87A7A]">+{recipe.hpRestore}HP</span>
                      )}
                      {locked ? (
                        <span className="text-[#D9B45B]">
                          {lang === 'pt-BR' ? 'Museu (3)' : 'Museum (3)'}
                        </span>
                      ) : cookable ? (
                        <span className="text-[#3FE0A0]">
                          {lang === 'pt-BR' ? 'Pronto' : 'Ready'}
                        </span>
                      ) : (
                        <span className="text-[#EFE4CE]/45">
                          {lang === 'pt-BR' ? 'Faltam itens' : 'Missing'}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Panel: Selected Recipe Card */}
          <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col justify-between gap-2.5">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#D9B45B] flex items-center justify-center">
                  <HotbarItemIcon
                    itemId={selectedRecipe.outputItemId}
                    className={`w-9 h-9 pixel-canvas ${
                      selectedLocked ? 'brightness-0 opacity-45' : ''
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-tight">
                    {selectedRecipe.names[lang]}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1 font-pixel text-[10px] tabular-nums">
                    <span className="inline-flex items-center gap-0.5 text-[#3FE0A0]">
                      <Zap className="w-3 h-3" aria-hidden="true" />+{selectedRecipe.energyRestore}{' '}
                      {t.energyLabel}
                    </span>
                    {selectedRecipe.hpRestore && (
                      <span className="inline-flex items-center gap-0.5 text-[#E87A7A]">
                        <Heart className="w-3 h-3" aria-hidden="true" />+{selectedRecipe.hpRestore}{' '}
                        HP
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <p className="font-ui text-xs text-[#EFE4CE]/82 leading-relaxed">
                {selectedRecipe.descriptions[lang]}
              </p>

              {/* Buff / Loved Gift Banner */}
              {selectedRecipe.buffLabel && (
                <div className="bg-[#182924] border border-[#3FE0A0]/65 px-2.5 py-1.5 flex items-center gap-1.5 font-pixel text-[10px] sm:text-[11px] text-[#3FE0A0]">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{selectedRecipe.buffLabel[lang]}</span>
                </div>
              )}

              {selectedRecipe.lovedGiftNote && (
                <div className="bg-[#2D1D24] border border-[#E87A8A]/65 px-2.5 py-1.5 flex items-center gap-1.5 font-pixel text-[10px] sm:text-[11px] text-[#F5B0BC]">
                  <Heart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{selectedRecipe.lovedGiftNote[lang]}</span>
                </div>
              )}

              {selectedLocked && (
                <div className="bg-[#2C2218] border border-[#D9B45B]/70 px-2.5 py-2 flex items-center gap-2 font-ui text-[11px] text-[#D9B45B]">
                  <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {lang === 'pt-BR'
                      ? 'Receita secreta desbloqueada ao completar 3 doações no Museu de Cinzaverde.'
                      : 'Secret recipe unlocked by reaching 3 donations at the Cinzaverde Museum.'}
                  </span>
                </div>
              )}

              {/* Ingredients List */}
              <div className="pt-1.5 border-t border-[#4A3528]/80 flex flex-col gap-1">
                <span className="font-pixel text-[10px] text-[#D9B45B] uppercase tracking-wider">
                  {lang === 'pt-BR' ? 'Ingredientes Necessários' : 'Required Ingredients'}
                </span>
                {selectedRecipe.ingredients.map((req, idx) => {
                  const have = countMatchingInSlots(snapshot, req.acceptedIds);
                  const ok = have >= req.quantity;
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 bg-[#161210] border border-[#4A3528]/70 px-2 py-1 font-pixel text-[10px] sm:text-xs"
                    >
                      <span className="text-[#EFE4CE]/90 truncate">{req.label[lang]}</span>
                      <span
                        className={`font-bold tabular-nums shrink-0 ${
                          ok ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                        }`}
                      >
                        {have}/{req.quantity}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={!selectedCanCook}
              onClick={() => onCookRecipe(snapshot.cookingSelectedIndex)}
              className={`w-full py-2.5 px-3 flex items-center justify-center gap-2 font-pixel text-xs ${
                selectedCanCook
                  ? 'parchment-cta cursor-pointer'
                  : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
              }`}
            >
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
              <UtensilsCrossed className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {selectedLocked
                  ? lang === 'pt-BR'
                    ? 'Receita Bloqueada (Museu)'
                    : 'Locked Recipe (Museum)'
                  : selectedCanCook
                  ? lang === 'pt-BR'
                    ? 'Cozinhar Prato'
                    : 'Cook Dish'
                  : t.craftingMissingIngredients}
              </span>
            </button>
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#4A3528] pt-2 font-pixel text-[10px] sm:text-[11px] text-[#EFE4CE]/75">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
              <span>{lang === 'pt-BR' ? 'Cozinhar' : 'Cook'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
              <span>{t.cardsAlbumClose}</span>
            </span>
          </div>
          <span className="text-[#D9B45B]">
            {lang === 'pt-BR'
              ? 'Coma pela Mochila ou Hotbar para ativar os buffs!'
              : 'Eat from Backpack or Hotbar to activate buffs!'}
          </span>
        </div>
      </div>
    </div>
  );
}
