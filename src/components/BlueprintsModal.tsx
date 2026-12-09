import { CheckCircle2, Coins, Hammer, Lock, Sparkles, Wrench, X } from 'lucide-react';
import { useState } from 'react';
import { FARM_BLUEPRINTS_CATALOG, FarmBlueprintId } from '../data/blueprints';
import { GameSnapshot } from '../game/config';
import { ITEM_CATALOG, ItemId } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';

interface BlueprintsModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onBuild: (blueprintId: FarmBlueprintId) => void;
  onClose: () => void;
}

/**
 * Engineer Marcos's Construction Blueprints Modal (strictly inside 90% Title-Safe Area).
 * Allows players to build Coop, Barn/Stable, Stone Well & Silo, House Expansion, and River Shipyard.
 */
export function BlueprintsModal({
  snapshot,
  t,
  onBuild,
  onClose,
}: BlueprintsModalProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const lang = snapshot.language;
  const isXbox = snapshot.activeInput === 'gamepad';

  const countOwned = (itemId: ItemId): number => {
    let total = 0;
    for (const slot of snapshot.inventorySlots) {
      if (slot.id === itemId && slot.quantity !== null) {
        total += slot.quantity;
      }
    }
    return total;
  };

  const focused = FARM_BLUEPRINTS_CATALOG[selectedIndex] ?? FARM_BLUEPRINTS_CATALOG[0];
  const isBuilt = (id: FarmBlueprintId): boolean => snapshot.builtBlueprints.includes(id);

  const canAffordBlueprint = (bp: (typeof FARM_BLUEPRINTS_CATALOG)[number]): boolean => {
    if (isBuilt(bp.id)) return false;
    if (snapshot.gold < bp.costGold) return false;
    for (const mat of bp.materials) {
      if (countOwned(mat.itemId) < mat.quantity) return false;
    }
    return true;
  };

  const focusedBuilt = isBuilt(focused.id);
  const focusedCanBuild = canAffordBlueprint(focused);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Plantas de Construção — Engenheiro Marcos' : 'Construction Blueprints — Engineer Marcos'}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/80 p-2 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(96%,780px)] max-h-full p-3 sm:p-4 flex flex-col gap-3 overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <PortraitView
              speakerId="marcos"
              expression="happy"
              imageUrl={snapshot.npcPortraitUrls.marcos}
              alt={t.npcMarcosName}
              sizeClass="w-11 h-11 sm:w-12 sm:h-12"
            />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.92rem,1.6vw,1.25rem)] leading-tight truncate">
                {lang === 'pt-BR'
                  ? 'Oficina do Engenheiro — Plantas de Construção'
                  : "Engineer's Workshop — Construction Blueprints"}
              </h2>
              <p className="font-ui text-[#EFE4CE]/75 text-[clamp(0.58rem,0.9vw,0.74rem)] truncate">
                {lang === 'pt-BR'
                  ? 'Traga ouro, madeira, pedra e minérios para expandir a Fazenda Raiz-Funda.'
                  : 'Bring gold, wood, stone, and ores to construct new buildings on Deep-Root Farm.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-[#1D1816] border border-[#D9B45B]/75 px-2.5 py-1 flex items-center gap-1.5 font-pixel text-xs sm:text-sm">
              <Coins className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
              <span className="text-[#D9B45B] font-bold tabular-nums">{snapshot.gold}</span>
              <span className="text-[#EFE4CE]/70 text-[10px] sm:text-xs">{t.goldLabel}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.promptBack}
              className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Blueprint Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
          {/* Left: Blueprint Catalog */}
          <div className="flex flex-col gap-1.5">
            {FARM_BLUEPRINTS_CATALOG.map((bp, idx) => {
              const built = isBuilt(bp.id);
              const affordable = canAffordBlueprint(bp);
              const isSelected = idx === selectedIndex;

              return (
                <button
                  key={bp.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => setSelectedIndex(idx)}
                  className={`cursor-pointer w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.28)]'
                      : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 shrink-0 flex items-center justify-center border ${
                        built
                          ? 'bg-[#173025] border-[#3FE0A0] text-[#3FE0A0]'
                          : 'bg-[#1A293B] border-[#6EA8DC]/70 text-[#9BD4FF]'
                      }`}
                    >
                      {built ? (
                        <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Wrench className="w-4 h-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                        {bp.names[lang]}
                      </div>
                      <div className="font-pixel text-[10px] text-[#3FE0A0]/90 truncate mt-0.5">
                        {bp.benefitLabels[lang]}
                      </div>
                    </div>
                  </div>

                  {built ? (
                    <span className="px-2 py-0.5 bg-[#173025] border border-[#3FE0A0] font-pixel text-[10px] text-[#3FE0A0] whitespace-nowrap">
                      {lang === 'pt-BR' ? 'CONSTRUÍDO' : 'BUILT'}
                    </span>
                  ) : (
                    <span
                      className={`font-pixel font-bold text-xs tabular-nums whitespace-nowrap ${
                        affordable ? 'text-[#D9B45B]' : 'text-[#E87A7A]'
                      }`}
                    >
                      {bp.costGold} {t.goldLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Blueprint Inspection & Materials Checklist */}
          <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-11 h-11 shrink-0 bg-[#1A293B] border border-[#D9B45B]/80 flex items-center justify-center">
                  <Hammer className="w-5 h-5 text-[#9BD4FF]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="font-pixel text-[10px] text-[#9BD4FF] uppercase tracking-wider">
                    {lang === 'pt-BR' ? 'Planta Oficial' : 'Official Blueprint'}
                  </div>
                  <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                    {focused.names[lang]}
                  </h3>
                </div>
              </div>

              <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                {focused.descriptions[lang]}
              </p>

              <div className="bg-[#182921] border border-[#3FE0A0]/45 px-2.5 py-1.5 flex items-center gap-1.5 font-pixel text-[10px] sm:text-xs text-[#3FE0A0]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{focused.benefitLabels[lang]}</span>
              </div>

              {/* Materials & Gold Checklist */}
              <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1.5 font-pixel text-[11px]">
                <div className="text-[#D9B45B] text-[10px] uppercase">
                  {lang === 'pt-BR' ? 'Materiais Necessários' : 'Required Materials'}
                </div>

                <div className="flex items-center justify-between bg-[#241E1C] border border-[#4A3528] px-2 py-1">
                  <span className="inline-flex items-center gap-1.5 text-[#EFE4CE]/85">
                    <Coins className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
                    <span>{t.goldLabel}</span>
                  </span>
                  <span
                    className={`font-bold tabular-nums ${
                      snapshot.gold >= focused.costGold ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                    }`}
                  >
                    {snapshot.gold} / {focused.costGold}
                  </span>
                </div>

                {focused.materials.map((mat) => {
                  const def = ITEM_CATALOG[mat.itemId];
                  const owned = countOwned(mat.itemId);
                  const ok = owned >= mat.quantity;
                  return (
                    <div
                      key={mat.itemId}
                      className="flex items-center justify-between bg-[#241E1C] border border-[#4A3528] px-2 py-1"
                    >
                      <span className="inline-flex items-center gap-1.5 text-[#EFE4CE]/85 min-w-0">
                        <HotbarItemIcon
                          itemId={mat.itemId}
                          className="w-4 h-4 pixel-canvas shrink-0"
                        />
                        <span className="truncate">{def.names[lang]}</span>
                      </span>
                      <span
                        className={`font-bold tabular-nums whitespace-nowrap ${
                          ok ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                        }`}
                      >
                        {owned} / {mat.quantity}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={!focusedCanBuild}
              onClick={() => onBuild(focused.id)}
              className={`w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap ${
                focusedCanBuild
                  ? 'parchment-cta cursor-pointer'
                  : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
              }`}
            >
              {focusedBuilt ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#3FE0A0]" aria-hidden="true" />
                  <span className="text-[#3FE0A0]">
                    {lang === 'pt-BR' ? 'Já Construído na Fazenda' : 'Already Built on Farm'}
                  </span>
                </>
              ) : focusedCanBuild ? (
                <>
                  <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                  <span>
                    {lang === 'pt-BR' ? 'Encomendar Construção' : 'Order Construction'}
                  </span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'pt-BR' ? 'Recursos Insuficientes' : 'Insufficient Resources'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <span className="text-[#EFE4CE]/70">
            {lang === 'pt-BR'
              ? `Construções concluídas: ${snapshot.builtBlueprints.length}/${FARM_BLUEPRINTS_CATALOG.length}`
              : `Completed builds: ${snapshot.builtBlueprints.length}/${FARM_BLUEPRINTS_CATALOG.length}`}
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
