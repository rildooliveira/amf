import type { GenderId } from './characterCreator';
import { isPlushieItemId } from './data/plushies';
import { Language } from './game/config';
import type { ItemId } from './game/farming';

export type NpcId =
  | 'gideon'
  | 'bartolomeu'
  | 'clara'
  | 'helena'
  | 'silas'
  | 'livia'
  | 'camila'
  | 'mateus'
  | 'tenorio'
  | 'maria_helena'
  | 'bruto'
  | 'lucas'
  | 'rafael'
  | 'beatriz'
  | 'sofia'
  | 'arthur'
  | 'valentin'
  | 'samira'
  | 'henrique'
  | 'joselia'
  | 'bento'
  | 'vespera'
  | 'marcos';

export type ReputationKind = 'benefactor' | 'tycoon';
export type CivicProfile = 'balanced' | 'benefactor' | 'tycoon';
export type GiftReactionTier = 'love' | 'like' | 'neutral';
export type FamilyStatus = 'none' | 'in_progress' | 'completed';
export type FamilyMode = 'pregnancy' | 'adoption';

export interface NpcProfileDefinition {
  id: NpcId;
  gender: 'male' | 'female' | 'none';
  romanceEligible: boolean;
  names: Record<Language, string>;
  roles: Record<Language, string>;
  bio: Record<Language, string>;
}

export interface NpcRelationshipSnapshot {
  id: NpcId;
  met: boolean;
  points: number;
  hearts: number;
  maxHearts: number;
  progressInHeart: number; // 0..99
  giftedToday: boolean;
  talkedToday: boolean;
  romanceEligible: boolean;
  romanceCompatible: boolean;
  /** Strictly false until friendship reaches 3+ hearts on one of the 6 secret romanceable NPCs! */
  loveUnlocked: boolean;
  lovePoints: number;
  loveHearts: number;
  storyStage: 1 | 2 | 3 | 4;
  isDating: boolean;
  isSpouse: boolean;
  canDate: boolean;
  canPropose: boolean;
  canFamilyQuest: boolean;
}

export interface RelationshipsSnapshot {
  npcs: NpcRelationshipSnapshot[];
  benefactor: number;
  tycoon: number;
  civicProfile: CivicProfile;
  spouseId: NpcId | null;
  cribInstalled: boolean;
  hasChild: boolean;
  familyStatus: FamilyStatus;
  familyMode: FamilyMode | null;
  familyProgressDays: number;
  familyTotalDays: number;
}

export const RELATIONSHIP_CONFIG = {
  POINTS_PER_HEART: 100,
  MAX_HEARTS: 10,
  MAX_POINTS: 1000,
  DATING_MIN_HEARTS: 8,
  PROPOSAL_MIN_HEARTS: 10,
  CRIB_COST_GOLD: 300,
  SPOUSE_MORNING_ENERGY_BONUS: 15,
  FAMILY_GESTATION_DAYS: 14,
  FAMILY_QUEST_GOLD_REWARD: 500,
  FAMILY_QUEST_SEALS_REWARD: 2,
  FAMILY_QUEST_MAX_ENERGY_BONUS: 10,
} as const;

/**
 * Stage 2C Secret Romanceable Roster — EXACTLY 6 NPCs in the entire valley.
 * Their Hidden Love Bar remains strictly invisible until the player reaches 3 Friendship hearts!
 */
export const ROMANCEABLE_NPC_IDS: readonly NpcId[] = [
  'joselia',
  'valentin',
  'vespera',
  'helena',
  'sofia',
  'lucas',
];

