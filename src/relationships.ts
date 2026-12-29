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
  | 'marcos'
  | 'shadow_merchant'
  | 'valdir'
  | 'otavio_alencar'
  | 'cecilia_alencar'
  | 'marina_alencar'
  | 'pastor_jonas'
  | 'ester_nogueira'
  | 'gabriel_nogueira'
  | 'vitor_vasconcelos'
  | 'monica_vasconcelos'
  | 'isabela_vasconcelos'
  | 'pedrinho_vasconcelos'
  | 'tereza_ferraz'
  | 'caua_ferraz'
  | 'bia_ferraz'
  | 'raimundo_moreira'
  | 'lucia_moreira'
  | 'taina_moreira'
  | 'rildo_fernandes'
  | 'samuel_fernandes'
  | 'matheus_henrique'
  | 'heitor';

export type ReputationKind = 'benefactor' | 'tycoon';
export type CivicProfile = 'balanced' | 'benefactor' | 'tycoon';
export type GiftReactionTier = 'love' | 'like' | 'neutral' | 'dislike';
export type FamilyStatus = 'none' | 'in_progress' | 'completed';
export type FamilyMode = 'pregnancy' | 'adoption';
export type ChurchAffiliation = 'catholic' | 'evangelical' | 'none';
export type CharacterAgeGroup = 'adult' | 'teen' | 'child';

export interface NpcProfileDefinition {
  id: NpcId;
  gender: 'male' | 'female' | 'none';
  romanceEligible: boolean;
  /** Strict religious exclusivity: Catholics never enter the Evangelical Church, Evangelicals never enter the Catholic Church. */
  churchAffiliation: ChurchAffiliation;
  /** Uniform sprite scale group: 'adult' (1.00), 'teen' (0.85), 'child' (0.70). */
  ageGroup: CharacterAgeGroup;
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
  DATING_MIN_HEARTS: 6,
  PROPOSAL_MIN_HEARTS: 8,
  CRIB_COST_GOLD: 300,
  SPOUSE_MORNING_ENERGY_BONUS: 15,
  FAMILY_GESTATION_DAYS: 10,
  FAMILY_QUEST_GOLD_REWARD: 500,
  FAMILY_QUEST_SEALS_REWARD: 2,
  FAMILY_QUEST_MAX_ENERGY_BONUS: 10,
} as const;

export const FRIENDSHIP_FULL_POINTS = 500;

/**
 * Exact 11 Deep-Story Romanceable Adult Villagers (6 original + 5 residential expansion).
 * STRICT LOVE BAR RULE: Love Bar stays 100% hidden until Friendship reaches 100% (500 pts / 5 hearts)
 * AND appears ONLY for these 11 characters.
 * INVIOLABLE RULE: Nurse Josélia Fernandes ('joselia') is happily married to Rildo Fernandes
 * (mother of Samuel and Matheus Henrique), is NOT romanceable, and NEVER has romance with Dr. Zenon Arquimedes ('henrique').
 */
export const DEEP_ROMANCE_NPC_IDS: readonly NpcId[] = [
  'henrique',
  'samira',
  'vespera',
  'marcos',
  'clara',
  'valentin',
  'marina_alencar',
  'gabriel_nogueira',
  'isabela_vasconcelos',
  'caua_ferraz',
  'taina_moreira',
];

export const ROMANCEABLE_NPC_IDS: readonly NpcId[] = DEEP_ROMANCE_NPC_IDS;

