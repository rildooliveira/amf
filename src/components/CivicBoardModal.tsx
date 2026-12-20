import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Hammer,
  Heart,
  Landmark,
  Scale,
  ScrollText,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { getWeatherLabel } from '../data/calendar';
import { CivicWorkId, DecreeId, ECONOMY_DATA } from '../data/economy';
import {
  ProjectRequirementSlot,
  VALLEY_RESTORATION_PROJECTS,
  ValleyProjectId,
} from '../data/restorationProjects';
import { CivicBoardTab, GameSnapshot } from '../game/config';
import { ITEM_CATALOG } from '../game/farming';
import { TranslationDictionary } from '../game/i18n';
import { NPC_CATALOG } from '../relationships';
import { WeatherGlyph } from './CalendarModal';
import { ControlPromptBadge } from './ControlPrompts';
import { HotbarItemIcon } from './HotbarIcons';
import { PortraitView } from './PortraitView';

interface CivicBoardModalProps {
  snapshot: GameSnapshot;
  t: TranslationDictionary;
  onClose: () => void;
  onOpenCalendar?: () => void;
  onSelectTab: (tab: CivicBoardTab) => void;
  onSelectIndex: (index: number) => void;
  onDeliverDecree: (decreeId: DecreeId) => void;
  onAcceptJob: (jobId: string) => void;
  onBuildWork: (workId: CivicWorkId) => void;
  onContributeProject: (projectId: ValleyProjectId, slotId?: string) => void;
}

/**
 * Town Hall Notice Board Modal — 4 Tabs:
 * - Tab 1: Decretos da Prefeitura (Civic Orders awarding Gold, Civic Seals & Benefactor rep)
 * - Tab 2: Trabalhos / Jobs (3 rotating NPC item delivery jobs refreshed every 3 days)
 * - Tab 3: Obras Cívicas (Benefactor Bakery Restoration vs. Tycoon Mist Distillery)
 * - Tab 4: Projetos do Vale (Valley Restoration Projects)
 */
