import { ArrowDownCircle, CheckCircle2, Lock, Skull, Wrench, X } from 'lucide-react';
import type { Language } from '../game/config';
import {
  ELEVATOR_CHECKPOINTS,
  getBossEntryForFloor,
  getMineBiomeForFloor,
  isBossFloor,
  MINE_CONFIG,
} from '../game/mines';
import type { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';

interface ElevatorModalProps {
  unlockedFloors: number[];
  defeatedBossFloors: number[];
  repairedElevatorFloors: number[];
  selectedIndex: number;
  currentFloor: number;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onSelectIndex: (index: number) => void;
  onConfirmFloor: (floor: number) => void;
  onClose: () => void;
}

/**
 * Mines Elevator Modal (Floors 1–5 + Boss-gated Decade Stops 10, 20, and 30).
 * 100% navigable via Xbox D-Pad/LS + [A]/[B], Keyboard WASD/Arrows + Enter/Esc, or Mouse.
 */
export function ElevatorModal({
  unlockedFloors,
  defeatedBossFloors,
  repairedElevatorFloors,
  selectedIndex,
  currentFloor,
  language,
  isXbox,
  t,
  onSelectIndex,
  onConfirmFloor,
  onClose,
}: ElevatorModalProps) {
  const isPt = language === 'pt-BR';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.elevatorModalTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/76 p-3"
    >
      <div className="parchment-frame w-full max-w-[min(94%,490px)] max-h-[90%] p-4 sm:p-5 flex flex-col gap-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#4A3528] pb-2.5 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ArrowDownCircle className="w-5 h-5 text-[#D9B45B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-base sm:text-lg leading-tight truncate">
                {t.elevatorModalTitle} (1–{MINE_CONFIG.MAX_FLOOR})
              </h2>
              <p className="font-ui text-xs text-[#EFE4CE]/75 leading-snug mt-0.5">
                {isPt
                  ? 'Andares 10, 20 e 30 liberam viagem rápida após derrotar o Chefão e consertar o elevador.'
                  : 'Floors 10, 20 & 30 unlock fast travel after defeating each Boss and repairing its elevator.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.promptBack}
            className="parchment-button cursor-pointer p-1 text-[#EFE4CE] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Floor Checkpoint List */}
        <div className="flex flex-col gap-1.5 overflow-y-auto pr-1 min-h-0">
          {ELEVATOR_CHECKPOINTS.map((floor, idx) => {
            const bossStop = isBossFloor(floor);
            const bossEntry = getBossEntryForFloor(floor);
            const biome = getMineBiomeForFloor(floor);
            const isRepaired = repairedElevatorFloors.includes(floor);
            const isBossDefeated = defeatedBossFloors.includes(floor);
            const isUnlocked = bossStop ? isRepaired : unlockedFloors.includes(floor);
            const isFocused = selectedIndex === idx;
            const isCurrent = currentFloor === floor;

            const statusLabel = isUnlocked
              ? isCurrent
                ? isPt
                  ? 'Atual'
                  : 'Here'
                : bossStop
                ? isPt
                  ? 'Consertado'
                  : 'Repaired'
                : t.elevatorUnlockedTag
              : bossStop && isBossDefeated
              ? isPt
                ? `Conserte no Andar ${floor}`
                : `Repair on Floor ${floor}`
              : bossStop
              ? isPt
                ? 'Derrote o Chefão'
                : 'Defeat Boss'
              : t.elevatorLockedTag;

            return (
              <button
                key={floor}
                type="button"
                disabled={!isUnlocked}
                onMouseEnter={() => onSelectIndex(idx)}
                onClick={() => {
                  onSelectIndex(idx);
                  if (isUnlocked) onConfirmFloor(floor);
                }}
                className={`w-full px-3 py-2 flex items-center justify-between gap-2.5 text-left transition-colors ${
                  !isUnlocked
                    ? 'bg-[#191513] border border-[#4A3528]/65 text-[#EFE4CE]/45 cursor-not-allowed'
                    : isFocused
                    ? 'cursor-pointer bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.34)]'
                    : 'cursor-pointer bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isUnlocked ? (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        isCurrent ? 'text-[#3FE0A0]' : 'text-[#D9B45B]'
                      }`}
                      aria-hidden="true"
                    />
                  ) : bossStop && isBossDefeated ? (
                    <Wrench className="w-4 h-4 shrink-0 text-[#3FE0A0]" aria-hidden="true" />
                  ) : bossStop ? (
                    <Skull className="w-4 h-4 shrink-0 text-[#F97316]/80" aria-hidden="true" />
                  ) : (
                    <Lock className="w-4 h-4 shrink-0 text-[#EFE4CE]/35" aria-hidden="true" />
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-gothic font-bold text-sm text-[#EFE4CE] leading-none">
                        {t.elevatorFloorLabel} {floor} / {MINE_CONFIG.MAX_FLOOR}
                      </span>
                      <span
                        className="font-pixel text-[9px] px-1.5 py-0.5 border"
                        style={{
                          borderColor: `${biome.accentColor}80`,
                          color: biome.accentColor,
                          backgroundColor: `${biome.accentColor}16`,
                        }}
                      >
                        {biome.names[language]}
                      </span>
                    </div>
                    {bossEntry && (
                      <div className="font-ui text-[11px] text-[#EFE4CE]/65 leading-tight mt-0.5 truncate">
                        {isPt ? 'Chefão: ' : 'Boss: '}
                        {bossEntry.names[language]}
                      </div>
                    )}
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 font-pixel text-[10px] border whitespace-nowrap shrink-0 ${
                    isUnlocked
                      ? isCurrent
                        ? 'bg-[#1B3025] border-[#3FE0A0] text-[#3FE0A0]'
                        : 'bg-[#352B25] border-[#D9B45B]/80 text-[#D9B45B]'
                      : bossStop && isBossDefeated
                      ? 'bg-[#152A22] border-[#3FE0A0]/70 text-[#3FE0A0]'
                      : 'bg-[#1E1917] border-[#4A3528] text-[#EFE4CE]/50'
                  }`}
                >
                  {statusLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer Prompts */}
        <div className="pt-2 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
            <span>{t.dialogueChoose}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
