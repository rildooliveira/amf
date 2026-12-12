import { Archive, ArrowLeftRight, Backpack, X } from 'lucide-react';
import { ChestPaneFocus, InventorySlotSnapshot, Language } from '../game/config';
import { ITEM_CATALOG } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';

interface HouseChestModalProps {
  bagSlots: InventorySlotSnapshot[];
  chestSlots: InventorySlotSnapshot[];
  focusPane: ChestPaneFocus;
  bagSelectedIndex: number;
  chestSelectedIndex: number;
  language: Language;
  isXbox: boolean;
  t: TranslationDictionary;
  onClose: () => void;
  onSelectPane: (pane: ChestPaneFocus) => void;
  onSelectBagSlot: (index: number) => void;
  onSelectChestSlot: (index: number) => void;
  onTransferFromBag: (index: number) => void;
  onTransferFromChest: (index: number) => void;
}

/**
 * Gamepad-First 36-Slot Farmhouse Storage Chest Modal (strictly inside 90% Title-Safe Area).
 * Allows seamless bidirectional transfer between Backpack and 36-slot House Chest.
 */
export function HouseChestModal({
  bagSlots,
  chestSlots,
  focusPane,
  bagSelectedIndex,
  chestSelectedIndex,
  language,
  isXbox,
  t,
  onClose,
  onSelectPane,
  onSelectBagSlot,
  onSelectChestSlot,
  onTransferFromBag,
  onTransferFromChest,
}: HouseChestModalProps) {
  const activeSlot =
    focusPane === 'bag'
      ? bagSlots[bagSelectedIndex] ?? bagSlots[0]
      : chestSlots[chestSelectedIndex] ?? chestSlots[0];
  const activeDef = activeSlot?.id ? ITEM_CATALOG[activeSlot.id] : null;
  const usedChestCount = chestSlots.filter((s) => s.id !== null).length;
  const usedBagCount = bagSlots.filter((s) => s.id !== null).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.houseChestTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/76 p-1.5 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,820px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Archive className="w-4 h-4 sm:w-5 sm:h-5 text-[#D9B45B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.9rem,1.55vw,1.2rem)] leading-tight truncate">
                {t.houseChestTitle}
              </h2>
              <p className="font-ui text-[#EFE4CE]/75 text-[clamp(0.56rem,0.88vw,0.72rem)] truncate">
                {t.houseChestSubtitle}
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

        {/* Two-Pane Grid: Bag (Left) + 36-Slot Chest (Right) */}
        <div className="grid grid-cols-1 md:grid-cols-[0.95fr_1.3fr] gap-2.5 flex-1 min-h-0 overflow-hidden">
          {/* Bag Pane */}
          <section
            onClick={() => onSelectPane('bag')}
            className={`p-2 flex flex-col gap-1.5 min-h-0 overflow-y-auto transition-colors ${
              focusPane === 'bag'
                ? 'bg-[#2C231E] border-2 border-[#D9B45B]'
                : 'bg-[#1D1816] border border-[#4A3528]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-pixel text-[11px] text-[#D9B45B]">
                <Backpack className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.houseChestBagHeading}</span>
              </span>
              <span className="font-pixel text-[10px] text-[#EFE4CE]/70 tabular-nums">
                {usedBagCount}/{bagSlots.length}
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1">
              {bagSlots.map((slot) => {
                const isSelected = focusPane === 'bag' && bagSelectedIndex === slot.index;
                return (
                  <button
                    key={slot.index}
                    type="button"
                    onMouseEnter={() => {
                      onSelectPane('bag');
                      onSelectBagSlot(slot.index);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPane('bag');
                      onSelectBagSlot(slot.index);
                      if (slot.id && (slot.kind === 'tool' || (slot.quantity ?? 0) >= 1)) {
                        onTransferFromBag(slot.index);
                      }
                    }}
                    className={`relative cursor-pointer aspect-square flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#3A2E26] border-2 border-[#D9B45B] shadow-[inset_0_0_8px_rgba(217,180,91,0.3)]'
                        : 'bg-[#241E1C] border border-[#4A3528] hover:border-[#D9B45B]/60'
                    }`}
                  >
                    {slot.id && (slot.kind === 'tool' || (slot.quantity ?? 0) >= 1) ? (
                      <HotbarItemIcon itemId={slot.id} className="w-6 h-6 pixel-canvas" />
                    ) : (
                      <span className="font-pixel text-[9px] text-[#EFE4CE]/20">·</span>
                    )}
                    {slot.quantity !== null && slot.quantity >= 1 && (
                      <span className="absolute bottom-0.5 right-0.5 font-num text-[10px] font-bold text-[#EFE4CE] drop-shadow-[0_1px_1px_#1B2A38] tabular-nums">
                        {slot.quantity}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 36-Slot Chest Pane */}
          <section
            onClick={() => onSelectPane('chest')}
            className={`p-2 flex flex-col gap-1.5 min-h-0 overflow-y-auto transition-colors ${
              focusPane === 'chest'
                ? 'bg-[#2C231E] border-2 border-[#3FE0A0]'
                : 'bg-[#1D1816] border border-[#4A3528]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-pixel text-[11px] text-[#3FE0A0]">
                <Archive className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.houseChestBoxHeading}</span>
              </span>
              <span className="font-pixel text-[10px] text-[#EFE4CE]/70 tabular-nums">
                {usedChestCount}/36
              </span>
            </div>

            <div className="grid grid-cols-6 gap-1">
              {chestSlots.map((slot) => {
                const isSelected = focusPane === 'chest' && chestSelectedIndex === slot.index;
                return (
                  <button
                    key={slot.index}
                    type="button"
                    onMouseEnter={() => {
                      onSelectPane('chest');
                      onSelectChestSlot(slot.index);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectPane('chest');
                      onSelectChestSlot(slot.index);
                      if (slot.id && (slot.kind === 'tool' || (slot.quantity ?? 0) >= 1)) {
                        onTransferFromChest(slot.index);
                      }
                    }}
                    className={`relative cursor-pointer aspect-square flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#1E3328] border-2 border-[#3FE0A0] shadow-[inset_0_0_8px_rgba(63,224,160,0.3)]'
                        : 'bg-[#241E1C] border border-[#4A3528] hover:border-[#3FE0A0]/60'
                    }`}
                  >
                    {slot.id && (slot.kind === 'tool' || (slot.quantity ?? 0) >= 1) ? (
                      <HotbarItemIcon itemId={slot.id} className="w-6 h-6 pixel-canvas" />
                    ) : (
                      <span className="font-pixel text-[9px] text-[#EFE4CE]/20">·</span>
                    )}
                    {slot.quantity !== null && slot.quantity >= 1 && (
                      <span className="absolute bottom-0.5 right-0.5 font-num text-[10px] font-bold text-[#EFE4CE] drop-shadow-[0_1px_1px_#1B2A38] tabular-nums">
                        {slot.quantity}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Selected Item Detail Bar */}
        <div className="bg-[#1D1816] border border-[#4A3528] px-3 py-1.5 flex items-center justify-between gap-2 min-h-[42px]">
          {activeDef ? (
            <div className="flex items-center gap-2 min-w-0">
              <HotbarItemIcon itemId={activeDef.id} className="w-6 h-6 pixel-canvas shrink-0" />
              <div className="min-w-0">
                <div className="font-gothic font-bold text-xs text-[#D9B45B] truncate">
                  {activeDef.names[language]}
                  {activeSlot.quantity !== null ? ` ×${activeSlot.quantity}` : ''}
                </div>
                <div className="font-ui text-[10px] text-[#EFE4CE]/75 truncate">
                  {activeDef.descriptions[language]}
                </div>
              </div>
            </div>
          ) : (
            <span className="font-pixel text-[11px] text-[#EFE4CE]/55">{t.inventoryEmptySlot}</span>
          )}

          {activeDef && (
            <button
              type="button"
              onClick={() => {
                if (focusPane === 'bag') onTransferFromBag(bagSelectedIndex);
                else onTransferFromChest(chestSelectedIndex);
              }}
              className="parchment-cta cursor-pointer px-2.5 py-1 font-pixel text-[10px] sm:text-xs inline-flex items-center gap-1 shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.houseChestTransferAction}</span>
            </button>
          )}
        </div>

        {/* Footer Prompts */}
        <div className="pt-1.5 border-t border-[#4A3528] flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
              <span>{t.houseChestTransferAction}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="LBRB" keyboardKey="Tab" />
              <span>{t.houseChestSwitchPane}</span>
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.promptBack}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