export const NPC_CATALOG: Record<NpcId, NpcProfileDefinition> = {
  gideon: {
    id: 'gideon',
    gender: 'none',
    romanceEligible: false,
    names: { 'pt-BR': 'Gideão', en: 'Gideon' },
    roles: {
      'pt-BR': 'Inventariante & Guardião do Portão Leste',
      en: 'Caretaker & Watcher of the East Gate',
    },
    bio: {
      'pt-BR':
        'Um espantalho de cartola cinza e língua afiada que guarda os limites da Fazenda Raiz-Funda desde os tempos de Alistair Vane.',
      en: 'A sharp-tongued scarecrow in a gray top hat who has guarded the borders of Deep-Root Farm since Alistair Vane’s days.',
    },
  },
  bartolomeu: {
    id: 'bartolomeu',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Prefeito Bartolomeu', en: 'Mayor Bartolomeu' },
    roles: {
      'pt-BR': 'Prefeito de Cinzaverde & Guardião dos Tributos',
      en: 'Mayor of Cinzaverde & Keeper of Ledgers',
    },
    bio: {
      'pt-BR':
        'Bartolomeu Vesper administra Cinzaverde entre pilhas de carimbos, decretos e guias territoriais. Tem pavor de juros atrasados — e uma queda secreta por morangos frescos.',
      en: 'Bartolomeu Vesper governs Cinzaverde amid stacks of stamps, decrees, and territorial charters. He dreads overdue taxes—and harbors a secret weakness for fresh strawberries.',
    },
  },
  clara: {
    id: 'clara',
    gender: 'female',
    romanceEligible: false,
    names: { 'pt-BR': 'Dona Clara', en: 'Dona Clara' },
    roles: {
      'pt-BR': 'Padeira & Mercadora de Sementes da Praça',
      en: 'Baker & Square Seed Merchant',
    },
    bio: {
      'pt-BR':
        'Dona Clara Moinho mantém o forno aceso mesmo nas noites mais brumosas. Seu pão de infusão de ervas sustenta meia vila e aquece quem acaba de chegar.',
      en: 'Dona Clara Moinho keeps her hearth glowing through the thickest mists. Her herbal infusion bread sustains half the town and warms every newcomer.',
    },
  },
  helena: {
    id: 'helena',
    gender: 'female',
    romanceEligible: true,
    names: { 'pt-BR': 'Helena Ferro-Frio', en: 'Helena Cold-Iron' },
    roles: {
      'pt-BR': 'Ferreira & Artífice da Forja Nordeste',
      en: 'Blacksmith & Artificer of the Northeast Forge',
    },
    bio: {
      'pt-BR':
        'Mestra da bigorna de Cinzaverde, Helena forja arados e lampiões com precisão inabalável. Por trás do olhar firme, guarda um coração leal e apaixonado por doces de morango.',
      en: 'Master of Cinzaverde’s anvil, Helena forges plows and lanterns with steady precision. Beneath her steely gaze beats a fiercely loyal heart with a soft spot for strawberry jam.',
    },
  },
  silas: {
    id: 'silas',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Dr. Silas Orvalho', en: 'Dr. Silas Dew' },
    roles: {
      'pt-BR': 'Boticário & Alquimista da Orla Norte',
      en: 'Apothecary & Alchemist of the North Edge',
    },
    bio: {
      'pt-BR':
        'Estudioso das raízes lunares e névoas de Cinzaverde, Silas cataloga cada erva que nasce perto da floresta sombria. Aprecia mentes curiosas e infusões de erva-doce.',
      en: 'Scholar of lunar roots and Ashgreen mists, Silas catalogs every herb near the dark woods. He admires curious minds and fragrant ash-fennel infusions.',
    },
  },
  livia: {
    id: 'livia',
    gender: 'female',
    romanceEligible: false,
    names: { 'pt-BR': 'Irmã Lívia', en: 'Sister Livia' },
    roles: {
      'pt-BR': 'Guardiã da Capela & Cronista do Coreto',
      en: 'Chapel Keeper & Gazebo Chronicler',
    },
    bio: {
      'pt-BR':
        'Lívia cuida dos arquivos antigos e das flores de hera junto ao Coreto. Sua serenidade ilumina Cinzaverde mesmo nos Dias das Sombras.',
      en: 'Livia tends the ancient chronicles and ivy blossoms around the Gazebo. Her calm presence brings warmth to Cinzaverde even on Shadow Days.',
    },
  },
  camila: {
    id: 'camila',
    gender: 'female',
    romanceEligible: false,
    names: { 'pt-BR': 'Camila Ritmo', en: 'Camila Rhythm' },
    roles: {
      'pt-BR': 'Instrutora de Postura & Carisma · Academia Ferro & Vigor',
      en: 'Posture & Charisma Instructor · Iron & Vigor Gym',
    },
    bio: {
      'pt-BR':
        'Cheia de energia e elegância, Camila comanda os treinos de postura e oratória na Academia Ferro & Vigor. Adora pão quente e morangos revigorantes.',
      en: 'Bursting with energy and grace, Camila leads posture and oratory drills at Iron & Vigor Gym. She loves warm bread and energizing berries.',
    },
  },
  mateus: {
    id: 'mateus',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Mateus das Docas', en: 'Mateus of the Docks' },
    roles: {
      'pt-BR': 'Carpinteiro Naval · Praça da Praia & Cais',
      en: 'Shipwright · Beach Square & Pier',
    },
    bio: {
      'pt-BR':
        'Mateus repara barcos e pranchas cobertas de bruma na Praça da Praia. Sonhador e protetor, sempre traz histórias do mar e adora farinha dourada e pães caseiros.',
      en: 'Mateus repairs mist-wrapped boats along Beach Square. Warm-hearted and protective, he shares sea tales and loves golden flour and homemade loaves.',
    },
  },
  tenorio: {
    id: 'tenorio',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Padre Tenório', en: 'Father Tenório' },
    roles: {
      'pt-BR': 'Pároco da Capela Antiga · Praça da Igreja',
      en: 'Priest of the Ancient Chapel · Church Square',
    },
    bio: {
      'pt-BR':
        'Acolhedor e sábio, Padre Tenório celebra as bênçãos de casamento, conduz obras de caridade comunitárias e guarda manuscritos raros na Capela.',
      en: 'Warm and wise, Father Tenório blesses weddings, guides daily acts of charity, and safeguards ancient manuscripts inside the Chapel.',
    },
  },
  maria_helena: {
    id: 'maria_helena',
    gender: 'female',
    romanceEligible: false,
    names: { 'pt-BR': 'Beata Maria Helena', en: 'Devout Maria Helena' },
    roles: {
      'pt-BR': 'Zeladora dos Lírios · Praça da Igreja',
      en: 'Lily Caretaker · Church Square',
    },
    bio: {
      'pt-BR':
        'Conhece cada canto antigo de Cinzaverde. Cuida dos lírios do adro e adora sussurrar pistas sobre as 12 Cartas perdidas de Alistair Vane.',
      en: 'Knows every ancient corner of Cinzaverde. Tends the churchyard lilies and gladly shares quiet hints about Alistair Vane’s 12 lost Cards.',
    },
  },
  bruto: {
    id: 'bruto',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Mestre Bruto Valente', en: 'Master Bruto Valente' },
    roles: {
      'pt-BR': 'Treinador de Força · Academia Ferro & Vigor',
      en: 'Strength Coach · Iron & Vigor Gym',
    },
    bio: {
      'pt-BR':
        'De bigode impecável e camisa listrada retrô, Mestre Bruto ergue halteres de ferro fundido desde o amanhecer e exige disciplina de ferro.',
      en: 'Sporting an impeccable mustache and retro striped singlet, Master Bruto lifts cast-iron barbells at dawn and preaches iron discipline.',
    },
  },
  lucas: {
    id: 'lucas',
    gender: 'male',
    romanceEligible: true,
    names: { 'pt-BR': 'Lucas Vento-Sul', en: 'Lucas South-Wind' },
    roles: {
      'pt-BR': 'Mercador · Loja Geral de Itens',
      en: 'Merchant · South-Wind General Store',
    },
    bio: {
      'pt-BR':
        'Atencioso e organizado, Lucas abastece Cinzaverde com sementes, biofertilizantes e mochilas reforçadas. Aprecia muito Nabos da Bruma frescos.',
      en: 'Attentive and organized, Lucas stocks Cinzaverde with seeds, bio-fertilizers, and sturdy packs. He dearly appreciates fresh Mist-Turnips.',
    },
  },
  rafael: {
    id: 'rafael',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Rafael Lenha-Forte', en: 'Rafael Strong-Wood' },
    roles: {
      'pt-BR': 'Marceneiro · Loja de Decoração & Móveis',
      en: 'Carpenter · Strong-Wood Furniture Shop',
    },
    bio: {
      'pt-BR':
        'Artesão de mãos firmes que talha estantes, tapetes e berços de madeira nobre para os lares de Cinzaverde. Adora pão quentinho e trigo dourado.',
      en: 'Steady-handed woodworker carving bookcases, lamps, and hardwood cribs for Cinzaverde homes. Loves warm loaves and golden wheat.',
    },
  },
  beatriz: {
    id: 'beatriz',
    gender: 'female',
    romanceEligible: false,
    names: { 'pt-BR': 'Beatriz Agulha-Dourada', en: 'Beatriz Golden-Needle' },
    roles: {
      'pt-BR': 'Estilista · Loja de Roupas & Alfaiataria',
      en: 'Tailor · Golden-Needle Tailor Shop',
    },
    bio: {
      'pt-BR':
        'Costureira visionária que combina elegância gótica com tecidos práticos para a fazenda. Tem paixão por compota de morango e erva-doce.',
      en: 'Visionary seamstress blending gothic elegance with sturdy farm fabrics. Passionate about strawberry jam and aromatic ash-fennel.',
    },
  },
  sofia: {
    id: 'sofia',
    gender: 'female',
    romanceEligible: true,
    names: { 'pt-BR': 'Sofia Maré-Alta', en: 'Sofia High-Tide' },
    roles: {
      'pt-BR': 'Mestra do Cais · Loja da Praia',
      en: 'Pier Master · Beach & Tackle Shop',
    },
    bio: {
      'pt-BR':
        'Navegadora destemida de olhar sereno que mantém a Loja da Praia abastecida de varas e Iscas de Névoa. Adora morangos frescos e pão de ervas.',
      en: 'Fearless sailor with a calm gaze keeping the Beach Shop stocked with rods and Mist Bait. Loves fresh strawberries and herbal bread.',
    },
  },
  arthur: {
    id: 'arthur',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Arthur Sombrio', en: 'Arthur Shadowbrook' },
    roles: {
      'pt-BR': 'Cronista & Arquivista · Praça da Igreja',
      en: 'Chronicler & Archivist · Church Square',
    },
    bio: {
      'pt-BR':
        'Poeta reservado que transcreve crônicas antigas sob os lampiões do adro da Igreja. Encanta-se por erva-doce aromática e nabos luminosos.',
      en: 'Reserved poet transcribing ancient chronicles beneath the churchyard lamps. Enchanted by fragrant ash-fennel and glowing mist-turnips.',
    },
  },
  valentin: {
    id: 'valentin',
    gender: 'male',
    romanceEligible: true,
    names: { 'pt-BR': 'Valentin Pincel-Fino', en: 'Valentin Fine-Brush' },
    roles: {
      'pt-BR': 'Mestre Retratista & Estilista · Ateliê Pincel & Seda',
      en: 'Master Portraitist & Stylist · Brush & Silk Atelier',
    },
    bio: {
      'pt-BR':
        'Artista charmoso recém-chegado à Praça Central. Pinta quadros exclusivos de Cinzaverde, confecciona trajes de gala e transforma penteados diante do seu espelho dourado.',
      en: 'Charming artist newly arrived at Central Square. Paints exclusive Cinzaverde canvases, tailors gala attire, and styles hair before his golden mirror.',
    },
  },
  samira: {
    id: 'samira',
    gender: 'none',
    romanceEligible: false,
    names: { 'pt-BR': 'Samira Brilho-da-Bruma', en: 'Samira Mist-Glow' },
    roles: {
      'pt-BR': 'Cabeleireira & Dona do Salão Brilho da Bruma',
      en: 'Hairstylist & Owner of Mist Glow Salon',
    },
    bio: {
      'pt-BR':
        'Drag queen radiante, acolhedora e espirituosa que trocou a correria da capital pela paz de Cinzaverde para realizar o sonho de abrir seu próprio salão. Adora flores aromáticas, mel silvestre e pelúcias fofas!',
      en: 'Joyful, graceful, warm-hearted drag queen who traded the rush of the capital for the calm of Cinzaverde to fulfill her dream of opening her own salon. Loves fragrant flowers, wild honey, and cute plushies!',
    },
  },
  henrique: {
    id: 'henrique',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Dr. Henrique Calmo', en: 'Dr. Henrique Calmo' },
    roles: {
      'pt-BR': 'Médico Chefe · Clínica Médica de Cinzaverde',
      en: 'Chief Physician · Cinzaverde Medical Clinic',
    },
    bio: {
      'pt-BR':
        'Médico sereno e dedicado que cuida de toda Cinzaverde na Clínica da Praça Central. Prepara tônicos energéticos e atende quem trabalha além da meia-noite.',
      en: 'Calm, devoted physician caring for all of Cinzaverde at the Central Square Clinic. Prepares restorative tonics and treats anyone who collapses past midnight.',
    },
  },
  joselia: {
    id: 'joselia',
    gender: 'female',
    romanceEligible: true,
    names: { 'pt-BR': 'Enfermeira Josélia', en: 'Nurse Josélia' },
    roles: {
      'pt-BR': 'Enfermeira Chefe · Clínica Médica de Cinzaverde',
      en: 'Head Nurse · Cinzaverde Medical Clinic',
    },
    bio: {
      'pt-BR':
        'Atenciosa, bem-humorada e de sorriso contagiante, Josélia mantém a Clínica sempre organizada e cuida dos pacientes com chá quentinho e carinho. Adora flores, frutas silvestres e pelúcias.',
      en: 'Caring, witty, and bright-smiling, Josélia keeps the Clinic spotless and nurses patients back to strength with warm tea and kindness. Loves flowers, wild berries, and plushies.',
    },
  },
  bento: {
    id: 'bento',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Sr. Bento Relojoeiro', en: 'Mr. Bento the Clockmaker' },
    roles: {
      'pt-BR': 'Relojoeiro & Memória Viva da Praça Central',
      en: 'Clockmaker & Living Memory of Central Square',
    },
    bio: {
      'pt-BR':
        'Ancião gentil de boina e bigode grisalho que calibra os ponteiros da Torre do Relógio desde a juventude. Conheceu Alistair Vane pessoalmente e adora pão quentinho e chá de flores.',
      en: 'Kind elder in a wool cap who has calibrated the Clock Tower hands since his youth. Knew Alistair Vane personally and adores warm bread and flower tea.',
    },
  },
  vespera: {
    id: 'vespera',
    gender: 'female',
    romanceEligible: true,
    names: { 'pt-BR': 'Bruxa Vespera', en: 'Witch Vespera' },
    roles: {
      'pt-BR': 'Herbalista Mística · Cabana do Pântano da Bruma',
      en: 'Mystic Herbalist · Mist Swamp Cabin',
    },
    bio: {
      'pt-BR':
        'Guardiã solitária das águas esmeralda do Pântano da Bruma. Destila elixires raros a partir de cogumelos luminescentes, pinhas e amoras, e conhece segredos profundos sobre as 12 Cartas.',
      en: 'Solitary guardian of the emerald waters of Mist Swamp. Brews rare elixirs from luminescent swamp mushrooms, pinecones, and wild berries, and guards deep secrets of the 12 Cards.',
    },
  },
  marcos: {
    id: 'marcos',
    gender: 'male',
    romanceEligible: false,
    names: { 'pt-BR': 'Engenheiro Marcos', en: 'Engineer Marcos' },
    roles: {
      'pt-BR': 'Engenheiro & Construtor · Oficina de Cinzaverde',
      en: 'Town Engineer & Builder · Cinzaverde Workshop',
    },
    bio: {
      'pt-BR':
        'Engenheiro prático e apaixonado por plantas arquitetônicas. Transforma madeira, pedra e minérios do vale em galinheiros, celeiros, poços, reformas residenciais e até no Estaleiro do Rio.',
      en: 'Practical master engineer with a passion for architectural blueprints. Transforms valley wood, stone, and ores into coops, barns, wells, farmhouse expansions, and even the River Shipyard.',
    },
  },
};

