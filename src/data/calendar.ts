import type { Language } from '../game/config';
import type { NpcId } from '../relationships';
import type { SeasonId, WeatherId } from '../time';
import { FESTIVAL_DAY } from '../time';
export { FESTIVAL_DAY };

export type SeasonalFestivalId =
  | 'harvest_fair'
  | 'lantern_regatta'
  | 'mist_lanterns'
  | 'mist_gala';

export interface NpcBirthdayEntry {
  npcId: NpcId;
  season: SeasonId;
  day: number; // 1..28 (never collides with Day 14 Festival)
}

export interface SeasonalFestivalDef {
  id: SeasonalFestivalId;
  season: SeasonId;
  day: number;
  titles: Record<Language, string>;
  locations: Record<Language, string>;
  descriptions: Record<Language, string>;
  rewardsSummary: Record<Language, string>;
  rewardGold: number;
  requiresDancePartner?: boolean;
}

/**
 * Fixed unique birthdays across the 4 seasons (28 days each) for all 22 NPCs of Cinzaverde.
 * Giving ANY gift on an NPC's birthday awards 3x Friendship/Love points + exclusive dialogue!
 */
export const NPC_BIRTHDAYS: readonly NpcBirthdayEntry[] = [
  // Primavera (Spring)
  { npcId: 'clara', season: 'spring', day: 4 },
  { npcId: 'lucas', season: 'spring', day: 8 },
  { npcId: 'bartolomeu', season: 'spring', day: 11 },
  { npcId: 'samira', season: 'spring', day: 18 },
  { npcId: 'gideon', season: 'spring', day: 22 },
  { npcId: 'bento', season: 'spring', day: 26 },

  // Verão (Summer)
  { npcId: 'sofia', season: 'summer', day: 3 },
  { npcId: 'mateus', season: 'summer', day: 7 },
  { npcId: 'bruto', season: 'summer', day: 12 },
  { npcId: 'rafael', season: 'summer', day: 19 },
  { npcId: 'camila', season: 'summer', day: 24 },

  // Outono (Autumn)
  { npcId: 'helena', season: 'autumn', day: 5 },
  { npcId: 'vespera', season: 'autumn', day: 10 },
  { npcId: 'silas', season: 'autumn', day: 17 },
  { npcId: 'tenorio', season: 'autumn', day: 21 },
  { npcId: 'beatriz', season: 'autumn', day: 26 },

  // Inverno (Winter)
  { npcId: 'joselia', season: 'winter', day: 3 },
  { npcId: 'marcos', season: 'winter', day: 8 },
  { npcId: 'valentin', season: 'winter', day: 9 },
  { npcId: 'henrique', season: 'winter', day: 16 },
  { npcId: 'livia', season: 'winter', day: 20 },
  { npcId: 'maria_helena', season: 'winter', day: 24 },
  { npcId: 'arthur', season: 'winter', day: 27 },
];

/**
 * The 4 Grand Seasonal Festivals of Cinzaverde — held on Day 14 of every season.
 */
