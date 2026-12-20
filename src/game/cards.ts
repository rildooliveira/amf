import { AssetKey } from '../assetManager';
import { Language, MapId, WORLD } from './config';

export type CardSeason = 'spring' | 'summer' | 'autumn' | 'winter';

export interface CardChapterDef {
  id: number; // 1..10
  startId: number;
  endId: number;
  accentColor: string;
  season: CardSeason;
  titles: Record<Language, string>;
  subtitles: Record<Language, string>;
}

export interface CardMilestoneDef {
  threshold: 10 | 25 | 50 | 75 | 100;
  sellBonusPct: number;
  maxEnergyBonus: number;
  speedBonusPct: number;
  luckBonusPct: number;
  combatPct: number;
  labels: Record<Language, string>;
  rewards: Record<Language, string>;
}

export interface LegendCardDefinition {
  id: number;
  chapter: number; // 1..10
  roman: string;
  season: CardSeason;
  accentColor: string;
  assetKey?: AssetKey;
  names: Record<Language, string>;
  titles: Record<Language, string>;
  region: Record<Language, string>;
  lore: Record<Language, string>;
  passiveBonus: Record<Language, string>;
  hint: Record<Language, string>;
}

export interface WorldCardPickup {
  cardId: number;
  season: CardSeason;
  mapId: MapId;
  x: number;
  y: number;
  interactRadius: number;
  collected: boolean;
  /** When true, the card only materializes & glows during night (20:00–02:00) */
  nightOnly: boolean;
  /** When true, materializes at dusk/night (after 17:00) */
  eveningOnly?: boolean;
  /** Optional subtle micro-glint reveal radius (in world px, e.g. 64 = 2 tiles) */
  proximityRevealRadius?: number;
}

export const CARD_SEASONS_ORDER: readonly CardSeason[] = ['spring', 'summer', 'autumn', 'winter'];

export const CARD_SEASON_META: Record<
  CardSeason,
  {
    labels: Record<Language, string>;
    startId: number;
    endId: number;
    accentColor: string;
  }
> = {
  spring: {
    labels: { 'pt-BR': 'Primavera', en: 'Spring' },
    startId: 1,
    endId: 25,
    accentColor: '#3FE0A0',
  },
  summer: {
    labels: { 'pt-BR': 'Verão', en: 'Summer' },
    startId: 26,
    endId: 50,
    accentColor: '#F2C94C',
  },
  autumn: {
    labels: { 'pt-BR': 'Outono', en: 'Autumn' },
    startId: 51,
    endId: 75,
    accentColor: '#E88A49',
  },
  winter: {
    labels: { 'pt-BR': 'Inverno', en: 'Winter' },
    startId: 76,
    endId: 100,
    accentColor: '#7EC8E3',
  },
};

/**
 * Maps every Legend Card (#001..#100) into an exact 25-cards-per-season distribution:
 * Spring: 1–25 | Summer: 26–50 | Autumn: 51–75 | Winter: 76–100.
 */
export function getCardSeasonForId(cardId: number): CardSeason {
  if (cardId <= 25) return 'spring';
  if (cardId <= 50) return 'summer';
  if (cardId <= 75) return 'autumn';
  return 'winter';
}

/**
 * Dedicated exclusive Secret Cards earned ONLY from specific minigames & arcade machines
 * (never granted randomly by unrelated drops or loose ground pickups).
 */
export const MATHEUS_MINIGAME_CARD_IDS = {
  flag_quiz: 13, // Carta País Matheus
  country_quiz: 14, // Carta Atlas dos Continentes
  rps_game: 15, // Carta Mão Relâmpago
} as const;

export const CAMILA_DANCE_CARD_ID = 16;

export interface ArcadeCardTargetDef {
  gameId:
    | 'arcade_shooter'
    | 'arcade_snake'
    | 'arcade_breakout'
    | 'arcade_fishing'
    | 'arcade_racing'
    | 'arcade_memory'
    | 'arcade_claw';
  cardId: number;
  targetScore: number;
  metric: 'score' | 'plushies';
  machineNames: Record<Language, string>;
}

export const ARCADE_CARD_TARGETS: readonly ArcadeCardTargetDef[] = [
  {
    gameId: 'arcade_shooter',
    cardId: 17,
    targetScore: 250,
    metric: 'score',
    machineNames: { 'pt-BR': 'Chuva de Meteoros', en: 'Meteor Shower' },
  },
  {
    gameId: 'arcade_snake',
    cardId: 18,
    targetScore: 150,
    metric: 'score',
    machineNames: { 'pt-BR': 'Cobra da Bruma', en: 'Mist Serpent' },
  },
  {
    gameId: 'arcade_breakout',
    cardId: 19,
    targetScore: 300,
    metric: 'score',
    machineNames: { 'pt-BR': 'Quebra-Blocos Arcano', en: 'Arcane Breakout' },
  },
  {
    gameId: 'arcade_fishing',
    cardId: 20,
    targetScore: 160,
    metric: 'score',
    machineNames: { 'pt-BR': 'Pesca Relâmpago', en: 'Lightning Fishing' },
  },
  {
    gameId: 'arcade_racing',
    cardId: 21,
    targetScore: 240,
    metric: 'score',
    machineNames: { 'pt-BR': 'Corrida de Carroças', en: 'Wagon Rush' },
  },
  {
    gameId: 'arcade_memory',
    cardId: 22,
    targetScore: 100,
    metric: 'score',
    machineNames: { 'pt-BR': 'Memória das Runas', en: 'Rune Memory' },
  },
  {
    gameId: 'arcade_claw',
    cardId: 23,
    targetScore: 3,
    metric: 'plushies',
    machineNames: { 'pt-BR': 'Garra de Esferas', en: 'Capsule Claw' },
  },
];

export const ARCADE_CARD_TARGET_BY_GAME: Record<string, ArcadeCardTargetDef> = Object.fromEntries(
  ARCADE_CARD_TARGETS.map((entry) => [entry.gameId, entry])
);

export const RESERVED_EXCLUSIVE_CARD_IDS = new Set<number>([
  MATHEUS_MINIGAME_CARD_IDS.flag_quiz,
  MATHEUS_MINIGAME_CARD_IDS.country_quiz,
  MATHEUS_MINIGAME_CARD_IDS.rps_game,
  CAMILA_DANCE_CARD_ID,
  ...ARCADE_CARD_TARGETS.map((a) => a.cardId),
]);

export const CARD_CHAPTERS: readonly CardChapterDef[] = [
  {
    id: 1,
    startId: 1,
    endId: 10,
    accentColor: '#3FE0A0',
    season: 'spring',
    titles: { 'pt-BR': 'Cap. I · Raiz-Funda', en: 'Ch. I · Deep-Root' },
    subtitles: { 'pt-BR': 'Fazenda & Origens do Pacto', en: 'Farmstead & Origins of the Pact' },
  },
  {
    id: 2,
    startId: 11,
    endId: 20,
    accentColor: '#D9B45B',
    season: 'spring',
    titles: { 'pt-BR': 'Cap. II · Praça Central', en: 'Ch. II · Central Square' },
    subtitles: { 'pt-BR': 'Prefeitura, Lojas & Ofícios', en: 'Town Hall, Shops & Crafts' },
  },
  {
    id: 3,
    startId: 21,
    endId: 30,
    accentColor: '#6EA057',
    season: 'summer',
    titles: { 'pt-BR': 'Cap. III · Bosque', en: 'Ch. III · Woods' },
    subtitles: { 'pt-BR': 'Bosque dos Sussurros & Menires', en: 'Whispering Woods & Menhirs' },
  },
  {
    id: 4,
    startId: 31,
    endId: 40,
    accentColor: '#6EC6E6',
    season: 'summer',
    titles: { 'pt-BR': 'Cap. IV · Rio & Cachoeira', en: 'Ch. IV · River & Falls' },
    subtitles: { 'pt-BR': 'Nascente, Estaleiro & Águas Claras', en: 'River Source, Shipyard & Clear Waters' },
  },
  {
    id: 5,
    startId: 41,
    endId: 50,
    accentColor: '#C2CFDE',
    season: 'autumn',
    titles: { 'pt-BR': 'Cap. V · Pedreira', en: 'Ch. V · Quarry' },
    subtitles: { 'pt-BR': 'Pedreira do Norte & Mármore', en: 'Northern Quarry & Marble' },
  },
  {
    id: 6,
    startId: 51,
    endId: 60,
    accentColor: '#E8A849',
    season: 'autumn',
    titles: { 'pt-BR': 'Cap. VI · Minas', en: 'Ch. VI · Mines' },
    subtitles: { 'pt-BR': 'Minas Profundas (5 Andares)', en: 'Deep Mines (5 Floors)' },
  },
  {
    id: 7,
    startId: 61,
    endId: 70,
    accentColor: '#D9B45B',
    season: 'autumn',
    titles: { 'pt-BR': 'Cap. VII · Igreja & Cripta', en: 'Ch. VII · Church & Crypt' },
    subtitles: { 'pt-BR': 'Capela, Cemitério & Catacumbas', en: 'Chapel, Graveyard & Catacombs' },
  },
  {
    id: 8,
    startId: 71,
    endId: 80,
    accentColor: '#9E77E8',
    season: 'winter',
    titles: { 'pt-BR': 'Cap. VIII · Esgotos', en: 'Ch. VIII · Sewers' },
    subtitles: { 'pt-BR': 'Galerias Urbanas & Sombras', en: 'Urban Sewers & Shadows' },
  },
  {
    id: 9,
    startId: 81,
    endId: 90,
    accentColor: '#3FE0A0',
    season: 'winter',
    titles: { 'pt-BR': 'Cap. IX · Pântano', en: 'Ch. IX · Swamp' },
    subtitles: { 'pt-BR': 'Pântano da Bruma & Bruxa Vespera', en: 'Mist Swamp & Witch Vespera' },
  },
  {
    id: 10,
    startId: 91,
    endId: 100,
    accentColor: '#F2C94C',
    season: 'winter',
    titles: { 'pt-BR': 'Cap. X · Cais & Lendas', en: 'Ch. X · Pier & Legends' },
    subtitles: { 'pt-BR': 'Pesca Rara, Farol & Mistérios', en: 'Rare Fishing, Lighthouse & Mysteries' },
  },
];

export const CARD_MILESTONES: readonly CardMilestoneDef[] = [
  {
    threshold: 10,
    sellBonusPct: 5,
    maxEnergyBonus: 0,
    speedBonusPct: 0,
    luckBonusPct: 5,
    combatPct: 0,
    labels: { 'pt-BR': '10 Cartas', en: '10 Cards' },
    rewards: { 'pt-BR': '+5% Venda & +5% Sorte', en: '+5% Sell Value & +5% Luck' },
  },
  {
    threshold: 25,
    sellBonusPct: 10,
    maxEnergyBonus: 15,
    speedBonusPct: 0,
    luckBonusPct: 10,
    combatPct: 0,
    labels: { 'pt-BR': '25 Cartas', en: '25 Cards' },
    rewards: { 'pt-BR': '+10% Venda & +15 Energia Máx.', en: '+10% Sell Value & +15 Max Energy' },
  },
  {
    threshold: 50,
    sellBonusPct: 15,
    maxEnergyBonus: 25,
    speedBonusPct: 8,
    luckBonusPct: 15,
    combatPct: 5,
    labels: { 'pt-BR': '50 Cartas', en: '50 Cards' },
    rewards: { 'pt-BR': '+8% Velocidade & +15% Sorte', en: '+8% Speed & +15% Luck' },
  },
  {
    threshold: 75,
    sellBonusPct: 20,
    maxEnergyBonus: 35,
    speedBonusPct: 10,
    luckBonusPct: 20,
    combatPct: 15,
    labels: { 'pt-BR': '75 Cartas', en: '75 Cards' },
    rewards: { 'pt-BR': '+15% ATQ/DEF & +35 Energia', en: '+15% ATK/DEF & +35 Energy' },
  },
  {
    threshold: 100,
    sellBonusPct: 30,
    maxEnergyBonus: 50,
    speedBonusPct: 15,
    luckBonusPct: 30,
    combatPct: 25,
    labels: { 'pt-BR': '100 Cartas', en: '100 Cards' },
    rewards: {
      'pt-BR': 'Lenda Suprema: +30% Venda, +50 Energia, +25% ATQ/DEF',
      en: 'Supreme Legend: +30% Sell, +50 Energy, +25% ATK/DEF',
    },
  },
];

