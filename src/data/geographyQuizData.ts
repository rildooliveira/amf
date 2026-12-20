import type { Language } from '../game/config';

export type GeographyQuestionType = 'continent' | 'ocean' | 'neighbor' | 'landlocked';

export interface BilingualText {
  'pt-BR': string;
  en: string;
}

export interface GeographyQuestion {
  id: string;
  type: GeographyQuestionType;
  prompt: BilingualText;
  correctOption: BilingualText;
  wrongOptions: readonly [BilingualText, BilingualText, BilingualText];
  explanation: BilingualText;
}

export interface ShuffledGeographyOption {
  id: string;
  label: BilingualText;
  isCorrect: boolean;
}

export interface GeographyTypeMeta {
  type: GeographyQuestionType;
  badge: BilingualText;
  accentTextClass: string;
  badgeBgClass: string;
  badgeBorderClass: string;
}

export const GEOGRAPHY_TYPE_META: Record<GeographyQuestionType, GeographyTypeMeta> = {
  continent: {
    type: 'continent',
    badge: { 'pt-BR': 'Continente', en: 'Continent' },
    accentTextClass: 'text-[#7DD3FC]',
    badgeBgClass: 'bg-[#10293A]',
    badgeBorderClass: 'border-[#38BDF8]',
  },
  ocean: {
    type: 'ocean',
    badge: { 'pt-BR': 'Mar & Oceano', en: 'Sea & Ocean' },
    accentTextClass: 'text-[#67E8F9]',
    badgeBgClass: 'bg-[#0F2C33]',
    badgeBorderClass: 'border-[#22D3EE]',
  },
  neighbor: {
    type: 'neighbor',
    badge: { 'pt-BR': 'Vizinho', en: 'Neighbor' },
    accentTextClass: 'text-[#86EFAC]',
    badgeBgClass: 'bg-[#122D21]',
    badgeBorderClass: 'border-[#4ADE80]',
  },
  landlocked: {
    type: 'landlocked',
    badge: { 'pt-BR': 'Sem Mar', en: 'Landlocked' },
    accentTextClass: 'text-[#FDE68A]',
    badgeBgClass: 'bg-[#332510]',
    badgeBorderClass: 'border-[#FBBF24]',
  },
};

const t = (pt: string, en: string): BilingualText => ({ 'pt-BR': pt, en });

// Reusable region labels
const REG = {
  sa: t('América do Sul', 'South America'),
  na: t('América do Norte', 'North America'),
  ca: t('América Central', 'Central America'),
  eu: t('Europa', 'Europe'),
  af: t('África', 'Africa'),
  as: t('Ásia', 'Asia'),
  oc: t('Oceania', 'Oceania'),
} as const;

/**
 * 112 unique, factually verified bilingual Geography questions for Matheus Henrique's
 * Geography & Location Quiz:
 * - 28 Type A (Continent / Region)
 * - 28 Type B (Oceans & Seas)
 * - 28 Type C (Bordering / Neighboring Countries)
 * - 28 Type D (Landlocked / No Sea Access)
 * Every question has strictly 1 correct answer and 3 indisputably incorrect options.
 */
