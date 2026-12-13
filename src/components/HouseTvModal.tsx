import { useEffect, useState } from 'react';
import { BookOpen, Calendar, CloudRain, Dumbbell, Sparkles, Sun, Tv, Wind, X } from 'lucide-react';
import type { GameSnapshot } from '../game/config';
import { DAYS_PER_SEASON, FESTIVAL_DAY, type SeasonId, type WeatherId } from '../time';
import { ControlPromptBadge } from './ControlPrompts';

type TvChannelId = 1 | 2 | 3 | 4;

interface HouseTvModalProps {
  snapshot: GameSnapshot;
  onClose: () => void;
}

const SEASON_NAMES: Record<SeasonId, { 'pt-BR': string; en: string }> = {
  spring: { 'pt-BR': 'Primavera', en: 'Spring' },
  summer: { 'pt-BR': 'Verão', en: 'Summer' },
  autumn: { 'pt-BR': 'Outono', en: 'Autumn' },
  winter: { 'pt-BR': 'Inverno', en: 'Winter' },
};

const NEXT_SEASON_MAP: Record<SeasonId, SeasonId> = {
  spring: 'summer',
  summer: 'autumn',
  autumn: 'winter',
  winter: 'spring',
};

const FITNESS_TIPS: ReadonlyArray<{ 'pt-BR': string; en: string }> = [
  {
    'pt-BR':
      'Treinar diariamente na Academia Ferro & Vigor aumenta sua Força e Resistência — árvores caem com menos golpes e você corre mais rápido pelo vale!',
    en: 'Training daily at Iron & Vigor Gym boosts your Strength and Endurance — trees fall in fewer strikes and you move faster across the valley!',
  },
  {
    'pt-BR':
      'Sabia que a paz de espírito fortalece o corpo? Quem cultiva boas ações e respeita a natureza sente a Energia Máxima crescer (+10 até +60), ganha agilidade (+5% até +15%) e acorda muito mais revigorado ao dormir!',
    en: 'Did you know a clear conscience strengthens the body? Living with kindness and respecting nature expands Max Energy (+10 up to +60), boosts agility (+5% up to +15%), and refreshes your stamina deeper overnight!',
  },
  {
    'pt-BR':
      'Sente-se nos bancos da Praça Central, da Capela ou da Cachoeira quando estiver sem fôlego: descansar sentado recupera Energia de graça!',
    en: 'Rest on benches in Central Square, the Chapel, or the Waterfall when winded: sitting quietly recovers Energy for free!',
  },
  {
    'pt-BR':
      'Cozinhar Assados, Sopas e Chás na lareira ou fogão da fazenda garante buffs temporários de Velocidade, Defesa e Regeneração de Energia.',
    en: 'Cooking Roasts, Soups, and Teas at your farmhouse hearth or stove grants temporary Speed, Defense, and Energy Regen buffs.',
  },
];

const ALMANAC_TIPS: ReadonlyArray<{ 'pt-BR': string; en: string }> = [
  {
    'pt-BR':
      'Ervas Daninhas brotam periodicamente perto das plantações ao amanhecer e travam o solo. Capine-as com a Foice (0 Energia!) ou Enxada antes de plantar.',
    en: 'Weeds sprout periodically near your crops at dawn and choke the soil. Clear them with your Scythe (0 Energy!) or Hoe before planting.',
  },
  {
    'pt-BR':
      'Sementes de Árvore Comum e Frutífera caem ao sacudir ou cortar árvores. Plante-as na Fazenda: elas crescem 1 estágio por dia (4 estágios) SEM precisar regar!',
    en: 'Common and Fruit Tree Seeds drop when shaking or chopping trees. Plant them on the Farm: they grow 1 stage per day (4 stages) WITHOUT needing water!',
  },
  {
    'pt-BR':
      'Cada bioma do vale esconde peixes exclusivos no Álbum de Pesca — tente a Cachoeira, o Pântano da Bruma e o Píer do Mar ao entardecer para espécies raras!',
    en: 'Every valley biome hides unique fish for your Fishing Album — cast at the Waterfall, Mist Swamp, and Sea Pier at dusk for rare species!',
  },
  {
    'pt-BR':
      'Revezamento natural de frutas: frutas não colhidas somem no dia seguinte e apenas ~10% das árvores maduras frutificam por manhã. Explore o vale todo dia!',
    en: 'Natural fruit rotation: unharvested fruit disappears next morning and only ~10% of mature fruit trees bear fruit each dawn. Explore the valley daily!',
  },
  {
    'pt-BR':
      'Fique atento à durabilidade das suas ferramentas, armas e armaduras! Peças quebradas (0/Max) perdem efeito até serem consertadas na Forja da Helena com Ouro + material original.',
    en: 'Watch the durability of your tools, weapons, and armor! Broken pieces (0/Max) lose all bonuses until repaired at Helena’s Forge with Gold + original material.',
  },
];