export const NPC_CATALOG: Record<NpcId, NpcProfileDefinition> = {
  gideon: {
    id: 'gideon',
    gender: 'none',
    romanceEligible: false,
    churchAffiliation: 'none',
    ageGroup: 'adult',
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
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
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
    romanceEligible: true,
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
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
    romanceEligible: false,
    churchAffiliation: 'none',
    ageGroup: 'adult',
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
    churchAffiliation: 'none',
    ageGroup: 'adult',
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
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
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
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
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
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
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
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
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
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Beata Maria Helena', en: 'Devout Maria Helena' },
    roles: {
      'pt-BR': 'Zeladora dos Lírios · Praça da Igreja',
      en: 'Lily Caretaker · Church Square',
    },
    bio: {
      'pt-BR':
        'Conhece cada canto antigo de Cinzaverde e cuida dos lírios da Igreja Católica. Tem fama cômica na vila por detestar banhos — jura que água demais dá friagem nos ossos — e carrega um cheirinho peculiar disfarçado com ervas aromáticas e naftalina.',
      en: 'Knows every ancient corner of Cinzaverde and tends the Catholic Church lilies. Famously comic across town for despising baths—insisting too much water weakens the soul—carrying a peculiar scent masked with pocket rosemary and mothballs.',
    },
  },
  bruto: {
    id: 'bruto',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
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
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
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
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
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
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Beatriz Agulha-Dourada', en: 'Beatriz Golden-Needle' },
    roles: {
      'pt-BR': 'Estilista · Alfaiataria · Irmã Gêmea de Mônica',
      en: 'Tailor · Tailor Shop · Mônica’s Identical Twin',
    },
    bio: {
      'pt-BR':
        'Costureira visionária e irmã gêmea idêntica de Mônica Vasconcelos. Em dias de bom humor, as duas adoram trocar de casaco e de papel por Cinzaverde só para testar o olhar atento dos vizinhos.',
      en: 'Visionary seamstress and identical twin sister to Mônica Vasconcelos. Whenever mischief strikes, the two love swapping coats and personas around Cinzaverde just to see who notices.',
    },
  },
  sofia: {
    id: 'sofia',
    gender: 'female',
    romanceEligible: false,
    churchAffiliation: 'none',
    ageGroup: 'adult',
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
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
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
    churchAffiliation: 'none',
    ageGroup: 'adult',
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
    romanceEligible: true,
    churchAffiliation: 'none',
    ageGroup: 'adult',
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
    romanceEligible: true,
    churchAffiliation: 'none',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Dr. Zenon Arquimedes', en: 'Dr. Zenon Arquimedes' },
    roles: {
      'pt-BR': 'Médico Pesquisador · Clínica Médica de Cinzaverde',
      en: 'Research Physician · Cinzaverde Medical Clinic',
    },
    bio: {
      'pt-BR':
        'Médico pesquisador brilhante e enigmático que veio estudar os efeitos da Bruma na saúde dos moradores e guarda anotações ligadas às Catacumbas. Mantém com a Enfermeira Josélia Fernandes uma relação 100% profissional e de amizade.',
      en: 'Brilliant, enigmatic research physician studying how the Mist affects villagers while keeping secret notes tied to the Catacombs. Shares a strictly professional partnership and warm friendship with Nurse Josélia Fernandes.',
    },
  },
  joselia: {
    id: 'joselia',
    gender: 'female',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Enfermeira Josélia Fernandes', en: 'Nurse Josélia Fernandes' },
    roles: {
      'pt-BR': 'Enfermeira Chefe · Clínica Médica & Família Fernandes',
      en: 'Head Nurse · Medical Clinic & Fernandes Family',
    },
    bio: {
      'pt-BR':
        'Atenciosa, bem-humorada e felizmente casada com Rildo Fernandes — mãe orgulhosa de Samuel (13) e Matheus Henrique (7). Mantém a Clínica sempre impecável ao lado do Dr. Zenon Arquimedes em uma parceria 100% profissional e de amizade.',
      en: 'Caring, witty, and happily married to Rildo Fernandes—proud mother of Samuel (13) and Matheus Henrique (7). Keeps the Clinic spotless beside Dr. Zenon Arquimedes in a strictly professional partnership and friendship.',
    },
  },
  bento: {
    id: 'bento',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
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
    churchAffiliation: 'none',
    ageGroup: 'adult',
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
    romanceEligible: true,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Engenheiro Marcos', en: 'Engineer Marcos' },
    roles: {
      'pt-BR': 'Engenheiro & Construtor · Oficina de Cinzaverde',
      en: 'Town Engineer & Builder · Cinzaverde Workshop',
    },
    bio: {
      'pt-BR':
        'Engenheiro prático e apaixonado por plantas arquitetônicas evolutivas (Nv. 1 a Nv. 3). Executa uma grande obra por dia com precisão impecável e conhece os segredos estruturais das Minas e Catacumbas.',
      en: 'Practical master engineer devoted to evolutionary architectural blueprints (Lv. 1–3). Completes one major build per day with precision and knows the structural secrets of the Mines and Catacombs.',
    },
  },
  shadow_merchant: {
    id: 'shadow_merchant',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'none',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Mercador das Sombras', en: 'Shadow Merchant' },
    roles: {
      'pt-BR': 'Comerciante Clandestino · Esgotos Urbanos',
      en: 'Clandestine Dealer · Urban Sewers',
    },
    bio: {
      'pt-BR':
        'Figura misteriosa que opera sua barraca no arco dos Esgotos Urbanos. Vende poções proibidas, sementes raras da Bruma e relíquias ocultas, mantendo laços secretos com o passado de Cinzaverde.',
      en: 'Mysterious hooded dealer operating beneath the Urban Sewer arch. Sells forbidden potions, rare Mist seeds, and occult relics while guarding deep ties to Cinzaverde’s past.',
    },
  },
  valdir: {
    id: 'valdir',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Irmão Valdir', en: 'Brother Valdir' },
    roles: {
      'pt-BR': 'Panfleteiro da Praça · Igreja Evangélica',
      en: 'Square Pamphleteer · Evangelical Church',
    },
    bio: {
      'pt-BR':
        'Frequentador fervoroso da Igreja Evangélica que passa as tardes na Praça Central distribuindo panfletos amarelos sobre salvação, Terra Plana e teorias da Bruma. Tem pavio curto com recusas, mas esconde um coração solitário que adora Chá da Bruma e pão caseiro.',
      en: 'Fervent Evangelical Church regular who spends afternoons in Central Square handing out yellow flyers on salvation, Flat Earth, and Mist conspiracies. Short-tempered when refused, yet hides a lonely heart that loves Mist Tea and warm homemade bread.',
    },
  },
  // ===== Família 1: Alencar (Católica · Bairro Residencial Norte) =====
  otavio_alencar: {
    id: 'otavio_alencar',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Seu Otávio Alencar', en: 'Mr. Otávio Alencar' },
    roles: {
      'pt-BR': 'Marceneiro Aposentado · Família Alencar',
      en: 'Retired Carpenter · Alencar Family',
    },
    bio: {
      'pt-BR':
        'Velho amigo de seu avô Alistair Vane e carpinteiro aposentado. Guarda histórias preciosas sobre os primeiros anos de Cinzaverde e adora madeira nobre e pão quentinho.',
      en: 'Old friend of your grandfather Alistair Vane and retired carpenter. Guards cherished memories of Cinzaverde’s early days and loves fine timber and warm bread.',
    },
  },
  cecilia_alencar: {
    id: 'cecilia_alencar',
    gender: 'female',
    romanceEligible: false,
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Dona Cecília Alencar', en: 'Mrs. Cecília Alencar' },
    roles: {
      'pt-BR': 'Bordadeira & Doceira · Família Alencar',
      en: 'Embroiderer & Jam Maker · Alencar Family',
    },
    bio: {
      'pt-BR':
        'Esposa dedicada de Seu Otávio e mãe de Marina. Prepara compotas perfumadas na cozinha da Família Alencar e borda toalhas para a Capela Católica.',
      en: 'Devoted wife of Otávio and mother of Marina. Simmers fragrant fruit preserves in the Alencar kitchen and embroiders linens for the Catholic Chapel.',
    },
  },
  marina_alencar: {
    id: 'marina_alencar',
    gender: 'female',
    romanceEligible: true,
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Marina Alencar', en: 'Marina Alencar' },
    roles: {
      'pt-BR': 'Botânica & Fotógrafa da Bruma · Família Alencar',
      en: 'Mist Botanist & Photographer · Alencar Family',
    },
    bio: {
      'pt-BR':
        'Filha de Otávio e Cecília. Explora os campos de Cinzaverde com sua câmera analógica e cadernos botânicos, catalogando flores raras que só abrem sob a Bruma.',
      en: 'Daughter of Otávio and Cecília. Roams Cinzaverde’s meadows with her analog camera and botanical journals, documenting rare blossoms that only bloom under the Mist.',
    },
  },
  // ===== Família 2: Nogueira (Evangélica · Alameda das Lanternas) =====
  pastor_jonas: {
    id: 'pastor_jonas',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Pastor Jonas Nogueira', en: 'Pastor Jonas Nogueira' },
    roles: {
      'pt-BR': 'Líder da Igreja Evangélica · Família Nogueira',
      en: 'Evangelical Church Pastor · Nogueira Family',
    },
    bio: {
      'pt-BR':
        'Líder sereno e acolhedor da Igreja Evangélica de Cinzaverde. Um contraponto calmo e sábio às teorias agitadas do Irmão Valdir, sempre pronto para ouvir qualquer morador.',
      en: 'Serene, welcoming leader of Cinzaverde’s Evangelical Church. A calm, wise counterpoint to Brother Valdir’s wild theories, always ready to listen to anyone in need.',
    },
  },
  ester_nogueira: {
    id: 'ester_nogueira',
    gender: 'female',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Ester Nogueira', en: 'Ester Nogueira' },
    roles: {
      'pt-BR': 'Professora de Cinzaverde · Família Nogueira',
      en: 'Town Schoolteacher · Nogueira Family',
    },
    bio: {
      'pt-BR':
        'Esposa do Pastor Jonas e professora das crianças do vale. Incentiva João Pedro, Bia e Matheus Henrique a lerem sobre ciências, natureza e história.',
      en: 'Wife of Pastor Jonas and teacher to the valley’s children. Inspires João Pedro, Bia, and Matheus Henrique to love reading, nature, and science.',
    },
  },
  gabriel_nogueira: {
    id: 'gabriel_nogueira',
    gender: 'male',
    romanceEligible: true,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Gabriel Nogueira', en: 'Gabriel Nogueira' },
    roles: {
      'pt-BR': 'Músico Acústico & Luthier · Família Nogueira',
      en: 'Acoustic Musician & Luthier · Nogueira Family',
    },
    bio: {
      'pt-BR':
        'Filho de Pastor Jonas e Ester. Conserta violões artesanais na Alameda das Lanternas e compõe melodias suaves inspiradas na brisa noturna de Cinzaverde.',
      en: 'Son of Pastor Jonas and Ester. Crafts and repairs acoustic guitars along Lantern Lane and composes gentle melodies inspired by Cinzaverde’s evening breeze.',
    },
  },
  // ===== Família 3: Vasconcelos (Católica · Largo do Relógio) =====
  vitor_vasconcelos: {
    id: 'vitor_vasconcelos',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Vitor Vasconcelos', en: 'Vitor Vasconcelos' },
    roles: {
      'pt-BR': 'Contador Municipal · Família Vasconcelos',
      en: 'Municipal Accountant · Vasconcelos Family',
    },
    bio: {
      'pt-BR':
        'Contador reservado do Largo do Relógio, sempre impecável nos livros fiscais. Às vezes perde a paciência de repente — e há quem jure vê-lo rondando os bueiros tarde da noite.',
      en: 'Reserved municipal accountant from Clock Square, always meticulous with ledgers. Occasionally snaps with sudden impatience—and some swear they have spotted him near the sewer grates late at night.',
    },
  },
  monica_vasconcelos: {
    id: 'monica_vasconcelos',
    gender: 'female',
    romanceEligible: false,
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Mônica Vasconcelos', en: 'Mônica Vasconcelos' },
    roles: {
      'pt-BR': 'Colecionadora de Antiguidades · Irmã Gêmea de Beatriz',
      en: 'Antiques Collector · Beatriz’s Identical Twin',
    },
    bio: {
      'pt-BR':
        'Esposa de Vitor, mãe de Isabela e João Pedro, e irmã gêmea idêntica da alfaiate Beatriz Agulha-Dourada. Entre porcelanas e relíquias do Museu, diverte-se trocando de lugar com Beatriz para confundir recém-chegados.',
      en: 'Wife of Vitor, mother of Isabela and João Pedro, and identical twin sister to tailor Beatriz Goldneedle. Between cataloging Museum relics, she delights in trading places with Beatriz to baffle newcomers.',
    },
  },
  isabela_vasconcelos: {
    id: 'isabela_vasconcelos',
    gender: 'female',
    romanceEligible: true,
    churchAffiliation: 'catholic',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Isabela Vasconcelos', en: 'Isabela Vasconcelos' },
    roles: {
      'pt-BR': 'Escritora de Romances Góticos · Família Vasconcelos',
      en: 'Gothic Romance Novelist · Vasconcelos Family',
    },
    bio: {
      'pt-BR':
        'Filha mais velha dos Vasconcelos. Escreve romances góticos à luz de velas no Largo do Relógio e guarda manuscritos secretos sobre as lendas da Bruma em seu quarto.',
      en: 'Eldest daughter of the Vasconcelos family. Pens gothic novels by candlelight in Clock Square and keeps secret manuscripts about Mist legends locked inside her bedroom.',
    },
  },
  pedrinho_vasconcelos: {
    id: 'pedrinho_vasconcelos',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'catholic',
    ageGroup: 'teen',
    names: { 'pt-BR': 'João Pedro Vasconcelos', en: 'João Pedro Vasconcelos' },
    roles: {
      'pt-BR': 'Campeão do Fliperama (15 anos) · Família Vasconcelos',
      en: 'Arcade Champion (15 yrs) · Vasconcelos Family',
    },
    bio: {
      'pt-BR':
        'Irmão adolescente de Isabela, cheio de energia e campeão do fliperama "Pixel & Vapor". Passa as tardes entre a fonte da Praça Central e as máquinas de garra, adorando maçãs frescas e pelúcias.',
      en: 'Isabela’s energetic 15-year-old teenage brother and reigning champion of the "Pixel & Steam" arcade. Spends afternoons between Central Square’s fountain and claw machines, loving crisp apples and plushies.',
    },
  },
  // ===== Família 4: Ferraz (Sem vínculo religioso fixo · Estrada da Pedreira) =====
  tereza_ferraz: {
    id: 'tereza_ferraz',
    gender: 'female',
    romanceEligible: false,
    churchAffiliation: 'none',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Dona Tereza Ferraz', en: 'Mrs. Tereza Ferraz' },
    roles: {
      'pt-BR': 'Geóloga Veterana da Pedreira · Família Ferraz',
      en: 'Veteran Quarry Geologist · Ferraz Family',
    },
    bio: {
      'pt-BR':
        'Matriarca destemida da Estrada da Pedreira e mãe de Cauã e Bia. Conhece cada veio de mármore e cristal do norte e ensinou os filhos a respeitarem as rochas e florestas.',
      en: 'Fearless matriarch of Quarry Road and mother of Cauã and Bia. Knows every northern marble and crystal vein by heart and raised her children to respect stone and forest alike.',
    },
  },
  caua_ferraz: {
    id: 'caua_ferraz',
    gender: 'male',
    romanceEligible: true,
    churchAffiliation: 'none',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Cauã Ferraz', en: 'Cauã Ferraz' },
    roles: {
      'pt-BR': 'Guia de Trilhas & Protetor da Fauna · Família Ferraz',
      en: 'Trail Guide & Wildlife Protector · Ferraz Family',
    },
    bio: {
      'pt-BR':
        'Filho mais velho de Dona Tereza. Mapeia trilhas ocultas entre a Pedreira e a Cachoeira, protege os animais silvestres do vale e guarda mapas raros em seu quarto.',
      en: 'Eldest son of Dona Tereza. Charts hidden trails between the Quarry and Waterfall, watches over the valley’s wildlife, and keeps hand-drawn rare maps in his room.',
    },
  },
  bia_ferraz: {
    id: 'bia_ferraz',
    gender: 'female',
    romanceEligible: false,
    churchAffiliation: 'none',
    ageGroup: 'child',
    names: { 'pt-BR': 'Bia Ferraz', en: 'Bia Ferraz' },
    roles: {
      'pt-BR': 'Amiga dos Animais (7 anos) · Família Ferraz',
      en: 'Animal Friend (7 yrs) · Ferraz Family',
    },
    bio: {
      'pt-BR':
        'Irmã caçula de Cauã, com 7 anos. Faz coroas de flores silvestres, conversa com os coelhos e o cão caramelo da vila e sonha em ter uma fazenda cheia de bichinhos.',
      en: 'Cauã’s 7-year-old little sister. Weaves wildflower crowns, chats with rabbits and the village caramel dog, and dreams of tending a farm full of friendly animals.',
    },
  },
  // ===== Família 5: Moreira (Evangélica · Vila do Cais / Praia) =====
  raimundo_moreira: {
    id: 'raimundo_moreira',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Seu Raimundo Moreira', en: 'Mr. Raimundo Moreira' },
    roles: {
      'pt-BR': 'Pescador Veterano do Cais · Família Moreira',
      en: 'Veteran Pier Fisherman · Moreira Family',
    },
    bio: {
      'pt-BR':
        'Lenda viva do mar de Cinzaverde e pai de Tainá. Conhece as correntes da Ilha da Bruma como a palma da mão e nunca perde o culto na Igreja Evangélica com a esposa Lúcia.',
      en: 'Living legend of Cinzaverde’s coast and father of Tainá. Reads the Mist Island tides like an open book and never misses Evangelical Church service with his wife Lúcia.',
    },
  },
  lucia_moreira: {
    id: 'lucia_moreira',
    gender: 'female',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Dona Lúcia Moreira', en: 'Mrs. Lúcia Moreira' },
    roles: {
      'pt-BR': 'Artesã de Cerâmica & Redes · Família Moreira',
      en: 'Ceramics & Net Artisan · Moreira Family',
    },
    bio: {
      'pt-BR':
        'Esposa de Seu Raimundo e mãe de Tainá. Modela vasos de cerâmica salgada e tece redes de pesca na varanda da Vila do Cais com alegria contagiante.',
      en: 'Wife of Raimundo and mother of Tainá. Shapes coastal ceramic bowls and weaves sturdy fishing nets on the Pier Village porch with infectious warmth.',
    },
  },
  taina_moreira: {
    id: 'taina_moreira',
    gender: 'female',
    romanceEligible: true,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Tainá Moreira', en: 'Tainá Moreira' },
    roles: {
      'pt-BR': 'Bióloga Marinha · Família Moreira',
      en: 'Marine Biologist · Moreira Family',
    },
    bio: {
      'pt-BR':
        'Filha de Raimundo e Lúcia. Estuda os peixes luminescentes da foz do rio e da Ilha da Bruma, mantendo um pequeno laboratório marinho cheio de anotações em seu quarto.',
      en: 'Daughter of Raimundo and Lúcia. Studies luminescent fish along the river mouth and Mist Island, keeping a bright marine research nook inside her bedroom.',
    },
  },
  // ===== Família 6: Fernandes (Evangélica · Rua da Clínica / Praça Residencial) =====
  rildo_fernandes: {
    id: 'rildo_fernandes',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Rildo Fernandes', en: 'Rildo Fernandes' },
    roles: {
      'pt-BR': 'Professor de Informática EAD · Família Fernandes',
      en: 'Remote IT Teacher · Fernandes Family',
    },
    bio: {
      'pt-BR':
        'Esposo apaixonado da Enfermeira Josélia Fernandes e pai dedicado de Samuel (13) e Matheus Henrique (7). Leciona informática à distância para uma escola da Capital em seu escritório caseiro e passeia pela Praça no fim da tarde.',
      en: 'Loving husband of Nurse Josélia Fernandes and devoted father of Samuel (13) and Matheus Henrique (7). Teaches online IT classes for a Capital school from his home study and strolls Central Square in the late afternoon.',
    },
  },
  samuel_fernandes: {
    id: 'samuel_fernandes',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'teen',
    names: { 'pt-BR': 'Samuel Fernandes', en: 'Samuel Fernandes' },
    roles: {
      'pt-BR': 'Adolescente Gamer (13 anos) · Família Fernandes',
      en: 'Teen Gamer (13 yrs) · Fernandes Family',
    },
    bio: {
      'pt-BR':
        'Filho mais velho de Rildo e da Enfermeira Josélia Fernandes. Apaixonado por fliperamas, recordes e pelúcias da garra mecânica, bate ponto toda tarde no Pixel & Vapor!',
      en: 'Eldest son of Rildo and Nurse Josélia Fernandes. Crazy about retro arcades, high scores, and claw-machine plushies—spends every afternoon inside Pixel & Steam Arcade!',
    },
  },
  matheus_henrique: {
    id: 'matheus_henrique',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'evangelical',
    ageGroup: 'child',
    names: { 'pt-BR': 'Matheus Henrique Fernandes', en: 'Matheus Henrique Fernandes' },
    roles: {
      'pt-BR': 'Futuro Doutor (7 anos) · Família Fernandes',
      en: 'Future Doctor (7 yrs) · Fernandes Family',
    },
    bio: {
      'pt-BR':
        'Filho caçula de Rildo e da Enfermeira Josélia Fernandes. Aos 7 anos já sonha em ser médico como a mãe e o tio Dr. Zenon Arquimedes — vive falando de estetoscópios, curativos e saúde!',
      en: 'Youngest son of Rildo and Nurse Josélia Fernandes. At age 7 he already dreams of becoming a doctor like his mom and Dr. Zenon Arquimedes—always talking about stethoscopes, bandages, and checkups!',
    },
  },
  heitor: {
    id: 'heitor',
    gender: 'male',
    romanceEligible: false,
    churchAffiliation: 'none',
    ageGroup: 'adult',
    names: { 'pt-BR': 'Prof. Heitor', en: 'Prof. Heitor' },
    roles: {
      'pt-BR': 'Arqueólogo · Curador do Museu de Cinzaverde',
      en: 'Archaeologist · Curator of Cinzaverde Museum',
    },
    bio: {
      'pt-BR':
        'Arqueólogo apaixonado pela história pré-bruma do Vale de Cinzaverde. Passa os dias catalogando fósseis, relíquias ancestrais e os registros deixados por Alistair Vane no Museu da Praça.',
      en: 'An archaeologist devoted to the pre-Mist history of Cinzaverde Valley. He spends his days cataloging fossils, ancestral relics, and Alistair Vane’s records inside the Square Museum.',
    },
  },
};

