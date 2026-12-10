import { Award, CheckCircle2, Gift, Landmark, Sparkles, X } from 'lucide-react';
import { MUSEUM_DONATIONS_CATALOG, MUSEUM_MILESTONES } from '../data/museum';
import type { GameSnapshot } from '../game/config';
import { ITEM_CATALOG, type ItemId } from '../game/farming';
import type { TranslationDictionary } from '../game/i18n';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';

interface MuseumModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onDonateItem: (itemId: ItemId) => void;
  onClose: () => void;
}

/**
 * Phase 3C — Museu de Cinzaverde Donation & Exhibit Progress Modal (90% Title-Safe Area).
 */
export function MuseumModal({
  snapshot,
  t,
  onDonateItem,
  onClose,
}: MuseumModalProps) {
  const lang = snapshot.language;
  const isXbox = snapshot.activeInput === 'gamepad';
  const donatedSet = new Set(snapshot.museumDonatedIds);
  const donatedCount = donatedSet.size;
  const totalSlots = MUSEUM_DONATIONS_CATALOG.length;
  const pct = Math.round((donatedCount / totalSlots) * 100);

  const countOwned = (itemId: ItemId): number => {
    let total = 0;
    for (const slot of snapshot.inventorySlots) {
      if (slot.id === itemId && slot.quantity !== null) total += slot.quantity;
    }
    return total;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Museu de Cinzaverde' : 'Cinzaverde Museum'}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/78 p-2 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,780px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <Landmark className="w-5 h-5 text-[#D9B45B] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-lg leading-tight truncate">
                {lang === 'pt-BR'
                  ? 'Museu de Cinzaverde — Acervo & Doações'
                  : 'Cinzaverde Museum — Collection & Donations'}
              </h2>
              <p className="font-ui text-[#EFE4CE]/72 text-[10px] sm:text-xs truncate">
                {lang === 'pt-BR'
                  ? 'Doe relíquias, minérios e peixes raros para exibi-los nas vitrines e desbloquear recompensas.'
                  : 'Donate relics, ores, and rare fish to display them in glass vitrines and unlock rewards.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.cardsAlbumClose}
            className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Collection Progress Bar + 3 Milestone Badges */}
        <div className="bg-[#1D1816] border border-[#4A3528] p-2.5 flex flex-col gap-2 shrink-0">
          <div className="flex items-center justify-between gap-2 font-pixel text-xs">
            <span className="text-[#D9B45B] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {lang === 'pt-BR' ? 'Progresso do Acervo' : 'Collection Progress'}:{' '}
                {donatedCount}/{totalSlots}
              </span>
            </span>
            <span className="text-[#3FE0A0] font-bold tabular-nums">{pct}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#120F0E] border border-[#4A3528] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#D9B45B] to-[#3FE0A0] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {MUSEUM_MILESTONES.map((ms) => {
              const reached = donatedCount >= ms.count;
              return (
                <div
                  key={ms.count}
                  className={`px-2 py-1.5 border flex items-start gap-1.5 ${
                    reached
                      ? 'bg-[#193026] border-[#3FE0A0]/70 text-[#3FE0A0]'
                      : 'bg-[#151110] border-[#4A3528]/80 text-[#EFE4CE]/65'
                  }`}
                >
                  {reached ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Gift className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D9B45B]" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <div className="font-pixel text-[10px] font-bold leading-tight truncate">
                      {ms.count}/9 · {ms.titles[lang].split('—')[1]?.trim() ?? ms.titles[lang]}
                    </div>
                    <div className="font-ui text-[10px] leading-snug opacity-90">
                      {ms.rewardSummary[lang]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 9 Collectible Showcase Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 overflow-y-auto min-h-0 flex-1 pr-0.5">
          {MUSEUM_DONATIONS_CATALOG.map((exhibit) => {
            const itemDef = ITEM_CATALOG[exhibit.itemId];
            const isDonated = donatedSet.has(exhibit.itemId);
            const owned = countOwned(exhibit.itemId);
            const canDonate = !isDonated && owned > 0;
            const catLabel =
              exhibit.category === 'relic'
                ? lang === 'pt-BR'
                  ? 'Relíquia'
                  : 'Relic'
                : exhibit.category === 'mineral'
                ? lang === 'pt-BR'
                  ? 'Minério / Cristal'
                  : 'Ore / Crystal'
                : lang === 'pt-BR'
                ? 'Espécime Raro'
                : 'Rare Specimen';

            return (
              <div
                key={exhibit.itemId}
                className={`p-2.5 border flex flex-col justify-between gap-2 ${
                  isDonated
                    ? 'bg-[#1A2922] border-[#3FE0A0]/65'
                    : canDonate
                    ? 'bg-[#2C241E] border-[#D9B45B]'
                    : 'bg-[#1B1614] border-[#4A3528]/80'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`w-11 h-11 shrink-0 border flex items-center justify-center ${
                      isDonated
                        ? 'bg-[#13211B] border-[#3FE0A0]/70'
                        : 'bg-[#151110] border-[#4A3528]'
                    }`}
                  >
                    <HotbarItemIcon
                      itemId={exhibit.itemId}
                      className={`w-8 h-8 pixel-canvas ${
                        !isDonated && owned === 0 ? 'brightness-0 opacity-45' : ''
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-pixel text-[9px] text-[#D9B45B] uppercase tracking-wider">
                      {catLabel}
                    </div>
                    <h3 className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                      {itemDef.names[lang]}
                    </h3>
                    <p className="font-ui text-[10px] text-[#EFE4CE]/70 leading-snug mt-0.5">
                      {exhibit.hint[lang]}
                    </p>
                  </div>
                </div>

                {isDonated ? (
                  <div className="w-full py-1.5 px-2 bg-[#13211B] border border-[#3FE0A0]/60 text-[#3FE0A0] font-pixel text-[10px] flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{lang === 'pt-BR' ? 'Exposto na Vitrine' : 'On Display'}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canDonate}
                    onClick={() => onDonateItem(exhibit.itemId)}
                    className={`w-full py-1.5 px-2 font-pixel text-[10px] sm:text-xs flex items-center justify-center gap-1.5 ${
                      canDonate
                        ? 'parchment-cta cursor-pointer'
                        : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                    }`}
                  >
                    {canDonate && <Award className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>
                      {canDonate
                        ? lang === 'pt-BR'
                          ? `Doar Peça (${owned} na mochila)`
                          : `Donate (${owned} in bag)`
                        : lang === 'pt-BR'
                        ? 'Não possui ainda'
                        : 'Not in bag yet'}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#4A3528] pt-2 font-pixel text-[10px] sm:text-[11px] text-[#EFE4CE]/75">
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{t.cardsAlbumClose}</span>
          </span>
          <span className="text-[#D9B45B]">
            {donatedCount >= 9
              ? lang === 'pt-BR'
                ? 'Troféu Guardião da História de Cinzaverde conquistado!'
                : 'Guardian of Cinzaverde History Trophy earned!'
              : lang === 'pt-BR'
              ? 'Cada peça doada aparece fisicamente nas vitrines do salão!'
              : 'Every donated piece physically appears inside the museum vitrines!'}
          </span>
        </div>
      </div>
    </div>
  );
}