export function CivicBoardModal({
  snapshot,
  t,
  onClose,
  onOpenCalendar,
  onSelectTab,
  onSelectIndex,
  onDeliverDecree,
  onAcceptJob,
  onBuildWork,
  onContributeProject,
}: CivicBoardModalProps) {
  const isXbox = snapshot.activeInput === 'gamepad';
  const lang = snapshot.language;

  const countOwned = (itemId: string): number => {
    let total = 0;
    for (const slot of snapshot.inventorySlots) {
      if (slot.id === itemId && slot.quantity !== null) {
        total += slot.quantity;
      }
    }
    return total;
  };

  const countOwnedForRequirement = (req: ProjectRequirementSlot): number => {
    if (req.kind === 'gold') return snapshot.gold;
    return (req.acceptedItemIds ?? []).reduce((sum: number, id) => sum + countOwned(id), 0);
  };

  const focusedDecree =
    snapshot.civicBoardTab === 'decrees'
      ? ECONOMY_DATA.decrees[snapshot.civicBoardSelectedIndex] ?? ECONOMY_DATA.decrees[0]
      : null;

  const focusedJob =
    snapshot.civicBoardTab === 'jobs'
      ? snapshot.civicJobs[snapshot.civicBoardSelectedIndex] ?? snapshot.civicJobs[0] ?? null
      : null;

  const focusedWork =
    snapshot.civicBoardTab === 'works'
      ? ECONOMY_DATA.civicWorks[snapshot.civicBoardSelectedIndex] ?? ECONOMY_DATA.civicWorks[0]
      : null;

  const focusedProject =
    snapshot.civicBoardTab === 'restoration'
      ? VALLEY_RESTORATION_PROJECTS[snapshot.civicBoardSelectedIndex] ??
        VALLEY_RESTORATION_PROJECTS[0]
      : null;

  const completedJobsCount = snapshot.civicJobs.filter((j) => j.status === 'completed').length;
  const daysLeftForJobs = Math.max(1, snapshot.civicJobsDaysUntilRefresh ?? 3);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.civicBoardTitle}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/78 p-1.5 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,780px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header Bar: Town Hall Title + Gold & Civic Seals + Close */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 shrink-0 bg-[#1D1816] border border-[#D9B45B]/80 flex items-center justify-center">
              <Landmark className="w-4 h-4 text-[#D9B45B]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-[clamp(0.9rem,1.55vw,1.22rem)] leading-tight truncate">
                {t.civicBoardTitle}
              </h2>
              <p className="font-ui text-[#EFE4CE]/72 text-[clamp(0.56rem,0.88vw,0.72rem)] truncate">
                {t.civicBoardSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-[#1D1816] border border-[#D9B45B]/75 px-2.5 py-1 flex items-center gap-1.5 font-pixel text-xs">
              <Coins className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
              <span className="text-[#D9B45B] font-bold tabular-nums">{snapshot.gold}</span>
            </div>

            <div
              title={t.civicSealsLabel}
              className="bg-[#1D1816] border border-[#9E2A2B] px-2.5 py-1 flex items-center gap-1.5 font-pixel text-xs"
            >
              <svg viewBox="0 0 12 12" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                <circle cx="6" cy="6" r="5" fill="#9E2A2B" stroke="#D9B45B" strokeWidth="1.2" />
                <circle cx="6" cy="6" r="2" fill="#D9B45B" />
              </svg>
              <span className="text-[#EFE4CE] font-bold tabular-nums">{snapshot.civicSeals}</span>
              <span className="text-[#EFE4CE]/70 text-[10px]">{t.civicSealsShort}</span>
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
        </div>

        {/* 4-Tab Switcher ([LB / RB] or [Q / E]) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <ControlPromptBadge isXbox={isXbox} xboxButton="LB" keyboardKey="Q" />

          <button
            type="button"
            role="tab"
            aria-selected={snapshot.civicBoardTab === 'decrees'}
            onClick={() => onSelectTab('decrees')}
            className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              snapshot.civicBoardTab === 'decrees'
                ? 'bg-[#352B25] border-2 border-[#D9B45B] text-[#D9B45B]'
                : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/60'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {t.civicBoardTabDecrees} ({snapshot.completedDecreeIds.length}/
              {ECONOMY_DATA.decrees.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={snapshot.civicBoardTab === 'jobs'}
            onClick={() => onSelectTab('jobs')}
            className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              snapshot.civicBoardTab === 'jobs'
                ? 'bg-[#352B25] border-2 border-[#FBBF24] text-[#FDE68A]'
                : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#FBBF24]/65'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {lang === 'pt-BR' ? 'Trabalhos' : 'Jobs'} ({completedJobsCount}/
              {snapshot.civicJobs.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={snapshot.civicBoardTab === 'works'}
            onClick={() => onSelectTab('works')}
            className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              snapshot.civicBoardTab === 'works'
                ? 'bg-[#352B25] border-2 border-[#D9B45B] text-[#D9B45B]'
                : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/60'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {t.civicBoardTabWorks} ({snapshot.completedWorkIds.length}/
              {ECONOMY_DATA.civicWorks.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={snapshot.civicBoardTab === 'restoration'}
            onClick={() => onSelectTab('restoration')}
            className={`cursor-pointer px-2.5 py-1.5 font-pixel text-[10px] sm:text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              snapshot.civicBoardTab === 'restoration'
                ? 'bg-[#352B25] border-2 border-[#3FE0A0] text-[#3FE0A0]'
                : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/80 hover:border-[#3FE0A0]/65'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {lang === 'pt-BR' ? 'Projetos do Vale' : 'Valley Projects'} (
              {snapshot.completedValleyProjects.length}/{VALLEY_RESTORATION_PROJECTS.length})
            </span>
          </button>

          <ControlPromptBadge isXbox={isXbox} xboxButton="RB" keyboardKey="E" />

          {/* Stage 3A: Tomorrow Weather Forecast + Monthly Calendar [C] shortcut on Square Notice Board */}
          <div className="ml-auto flex items-center gap-2 bg-[#1D1816] border border-[#4A3528] px-2.5 py-1">
            <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#EFE4CE]/85 whitespace-nowrap">
              <WeatherGlyph
                weather={snapshot.tomorrowWeather}
                season={snapshot.season}
                className="w-3.5 h-3.5"
              />
              <span>
                {lang === 'pt-BR' ? 'Amanhã: ' : 'Tomorrow: '}
                <strong className="text-[#D9B45B]">
                  {getWeatherLabel(snapshot.tomorrowWeather, snapshot.season, lang)}
                </strong>
              </span>
            </span>
            {onOpenCalendar && (
              <button
                type="button"
                onClick={onOpenCalendar}
                className="cursor-pointer px-2 py-0.5 bg-[#352B25] border border-[#D9B45B] text-[#D9B45B] hover:bg-[#D9B45B] hover:text-[#241E1C] font-pixel text-[10px] inline-flex items-center gap-1 whitespace-nowrap transition-colors"
              >
                <Calendar className="w-3 h-3" aria-hidden="true" />
                <span>{lang === 'pt-BR' ? 'Calendário [C]' : 'Calendar [C]'}</span>
              </button>
            )}
          </div>
        </div>

        {/* ================= TAB 1: TOWN HALL DECREES ================= */}
        {snapshot.civicBoardTab === 'decrees' ? (
          <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
            <div className="flex flex-col gap-2">
              {ECONOMY_DATA.decrees.map((decree, idx) => {
                const completed = snapshot.completedDecreeIds.includes(decree.id);
                const isFocused = snapshot.civicBoardSelectedIndex === idx;
                const owned = countOwned(decree.requiredItemId);
                const ready = !completed && owned >= decree.requiredQuantity;

                return (
                  <button
                    key={decree.id}
                    type="button"
                    onMouseEnter={() => onSelectIndex(idx)}
                    onClick={() => {
                      onSelectIndex(idx);
                      if (ready) onDeliverDecree(decree.id);
                    }}
                    className={`cursor-pointer w-full px-2.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                      isFocused
                        ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.3)]'
                        : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 shrink-0 bg-[#1D1816] border border-[#4A3528] flex items-center justify-center">
                        <HotbarItemIcon
                          itemId={decree.requiredItemId}
                          className="w-7 h-7 pixel-canvas"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                          {decree.titles[lang]}
                        </div>
                        <div className="font-pixel text-[10px] text-[#EFE4CE]/72 mt-0.5 flex flex-wrap items-center gap-2">
                          <span className="text-[#D9B45B] tabular-nums">
                            +{decree.rewardGold} {t.goldLabel}
                          </span>
                          <span className="text-[#EFE4CE] tabular-nums">
                            +{decree.rewardSeals} {t.civicSealsShort}
                          </span>
                          {decree.rewardBenefactor && (
                            <span className="text-[#3FE0A0] tabular-nums">
                              +{decree.rewardBenefactor} {t.reputationBenefactor}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {completed ? (
                      <span className="inline-flex items-center gap-1 font-pixel text-[10px] sm:text-xs text-[#3FE0A0] whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.civicDecreeCompleted}</span>
                      </span>
                    ) : (
                      <span
                        className={`font-pixel text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                          ready ? 'text-[#3FE0A0]' : 'text-[#E87A7A]'
                        }`}
                      >
                        {owned}/{decree.requiredQuantity}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Decree Details Panel */}
            <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
              {focusedDecree && (
                <>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-start gap-2.5">
                      <div className="w-12 h-12 shrink-0 bg-[#241E1C] border border-[#D9B45B]/75 flex items-center justify-center">
                        <HotbarItemIcon
                          itemId={focusedDecree.requiredItemId}
                          className="w-8 h-8 pixel-canvas"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-pixel text-[10px] text-[#D9B45B] mb-0.5">
                          {t.civicBoardTabDecrees}
                        </div>
                        <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                          {focusedDecree.titles[lang]}
                        </h3>
                      </div>
                    </div>

                    <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                      {focusedDecree.descriptions[lang]}
                    </p>

                    <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1.5 font-pixel text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#EFE4CE]/75">
                          {ITEM_CATALOG[focusedDecree.requiredItemId].names[lang]}
                        </span>
                        <span
                          className={`font-bold tabular-nums ${
                            countOwned(focusedDecree.requiredItemId) >=
                            focusedDecree.requiredQuantity
                              ? 'text-[#3FE0A0]'
                              : 'text-[#E87A7A]'
                          }`}
                        >
                          {countOwned(focusedDecree.requiredItemId)}/{focusedDecree.requiredQuantity}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-[#4A3528]/60">
                        <span className="text-[#EFE4CE]/70">{t.civicDecreeRewardLabel}</span>
                        <span className="text-[#D9B45B] font-bold tabular-nums">
                          +{focusedDecree.rewardGold} {t.goldLabel} · +{focusedDecree.rewardSeals}{' '}
                          {t.civicSealsShort}
                        </span>
                      </div>

                      {focusedDecree.rewardBenefactor && (
                        <div className="flex items-center justify-between">
                          <span className="text-[#EFE4CE]/70">{t.civicReputationTitle}</span>
                          <span className="text-[#3FE0A0] font-bold tabular-nums">
                            +{focusedDecree.rewardBenefactor} {t.reputationBenefactor}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {(() => {
                    const completed = snapshot.completedDecreeIds.includes(focusedDecree.id);
                    const canDeliver =
                      !completed &&
                      countOwned(focusedDecree.requiredItemId) >= focusedDecree.requiredQuantity;

                    return (
                      <button
                        type="button"
                        onClick={() => onDeliverDecree(focusedDecree.id)}
                        disabled={!canDeliver}
                        className={`w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap ${
                          canDeliver
                            ? 'parchment-cta cursor-pointer'
                            : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                        }`}
                      >
                        {!completed && (
                          <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                        )}
                        <span>
                          {completed
                            ? t.civicDecreeCompleted
                            : canDeliver
                            ? t.civicDecreeDeliverAction
                            : t.civicDecreeMissingItems}
                        </span>
                      </button>
                    );
                  })()}
                </>
              )}
            </div>
          </div>
        ) : snapshot.civicBoardTab === 'jobs' ? (
          /* ================= TAB 2: VILLAGE JOBS (3-DAY ROTATION) ================= */
          <div className="flex flex-col gap-2.5 min-h-0 flex-1 overflow-y-auto">
            {/* Refresh countdown banner */}
            <div className="bg-[#1D1816] border border-[#D9B45B]/55 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-pixel text-xs text-[#FDE68A]">
                <Clock className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'pt-BR'
                    ? `Novos trabalhos em ${daysLeftForJobs} ${daysLeftForJobs === 1 ? 'dia' : 'dias'}`
                    : `New jobs in ${daysLeftForJobs} ${daysLeftForJobs === 1 ? 'day' : 'days'}`}
                </span>
              </div>
              <span className="font-ui text-[11px] text-[#EFE4CE]/75">
                {lang === 'pt-BR'
                  ? 'Aceite pedidos da vila e entregue ao morador para receber ouro extra!'
                  : 'Accept village requests and deliver to the villager for bonus gold!'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-3 items-stretch min-h-0 flex-1">
              {/* Up to 3 simultaneous job cards */}
              <div className="flex flex-col gap-2">
                {snapshot.civicJobs.map((job, idx) => {
                  const npcDef = NPC_CATALOG[job.npcId];
                  const itemDef = ITEM_CATALOG[job.itemId];
                  const owned = countOwned(job.itemId);
                  const readyToDeliver = job.status === 'accepted' && owned >= job.quantity;
                  const isFocused = snapshot.civicBoardSelectedIndex === idx;

                  const statusLabel =
                    job.status === 'completed'
                      ? lang === 'pt-BR'
                        ? 'Concluído'
                        : 'Completed'
                      : job.status === 'accepted'
                        ? readyToDeliver
                          ? lang === 'pt-BR'
                            ? 'Pronto!'
                            : 'Ready!'
                          : lang === 'pt-BR'
                            ? 'Aceito'
                            : 'Accepted'
                        : lang === 'pt-BR'
                          ? 'Disponível'
                          : 'Available';

                  const statusClass =
                    job.status === 'completed'
                      ? 'bg-[#122B22] border-[#3FE0A0] text-[#3FE0A0]'
                      : job.status === 'accepted'
                        ? readyToDeliver
                          ? 'bg-[#123326] border-[#3FE0A0] text-[#7CF0C2]'
                          : 'bg-[#172B3A] border-[#6EC6E6] text-[#9BDDF5]'
                        : 'bg-[#2E2417] border-[#D9B45B]/80 text-[#FDE68A]';

                  return (
                    <button
                      key={job.id}
                      type="button"
                      onMouseEnter={() => onSelectIndex(idx)}
                      onClick={() => {
                        onSelectIndex(idx);
                        if (job.status === 'available') {
                          onAcceptJob(job.id);
                        }
                      }}
                      className={`cursor-pointer w-full px-2.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                        isFocused
                          ? 'bg-[#382E28] border-2 border-[#FBBF24] shadow-[inset_0_0_10px_rgba(251,191,36,0.24)]'
                          : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PortraitView
                          speakerId={job.npcId}
                          expression={job.status === 'completed' ? 'happy' : 'neutral'}
                          imageUrl={snapshot.npcPortraitUrls[job.npcId] ?? null}
                          alt={npcDef?.names[lang] ?? job.npcId}
                          sizeClass="w-11 h-11"
                        />
                        <div className="w-9 h-9 shrink-0 bg-[#1D1816] border border-[#4A3528] flex items-center justify-center relative">
                          <HotbarItemIcon itemId={job.itemId} className="w-6 h-6 pixel-canvas" />
                          <span className="absolute -bottom-1 -right-1 bg-[#14100E] border border-[#6E523F] px-1 font-pixel text-[9px] text-[#FDE68A] tabular-nums leading-tight">
                            ×{job.quantity}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                            {npcDef?.names[lang] ?? job.npcId}
                          </div>
                          <div className="font-pixel text-[10px] text-[#EFE4CE]/85 truncate mt-0.5">
                            {itemDef?.names[lang] ?? job.itemId} ×{job.quantity}
                          </div>
                          <div className="font-pixel text-[10px] mt-0.5 flex flex-wrap items-center gap-2 tabular-nums">
                            <span className="text-[#D9B45B] font-bold inline-flex items-center gap-1">
                              <Coins className="w-3 h-3" aria-hidden="true" />+{job.rewardGold}{' '}
                              {t.goldLabel}
                            </span>
                            {job.status !== 'completed' && (
                              <span
                                className={
                                  owned >= job.quantity ? 'text-[#3FE0A0]' : 'text-[#EFE4CE]/60'
                                }
                              >
                                ({owned}/{job.quantity})
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 border font-pixel text-[10px] font-bold whitespace-nowrap shrink-0 ${statusClass}`}
                      >
                        {job.status === 'completed' && (
                          <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>{statusLabel}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Focused Job Details Panel */}
              <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
                {focusedJob && (() => {
                  const npcDef = NPC_CATALOG[focusedJob.npcId];
                  const itemDef = ITEM_CATALOG[focusedJob.itemId];
                  const owned = countOwned(focusedJob.itemId);
                  const missing = Math.max(0, focusedJob.quantity - owned);
                  const isCompleted = focusedJob.status === 'completed';
                  const isAccepted = focusedJob.status === 'accepted';
                  const isAvailable = focusedJob.status === 'available';

                  return (
                    <>
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-start gap-2.5">
                          <PortraitView
                            speakerId={focusedJob.npcId}
                            expression={isCompleted ? 'happy' : 'neutral'}
                            imageUrl={snapshot.npcPortraitUrls[focusedJob.npcId] ?? null}
                            alt={npcDef?.names[lang] ?? focusedJob.npcId}
                            sizeClass="w-12 h-12"
                          />
                          <div className="min-w-0">
                            <div className="font-pixel text-[10px] text-[#FBBF24] mb-0.5">
                              {lang === 'pt-BR' ? 'Pedido da Vila' : 'Village Job Request'}
                            </div>
                            <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug truncate">
                              {npcDef?.names[lang] ?? focusedJob.npcId}
                            </h3>
                            <p className="font-pixel text-[10px] text-[#EFE4CE]/65 truncate">
                              {npcDef?.roles[lang]}
                            </p>
                          </div>
                        </div>

                        <p className="font-ui text-xs text-[#EFE4CE]/88 leading-relaxed bg-[#241E1C] border border-[#4A3528]/80 px-2.5 py-2 italic">
                          “{focusedJob.requestText[lang]}”
                        </p>

                        <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1.5 font-pixel text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 min-w-0 text-[#EFE4CE]/85">
                              <HotbarItemIcon
                                itemId={focusedJob.itemId}
                                className="w-5 h-5 pixel-canvas shrink-0"
                              />
                              <span className="truncate">
                                {itemDef?.names[lang] ?? focusedJob.itemId}
                              </span>
                            </span>
                            <span
                              className={`font-bold tabular-nums shrink-0 ${
                                isCompleted || owned >= focusedJob.quantity
                                  ? 'text-[#3FE0A0]'
                                  : 'text-[#E87A7A]'
                              }`}
                            >
                              {isCompleted
                                ? `${focusedJob.quantity}/${focusedJob.quantity}`
                                : `${owned}/${focusedJob.quantity}`}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-[#4A3528]/60">
                            <span className="text-[#EFE4CE]/70">{t.civicDecreeRewardLabel}</span>
                            <span className="text-[#D9B45B] font-bold tabular-nums inline-flex items-center gap-1">
                              <Coins className="w-3.5 h-3.5" aria-hidden="true" />+
                              {focusedJob.rewardGold} {t.goldLabel}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-[#EFE4CE]/70">
                              {lang === 'pt-BR' ? 'Bônus de Amizade' : 'Friendship Bonus'}
                            </span>
                            <span className="text-[#F472B6] font-bold tabular-nums inline-flex items-center gap-1">
                              <Heart className="w-3 h-3 fill-[#F472B6]" aria-hidden="true" />+
                              {focusedJob.affinityBonus}{' '}
                              {lang === 'pt-BR' ? 'Afinidade' : 'Affinity'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {isAvailable ? (
                        <button
                          type="button"
                          onClick={() => onAcceptJob(focusedJob.id)}
                          className="parchment-cta cursor-pointer w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap"
                        >
                          <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                          <span>{lang === 'pt-BR' ? 'Aceitar Trabalho' : 'Accept Job'}</span>
                        </button>
                      ) : isCompleted ? (
                        <div className="w-full py-2 px-3 min-h-[40px] bg-[#122B22] border border-[#3FE0A0] text-[#3FE0A0] flex items-center justify-center gap-2 font-pixel text-xs">
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {lang === 'pt-BR' ? 'Trabalho Concluído!' : 'Job Completed!'}
                          </span>
                        </div>
                      ) : isAccepted && missing === 0 ? (
                        <div className="w-full py-2 px-3 min-h-[40px] bg-[#123326] border border-[#3FE0A0] text-[#E6FFF5] flex items-center justify-center gap-2 font-pixel text-[11px] text-center">
                          <Sparkles className="w-4 h-4 text-[#3FE0A0] shrink-0" aria-hidden="true" />
                          <span>
                            {lang === 'pt-BR'
                              ? `Você tem os itens! Entregue para ${npcDef?.names[lang] ?? focusedJob.npcId}.`
                              : `Items ready! Deliver to ${npcDef?.names[lang] ?? focusedJob.npcId}.`}
                          </span>
                        </div>
                      ) : (
                        <div className="w-full py-2 px-3 min-h-[40px] bg-[#172B3A] border border-[#6EC6E6]/75 text-[#E6F8FF] flex items-center justify-center gap-2 font-pixel text-[11px] text-center">
                          <Briefcase className="w-4 h-4 text-[#6EC6E6] shrink-0" aria-hidden="true" />
                          <span>
                            {lang === 'pt-BR'
                              ? `Aceito — faltam ${missing}× ${itemDef?.names[lang] ?? focusedJob.itemId} para entregar.`
                              : `Accepted — need ${missing}× more ${itemDef?.names[lang] ?? focusedJob.itemId}.`}
                          </span>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        ) : snapshot.civicBoardTab === 'works' ? (
          /* ================= TAB 2: CIVIC WORKS (BENEFACTOR VS. TYCOON) ================= */
          <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
            <div className="flex flex-col gap-2">
              {ECONOMY_DATA.civicWorks.map((work, idx) => {
                const built = snapshot.completedWorkIds.includes(work.id);
                const isFocused = snapshot.civicBoardSelectedIndex === idx;
                const canAfford =
                  !built &&
                  snapshot.gold >= work.costGold &&
                  snapshot.civicSeals >= work.costSeals;

                return (
                  <button
                    key={work.id}
                    type="button"
                    onMouseEnter={() => onSelectIndex(idx)}
                    onClick={() => {
                      onSelectIndex(idx);
                      if (canAfford) onBuildWork(work.id);
                    }}
                    className={`cursor-pointer w-full px-3 py-3 flex items-center justify-between gap-2 text-left transition-colors ${
                      isFocused
                        ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_10px_rgba(217,180,91,0.3)]'
                        : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-10 h-10 shrink-0 bg-[#1D1816] border flex items-center justify-center ${
                          work.path === 'benefactor' ? 'border-[#3E6B48]' : 'border-[#E8A849]'
                        }`}
                      >
                        <Scale
                          className={`w-4 h-4 ${
                            work.path === 'benefactor' ? 'text-[#3FE0A0]' : 'text-[#E8A849]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`font-pixel text-[10px] leading-none mb-1 ${
                            work.path === 'benefactor' ? 'text-[#3FE0A0]' : 'text-[#E8A849]'
                          }`}
                        >
                          {work.subtitles[lang]}
                        </div>
                        <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight">
                          {work.titles[lang]}
                        </div>
                        <div className="font-pixel text-[10px] text-[#EFE4CE]/72 mt-1 tabular-nums">
                          {work.costGold} {t.goldLabel}
                          {work.costSeals > 0 ? ` + ${work.costSeals} ${t.civicSealsShort}` : ''}
                        </div>
                      </div>
                    </div>

                    {built ? (
                      <span className="inline-flex items-center gap-1 font-pixel text-[10px] sm:text-xs text-[#3FE0A0] whitespace-nowrap shrink-0">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.civicWorkBuiltBadge}</span>
                      </span>
                    ) : (
                      <span
                        className={`font-pixel text-[10px] sm:text-xs whitespace-nowrap shrink-0 ${
                          canAfford ? 'text-[#D9B45B]' : 'text-[#EFE4CE]/45'
                        }`}
                      >
                        {canAfford ? t.civicWorkBuildAction : t.civicWorkNotEnoughResources}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Work Details Panel */}
            <div className="bg-[#1D1816] border border-[#4A3528] p-3 sm:p-3.5 flex flex-col justify-between gap-3">
              {focusedWork && (
                <>
                  <div className="flex flex-col gap-2">
                    <div
                      className={`font-pixel text-[10px] uppercase tracking-wide ${
                        focusedWork.path === 'benefactor' ? 'text-[#3FE0A0]' : 'text-[#E8A849]'
                      }`}
                    >
                      {focusedWork.subtitles[lang]}
                    </div>
                    <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                      {focusedWork.titles[lang]}
                    </h3>
                    <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                      {focusedWork.descriptions[lang]}
                    </p>

                    <div className="pt-2 border-t border-[#4A3528]/80 flex flex-col gap-1.5 font-pixel text-xs">
                      <div>
                        <span className="text-[#EFE4CE]/68 block text-[10px] mb-0.5">
                          {t.civicWorkEffectLabel}
                        </span>
                        <span className="text-[#3FE0A0] leading-snug">
                          {focusedWork.benefitsSummary[lang]}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1.5 border-t border-[#4A3528]/60">
                        <span className="text-[#EFE4CE]/70">{t.civicWorkCostLabel}</span>
                        <span className="font-bold tabular-nums">
                          <span
                            className={
                              snapshot.gold >= focusedWork.costGold
                                ? 'text-[#D9B45B]'
                                : 'text-[#E87A7A]'
                            }
                          >
                            {focusedWork.costGold} {t.goldLabel}
                          </span>
                          {focusedWork.costSeals > 0 && (
                            <>
                              <span className="text-[#EFE4CE]/50"> + </span>
                              <span
                                className={
                                  snapshot.civicSeals >= focusedWork.costSeals
                                    ? 'text-[#EFE4CE]'
                                    : 'text-[#E87A7A]'
                                }
                              >
                                {focusedWork.costSeals} {t.civicSealsShort}
                              </span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {(() => {
                    const built = snapshot.completedWorkIds.includes(focusedWork.id);
                    const canBuild =
                      !built &&
                      snapshot.gold >= focusedWork.costGold &&
                      snapshot.civicSeals >= focusedWork.costSeals;

                    return (
                      <button
                        type="button"
                        onClick={() => onBuildWork(focusedWork.id)}
                        disabled={!canBuild}
                        className={`w-full py-2 px-3 min-h-[40px] flex items-center justify-center gap-2 font-pixel text-xs sm:text-sm whitespace-nowrap ${
                          canBuild
                            ? 'parchment-cta cursor-pointer'
                            : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                        }`}
                      >
                        {!built && (
                          <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                        )}
                        <span>
                          {built
                            ? t.civicWorkBuiltBadge
                            : canBuild
                            ? t.civicWorkBuildAction
                            : t.civicWorkNotEnoughResources}
                        </span>
                      </button>
                    );
                  })()}
                </>
              )}
            </div>
          </div>
        ) : (
          /* ================= TAB 3: 4 COMMUNITY-CENTER VALLEY RESTORATION PROJECTS ================= */
          <div className="grid grid-cols-1 md:grid-cols-[1.15fr_1.15fr] gap-3 items-stretch min-h-0 flex-1 overflow-y-auto">
            <div className="flex flex-col gap-2">
              {VALLEY_RESTORATION_PROJECTS.map((project, idx) => {
                const completed = snapshot.completedValleyProjects.includes(project.id);
                const isFocused = snapshot.civicBoardSelectedIndex === idx;
                const progress = snapshot.valleyProjectProgress[project.id] ?? {};
                const doneSlots = project.requirements.filter(
                  (r) => (progress[r.slotId] ?? 0) >= r.requiredAmount
                ).length;
                const pct = completed
                  ? 100
                  : Math.round((doneSlots / Math.max(1, project.requirements.length)) * 100);

                return (
                  <button
                    key={project.id}
                    type="button"
                    onMouseEnter={() => onSelectIndex(idx)}
                    onClick={() => onSelectIndex(idx)}
                    className={`cursor-pointer w-full px-3 py-2.5 flex flex-col gap-1.5 text-left transition-colors ${
                      isFocused
                        ? 'bg-[#382E28] border-2 border-[#3FE0A0] shadow-[inset_0_0_10px_rgba(63,224,160,0.22)]'
                        : 'bg-[#2B2320] border border-[#4A3528] hover:border-[#D9B45B]/65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 shrink-0 bg-[#1D1816] border border-[#D9B45B]/65 flex items-center justify-center">
                          <Hammer
                            className={`w-4 h-4 ${completed ? 'text-[#3FE0A0]' : 'text-[#D9B45B]'}`}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-gothic font-bold text-[#EFE4CE] text-xs sm:text-sm leading-tight truncate">
                            {project.titles[lang]}
                          </div>
                          <div className="font-pixel text-[10px] text-[#EFE4CE]/65 truncate">
                            {project.shortTitles[lang]}
                          </div>
                        </div>
                      </div>

                      {completed ? (
                        <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#3FE0A0] shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{lang === 'pt-BR' ? 'Concluído' : 'Restored'}</span>
                        </span>
                      ) : (
                        <span className="font-pixel text-[10px] text-[#D9B45B] tabular-nums shrink-0">
                          {doneSlots}/{project.requirements.length}
                        </span>
                      )}
                    </div>

                    <div className="w-full h-1.5 bg-[#161210] border border-[#4A3528] overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          completed ? 'bg-[#3FE0A0]' : 'bg-[#D9B45B]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Restoration Project Bundle Delivery Panel */}
            <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col justify-between gap-2.5">
              {focusedProject && (() => {
                const completed = snapshot.completedValleyProjects.includes(focusedProject.id);
                const progress = snapshot.valleyProjectProgress[focusedProject.id] ?? {};
                const canContributeAny =
                  !completed &&
                  focusedProject.requirements.some(
                    (req) =>
                      (progress[req.slotId] ?? 0) < req.requiredAmount &&
                      countOwnedForRequirement(req) > 0
                  );

                return (
                  <>
                    <div className="flex flex-col gap-2">
                      <div>
                        <div className="font-pixel text-[10px] text-[#3FE0A0] uppercase tracking-wide">
                          {focusedProject.shortTitles[lang]}
                        </div>
                        <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                          {focusedProject.titles[lang]}
                        </h3>
                        <p className="font-ui text-[11px] text-[#EFE4CE]/82 leading-relaxed mt-1">
                          {focusedProject.descriptions[lang]}
                        </p>
                      </div>

                      <div className="bg-[#241E1C] border border-[#3FE0A0]/45 px-2.5 py-1.5">
                        <span className="font-pixel text-[9px] text-[#D9B45B] block uppercase">
                          {lang === 'pt-BR' ? 'Transformação Permanente no Vale' : 'Permanent Valley Reward'}
                        </span>
                        <span className="font-ui text-[11px] text-[#3FE0A0] font-semibold">
                          {focusedProject.rewardSummary[lang]}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {focusedProject.requirements.map((req) => {
                          const delivered = completed
                            ? req.requiredAmount
                            : Math.min(req.requiredAmount, progress[req.slotId] ?? 0);
                          const isDone = delivered >= req.requiredAmount;
                          const owned = countOwnedForRequirement(req);
                          const canDeliverSlot = !completed && !isDone && owned > 0;

                          return (
                            <div
                              key={req.slotId}
                              className="bg-[#241E1C] border border-[#4A3528] px-2 py-1.5 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-7 h-7 shrink-0 bg-[#161210] border border-[#4A3528] flex items-center justify-center">
                                  {req.kind === 'gold' ? (
                                    <Coins className="w-4 h-4 text-[#D9B45B]" aria-hidden="true" />
                                  ) : req.previewItemId ? (
                                    <HotbarItemIcon
                                      itemId={req.previewItemId}
                                      className="w-5 h-5 pixel-canvas"
                                    />
                                  ) : (
                                    <Sparkles className="w-4 h-4 text-[#3FE0A0]" aria-hidden="true" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="font-pixel text-[10px] text-[#EFE4CE] truncate">
                                    {req.label[lang]}
                                  </div>
                                  <div className="font-pixel text-[9px] tabular-nums text-[#EFE4CE]/65">
                                    {delivered}/{req.requiredAmount}
                                    {!isDone && (
                                      <span className="ml-1.5 text-[#D9B45B]">
                                        ({lang === 'pt-BR' ? 'Você tem' : 'Owned'}: {owned})
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {isDone ? (
                                <CheckCircle2
                                  className="w-4 h-4 text-[#3FE0A0] shrink-0"
                                  aria-hidden="true"
                                />
                              ) : (
                                <button
                                  type="button"
                                  disabled={!canDeliverSlot}
                                  onClick={() => onContributeProject(focusedProject.id, req.slotId)}
                                  className={`px-2 py-1 font-pixel text-[10px] shrink-0 transition-colors ${
                                    canDeliverSlot
                                      ? 'bg-[#352B25] border border-[#D9B45B] text-[#D9B45B] hover:bg-[#D9B45B] hover:text-[#1D1816] cursor-pointer'
                                      : 'bg-[#181412] border border-[#4A3528]/60 text-[#EFE4CE]/35 cursor-not-allowed'
                                  }`}
                                >
                                  {lang === 'pt-BR' ? 'Entregar' : 'Deliver'}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canContributeAny}
                      onClick={() => onContributeProject(focusedProject.id)}
                      className={`w-full py-2 px-3 min-h-[38px] flex items-center justify-center gap-2 font-pixel text-xs whitespace-nowrap ${
                        canContributeAny
                          ? 'parchment-cta cursor-pointer'
                          : 'bg-[#241E1C] border border-[#4A3528] text-[#EFE4CE]/45 cursor-not-allowed'
                      }`}
                    >
                      {!completed && (
                        <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
                      )}
                      <span>
                        {completed
                          ? lang === 'pt-BR'
                            ? 'Projeto Concluído!'
                            : 'Project Restored!'
                          : canContributeAny
                          ? lang === 'pt-BR'
                            ? 'Entregar Próximo Recurso'
                            : 'Deliver Next Resource'
                          : lang === 'pt-BR'
                          ? 'Faltam recursos na mochila'
                          : 'Missing resources'}
                      </span>
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Footer Prompts */}
        <div className="pt-2 border-t border-[#4A3528] flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="LBRB" keyboardKey="Q / E" />
              <span>{t.promptTabs}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <ControlPromptBadge isXbox={isXbox} xboxButton="A" keyboardKey="Enter" />
              <span>
                {snapshot.civicBoardTab === 'decrees'
                  ? t.civicDecreeDeliverAction
                  : snapshot.civicBoardTab === 'jobs'
                  ? lang === 'pt-BR'
                    ? 'Aceitar Trabalho'
                    : 'Accept Job'
                  : snapshot.civicBoardTab === 'works'
                  ? t.civicWorkBuildAction
                  : lang === 'pt-BR'
                  ? 'Entregar Recurso'
                  : 'Deliver Resource'}
              </span>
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