export interface FamilyBedroomMeta {
  id: 'left' | 'right';
  ownerNpcId: NpcId;
  requiredHearts: number;
  roomTitle: Record<Language, string>;
  objectName: Record<Language, string>;
  diaryExcerpt: Record<Language, string>;
}

export interface FamilyHouseMeta {
  interiorId:
    | 'interior_casa_alencar'
    | 'interior_casa_nogueira'
    | 'interior_casa_vasconcelos'
    | 'interior_casa_ferraz'
    | 'interior_casa_moreira'
    | 'interior_casa_fernandes';
  familyName: Record<Language, string>;
  requiredEntryHearts: number;
  residentIds: readonly NpcId[];
  bedrooms: readonly [FamilyBedroomMeta, FamilyBedroomMeta];
}

export const FAMILY_HOUSES_METADATA: Record<FamilyHouseMeta['interiorId'], FamilyHouseMeta> = {
  interior_casa_alencar: {
    interiorId: 'interior_casa_alencar',
    familyName: { 'pt-BR': 'Família Alencar', en: 'Alencar Family' },
    requiredEntryHearts: 2,
    residentIds: ['otavio_alencar', 'cecilia_alencar', 'marina_alencar'],
    bedrooms: [
      {
        id: 'left',
        ownerNpcId: 'otavio_alencar',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto de Otávio & Cecília', en: "Otávio & Cecília's Bedroom" },
        objectName: { 'pt-BR': 'Caixa de Cartas de Alistair Vane', en: "Alistair Vane's Letter Box" },
        diaryExcerpt: {
          'pt-BR':
            'Uma carta amarelada de Alistair Vane para Seu Otávio: "Se um dia meu neto(a) assumir Raiz-Funda, mostre a ele que a madeira boa aguenta qualquer inverno — e que a Bruma só vence quem caminha sozinho."',
          en: 'A yellowed letter from Alistair Vane to Otávio: "If my grandchild ever takes over Deep-Root Farm, remind them sturdy oak endures every winter—and the Mist only defeats those who walk alone."',
        },
      },
      {
        id: 'right',
        ownerNpcId: 'marina_alencar',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto & Estúdio de Marina Alencar', en: "Marina Alencar's Studio Bedroom" },
        objectName: { 'pt-BR': 'Diário Fotográfico da Flora da Bruma', en: 'Mist Flora Photo Diary' },
        diaryExcerpt: {
          'pt-BR':
            'Álbum de fotografias reveladas à mão por Marina: lírios prateados desabrochando ao amanhecer, anotações sobre o solo mágico de Raiz-Funda e uma foto discreta da sua fazenda sob a luz dourada com a legenda "O lugar mais vivo do vale".',
          en: 'Marina’s hand-developed photo album: silver lilies blooming at dawn, notes on Deep-Root Farm’s living soil, and a candid sunlit photo of your farmhouse captioned "The most alive place in the valley."',
        },
      },
    ],
  },
  interior_casa_nogueira: {
    interiorId: 'interior_casa_nogueira',
    familyName: { 'pt-BR': 'Família Nogueira', en: 'Nogueira Family' },
    requiredEntryHearts: 2,
    residentIds: ['pastor_jonas', 'ester_nogueira', 'gabriel_nogueira'],
    bedrooms: [
      {
        id: 'left',
        ownerNpcId: 'pastor_jonas',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto de Jonas & Ester', en: "Jonas & Ester's Bedroom" },
        objectName: { 'pt-BR': 'Caderno de Sermões & Aulas da Vila', en: 'Village Sermons & Lesson Notebook' },
        diaryExcerpt: {
          'pt-BR':
            'Anotações de Pastor Jonas e Ester lado a lado: sermões sobre acolher o próximo sem medo da Bruma e desenhos coloridos das crianças de Cinzaverde agradecendo pelas aulas na escola.',
          en: 'Notes by Pastor Jonas and Ester side by side: gentle sermons on welcoming neighbors without fearing the Mist, tucked beside colorful drawings from Cinzaverde’s schoolchildren.',
        },
      },
      {
        id: 'right',
        ownerNpcId: 'gabriel_nogueira',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto Musical de Gabriel Nogueira', en: "Gabriel Nogueira's Music Room" },
        objectName: { 'pt-BR': 'Caderno de Composições Acústicas', en: 'Acoustic Songwriting Notebook' },
        diaryExcerpt: {
          'pt-BR':
            'Partituras e cifras escritas à mão por Gabriel: "Balada das Lanternas de Cinzaverde" e uma melodia inédita dedicada a "quem trouxe de volta o som das colheitas e da esperança para este vale".',
          en: 'Handwritten chord charts and lyrics by Gabriel: "Ballad of Ashgreen Lanterns" and an unfinished song dedicated to "the one who brought the music of harvests and hope back to this valley."',
        },
      },
    ],
  },
  interior_casa_vasconcelos: {
    interiorId: 'interior_casa_vasconcelos',
    familyName: { 'pt-BR': 'Família Vasconcelos', en: 'Vasconcelos Family' },
    requiredEntryHearts: 2,
    residentIds: ['vitor_vasconcelos', 'monica_vasconcelos', 'isabela_vasconcelos', 'pedrinho_vasconcelos'],
    bedrooms: [
      {
        id: 'left',
        ownerNpcId: 'vitor_vasconcelos',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto de Vitor & Mônica', en: "Vitor & Mônica's Bedroom" },
        objectName: { 'pt-BR': 'Livro-Caixa Trancado & Catálogo Antigo', en: 'Locked Ledger & Antiques Catalog' },
        diaryExcerpt: {
          'pt-BR':
            'Entre o catálogo impecável de porcelanas da Mônica, há uma folha solta rabiscada por Vitor com horários estranhos: "Bueiro da Praça — 22h30 — Não deixar Bartolomeu nem Lucas atrasarem a entrega."',
          en: 'Tucked inside Mônica’s spotless antiques catalog sits a loose note in Vitor’s handwriting with odd timestamps: "Square Manhole — 22:30 — Do not let Bartolomeu or Lucas delay the offering."',
        },
      },
      {
        id: 'right',
        ownerNpcId: 'isabela_vasconcelos',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto Literário de Isabela Vasconcelos', en: "Isabela Vasconcelos's Writing Room" },
        objectName: { 'pt-BR': 'Manuscritos Secretos da Bruma', en: 'Secret Gothic Manuscripts' },
        diaryExcerpt: {
          'pt-BR':
            'Páginas manuscritas com tinta violeta do próximo romance gótico de Isabela: "Sob os Lampiões de Cinzaverde" — cujo protagonista corajoso se parece suspeitamente com você cuidando da fazenda sob o luar.',
          en: 'Violet-ink pages from Isabela’s upcoming gothic novel, "Beneath Ashgreen’s Lanterns"—whose courageous hero looks suspiciously like you tending the farm under moonlight.',
        },
      },
    ],
  },
  interior_casa_ferraz: {
    interiorId: 'interior_casa_ferraz',
    familyName: { 'pt-BR': 'Família Ferraz', en: 'Ferraz Family' },
    requiredEntryHearts: 2,
    residentIds: ['tereza_ferraz', 'caua_ferraz', 'bia_ferraz'],
    bedrooms: [
      {
        id: 'left',
        ownerNpcId: 'tereza_ferraz',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto de Dona Tereza & Bia', en: "Dona Tereza & Bia's Bedroom" },
        objectName: { 'pt-BR': 'Coleção de Minerais & Coroas de Flores', en: 'Mineral Specimens & Flower Crowns' },
        diaryExcerpt: {
          'pt-BR':
            'Amostras raras de mármore cintilante da Pedreira Norte repousam ao lado dos desenhos de Bia sobre coelhos, corujas e "o cão caramelo mais legal do mundo".',
          en: 'Rare sparkling North Quarry marble specimens rest beside Bia’s crayon drawings of rabbits, owls, and "the coolest caramel dog in the whole world."',
        },
      },
      {
        id: 'right',
        ownerNpcId: 'caua_ferraz',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto de Expedições de Cauã Ferraz', en: "Cauã Ferraz's Expedition Room" },
        objectName: { 'pt-BR': 'Mapas Raros das Trilhas do Vale', en: 'Rare Valley Trail Maps' },
        diaryExcerpt: {
          'pt-BR':
            'Mapas detalhados a nanquim feitos por Cauã marcando nascentes secretas da Cachoeira, rotas de cervos e notas gentis sobre proteger a fauna de Cinzaverde junto com quem realmente ama a terra.',
          en: 'Detailed ink maps drawn by Cauã charting hidden Waterfall springs, deer migration paths, and heartfelt notes about protecting Cinzaverde’s wildlife with someone who truly loves the land.',
        },
      },
    ],
  },
  interior_casa_moreira: {
    interiorId: 'interior_casa_moreira',
    familyName: { 'pt-BR': 'Família Moreira', en: 'Moreira Family' },
    requiredEntryHearts: 2,
    residentIds: ['raimundo_moreira', 'lucia_moreira', 'taina_moreira'],
    bedrooms: [
      {
        id: 'left',
        ownerNpcId: 'raimundo_moreira',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto de Raimundo & Lúcia', en: "Raimundo & Lúcia's Bedroom" },
        objectName: { 'pt-BR': 'Diário de Marés & Cerâmicas da Praia', en: 'Tide Logbook & Coastal Ceramics' },
        diaryExcerpt: {
          'pt-BR':
            'O antigo diário de bordo de Seu Raimundo registra marés de quarenta anos e o dia em que os barcos viram luzes esmeralda dançando ao redor da Ilha da Bruma — guardado sobre uma bandeja de cerâmica pintada por Dona Lúcia.',
          en: 'Raimundo’s weathered captain’s log records forty years of tides and the night emerald lights danced around Mist Island—resting atop a hand-painted ceramic tray made by Dona Lúcia.',
        },
      },
      {
        id: 'right',
        ownerNpcId: 'taina_moreira',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto-Laboratório de Tainá Moreira', en: "Tainá Moreira's Marine Lab Bedroom" },
        objectName: { 'pt-BR': 'Caderno de Biologia Marinha da Ilha', en: 'Mist Island Marine Biology Log' },
        diaryExcerpt: {
          'pt-BR':
            'Anotações científicas de Tainá com esboços de peixes bioluminescentes da foz do rio, frascos de sal marinho e um lembrete na margem: "Convidar você para observar a maré luminosa no cais ao pôr do sol!"',
          en: 'Tainá’s research journal filled with sketches of bioluminescent river-mouth fish, sea-salt vials, and a margin note: "Invite you to watch the glowing tide from the pier at sunset!"',
        },
      },
    ],
  },
  interior_casa_fernandes: {
    interiorId: 'interior_casa_fernandes',
    familyName: { 'pt-BR': 'Família Fernandes', en: 'Fernandes Family' },
    requiredEntryHearts: 2,
    residentIds: ['rildo_fernandes', 'joselia', 'samuel_fernandes', 'matheus_henrique'],
    bedrooms: [
      {
        id: 'left',
        ownerNpcId: 'rildo_fernandes',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto & Escritório de Rildo e Josélia', en: "Rildo & Josélia's Room & Study" },
        objectName: { 'pt-BR': 'Estação EAD do Rildo & Álbum da Família', en: "Rildo's Remote Desk & Family Album" },
        diaryExcerpt: {
          'pt-BR':
            'Na escrivaninha de aulas de informática à distância do Rildo repousa um porta-retrato radiante do casamento dele com a Enfermeira Josélia Fernandes, rodeado pelas fotos de infância do Samuel e do pequeno Matheus Henrique com um estetoscópio de brinquedo!',
          en: 'On Rildo’s remote IT teaching desk sits a glowing wedding photo of him and Nurse Josélia Fernandes, surrounded by childhood snapshots of Samuel and little Matheus Henrique holding a toy stethoscope!',
        },
      },
      {
        id: 'right',
        ownerNpcId: 'samuel_fernandes',
        requiredHearts: 4,
        roomTitle: { 'pt-BR': 'Quarto de Samuel & Matheus Henrique', en: "Samuel & Matheus Henrique's Bedroom" },
        objectName: { 'pt-BR': 'Caderno de Recordes & Kit de Futuro Doutor', en: 'Arcade High-Score Log & Junior Doctor Kit' },
        diaryExcerpt: {
          'pt-BR':
            'Metade do quarto exibe troféus de recordes do Fliperama Pixel & Vapor e pôsteres retrô do Samuel; a outra metade guarda o caderno de "Receitas de Saúde" e curativos coloridos do pequeno Matheus Henrique!',
          en: 'Half the bedroom showcases Samuel’s Pixel & Steam Arcade high-score logs and retro posters; the other half neatly holds little Matheus Henrique’s "Health Checkup Notebook" and colorful bandages!',
        },
      },
    ],
  },
};