function getWeatherBroadcast(weather: WeatherId, season: SeasonId, lang: 'pt-BR' | 'en') {
  if (weather === 'sunny') {
    return {
      headline: lang === 'pt-BR' ? 'Céu Limpo e Sol Brilhante!' : 'Clear Skies & Bright Sunshine!',
      body:
        lang === 'pt-BR'
          ? 'Amanhã o sol vai iluminar todo o Vale de Cinzaverde. Dia perfeito para plantar, passear na Praça e regar seus canteiros cedo!'
          : 'Tomorrow brings clear golden sunshine across Cinzaverde Valley. Ideal weather for planting, visiting the Square, and watering your crops early!',
      accent: '#F2C94C',
    };
  }
  if (weather === 'fog') {
    return {
      headline: lang === 'pt-BR' ? 'Bruma Densa sobre o Vale!' : 'Dense Mist Rolling Over the Valley!',
      body:
        lang === 'pt-BR'
          ? 'Amanhã uma neblina mística cobrirá Cinzaverde. Os Cogumelos do Pântano florescem em abundância e criaturas raras rondam as águas!'
          : 'Tomorrow a mystic fog blankets Cinzaverde. Swamp Mushrooms bloom in abundance and rare creatures stir beneath misty waters!',
      accent: '#9FE6C5',
    };
  }
  if (weather === 'storm') {
    return {
      headline:
        season === 'winter'
          ? lang === 'pt-BR'
            ? 'Nevasca Forte no Vale!'
            : 'Heavy Blizzard Across the Valley!'
          : lang === 'pt-BR'
          ? 'Tempestade com Trovões Amanhã!'
          : 'Thunderstorm Expected Tomorrow!',
      body:
        lang === 'pt-BR'
          ? 'Prepare o casaco! A tempestade regará 100% das suas plantações externas automaticamente — ótima chance para explorar as Minas ou a Forja!'
          : 'Grab your coat! Tomorrow’s storm will automatically water 100% of your outdoor crops — a great day to delve into the Mines or visit the Forge!',
      accent: '#78C7F0',
    };
  }
  return {
    headline:
      season === 'winter'
        ? lang === 'pt-BR'
          ? 'Neve Suave Amanhã!'
          : 'Gentle Snowfall Tomorrow!'
        : lang === 'pt-BR'
        ? 'Chuva Constante Amanhã!'
        : 'Steady Rain Tomorrow!',
    body:
      lang === 'pt-BR'
        ? 'As nuvens trarão chuva mansa por todo o vale. Suas plantações ao ar livre amanhecerão 100% regadas, poupando toda a sua Energia do regador!'
        : 'Gentle clouds will bring steady rain across the valley. Your outdoor crops will wake up 100% watered, saving all your watering Energy!',
    accent: '#78C7F0',
  };
}