export const SEASONAL_FESTIVALS: Record<SeasonId, SeasonalFestivalDef> = {
  spring: {
    id: 'harvest_fair',
    season: 'spring',
    day: FESTIVAL_DAY,
    titles: {
      'pt-BR': 'Feira da Colheita de Cinzaverde',
      en: 'Cinzaverde Harvest Fair',
    },
    locations: {
      'pt-BR': 'Praça Central (Bandeirinhas & Coreto)',
      en: 'Central Square (Bunting Flags & Gazebo)',
    },
    descriptions: {
      'pt-BR':
        'A Praça Central ganha bandeirinhas coloridas! Traga sua melhor colheita ou artesanato para o julgamento de Dona Clara e do Prefeito Bartolomeu e conquiste o Troféu da Colheita.',
      en: 'Central Square blooms with colorful bunting! Submit your finest harvest or artisan craft to Dona Clara and Mayor Bartolomeu to claim the Harvest Trophy.',
    },
    rewardsSummary: {
      'pt-BR': '+250 Ouro, +1 Selo Cívico & +35 Amizade com toda a cidade',
      en: '+250 Gold, +1 Civic Seal & +35 Friendship town-wide',
    },
    rewardGold: 250,
  },
  summer: {
    id: 'lantern_regatta',
    season: 'summer',
    day: FESTIVAL_DAY,
    titles: {
      'pt-BR': 'Regata das Lanternas no Rio',
      en: 'River Lantern Regatta',
    },
    locations: {
      'pt-BR': 'Margens do Rio & Píer da Praia',
      en: 'Riverbanks & Mist Pier',
    },
    descriptions: {
      'pt-BR':
        'Sob o calor dourado do verão, moradores lançam barquinhos iluminados pela correnteza do Rio de Cinzaverde até o mar. Participe da regata com Mateus e Sofia!',
      en: 'Under golden summer skies, townsfolk launch glowing paper boats down the Cinzaverde River to the sea. Join the regatta alongside Mateus and Sofia!',
    },
    rewardsSummary: {
      'pt-BR': '+300 Ouro, +100 Energia & +30 Amizade com o vale',
      en: '+300 Gold, +100 Energy & +30 Friendship across the valley',
    },
    rewardGold: 300,
  },
  autumn: {
    id: 'mist_lanterns',
    season: 'autumn',
    day: FESTIVAL_DAY,
    titles: {
      'pt-BR': 'Noite das Lanternas da Bruma',
      en: 'Night of the Mist Lanterns',
    },
    locations: {
      'pt-BR': 'Largo da Igreja & Cemitério Antigo',
      en: 'Church Square & Old Graveyard',
    },
    descriptions: {
      'pt-BR':
        'Velas douradas e luzes esmeralda iluminam a Igreja e o Cemitério enquanto Padre Tenório e a Bruxa Vespera contam as lendas secretas da fundação do vale.',
      en: 'Golden candles and emerald lanterns illuminate Church Square and the Graveyard as Father Tenório and Witch Vespera share secret valley founding lore.',
    },
    rewardsSummary: {
      'pt-BR': '+280 Ouro, Elixir da Bruma & +50 Amizade com Vespera e Tenório',
      en: '+280 Gold, Mist Elixir & +50 Friendship with Vespera & Tenório',
    },
    rewardGold: 280,
  },
  winter: {
    id: 'mist_gala',
    season: 'winter',
    day: FESTIVAL_DAY,
    titles: {
      'pt-BR': 'Baile de Gala da Bruma',
      en: 'Winter Mist Gala Ball',
    },
    locations: {
      'pt-BR': 'Salão da Praça (Anfitriões: Samira & Valentin)',
      en: 'Square Gala Hall (Hosted by Samira & Valentin)',
    },
    descriptions: {
      'pt-BR':
        'Samira e Valentin iluminam o inverno com música, seda e champanhe de frutas silvestres! Convide um dos 6 pretendentes secretos (3+ corações) para dançar sob a neve e ganhar um grande bônus de Amor.',
      en: 'Samira and Valentin brighten winter with music, silk, and wild-berry cider! Invite one of the 6 secret romance candidates (3+ hearts) to dance under the snow for a major Love bonus.',
    },
    rewardsSummary: {
      'pt-BR': '+350 Ouro, +40 Amizade com Samira & Valentin (+120 Amor com par!)',
      en: '+350 Gold, +40 Friendship with Samira & Valentin (+120 Love with partner!)',
    },
    rewardGold: 350,
    requiresDancePartner: true,
  },
};

export function getBirthdaysOn(season: SeasonId, day: number): NpcBirthdayEntry[] {
  return NPC_BIRTHDAYS.filter((b) => b.season === season && b.day === day);
}

export function getNpcBirthday(npcId: NpcId): NpcBirthdayEntry | null {
  return NPC_BIRTHDAYS.find((b) => b.npcId === npcId) ?? null;
}

export function isNpcBirthday(npcId: NpcId, season: SeasonId, day: number): boolean {
  return NPC_BIRTHDAYS.some((b) => b.npcId === npcId && b.season === season && b.day === day);
}

export function getFestivalForSeason(season: SeasonId): SeasonalFestivalDef {
  return SEASONAL_FESTIVALS[season];
}

export function getSeasonLabel(season: SeasonId, language: Language): string {
  const map: Record<SeasonId, Record<Language, string>> = {
    spring: { 'pt-BR': 'Primavera', en: 'Spring' },
    summer: { 'pt-BR': 'Verão', en: 'Summer' },
    autumn: { 'pt-BR': 'Outono', en: 'Autumn' },
    winter: { 'pt-BR': 'Inverno', en: 'Winter' },
  };
  return map[season][language];
}

export function getWeatherLabel(
  weather: WeatherId,
  season: SeasonId,
  language: Language
): string {
  if (season === 'winter') {
    if (weather === 'rain') return language === 'pt-BR' ? 'Neve Suave' : 'Light Snow';
    if (weather === 'storm') return language === 'pt-BR' ? 'Nevasca' : 'Snowstorm';
  }
  const map: Record<WeatherId, Record<Language, string>> = {
    sunny: { 'pt-BR': 'Ensolarado', en: 'Sunny' },
    rain: { 'pt-BR': 'Chuva', en: 'Rain' },
    storm: { 'pt-BR': 'Tempestade', en: 'Storm' },
    fog: { 'pt-BR': 'Neblina Densa', en: 'Dense Fog' },
  };
  return map[weather][language];
}