export const GEOGRAPHY_QUIZ_QUESTIONS: readonly GeographyQuestion[] = [
  // =========================================================================
  // TYPE A — CONTINENT / REGION (28 unique questions)
  // =========================================================================
  {
    id: 'geo_cont_01',
    type: 'continent',
    prompt: t('O Chile fica em qual desses lugares?', 'Which of these regions is Chile located in?'),
    correctOption: REG.sa,
    wrongOptions: [REG.na, REG.ca, REG.eu],
    explanation: t('O Chile fica na costa oeste da América do Sul.', 'Chile is located on the western coast of South America.'),
  },
  {
    id: 'geo_cont_02',
    type: 'continent',
    prompt: t('A Costa Rica fica em qual desses lugares?', 'Which of these regions is Costa Rica located in?'),
    correctOption: REG.ca,
    wrongOptions: [REG.sa, REG.eu, REG.af],
    explanation: t('A Costa Rica fica na América Central, entre a Nicarágua e o Panamá.', 'Costa Rica is in Central America, between Nicaragua and Panama.'),
  },
  {
    id: 'geo_cont_03',
    type: 'continent',
    prompt: t('O Canadá fica em qual desses lugares?', 'Which of these regions is Canada located in?'),
    correctOption: REG.na,
    wrongOptions: [REG.sa, REG.eu, REG.oc],
    explanation: t('O Canadá ocupa grande parte do norte da América do Norte.', 'Canada spans the northern part of North America.'),
  },
  {
    id: 'geo_cont_04',
    type: 'continent',
    prompt: t('O Japão fica em qual desses lugares?', 'Which of these regions is Japan located in?'),
    correctOption: REG.as,
    wrongOptions: [REG.oc, REG.eu, REG.af],
    explanation: t('O Japão é um arquipélago localizado no leste da Ásia.', 'Japan is an island nation in East Asia.'),
  },
  {
    id: 'geo_cont_05',
    type: 'continent',
    prompt: t('Portugal fica em qual desses lugares?', 'Which of these regions is Portugal located in?'),
    correctOption: REG.eu,
    wrongOptions: [REG.sa, REG.af, REG.na],
    explanation: t('Portugal fica na Península Ibérica, no sudoeste da Europa.', 'Portugal is on the Iberian Peninsula in southwestern Europe.'),
  },
  {
    id: 'geo_cont_06',
    type: 'continent',
    prompt: t('O Quênia fica em qual desses lugares?', 'Which of these regions is Kenya located in?'),
    correctOption: REG.af,
    wrongOptions: [REG.as, REG.sa, REG.oc],
    explanation: t('O Quênia fica no leste da África, famoso por suas savanas.', 'Kenya is in East Africa, famous for its savannas.'),
  },
  {
    id: 'geo_cont_07',
    type: 'continent',
    prompt: t('A Austrália fica em qual desses lugares?', 'Which of these regions is Australia located in?'),
    correctOption: REG.oc,
    wrongOptions: [REG.eu, REG.as, REG.af],
    explanation: t('A Austrália é o maior país da Oceania.', 'Australia is the largest country in Oceania.'),
  },
  {
    id: 'geo_cont_08',
    type: 'continent',
    prompt: t('O Peru fica em qual desses lugares?', 'Which of these regions is Peru located in?'),
    correctOption: REG.sa,
    wrongOptions: [REG.ca, REG.na, REG.af],
    explanation: t('O Peru fica na América do Sul, onde está Machu Picchu.', 'Peru is in South America, home to Machu Picchu.'),
  },
  {
    id: 'geo_cont_09',
    type: 'continent',
    prompt: t('A Guatemala fica em qual desses lugares?', 'Which of these regions is Guatemala located in?'),
    correctOption: REG.ca,
    wrongOptions: [REG.sa, REG.eu, REG.as],
    explanation: t('A Guatemala fica na América Central, logo abaixo do México.', 'Guatemala is in Central America, just south of Mexico.'),
  },
  {
    id: 'geo_cont_10',
    type: 'continent',
    prompt: t('A Islândia fica em qual desses lugares?', 'Which of these regions is Iceland located in?'),
    correctOption: REG.eu,
    wrongOptions: [REG.na, REG.oc, REG.as],
    explanation: t('A Islândia é um país insular nórdico da Europa.', 'Iceland is a Nordic island country in Europe.'),
  },
  {
    id: 'geo_cont_11',
    type: 'continent',
    prompt: t('A Tailândia fica em qual desses lugares?', 'Which of these regions is Thailand located in?'),
    correctOption: REG.as,
    wrongOptions: [REG.af, REG.oc, REG.eu],
    explanation: t('A Tailândia fica no Sudeste da Ásia.', 'Thailand is located in Southeast Asia.'),
  },
  {
    id: 'geo_cont_12',
    type: 'continent',
    prompt: t('A Nigéria fica em qual desses lugares?', 'Which of these regions is Nigeria located in?'),
    correctOption: REG.af,
    wrongOptions: [REG.sa, REG.as, REG.eu],
    explanation: t('A Nigéria fica na África Ocidental.', 'Nigeria is located in West Africa.'),
  },
  {
    id: 'geo_cont_13',
    type: 'continent',
    prompt: t('A Nova Zelândia fica em qual desses lugares?', 'Which of these regions is New Zealand located in?'),
    correctOption: REG.oc,
    wrongOptions: [REG.eu, REG.sa, REG.as],
    explanation: t('A Nova Zelândia é um arquipélago da Oceania.', 'New Zealand is an island country in Oceania.'),
  },
  {
    id: 'geo_cont_14',
    type: 'continent',
    prompt: t('O México fica em qual desses lugares?', 'Which of these regions is Mexico located in?'),
    correctOption: REG.na,
    wrongOptions: [REG.sa, REG.eu, REG.af],
    explanation: t('O México fica na parte sul da América do Norte.', 'Mexico is located in the southern part of North America.'),
  },
  {
    id: 'geo_cont_15',
    type: 'continent',
    prompt: t('A Grécia fica em qual desses lugares?', 'Which of these regions is Greece located in?'),
    correctOption: REG.eu,
    wrongOptions: [REG.af, REG.as, REG.sa],
    explanation: t('A Grécia fica no sudeste da Europa, banhada pelo Mediterrâneo.', 'Greece is in southeastern Europe on the Mediterranean Sea.'),
  },
  {
    id: 'geo_cont_16',
    type: 'continent',
    prompt: t('A Índia fica em qual desses lugares?', 'Which of these regions is India located in?'),
    correctOption: REG.as,
    wrongOptions: [REG.af, REG.eu, REG.oc],
    explanation: t('A Índia fica no sul da Ásia.', 'India is located in South Asia.'),
  },
  {
    id: 'geo_cont_17',
    type: 'continent',
    prompt: t('O Marrocos fica em qual desses lugares?', 'Which of these regions is Morocco located in?'),
    correctOption: REG.af,
    wrongOptions: [REG.eu, REG.as, REG.sa],
    explanation: t('O Marrocos fica no noroeste da África.', 'Morocco is located in northwestern Africa.'),
  },
  {
    id: 'geo_cont_18',
    type: 'continent',
    prompt: t('A Colômbia fica em qual desses lugares?', 'Which of these regions is Colombia located in?'),
    correctOption: REG.sa,
    wrongOptions: [REG.na, REG.ca, REG.eu],
    explanation: t('A Colômbia fica no extremo norte da América do Sul.', 'Colombia is in northwestern South America.'),
  },
  {
    id: 'geo_cont_19',
    type: 'continent',
    prompt: t('Honduras fica em qual desses lugares?', 'Which of these regions is Honduras located in?'),
    correctOption: REG.ca,
    wrongOptions: [REG.sa, REG.af, REG.oc],
    explanation: t('Honduras é um país da América Central.', 'Honduras is a country in Central America.'),
  },
  {
    id: 'geo_cont_20',
    type: 'continent',
    prompt: t('A Noruega fica em qual desses lugares?', 'Which of these regions is Norway located in?'),
    correctOption: REG.eu,
    wrongOptions: [REG.na, REG.as, REG.oc],
    explanation: t('A Noruega fica na Escandinávia, no norte da Europa.', 'Norway is in Scandinavia, in Northern Europe.'),
  },
  {
    id: 'geo_cont_21',
    type: 'continent',
    prompt: t('A Coreia do Sul fica em qual desses lugares?', 'Which of these regions is South Korea located in?'),
    correctOption: REG.as,
    wrongOptions: [REG.eu, REG.oc, REG.af],
    explanation: t('A Coreia do Sul fica na Península da Coreia, no leste da Ásia.', 'South Korea is on the Korean Peninsula in East Asia.'),
  },
  {
    id: 'geo_cont_22',
    type: 'continent',
    prompt: t('A África do Sul fica em qual desses lugares?', 'Which of these regions is South Africa located in?'),
    correctOption: REG.af,
    wrongOptions: [REG.sa, REG.oc, REG.as],
    explanation: t('A África do Sul fica no extremo sul do continente africano.', 'South Africa is at the southern tip of Africa.'),
  },
  {
    id: 'geo_cont_23',
    type: 'continent',
    prompt: t('Fiji fica em qual desses lugares?', 'Which of these regions is Fiji located in?'),
    correctOption: REG.oc,
    wrongOptions: [REG.af, REG.ca, REG.eu],
    explanation: t('Fiji é um arquipélago paradisíaco da Oceania.', 'Fiji is an island nation in Oceania.'),
  },
  {
    id: 'geo_cont_24',
    type: 'continent',
    prompt: t('O Uruguai fica em qual desses lugares?', 'Which of these regions is Uruguay located in?'),
    correctOption: REG.sa,
    wrongOptions: [REG.eu, REG.ca, REG.na],
    explanation: t('O Uruguai fica na América do Sul, vizinho do Brasil e da Argentina.', 'Uruguay is in South America, bordering Brazil and Argentina.'),
  },
  {
    id: 'geo_cont_25',
    type: 'continent',
    prompt: t('A Nicarágua fica em qual desses lugares?', 'Which of these regions is Nicaragua located in?'),
    correctOption: REG.ca,
    wrongOptions: [REG.sa, REG.af, REG.eu],
    explanation: t('A Nicarágua é o maior país da América Central.', 'Nicaragua is the largest country in Central America.'),
  },
  {
    id: 'geo_cont_26',
    type: 'continent',
    prompt: t('O Vietnã fica em qual desses lugares?', 'Which of these regions is Vietnam located in?'),
    correctOption: REG.as,
    wrongOptions: [REG.oc, REG.af, REG.sa],
    explanation: t('O Vietnã fica no Sudeste da Ásia.', 'Vietnam is located in Southeast Asia.'),
  },
  {
    id: 'geo_cont_27',
    type: 'continent',
    prompt: t('A Polônia fica em qual desses lugares?', 'Which of these regions is Poland located in?'),
    correctOption: REG.eu,
    wrongOptions: [REG.as, REG.na, REG.af],
    explanation: t('A Polônia fica na Europa Central.', 'Poland is located in Central Europe.'),
  },
  {
    id: 'geo_cont_28',
    type: 'continent',
    prompt: t('A Etiópia fica em qual desses lugares?', 'Which of these regions is Ethiopia located in?'),
    correctOption: REG.af,
    wrongOptions: [REG.as, REG.eu, REG.sa],
    explanation: t('A Etiópia fica no Chifre da África, no leste africano.', 'Ethiopia is located in the Horn of Africa.'),
  },

  // =========================================================================
  // TYPE B — OCEANS & SEAS (28 unique questions)
  // =========================================================================
  {
    id: 'geo_ocean_01',
    type: 'ocean',
    prompt: t('O Oceano Atlântico banha qual desses países?', 'Which of these countries is bordered by the Atlantic Ocean?'),
    correctOption: t('Brasil', 'Brazil'),
    wrongOptions: [t('Japão', 'Japan'), t('Índia', 'India'), t('Suíça', 'Switzerland')],
    explanation: t('Todo o litoral brasileiro é banhado pelo Oceano Atlântico.', 'Brazil’s entire coastline lies along the Atlantic Ocean.'),
  },
  {
    id: 'geo_ocean_02',
    type: 'ocean',
    prompt: t('Qual desses países é banhado pelo Oceano Atlântico?', 'Which of these countries borders the Atlantic Ocean?'),
    correctOption: t('Portugal', 'Portugal'),
    wrongOptions: [t('Peru', 'Peru'), t('Tailândia', 'Thailand'), t('Bolívia', 'Bolivia')],
    explanation: t('Portugal tem toda a sua costa voltada para o Oceano Atlântico.', 'Portugal’s entire coastline faces the Atlantic Ocean.'),
  },
  {
    id: 'geo_ocean_03',
    type: 'ocean',
    prompt: t('Entre esses países, qual tem litoral no Oceano Atlântico?', 'Among these countries, which one has an Atlantic Ocean coast?'),
    correctOption: t('Argentina', 'Argentina'),
    wrongOptions: [t('Austrália', 'Australia'), t('Filipinas', 'Philippines'), t('Paraguai', 'Paraguay')],
    explanation: t('A costa leste da Argentina é banhada pelo Oceano Atlântico Sul.', 'Argentina’s eastern coast lies along the South Atlantic Ocean.'),
  },
  {
    id: 'geo_ocean_04',
    type: 'ocean',
    prompt: t('Qual dessas ilhas ou países fica no Oceano Atlântico?', 'Which of these countries lies in the Atlantic Ocean?'),
    correctOption: t('Irlanda', 'Ireland'),
    wrongOptions: [t('Nova Zelândia', 'New Zealand'), t('Quênia', 'Kenya'), t('Áustria', 'Austria')],
    explanation: t('A Irlanda é uma ilha europeia cercada pelas águas do Atlântico Norte.', 'Ireland is a European island surrounded by the North Atlantic.'),
  },
  {
    id: 'geo_ocean_05',
    type: 'ocean',
    prompt: t('O Oceano Atlântico banha a costa de qual país africano abaixo?', 'The Atlantic Ocean borders which African country below?'),
    correctOption: t('Senegal', 'Senegal'),
    wrongOptions: [t('Quênia', 'Kenya'), t('Madagascar', 'Madagascar'), t('Etiópia', 'Ethiopia')],
    explanation: t('O Senegal fica na ponta oeste da África, banhado pelo Atlântico.', 'Senegal sits on the western tip of Africa along the Atlantic Ocean.'),
  },
  {
    id: 'geo_ocean_06',
    type: 'ocean',
    prompt: t('Qual desses países sul-americanos é banhado pelo Oceano Atlântico?', 'Which of these South American countries borders the Atlantic Ocean?'),
    correctOption: t('Uruguai', 'Uruguay'),
    wrongOptions: [t('Chile', 'Chile'), t('Peru', 'Peru'), t('Bolívia', 'Bolivia')],
    explanation: t('O Uruguai tem praias no Atlântico Sul e no estuário do Rio da Prata.', 'Uruguay has beaches along the South Atlantic Ocean.'),
  },
  {
    id: 'geo_ocean_07',
    type: 'ocean',
    prompt: t('O Oceano Pacífico banha qual desses países?', 'Which of these countries is bordered by the Pacific Ocean?'),
    correctOption: t('Chile', 'Chile'),
    wrongOptions: [t('Brasil', 'Brazil'), t('Nigéria', 'Nigeria'), t('Hungria', 'Hungary')],
    explanation: t('O Chile tem uma costa enorme ao longo do Oceano Pacífico.', 'Chile has an extraordinarily long Pacific Ocean coastline.'),
  },
  {
    id: 'geo_ocean_08',
    type: 'ocean',
    prompt: t('Qual desses países é banhado pelo Oceano Pacífico?', 'Which of these countries borders the Pacific Ocean?'),
    correctOption: t('Japão', 'Japan'),
    wrongOptions: [t('Portugal', 'Portugal'), t('Grécia', 'Greece'), t('Etiópia', 'Ethiopia')],
    explanation: t('O arquipélago do Japão fica no oeste do Oceano Pacífico.', 'The Japanese archipelago sits in the western Pacific Ocean.'),
  },
  {
    id: 'geo_ocean_09',
    type: 'ocean',
    prompt: t('Entre esses países, qual tem costa voltada para o Oceano Pacífico?', 'Among these countries, which one has a Pacific Ocean coastline?'),
    correctOption: t('Peru', 'Peru'),
    wrongOptions: [t('Uruguai', 'Uruguay'), t('Irlanda', 'Ireland'), t('Suíça', 'Switzerland')],
    explanation: t('A capital Lima e todo o litoral peruano dão para o Oceano Pacífico.', 'Lima and all of Peru’s coastline face the Pacific Ocean.'),
  },
  {
    id: 'geo_ocean_10',
    type: 'ocean',
    prompt: t('Qual desses países fica cercado pelo Oceano Pacífico?', 'Which of these countries is surrounded by the Pacific Ocean?'),
    correctOption: t('Nova Zelândia', 'New Zealand'),
    wrongOptions: [t('Argentina', 'Argentina'), t('Senegal', 'Senegal'), t('Bolívia', 'Bolivia')],
    explanation: t('A Nova Zelândia fica no sudoeste do Oceano Pacífico.', 'New Zealand is located in the southwestern Pacific Ocean.'),
  },
  {
    id: 'geo_ocean_11',
    type: 'ocean',
    prompt: t('Qual desses arquipélagos é banhado pelo Oceano Pacífico?', 'Which of these countries is bordered by the Pacific Ocean?'),
    correctOption: t('Filipinas', 'Philippines'),
    wrongOptions: [t('Espanha', 'Spain'), t('Marrocos', 'Morocco'), t('Paraguai', 'Paraguay')],
    explanation: t('As Filipinas são formadas por mais de 7.000 ilhas no Pacífico.', 'The Philippines consists of over 7,000 islands in the Pacific.'),
  },
  {
    id: 'geo_ocean_12',
    type: 'ocean',
    prompt: t('O Oceano Pacífico banha qual país da América do Sul abaixo?', 'Which South American country below borders the Pacific Ocean?'),
    correctOption: t('Equador', 'Ecuador'),
    wrongOptions: [t('Brasil', 'Brazil'), t('Argentina', 'Argentina'), t('Uruguai', 'Uruguay')],
    explanation: t('O Equador e suas Ilhas Galápagos ficam no Oceano Pacífico.', 'Ecuador and its Galápagos Islands lie in the Pacific Ocean.'),
  },
  {
    id: 'geo_ocean_13',
    type: 'ocean',
    prompt: t('O Oceano Índico banha qual desses países?', 'Which of these countries is bordered by the Indian Ocean?'),
    correctOption: t('Índia', 'India'),
    wrongOptions: [t('Brasil', 'Brazil'), t('Chile', 'Chile'), t('Portugal', 'Portugal')],
    explanation: t('A península indiana avança diretamente sobre o Oceano Índico.', 'The Indian peninsula extends directly into the Indian Ocean.'),
  },
  {
    id: 'geo_ocean_14',
    type: 'ocean',
    prompt: t('Qual grande ilha africana fica no Oceano Índico?', 'Which large African island lies in the Indian Ocean?'),
    correctOption: t('Madagascar', 'Madagascar'),
    wrongOptions: [t('Islândia', 'Iceland'), t('Irlanda', 'Ireland'), t('Cuba', 'Cuba')],
    explanation: t('Madagascar fica no Oceano Índico, a leste de Moçambique.', 'Madagascar lies in the Indian Ocean, east of Mozambique.'),
  },
  {
    id: 'geo_ocean_15',
    type: 'ocean',
    prompt: t('Qual desses países tem litoral no Oceano Índico?', 'Which of these countries has a coastline on the Indian Ocean?'),
    correctOption: t('Quênia', 'Kenya'),
    wrongOptions: [t('Peru', 'Peru'), t('Argentina', 'Argentina'), t('Noruega', 'Norway')],
    explanation: t('O litoral leste do Quênia, em Mombaça, dá para o Oceano Índico.', 'Kenya’s eastern coast, around Mombasa, borders the Indian Ocean.'),
  },
  {
    id: 'geo_ocean_16',
    type: 'ocean',
    prompt: t('O Oceano Índico cerca completamente qual desses países insulares?', 'The Indian Ocean completely surrounds which island nation below?'),
    correctOption: t('Sri Lanka', 'Sri Lanka'),
    wrongOptions: [t('Japão', 'Japan'), t('Jamaica', 'Jamaica'), t('Islândia', 'Iceland')],
    explanation: t('O Sri Lanka é uma ilha no Oceano Índico, ao sul da Índia.', 'Sri Lanka is an island nation in the Indian Ocean, south of India.'),
  },
  {
    id: 'geo_ocean_17',
    type: 'ocean',
    prompt: t('Qual desses países africanos é banhado pelo Oceano Índico?', 'Which of these African countries is bordered by the Indian Ocean?'),
    correctOption: t('Tanzânia', 'Tanzania'),
    wrongOptions: [t('Senegal', 'Senegal'), t('Gana', 'Ghana'), t('Marrocos', 'Morocco')],
    explanation: t('A Tanzânia e a ilha de Zanzibar são banhadas pelo Oceano Índico.', 'Tanzania and Zanzibar sit along the Indian Ocean.'),
  },
  {
    id: 'geo_ocean_18',
    type: 'ocean',
    prompt: t('O Mar Mediterrâneo banha qual desses países?', 'Which of these countries is bordered by the Mediterranean Sea?'),
    correctOption: t('Grécia', 'Greece'),
    wrongOptions: [t('Brasil', 'Brazil'), t('Japão', 'Japan'), t('Noruega', 'Norway')],
    explanation: t('A Grécia e suas centenas de ilhas ficam no Mar Mediterrâneo.', 'Greece and its hundreds of islands lie in the Mediterranean Sea.'),
  },
  {
    id: 'geo_ocean_19',
    type: 'ocean',
    prompt: t('Qual desses países europeus é banhado pelo Mar Mediterrâneo?', 'Which of these European countries borders the Mediterranean Sea?'),
    correctOption: t('Itália', 'Italy'),
    wrongOptions: [t('Portugal', 'Portugal'), t('Irlanda', 'Ireland'), t('Suécia', 'Sweden')],
    explanation: t('A península da Itália se estende pelo centro do Mar Mediterrâneo.', 'The Italian peninsula stretches into the central Mediterranean Sea.'),
  },
  {
    id: 'geo_ocean_20',
    type: 'ocean',
    prompt: t('Qual país africano abaixo tem praias no Mar Mediterrâneo?', 'Which African country below has beaches on the Mediterranean Sea?'),
    correctOption: t('Tunísia', 'Tunisia'),
    wrongOptions: [t('África do Sul', 'South Africa'), t('Nigéria', 'Nigeria'), t('Quênia', 'Kenya')],
    explanation: t('A Tunísia fica no norte da África, banhada pelo Mar Mediterrâneo.', 'Tunisia is in North Africa along the Mediterranean Sea.'),
  },
  {
    id: 'geo_ocean_21',
    type: 'ocean',
    prompt: t('Qual desses países é banhado pelo Mar Adriático (parte do Mediterrâneo)?', 'Which of these countries borders the Adriatic Sea (part of the Mediterranean)?'),
    correctOption: t('Croácia', 'Croatia'),
    wrongOptions: [t('Suécia', 'Sweden'), t('Argentina', 'Argentina'), t('Coreia do Sul', 'South Korea')],
    explanation: t('A Croácia é famosa por seu litoral recortado no Mar Adriático.', 'Croatia is famous for its coastline along the Adriatic Sea.'),
  },
  {
    id: 'geo_ocean_22',
    type: 'ocean',
    prompt: t('O Mar do Caribe banha qual desses países?', 'Which of these countries is bordered by the Caribbean Sea?'),
    correctOption: t('Jamaica', 'Jamaica'),
    wrongOptions: [t('Chile', 'Chile'), t('Uruguai', 'Uruguay'), t('Japão', 'Japan')],
    explanation: t('A Jamaica é uma ilha cercada pelas águas do Mar do Caribe.', 'Jamaica is an island surrounded by the Caribbean Sea.'),
  },
  {
    id: 'geo_ocean_23',
    type: 'ocean',
    prompt: t('Qual dessas ilhas fica no Mar do Caribe?', 'Which of these island nations is in the Caribbean Sea?'),
    correctOption: t('Cuba', 'Cuba'),
    wrongOptions: [t('Madagascar', 'Madagascar'), t('Sri Lanka', 'Sri Lanka'), t('Islândia', 'Iceland')],
    explanation: t('Cuba é a maior ilha do Mar do Caribe.', 'Cuba is the largest island in the Caribbean Sea.'),
  },
  {
    id: 'geo_ocean_24',
    type: 'ocean',
    prompt: t('O Mar Vermelho banha qual desses países?', 'Which of these countries is bordered by the Red Sea?'),
    correctOption: t('Egito', 'Egypt'),
    wrongOptions: [t('Grécia', 'Greece'), t('Índia', 'India'), t('Nigéria', 'Nigeria')],
    explanation: t('O Egito é banhado pelo Mar Mediterrâneo ao norte e pelo Mar Vermelho a leste.', 'Egypt borders the Mediterranean to the north and the Red Sea to the east.'),
  },
  {
    id: 'geo_ocean_25',
    type: 'ocean',
    prompt: t('O Mar Negro banha qual desses países?', 'Which of these countries is bordered by the Black Sea?'),
    correctOption: t('Romênia', 'Romania'),
    wrongOptions: [t('Portugal', 'Portugal'), t('Itália', 'Italy'), t('Japão', 'Japan')],
    explanation: t('A costa leste da Romênia é banhada pelo Mar Negro.', 'Romania’s eastern coastline borders the Black Sea.'),
  },
  {
    id: 'geo_ocean_26',
    type: 'ocean',
    prompt: t('O Mar Báltico banha qual desses países?', 'Which of these countries is bordered by the Baltic Sea?'),
    correctOption: t('Suécia', 'Sweden'),
    wrongOptions: [t('Grécia', 'Greece'), t('Brasil', 'Brazil'), t('Austrália', 'Australia')],
    explanation: t('A Suécia tem longa costa leste voltada para o Mar Báltico.', 'Sweden has a long eastern coastline on the Baltic Sea.'),
  },
  {
    id: 'geo_ocean_27',
    type: 'ocean',
    prompt: t('O Mar do Norte banha qual desses países europeus?', 'Which of these European countries borders the North Sea?'),
    correctOption: t('Países Baixos (Holanda)', 'Netherlands'),
    wrongOptions: [t('Itália', 'Italy'), t('Portugal', 'Portugal'), t('Grécia', 'Greece')],
    explanation: t('Os Países Baixos têm toda a sua costa voltada para o Mar do Norte.', 'The Netherlands faces the North Sea along its entire coast.'),
  },
  {
    id: 'geo_ocean_28',
    type: 'ocean',
    prompt: t('O Oceano Ártico banha qual desses países?', 'Which of these countries borders the Arctic Ocean?'),
    correctOption: t('Noruega', 'Norway'),
    wrongOptions: [t('Brasil', 'Brazil'), t('Espanha', 'Spain'), t('Austrália', 'Australia')],
    explanation: t('O extremo norte da Noruega alcança as águas geladas do Oceano Ártico.', 'Northern Norway reaches the icy waters of the Arctic Ocean.'),
  },

  // =========================================================================
  // TYPE C — BORDERING / NEIGHBORING COUNTRY (28 unique questions)
  // =========================================================================
  {
    id: 'geo_neigh_01',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da França?', 'Which of these countries borders France?'),
    correctOption: t('Espanha', 'Spain'),
    wrongOptions: [t('Polônia', 'Poland'), t('Grécia', 'Greece'), t('Suécia', 'Sweden')],
    explanation: t('A França e a Espanha fazem fronteira nos Montes Pirineus.', 'France and Spain share a land border along the Pyrenees.'),
  },
  {
    id: 'geo_neigh_02',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira com o Brasil?', 'Which of these countries shares a border with Brazil?'),
    correctOption: t('Uruguai', 'Uruguay'),
    wrongOptions: [t('Chile', 'Chile'), t('Equador', 'Ecuador'), t('México', 'Mexico')],
    explanation: t('O Uruguai faz fronteira ao sul do Brasil; Chile e Equador não encostam no Brasil.', 'Uruguay borders southern Brazil; Chile and Ecuador do not border Brazil.'),
  },
  {
    id: 'geo_neigh_03',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Argentina?', 'Which of these countries borders Argentina?'),
    correctOption: t('Chile', 'Chile'),
    wrongOptions: [t('Peru', 'Peru'), t('Colômbia', 'Colombia'), t('Equador', 'Ecuador')],
    explanation: t('Argentina e Chile dividem uma das maiores fronteiras do mundo nos Andes.', 'Argentina and Chile share a huge border along the Andes.'),
  },
  {
    id: 'geo_neigh_04',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira com a Alemanha?', 'Which of these countries shares a border with Germany?'),
    correctOption: t('Áustria', 'Austria'),
    wrongOptions: [t('Espanha', 'Spain'), t('Itália', 'Italy'), t('Portugal', 'Portugal')],
    explanation: t('A Áustria faz fronteira ao sul da Alemanha.', 'Austria borders southern Germany.'),
  },
  {
    id: 'geo_neigh_05',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Itália?', 'Which of these countries borders Italy?'),
    correctOption: t('Suíça', 'Switzerland'),
    wrongOptions: [t('Espanha', 'Spain'), t('Alemanha', 'Germany'), t('Grécia', 'Greece')],
    explanation: t('A Suíça faz fronteira com o norte da Itália nos Alpes.', 'Switzerland borders northern Italy in the Alps.'),
  },
  {
    id: 'geo_neigh_06',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Espanha?', 'Which of these countries borders Spain?'),
    correctOption: t('Portugal', 'Portugal'),
    wrongOptions: [t('Itália', 'Italy'), t('Alemanha', 'Germany'), t('Irlanda', 'Ireland')],
    explanation: t('Portugal e Espanha dividem a Península Ibérica.', 'Portugal and Spain share the Iberian Peninsula.'),
  },
  {
    id: 'geo_neigh_07',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira terrestre com os Estados Unidos?', 'Which of these countries shares a land border with the United States?'),
    correctOption: t('México', 'Mexico'),
    wrongOptions: [t('Brasil', 'Brazil'), t('Cuba', 'Cuba'), t('Colômbia', 'Colombia')],
    explanation: t('Os Estados Unidos fazem fronteira terrestre com o Canadá ao norte e o México ao sul.', 'The United States shares land borders with Canada and Mexico.'),
  },
  {
    id: 'geo_neigh_08',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira terrestre com a China?', 'Which of these countries shares a land border with China?'),
    correctOption: t('Mongólia', 'Mongolia'),
    wrongOptions: [t('Tailândia', 'Thailand'), t('Japão', 'Japan'), t('Coreia do Sul', 'South Korea')],
    explanation: t('A Mongólia faz longa fronteira com o norte da China.', 'Mongolia shares a long land border with northern China.'),
  },
  {
    id: 'geo_neigh_09',
    type: 'neighbor',
    prompt: t('Qual país faz fronteira terrestre com a Coreia do Sul?', 'Which country shares a land border with South Korea?'),
    correctOption: t('Coreia do Norte', 'North Korea'),
    wrongOptions: [t('China', 'China'), t('Japão', 'Japan'), t('Vietnã', 'Vietnam')],
    explanation: t('A Coreia do Norte é o único país com fronteira terrestre com a Coreia do Sul.', 'North Korea is the only country with a land border with South Korea.'),
  },
  {
    id: 'geo_neigh_10',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado do Egito?', 'Which of these countries borders Egypt?'),
    correctOption: t('Sudão', 'Sudan'),
    wrongOptions: [t('Marrocos', 'Morocco'), t('Quênia', 'Kenya'), t('Nigéria', 'Nigeria')],
    explanation: t('O Sudão faz fronteira ao sul do Egito, seguindo o Rio Nilo.', 'Sudan borders southern Egypt along the Nile River.'),
  },
  {
    id: 'geo_neigh_11',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira com a África do Sul?', 'Which of these countries shares a border with South Africa?'),
    correctOption: t('Namíbia', 'Namibia'),
    wrongOptions: [t('Quênia', 'Kenya'), t('Egito', 'Egypt'), t('Nigéria', 'Nigeria')],
    explanation: t('A Namíbia faz fronteira com o noroeste da África do Sul.', 'Namibia borders northwestern South Africa.'),
  },
  {
    id: 'geo_neigh_12',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Polônia?', 'Which of these countries borders Poland?'),
    correctOption: t('Tchéquia', 'Czechia'),
    wrongOptions: [t('França', 'France'), t('Itália', 'Italy'), t('Hungria', 'Hungary')],
    explanation: t('A Tchéquia (República Tcheca) faz fronteira com o sul da Polônia.', 'Czechia borders southern Poland.'),
  },
  {
    id: 'geo_neigh_13',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira terrestre com a Grécia?', 'Which of these countries shares a land border with Greece?'),
    correctOption: t('Bulgária', 'Bulgaria'),
    wrongOptions: [t('Itália', 'Italy'), t('Espanha', 'Spain'), t('Romênia', 'Romania')],
    explanation: t('A Bulgária faz fronteira ao norte da Grécia.', 'Bulgaria borders northern Greece.'),
  },
  {
    id: 'geo_neigh_14',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Índia?', 'Which of these countries borders India?'),
    correctOption: t('Nepal', 'Nepal'),
    wrongOptions: [t('Tailândia', 'Thailand'), t('Vietnã', 'Vietnam'), t('Japão', 'Japan')],
    explanation: t('O Nepal fica encostado no norte da Índia, na Cordilheira do Himalaia.', 'Nepal borders northern India in the Himalayas.'),
  },
  {
    id: 'geo_neigh_15',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira com o Peru?', 'Which of these countries shares a border with Peru?'),
    correctOption: t('Bolívia', 'Bolivia'),
    wrongOptions: [t('Argentina', 'Argentina'), t('Uruguai', 'Uruguay'), t('Paraguai', 'Paraguay')],
    explanation: t('Peru e Bolívia são vizinhos e dividem o famoso Lago Titicaca.', 'Peru and Bolivia are neighbors and share Lake Titicaca.'),
  },
  {
    id: 'geo_neigh_16',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Colômbia?', 'Which of these countries borders Colombia?'),
    correctOption: t('Equador', 'Ecuador'),
    wrongOptions: [t('Chile', 'Chile'), t('Argentina', 'Argentina'), t('Bolívia', 'Bolivia')],
    explanation: t('O Equador faz fronteira ao sul da Colômbia.', 'Ecuador borders southern Colombia.'),
  },
  {
    id: 'geo_neigh_17',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira terrestre com a Turquia?', 'Which of these countries shares a land border with Turkey?'),
    correctOption: t('Grécia', 'Greece'),
    wrongOptions: [t('Itália', 'Italy'), t('Egito', 'Egypt'), t('Polônia', 'Poland')],
    explanation: t('A Grécia faz fronteira com a parte europeia da Turquia.', 'Greece borders the European side of Turkey.'),
  },
  {
    id: 'geo_neigh_18',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Tailândia?', 'Which of these countries borders Thailand?'),
    correctOption: t('Camboja', 'Cambodia'),
    wrongOptions: [t('Vietnã', 'Vietnam'), t('China', 'China'), t('Índia', 'India')],
    explanation: t('O Camboja faz fronteira com o leste da Tailândia.', 'Cambodia borders eastern Thailand.'),
  },
  {
    id: 'geo_neigh_19',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira ao sul do México?', 'Which of these countries borders southern Mexico?'),
    correctOption: t('Guatemala', 'Guatemala'),
    wrongOptions: [t('Costa Rica', 'Costa Rica'), t('Panamá', 'Panama'), t('Colômbia', 'Colombia')],
    explanation: t('A Guatemala faz fronteira terrestre com o sul do México.', 'Guatemala shares a land border with southern Mexico.'),
  },
  {
    id: 'geo_neigh_20',
    type: 'neighbor',
    prompt: t('Qual desses países tem uma imensa fronteira terrestre com o Canadá?', 'Which of these countries shares a huge land border with Canada?'),
    correctOption: t('Estados Unidos', 'United States'),
    wrongOptions: [t('México', 'Mexico'), t('Islândia', 'Iceland'), t('Noruega', 'Norway')],
    explanation: t('Canadá e Estados Unidos dividem a maior fronteira terrestre do mundo.', 'Canada and the United States share the longest land border in the world.'),
  },
  {
    id: 'geo_neigh_21',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Noruega?', 'Which of these countries borders Norway?'),
    correctOption: t('Suécia', 'Sweden'),
    wrongOptions: [t('Dinamarca', 'Denmark'), t('Alemanha', 'Germany'), t('Polônia', 'Poland')],
    explanation: t('Noruega e Suécia dividem a Península Escandinava.', 'Norway and Sweden share the Scandinavian Peninsula.'),
  },
  {
    id: 'geo_neigh_22',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira com a Suíça?', 'Which of these countries shares a border with Switzerland?'),
    correctOption: t('Áustria', 'Austria'),
    wrongOptions: [t('Espanha', 'Spain'), t('Bélgica', 'Belgium'), t('Polônia', 'Poland')],
    explanation: t('A Áustria fica logo a leste da Suíça.', 'Austria borders eastern Switzerland.'),
  },
  {
    id: 'geo_neigh_23',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado do Marrocos?', 'Which of these countries borders Morocco?'),
    correctOption: t('Argélia', 'Algeria'),
    wrongOptions: [t('Egito', 'Egypt'), t('Nigéria', 'Nigeria'), t('Quênia', 'Kenya')],
    explanation: t('A Argélia é vizinha do Marrocos no norte da África.', 'Algeria borders Morocco in North Africa.'),
  },
  {
    id: 'geo_neigh_24',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira com o Quênia?', 'Which of these countries shares a border with Kenya?'),
    correctOption: t('Tanzânia', 'Tanzania'),
    wrongOptions: [t('África do Sul', 'South Africa'), t('Egito', 'Egypt'), t('Marrocos', 'Morocco')],
    explanation: t('A Tanzânia fica logo ao sul do Quênia.', 'Tanzania borders southern Kenya.'),
  },
  {
    id: 'geo_neigh_25',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado do Vietnã?', 'Which of these countries borders Vietnam?'),
    correctOption: t('Laos', 'Laos'),
    wrongOptions: [t('Tailândia', 'Thailand'), t('Índia', 'India'), t('Filipinas', 'Philippines')],
    explanation: t('O Laos faz longa fronteira a oeste do Vietnã.', 'Laos shares a long border to the west of Vietnam.'),
  },
  {
    id: 'geo_neigh_26',
    type: 'neighbor',
    prompt: t('Qual desses países faz fronteira ao norte do Chile?', 'Which of these countries borders northern Chile?'),
    correctOption: t('Peru', 'Peru'),
    wrongOptions: [t('Brasil', 'Brazil'), t('Uruguai', 'Uruguay'), t('Colômbia', 'Colombia')],
    explanation: t('O Peru faz fronteira com o extremo norte do Chile.', 'Peru borders northern Chile.'),
  },
  {
    id: 'geo_neigh_27',
    type: 'neighbor',
    prompt: t('Qual desses países fica ao lado da Áustria?', 'Which of these countries borders Austria?'),
    correctOption: t('Hungria', 'Hungary'),
    wrongOptions: [t('França', 'France'), t('Espanha', 'Spain'), t('Romênia', 'Romania')],
    explanation: t('A Hungria faz fronteira a leste da Áustria.', 'Hungary borders eastern Austria.'),
  },
  {
    id: 'geo_neigh_28',
    type: 'neighbor',
    prompt: t('Qual país faz fronteira terrestre com Portugal?', 'Which country shares a land border with Portugal?'),
    correctOption: t('Espanha', 'Spain'),
    wrongOptions: [t('França', 'France'), t('Itália', 'Italy'), t('Marrocos', 'Morocco')],
    explanation: t('A Espanha é o único país com fronteira terrestre com Portugal.', 'Spain is the only country that shares a land border with Portugal.'),
  },

  // =========================================================================
  // TYPE D — LANDLOCKED / NO SEA ACCESS (28 unique questions)
  // =========================================================================
  {
    id: 'geo_land_01',
    type: 'landlocked',
    prompt: t('Qual desses países NÃO é banhado por nenhum mar?', 'Which of these countries has NO coastline (is landlocked)?'),
    correctOption: t('Bolívia', 'Bolivia'),
    wrongOptions: [t('Brasil', 'Brazil'), t('Chile', 'Chile'), t('Peru', 'Peru')],
    explanation: t('A Bolívia fica no interior da América do Sul e não tem saída para o mar.', 'Bolivia is a landlocked country in South America.'),
  },
  {
    id: 'geo_land_02',
    type: 'landlocked',
    prompt: t('Qual desses países sul-americanos NÃO tem litoral?', 'Which of these South American countries has NO sea access?'),
    correctOption: t('Paraguai', 'Paraguay'),
    wrongOptions: [t('Argentina', 'Argentina'), t('Uruguai', 'Uruguay'), t('Colômbia', 'Colombia')],
    explanation: t('O Paraguai e a Bolívia são os dois países sem mar da América do Sul.', 'Paraguay and Bolivia are the two landlocked countries in South America.'),
  },
  {
    id: 'geo_land_03',
    type: 'landlocked',
    prompt: t('Qual desses países europeus NÃO é banhado por nenhum mar?', 'Which of these European countries has NO coastline?'),
    correctOption: t('Suíça', 'Switzerland'),
    wrongOptions: [t('Itália', 'Italy'), t('França', 'France'), t('Espanha', 'Spain')],
    explanation: t('A Suíça fica cercada pelos Alpes e por países vizinhos, sem litoral.', 'Switzerland is surrounded by the Alps and neighboring nations, with no coast.'),
  },
  {
    id: 'geo_land_04',
    type: 'landlocked',
    prompt: t('Qual desses países NÃO tem saída para o mar?', 'Which of these countries is landlocked (no sea access)?'),
    correctOption: t('Áustria', 'Austria'),
    wrongOptions: [t('Alemanha', 'Germany'), t('Croácia', 'Croatia'), t('Grécia', 'Greece')],
    explanation: t('A Áustria fica na Europa Central e não possui litoral.', 'Austria is a landlocked country in Central Europe.'),
  },
  {
    id: 'geo_land_05',
    type: 'landlocked',
    prompt: t('Qual desses países NÃO é banhado por nenhum oceano ou mar?', 'Which of these countries borders NO sea or ocean?'),
    correctOption: t('Hungria', 'Hungary'),
    wrongOptions: [t('Romênia', 'Romania'), t('Itália', 'Italy'), t('Portugal', 'Portugal')],
    explanation: t('A Hungria fica no coração da Europa Central, completamente sem mar.', 'Hungary sits in Central Europe with no coastline.'),
  },
  {
    id: 'geo_land_06',
    type: 'landlocked',
    prompt: t('Entre os países abaixo, qual NÃO possui litoral?', 'Among the countries below, which one has NO coastline?'),
    correctOption: t('Tchéquia', 'Czechia'),
    wrongOptions: [t('Polônia', 'Poland'), t('Alemanha', 'Germany'), t('Dinamarca', 'Denmark')],
    explanation: t('A Tchéquia (República Tcheca) é cercada apenas por terra.', 'Czechia is completely surrounded by land.'),
  },
  {
    id: 'geo_land_07',
    type: 'landlocked',
    prompt: t('Qual desses países europeus NÃO tem acesso ao mar?', 'Which of these European countries has NO access to the sea?'),
    correctOption: t('Eslováquia', 'Slovakia'),
    wrongOptions: [t('Croácia', 'Croatia'), t('Grécia', 'Greece'), t('Suécia', 'Sweden')],
    explanation: t('A Eslováquia é um país sem litoral na Europa Central.', 'Slovakia is a landlocked country in Central Europe.'),
  },
  {
    id: 'geo_land_08',
    type: 'landlocked',
    prompt: t('Qual desses países dos Bálcãs NÃO é banhado pelo mar?', 'Which of these Balkan countries has NO coastline?'),
    correctOption: t('Sérvia', 'Serbia'),
    wrongOptions: [t('Grécia', 'Greece'), t('Itália', 'Italy'), t('Bulgária', 'Bulgaria')],
    explanation: t('A Sérvia fica no interior dos Bálcãs e não tem saída para o mar.', 'Serbia lies inland in the Balkans and is landlocked.'),
  },
  {
    id: 'geo_land_09',
    type: 'landlocked',
    prompt: t('Qual desses países da Europa Ocidental NÃO tem litoral?', 'Which of these Western European countries is landlocked?'),
    correctOption: t('Luxemburgo', 'Luxembourg'),
    wrongOptions: [t('Bélgica', 'Belgium'), t('Países Baixos', 'Netherlands'), t('França', 'France')],
    explanation: t('Luxemburgo fica entre Bélgica, França e Alemanha, sem acesso ao mar.', 'Luxembourg lies between Belgium, France, and Germany, with no coastline.'),
  },
  {
    id: 'geo_land_10',
    type: 'landlocked',
    prompt: t('Qual desses países asiáticos NÃO é banhado por nenhum mar?', 'Which of these Asian countries has NO coastline?'),
    correctOption: t('Mongólia', 'Mongolia'),
    wrongOptions: [t('China', 'China'), t('Japão', 'Japan'), t('Vietnã', 'Vietnam')],
    explanation: t('A Mongólia fica entre a Rússia e a China, longe de qualquer oceano.', 'Mongolia sits between Russia and China, far from any ocean.'),
  },
  {
    id: 'geo_land_11',
    type: 'landlocked',
    prompt: t('Qual desses países da Ásia NÃO tem saída para o mar?', 'Which of these Asian countries has NO sea access?'),
    correctOption: t('Nepal', 'Nepal'),
    wrongOptions: [t('Índia', 'India'), t('Tailândia', 'Thailand'), t('Sri Lanka', 'Sri Lanka')],
    explanation: t('O Nepal fica nas montanhas do Himalaia, entre Índia e China.', 'Nepal is nestled in the Himalayas between India and China.'),
  },
  {
    id: 'geo_land_12',
    type: 'landlocked',
    prompt: t('Entre esses países do sul da Ásia, qual NÃO tem litoral?', 'Among these South Asian countries, which one is landlocked?'),
    correctOption: t('Butão', 'Bhutan'),
    wrongOptions: [t('Índia', 'India'), t('Bangladesh', 'Bangladesh'), t('Myanmar', 'Myanmar')],
    explanation: t('O Butão é um pequeno reino montanhoso sem acesso ao mar.', 'Bhutan is a small mountain kingdom with no sea access.'),
  },
  {
    id: 'geo_land_13',
    type: 'landlocked',
    prompt: t('Qual desses países do Sudeste Asiático NÃO é banhado pelo mar?', 'Which of these Southeast Asian countries is landlocked?'),
    correctOption: t('Laos', 'Laos'),
    wrongOptions: [t('Vietnã', 'Vietnam'), t('Tailândia', 'Thailand'), t('Camboja', 'Cambodia')],
    explanation: t('O Laos é o único país sem litoral do Sudeste Asiático.', 'Laos is the only landlocked country in Southeast Asia.'),
  },
  {
    id: 'geo_land_14',
    type: 'landlocked',
    prompt: t('Qual desses países NÃO possui nenhuma praia ou costa marítima?', 'Which of these countries has NO ocean coast at all?'),
    correctOption: t('Afeganistão', 'Afghanistan'),
    wrongOptions: [t('Paquistão', 'Pakistan'), t('Irã', 'Iran'), t('Índia', 'India')],
    explanation: t('O Afeganistão fica cercado por montanhas e vizinhos, sem litoral.', 'Afghanistan is completely surrounded by land and mountains.'),
  },
  {
    id: 'geo_land_15',
    type: 'landlocked',
    prompt: t('Qual desses países da região do Cáucaso NÃO tem acesso ao mar?', 'Which of these countries in the Caucasus region is landlocked?'),
    correctOption: t('Armênia', 'Armenia'),
    wrongOptions: [t('Geórgia', 'Georgia'), t('Turquia', 'Turkey'), t('Grécia', 'Greece')],
    explanation: t('A Armênia não tem acesso ao Mar Negro nem ao Mediterrâneo.', 'Armenia has no coastline on the Black Sea or Mediterranean.'),
  },
  {
    id: 'geo_land_16',
    type: 'landlocked',
    prompt: t('Qual desses países africanos NÃO é banhado por nenhum mar?', 'Which of these African countries has NO coastline?'),
    correctOption: t('Etiópia', 'Ethiopia'),
    wrongOptions: [t('Quênia', 'Kenya'), t('Egito', 'Egypt'), t('Somália', 'Somalia')],
    explanation: t('A Etiópia é o país sem litoral mais populoso do mundo.', 'Ethiopia is the most populous landlocked country in the world.'),
  },
  {
    id: 'geo_land_17',
    type: 'landlocked',
    prompt: t('Qual desses países do sul da África NÃO tem litoral?', 'Which of these southern African countries is landlocked?'),
    correctOption: t('Zimbábue', 'Zimbabwe'),
    wrongOptions: [t('África do Sul', 'South Africa'), t('Moçambique', 'Mozambique'), t('Namíbia', 'Namibia')],
    explanation: t('O Zimbábue fica no interior do sul da África, sem saída para o mar.', 'Zimbabwe lies inland in southern Africa with no coastline.'),
  },
  {
    id: 'geo_land_18',
    type: 'landlocked',
    prompt: t('Entre esses países da África Austral, qual NÃO tem saída para o mar?', 'Among these southern African countries, which one has NO sea access?'),
    correctOption: t('Botsuana', 'Botswana'),
    wrongOptions: [t('África do Sul', 'South Africa'), t('Namíbia', 'Namibia'), t('Angola', 'Angola')],
    explanation: t('Botsuana é um país interiorano famoso pelo Deserto do Kalahari.', 'Botswana is a landlocked country home to the Kalahari Desert.'),
  },
  {
    id: 'geo_land_19',
    type: 'landlocked',
    prompt: t('Qual desses países africanos NÃO é banhado por oceanos?', 'Which of these African countries does NOT border any ocean?'),
    correctOption: t('Zâmbia', 'Zambia'),
    wrongOptions: [t('Tanzânia', 'Tanzania'), t('Angola', 'Angola'), t('Moçambique', 'Mozambique')],
    explanation: t('A Zâmbia é totalmente cercada por outros países africanos.', 'Zambia is completely surrounded by neighboring African countries.'),
  },
  {
    id: 'geo_land_20',
    type: 'landlocked',
    prompt: t('Qual desses países do leste da África NÃO tem costa marítima?', 'Which of these East African countries has NO sea coast?'),
    correctOption: t('Uganda', 'Uganda'),
    wrongOptions: [t('Quênia', 'Kenya'), t('Tanzânia', 'Tanzania'), t('Somália', 'Somalia')],
    explanation: t('Uganda tem o Lago Vitória, mas não tem acesso ao oceano.', 'Uganda borders Lake Victoria, but has no access to the ocean.'),
  },
  {
    id: 'geo_land_21',
    type: 'landlocked',
    prompt: t('Qual desses países africanos NÃO tem acesso ao mar?', 'Which of these African countries is landlocked?'),
    correctOption: t('Ruanda', 'Rwanda'),
    wrongOptions: [t('Quênia', 'Kenya'), t('Tanzânia', 'Tanzania'), t('Moçambique', 'Mozambique')],
    explanation: t('Ruanda fica na região dos Grandes Lagos, sem litoral.', 'Rwanda lies in the African Great Lakes region with no coastline.'),
  },
  {
    id: 'geo_land_22',
    type: 'landlocked',
    prompt: t('Qual desses países da África Ocidental NÃO é banhado pelo oceano?', 'Which of these West African countries does NOT border the ocean?'),
    correctOption: t('Mali', 'Mali'),
    wrongOptions: [t('Senegal', 'Senegal'), t('Marrocos', 'Morocco'), t('Gana', 'Ghana')],
    explanation: t('O Mali fica no interior da África Ocidental e do Saara.', 'Mali lies inland in West Africa and the Sahara.'),
  },
  {
    id: 'geo_land_23',
    type: 'landlocked',
    prompt: t('Entre esses países da África, qual NÃO possui litoral?', 'Among these African countries, which one has NO coastline?'),
    correctOption: t('Níger', 'Niger'),
    wrongOptions: [t('Nigéria', 'Nigeria'), t('Argélia', 'Algeria'), t('Tunísia', 'Tunisia')],
    explanation: t('O Níger fica totalmente no interior do continente africano.', 'Niger is completely landlocked in the interior of Africa.'),
  },
  {
    id: 'geo_land_24',
    type: 'landlocked',
    prompt: t('Qual desses países da África Central NÃO tem saída para o mar?', 'Which of these Central African countries has NO sea access?'),
    correctOption: t('Chade', 'Chad'),
    wrongOptions: [t('Egito', 'Egypt'), t('Camarões', 'Cameroon'), t('Nigéria', 'Nigeria')],
    explanation: t('O Chade fica bem no centro do continente africano, sem mar.', 'Chad lies in the heart of Africa with no coastline.'),
  },
  {
    id: 'geo_land_25',
    type: 'landlocked',
    prompt: t('Qual desses países do leste europeu NÃO é banhado pelo mar?', 'Which of these Eastern European countries has NO coastline?'),
    correctOption: t('Belarus (Bielorrússia)', 'Belarus'),
    wrongOptions: [t('Polônia', 'Poland'), t('Lituânia', 'Lithuania'), t('Letônia', 'Latvia')],
    explanation: t('Belarus não encosta no Mar Báltico nem no Mar Negro.', 'Belarus does not border the Baltic Sea or the Black Sea.'),
  },
  {
    id: 'geo_land_26',
    type: 'landlocked',
    prompt: t('Qual desses países europeus NÃO tem costa no Mar Negro?', 'Which of these European countries has NO sea coastline?'),
    correctOption: t('Moldávia', 'Moldova'),
    wrongOptions: [t('Romênia', 'Romania'), t('Ucrânia', 'Ukraine'), t('Bulgária', 'Bulgaria')],
    explanation: t('A Moldávia fica entre a Romênia e a Ucrânia, sem saída para o mar.', 'Moldova lies between Romania and Ukraine with no sea coastline.'),
  },
  {
    id: 'geo_land_27',
    type: 'landlocked',
    prompt: t('Qual desses países da Ásia Central NÃO tem acesso a nenhum oceano?', 'Which of these Central Asian countries has NO ocean access?'),
    correctOption: t('Uzbequistão', 'Uzbekistan'),
    wrongOptions: [t('Índia', 'India'), t('Paquistão', 'Pakistan'), t('China', 'China')],
    explanation: t('O Uzbequistão é duplamente sem mar — até os vizinhos dele são sem mar!', 'Uzbekistan is doubly landlocked — even its neighbors have no ocean coast!'),
  },
  {
    id: 'geo_land_28',
    type: 'landlocked',
    prompt: t('Qual desses países dos Pirineus NÃO é banhado por nenhum mar?', 'Which of these countries in the Pyrenees has NO coastline?'),
    correctOption: t('Andorra', 'Andorra'),
    wrongOptions: [t('Espanha', 'Spain'), t('França', 'France'), t('Portugal', 'Portugal')],
    explanation: t('Andorra fica nas montanhas entre a França e a Espanha, sem litoral.', 'Andorra sits high in the mountains between France and Spain, with no coast.'),
  },
];

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const QUESTION_TYPES: readonly GeographyQuestionType[] = [
  'continent',
  'ocean',
  'neighbor',
  'landlocked',
];