export function isRomanceCompatible(_playerGender: GenderId, npcId: NpcId): boolean {
  const profile = NPC_CATALOG[npcId];
  if (!profile || !profile.romanceEligible) return false;
  return true;
}

export function evaluateGiftPreference(
  npcId: NpcId,
  itemId: ItemId
): { tier: GiftReactionTier; affinityDelta: number } {
  // Collectible Arcade Plushies are universally adored by every resident of Cinzaverde!
  if (isPlushieItemId(itemId)) {
    return { tier: 'love', affinityDelta: 90 };
  }

  // FASE 3B: Hidromel Real é um presente amado por todos os moradores adultos do vale!
  if (itemId === 'food_royal_mead') {
    return { tier: 'love', affinityDelta: 85 };
  }

  // FASE 3B: Relíquias antigas da Mina encantam historiadores, místicos e moradores curiosos
  if (itemId === 'relic_fossil_bruma' || itemId === 'relic_sol_antigo') {
    if (
      npcId === 'gideon' ||
      npcId === 'bartolomeu' ||
      npcId === 'vespera' ||
      npcId === 'henrique' ||
      npcId === 'bento'
    ) {
      return { tier: 'love', affinityDelta: 90 };
    }
    return { tier: 'like', affinityDelta: 55 };
  }

  // FASE 3B/3C: Produtos artesanais e pratos cozinhados na casa reformada
  if (itemId === 'food_bolo_pinha') {
    return { tier: 'love', affinityDelta: 80 };
  }
  if (
    itemId === 'food_artisan_jam' ||
    itemId === 'proc_artisan_cheese' ||
    itemId === 'food_sopa_cogumelos' ||
    itemId === 'food_torta_frutas' ||
    itemId === 'food_maca_mel' ||
    itemId === 'food_peixe_grelhado' ||
    itemId === 'food_cha_bruma'
  ) {
    return { tier: 'like', affinityDelta: 55 };
  }

  if (npcId === 'marcos') {
    if (
      itemId === 'iron_ore' ||
      itemId === 'gold_ore' ||
      itemId === 'food_mist_coffee' ||
      itemId === 'copper_ore'
    ) {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'wood' || itemId === 'stone' || itemId === 'food_clara_bread') {
      return { tier: 'like', affinityDelta: 48 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'henrique') {
    if (itemId === 'food_flower_tea' || itemId === 'rare_herb' || itemId === 'flower_lavanda_cinza') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'crop_ash_fennel' || itemId === 'honey_wild' || itemId === 'forage_apple') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'joselia') {
    if (
      itemId === 'flower_rosa_noturna' ||
      itemId === 'flower_lirio_bruma' ||
      itemId === 'forage_wild_berries' ||
      itemId === 'food_strawberry_jam'
    ) {
      return { tier: 'love', affinityDelta: 90 };
    }
    if (
      itemId === 'food_flower_tea' ||
      itemId === 'food_clara_bread' ||
      itemId === 'forage_apple' ||
      itemId === 'flower_dente_ouro'
    ) {
      return { tier: 'like', affinityDelta: 50 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'vespera') {
    if (
      itemId === 'forage_swamp_mushroom' ||
      itemId === 'forage_pinecone' ||
      itemId === 'forage_wild_berries' ||
      itemId === 'flower_mist_lotus' ||
      itemId === 'rare_herb'
    ) {
      return { tier: 'love', affinityDelta: 95 };
    }
    if (
      itemId === 'flower_rosa_noturna' ||
      itemId === 'honey_mist' ||
      itemId === 'crop_ash_fennel' ||
      itemId === 'forage_apple'
    ) {
      return { tier: 'like', affinityDelta: 50 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'bento') {
    if (
      itemId === 'food_clara_bread' ||
      itemId === 'food_flower_tea' ||
      itemId === 'food_mist_coffee' ||
      itemId === 'forage_apple'
    ) {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (
      itemId === 'food_strawberry_jam' ||
      itemId === 'honey_wild' ||
      itemId === 'crop_golden_wheat'
    ) {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'clara') {
    if (itemId === 'food_clara_bread' || itemId === 'food_strawberry_jam') {
      return { tier: 'love', affinityDelta: 80 };
    }
    if (
      itemId === 'crop_mist_turnip' ||
      itemId === 'crop_ash_fennel' ||
      itemId === 'proc_golden_flour'
    ) {
      return { tier: 'like', affinityDelta: 40 };
    }
    return { tier: 'neutral', affinityDelta: 15 };
  }

  if (npcId === 'bartolomeu') {
    if (itemId === 'crop_wall_strawberry' || itemId === 'food_strawberry_jam') {
      return { tier: 'love', affinityDelta: 80 };
    }
    if (itemId === 'food_clara_bread' || itemId === 'crop_golden_wheat') {
      return { tier: 'like', affinityDelta: 40 };
    }
    return { tier: 'neutral', affinityDelta: 15 };
  }

  if (npcId === 'helena') {
    if (itemId === 'food_strawberry_jam' || itemId === 'food_clara_bread') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'crop_wall_strawberry' || itemId === 'proc_golden_flour') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'silas') {
    if (itemId === 'crop_ash_fennel' || itemId === 'crop_mist_turnip') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'food_strawberry_jam' || itemId === 'food_clara_bread') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'livia') {
    if (itemId === 'crop_mist_turnip' || itemId === 'food_clara_bread') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'crop_ash_fennel' || itemId === 'food_strawberry_jam') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'camila') {
    if (itemId === 'crop_wall_strawberry' || itemId === 'food_clara_bread') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'food_strawberry_jam' || itemId === 'crop_golden_wheat') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'mateus') {
    if (itemId === 'proc_golden_flour' || itemId === 'food_clara_bread') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'crop_golden_wheat' || itemId === 'food_strawberry_jam') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'lucas') {
    if (itemId === 'crop_mist_turnip' || itemId === 'proc_golden_flour') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'crop_golden_wheat' || itemId === 'food_clara_bread') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'rafael') {
    if (itemId === 'food_clara_bread' || itemId === 'crop_golden_wheat') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'proc_golden_flour' || itemId === 'food_strawberry_jam') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'beatriz') {
    if (itemId === 'food_strawberry_jam' || itemId === 'crop_ash_fennel') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'crop_wall_strawberry' || itemId === 'crop_mist_turnip') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'sofia') {
    if (itemId === 'crop_wall_strawberry' || itemId === 'food_clara_bread') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'food_strawberry_jam' || itemId === 'crop_mist_turnip') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'arthur') {
    if (itemId === 'crop_ash_fennel' || itemId === 'crop_mist_turnip') {
      return { tier: 'love', affinityDelta: 85 };
    }
    if (itemId === 'food_clara_bread' || itemId === 'food_strawberry_jam') {
      return { tier: 'like', affinityDelta: 45 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'valentin') {
    if (
      itemId === 'flower_rosa_noturna' ||
      itemId === 'flower_lirio_bruma' ||
      itemId === 'flower_mist_lotus' ||
      itemId === 'food_strawberry_jam'
    ) {
      return { tier: 'love', affinityDelta: 90 };
    }
    if (
      itemId === 'flower_lavanda_cinza' ||
      itemId === 'flower_dente_ouro' ||
      itemId === 'food_barley_cider' ||
      itemId === 'food_mist_coffee'
    ) {
      return { tier: 'like', affinityDelta: 50 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'samira') {
    if (
      itemId === 'flower_lirio_bruma' ||
      itemId === 'flower_lavanda_cinza' ||
      itemId === 'flower_rosa_noturna' ||
      itemId === 'flower_mist_lotus' ||
      itemId === 'honey_mist'
    ) {
      return { tier: 'love', affinityDelta: 90 };
    }
    if (
      itemId === 'flower_dente_ouro' ||
      itemId === 'honey_wild' ||
      itemId === 'food_mist_cocktail' ||
      itemId === 'food_clara_bread'
    ) {
      return { tier: 'like', affinityDelta: 50 };
    }
    return { tier: 'neutral', affinityDelta: 20 };
  }

  if (npcId === 'tenorio' || npcId === 'maria_helena') {
    if (itemId === 'food_clara_bread' || itemId === 'crop_ash_fennel') {
      return { tier: 'love', affinityDelta: 75 };
    }
    if (itemId === 'crop_mist_turnip' || itemId === 'food_strawberry_jam') {
      return { tier: 'like', affinityDelta: 40 };
    }
    return { tier: 'neutral', affinityDelta: 15 };
  }

  if (npcId === 'bruto') {
    if (itemId === 'food_clara_bread' || itemId === 'food_strawberry_jam') {
      return { tier: 'love', affinityDelta: 75 };
    }
    if (itemId === 'crop_wall_strawberry' || itemId === 'crop_golden_wheat') {
      return { tier: 'like', affinityDelta: 40 };
    }
    return { tier: 'neutral', affinityDelta: 15 };
  }

  // Gideon
  if (itemId === 'crop_mist_turnip' || itemId === 'food_clara_bread') {
    return { tier: 'like', affinityDelta: 40 };
  }
  return { tier: 'neutral', affinityDelta: 15 };
}

function createZeroNpcRecord<T>(value: T): Record<NpcId, T> {
  return {
    gideon: value,
    bartolomeu: value,
    clara: value,
    helena: value,
    silas: value,
    livia: value,
    camila: value,
    mateus: value,
    tenorio: value,
    maria_helena: value,
    bruto: value,
    lucas: value,
    rafael: value,
    beatriz: value,
    sofia: value,
    arthur: value,
    valentin: value,
    samira: value,
    henrique: value,
    joselia: value,
    bento: value,
    vespera: value,
    marcos: value,
  };
}

export class RelationshipSystem {
  private affinity: Record<NpcId, number> = createZeroNpcRecord(0);
  private lovePoints: Record<NpcId, number> = createZeroNpcRecord(0);
  private met: Record<NpcId, boolean> = createZeroNpcRecord(false);
  private giftedToday: Record<NpcId, boolean> = createZeroNpcRecord(false);
  private talkedToday: Record<NpcId, boolean> = createZeroNpcRecord(false);
  private datingNpcIds = new Set<NpcId>();
  public spouseId: NpcId | null = null;
  public cribInstalled = false;
  public hasChild = false;
  public familyStatus: FamilyStatus = 'none';
  public familyMode: FamilyMode | null = null;
  public familyProgressDays = 0;
  private benefactor = 0;
  private tycoon = 0;

  public reset(): void {
    this.affinity = createZeroNpcRecord(0);
    this.lovePoints = createZeroNpcRecord(0);
    this.met = createZeroNpcRecord(false);
    this.giftedToday = createZeroNpcRecord(false);
    this.talkedToday = createZeroNpcRecord(false);
    this.datingNpcIds.clear();
    this.spouseId = null;
    this.cribInstalled = false;
    this.hasChild = false;
    this.familyStatus = 'none';
    this.familyMode = null;
    this.familyProgressDays = 0;
    this.benefactor = 0;
    this.tycoon = 0;
  }

  public resetDailyGifts(): void {
    this.giftedToday = createZeroNpcRecord(false);
    this.talkedToday = createZeroNpcRecord(false);
  }

  public markMet(npcId: NpcId): void {
    this.met[npcId] = true;
  }

  public hasMet(npcId: NpcId): boolean {
    return this.met[npcId] ?? false;
  }

  public hasGiftedToday(npcId: NpcId): boolean {
    return this.giftedToday[npcId] ?? false;
  }

  public markGiftedToday(npcId: NpcId): void {
    this.giftedToday[npcId] = true;
  }

  public hasTalkedToday(npcId: NpcId): boolean {
    return this.talkedToday[npcId] ?? false;
  }

  /**
   * Awards +15 Friendship points once per day per NPC upon talking,
   * and +15 Love points if the secret Love Bar is unlocked!
   */
  public recordDailyTalk(npcId: NpcId): {
    firstTalkToday: boolean;
    unlockedLove: boolean;
    newHearts: number;
  } {
    this.met[npcId] = true;
    const prevUnlocked = this.isLoveUnlocked(npcId);
    if (this.talkedToday[npcId]) {
      return {
        firstTalkToday: false,
        unlockedLove: false,
        newHearts: this.getHearts(npcId),
      };
    }
    this.talkedToday[npcId] = true;
    this.addAffinity(npcId, 15);
    const nowUnlocked = this.isLoveUnlocked(npcId);
    return {
      firstTalkToday: true,
      unlockedLove: !prevUnlocked && nowUnlocked,
      newHearts: this.getHearts(npcId),
    };
  }

  public getAffinity(npcId: NpcId): number {
    return this.affinity[npcId] ?? 0;
  }

  public getHearts(npcId: NpcId): number {
    const pts = this.getAffinity(npcId);
    return Math.min(
      RELATIONSHIP_CONFIG.MAX_HEARTS,
      Math.floor(pts / RELATIONSHIP_CONFIG.POINTS_PER_HEART)
    );
  }

  public getStoryStage(npcId: NpcId): 1 | 2 | 3 | 4 {
    const h = this.getHearts(npcId);
    if (h >= 9) return 4;
    if (h >= 6) return 3;
    if (h >= 3) return 2;
    return 1;
  }

  /**
   * Hidden Love Bar strictly unlocks ONLY on the 6 secret romanceable NPCs
   * once Friendship reaches 3+ hearts! Never shown before that.
   */
  public isLoveUnlocked(npcId: NpcId): boolean {
    const profile = NPC_CATALOG[npcId];
    return Boolean(profile?.romanceEligible && this.getHearts(npcId) >= 3);
  }

  public getLovePoints(npcId: NpcId): number {
    if (!this.isLoveUnlocked(npcId)) return 0;
    return this.lovePoints[npcId] ?? 0;
  }

  public getLoveHearts(npcId: NpcId): number {
    if (!this.isLoveUnlocked(npcId)) return 0;
    return Math.min(
      RELATIONSHIP_CONFIG.MAX_HEARTS,
      Math.floor((this.lovePoints[npcId] ?? 0) / RELATIONSHIP_CONFIG.POINTS_PER_HEART)
    );
  }

  public isDating(npcId: NpcId): boolean {
    return this.datingNpcIds.has(npcId) || this.spouseId === npcId;
  }

  public isSpouse(npcId: NpcId): boolean {
    return this.spouseId === npcId;
  }

  public canDate(npcId: NpcId, playerGender: GenderId): boolean {
    if (!isRomanceCompatible(playerGender, npcId)) return false;
    if (!this.isLoveUnlocked(npcId)) return false;
    if (this.spouseId !== null) return false;
    if (this.datingNpcIds.has(npcId)) return false;
    return (
      this.getHearts(npcId) >= RELATIONSHIP_CONFIG.DATING_MIN_HEARTS ||
      this.getLoveHearts(npcId) >= 6
    );
  }

  public canPropose(npcId: NpcId, playerGender: GenderId): boolean {
    if (!isRomanceCompatible(playerGender, npcId)) return false;
    if (!this.isLoveUnlocked(npcId)) return false;
    if (this.spouseId !== null) return false;
    return (
      this.getHearts(npcId) >= RELATIONSHIP_CONFIG.PROPOSAL_MIN_HEARTS ||
      this.getLoveHearts(npcId) >= RELATIONSHIP_CONFIG.PROPOSAL_MIN_HEARTS
    );
  }

  public canStartFamilyQuest(npcId: NpcId): boolean {
    return (
      this.spouseId === npcId &&
      this.cribInstalled &&
      this.familyStatus === 'none' &&
      !this.hasChild &&
      this.getHearts(npcId) >= RELATIONSHIP_CONFIG.PROPOSAL_MIN_HEARTS
    );
  }

  public startDating(npcId: NpcId): boolean {
    if (this.spouseId !== null) return false;
    this.met[npcId] = true;
    this.datingNpcIds.add(npcId);
    if (this.isLoveUnlocked(npcId)) {
      this.lovePoints[npcId] = Math.min(
        RELATIONSHIP_CONFIG.MAX_POINTS,
        Math.max(this.lovePoints[npcId] ?? 0, 650)
      );
    }
    return true;
  }

  public marry(npcId: NpcId): boolean {
    if (this.spouseId !== null) return false;
    this.met[npcId] = true;
    this.datingNpcIds.add(npcId);
    this.spouseId = npcId;
    if (this.isLoveUnlocked(npcId)) {
      this.lovePoints[npcId] = RELATIONSHIP_CONFIG.MAX_POINTS;
    }
    return true;
  }

  public installCrib(): boolean {
    if (this.cribInstalled) return false;
    this.cribInstalled = true;
    return true;
  }

  /**
   * Starts the realistic 14-day pregnancy or adoption timeline.
   */
  public startFamilyProgress(mode: FamilyMode): boolean {
    if (this.spouseId === null || !this.cribInstalled || this.familyStatus !== 'none') {
      return false;
    }
    this.familyStatus = 'in_progress';
    this.familyMode = mode;
    this.familyProgressDays = 0;
    return true;
  }

  /**
   * Advances the 14-day pregnancy / adoption counter by 1 night on sleep.
   */
  public advanceFamilyDay(): {
    advanced: boolean;
    day: number;
    milestone: 'day7' | 'day13' | 'born' | null;
  } {
    if (this.familyStatus !== 'in_progress') {
      return { advanced: false, day: this.familyProgressDays, milestone: null };
    }
    this.familyProgressDays = Math.min(
      RELATIONSHIP_CONFIG.FAMILY_GESTATION_DAYS,
      this.familyProgressDays + 1
    );
    if (this.familyProgressDays >= RELATIONSHIP_CONFIG.FAMILY_GESTATION_DAYS) {
      this.familyStatus = 'completed';
      this.hasChild = true;
      return { advanced: true, day: this.familyProgressDays, milestone: 'born' };
    }
    if (this.familyProgressDays === 7) {
      return { advanced: true, day: 7, milestone: 'day7' };
    }
    if (this.familyProgressDays === 13) {
      return { advanced: true, day: 13, milestone: 'day13' };
    }
    return { advanced: true, day: this.familyProgressDays, milestone: null };
  }

  public completeFamilyQuest(): boolean {
    if (this.spouseId === null || !this.cribInstalled || this.hasChild) return false;
    this.familyStatus = 'completed';
    this.familyProgressDays = RELATIONSHIP_CONFIG.FAMILY_GESTATION_DAYS;
    this.hasChild = true;
    return true;
  }

  public addAffinity(npcId: NpcId, delta: number): number {
    this.met[npcId] = true;
    const wasUnlocked = this.isLoveUnlocked(npcId);
    const prev = this.affinity[npcId] ?? 0;
    const next = Math.max(0, Math.min(RELATIONSHIP_CONFIG.MAX_POINTS, prev + delta));
    this.affinity[npcId] = next;

    // Grow the hidden Love Bar once the 3-heart threshold is crossed on one of the 6 secret NPCs
    const isNowUnlocked = this.isLoveUnlocked(npcId);
    if (isNowUnlocked && delta > 0) {
      if (!wasUnlocked) {
        // First bloom of secret romance starts gently at 1 pink heart (100 pts)
        this.lovePoints[npcId] = Math.max(this.lovePoints[npcId] ?? 0, 100);
      } else {
        const loveGain = Math.max(10, Math.round(delta * 0.9));
        this.lovePoints[npcId] = Math.min(
          RELATIONSHIP_CONFIG.MAX_POINTS,
          (this.lovePoints[npcId] ?? 0) + loveGain
        );
      }
    }
    return delta;
  }

  public addReputation(kind: ReputationKind, delta: number): number {
    if (delta === 0) return 0;
    if (kind === 'benefactor') {
      this.benefactor = Math.max(0, this.benefactor + delta);
    } else {
      this.tycoon = Math.max(0, this.tycoon + delta);
    }
    return delta;
  }

  public getCivicProfile(): CivicProfile {
    if (this.benefactor > this.tycoon) return 'benefactor';
    if (this.tycoon > this.benefactor) return 'tycoon';
    return 'balanced';
  }

  public getSnapshot(playerGender: GenderId = 'male'): RelationshipsSnapshot {
    const npcIds = Object.keys(NPC_CATALOG) as NpcId[];
    const npcs: NpcRelationshipSnapshot[] = npcIds.map((id) => {
      const points = this.affinity[id] ?? 0;
      const hearts = Math.min(
        RELATIONSHIP_CONFIG.MAX_HEARTS,
        Math.floor(points / RELATIONSHIP_CONFIG.POINTS_PER_HEART)
      );
      const progressInHeart =
        hearts >= RELATIONSHIP_CONFIG.MAX_HEARTS
          ? RELATIONSHIP_CONFIG.POINTS_PER_HEART
          : points % RELATIONSHIP_CONFIG.POINTS_PER_HEART;

      const profile = NPC_CATALOG[id];
      const romanceCompatible = isRomanceCompatible(playerGender, id);
      const loveUnlocked = this.isLoveUnlocked(id);
      const lovePts = loveUnlocked ? this.lovePoints[id] ?? 0 : 0;
      const loveHearts = loveUnlocked
        ? Math.min(
            RELATIONSHIP_CONFIG.MAX_HEARTS,
            Math.floor(lovePts / RELATIONSHIP_CONFIG.POINTS_PER_HEART)
          )
        : 0;

      return {
        id,
        met: this.met[id] ?? false,
        points,
        hearts,
        maxHearts: RELATIONSHIP_CONFIG.MAX_HEARTS,
        progressInHeart,
        giftedToday: this.giftedToday[id] ?? false,
        talkedToday: this.talkedToday[id] ?? false,
        romanceEligible: profile.romanceEligible,
        romanceCompatible,
        loveUnlocked,
        lovePoints: lovePts,
        loveHearts,
        storyStage: this.getStoryStage(id),
        isDating: this.isDating(id),
        isSpouse: this.isSpouse(id),
        canDate: this.canDate(id, playerGender),
        canPropose: this.canPropose(id, playerGender),
        canFamilyQuest: this.canStartFamilyQuest(id),
      };
    });

    return {
      npcs,
      benefactor: this.benefactor,
      tycoon: this.tycoon,
      civicProfile: this.getCivicProfile(),
      spouseId: this.spouseId,
      cribInstalled: this.cribInstalled,
      hasChild: this.hasChild,
      familyStatus: this.familyStatus,
      familyMode: this.familyMode,
      familyProgressDays: this.familyProgressDays,
      familyTotalDays: RELATIONSHIP_CONFIG.FAMILY_GESTATION_DAYS,
    };
  }

  public restoreState(data: {
    npcs: Array<{
      id: NpcId;
      met: boolean;
      points: number;
      giftedToday: boolean;
      talkedToday?: boolean;
      lovePoints?: number;
      isDating: boolean;
    }>;
    benefactor: number;
    tycoon: number;
    spouseId: NpcId | null;
    cribInstalled: boolean;
    hasChild: boolean;
    familyStatus: FamilyStatus;
    familyMode: FamilyMode | null;
    familyProgressDays: number;
  }): void {
    this.reset();
    for (const n of data.npcs) {
      if (!(n.id in NPC_CATALOG)) continue;
      this.met[n.id] = Boolean(n.met);
      this.affinity[n.id] = Math.max(0, Math.min(RELATIONSHIP_CONFIG.MAX_POINTS, Math.round(n.points)));
      this.giftedToday[n.id] = Boolean(n.giftedToday);
      this.talkedToday[n.id] = Boolean(n.talkedToday);
      const restoredLove =
        typeof n.lovePoints === 'number'
          ? n.lovePoints
          : this.isLoveUnlocked(n.id)
          ? Math.max(100, Math.round(this.affinity[n.id] * 0.75))
          : 0;
      this.lovePoints[n.id] = Math.max(
        0,
        Math.min(RELATIONSHIP_CONFIG.MAX_POINTS, Math.round(restoredLove))
      );
      if (n.isDating) this.datingNpcIds.add(n.id);
    }
    this.benefactor = Math.max(0, Math.round(data.benefactor ?? 0));
    this.tycoon = Math.max(0, Math.round(data.tycoon ?? 0));
    this.spouseId = data.spouseId ?? null;
    this.cribInstalled = Boolean(data.cribInstalled);
    this.hasChild = Boolean(data.hasChild);
    this.familyStatus = data.familyStatus ?? (this.hasChild ? 'completed' : 'none');
    this.familyMode = data.familyMode ?? null;
    this.familyProgressDays = Math.max(0, Math.round(data.familyProgressDays ?? 0));
  }
}