function getSeasonBulletin(season: SeasonId, day: number, lang: 'pt-BR' | 'en') {
  const daysLeft = Math.max(0, DAYS_PER_SEASON - day);
  const nextSeason = NEXT_SEASON_MAP[season];
  const curName = SEASON_NAMES[season][lang];
  const nextName = SEASON_NAMES[nextSeason][lang];

  const festivalLine =
    day === FESTIVAL_DAY
      ? lang === 'pt-BR'
        ? `🎉 HOJE é o Dia do Festival de ${curName} na Praça Central! Visite os moradores e aproveite a celebração!`
        : `🎉 TODAY is the ${curName} Festival in Central Square! Visit the townsfolk and join the celebration!`
      : day < FESTIVAL_DAY
      ? lang === 'pt-BR'
        ? `Faltam ${FESTIVAL_DAY - day} dia(s) para o Festival de ${curName} (Dia ${FESTIVAL_DAY}) na Praça Central.`
        : `${FESTIVAL_DAY - day} day(s) until the ${curName} Festival (Day ${FESTIVAL_DAY}) in Central Square.`
      : lang === 'pt-BR'
      ? `O Festival de ${curName} já aconteceu! Restam ${daysLeft} dia(s) até a chegada de ${nextName}.`
      : `The ${curName} Festival has wrapped up! ${daysLeft} day(s) remain until ${nextName} arrives.`;

  const cropAdvice: Record<SeasonId, { 'pt-BR': string; en: string }> = {
    spring: {
      'pt-BR': 'Colheitas ideais: Nabo da Bruma (rápido e lucrativo) e Morango de Muro (rebrota contínua!).',
      en: 'Ideal crops: Mist Turnip (fast turnaround) and Wall-Strawberry (continuous regrowth!).',
    },
    summer: {
      'pt-BR': 'Colheitas ideais: Trigo Dourado para farinha/pães e Morango de Muro para compotas artesanais.',
      en: 'Ideal crops: Golden Wheat for flour/bread and Wall-Strawberry for artisan jams.',
    },
    autumn: {
      'pt-BR': 'Colheitas ideais: Funcho Cinzento e frutas silvestres para Tortas, Sopas e Hidromel Real.',
      en: 'Ideal crops: Ash Fennel and wild berries for Pies, Soups, and Royal Mead.',
    },
    winter: {
      'pt-BR': 'No Inverno, use a Estufa de Cinzaverde para cultivar o ano todo e aproveite para aprimorar ferramentas e minerar!',
      en: 'During Winter, use Cinzaverde’s Greenhouse for year-round crops and spend clear days mining and upgrading tools!',
    },
  };

  return {
    headline:
      lang === 'pt-BR'
        ? `Boletim de ${curName} — Dia ${day}/${DAYS_PER_SEASON}`
        : `${curName} Bulletin — Day ${day}/${DAYS_PER_SEASON}`,
    festivalLine,
    cropLine: cropAdvice[season][lang],
    transitionWarning:
      daysLeft <= 4
        ? lang === 'pt-BR'
          ? `⚠️ Atenção: ${nextName} chega em apenas ${daysLeft} dia(s)! Planeje suas colheitas.`
          : `⚠️ Heads up: ${nextName} arrives in just ${daysLeft} day(s)! Plan your harvests.`
        : null,
  };
}

