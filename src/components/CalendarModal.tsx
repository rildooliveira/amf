import { useEffect, useState } from 'react';
import {
  Cake,
  Calendar,
  CloudFog,
  CloudLightning,
  CloudRain,
  Heart,
  Snowflake,
  Sparkles,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import {
  getBirthdaysOn,
  getFestivalForSeason,
  getSeasonLabel,
  getWeatherLabel,
} from '../data/calendar';
import type { GameSnapshot, Language } from '../game/config';
import { NPC_CATALOG, NpcId, ROMANCEABLE_NPC_IDS } from '../relationships';
import { DAYS_PER_SEASON, FESTIVAL_DAY, SeasonId, SEASONS_ORDER, WeatherId } from '../time';

interface CalendarModalProps {
  snapshot: GameSnapshot;
  onClose: () => void;
  onJoinFestival: (partnerNpcId?: NpcId) => void;
}

const WEEKDAY_SHORT: Record<Language, readonly string[]> = {
  'pt-BR': ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'],
  en: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
};

export function WeatherGlyph({
  weather,
  season,
  className = 'w-4 h-4',
}: {
  weather: WeatherId;
  season: SeasonId;
  className?: string;
}) {
  if (season === 'winter' && (weather === 'rain' || weather === 'storm')) {
    return <Snowflake className={`${className} text-[#A8D8FF]`} aria-hidden="true" />;
  }
  switch (weather) {
    case 'sunny':
      return <Sun className={`${className} text-[#F0C85A]`} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={`${className} text-[#7FB8E0]`} aria-hidden="true" />;
    case 'storm':
      return <CloudLightning className={`${className} text-[#D9B45B]`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={`${className} text-[#B4BCD0]`} aria-hidden="true" />;
  }
}

/**
 * Interactive 28-Day Monthly Calendar of Cinzaverde.
 * Displays all 4 Seasons, Tomorrow's Weather Forecast, fixed birthdays for all 22 NPCs,
 * and interactive Day 14 Grand Seasonal Festivals (including Winter Gala Dance Partner selection).
 */
export function CalendarModal({
  snapshot,
  onClose,
  onJoinFestival,
}: CalendarModalProps) {
  const lang = snapshot.language;
  const [viewSeason, setViewSeason] = useState<SeasonId>(snapshot.season);
  const [selectedDay, setSelectedDay] = useState<number>(snapshot.day);
  const [selectedDancePartner, setSelectedDancePartner] = useState<NpcId | ''>('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const festival = getFestivalForSeason(viewSeason);
  const selectedBirthdays = getBirthdaysOn(viewSeason, selectedDay);
  const isViewingCurrentSeason = viewSeason === snapshot.season;
  const isSelectedFestival = selectedDay === FESTIVAL_DAY;
  const canJoinFestivalNow =
    isViewingCurrentSeason &&
    snapshot.day === FESTIVAL_DAY &&
    !snapshot.festivalCompletedThisSeason;

  // Eligible Winter Gala dance partners: the 6 secret romanceable NPCs with 3+ Friendship hearts!
  const eligibleDancePartners = ROMANCEABLE_NPC_IDS.map((id) => {
    const rel = snapshot.relationships.npcs.find((n) => n.id === id);
    return {
      id,
      hearts: rel?.hearts ?? 0,
      loveUnlocked: rel?.loveUnlocked ?? false,
      name: NPC_CATALOG[id].names[lang],
    };
  }).filter((p) => p.hearts >= 3 || p.loveUnlocked);

  const weatherTip = (w: WeatherId, s: SeasonId): string => {
    if (w === 'rain' || w === 'storm') {
      return lang === 'pt-BR'
        ? s === 'winter'
          ? 'Neve cobrindo o vale! Suas plantações externas acordam regadas.'
          : 'Chuva natural! 100% das plantações da fazenda acordam regadas.'
        : s === 'winter'
        ? 'Snow blankets the valley! Outdoor plots wake up watered.'
        : 'Natural rainfall! 100% of farm plots wake up watered automatically.';
    }
    if (w === 'fog') {
      return lang === 'pt-BR'
        ? 'Neblina mágica! Mais Cogumelos do Pântano e peixes raros no rio.'
        : 'Mystic fog! Boosts Swamp Mushroom spawns & rare river fish.';
    }
    return lang === 'pt-BR'
      ? 'Tempo aberto e ideal para colheitas, passeios e festivais.'
      : 'Clear skies — ideal for harvests, strolling, and festivals.';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Calendário de Cinzaverde' : 'Cinzaverde Calendar'}
      className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-[#1B2A38]/82 p-1.5 sm:p-3"
    >
      <div className="parchment-frame w-full max-w-[min(98%,820px)] max-h-full p-3 sm:p-4 flex flex-col gap-2.5 overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#4A3528] pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 shrink-0 bg-[#1D1816] border border-[#D9B45B]/80 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-[#D9B45B]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-tight truncate">
                {lang === 'pt-BR'
                  ? `Calendário do Vale · ${getSeasonLabel(viewSeason, lang)}`
                  : `Valley Calendar · ${getSeasonLabel(viewSeason, lang)}`}
              </h2>
              <p className="font-pixel text-[10px] text-[#EFE4CE]/72 truncate">
                {lang === 'pt-BR'
                  ? `Hoje: ${getSeasonLabel(snapshot.season, lang)}, Dia ${snapshot.day} · 28 dias por estação`
                  : `Today: ${getSeasonLabel(snapshot.season, lang)}, Day ${snapshot.day} · 28 days per season`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {SEASONS_ORDER.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setViewSeason(s);
                  setSelectedDay(s === snapshot.season ? snapshot.day : FESTIVAL_DAY);
                }}
                className={`cursor-pointer px-2 py-1 font-pixel text-[10px] border transition-colors ${
                  viewSeason === s
                    ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                    : 'bg-[#1D1816] text-[#EFE4CE]/80 border-[#4A3528] hover:border-[#D9B45B]/70'
                }`}
              >
                {getSeasonLabel(s, lang)}
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B] ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Content: 28-Day Grid (Left) + Forecast & Selected Event Panel (Right) */}
        <div className="grid grid-cols-1 md:grid-cols-[1.45fr_1fr] gap-3 min-h-0 flex-1 overflow-y-auto">
          {/* Left: 7x4 Monthly Grid */}
          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-7 gap-1 text-center font-pixel text-[10px] text-[#D9B45B]">
              {WEEKDAY_SHORT[lang].map((wd) => (
                <div key={wd} className="py-0.5 bg-[#1D1816] border border-[#4A3528]">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: DAYS_PER_SEASON }, (_, i) => i + 1).map((dayNum) => {
                const birthdays = getBirthdaysOn(viewSeason, dayNum);
                const isFest = dayNum === FESTIVAL_DAY;
                const isToday = isViewingCurrentSeason && dayNum === snapshot.day;
                const isSelected = dayNum === selectedDay;
                const firstBday = birthdays[0];
                const bdayPortrait = firstBday
                  ? snapshot.npcPortraitUrls[firstBday.npcId]
                  : null;

                return (
                  <button
                    key={dayNum}
                    type="button"
                    onClick={() => setSelectedDay(dayNum)}
                    className={`cursor-pointer relative min-h-[54px] sm:min-h-[60px] p-1 flex flex-col justify-between text-left transition-colors ${
                      isSelected
                        ? 'bg-[#382E28] border-2 border-[#D9B45B] shadow-[inset_0_0_8px_rgba(217,180,91,0.35)]'
                        : isToday
                        ? 'bg-[#283B32] border-2 border-[#3FE0A0]'
                        : isFest
                        ? 'bg-[#332718] border border-[#D9B45B]/80 hover:border-[#D9B45B]'
                        : 'bg-[#1D1816] border border-[#4A3528] hover:border-[#D9B45B]/65'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`font-pixel text-[10px] font-bold tabular-nums ${
                          isToday
                            ? 'text-[#3FE0A0]'
                            : isFest
                            ? 'text-[#D9B45B]'
                            : 'text-[#EFE4CE]/85'
                        }`}
                      >
                        {dayNum}
                      </span>
                      {isFest && (
                        <Trophy className="w-3 h-3 text-[#D9B45B] shrink-0" aria-hidden="true" />
                      )}
                      {!isFest && firstBday && (
                        <Cake className="w-3 h-3 text-[#F28CA4] shrink-0" aria-hidden="true" />
                      )}
                    </div>

                    <div className="flex items-center justify-center w-full mt-0.5">
                      {isFest ? (
                        <span className="font-pixel text-[8px] text-[#D9B45B] text-center leading-tight line-clamp-2">
                          {lang === 'pt-BR' ? 'FESTIVAL' : 'FESTIVAL'}
                        </span>
                      ) : firstBday ? (
                        bdayPortrait ? (
                          <img
                            src={bdayPortrait}
                            alt={NPC_CATALOG[firstBday.npcId].names[lang]}
                            className="w-6 h-6 pixel-canvas border border-[#D9B45B]/70 object-cover"
                          />
                        ) : (
                          <span className="font-pixel text-[8px] text-[#F28CA4] truncate">
                            {NPC_CATALOG[firstBday.npcId].names[lang].split(' ')[0]}
                          </span>
                        )
                      ) : isToday ? (
                        <span className="font-pixel text-[8px] text-[#3FE0A0]">
                          {lang === 'pt-BR' ? 'HOJE' : 'TODAY'}
                        </span>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Forecast + Selected Day / Festival Details */}
          <div className="flex flex-col gap-2.5">
            {/* Tomorrow Weather Forecast Box */}
            <div className="bg-[#1D1816] border border-[#4A3528] p-2.5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#D9B45B]">
                  {lang === 'pt-BR' ? 'PREVISÃO DE AMANHÃ' : "TOMORROW'S FORECAST"}
                </span>
                <span className="inline-flex items-center gap-1 font-pixel text-[10px] text-[#EFE4CE]">
                  <WeatherGlyph
                    weather={snapshot.tomorrowWeather}
                    season={snapshot.season}
                    className="w-3.5 h-3.5"
                  />
                  <span>
                    {getWeatherLabel(snapshot.tomorrowWeather, snapshot.season, lang)}
                  </span>
                </span>
              </div>
              <p className="font-ui text-[11px] text-[#EFE4CE]/78 leading-snug">
                {weatherTip(snapshot.tomorrowWeather, snapshot.season)}
              </p>
            </div>

            {/* Selected Day Card */}
            <div className="bg-[#1D1816] border border-[#4A3528] p-3 flex flex-col justify-between gap-2.5 flex-1">
              {isSelectedFestival ? (
                <>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#D9B45B]">
                      <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {lang === 'pt-BR'
                          ? `FESTIVAL DA ESTAÇÃO · DIA ${FESTIVAL_DAY}`
                          : `SEASONAL FESTIVAL · DAY ${FESTIVAL_DAY}`}
                      </span>
                    </div>
                    <h3 className="font-gothic font-bold text-[#EFE4CE] text-sm sm:text-base leading-snug">
                      {festival.titles[lang]}
                    </h3>
                    <div className="font-pixel text-[10px] text-[#3FE0A0]">
                      {festival.locations[lang]}
                    </div>
                    <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed">
                      {festival.descriptions[lang]}
                    </p>
                    <div className="pt-1.5 border-t border-[#4A3528]/80 font-pixel text-[10px] text-[#D9B45B]">
                      {festival.rewardsSummary[lang]}
                    </div>

                    {/* Winter Gala Dance Partner Picker (6 Secret Romanceable NPCs with 3+ hearts) */}
                    {festival.requiresDancePartner && canJoinFestivalNow && (
                      <div className="mt-1 bg-[#241E1C] border border-[#D9B45B]/55 p-2 flex flex-col gap-1.5">
                        <div className="flex items-center gap-1 font-pixel text-[10px] text-[#F28CA4]">
                          <Heart className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>
                            {lang === 'pt-BR'
                              ? 'Convidar Par para Dançar (3+ Corações)'
                              : 'Invite Dance Partner (3+ Hearts)'}
                          </span>
                        </div>
                        {eligibleDancePartners.length > 0 ? (
                          <div className="grid grid-cols-2 gap-1">
                            {eligibleDancePartners.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => setSelectedDancePartner(p.id)}
                                className={`cursor-pointer px-1.5 py-1 font-pixel text-[10px] border truncate ${
                                  selectedDancePartner === p.id
                                    ? 'bg-[#D9B45B] text-[#241E1C] font-bold border-[#D9B45B]'
                                    : 'bg-[#1D1816] text-[#EFE4CE]/85 border-[#4A3528] hover:border-[#D9B45B]'
                                }`}
                              >
                                {p.name} ({p.hearts}♥)
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="font-pixel text-[9px] text-[#EFE4CE]/65">
                            {lang === 'pt-BR'
                              ? 'Alcance 3 corações com Josélia, Valentin, Vespera, Helena, Sofia ou Lucas para dançar a dois!'
                              : 'Reach 3 hearts with Josélia, Valentin, Vespera, Helena, Sofia, or Lucas to invite them!'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {canJoinFestivalNow ? (
                    <button
                      type="button"
                      onClick={() =>
                        onJoinFestival(
                          selectedDancePartner ? (selectedDancePartner as NpcId) : undefined
                        )
                      }
                      className="parchment-cta cursor-pointer w-full py-2 px-3 font-gothic font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {lang === 'pt-BR'
                          ? 'Participar do Festival Agora!'
                          : 'Join Festival Celebration!'}
                      </span>
                    </button>
                  ) : isViewingCurrentSeason &&
                    snapshot.day === FESTIVAL_DAY &&
                    snapshot.festivalCompletedThisSeason ? (
                    <div className="w-full py-1.5 px-2.5 bg-[#1D3228] border border-[#3FE0A0]/70 font-pixel text-[11px] text-[#3FE0A0] text-center">
                      {lang === 'pt-BR'
                        ? 'Você já celebrou o festival desta estação!'
                        : 'You already celebrated this season’s festival!'}
                    </div>
                  ) : (
                    <div className="w-full py-1.5 px-2.5 bg-[#241E1C] border border-[#4A3528] font-pixel text-[10px] text-[#EFE4CE]/65 text-center">
                      {lang === 'pt-BR'
                        ? `Acontece no Dia ${FESTIVAL_DAY} de ${getSeasonLabel(viewSeason, lang)}`
                        : `Takes place on ${getSeasonLabel(viewSeason, lang)} Day ${FESTIVAL_DAY}`}
                    </div>
                  )}
                </>
              ) : selectedBirthdays.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#F28CA4]">
                    <Cake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'pt-BR'
                        ? `ANIVERSÁRIO · DIA ${selectedDay}`
                        : `BIRTHDAY · DAY ${selectedDay}`}
                    </span>
                  </div>
                  {selectedBirthdays.map((b) => {
                    const npc = NPC_CATALOG[b.npcId];
                    const portrait = snapshot.npcPortraitUrls[b.npcId];
                    return (
                      <div key={b.npcId} className="flex items-center gap-2.5">
                        {portrait && (
                          <img
                            src={portrait}
                            alt={npc.names[lang]}
                            className="w-12 h-12 pixel-canvas border border-[#D9B45B] shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <h3 className="font-gothic font-bold text-sm text-[#EFE4CE] truncate">
                            {npc.names[lang]}
                          </h3>
                          <p className="font-pixel text-[10px] text-[#D9B45B] truncate">
                            {npc.roles[lang]}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <p className="font-ui text-xs text-[#EFE4CE]/85 leading-relaxed pt-1 border-t border-[#4A3528]/80">
                    {lang === 'pt-BR'
                      ? 'Dê QUALQUER presente no aniversário para multiplicar os pontos de Amizade/Amor por 3x e ouvir um agradecimento exclusivo!'
                      : 'Give ANY gift on their birthday to multiply Friendship/Love points by 3x and unlock an exclusive thank-you line!'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="font-pixel text-[10px] text-[#D9B45B]">
                    {getSeasonLabel(viewSeason, lang)} ·{' '}
                    {lang === 'pt-BR' ? `Dia ${selectedDay}` : `Day ${selectedDay}`}
                  </div>
                  <p className="font-ui text-xs text-[#EFE4CE]/80 leading-relaxed">
                    {lang === 'pt-BR'
                      ? 'Dia tranquilo em Cinzaverde. Clique nos dias com bolo para ver aniversariantes ou no Dia 14 para detalhes do grande festival da estação.'
                      : 'A peaceful day in Cinzaverde. Click any cake day for NPC birthdays or Day 14 for this season’s grand festival.'}
                  </p>
                  <div className="pt-2 border-t border-[#4A3528]/70 font-pixel text-[10px] text-[#EFE4CE]/70">
                    {lang === 'pt-BR'
                      ? `Próximo Festival: ${festival.titles['pt-BR']} (Dia 14)`
                      : `Season Festival: ${festival.titles.en} (Day 14)`}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="pt-1.5 border-t border-[#4A3528] text-center font-pixel text-[10px] text-[#EFE4CE]/75">
          {lang === 'pt-BR'
            ? '[C] ou [Esc]: Fechar Calendário · Presentes em aniversários valem 3×!'
            : '[C] or [Esc]: Close Calendar · Birthday gifts grant 3× affinity!'}
        </div>
      </div>
    </div>
  );
}
