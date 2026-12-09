import { ArrowDownCircle, CheckCircle2, Lock, X } from 'lucide-react';
import { ELEVATOR_CHECKPOINTS } from '../game/mines';
import type { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';

interface ElevatorModalProps {
  unlockedFloors: number[];
  selectedIndex: number;
  currentFloor: number;
  isXbox: boolean;
  t: TranslationDictionary;
  onSelectIndex: (index: number) => void;
  onConfirmFloor: (floor: number) => void;
  onClose: () => void;
}

/**
 * Catacombs / Mines Elevator Modal (Floors 1, 5, and 10).
 * 100% navigable via Xbox D-Pad/LS + [A]/[B], Keyboard WASD/Arrows + Enter/Esc, or Mouse.
 */
export function ElevatorModal({
  unlockedFloors,
  selectedIndex,
  currentFloor,
  isXbox,
  t,
  onSelectIndex,
  onConfirmFloor,
  onClose,
}: ElevatorModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.elevatorModalTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/76 p-3"
    >
      <div className="parchment-frame w-full max-w-[min(92%,420px)] p-4 sm:p-5 flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#4A3528] pb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <ArrowDownCircle className="w-5 h-5 text-[#D9B45B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-base sm:text-lg leading-tight truncate">
                {t.elevatorModalTitle}
              </h2>
              <p className="font-ui text-xs text-[#EFE4CE]/75 leading-snug mt-0.5">
                {t.elevatorModalSubtitle}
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
        <div className="flex flex-col gap-2">
          {ELEVATOR_CHECKPOINTS.map((floor, idx) => {
            const isUnlocked = unlockedFloors.includes(floor);
            const isFocused = selectedIndex === idx;
            const isCurrent = currentFloor === floor;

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
                className={`w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                  !isUnlocked
                    ? 'bg-[#191513] border border-[#4A3528]/65 text-[#EFE4CE]/40 cursor-not-allowed'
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
                  ) : (
                    <Lock className="w-4 h-4 shrink-0 text-[#EFE4CE]/35" aria-hidden="true" />
                  )}

                  <div className="min-w-0">
                    <div className="font-gothic font-bold text-sm sm:text-base text-[#EFE4CE] leading-none">
                      {t.elevatorFloorLabel} {floor} / 5
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 font-pixel text-[10px] sm:text-xs border whitespace-nowrap ${
                    isUnlocked
                      ? isCurrent
                        ? 'bg-[#1B3025] border-[#3FE0A0] text-[#3FE0A0]'
                        : 'bg-[#352B25] border-[#D9B45B]/80 text-[#D9B45B]'
                      : 'bg-[#1E1917] border-[#4A3528] text-[#EFE4CE]/45'
                  }`}
                >
                  {isUnlocked ? t.elevatorUnlockedTag : t.elevatorLockedTag}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer Prompts */}
        <div className="pt-2 border-t border-[#4A3528] flex items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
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