export function HouseTvModal({ snapshot, onClose }: HouseTvModalProps) {
  const [channel, setChannel] = useState<TvChannelId>(1);
  const lang = snapshot.language;
  const isXbox = snapshot.activeInput === 'gamepad';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        onClose();
      } else if (e.key === '1') setChannel(1);
      else if (e.key === '2') setChannel(2);
      else if (e.key === '3') setChannel(3);
      else if (e.key === '4') setChannel(4);
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setChannel((prev) => ((prev % 4) + 1) as TvChannelId);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setChannel((prev) => (prev === 1 ? 4 : ((prev - 1) as TvChannelId)));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const weatherBroadcast = getWeatherBroadcast(snapshot.tomorrowWeather, snapshot.season, lang);
  const seasonBulletin = getSeasonBulletin(snapshot.season, snapshot.day, lang);
  const seasonIdx = Math.max(0, ['spring', 'summer', 'autumn', 'winter'].indexOf(snapshot.season));
  const daySeed = snapshot.day + seasonIdx * 28;
  const fitnessTip = FITNESS_TIPS[daySeed % FITNESS_TIPS.length][lang];
  const almanacTip = ALMANAC_TIPS[daySeed % ALMANAC_TIPS.length][lang];

  const channels: ReadonlyArray<{ id: TvChannelId; label: string; icon: typeof Sun }> = [
    {
      id: 1,
      label: lang === 'pt-BR' ? '1 · Previsão do Tempo' : '1 · Weather Forecast',
      icon: snapshot.tomorrowWeather === 'sunny' ? Sun : snapshot.tomorrowWeather === 'fog' ? Wind : CloudRain,
    },
    {
      id: 2,
      label: lang === 'pt-BR' ? '2 · Boletim das Estações' : '2 · Season Bulletin',
      icon: Calendar,
    },
    {
      id: 3,
      label: lang === 'pt-BR' ? '3 · Malhação & Vigor' : '3 · Fitness & Vigor',
      icon: Dumbbell,
    },
    {
      id: 4,
      label: lang === 'pt-BR' ? '4 · Almanaque do Vale' : '4 · Valley Almanac',
      icon: BookOpen,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0B0A]/80 backdrop-blur-[2px] pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'pt-BR' ? 'Televisão da Fazenda' : 'Farmhouse Television'}
    >
      <div className="parchment-frame w-full max-w-2xl p-4 sm:p-5 flex flex-col gap-3.5 text-[#EFE4CE] border-2 border-[#D9B45B]/80">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-[#4A3528]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 shrink-0 bg-[#1D1816] border border-[#D9B45B]/60 flex items-center justify-center">
              <img
                src="/assets/furniture/tv_casa_fazenda.png"
                alt=""
                className="w-10 h-10 object-contain pixel-canvas"
              />
            </div>
            <div className="min-w-0">
              <div className="font-pixel text-[10px] text-[#3FE0A0] uppercase tracking-wider flex items-center gap-1.5">
                <Tv className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'pt-BR' ? 'REDE CINZAVERDE · AO VIVO' : 'CINZAVERDE NETWORK · LIVE'}</span>
              </div>
              <h2 className="font-gothic font-bold text-base sm:text-lg text-[#EFE4CE] truncate">
                {lang === 'pt-BR' ? 'TV da Casa Raiz-Funda' : 'Deep-Root Farmhouse TV'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'pt-BR' ? 'Desligar TV' : 'Turn Off TV'}
            className="parchment-button cursor-pointer p-1.5 text-[#EFE4CE] hover:text-[#D9B45B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Channel Selector Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="tablist">
          {channels.map((ch) => {
            const Icon = ch.icon;
            const active = channel === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setChannel(ch.id)}
                className={`cursor-pointer px-2.5 py-2 font-pixel text-[10px] flex items-center justify-center gap-1.5 text-center transition-colors ${
                  active
                    ? 'bg-[#2C3A33] border-2 border-[#3FE0A0] text-[#3FE0A0]'
                    : 'bg-[#1D1816] border border-[#4A3528] text-[#EFE4CE]/75 hover:border-[#D9B45B]/65'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{ch.label}</span>
              </button>
            );
          })}
        </div>

        {/* Retro CRT Broadcast Screen */}
        <div className="bg-[#12191D] border-2 border-[#4A3528] p-4 sm:p-5 flex flex-col gap-3 min-h-[210px] shadow-[inset_0_0_24px_rgba(0,0,0,0.65)]">
          {channel === 1 && (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-[#2A3D44] pb-2">
                <span className="font-pixel text-[10px] text-[#78C7F0]">
                  {lang === 'pt-BR' ? 'CANAL 1 · PREVISÃO DO TEMPO (AMANHÃ)' : 'CHANNEL 1 · TOMORROW’S WEATHER'}
                </span>
                <span className="font-pixel text-[10px] text-[#D9B45B]">
                  {SEASON_NAMES[snapshot.season][lang]} · {lang === 'pt-BR' ? 'Dia' : 'Day'} {snapshot.day}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 shrink-0 flex items-center justify-center bg-[#1A252B] border border-[#3B5560]"
                  style={{ color: weatherBroadcast.accent }}
                >
                  {snapshot.tomorrowWeather === 'sunny' ? (
                    <Sun className="w-7 h-7" />
                  ) : snapshot.tomorrowWeather === 'fog' ? (
                    <Wind className="w-7 h-7" />
                  ) : (
                    <CloudRain className="w-7 h-7" />
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3
                    className="font-gothic font-bold text-base sm:text-lg"
                    style={{ color: weatherBroadcast.accent }}
                  >
                    {weatherBroadcast.headline}
                  </h3>
                  <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/90 leading-relaxed">
                    {weatherBroadcast.body}
                  </p>
                </div>
              </div>
            </>
          )}

          {channel === 2 && (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-[#2A3D44] pb-2">
                <span className="font-pixel text-[10px] text-[#F2C94C]">
                  {lang === 'pt-BR' ? 'CANAL 2 · BOLETIM DAS ESTAÇÕES' : 'CHANNEL 2 · SEASONAL BULLETIN'}
                </span>
                <span className="font-pixel text-[10px] text-[#3FE0A0]">
                  {lang === 'pt-BR' ? `Dia ${snapshot.day} / 28` : `Day ${snapshot.day} / 28`}
                </span>
              </div>
              <h3 className="font-gothic font-bold text-base sm:text-lg text-[#F2C94C]">
                {seasonBulletin.headline}
              </h3>
              <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/90 leading-relaxed">
                {seasonBulletin.festivalLine}
              </p>
              <p className="font-ui text-xs sm:text-sm text-[#9FE6C5] leading-relaxed">
                {seasonBulletin.cropLine}
              </p>
              {seasonBulletin.transitionWarning && (
                <div className="px-3 py-1.5 bg-[#33261A] border border-[#E8A849]/75 font-pixel text-[10px] text-[#F2C94C]">
                  {seasonBulletin.transitionWarning}
                </div>
              )}
            </>
          )}

          {channel === 3 && (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-[#2A3D44] pb-2">
                <span className="font-pixel text-[10px] text-[#3FE0A0]">
                  {lang === 'pt-BR' ? 'CANAL 3 · MALHAÇÃO & VIGOR' : 'CHANNEL 3 · FITNESS & VIGOR'}
                </span>
                <span className="font-pixel text-[10px] text-[#EFE4CE]/70">
                  {lang === 'pt-BR' ? 'Academia Ferro & Vigor' : 'Iron & Vigor Gym'}
                </span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 shrink-0 flex items-center justify-center bg-[#1A252B] border border-[#3FE0A0]/60 text-[#3FE0A0]">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-gothic font-bold text-base text-[#3FE0A0]">
                    {lang === 'pt-BR' ? 'Dica de Saúde & Energia do Dia' : 'Today’s Health & Stamina Tip'}
                  </h3>
                  <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/90 leading-relaxed">
                    {fitnessTip}
                  </p>
                  <p className="font-pixel text-[10px] text-[#D9B45B] pt-1">
                    {lang === 'pt-BR'
                      ? `Sua Energia atual: ${snapshot.energy}/${snapshot.maxEnergy}`
                      : `Your current Energy: ${snapshot.energy}/${snapshot.maxEnergy}`}
                  </p>
                </div>
              </div>
            </>
          )}

          {channel === 4 && (
            <>
              <div className="flex items-center justify-between gap-2 border-b border-[#2A3D44] pb-2">
                <span className="font-pixel text-[10px] text-[#E39CF7]">
                  {lang === 'pt-BR' ? 'CANAL 4 · ALMANAQUE DO VALE' : 'CHANNEL 4 · VALLEY ALMANAC'}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-[#D9B45B]" aria-hidden="true" />
              </div>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 shrink-0 flex items-center justify-center bg-[#1A252B] border border-[#E39CF7]/60 text-[#E39CF7]">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-gothic font-bold text-base text-[#E39CF7]">
                    {lang === 'pt-BR' ? 'Segredos & Sabedoria de Cinzaverde' : 'Secrets & Lore of Cinzaverde'}
                  </h3>
                  <p className="font-ui text-xs sm:text-sm text-[#EFE4CE]/90 leading-relaxed">
                    {almanacTip}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Controls */}
        <div className="pt-2 border-t border-[#4A3528] flex flex-wrap items-center justify-between gap-2 font-pixel text-[10px] sm:text-xs text-[#EFE4CE]/80">
          <span className="inline-flex items-center gap-1.5">
            <ControlPromptBadge isXbox={isXbox} xboxButton="LBRB" keyboardKey="1-4 / ← →" />
            <span>{lang === 'pt-BR' ? 'Trocar Canal' : 'Switch Channel'}</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="parchment-button cursor-pointer px-3 py-1 font-pixel text-[10px] text-[#D9B45B] inline-flex items-center gap-1.5"
          >
            <ControlPromptBadge isXbox={isXbox} xboxButton="B" keyboardKey="Esc" />
            <span>{lang === 'pt-BR' ? 'Desligar TV' : 'Turn Off TV'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