/**
 * Interleaves questions across all 4 types (continent, ocean, neighbor, landlocked)
 * so every 10-question streak run alternates formats naturally without repeating.
 */
function buildBalancedOrder(pool: readonly GeographyQuestion[]): GeographyQuestion[] {
  const buckets: Record<GeographyQuestionType, GeographyQuestion[]> = {
    continent: [],
    ocean: [],
    neighbor: [],
    landlocked: [],
  };
  for (const q of pool) {
    buckets[q.type].push(q);
  }
  const typeOrder = shuffleArray(QUESTION_TYPES);
  for (const type of typeOrder) {
    buckets[type] = shuffleArray(buckets[type]);
  }
  const result: GeographyQuestion[] = [];
  let added = true;
  while (added) {
    added = false;
    for (const type of typeOrder) {
      const next = buckets[type].pop();
      if (next) {
        result.push(next);
        added = true;
      }
    }
  }
  return result;
}

/**
 * Draws a shuffled, type-balanced batch of non-repeating Geography Quiz questions.
 * Resets the used-ID cycle only after all 112 unique questions have been served.
 */
export function drawGeographyQuizBatch(
  usedIds: readonly string[],
  count = 15
): { batch: GeographyQuestion[]; nextUsedIds: string[] } {
  const validIdSet = new Set(GEOGRAPHY_QUIZ_QUESTIONS.map((q) => q.id));
  const sanitizedUsed = Array.from(new Set(usedIds.filter((id) => validIdSet.has(id))));
  const usedSet = new Set(sanitizedUsed);
  const unused = buildBalancedOrder(GEOGRAPHY_QUIZ_QUESTIONS.filter((q) => !usedSet.has(q.id)));

  if (unused.length >= count) {
    const batch = unused.slice(0, count);
    const updatedUsed = [...sanitizedUsed, ...batch.map((q) => q.id)];
    const nextUsedIds = updatedUsed.length >= GEOGRAPHY_QUIZ_QUESTIONS.length ? [] : updatedUsed;
    return { batch, nextUsedIds };
  }

  const pickedIds = new Set(unused.map((q) => q.id));
  const freshPool = buildBalancedOrder(GEOGRAPHY_QUIZ_QUESTIONS.filter((q) => !pickedIds.has(q.id)));
  const needed = Math.max(0, count - unused.length);
  const overflow = freshPool.slice(0, needed);
  const batch = [...unused, ...overflow];
  const nextUsedIds = overflow.map((q) => q.id);
  return { batch, nextUsedIds };
}

/**
 * Builds and shuffles the 4 option buttons for a Geography question, guaranteeing
 * exactly 1 correct option and 3 incorrect options in a randomized order.
 */
export function buildShuffledGeographyOptions(question: GeographyQuestion): ShuffledGeographyOption[] {
  const raw: ShuffledGeographyOption[] = [
    { id: `${question.id}_correct`, label: question.correctOption, isCorrect: true },
    ...question.wrongOptions.map((opt, idx) => ({
      id: `${question.id}_wrong_${idx}`,
      label: opt,
      isCorrect: false,
    })),
  ];
  return shuffleArray(raw);
}

export function getGeographyText(text: BilingualText, language: Language): string {
  return language === 'pt-BR' ? text['pt-BR'] : text.en;
}