export interface CardMilestoneBonuses {
  sellBonusPct: number;
  maxEnergyBonus: number;
  speedBonusPct: number;
  luckBonusPct: number;
  combatPct: number;
  highestThreshold: number;
}

export function getCardMilestoneBonuses(unlockedCount: number): CardMilestoneBonuses {
  let highest: CardMilestoneDef | null = null;
  for (const m of CARD_MILESTONES) {
    if (unlockedCount >= m.threshold) {
      highest = m;
    }
  }
  if (!highest) {
    return {
      sellBonusPct: 0,
      maxEnergyBonus: 0,
      speedBonusPct: 0,
      luckBonusPct: 0,
      combatPct: 0,
      highestThreshold: 0,
    };
  }
  return {
    sellBonusPct: highest.sellBonusPct,
    maxEnergyBonus: highest.maxEnergyBonus,
    speedBonusPct: highest.speedBonusPct,
    luckBonusPct: highest.luckBonusPct,
    combatPct: highest.combatPct,
    highestThreshold: highest.threshold,
  };
}

function toRomanNumeral(num: number): string {
  const map: Array<[number, string]> = [
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = num;
  let out = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

const CORE_12_CARDS: LegendCardDefinition[] = [
  {
    id: 1,
    chapter: 1,
    roman: 'I',
    season: 'spring',
    accentColor: '#3FE0A0',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Semente da Bruma', en: 'The Mist Seed' },
    titles: { 'pt-BR': 'Carta #001 · Primavera', en: 'Card #001 · Spring' },
    region: { 'pt-BR': 'Fazenda Raiz-Funda', en: 'Deep-Root Farm' },
    lore: {
      'pt-BR':
        'Encontrada junto à fresta rúnica do Celeiro Antigo. Dizem que a primeira semente de Alistair Vane germinou sem sol, nutrida apenas pela névoa esmeralda.',
      en: 'Found beside the runic threshold of the Ancient Barn. Legend says Alistair Vane’s first seed sprouted without sunlight, nourished solely by emerald mist.',
    },
    passiveBonus: {
      'pt-BR': '+10% no valor de venda de todas as colheitas.',
      en: '+10% sell value on all harvested crops.',
    },
    hint: {
      'pt-BR': 'Colha safras na Fazenda Raiz-Funda ou complete Decretos Cívicos.',
      en: 'Harvest crops on Deep-Root Farm or complete Civic Decrees.',
    },
  },
  {
    id: 2,
    chapter: 1,
    roman: 'II',
    season: 'spring',
    accentColor: '#3FE0A0',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Espantalho Vivo', en: 'The Living Scarecrow' },
    titles: { 'pt-BR': 'Carta #002 · Fazenda Raiz-Funda', en: 'Card #002 · Deep-Root Farm' },
    region: { 'pt-BR': 'Colheitas & Remessas da Fazenda', en: 'Farm Harvests & Shipments' },
    lore: {
      'pt-BR':
        'Quando Alistair Vane ergueu a última cerca de Raiz-Funda, selou em palha e cinza de lampião uma promessa silenciosa: enquanto a bruma correr na fazenda à noite, Gideão vigiará o Portão Leste.',
      en: 'When Alistair Vane raised the final fence of Deep-Root Farm, he bound a quiet vow in straw and lantern ash: so long as mist gathers across the farm after dusk, Gideon will watch the East Gate.',
    },
    passiveBonus: {
      'pt-BR': 'Revela fagulhas esmeralda sutis nas noites de névoa e +20% nas remessas.',
      en: 'Reveals subtle emerald shimmer across misty nights and +20% shipping bonus.',
    },
    hint: {
      'pt-BR': 'Colha plantações maduras na Fazenda ou venda colheitas na Caixa de Remessa.',
      en: 'Harvest ripe crops on your Farm or ship produce in the Shipping Box.',
    },
  },
  {
    id: 3,
    chapter: 1,
    roman: 'III',
    season: 'spring',
    accentColor: '#D9B45B',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Carimbo Perdido', en: 'The Lost Stamp' },
    titles: { 'pt-BR': 'Carta #003 · Praça Central', en: 'Card #003 · Cinzaverde Square' },
    region: { 'pt-BR': 'Prefeitura & Obras Cívicas', en: 'Town Hall & Civic Works' },
    lore: {
      'pt-BR':
        'Reza a crônica que Alistair Vane entregou o selo original de isenção da Fazenda Raiz-Funda aos cidadãos que reconstruíssem a vila com trabalho honesto.',
      en: 'Chronicles say Alistair Vane entrusted Deep-Root Farm’s original tax-exemption seal to citizens who rebuild the town through honest civic work.',
    },
    passiveBonus: {
      'pt-BR': 'Prestígio cívico reconhecido nos arquivos de Cinzaverde.',
      en: 'Civic standing recognized across the Cinzaverde archives.',
    },
    hint: {
      'pt-BR': 'Conclua Decretos Cívicos, Obras do Vale ou missões de moradores.',
      en: 'Complete Civic Decrees, Valley Projects, or villager secret quests.',
    },
  },
  {
    id: 4,
    chapter: 1,
    roman: 'IV',
    season: 'spring',
    accentColor: '#E8A849',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Fermento de Ouro', en: 'The Golden Yeast' },
    titles: { 'pt-BR': 'Carta #004 · Culinária & Padaria', en: 'Card #004 · Cooking & Bakery' },
    region: { 'pt-BR': 'Lareira & Padaria da Clara', en: "Hearth & Clara's Bakery" },
    lore: {
      'pt-BR':
        'Alistair presenteou a família Moinho com a primeira isca de fermento dourado, celebrando cada receita preparada com carinho na lareira.',
      en: 'Alistair gifted the Moinho family their very first golden yeast starter, celebrating every meal cooked with care over the hearth.',
    },
    passiveBonus: {
      'pt-BR': 'Aroma de pão quente que inspira fartura na cozinha e no campo.',
      en: 'Warm hearth aroma inspiring abundance in kitchen and field.',
    },
    hint: {
      'pt-BR': 'Prepare receitas na Lareira ou complete pedidos culinários dos moradores.',
      en: 'Cook recipes at your Fireplace or complete villagers’ culinary requests.',
    },
  },
  {
    id: 5,
    chapter: 1,
    roman: 'V',
    season: 'spring',
    accentColor: '#A65238',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta da Engrenagem Silenciosa', en: 'The Silent Gear' },
    titles: { 'pt-BR': 'Carta #005 · Forja & Desafios', en: 'Card #005 · Forge & Challenges' },
    region: { 'pt-BR': 'Oficinas & Queda de Braço', en: 'Workshops & Arm Wrestling' },
    lore: {
      'pt-BR':
        'Dizem que Alistair Vane forjou esta engrenagem sem dentes ruidosos para premiar artesãos e atletas de pulso firme em Cinzaverde.',
      en: 'Legend says Alistair Vane cast this noiseless brass gear to reward steady-handed artisans and athletes across Cinzaverde.',
    },
    passiveBonus: {
      'pt-BR': 'Oficinas e engrenagens de Raiz-Funda operam com precisão silenciosa.',
      en: 'Workshops and gears across Deep-Root Farm turn with quiet precision.',
    },
    hint: {
      'pt-BR': 'Vença desafios na Taberna, Queda de Braço com Mestre Bruto ou missões de ofício.',
      en: 'Win Tavern minigames, Master Bruto’s Arm Wrestling, or crafting quests.',
    },
  },
  {
    id: 6,
    chapter: 1,
    roman: 'VI',
    season: 'summer',
    accentColor: '#3FE0A0',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Frasco Proibido', en: 'The Forbidden Vial Card' },
    titles: { 'pt-BR': 'Carta #006 · Bosque dos Sussurros', en: 'Card #006 · Whispering Woods' },
    region: { 'pt-BR': 'Coleta no Bosque dos Sussurros', en: 'Whispering Woods Foraging' },
    lore: {
      'pt-BR':
        'O rótulo manuscrito por Alistair Vane adverte que a essência esmeralda só se revela a quem colhe ervas, flores e madeira respeitando o bosque.',
      en: 'Alistair Vane’s label warns that emerald essence reveals itself only to hands that forage herbs, flowers, and timber with respect for the woods.',
    },
    passiveBonus: {
      'pt-BR': 'Aguça o olhar botânico ao coletar cogumelos e ervas raras.',
      en: 'Sharpens botanical intuition when foraging rare mushrooms and herbs.',
    },
    hint: {
      'pt-BR': 'Colete flores, frutos e madeira no Bosque dos Sussurros ou conclua missões do Bosque.',
      en: 'Forage herbs, berries, and timber in Whispering Woods or finish forest quests.',
    },
  },
  {
    id: 7,
    chapter: 1,
    roman: 'VII',
    season: 'summer',
    accentColor: '#D9B45B',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta dos Menires', en: 'The Menhir Card' },
    titles: { 'pt-BR': 'Carta #007 · Bosque dos Sussurros', en: 'Card #007 · Whispering Woods' },
    region: { 'pt-BR': 'Harmonia do Bosque & Conquistas', en: 'Woods Harmony & Achievements' },
    lore: {
      'pt-BR':
        'Homenageia o círculo de pedras antigas onde as raízes da Fazenda Raiz-Funda encontram o Bosque dos Sussurros.',
      en: 'Honors the ancient standing-stone circle where Deep-Root Farm’s roots meet Whispering Woods.',
    },
    passiveBonus: {
      'pt-BR': 'Harmoniza a energia do Bosque dos Sussurros e fortalece a Sabedoria.',
      en: 'Harmonizes the energy of Whispering Woods and strengthens Wisdom.',
    },
    hint: {
      'pt-BR': 'Desbloqueie conquistas, colha no Bosque ou complete Projetos de Restauração.',
      en: 'Unlock achievements, forage in the Woods, or complete Valley Restoration Projects.',
    },
  },
  {
    id: 8,
    chapter: 1,
    roman: 'VIII',
    season: 'autumn',
    accentColor: '#D9B45B',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta da Página Arrancada', en: 'The Torn Page' },
    titles: { 'pt-BR': 'Carta #008 · Praça da Igreja', en: 'Card #008 · Church Square' },
    region: { 'pt-BR': 'Lápides & Museu de Cinzaverde', en: 'Tombstones & Cinzaverde Museum' },
    lore: {
      'pt-BR':
        'Folha arrancada do diário de Alistair Vane preservando preces antigas pela proteção das colheitas sob a bruma esmeralda.',
      en: "A torn leaf from Alistair Vane's journal preserving ancient prayers for harvests sheltered beneath the emerald mist.",
    },
    passiveBonus: {
      'pt-BR': 'Desperta +1 Sabedoria / Arcano e inspira serenidade no vale.',
      en: 'Grants +1 Wisdom / Arcane and inspires quiet serenity across the valley.',
    },
    hint: {
      'pt-BR': 'Restaure lápides no Cemitério ou doe relíquias ao Museu de Cinzaverde.',
      en: 'Restore tombstones in the Graveyard or donate relics to the Cinzaverde Museum.',
    },
  },
  {
    id: 9,
    chapter: 1,
    roman: 'IX',
    season: 'autumn',
    accentColor: '#E8A849',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta da Maré Baixa', en: 'The Low-Tide Card' },
    titles: { 'pt-BR': 'Carta #009 · Cais da Neblina', en: 'Card #009 · Mist Pier' },
    region: { 'pt-BR': 'Pescaria no Cais da Neblina', en: 'Mist Pier Fishing' },
    lore: {
      'pt-BR':
        'Alistair selou esta carta como recompensa para os pescadores pacientes que desafiam as correntezas do Cais da Neblina e do Rio.',
      en: 'Alistair sealed this card as a reward for patient anglers who brave the currents of Mist Pier and the River.',
    },
    passiveBonus: {
      'pt-BR': 'Atrai cardumes serenos ao entardecer no Cais da Neblina.',
      en: 'Draws calm shoals at twilight along Mist Pier.',
    },
    hint: {
      'pt-BR': 'Pesque peixes no Cais da Neblina, na Cachoeira ou no Rio da Fazenda.',
      en: 'Catch fish at Mist Pier, the Waterfall, or the Farm River.',
    },
  },
  {
    id: 10,
    chapter: 1,
    roman: 'X',
    season: 'autumn',
    accentColor: '#3FE0A0',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Navio Fantasma', en: 'The Ghost Ship Card' },
    titles: { 'pt-BR': 'Carta #010 · Águas do Cais (Noite / Domingo)', en: 'Card #010 · Pier Waters (Night / Sunday)' },
    region: { 'pt-BR': 'Ponto Brilhante no Mar', en: 'Glowing Water Shimmer' },
    lore: {
      'pt-BR':
        'Pescada de um ponto luminoso na água quando a noite cai ou no Dia das Sombras. Crônicas portuárias juram que a carta deriva de um veleiro de lanternas esmeralda que jamais atraca.',
      en: 'Reeled from a glowing shimmer in the water at night or on Shadow Day. Harbor lore swears it drifts from an emerald-lanterned schooner that never drops anchor.',
    },
    passiveBonus: {
      'pt-BR': 'Aumenta a sintonia com peixes raros da bruma no Cais.',
      en: 'Deepens attunement with rare mist fish along the Pier.',
    },
    hint: {
      'pt-BR': 'Pesque no ponto brilhante esmeralda nas águas do Cais à noite (após 18:00) ou aos Domingos.',
      en: 'Cast your fishing rod at the glowing emerald water shimmer at Mist Pier at night (after 18:00) or on Sundays.',
    },
  },
  {
    id: 11,
    chapter: 2,
    roman: 'XI',
    season: 'winter',
    accentColor: '#A65238',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Sinete de Ferro', en: 'The Iron Signet Card' },
    titles: { 'pt-BR': 'Carta #011 · Catacumbas (Andar 5)', en: 'Card #011 · Catacombs (Floor 5)' },
    region: { 'pt-BR': 'Câmara Brilhante · Andar 5', en: 'Glowing Vein · Floor 5' },
    lore: {
      'pt-BR':
        'Cunhada em ferro frio e escondida em um veio brilhante no Andar 5 das Catacumbas Municipais. Selava os antigos túneis que ligavam o celeiro de Alistair às galerias subterrâneas da cidade.',
      en: 'Stamped in cold iron and sealed inside a glowing vein on Floor 5 of the Municipal Catacombs. It once bound the hidden shafts linking Alistair’s barn to the town’s vaults.',
    },
    passiveBonus: {
      'pt-BR': 'Fortalece o pulso com picareta e espada nas profundezas.',
      en: 'Steadies pickaxe and sword strikes in the deep catacombs.',
    },
    hint: {
      'pt-BR': 'Desça até o Andar 5 das Catacumbas e quebre a rocha brilhante dourada.',
      en: 'Descend to Floor 5 of the Catacombs and mine the glowing golden rock.',
    },
  },
  {
    id: 12,
    chapter: 2,
    roman: 'XII',
    season: 'winter',
    accentColor: '#D9B45B',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Pacto da Terra', en: 'The Earth Pact Card' },
    titles: { 'pt-BR': 'Carta #012 · Catacumbas (Andar 10)', en: 'Card #012 · Catacombs (Floor 10)' },
    region: { 'pt-BR': 'Cofre Antigo · Andar 10', en: 'Ancient Vault · Floor 10' },
    lore: {
      'pt-BR':
        'Guardada no cofre ancestral do Andar 10 das Catacumbas Municipais. Ao reunir o primeiro ciclo de 12 Cartas, desperta o Pacto da Terra de Alistair Vane e revela a lendária Flor do Pacto Eterno.',
      en: 'Kept inside the ancestral vault on Floor 10 of the Municipal Catacombs. Gathering the first 12 Cards awakens Alistair Vane’s Earth Pact and reveals the legendary Eternal Pact Flower.',
    },
    passiveBonus: {
      'pt-BR': 'Com 12+ Cartas: desbloqueia a semente Flor do Pacto Eterno (1.200 moedas).',
      en: 'At 12+ Cards: unlocks the Eternal Pact Flower seed (1,200 gold).',
    },
    hint: {
      'pt-BR': 'Alcance o Andar 10 das Catacumbas Municipais ou complete missões lendárias do Vale.',
      en: 'Reach Floor 10 of the Municipal Catacombs or complete legendary Valley quests.',
    },
  },
];

interface SeedCardSpec {
  id: number;
  chapter: number;
  namePt: string;
  nameEn: string;
  regionPt: string;
  regionEn: string;
  lorePt: string;
  loreEn: string;
  hintPt: string;
  hintEn: string;
  pickup?: { mapId: MapId; col: number; row: number; nightOnly?: boolean; eveningOnly?: boolean };
}

const EXPANDED_CARD_SPECS: readonly SeedCardSpec[] = [
  // Chapter 2 (13..20) & Chapter 3 (21..23) — Exclusive Minigame, Dance & Arcade Challenge Cards
  {
    id: 13,
    chapter: 2,
    namePt: 'Carta País Matheus',
    nameEn: "Matheus's Country Card",
    regionPt: 'Matheus Henrique · Quiz de Bandeiras',
    regionEn: 'Matheus Henrique · Flag Colors Quiz',
    lorePt: 'Desenhada à mão por Matheus Henrique no caderno colorido de bandeiras do mundo que ganhou de seu pai Rildo.',
    loreEn: 'Hand-drawn by Matheus Henrique inside the colorful world-flags notebook his dad Rildo gave him.',
    hintPt: 'Acerte todas as 10 perguntas (10/10) no Quiz de Bandeiras com Matheus Henrique.',
    hintEn: "Score a perfect 10/10 in Matheus Henrique's Flag Colors Quiz.",
  },
  {
    id: 14,
    chapter: 2,
    namePt: 'Carta Atlas dos Continentes',
    nameEn: 'Continents Atlas Card',
    regionPt: 'Matheus Henrique · Quiz de Geografia',
    regionEn: 'Matheus Henrique · Geography Quiz',
    lorePt: 'Um mini-globo dourado que Matheus Henrique usa para estudar onde fica cada país antes de sonhar em ser médico sem fronteiras.',
    loreEn: 'A golden mini-globe Matheus Henrique uses to learn where every country sits as he dreams of becoming a doctor without borders.',
    hintPt: 'Acerte todas as 10 perguntas (10/10) no Quiz de Geografia com Matheus Henrique.',
    hintEn: "Score a perfect 10/10 in Matheus Henrique's Geography Quiz.",
  },
  {
    id: 15,
    chapter: 2,
    namePt: 'Carta Mão Relâmpago',
    nameEn: 'Lightning Hand Card',
    regionPt: 'Matheus Henrique · Pedra, Papel e Tesoura',
    regionEn: 'Matheus Henrique · Rock, Paper, Scissors',
    lorePt: 'Troféu secreto das disputas rápidas de Pedra, Papel e Tesoura na Praça Central entre Matheus Henrique e seus amigos.',
    loreEn: 'Secret trophy from lightning-fast Rock, Paper, Scissors duels in Central Square between Matheus Henrique and his friends.',
    hintPt: 'Vença todas as 5 rodadas (5/5) no Pedra, Papel e Tesoura com Matheus Henrique.',
    hintEn: "Win all 5 rounds (5/5) in Matheus Henrique's Rock, Paper, Scissors minigame.",
  },
  {
    id: 16,
    chapter: 2,
    namePt: 'Carta Ritmo de Cinzaverde',
    nameEn: 'Cinzaverde Rhythm Card',
    regionPt: 'Aula de Dança · Camila Ritmo',
    regionEn: 'Dance Class · Camila Ritmo',
    lorePt: 'Selada com passos perfeitos sobre o tapete musical da Academia: celebra quem domina a batida ao lado de Camila Ritmo.',
    loreEn: 'Sealed with crisp footwork on the Gym dance mat: celebrates dancers who master the beat alongside Camila Ritmo.',
    hintPt: 'Vença o desafio da aula de dança com Camila Ritmo (Nota B, A ou S).',
    hintEn: "Win Camila Ritmo's dance class challenge (Grade B, A, or S).",
  },
  {
    id: 17,
    chapter: 2,
    namePt: 'A Ficha Dourada: Chuva de Meteoros',
    nameEn: 'Golden Token: Meteor Shower',
    regionPt: 'Fliperama · Chuva de Meteoros',
    regionEn: 'Arcade · Meteor Shower',
    lorePt: 'Conquistada nos controles quentes de Chuva de Meteoros — Samuel Fernandes e João Pedro ainda discutem quem fez o primeiro recorde!',
    loreEn: 'Won on the glowing controls of Meteor Shower—Samuel Fernandes and João Pedro still debate who set the very first record!',
    hintPt: 'Faça 250+ pontos na máquina Chuva de Meteoros no Fliperama.',
    hintEn: 'Score 250+ points on the Meteor Shower cabinet at the Arcade.',
  },
  {
    id: 18,
    chapter: 2,
    namePt: 'Carta Cobra da Bruma',
    nameEn: 'Mist Serpent Card',
    regionPt: 'Fliperama · Cobra da Bruma',
    regionEn: 'Arcade · Mist Serpent',
    lorePt: 'Emblema pixelado da serpente esmeralda que desliza em alta velocidade no gabinete retrô do Fliperama Pixel & Vapor.',
    loreEn: 'Pixelated emblem of the emerald serpent gliding at top speed inside the Pixel & Steam Arcade retro cabinet.',
    hintPt: 'Faça 150+ pontos na máquina Cobra da Bruma no Fliperama.',
    hintEn: 'Score 150+ points on the Mist Serpent cabinet at the Arcade.',
  },
  {
    id: 19,
    chapter: 2,
    namePt: 'Carta Quebra-Blocos Arcano',
    nameEn: 'Arcane Breakout Card',
    regionPt: 'Fliperama · Quebra-Blocos Arcano',
    regionEn: 'Arcade · Arcane Breakout',
    lorePt: 'Prêmio exclusivo dos mestres do rebote no Quebra-Blocos Arcano — a máquina favorita de Samuel nas tardes de chuva.',
    loreEn: 'Exclusive prize for paddle masters on Arcane Breakout—Samuel’s favorite cabinet on rainy afternoons.',
    hintPt: 'Faça 300+ pontos na máquina Quebra-Blocos Arcano no Fliperama.',
    hintEn: 'Score 300+ points on the Arcane Breakout cabinet at the Arcade.',
  },
  {
    id: 20,
    chapter: 2,
    namePt: 'Carta Pesca Relâmpago',
    nameEn: 'Lightning Fishing Card',
    regionPt: 'Fliperama · Pesca Relâmpago',
    regionEn: 'Arcade · Lightning Fishing',
    lorePt: 'Cartão reluzente ganho por reflexos certeiros no gabinete Pesca Relâmpago, onde João Pedro adora desafiar visitantes.',
    loreEn: 'Gleaming card earned for razor-sharp reflexes on Lightning Fishing, where João Pedro loves challenging newcomers.',
    hintPt: 'Faça 160+ pontos na máquina Pesca Relâmpago no Fliperama.',
    hintEn: 'Score 160+ points on the Lightning Fishing cabinet at the Arcade.',
  },

  // Chapter 3 (21..30) — Remaining 3 Arcade Machine Cards (21..23) + Bosque dos Sussurros Events (24..30)
  {
    id: 21,
    chapter: 3,
    namePt: 'Carta Corrida de Carroças',
    nameEn: 'Wagon Rush Card',
    regionPt: 'Fliperama · Corrida de Carroças',
    regionEn: 'Arcade · Wagon Rush',
    lorePt: 'Troféu de velocidade do Fliperama Pixel & Vapor para pilotos que desviam de troncos e rochas sem frear.',
    loreEn: 'Speed trophy from Pixel & Steam Arcade for drivers dodging logs and boulders without ever hitting the brakes.',
    hintPt: 'Faça 240+ pontos na máquina Corrida de Carroças no Fliperama.',
    hintEn: 'Score 240+ points on the Wagon Rush cabinet at the Arcade.',
  },
  {
    id: 22,
    chapter: 3,
    namePt: 'Carta Memória das Runas',
    nameEn: 'Rune Memory Card',
    regionPt: 'Fliperama · Memória das Runas',
    regionEn: 'Arcade · Rune Memory',
    lorePt: 'Grava as quatro notas místicas do gabinete Memória das Runas, orgulho das disputas intelectuais entre Samuel e João Pedro.',
    loreEn: 'Etches the four mystic tones of the Rune Memory cabinet, pride of Samuel and João Pedro’s brainy rivalries.',
    hintPt: 'Faça 100+ pontos na máquina Memória das Runas no Fliperama.',
    hintEn: 'Score 100+ points on the Rune Memory cabinet at the Arcade.',
  },
  {
    id: 23,
    chapter: 3,
    namePt: 'Carta Garra de Pelúcia',
    nameEn: 'Capsule Claw Card',
    regionPt: 'Fliperama · Garra de Esferas',
    regionEn: 'Arcade · Capsule Claw Machine',
    lorePt: 'Selo colecionável para quem domina a Garra de Esferas e conquista pelo menos 3 pelúcias diferentes no Fliperama.',
    loreEn: 'Collectible seal for players who master the Capsule Claw Machine and collect at least 3 distinct plushies at the Arcade.',
    hintPt: 'Capture 3 pelúcias diferentes na máquina Garra de Esferas no Fliperama.',
    hintEn: 'Catch 3 different plushies in the Capsule Claw Machine at the Arcade.',
  },
  {
    id: 24,
    chapter: 3,
    namePt: 'O Ninho do Sabiá',
    nameEn: "The Thrush's Nest",
    regionPt: 'Bosque · Pomar Silvestre',
    regionEn: 'Woods · Wild Orchard',
    lorePt: 'Símbolo das manhãs de primavera em que as macieiras florescem no vale.',
    loreEn: 'Symbol of spring mornings when wild apple trees blossom across the valley.',
    hintPt: 'Explore o sul do Bosque dos Sussurros perto das árvores frutíferas.',
    hintEn: 'Explore southern Whispering Woods near the fruit trees.',
    pickup: { mapId: 'woods', col: 8, row: 16 },
  },
  {
    id: 25,
    chapter: 3,
    namePt: 'A Runa do Musgo Vivo',
    nameEn: 'The Living Moss Rune',
    regionPt: 'Bosque · Pedra Sagrada',
    regionEn: 'Woods · Sacred Stone',
    lorePt: 'Ensinou os antigos artesãos a despertar os Golens de Musgo da fazenda.',
    loreEn: 'Taught ancient artisans how to awaken the Moss Golems of the farm.',
    hintPt: 'Brilha discretamente a sudeste do círculo de menires no Bosque.',
    hintEn: 'Glints softly southeast of the menhir circle in Whispering Woods.',
    pickup: { mapId: 'woods', col: 21, row: 16 },
  },
  {
    id: 26,
    chapter: 3,
    namePt: 'O Cacho de Amoras Negras',
    nameEn: 'The Wild Berry Cluster',
    regionPt: 'Bosque · Trilha Oeste',
    regionEn: 'Woods · West Trail',
    lorePt: 'Receita favorita das tortas servidas nos festivais de outono de Cinzaverde.',
    loreEn: 'Favorite ingredient for the pies served at Cinzaverde autumn festivals.',
    hintPt: 'Procure entre os arbustos da trilha oeste do Bosque.',
    hintEn: 'Search among the bushes on the west trail of the Woods.',
    pickup: { mapId: 'woods', col: 5, row: 14 },
  },
  {
    id: 27,
    chapter: 3,
    namePt: 'A Lanterna dos Vaga-lumes',
    nameEn: 'The Firefly Lantern',
    regionPt: 'Bosque · Clareira Noturna',
    regionEn: 'Woods · Night Glade',
    lorePt: 'Alistair a pendurava nos galhos para guiar viajantes perdidos na neblina.',
    loreEn: 'Alistair hung it on boughs to guide travelers lost in the evening fog.',
    hintPt: 'Aparece após as 20:00 na clareira central do Bosque dos Sussurros.',
    hintEn: 'Appears after 20:00 in the central glade of Whispering Woods.',
    pickup: { mapId: 'woods', col: 14, row: 14, nightOnly: true },
  },
  {
    id: 28,
    chapter: 3,
    namePt: 'A Flecha Esmeralda',
    nameEn: 'The Emerald Arrow',
    regionPt: 'Bosque · Recanto do Arqueiro',
    regionEn: "Woods · Archer's Nook",
    lorePt: 'Entalhada em freixo leve para proteger o bosque sem ferir suas raízes.',
    loreEn: 'Carved from light ash wood to guard the forest without harming its roots.',
    hintPt: 'Explore o extremo nordeste do Bosque dos Sussurros.',
    hintEn: 'Explore the far northeast edge of Whispering Woods.',
    pickup: { mapId: 'woods', col: 26, row: 6 },
  },
  {
    id: 29,
    chapter: 3,
    namePt: 'O Cogumelo Cantante',
    nameEn: 'The Singing Mushroom',
    regionPt: 'Bosque · Raízes Úmidas',
    regionEn: 'Woods · Damp Roots',
    lorePt: 'Dizem que vibra baixinho quando vai chover no dia seguinte.',
    loreEn: 'Locals say it hums softly whenever rain is coming the next morning.',
    hintPt: 'Procure no canto sudoeste úmido do Bosque.',
    hintEn: 'Search the damp southwest corner of the Woods.',
    pickup: { mapId: 'woods', col: 6, row: 18 },
  },
  {
    id: 30,
    chapter: 3,
    namePt: 'O Espírito do Carvalho',
    nameEn: 'Spirit of the Great Oak',
    regionPt: 'Bosque · Coração da Mata',
    regionEn: 'Woods · Heart of the Grove',
    lorePt: 'Guardião silencioso que abençoa quem replanta sementes na floresta.',
    loreEn: 'Silent guardian blessing those who replant seeds throughout the woods.',
    hintPt: 'Encontre ao entardecer ou em missões do Bosque dos Sussurros.',
    hintEn: 'Find at dusk or through Whispering Woods quests.',
    pickup: { mapId: 'woods', col: 16, row: 6, eveningOnly: true },
  },

  // Chapter 4 (31..40) — Rio, Estaleiro & Cachoeira
  {
    id: 31,
    chapter: 4,
    namePt: 'A Espuma da Nascente',
    nameEn: 'Foam of the River Source',
    regionPt: 'Cachoeira & Nascente',
    regionEn: 'Waterfall & River Source',
    lorePt: 'Água pura que nasce na rocha alta e nutre todas as plantações do vale.',
    loreEn: 'Pure spring water born high in the rocks that nourishes every farm plot.',
    hintPt: 'Explore a margem da Cachoeira & Nascente ao norte.',
    hintEn: 'Explore the shoreline of Waterfall & River Source to the north.',
    pickup: { mapId: 'waterfall', col: 10, row: 11 },
  },
  {
    id: 32,
    chapter: 4,
    namePt: 'O Remo de Cedro',
    nameEn: 'The Cedar Oar',
    regionPt: 'Estaleiro do Rio',
    regionEn: 'River Shipyard',
    lorePt: 'Talhado para deslizar em silêncio da Cachoeira até a foz no mar.',
    loreEn: 'Carved to glide quietly from the Waterfall down to the sea mouth.',
    hintPt: 'Procure próximo às margens do rio na Fazenda Raiz-Funda.',
    hintEn: 'Search near the river banks on Deep-Root Farm.',
    pickup: { mapId: 'farm', col: 22, row: 27 },
  },
  {
    id: 33,
    chapter: 4,
    namePt: 'A Pedra do Mirante',
    nameEn: 'The Overlook Stone',
    regionPt: 'Cachoeira · Mirante Leste',
    regionEn: 'Waterfall · East Overlook',
    lorePt: 'Local preferido dos casais de Cinzaverde para assistir ao pôr do sol.',
    loreEn: 'Beloved lookout where Cinzaverde couples watch the valley sunset.',
    hintPt: 'Visite o mirante leste da Cachoeira & Nascente.',
    hintEn: 'Visit the eastern overlook at Waterfall & River Source.',
    pickup: { mapId: 'waterfall', col: 21, row: 10 },
  },
  {
    id: 34,
    chapter: 4,
    namePt: 'O Lírio Flutuante',
    nameEn: 'The Floating Lily',
    regionPt: 'Cachoeira · Lagoa Clara',
    regionEn: 'Waterfall · Clear Lagoon',
    lorePt: 'Suas pétalas brilham levemente sob o luar refletido na cachoeira.',
    loreEn: 'Its petals shimmer softly beneath moonlight reflected on the falls.',
    hintPt: 'Procure na margem sul da Cachoeira & Nascente.',
    hintEn: 'Search along the southern bank of Waterfall & River Source.',
    pickup: { mapId: 'waterfall', col: 14, row: 16 },
  },
  {
    id: 35,
    chapter: 4,
    namePt: 'A Truta Dourada do Rio',
    nameEn: 'The Golden River Trout',
    regionPt: 'Águas da Cachoeira',
    regionEn: 'Waterfall Waters',
    lorePt: 'Retratada em aquarela por pescadores que enfrentaram a correnteza fria.',
    loreEn: 'Painted in watercolor by anglers who braved the crisp river current.',
    hintPt: 'Pesque peixes raros no Rio/Cachoeira ou encontre na margem oeste.',
    hintEn: 'Catch rare fish in the River/Waterfall or search the west bank.',
    pickup: { mapId: 'waterfall', col: 6, row: 14 },
  },
  {
    id: 36,
    chapter: 4,
    namePt: 'A Bússola do Navegador',
    nameEn: "The Navigator's Compass",
    regionPt: 'Fazenda · Margem Sul',
    regionEn: 'Farm · Southern Riverbank',
    lorePt: 'Sempre aponta para o cais mais seguro quando a névoa cobre o rio.',
    loreEn: 'Always points toward the safest pier when river mist thickens.',
    hintPt: 'Procure na margem sul perto do Estaleiro do Rio na Fazenda.',
    hintEn: 'Search the southern bank near the River Shipyard on the Farm.',
    pickup: { mapId: 'farm', col: 18, row: 31 },
  },
  {
    id: 37,
    chapter: 4,
    namePt: 'O Arco-Íris da Bruma',
    nameEn: 'The Mist Rainbow',
    regionPt: 'Cachoeira · Névoa Fina',
    regionEn: 'Waterfall · Fine Spray',
    lorePt: 'Forma-se sempre que o sol da manhã atravessa o véu d’água da nascente.',
    loreEn: 'Forms whenever morning sun pierces the misty veil of the waterfall.',
    hintPt: 'Explore perto da queda d’água na Cachoeira.',
    hintEn: 'Explore near the cascading waters at the Waterfall.',
    pickup: { mapId: 'waterfall', col: 15, row: 8 },
  },
  {
    id: 38,
    chapter: 4,
    namePt: 'A Ponte de Pedra Antiga',
    nameEn: 'The Old Stone Bridge',
    regionPt: 'Fazenda · Travessia',
    regionEn: 'Farm · River Crossing',
    lorePt: 'Ligou a propriedade Vane às estradas do vale por quatro gerações.',
    loreEn: 'Linked the Vane homestead to the valley roads for four generations.',
    hintPt: 'Procure perto da ponte do rio na Fazenda Raiz-Funda.',
    hintEn: 'Search near the river bridge on Deep-Root Farm.',
    pickup: { mapId: 'farm', col: 28, row: 24 },
  },
  {
    id: 39,
    chapter: 4,
    namePt: 'O Canto da Correnteza',
    nameEn: 'Song of the Current',
    regionPt: 'Cachoeira · Noite Serena',
    regionEn: 'Waterfall · Quiet Night',
    lorePt: 'Quem escuta o rio à noite diz ouvir melodias antigas de Cinzaverde.',
    loreEn: 'Those who listen by night claim to hear ancient Cinzaverde lullabies.',
    hintPt: 'Visite a Cachoeira após as 20:00.',
    hintEn: 'Visit the Waterfall after 20:00.',
    pickup: { mapId: 'waterfall', col: 19, row: 15, nightOnly: true },
  },
  {
    id: 40,
    chapter: 4,
    namePt: 'O Selo do Estaleiro',
    nameEn: 'Seal of the Shipyard',
    regionPt: 'Estaleiro & Rio',
    regionEn: 'Shipyard & River',
    lorePt: 'Certificado marítimo entregue a quem restaura a navegação do vale.',
    loreEn: 'Maritime charter awarded to those who restore river navigation.',
    hintPt: 'Pesque peixes de rio ou explore o cais da Fazenda.',
    hintEn: 'Catch river fish or explore the Farm dock.',
    pickup: { mapId: 'farm', col: 14, row: 31 },
  },

  // Chapter 5 (41..50) — Pedreira do Norte
  {
    id: 41,
    chapter: 5,
    namePt: 'O Bloco de Mármore Branco',
    nameEn: 'The White Marble Block',
    regionPt: 'Pedreira do Norte',
    regionEn: 'Northern Quarry',
    lorePt: 'Usado para esculpir os pilares da Prefeitura e do Museu de Cinzaverde.',
    loreEn: 'Carved into the pillars of Cinzaverde Town Hall and Museum.',
    hintPt: 'Explore os platôs rochosos da Pedreira do Norte.',
    hintEn: 'Explore the stone plateaus of the Northern Quarry.',
    pickup: { mapId: 'quarry', col: 10, row: 9 },
  },
  {
    id: 42,
    chapter: 5,
    namePt: 'A Picareta dos Pioneiros',
    nameEn: "The Pioneers' Pickaxe",
    regionPt: 'Pedreira · Acampamento',
    regionEn: 'Quarry · Camp',
    lorePt: 'Abriu as primeiras galerias seguras na encosta norte sem desmoronamentos.',
    loreEn: 'Opened the first safe shafts along the north ridge without a single collapse.',
    hintPt: 'Procure perto da entrada da Pedreira do Norte.',
    hintEn: 'Search near the entrance of the Northern Quarry.',
    pickup: { mapId: 'quarry', col: 6, row: 14 },
  },
  {
    id: 43,
    chapter: 5,
    namePt: 'O Fóssil da Samambaia',
    nameEn: 'The Fern Fossil',
    regionPt: 'Pedreira · Rocha Antiga',
    regionEn: 'Quarry · Ancient Rock',
    lorePt: 'Marca de uma floresta pré-histórica que cobria Cinzaverde há milênios.',
    loreEn: 'Imprint of a prehistoric forest that covered Cinzaverde millennia ago.',
    hintPt: 'Investigue o canto nordeste da Pedreira do Norte.',
    hintEn: 'Investigate the northeast corner of the Northern Quarry.',
    pickup: { mapId: 'quarry', col: 23, row: 7 },
  },
  {
    id: 44,
    chapter: 5,
    namePt: 'O Lago Alpino Espelhado',
    nameEn: 'The Mirrored Alpine Lake',
    regionPt: 'Pedreira · Lago Alpino',
    regionEn: 'Quarry · Alpine Lake',
    lorePt: 'Suas águas geladas refletem as estrelas com clareza absoluta.',
    loreEn: 'Its crisp waters mirror the stars with crystal clarity.',
    hintPt: 'Explore as margens do lago na Pedreira do Norte.',
    hintEn: 'Explore the shores of the lake in Northern Quarry.',
    pickup: { mapId: 'quarry', col: 18, row: 14 },
  },
  {
    id: 45,
    chapter: 5,
    namePt: 'A Roda da Diligência',
    nameEn: 'The Stagecoach Wheel',
    regionPt: 'Pedreira · Parada Leste',
    regionEn: 'Quarry · East Stop',
    lorePt: 'Lembrança das antigas viagens que ligavam Cinzaverde às montanhas.',
    loreEn: 'Keepsake of the old mountain journeys linking Cinzaverde to distant peaks.',
    hintPt: 'Procure próximo à estrada leste da Pedreira.',
    hintEn: 'Search near the eastern road of the Quarry.',
    pickup: { mapId: 'quarry', col: 25, row: 15 },
  },
  {
    id: 46,
    chapter: 5,
    namePt: 'O Quartzo da Aurora',
    nameEn: 'Dawn Quartz',
    regionPt: 'Pedreira · Crista Alta',
    regionEn: 'Quarry · High Ridge',
    lorePt: 'Brilha em tom rosado nas primeiras horas da manhã sobre a pedreira.',
    loreEn: 'Glows soft rose during the first morning hours above the quarry.',
    hintPt: 'Explore a crista norte da Pedreira.',
    hintEn: 'Explore the northern ridge of the Quarry.',
    pickup: { mapId: 'quarry', col: 14, row: 5 },
  },
  {
    id: 47,
    chapter: 5,
    namePt: 'O Carvão de Brasa Longa',
    nameEn: 'Long-Ember Coal',
    regionPt: 'Pedreira · Fornalha',
    regionEn: 'Quarry · Smelter Edge',
    lorePt: 'O combustível predileto de Helena para temperar ferramentas de ferro e ouro.',
    loreEn: "Helena's favorite fuel for tempering iron and gold tools.",
    hintPt: 'Procure a sudoeste da Pedreira do Norte.',
    hintEn: 'Search the southwest side of the Northern Quarry.',
    pickup: { mapId: 'quarry', col: 9, row: 17 },
  },
  {
    id: 48,
    chapter: 5,
    namePt: 'O Eco da Serra',
    nameEn: 'Echo of the Ridge',
    regionPt: 'Pedreira · Penhasco',
    regionEn: 'Quarry · Cliffside',
    lorePt: 'Cada martelada na pedreira retorna em três ecos suaves pelo vale.',
    loreEn: 'Every hammer strike in the quarry returns in three gentle echoes across the valley.',
    hintPt: 'Investigue o extremo leste da Pedreira do Norte.',
    hintEn: 'Investigate the far eastern edge of Northern Quarry.',
    pickup: { mapId: 'quarry', col: 26, row: 10 },
  },
  {
    id: 49,
    chapter: 5,
    namePt: 'A Estrela do Cume',
    nameEn: 'Star of the Summit',
    regionPt: 'Pedreira · Noite Clara',
    regionEn: 'Quarry · Clear Night',
    lorePt: 'Astrônomos antigos subiam à pedreira para mapear constelações de inverno.',
    loreEn: 'Old astronomers climbed the quarry ridge to chart winter constellations.',
    hintPt: 'Brilha na Pedreira do Norte após as 20:00.',
    hintEn: 'Shines in the Northern Quarry after 20:00.',
    pickup: { mapId: 'quarry', col: 16, row: 9, nightOnly: true },
  },
  {
    id: 50,
    chapter: 5,
    namePt: 'O Brasão dos Cantoneiros',
    nameEn: 'Crest of the Stonecutters',
    regionPt: 'Pedreira do Norte',
    regionEn: 'Northern Quarry',
    lorePt: 'Concedido aos construtores que dominam pedra, cobre, ferro e mármore.',
    loreEn: 'Awarded to builders who master stone, copper, iron, and marble.',
    hintPt: 'Procure ao entardecer na Pedreira do Norte.',
    hintEn: 'Search at dusk in the Northern Quarry.',
    pickup: { mapId: 'quarry', col: 21, row: 17, eveningOnly: true },
  },

  // Chapter 6 (51..60) — Minas Profundas (5 Andares)
  {
    id: 51,
    chapter: 6,
    namePt: 'O Veio de Cobre Vivo',
    nameEn: 'The Living Copper Vein',
    regionPt: 'Minas · Andar 1',
    regionEn: 'Mines · Floor 1',
    lorePt: 'O primeiro metal que todo explorador funde nas fornalhas de Cinzaverde.',
    loreEn: 'The very first ore every explorer smelts in Cinzaverde furnaces.',
    hintPt: 'Explore as proximidades da entrada das Minas ou pesque/lute no vale.',
    hintEn: 'Explore near the Mines entrance or delve into the valley depths.',
    pickup: { mapId: 'farm', col: 6, row: 5 },
  },
  {
    id: 52,
    chapter: 6,
    namePt: 'A Gota de Slime Esmeralda',
    nameEn: 'Emerald Slime Drop',
    regionPt: 'Minas · Andar 2',
    regionEn: 'Mines · Floor 2',
    lorePt: 'Curiosamente elástica e inofensiva depois de seca, usada em vernizes.',
    loreEn: 'Surprisingly bouncy and harmless once dried, prized for wood varnish.',
    hintPt: 'Encontrada ao minerar nas Minas ou explorar a fazenda norte.',
    hintEn: 'Found while mining or exploring the northern farm border.',
    pickup: { mapId: 'farm', col: 10, row: 4 },
  },
  {
    id: 53,
    chapter: 6,
    namePt: 'O Capacete do Minerador',
    nameEn: "The Miner's Helmet",
    regionPt: 'Minas · Andar 2',
    regionEn: 'Mines · Floor 2',
    lorePt: 'Com suporte de vela de sebo que nunca apaga nas correntes de ar.',
    loreEn: 'Fitted with a tallow candle bracket that resists underground drafts.',
    hintPt: 'Procure perto do acesso às Minas ou ganhe em expedições.',
    hintEn: 'Search near the Mines access or earn on expeditions.',
    pickup: { mapId: 'quarry', col: 4, row: 8 },
  },
  {
    id: 54,
    chapter: 6,
    namePt: 'O Lingote de Ferro Puro',
    nameEn: 'Pure Iron Ingot',
    regionPt: 'Minas · Andar 3',
    regionEn: 'Mines · Floor 3',
    lorePt: 'Base de toda boa enxada, machado e espada de ferro do vale.',
    loreEn: 'Foundation of every sturdy iron hoe, axe, and sword in the valley.',
    hintPt: 'Explore perto da Forja ou desça aos andares profundos das Minas.',
    hintEn: 'Explore near the Forge or descend into the deep Mines.',
    pickup: { mapId: 'square', col: 28, row: 5 },
  },
  {
    id: 55,
    chapter: 6,
    namePt: 'A Asa do Morcego das Cavernas',
    nameEn: 'Cave Bat Wing',
    regionPt: 'Minas · Andar 3',
    regionEn: 'Mines · Floor 3',
    lorePt: 'Estudada pelos arqueiros que treinam mira com o Arco do Bosque.',
    loreEn: 'Studied by archers practicing their aim with the Forest Bow.',
    hintPt: 'Procure na entrada sombria da Pedreira ou nas Minas.',
    hintEn: 'Search the shadowy quarry rim or inside the Mines.',
    pickup: { mapId: 'quarry', col: 12, row: 11 },
  },
  {
    id: 56,
    chapter: 6,
    namePt: 'A Pepita de Ouro Antigo',
    nameEn: 'Ancient Gold Nugget',
    regionPt: 'Minas · Andar 4',
    regionEn: 'Mines · Floor 4',
    lorePt: 'Reluz mesmo no escuro completo dos túneis abaixo da serra.',
    loreEn: 'Gleams even in the pitch darkness of the tunnels beneath the ridge.',
    hintPt: 'Desbloqueada ao explorar a Pedreira e as Minas.',
    hintEn: 'Unlocked by exploring the Quarry and Mines.',
    pickup: { mapId: 'quarry', col: 20, row: 6 },
  },
  {
    id: 57,
    chapter: 6,
    namePt: 'O Elevador de Engrenagens',
    nameEn: 'The Geared Elevator',
    regionPt: 'Minas · Poço Central',
    regionEn: 'Mines · Central Shaft',
    lorePt: 'Projetado pelos antepassados de Marcos para descer com segurança.',
    loreEn: "Designed by Marcos's forebears for safe descents into the deep.",
    hintPt: 'Procure perto do poço norte ou conclua reformas da Oficina.',
    hintEn: 'Search near the northern shaft or complete Workshop builds.',
    pickup: { mapId: 'farm', col: 25, row: 7 },
  },
  {
    id: 58,
    chapter: 6,
    namePt: 'O Cristal da Bruma Profunda',
    nameEn: 'Deep Mist Crystal',
    regionPt: 'Minas · Andar 5',
    regionEn: 'Mines · Floor 5',
    lorePt: 'Pulsa em verde-esmeralda e alimenta ferramentas lendárias de nível 6.',
    loreEn: 'Pulses emerald-green and powers legendary level 6 tools.',
    hintPt: 'Descubra o Andar 5 das Minas ou busque no coração da Pedreira.',
    hintEn: 'Discover Floor 5 of the Mines or search the heart of the Quarry.',
    pickup: { mapId: 'quarry', col: 15, row: 16 },
  },
  {
    id: 59,
    chapter: 6,
    namePt: 'A Lâmina de Obsidiana',
    nameEn: 'The Obsidian Edge',
    regionPt: 'Minas · Câmara Vulcânica',
    regionEn: 'Mines · Volcanic Chamber',
    lorePt: 'Vidro negro afiado nascido do encontro entre fogo antigo e pedra fria.',
    loreEn: 'Razor-sharp black glass forged where ancient fire met cold stone.',
    hintPt: 'Aparece à noite perto da entrada das minas na Fazenda.',
    hintEn: 'Appears at night near the mine entrance on the Farm.',
    pickup: { mapId: 'farm', col: 8, row: 6, nightOnly: true },
  },
  {
    id: 60,
    chapter: 6,
    namePt: 'A Coroa do Andar 5',
    nameEn: 'Crown of Floor 5',
    regionPt: 'Minas · Santuário Subterrâneo',
    regionEn: 'Mines · Subterranean Shrine',
    lorePt: 'Prova de coragem de quem atravessou todos os 5 andares das Minas.',
    loreEn: 'Proof of courage for explorers who conquered all 5 Mine floors.',
    hintPt: 'Conquiste o Andar 5 ou encontre ao entardecer na Pedreira.',
    hintEn: 'Conquer Floor 5 or find at dusk in the Quarry.',
    pickup: { mapId: 'quarry', col: 7, row: 5, eveningOnly: true },
  },

  // Chapter 7 (61..70) — Igreja, Cemitério & Catacumbas
  {
    id: 61,
    chapter: 7,
    namePt: 'O Vitral Esmeralda',
    nameEn: 'The Emerald Stained Glass',
    regionPt: 'Praça da Igreja',
    regionEn: 'Church Square',
    lorePt: 'Pinta o piso da capela com luz verde e dourada a cada meio-dia.',
    loreEn: 'Paints the chapel floor in emerald and gold light every noon.',
    hintPt: 'Explore os jardins diante da Igreja de Cinzaverde.',
    hintEn: 'Explore the gardens in front of Cinzaverde Church.',
    pickup: { mapId: 'church', col: 11, row: 10 },
  },
  {
    id: 62,
    chapter: 7,
    namePt: 'O Terço do Padre Tenório',
    nameEn: "Father Tenório's Rosary",
    regionPt: 'Capela Antiga',
    regionEn: 'Ancient Chapel',
    lorePt: 'Contas de oliveira abençoadas que simbolizam acolhimento e perdão.',
    loreEn: 'Blessed olive-wood beads symbolizing warmth and forgiveness.',
    hintPt: 'Procure no adro oeste da Praça da Igreja.',
    hintEn: 'Search the western courtyard of Church Square.',
    pickup: { mapId: 'church', col: 6, row: 14 },
  },
  {
    id: 63,
    chapter: 7,
    namePt: 'O Lírio da Beata Maria',
    nameEn: "Maria Helena's Lily",
    regionPt: 'Jardim da Capela',
    regionEn: 'Chapel Garden',
    lorePt: 'Floresce o ano inteiro graças aos cuidados diários no pátio da igreja.',
    loreEn: 'Blooms year-round thanks to daily tending in the churchyard.',
    hintPt: 'Investigue os canteiros de lírios da Praça da Igreja.',
    hintEn: 'Investigate the lily beds in Church Square.',
    pickup: { mapId: 'church', col: 19, row: 15 },
  },
  {
    id: 64,
    chapter: 7,
    namePt: 'O Códice de Arthur',
    nameEn: "Arthur's Codex",
    regionPt: 'Biblioteca da Igreja',
    regionEn: 'Church Library',
    lorePt: 'Caderno poético onde Arthur transcreve versos antigos sobre a névoa.',
    loreEn: 'Poetic notebook where Arthur transcribes ancient verses on the mist.',
    hintPt: 'Procure no canto norte da Praça da Igreja.',
    hintEn: 'Search the northern corner of Church Square.',
    pickup: { mapId: 'church', col: 22, row: 8 },
  },
  {
    id: 65,
    chapter: 7,
    namePt: 'A Flor de Lápide Restaurada',
    nameEn: 'Restored Grave Blossom',
    regionPt: 'Cemitério Antigo',
    regionEn: 'Ancient Graveyard',
    lorePt: 'Nasce espontaneamente quando uma lápide esquecida volta a receber cuidado.',
    loreEn: 'Sprouts spontaneously whenever a forgotten headstone is restored.',
    hintPt: 'Explore as alamedas silenciosas do Cemitério.',
    hintEn: 'Explore the quiet walkways of the Graveyard.',
    pickup: { mapId: 'graveyard', col: 9, row: 10 },
  },
  {
    id: 66,
    chapter: 7,
    namePt: 'A Chave da Cripta Vane',
    nameEn: 'Key of the Vane Crypt',
    regionPt: 'Cemitério · Mausoléu',
    regionEn: 'Graveyard · Mausoleum',
    lorePt: 'Guarda as cartas de despedida que Alistair deixou para seu herdeiro.',
    loreEn: 'Safeguards the farewell letters Alistair left for his heir.',
    hintPt: 'Investigue próximo ao mausoléu do Cemitério.',
    hintEn: 'Investigate near the Graveyard mausoleum.',
    pickup: { mapId: 'graveyard', col: 18, row: 8 },
  },
  {
    id: 67,
    chapter: 7,
    namePt: 'O Sino do Museu',
    nameEn: 'Bell of the Museum',
    regionPt: 'Museu de Cinzaverde',
    regionEn: 'Cinzaverde Museum',
    lorePt: 'Toca sempre que uma relíquia rara ou fóssil entra em exibição permanente.',
    loreEn: 'Chimes whenever a rare relic or fossil joins the permanent collection.',
    hintPt: 'Procure perto do Museu na Praça da Igreja.',
    hintEn: 'Search near the Museum in Church Square.',
    pickup: { mapId: 'church', col: 15, row: 17 },
  },
  {
    id: 68,
    chapter: 7,
    namePt: 'A Vela das Catacumbas',
    nameEn: 'Candle of the Catacombs',
    regionPt: 'Catacumbas Antigas',
    regionEn: 'Ancient Catacombs',
    lorePt: 'Sua chama azulada afasta o medo nas galerias abaixo do cemitério.',
    loreEn: 'Its bluish flame wards off fear in the vaults beneath the graveyard.',
    hintPt: 'Explore a entrada das Catacumbas no Cemitério.',
    hintEn: 'Explore the Catacombs entrance in the Graveyard.',
    pickup: { mapId: 'graveyard', col: 14, row: 15 },
  },
  {
    id: 69,
    chapter: 7,
    namePt: 'O Espectro Serena-Noite',
    nameEn: 'The Still-Night Wraith',
    regionPt: 'Cemitério · Meia-Noite',
    regionEn: 'Graveyard · Midnight',
    lorePt: 'Lembra que até as sombras do vale guardam histórias de amor e saudade.',
    loreEn: 'Reminds travelers that even valley shadows carry tales of love and longing.',
    hintPt: 'Aparece após as 20:00 no Cemitério de Cinzaverde.',
    hintEn: 'Appears after 20:00 in the Cinzaverde Graveyard.',
    pickup: { mapId: 'graveyard', col: 22, row: 14, nightOnly: true },
  },
  {
    id: 70,
    chapter: 7,
    namePt: 'A Bênção das Alianças',
    nameEn: 'Blessing of the Rings',
    regionPt: 'Praça da Igreja',
    regionEn: 'Church Square',
    lorePt: 'Celebrada diante da capela quando duas vidas escolhem caminhar juntas.',
    loreEn: 'Celebrated before the chapel when two lives choose to walk together.',
    hintPt: 'Visite a Praça da Igreja ao entardecer.',
    hintEn: 'Visit Church Square at dusk.',
    pickup: { mapId: 'church', col: 14, row: 6, eveningOnly: true },
  },

  // Chapter 8 (71..80) — Esgotos Urbanos & Sombras
  {
    id: 71,
    chapter: 8,
    namePt: 'A Grade do Bueiro',
    nameEn: 'The Sewer Grate',
    regionPt: 'Esgotos Urbanos',
    regionEn: 'Urban Sewers',
    lorePt: 'Passagem discreta construída sob os canais de pedra da Praça Central.',
    loreEn: 'Discreet passage built beneath the stone canals of Central Square.',
    hintPt: 'Explore a entrada dos Esgotos Urbanos.',
    hintEn: 'Explore the entrance of the Urban Sewers.',
    pickup: { mapId: 'sewers', col: 8, row: 10 },
  },
  {
    id: 72,
    chapter: 8,
    namePt: 'O Capuz do Mercador',
    nameEn: "The Merchant's Hood",
    regionPt: 'Esgotos · Arco Sombrio',
    regionEn: 'Sewers · Shadow Arch',
    lorePt: 'Ninguém conhece o rosto verdadeiro de quem negocia relíquias sob a vila.',
    loreEn: 'No one knows the true face of the dealer trading relics beneath the town.',
    hintPt: 'Procure próximo ao arco do Mercador das Sombras nos Esgotos.',
    hintEn: 'Search near the Shadow Merchant arch in the Sewers.',
    pickup: { mapId: 'sewers', col: 15, row: 8 },
  },
  {
    id: 73,
    chapter: 8,
    namePt: 'A Adaga das Sombras',
    nameEn: 'The Shadow Dagger',
    regionPt: 'Esgotos · Galeria Oeste',
    regionEn: 'Sewers · West Gallery',
    lorePt: 'Veloz como um piscar de olhos, preferida pelos caçadores noturnos.',
    loreEn: 'Swift as a blink, favored by nocturnal explorers.',
    hintPt: 'Investigue a galeria oeste dos Esgotos Urbanos.',
    hintEn: 'Investigate the west gallery of the Urban Sewers.',
    pickup: { mapId: 'sewers', col: 5, row: 15 },
  },
  {
    id: 74,
    chapter: 8,
    namePt: 'O Frasco Clandestino',
    nameEn: 'The Clandestine Vial',
    regionPt: 'Esgotos · Canal Central',
    regionEn: 'Sewers · Central Canal',
    lorePt: 'Contém extrato concentrado de névoa coletado nos dias de tempestade.',
    loreEn: 'Holds concentrated mist extract bottled during heavy storms.',
    hintPt: 'Explore o canal central dos Esgotos.',
    hintEn: 'Explore the central canal of the Sewers.',
    pickup: { mapId: 'sewers', col: 13, row: 14 },
  },
  {
    id: 75,
    chapter: 8,
    namePt: 'A Moeda Cunhada às Escondidas',
    nameEn: 'The Contraband Coin',
    regionPt: 'Esgotos · Nicho Leste',
    regionEn: 'Sewers · East Alcove',
    lorePt: 'Traz gravada uma coruja em vez do brasão oficial da Prefeitura.',
    loreEn: 'Stamped with an owl instead of the official Town Hall crest.',
    hintPt: 'Procure no nicho leste dos Esgotos Urbanos.',
    hintEn: 'Search the eastern alcove of the Urban Sewers.',
    pickup: { mapId: 'sewers', col: 21, row: 11 },
  },
  {
    id: 76,
    chapter: 8,
    namePt: 'O Mapa dos Canais Antigos',
    nameEn: 'Map of the Old Canals',
    regionPt: 'Esgotos · Ponte Subterrânea',
    regionEn: 'Sewers · Underground Bridge',
    lorePt: 'Mostra passagens que ligavam o rio ao porão da antiga prefeitura.',
    loreEn: 'Charts passages that once linked the river to Town Hall’s cellar.',
    hintPt: 'Investigue a ponte interna dos Esgotos.',
    hintEn: 'Investigate the inner bridge of the Sewers.',
    pickup: { mapId: 'sewers', col: 18, row: 16 },
  },
  {
    id: 77,
    chapter: 8,
    namePt: 'O Amuleto Esmeralda Oculto',
    nameEn: 'Hidden Emerald Amulet',
    regionPt: 'Esgotos · Câmara Funda',
    regionEn: 'Sewers · Deep Chamber',
    lorePt: 'Irradia sorte silenciosa para quem caminha sem medo no escuro.',
    loreEn: 'Radiates quiet luck to those who walk fearlessly in the dark.',
    hintPt: 'Explore o extremo sul dos Esgotos Urbanos.',
    hintEn: 'Explore the far south of the Urban Sewers.',
    pickup: { mapId: 'sewers', col: 10, row: 17 },
  },
  {
    id: 78,
    chapter: 8,
    namePt: 'A Semente Proibida',
    nameEn: 'The Forbidden Seed',
    regionPt: 'Esgotos · Fresta Úmida',
    regionEn: 'Sewers · Damp Crevice',
    lorePt: 'Germina apenas sob atenção paciente, rendendo frutos de valor lendário.',
    loreEn: 'Sprouts only under patient care, yielding crops of legendary worth.',
    hintPt: 'Procure nas frestas do lado nordeste dos Esgotos.',
    hintEn: 'Search the crevices on the northeast side of the Sewers.',
    pickup: { mapId: 'sewers', col: 23, row: 7 },
  },
  {
    id: 79,
    chapter: 8,
    namePt: 'O Lampião de Óleo Verde',
    nameEn: 'The Green-Oil Lantern',
    regionPt: 'Esgotos · Vigília',
    regionEn: 'Sewers · Watchpost',
    lorePt: 'Usado pelo Mercador das Sombras para sinalizar que sua barraca está aberta.',
    loreEn: 'Lit by the Shadow Merchant to signal his stall is open for business.',
    hintPt: 'Procure perto da saída leste dos Esgotos.',
    hintEn: 'Search near the eastern exit of the Sewers.',
    pickup: { mapId: 'sewers', col: 24, row: 14 },
  },
  {
    id: 80,
    chapter: 8,
    namePt: 'O Pacto do Subterrâneo',
    nameEn: 'Pact of the Underworld',
    regionPt: 'Esgotos · Segredo Final',
    regionEn: 'Sewers · Final Secret',
    lorePt: 'Sela a confiança rara entre o herdeiro de Raiz-Funda e o Mercador das Sombras.',
    loreEn: 'Seals the rare trust between Deep-Root’s heir and the Shadow Merchant.',
    hintPt: 'Brilha nos Esgotos após as 20:00.',
    hintEn: 'Glints in the Sewers after 20:00.',
    pickup: { mapId: 'sewers', col: 16, row: 12, nightOnly: true },
  },

  // Chapter 9 (81..90) — Pântano da Bruma & Bruxa Vespera
  {
    id: 81,
    chapter: 9,
    namePt: 'O Chapéu da Bruxa Vespera',
    nameEn: "Witch Vespera's Hat",
    regionPt: 'Pântano da Bruma',
    regionEn: 'Mist Swamp',
    lorePt: 'Costurado com veludo de brejo e uma fivela de latão encantada.',
    loreEn: 'Sewn from marsh velvet with an enchanted brass buckle.',
    hintPt: 'Explore os arredores da Cabana da Bruxa Vespera no Pântano.',
    hintEn: "Explore around Witch Vespera's Cabin in Mist Swamp.",
    pickup: { mapId: 'swamp', col: 10, row: 9 },
  },
  {
    id: 82,
    chapter: 9,
    namePt: 'O Cogumelo Luminescente',
    nameEn: 'The Luminescent Mushroom',
    regionPt: 'Pântano · Clareira Verde',
    regionEn: 'Swamp · Emerald Clearing',
    lorePt: 'Ingrediente precioso das sopas mágicas e elixires de regeneração.',
    loreEn: 'Prized ingredient for magical soups and regeneration elixirs.',
    hintPt: 'Procure perto das manchas de cogumelos no Pântano da Bruma.',
    hintEn: 'Search near the mushroom patches in Mist Swamp.',
    pickup: { mapId: 'swamp', col: 18, row: 11 },
  },
  {
    id: 83,
    chapter: 9,
    namePt: 'O Caldeirão de Cobre',
    nameEn: 'The Copper Cauldron',
    regionPt: 'Pântano · Quintal Místico',
    regionEn: 'Swamp · Mystic Yard',
    lorePt: 'Ferve sem fumaça, espalhando aroma de ervas frescas por toda a margem.',
    loreEn: 'Simmers smokelessly, filling the marsh bank with fresh herbal scents.',
    hintPt: 'Investigue o oeste do Pântano da Bruma.',
    hintEn: 'Investigate the western side of Mist Swamp.',
    pickup: { mapId: 'swamp', col: 6, row: 15 },
  },
  {
    id: 84,
    chapter: 9,
    namePt: 'A Escama do Jacaré do Brejo',
    nameEn: 'Marsh Gator Scale',
    regionPt: 'Pântano · Margem Funda',
    regionEn: 'Swamp · Deep Bank',
    lorePt: 'Dura como ferro forjado, troféu dos aventureiros mais atentos.',
    loreEn: 'Hard as forged iron, a trophy for sharp-eyed adventurers.',
    hintPt: 'Explore a margem leste do Pântano da Bruma com cautela.',
    hintEn: 'Explore the eastern bank of Mist Swamp with care.',
    pickup: { mapId: 'swamp', col: 23, row: 14 },
  },
  {
    id: 85,
    chapter: 9,
    namePt: 'O Lótus da Névoa',
    nameEn: 'The Mist Lotus',
    regionPt: 'Pântano · Lagoa Esmeralda',
    regionEn: 'Swamp · Emerald Pool',
    lorePt: 'Abre suas pétalas somente onde a água do pântano permanece intacta.',
    loreEn: 'Unfurls its petals only where swamp waters remain undisturbed.',
    hintPt: 'Procure junto à lagoa norte do Pântano.',
    hintEn: 'Search beside the northern pool of Mist Swamp.',
    pickup: { mapId: 'swamp', col: 14, row: 6 },
  },
  {
    id: 86,
    chapter: 9,
    namePt: 'O Grimório Botânico',
    nameEn: 'The Botanical Grimoire',
    regionPt: 'Pântano · Cabana',
    regionEn: 'Swamp · Cabin Porch',
    lorePt: 'Cataloga cada raiz, flor e fungo do vale com desenhos feitos à mão.',
    loreEn: 'Catalogs every root, flower, and fungus of the valley in hand-drawn ink.',
    hintPt: 'Procure perto da passarela de madeira do Pântano.',
    hintEn: 'Search near the wooden boardwalk of the Swamp.',
    pickup: { mapId: 'swamp', col: 15, row: 16 },
  },
  {
    id: 87,
    chapter: 9,
    namePt: 'A Enguia Reluzente',
    nameEn: 'The Gleaming Eel',
    regionPt: 'Águas do Pântano',
    regionEn: 'Swamp Waters',
    lorePt: 'Desliza sob as raízes submersas como um fio de luz verde.',
    loreEn: 'Glides beneath sunken roots like a thread of emerald light.',
    hintPt: 'Pesque no Pântano da Bruma ou explore o canto sudeste.',
    hintEn: 'Fish in Mist Swamp or explore the southeast corner.',
    pickup: { mapId: 'swamp', col: 25, row: 17 },
  },
  {
    id: 88,
    chapter: 9,
    namePt: 'O Cipó dos Segredos',
    nameEn: 'Vine of Secrets',
    regionPt: 'Pântano · Trilha Sul',
    regionEn: 'Swamp · South Trail',
    lorePt: 'Marca os passos seguros entre os ciprestes antigos do brejo.',
    loreEn: 'Marks safe footing among the ancient swamp cypresses.',
    hintPt: 'Explore a trilha sul do Pântano da Bruma.',
    hintEn: 'Explore the southern trail of Mist Swamp.',
    pickup: { mapId: 'swamp', col: 9, row: 18 },
  },
  {
    id: 89,
    chapter: 9,
    namePt: 'A Névoa de Meia-Noite',
    nameEn: 'Midnight Marsh Mist',
    regionPt: 'Pântano · Noite Mística',
    regionEn: 'Swamp · Mystic Night',
    lorePt: 'Quando a lua sobe, Vespera lê o futuro das colheitas nas ondas do pântano.',
    loreEn: 'When the moon rises, Vespera reads future harvests in the swamp ripples.',
    hintPt: 'Aparece após as 20:00 no coração do Pântano da Bruma.',
    hintEn: 'Appears after 20:00 in the heart of Mist Swamp.',
    pickup: { mapId: 'swamp', col: 19, row: 8, nightOnly: true },
  },
  {
    id: 90,
    chapter: 9,
    namePt: 'O Elixir da Eternidade',
    nameEn: 'Elixir of Stillness',
    regionPt: 'Pântano da Bruma',
    regionEn: 'Mist Swamp',
    lorePt: 'Presente simbólico da Bruxa Vespera para quem protege a natureza do vale.',
    loreEn: "Symbolic gift from Witch Vespera for guardians of the valley's wilds.",
    hintPt: 'Visite o Pântano ao entardecer ou complete missões de Vespera.',
    hintEn: 'Visit the Swamp at dusk or complete quests for Vespera.',
    pickup: { mapId: 'swamp', col: 22, row: 6, eveningOnly: true },
  },

  // Chapter 10 (91..100) — Cais, Farol, Pesca Rara & Mistérios do Vale
  {
    id: 91,
    chapter: 10,
    namePt: 'A Lente do Farol',
    nameEn: 'Lens of the Lighthouse',
    regionPt: 'Cais & Farol',
    regionEn: 'Pier & Lighthouse',
    lorePt: 'Seu facho âmbar atravessa léguas de névoa para trazer barcos para casa.',
    loreEn: 'Its amber beam cuts through miles of fog to bring boats safely home.',
    hintPt: 'Explore a área próxima ao Farol no Cais da Neblina.',
    hintEn: 'Explore the area near the Lighthouse at Mist Pier.',
    pickup: { mapId: 'beach', col: 8, row: 9 },
  },
  {
    id: 92,
    chapter: 10,
    namePt: 'A Concha Espiralada',
    nameEn: 'The Spiral Shell',
    regionPt: 'Praia · Areia Branca',
    regionEn: 'Beach · White Sand',
    lorePt: 'Ao encostá-la no ouvido, escuta-se o mar calmo de verão o ano inteiro.',
    loreEn: 'Hold it to your ear to hear the calm summer sea all year round.',
    hintPt: 'Procure na faixa de areia da Praia de Cinzaverde.',
    hintEn: 'Search along the sandy shore of Cinzaverde Beach.',
    pickup: { mapId: 'beach', col: 14, row: 11 },
  },
  {
    id: 93,
    chapter: 10,
    namePt: 'O Anzol de Sofia',
    nameEn: "Sofia's Lucky Hook",
    regionPt: 'Loja da Praia',
    regionEn: 'Beach Tackle Shop',
    lorePt: 'Forjado em latão marinho que nunca enferruja na maresia.',
    loreEn: 'Forged in marine brass that never rusts in salt spray.',
    hintPt: 'Procure perto da cabana da Sofia na Praia.',
    hintEn: "Search near Sofia's shack at the Beach.",
    pickup: { mapId: 'beach', col: 19, row: 8 },
  },
  {
    id: 94,
    chapter: 10,
    namePt: 'O Salmão Real da Foz',
    nameEn: 'Royal Salmon of the Mouth',
    regionPt: 'Foz do Rio',
    regionEn: 'River Mouth',
    lorePt: 'Salta contra a maré uma vez por estação onde o rio encontra o oceano.',
    loreEn: 'Leaps against the tide each season where the river meets the ocean.',
    hintPt: 'Pesque peixes raros ou explore a foz na Praia.',
    hintEn: 'Catch rare fish or explore the river mouth at the Beach.',
    pickup: { mapId: 'beach', col: 11, row: 15 },
  },
  {
    id: 95,
    chapter: 10,
    namePt: 'A Âncora de Mateus',
    nameEn: "Mateus's Anchor",
    regionPt: 'Cais · Estaleiro Costeiro',
    regionEn: 'Pier · Coastal Dock',
    lorePt: 'Símbolo da firmeza do carpinteiro naval que ama o mar e a vila.',
    loreEn: 'Emblem of the steady shipwright who loves both sea and village.',
    hintPt: 'Explore o trapiche central da Praia.',
    hintEn: 'Explore the central pier at the Beach.',
    pickup: { mapId: 'beach', col: 17, row: 16 },
  },
  {
    id: 96,
    chapter: 10,
    namePt: 'A Pérola da Bruma',
    nameEn: 'Pearl of the Mist',
    regionPt: 'Praia · Maré Mansa',
    regionEn: 'Beach · Calm Tide',
    lorePt: 'Iridescente em verde e creme, considerada o tesouro mais sereno da costa.',
    loreEn: 'Iridescent green and cream, hailed as the calmest treasure of the coast.',
    hintPt: 'Procure perto da areia oeste da Praia.',
    hintEn: 'Search near the western sands of the Beach.',
    pickup: { mapId: 'beach', col: 6, row: 14 },
  },
  {
    id: 97,
    chapter: 10,
    namePt: 'O Peixe-Fantasma Abissal',
    nameEn: 'The Abyssal Ghostfish',
    regionPt: 'Mar Profundo · Pesca Rara',
    regionEn: 'Deep Sea · Rare Fishing',
    lorePt: 'Raríssimo espécime translúcido que só morde iscas pacientes à noite.',
    loreEn: 'Exceedingly rare translucent fish biting only patient hooks at night.',
    hintPt: 'Pesque espécies raras à noite ou procure no extremo leste da Praia.',
    hintEn: 'Catch rare night fish or search the far east of the Beach.',
    pickup: { mapId: 'beach', col: 24, row: 11, nightOnly: true },
  },
  {
    id: 98,
    chapter: 10,
    namePt: 'A Estrela do Mar Dourada',
    nameEn: 'Golden Sea Star',
    regionPt: 'Cais · Pedras Costeiras',
    regionEn: 'Pier · Coastal Rocks',
    lorePt: 'Dizem trazer boa sorte nos negócios e colheitas abundantes.',
    loreEn: 'Said to bring good fortune in trade and bountiful harvests.',
    hintPt: 'Explore as pedras ao norte da Praia.',
    hintEn: 'Explore the rocks along the northern Beach.',
    pickup: { mapId: 'beach', col: 22, row: 6 },
  },
  {
    id: 99,
    chapter: 10,
    namePt: 'A Carta do Renascimento',
    nameEn: 'Card of the Renaissance',
    regionPt: 'Todo o Vale de Cinzaverde',
    regionEn: 'All of Cinzaverde Valley',
    lorePt: 'Celebra o dia em que a Fazenda Raiz-Funda devolveu esperança a toda a região.',
    loreEn: 'Celebrates the day Deep-Root Farm restored hope across the entire valley.',
    hintPt: 'Conquiste no Cais ao entardecer ou restaurando projetos do vale.',
    hintEn: 'Find at the Pier at dusk or by restoring Valley projects.',
    pickup: { mapId: 'beach', col: 15, row: 7, eveningOnly: true },
  },
  {
    id: 100,
    chapter: 10,
    namePt: 'O Legado Completo de Alistair Vane',
    nameEn: 'The Complete Legacy of Alistair Vane',
    regionPt: 'Fazenda Raiz-Funda · Selo Final',
    regionEn: 'Deep-Root Farm · Final Seal',
    lorePt:
      'A centésima e última carta do grande grimório do vale. Prova de que quem chegou sem nada transformou a névoa, a terra e a comunidade num lar eterno.',
    loreEn:
      'The hundredth and final card of the valley grimoire. Proof that one who arrived with nothing transformed mist, soil, and community into an eternal home.',
    hintPt: 'Brilha à noite diante da Casa da Fazenda ou ao completar a coleção das 100 Cartas.',
    hintEn: 'Shines at night before the Farmhouse or upon completing the 100-Card collection.',
    pickup: { mapId: 'farm', col: 16, row: 11, nightOnly: true },
  },
];

const CHAPTER_EVENT_HINTS: Record<number, Record<Language, string>> = {
  1: {
    'pt-BR': 'Conquistada ao colher safras na Fazenda, cumprir Decretos Cívicos ou missões dos moradores.',
    en: 'Earned by harvesting Farm crops, completing Civic Decrees, or finishing villager quests.',
  },
  2: {
    'pt-BR': 'Conquistada em minigames, desafios da Praça/Taberna, culinária ou missões de amizade.',
    en: 'Earned through minigames, Square/Tavern challenges, cooking, or friendship quests.',
  },
  3: {
    'pt-BR': 'Conquistada ao coletar ervas, flores e madeira no Bosque dos Sussurros ou missões florestais.',
    en: 'Earned by foraging herbs, flowers, and timber in Whispering Woods or completing forest quests.',
  },
  4: {
    'pt-BR': 'Conquistada pescando no Rio e na Cachoeira, ou completando marcos aquáticos e conquistas.',
    en: 'Earned by fishing at the River and Waterfall, or completing aquatic milestones and achievements.',
  },
  5: {
    'pt-BR': 'Conquistada ao minerar mármore, quartzo e veios de pedra na Pedreira Norte.',
    en: 'Earned by mining marble, quartz, and stone veins in the Northern Quarry.',
  },
  6: {
    'pt-BR': 'Conquistada ao minerar minérios raros ou derrotar monstros nas Minas Profundas.',
    en: 'Earned by mining rare ores or defeating monsters inside the Deep Mines.',
  },
  7: {
    'pt-BR': 'Conquistada ao restaurar lápides, doar relíquias ao Museu ou vencer batalhas nas Catacumbas.',
    en: 'Earned by restoring tombstones, donating relics to the Museum, or winning Catacomb battles.',
  },
  8: {
    'pt-BR': 'Conquistada derrotando criaturas nos Esgotos, cumprindo pactos ou missões secretas.',
    en: 'Earned by defeating Sewer creatures, signing quests, or completing secret missions.',
  },
  9: {
    'pt-BR': 'Conquistada coletando cogumelos/lótus ou vencendo combates no Pântano da Bruma.',
    en: 'Earned by foraging mushrooms/lotus or winning battles in the Mist Swamp.',
  },
  10: {
    'pt-BR': 'Conquistada pescando peixes raros no Cais, cozinhando receitas, Projetos do Vale e Conquistas.',
    en: 'Earned by catching rare Pier fish, cooking recipes, Valley Restoration Projects, and Achievements.',
  },
};

function buildExpandedCards(): LegendCardDefinition[] {
  const chapterById = new Map(CARD_CHAPTERS.map((ch) => [ch.id, ch]));
  const normalizedCore: LegendCardDefinition[] = CORE_12_CARDS.map((card) => ({
    ...card,
    season: getCardSeasonForId(card.id),
  }));
  const expanded: LegendCardDefinition[] = EXPANDED_CARD_SPECS.map((spec) => {
    const ch = chapterById.get(spec.chapter) ?? CARD_CHAPTERS[0];
    const numStr = String(spec.id).padStart(3, '0');
    const cardSeason = getCardSeasonForId(spec.id);
    const isExclusive = RESERVED_EXCLUSIVE_CARD_IDS.has(spec.id);
    const eventHint = isExclusive
      ? { 'pt-BR': spec.hintPt, en: spec.hintEn }
      : CHAPTER_EVENT_HINTS[spec.chapter] ?? { 'pt-BR': spec.hintPt, en: spec.hintEn };
    return {
      id: spec.id,
      chapter: spec.chapter,
      roman: toRomanNumeral(spec.id),
      season: cardSeason,
      accentColor: ch.accentColor,
      assetKey: 'uiCardSealed',
      names: { 'pt-BR': spec.namePt, en: spec.nameEn },
      titles: {
        'pt-BR': `Carta #${numStr} · ${CARD_SEASON_META[cardSeason].labels['pt-BR']}`,
        en: `Card #${numStr} · ${CARD_SEASON_META[cardSeason].labels.en}`,
      },
      region: { 'pt-BR': spec.regionPt, en: spec.regionEn },
      lore: { 'pt-BR': spec.lorePt, en: spec.loreEn },
      passiveBonus: {
        'pt-BR': 'Contribui para os marcos passivos de 10, 25, 50, 75 e 100 Cartas (+1 Sabedoria).',
        en: 'Counts toward the 10, 25, 50, 75 & 100 Card passive milestones (+1 Wisdom).',
      },
      hint: eventHint,
    };
  });
  return [...normalizedCore, ...expanded];
}

/**
 * Full 100-Card Collection ("As 100 Cartas Lendárias de Cinzaverde")
 * divided into exactly 25 cards per season (Spring #001–#025, Summer #026–#050, Autumn #051–#075, Winter #076–#100)
 * across 10 Chapters with progressive milestones at 10, 25, 50, 75, and 100.
 * 100% of cards are awarded through real gameplay events, minigames, and challenges (ZERO loose ground pickups).
 */
export const LEGEND_CARDS_CATALOG: LegendCardDefinition[] = buildExpandedCards();

export function getCardsForChapter(chapterId: number): LegendCardDefinition[] {
  return LEGEND_CARDS_CATALOG.filter((c) => c.chapter === chapterId);
}

export function getCardsForSeason(season: CardSeason): LegendCardDefinition[] {
  return LEGEND_CARDS_CATALOG.filter((c) => c.season === season);
}

export class CardCollectionSystem {
  private unlockedIds = new Set<number>();
  /** Always empty: loose passive ground pickups have been completely removed in favor of real events */
  public worldPickups: WorldCardPickup[] = [];

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.unlockedIds.clear();
    this.worldPickups = [];
  }

  public restoreUnlocked(ids: number[]): void {
    this.unlockedIds.clear();
    for (const id of ids) {
      if (LEGEND_CARDS_CATALOG.some((c) => c.id === id)) {
        this.unlockedIds.add(id);
      }
    }
  }

  /**
   * Returns a random locked non-exclusive card (never hands out Matheus/Camila/Arcade reserved cards
   * #13–#23 from unrelated activities). Falls back cleanly if chapter/season pool is exhausted.
   */
  public getRandomUndiscoveredCard(
    chapterId?: number,
    season?: CardSeason
  ): LegendCardDefinition | null {
    const missing = LEGEND_CARDS_CATALOG.filter(
      (c) =>
        !this.unlockedIds.has(c.id) &&
        !RESERVED_EXCLUSIVE_CARD_IDS.has(c.id) &&
        (chapterId === undefined || c.chapter === chapterId) &&
        (season === undefined || c.season === season)
    );
    if (missing.length === 0) {
      if (chapterId !== undefined) return this.getRandomUndiscoveredCard(undefined, season);
      if (season !== undefined) return this.getRandomUndiscoveredCard(undefined, undefined);
      return null;
    }
    const idx = Math.floor(Math.random() * missing.length);
    return missing[idx] ?? missing[0];
  }

  public unlockCard(cardId: number): LegendCardDefinition | null {
    if (this.unlockedIds.has(cardId)) return null;
    const def = LEGEND_CARDS_CATALOG.find((c) => c.id === cardId) ?? null;
    if (!def) return null;
    this.unlockedIds.add(cardId);
    return def;
  }

  public isUnlocked(cardId: number): boolean {
    return this.unlockedIds.has(cardId);
  }

  public getUnlockedIds(): number[] {
    return Array.from(this.unlockedIds).sort((a, b) => a - b);
  }

  public getCount(): { unlocked: number; total: number } {
    return {
      unlocked: this.unlockedIds.size,
      total: LEGEND_CARDS_CATALOG.length,
    };
  }

  public isPickupVisible(
    _pickup: WorldCardPickup,
    _currentMap: MapId,
    _isNightWindow: boolean,
    _playerX?: number,
    _playerY?: number,
    _isEveningWindow = false,
    _currentSeason?: CardSeason
  ): boolean {
    return false;
  }

  public getNearestPickup(
    _currentMap: MapId,
    _px: number,
    _py: number,
    _isNightWindow: boolean,
    _isEveningWindow = false,
    _currentSeason?: CardSeason
  ): WorldCardPickup | null {
    return null;
  }
}
