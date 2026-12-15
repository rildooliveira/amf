import {
  CheckCircle2,
  Clock,
  Coins,
  Hammer,
  Lock,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  BUILDING_UPGRADE_CATALOG,
  getNextBuildingUpgradeTier,
} from '../data/blueprints';
import { BuildingUpgradeId, GameSnapshot } from '../game/config';
import { ITEM_CATALOG, ItemId } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';

interface BlueprintsModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onOrderUpgrade: (structureId: BuildingUpgradeId) => void;
  onClose: () => void;
}

/**
 * Engineer Marcos's Evolutionary Construction & Renovation Workshop Modal.
 * Supports Nv. 1 -> Nv. 2 -> Nv. 3 upgrades across Farm & Village buildings
 * with a strict 1-build-per-day Construction Queue!
 */
export function BlueprintsModal({
  snapshot,
  t,
  onOrderUpgrade,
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

  // Workshop Lv.2/Lv.3 reduces construction Gold cost!
  const workshopLv = snapshot.buildingLevels.workshop ?? 1;
  const goldDiscountMult = workshopLv >= 3 ? 0.75 : workshopLv >= 2 ? 0.85 : 1;

  const getEffectiveLevel = (structureId: BuildingUpgradeId): number => {
    const current = snapshot.buildingLevels[structureId] ?? 0;
    const queuedMax = snapshot.constructionQueue
      .filter((q) => q.structureId === structureId)
      .reduce((max, q) => Math.max(max, q.targetLevel), current);
    return queuedMax;
  };

  const focusedLine =
    BUILDING_UPGRADE_CATALOG[selectedIndex] ?? BUILDING_UPGRADE_CATALOG[0];
  const focusedCurrentLv = snapshot.buildingLevels[focusedLine.id] ?? 0;
  const focusedEffectiveLv = getEffectiveLevel(focusedLine.id);
  const focusedNextTier = getNextBuildingUpgradeTier(
    focusedLine.id,
    focusedEffectiveLv
  );
  const focusedDiscountedGold = focusedNextTier
    ? Math.round(focusedNextTier.costGold * goldDiscountMult)
    : 0;

  const canAffordNext = (structureId: BuildingUpgradeId): boolean => {
    const effLv = getEffectiveLevel(structureId);
    const tier = getNextBuildingUpgradeTier(structureId, effLv);
    if (!tier) return false;
    const goldNeeded = Math.round(tier.costGold * goldDiscountMult);
    if (snapshot.gold < goldNeeded) return false;
    for (const mat of tier.materials) {
      if (countOwned(mat.itemId) < mat.quantity) return false;
    }
    return true;
  };

  const focusedCanOrder = canAffordNext(focusedLine.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === 'pt-BR'
          ? 'Oficina do Engenheiro Marcos — Reformas & Fila de Obras'
          : "Engineer Marcos's Workshop — Upgrades & Construction Queue"
      }
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/82 p-2 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(97%,840px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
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
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.9rem,1.5vw,1.22rem)] leading-tight truncate">
                {lang === 'pt-BR'
                  ? 'Oficina do Engenheiro Marcos — Reformas (Nv. 1 → Nv. 3)'
                  : "Engineer Marcos's Workshop — Upgrades (Lv. 1 → Lv. 3)"}
              </h2>
              <p className="font-ui text-[#EFE4CE]/75 text-[clamp(0.58rem,0.88vw,0.72rem)] truncate">
                {lang === 'pt-BR'
                  ? 'Marcos conclui 1 obra por manhã. Encomendas extras entram na Fila de Espera automaticamente!'
                  : 'Marcos finishes 1 project each morning. Extra orders join the Construction Queue automatically!'}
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

        {/* Active Construction Queue Banner (1 per morning at 06:00) */}
        {snapshot.constructionQueue.length > 0 && (
          <div className="bg-[#182921] border border-[#3FE0A0]/65 px-3 py-2 flex flex-wrap items-center gap-2 font-pixel text-[10px]">
            <span className="inline-flex items-center gap-1.5 text-[#3FE0A0] font-bold">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {lang === 'pt-BR'
                ? `Obra em andamento: ${snapshot.constructionQueue[0].names[lang]} — conclusão amanhã às 06:00`
                : `In progress: ${snapshot.constructionQueue[0].names[lang]} — ready tomorrow at 06:00`}
            </span>
            {snapshot.constructionQueue.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 w-full pt-1 border-t border-[#3FE0A0]/25">
                {snapshot.constructionQueue.slice(1).map((order, qIdx) => (
                  <span
                    key={order.id}
                    className="bg-[#241E1C] border border-[#D9B45B]/60 px-2 py-0.5 text-[#EFE4CE]"
                  >
                    #{qIdx + 2} {order.names[lang]}{' '}
                    <span className="text-[#D9B45B]">
                      ({lang === 'pt-BR' ? `em ${qIdx + 2} dias às 06:00` : `in ${qIdx + 2}d at 06:00`})
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-hidden">
          {/* Left: 7 Evolutionary Structures */}
          <div className="flex flex-col gap-1.5 overflow-y-auto pr-1">
            {BUILDING_UPGRADE_CATALOG.map((line, idx) => {
              const curLv = snapshot.buildingLevels[line.id] ?? 0;
              const effLv = getEffectiveLevel(line.id);
              const nextTier = getNextBuildingUpgradeTier(line.id, effLv);
              const queuedCount = snapshot.constructionQueue.filter(
                (q) => q.structureId === line.id
              ).length;
              const isMax = !nextTier;
              const affordable = canAffordNext(line.id);
              const isSelected = idx === selectedIndex;

              return (
                <button
                  key={line.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => setSelectedIndex(idx)}
                  className={`cursor-pointer w-full px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.28)]'
                      : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 shrink-0 flex items-center justify-center border ${
                        isMax
                          ? 'bg-[#173025] border-[#3FE0A0] text-[#3FE0A0]'
                          : 'bg-[#1A293B] border-[#6EA8DC]/70 text-[#9BD4FF]'
                      }`}
                    >
                      {isMax ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Wrench className="w-4 h-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate flex items-center gap-1.5">
                        <span className="truncate">{line.names[lang]}</span>
                        <span className="font-pixel text-[9px] px-1.5 py-0.5 bg-[#1D1816] border border-[#D9B45B]/60 text-[#D9B45B] shrink-0">
                          Nv.{curLv}/3
                        </span>
                      </div>
                      <div className="font-pixel text-[9px] text-[#3FE0A0]/90 truncate mt-0.5">
                        {queuedCount > 0
                          ? lang === 'pt-BR'
                            ? `Na fila de obras (+${queuedCount})`
                            : `In build queue (+${queuedCount})`
                          : nextTier
                          ? nextTier.names[lang]
                          : lang === 'pt-BR'
                          ? 'Reforma Máxima Concluída'
                          : 'Max Level Reached'}
                      </div>
                    </div>
                  </div>

                  {isMax ? (
                    <span className="px-2 py-0.5 bg-[#173025] border border-[#3FE0A0] font-pixel text-[9px] text-[#3FE0A0] whitespace-nowrap">
                      MAX
                    </span>
                  ) : (
                    <span
                      className={`font-pixel font-bold text-xs tabular-nums whitespace-nowrap ${
                        affordable ? 'text-[#D9B45B]' : 'text-[#E87A7A]'
                      }`}
                    >
                      {Math.round(nextTier.costGold * goldDiscountMult)}g
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Focused Structure Upgrade Details */}
          <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col justify-between gap-2.5 overflow-y-auto">
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-2.5">
                <div className="w-10 h-10 shrink-0 bg-[#1A293B] border border-[#D9B45B]/80 flex items-center justify-center">
                  <Hammer className="w-5 h-5 text-[#9BD4FF]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="font-pixel text-[9px] text-[#9BD4FF] uppercase tracking-wider">
                    {lang === 'pt-BR'
                      ? `Nível Atual: Nv.${focusedCurrentLv} / 3`
                      : `Current Level: Lv.${focusedCurrentLv} / 3`}
                  </div>
                  <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                    {focusedNextTier ? focusedNextTier.names[lang] : focusedLine.names[lang]}
                  </h3>
                </div>
              </div>

              {focusedNextTier ? (
                <>
                  <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                    {focusedNextTier.descriptions[lang]}
                  </p>

                  <div className="bg-[#182921] border border-[#3FE0A0]/45 px-2.5 py-1.5 flex items-center gap-1.5 font-pixel text-[10px] text-[#3FE0A0]">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{focusedNextTier.benefitLabels[lang]}</span>
                  </div>

                  {/* Cost Checklist */}
                  <div className="pt-1.5 border-t border-[#4A3528]/80 flex flex-col gap-1 font-pixel text-[11px]">
                    <div className="flex items-center justify-between text-[#D9B45B] text-[10px] uppercase">
                      <span>{lang === 'pt-BR' ? 'Materiais & Ouro' : 'Materials & Gold'}</span>
                      {goldDiscountMult < 1 && (
                        <span className="text-[#3FE0A0]">
                          -{Math.round((1 - goldDiscountMult) * 100)}% Oficina
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between bg-[#241E1C] border border-[#4A3528] px-2 py-1">
                      <span className="inline-flex items-center gap-1.5 text-[#EFE4CE]/85">
                        <Coins className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
                        <span>{t.goldLabel}</span>
                      </span>
                      <span
                        className={`font-bold tabular-nums ${
                          snapshot.gold >= focusedDiscountedGold
                            ? 'text-[#3FE0A0]'
                            : 'text-[#E87A7A]'
                        }`}
                      >
                        {snapshot.gold} / {focusedDiscountedGold}
                      </span>
                    </div>

                    {focusedNextTier.materials.map((mat) => {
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
                </>
              ) : (
                <div className="bg-[#173025] border border-[#3FE0A0]/60 p-3 text-center font-ui text-xs text-[#3FE0A0]">
                  {lang === 'pt-BR'
                    ? 'Esta estrutura já atingiu ou está na fila para o nível máximo (Nv. 3)!'
                    : 'This structure has reached or queued its maximum level (Lv. 3)!'}
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!focusedCanOrder}
              onClick={() => onOrderUpgrade(focusedLine.id)}
              className={`w-full py-2 px-3 min-h-[38px] flex items-center justify-center gap-2 font-pixel text-xs whitespace-nowrap ${
                focusedCanOrder
                  ? 'parchment-cta cursor-pointer'
                  : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
              }`}
            >
              {!focusedNextTier ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#3FE0A0]" aria-hidden="true" />
                  <span className="text-[#3FE0A0]">
                    {lang === 'pt-BR' ? 'Nível Máximo (Nv. 3)' : 'Max Level (Lv. 3)'}
                  </span>
                </>
              ) : focusedCanOrder ? (
                <>
                  <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                  <span>
                    {snapshot.constructionQueue.length > 0
                      ? lang === 'pt-BR'
                        ? `Adicionar à Fila (#${snapshot.constructionQueue.length + 1})`
                        : `Add to Build Queue (#${snapshot.constructionQueue.length + 1})`
                      : lang === 'pt-BR'
                      ? 'Encomendar Obra (Conclui Amanhã)'
                      : 'Order Build (Ready Tomorrow)'}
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
        <div className="pt-1.5 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] text-[#EFE4CE]/80">
          <span>
            {lang === 'pt-BR'
              ? 'Dica: Minere Blocos de Mármore e Carvão na Pedreira ao norte para reformas Nv. 3!'
              : 'Tip: Mine Marble Blocks & Coal in the northern Quarry for Lv. 3 upgrades!'}
          </span>
          <span className="inline-flex items-center gap-1 shrink-0">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