/**
 * Strict Exclusive Religious Rule:
 * - Catholic villagers NEVER enter the Evangelical Church.
 * - Evangelical villagers NEVER enter the Catholic Church.
 * - Secret Demon Cult membership has NO religious restriction (any villager may secretly belong).
 */
export function canNpcEnterChurch(
  npcId: NpcId,
  churchMap: 'interior_church' | 'interior_evangelical_church'
): boolean {
  const affiliation = NPC_CATALOG[npcId]?.churchAffiliation ?? 'none';
  if (churchMap === 'interior_church') {
    return affiliation === 'catholic';
  }
  return affiliation === 'evangelical';
}

export function isRomanceCompatible(_playerGender: GenderId, npcId: NpcId): boolean {
  const profile = NPC_CATALOG[npcId];
  if (!profile || !profile.romanceEligible) return false;
  return true;
}

export function evaluateGiftPreference(
  npcId: NpcId,
  itemId: ItemId
): { tier: GiftReactionTier; affinityDelta: number; isSecretFavorite: boolean } {
  // Check hidden per-NPC secret favorite items first (+60 affinity & unlocked in NPC Diary!)
  const favoriteMap: Partial<Record<NpcId, readonly ItemId[]>> = {
    henrique: ['forage_swamp_mushroom', 'food_cha_bruma', 'clandestine_relic'],
    shadow_merchant: ['clandestine_relic', 'crop_forbidden_mist', 'emerald_crystal'],
    marcos: ['marble_block', 'coal', 'bar_iron'],
    joselia: ['flower_lavanda_cinza', 'food_torta_frutas', 'forage_wild_berries'],
    vespera: ['forage_swamp_mushroom', 'food_sopa_cogumelos', 'flower_mist_lotus'],
    samira: ['flower_lirio_bruma', 'honey_mist', 'food_maca_mel'],
    bento: ['food_clara_bread', 'forage_apple', 'food_bolo_pinha'],
    helena: ['bar_gold', 'food_strawberry_jam', 'coal'],
    bartolomeu: ['crop_wall_strawberry', 'proc_artisan_cheese', 'marble_block'],
    clara: ['crop_golden_wheat', 'food_torta_frutas', 'honey_wild'],
    silas: ['crop_ash_fennel', 'forage_swamp_mushroom', 'clandestine_relic'],
    gideon: ['crop_mist_turnip', 'food_clara_bread', 'forage_pinecone'],
    livia: ['crop_mist_turnip', 'flower_lirio_bruma', 'food_cha_bruma'],
    camila: ['crop_wall_strawberry', 'food_maca_mel', 'food_peixe_grelhado'],
    mateus: ['fish_cavala_mar', 'food_peixe_grelhado', 'wood'],
    tenorio: ['food_clara_bread', 'crop_ash_fennel', 'food_cha_bruma'],
    maria_helena: ['flower_lavanda_cinza', 'flower_rosa_noturna', 'flower_lirio_bruma'],
    bruto: ['food_peixe_grelhado', 'proc_artisan_cheese', 'food_clara_bread'],
    lucas: ['crop_mist_turnip', 'proc_golden_flour', 'food_maca_mel'],
    rafael: ['wood', 'marble_block', 'food_clara_bread'],
    beatriz: ['food_strawberry_jam', 'flower_rosa_noturna', 'crop_ash_fennel'],
    sofia: ['fish_salmao_real', 'fish_cavala_mar', 'crop_wall_strawberry'],
    arthur: ['relic_fossil_bruma', 'crop_ash_fennel', 'food_cha_bruma'],
    valentin: ['flower_rosa_noturna', 'flower_mist_lotus', 'food_royal_mead'],
    valdir: ['food_cha_bruma', 'food_clara_bread', 'food_torta_frutas'],
    otavio_alencar: ['wood', 'food_clara_bread', 'food_bolo_pinha'],
    cecilia_alencar: ['food_strawberry_jam', 'crop_wall_strawberry', 'flower_lavanda_cinza'],
    marina_alencar: ['flower_lirio_bruma', 'flower_mist_lotus', 'honey_mist'],
    pastor_jonas: ['food_clara_bread', 'food_cha_bruma', 'forage_apple'],
    ester_nogueira: ['food_torta_frutas', 'flower_lavanda_cinza', 'honey_wild'],
    gabriel_nogueira: ['wood', 'food_mist_coffee', 'food_bolo_pinha'],
    vitor_vasconcelos: ['proc_artisan_cheese', 'food_mist_coffee', 'clandestine_relic'],
    monica_vasconcelos: ['relic_fossil_bruma', 'marble_block', 'flower_rosa_noturna'],
    isabela_vasconcelos: ['flower_rosa_noturna', 'food_cha_bruma', 'forage_swamp_mushroom'],
    pedrinho_vasconcelos: ['pirulito', 'forage_apple', 'food_maca_mel', 'food_torta_frutas'],
    tereza_ferraz: ['marble_block', 'emerald_crystal', 'coal'],
    caua_ferraz: ['pirulito', 'forage_pinecone', 'forage_wild_berries', 'food_peixe_grelhado'],
    bia_ferraz: ['pirulito', 'flower_lirio_bruma', 'forage_wild_berries', 'honey_wild'],
    raimundo_moreira: ['fish_cavala_mar', 'fish_salmao_real', 'food_peixe_grelhado'],
    lucia_moreira: ['flower_lavanda_cinza', 'food_torta_frutas', 'proc_golden_flour'],
    taina_moreira: ['fish_salmao_real', 'flower_mist_lotus', 'food_sopa_cogumelos'],
    rildo_fernandes: ['food_mist_coffee', 'food_clara_bread', 'proc_artisan_cheese'],
    samuel_fernandes: ['pirulito', 'food_maca_mel', 'food_torta_frutas', 'crop_wall_strawberry'],
    matheus_henrique: ['pirulito', 'forage_apple', 'food_maca_mel', 'flower_lavanda_cinza'],
    heitor: ['relic_fossil_bruma', 'clandestine_relic', 'marble_block', 'food_cha_bruma'],
  };

  // Maria Helena comic quirk: reacts poorly to anything watery/bath-like/slippery!
  if (
    npcId === 'maria_helena' &&
    (itemId === 'food_flower_tea' ||
      itemId === 'food_cha_bruma' ||
      itemId === 'tonic_energy_clinic' ||
      itemId === 'elixir_vigor_clinic' ||
      itemId === 'potion_swamp_vigor' ||
      itemId === 'potion_mist_clarity' ||
      itemId.startsWith('fish_'))
  ) {
    return { tier: 'dislike', affinityDelta: -5, isSecretFavorite: false };
  }

  const secretFavs = favoriteMap[npcId];
  if (secretFavs && secretFavs.includes(itemId)) {
    return { tier: 'love', affinityDelta: 60, isSecretFavorite: true };
  }

  // Collectible Arcade Plushies and Royal Mead are universally loved (+60)!
  if (isPlushieItemId(itemId) || itemId === 'food_royal_mead') {
    return { tier: 'love', affinityDelta: 60, isSecretFavorite: false };
  }

  // Non-favorite gifts NEVER penalize friendship: gentle polite dialogue & +5 light affinity!
  return { tier: 'neutral', affinityDelta: 5, isSecretFavorite: false };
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
    shadow_merchant: value,
    valdir: value,
    otavio_alencar: value,
    cecilia_alencar: value,
    marina_alencar: value,
    pastor_jonas: value,
    ester_nogueira: value,
    gabriel_nogueira: value,
    vitor_vasconcelos: value,
    monica_vasconcelos: value,
    isabela_vasconcelos: value,
    pedrinho_vasconcelos: value,
    tereza_ferraz: value,
    caua_ferraz: value,
    bia_ferraz: value,
    raimundo_moreira: value,
    lucia_moreira: value,
    taina_moreira: value,
    rildo_fernandes: value,
    samuel_fernandes: value,
    matheus_henrique: value,
    heitor: value,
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
   * STRICT LOVE BAR RULE:
   * Love Bar is 100% hidden until Friendship reaches 100% (500 pts / 5 hearts)
   * AND appears ONLY for the 7 deep-story romanceable NPCs!
   */
  public isLoveUnlocked(npcId: NpcId): boolean {
    return (
      DEEP_ROMANCE_NPC_IDS.includes(npcId) &&
      this.getAffinity(npcId) >= FRIENDSHIP_FULL_POINTS
    );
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
      if (n.isDating && DEEP_ROMANCE_NPC_IDS.includes(n.id)) {
        this.datingNpcIds.add(n.id);
      }
    }
    this.benefactor = Math.max(0, Math.round(data.benefactor ?? 0));
    this.tycoon = Math.max(0, Math.round(data.tycoon ?? 0));
    this.spouseId =
      data.spouseId && DEEP_ROMANCE_NPC_IDS.includes(data.spouseId) ? data.spouseId : null;
    this.cribInstalled = Boolean(data.cribInstalled);
    this.hasChild = Boolean(data.hasChild);
    this.familyStatus = data.familyStatus ?? (this.hasChild ? 'completed' : 'none');
    this.familyMode = data.familyMode ?? null;
    this.familyProgressDays = Math.max(0, Math.round(data.familyProgressDays ?? 0));
  }
}
