import { Coins, Package, RotateCcw, Sparkles, X } from 'lucide-react';
import { GameSnapshot } from '../game/config';
import { HOTBAR_SIZE, ITEM_CATALOG, ItemId } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';

interface ShippingBoxModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onShipSlot: (slotIndex: number, qty: number) => void;
  onUnshipItem: (itemId: ItemId, qty: number) => void;
  onClose: () => void;
}

/**
 * Interactive Farm Shipping Box Modal (strictly inside 90% Title-Safe Area).
 * Displays all sellable items in the player's inventory (1 / 5 / All),
 * unit prices, queued shipment list, and total Gold paid out upon sleeping.
 */
export function ShippingBoxModal({
  snapshot,
  t,
  onShipSlot,
  onUnshipItem,
  onClose,
}: ShippingBoxModalProps) {
  const lang = snapshot.language;
  const isXbox = snapshot.activeInput === 'gamepad';

  const sellableSlots = snapshot.inventorySlots.filter((slot) => {
    if (!slot.id || slot.kind === 'tool') return false;
    const def = ITEM_CATALOG[slot.id];
    return Boolean(def && def.sellPrice !== null && def.sellPrice > 0);
  });

  // Bonus multiplier from Farmhouse Nv.3 / Village Shops Nv.3 / Card 02
  const bonusMult =
    (snapshot.card02BonusActive ? 1.2 : 1) *
    ((snapshot.buildingLevels.house ?? 1) >= 3 ? 1.15 : 1) *
    ((snapshot.buildingLevels.village_shops ?? 1) >= 3 ? 1.1 : 1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Caixa de Embarque da Fazenda' : 'Farm Shipping Box'}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/82 p-2 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(97%,800px)] max-h-full p-3 sm:p-4 flex flex-col gap-3 overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 bg-[#2C2017] border-2 border-[#D9B45B] flex items-center justify-center shrink-0">
              <Package className="w-5 h-5 text-[#E8A849]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-lg leading-tight truncate">
                {lang === 'pt-BR'
                  ? 'Caixa de Embarque — Selecionar Itens para Vender'
                  : 'Shipping Box — Select Items to Sell'}
              </h2>
              <p className="font-ui text-[#EFE4CE]/75 text-[10px] sm:text-xs truncate">
                {lang === 'pt-BR'
                  ? 'Escolha exatamente quais itens e quantidades (1, 5 ou Tudo) enviar. O Ouro entra ao dormir!'
                  : 'Pick exact items and quantities (1, 5, or All) to ship. Gold is paid out when you sleep!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-[#182921] border border-[#3FE0A0]/80 px-2.5 py-1 flex items-center gap-1.5 font-pixel text-xs sm:text-sm">
              <Coins className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
              <span className="text-[#EFE4CE]/75 text-[10px]">
                {lang === 'pt-BR' ? 'Ao Dormir:' : 'At Sleep:'}
              </span>
              <span className="text-[#3FE0A0] font-bold tabular-nums">
                +{snapshot.shippedGoldToday}g
              </span>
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

        {/* Main 2-column content */}
        <div className="grid grid-cols-1 md:grid-cols-[1.4fr_0.95fr] gap-3 min-h-0 flex-1 overflow-hidden">
          {/* Left: Sellable Inventory Grid */}
          <div className="flex flex-col gap-1.5 min-h-0 overflow-y-auto pr-1">
            <div className="flex items-center justify-between font-pixel text-[10px] text-[#D9B45B] uppercase tracking-wider">
              <span>
                {lang === 'pt-BR'
                  ? `Itens da Mochila (${sellableSlots.length})`
                  : `Backpack Items (${sellableSlots.length})`}
              </span>
              {bonusMult > 1.01 && (
                <span className="inline-flex items-center gap-1 text-[#3FE0A0]">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  +{Math.round((bonusMult - 1) * 100)}%
                </span>
              )}
            </div>

            {sellableSlots.length === 0 ? (
              <div className="bg-[#1D1816] border border-[#4A3528] p-5 text-center font-ui text-xs text-[#EFE4CE]/65">
                {lang === 'pt-BR'
                  ? 'Nenhum item vendável na mochila no momento. Colha plantações, pesque, minere ou cozinhe!'
                  : 'No sellable items in your bag right now. Harvest crops, fish, mine, or cook dishes!'}
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {sellableSlots.map((slot) => {
                  const def = ITEM_CATALOG[slot.id!];
                  const qty = slot.quantity ?? 1;
                  const unitPrice = Math.max(1, Math.round((def.sellPrice ?? 1) * bonusMult));
                  const isHotbar = slot.index < HOTBAR_SIZE;

                  return (
                    <div
                      key={slot.index}
                      className="bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/75 px-2.5 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-9 h-9 bg-[#1B1715] border border-[#4A3528] flex items-center justify-center shrink-0 relative">
                          <HotbarItemIcon itemId={slot.id!} className="w-6 h-6 pixel-canvas" />
                          {isHotbar && (
                            <span className="absolute -top-1 -left-1 bg-[#D9B45B] text-[#1D1816] font-pixel text-[8px] font-bold px-1">
                              {slot.index + 1}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm truncate">
                            {def.names[lang]}
                          </div>
                          <div className="font-pixel text-[10px] text-[#EFE4CE]/75 flex items-center gap-2">
                            <span className="text-[#D9B45B] font-bold tabular-nums">
                              {unitPrice}g / un
                            </span>
                            <span>×{qty}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onShipSlot(slot.index, 1)}
                          className="parchment-button cursor-pointer px-2 py-1 font-pixel text-[10px] text-[#EFE4CE] hover:text-[#D9B45B]"
                        >
                          +1
                        </button>
                        {qty >= 5 && (
                          <button
                            type="button"
                            onClick={() => onShipSlot(slot.index, 5)}
                            className="parchment-button cursor-pointer px-2 py-1 font-pixel text-[10px] text-[#EFE4CE] hover:text-[#D9B45B]"
                          >
                            +5
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onShipSlot(slot.index, qty)}
                          className="parchment-cta cursor-pointer px-2 py-1 font-pixel text-[10px]"
                        >
                          {lang === 'pt-BR' ? 'Tudo' : 'All'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Today's Queued Shipment Manifest */}
          <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col justify-between gap-2 min-h-0">
            <div className="flex flex-col gap-2 min-h-0 flex-1 overflow-y-auto">
              <div className="font-pixel text-[10px] text-[#3FE0A0] uppercase tracking-wider border-b border-[#4A3528] pb-1">
                {lang === 'pt-BR' ? 'Na Caixa Hoje' : "Inside Today's Box"}
              </div>

              {snapshot.shippedItemsToday.length === 0 ? (
                <p className="font-ui text-xs text-[#EFE4CE]/60 py-4 text-center">
                  {lang === 'pt-BR'
                    ? 'A caixa está vazia. Clique em +1, +5 ou Tudo para embarcar.'
                    : 'The box is empty. Click +1, +5, or All to ship items.'}
                </p>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {snapshot.shippedItemsToday.map((entry) => {
                    const def = ITEM_CATALOG[entry.itemId];
                    const subtotal = entry.quantity * entry.unitPrice;
                    return (
                      <div
                        key={entry.itemId}
                        className="bg-[#241E1C] border border-[#4A3528] px-2 py-1.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <HotbarItemIcon
                            itemId={entry.itemId}
                            className="w-5 h-5 pixel-canvas shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-pixel text-[10px] text-[#EFE4CE] truncate">
                              {def?.names[lang] ?? entry.itemId} ×{entry.quantity}
                            </div>
                            <div className="font-pixel text-[9px] text-[#D9B45B] tabular-nums">
                              +{subtotal}g ({entry.unitPrice}g/un)
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onUnshipItem(entry.itemId, 1)}
                          title={lang === 'pt-BR' ? 'Retirar 1 da caixa' : 'Remove 1 from box'}
                          className="parchment-button cursor-pointer p-1 text-[#EFE4CE]/80 hover:text-[#E87A7A]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-[#4A3528] pt-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between font-pixel text-xs">
                <span className="text-[#EFE4CE]/80">
                  {lang === 'pt-BR' ? 'Total ao Dormir:' : 'Total on Sleep:'}
                </span>
                <span className="text-[#3FE0A0] font-bold text-sm tabular-nums">
                  +{snapshot.shippedGoldToday} {t.goldLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="parchment-cta cursor-pointer w-full py-2 font-pixel text-xs flex items-center justify-center gap-2"
              >
                <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
                <span>{lang === 'pt-BR' ? 'Confirmar Embarque' : 'Confirm Shipment'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
