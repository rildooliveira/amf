import {
  crescentSvg,
  fullUnionJack,
  hStripes,
  hWeightedStripes,
  hoistTriangle,
  nordicCross,
  shieldEmblem,
  starSvg,
  svgWrap,
  unionJackCanton,
  vStripes,
} from './flagSvgs';

export type ContinentId = 'americas' | 'europe' | 'asia' | 'africa' | 'oceania';

export interface ContinentOptionDef {
  id: ContinentId;
  labels: { pt: string; en: string };
}

export const CONTINENT_OPTIONS: readonly ContinentOptionDef[] = [
  { id: 'americas', labels: { pt: 'América', en: 'Americas' } },
  { id: 'europe', labels: { pt: 'Europa', en: 'Europe' } },
  { id: 'asia', labels: { pt: 'Ásia', en: 'Asia' } },
  { id: 'africa', labels: { pt: 'África', en: 'Africa' } },
  { id: 'oceania', labels: { pt: 'Oceania', en: 'Oceania' } },
];

export interface FlagQuizCountry {
  id: string;
  name: { pt: string; en: string };
  question: { pt: string; en: string };
  correctColors: { pt: string; en: string };
  wrongColors: { pt: string; en: string };
  flagSvg: string;
}

export interface CountryLocationQuestion {
  country: FlagQuizCountry;
  continent: ContinentId;
  question: { pt: string; en: string };
}

function q(
  ptPrep: 'do' | 'da' | 'de' | 'dos' | 'das',
  ptName: string,
  enName: string
): { pt: string; en: string } {
  return {
    pt: `Quais são as cores da bandeira ${ptPrep} ${ptName}?`,
    en: `What are the colors of the flag of ${enName}?`,
  };
}

/**
 * Complete offline 100-country dataset for Matheus Henrique Fernandes' Flag Colors Quiz:
 * Americas (20) + Europe (32) + Asia (24) + Africa (20) + Oceania (4) = 100 countries.
 * All flags are clean, self-contained 3:2 SVGs (zero external URLs/CDNs).
 */
export const FLAG_QUIZ_COUNTRIES: readonly FlagQuizCountry[] = [
  // ==================== AMÉRICAS (20) ====================
  {
    id: 'BR',
    name: { pt: 'Brasil', en: 'Brazil' },
    question: q('do', 'Brasil', 'Brazil'),
    correctColors: { pt: 'Verde, amarelo, azul e branco', en: 'Green, yellow, blue, and white' },
    wrongColors: { pt: 'Verde, vermelho e amarelo', en: 'Green, red, and yellow' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#009C3B"/><polygon points="45,7 81,30 45,53 9,30" fill="#FFDF00"/><circle cx="45" cy="30" r="14" fill="#002776"/><path d="M31.5 27.5 Q45 21.5 58.5 31.5" fill="none" stroke="#FFFFFF" stroke-width="3.2"/>`
    ),
  },
  {
    id: 'AR',
    name: { pt: 'Argentina', en: 'Argentina' },
    question: q('da', 'Argentina', 'Argentina'),
    correctColors: { pt: 'Azul-claro, branco e amarelo', en: 'Light blue, white, and yellow' },
    wrongColors: { pt: 'Azul, vermelho e branco', en: 'Blue, red, and white' },
    flagSvg: hStripes(
      ['#74ACDF', '#FFFFFF', '#74ACDF'],
      `<circle cx="45" cy="30" r="6.5" fill="#F6B40E" stroke="#C68400" stroke-width="1"/>`
    ),
  },
  {
    id: 'UY',
    name: { pt: 'Uruguai', en: 'Uruguay' },
    question: q('do', 'Uruguai', 'Uruguay'),
    correctColors: { pt: 'Azul, branco e amarelo', en: 'Blue, white, and yellow' },
    wrongColors: { pt: 'Azul, verde e branco', en: 'Blue, green, and white' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#FFFFFF"/><g fill="#0038A8"><rect y="6.6" width="90" height="6.6"/><rect y="20" width="90" height="6.6"/><rect y="33.3" width="90" height="6.6"/><rect y="46.6" width="90" height="6.6"/></g><rect width="30" height="30" fill="#FFFFFF"/><circle cx="15" cy="15" r="7" fill="#FCD116" stroke="#C89B00" stroke-width="1"/>`
    ),
  },
  {
    id: 'PY',
    name: { pt: 'Paraguai', en: 'Paraguay' },
    question: q('do', 'Paraguai', 'Paraguay'),
    correctColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    wrongColors: { pt: 'Verde, amarelo e azul', en: 'Green, yellow, and blue' },
    flagSvg: hStripes(
      ['#D52B1E', '#FFFFFF', '#0038A8'],
      `<circle cx="45" cy="30" r="6.5" fill="none" stroke="#006847" stroke-width="1.5"/>${starSvg(45, 30, 4.2, '#FCD116')}`
    ),
  },
  {
    id: 'CL',
    name: { pt: 'Chile', en: 'Chile' },
    question: q('do', 'Chile', 'Chile'),
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Azul, amarelo e vermelho', en: 'Blue, yellow, and red' },
    flagSvg: svgWrap(
      `<rect width="90" height="30" fill="#FFFFFF"/><rect y="30" width="90" height="30" fill="#D52B1E"/><rect width="30" height="30" fill="#0039A6"/>${starSvg(15, 15, 8.2, '#FFFFFF')}`
    ),
  },
  {
    id: 'BO',
    name: { pt: 'Bolívia', en: 'Bolivia' },
    question: q('da', 'Bolívia', 'Bolivia'),
    correctColors: { pt: 'Vermelho, amarelo e verde', en: 'Red, yellow, and green' },
    wrongColors: { pt: 'Azul, branco e verde', en: 'Blue, white, and green' },
    flagSvg: hStripes(
      ['#D52B1E', '#F9E300', '#007934'],
      shieldEmblem(45, 30, '#8B5A2B', '#D52B1E', `<circle cx="45" cy="29" r="2.2" fill="#F9E300"/>`)
    ),
  },
  {
    id: 'PE',
    name: { pt: 'Peru', en: 'Peru' },
    question: q('do', 'Peru', 'Peru'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: vStripes(['#D91023', '#FFFFFF', '#D91023']),
  },
  {
    id: 'EC',
    name: { pt: 'Equador', en: 'Ecuador' },
    question: q('do', 'Equador', 'Ecuador'),
    correctColors: { pt: 'Amarelo, azul e vermelho', en: 'Yellow, blue, and red' },
    wrongColors: { pt: 'Amarelo, verde e vermelho', en: 'Yellow, green, and red' },
    flagSvg: hWeightedStripes(
      [
        ['#FFD100', 2],
        ['#0033A0', 1],
        ['#EF3340', 1],
      ],
      shieldEmblem(45, 30, '#74ACDF', '#D4AF37', `<circle cx="45" cy="28" r="2" fill="#FFD100"/>`)
    ),
  },
  {
    id: 'CO',
    name: { pt: 'Colômbia', en: 'Colombia' },
    question: q('da', 'Colômbia', 'Colombia'),
    correctColors: { pt: 'Amarelo, azul e vermelho', en: 'Yellow, blue, and red' },
    wrongColors: { pt: 'Verde, amarelo e azul', en: 'Green, yellow, and blue' },
    flagSvg: hWeightedStripes([
      ['#FCD116', 2],
      ['#003893', 1],
      ['#CE1126', 1],
    ]),
  },
  {
    id: 'VE',
    name: { pt: 'Venezuela', en: 'Venezuela' },
    question: q('da', 'Venezuela', 'Venezuela'),
    correctColors: { pt: 'Amarelo, azul, vermelho e branco', en: 'Yellow, blue, red, and white' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: hStripes(
      ['#FFCC00', '#00247D', '#CF142B'],
      `<g fill="#FFFFFF"><circle cx="31" cy="34" r="1.7"/><circle cx="35" cy="29.5" r="1.7"/><circle cx="40" cy="26.5" r="1.7"/><circle cx="45" cy="25.5" r="1.7"/><circle cx="50" cy="26.5" r="1.7"/><circle cx="55" cy="29.5" r="1.7"/><circle cx="59" cy="34" r="1.7"/></g>`
    ),
  },
  {
    id: 'US',
    name: { pt: 'Estados Unidos', en: 'the United States' },
    question: q('dos', 'Estados Unidos', 'the United States'),
    correctColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    wrongColors: { pt: 'Azul, amarelo e branco', en: 'Blue, yellow, and white' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#FFFFFF"/><g fill="#B22234"><rect y="0" width="90" height="4.6"/><rect y="9.2" width="90" height="4.6"/><rect y="18.4" width="90" height="4.6"/><rect y="27.6" width="90" height="4.6"/><rect y="36.8" width="90" height="4.6"/><rect y="46" width="90" height="4.6"/><rect y="55.2" width="90" height="4.8"/></g><rect width="38" height="32.2" fill="#3C3B6E"/><g fill="#FFFFFF"><circle cx="7" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="23" cy="6" r="1.4"/><circle cx="31" cy="6" r="1.4"/><circle cx="11" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/><circle cx="27" cy="12" r="1.4"/><circle cx="7" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/><circle cx="23" cy="18" r="1.4"/><circle cx="31" cy="18" r="1.4"/><circle cx="11" cy="24" r="1.4"/><circle cx="19" cy="24" r="1.4"/><circle cx="27" cy="24" r="1.4"/></g>`
    ),
  },
  {
    id: 'CA',
    name: { pt: 'Canadá', en: 'Canada' },
    question: q('do', 'Canadá', 'Canada'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Vermelho, azul e branco', en: 'Red, blue, and white' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#FFFFFF"/><rect width="22.5" height="60" fill="#D80621"/><rect x="67.5" width="22.5" height="60" fill="#D80621"/><polygon points="45,12 48,22 55,19 52,27 59,29 53,34 55,38 47,37 47,46 43,46 43,37 35,38 37,34 31,29 38,27 35,19 42,22" fill="#D80621"/>`
    ),
  },
  {
    id: 'MX',
    name: { pt: 'México', en: 'Mexico' },
    question: q('do', 'México', 'Mexico'),
    correctColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    wrongColors: { pt: 'Amarelo, azul e vermelho', en: 'Yellow, blue, and red' },
    flagSvg: vStripes(
      ['#006847', '#FFFFFF', '#CE1126'],
      `<circle cx="45" cy="30" r="6.8" fill="#8B5A2B"/><path d="M39 34 Q45 39 51 34" fill="none" stroke="#006847" stroke-width="2"/>`
    ),
  },
  {
    id: 'CU',
    name: { pt: 'Cuba', en: 'Cuba' },
    question: q('de', 'Cuba', 'Cuba'),
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: hoistTriangle(['#002A8F', '#FFFFFF', '#002A8F', '#FFFFFF', '#002A8F'], '#CF142B', starSvg(14, 30, 7.5, '#FFFFFF'), 40),
  },
  {
    id: 'JM',
    name: { pt: 'Jamaica', en: 'Jamaica' },
    question: q('da', 'Jamaica', 'Jamaica'),
    correctColors: { pt: 'Verde, amarelo e preto', en: 'Green, yellow, and black' },
    wrongColors: { pt: 'Verde, vermelho e azul', en: 'Green, red, and blue' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#009B3A"/><polygon points="0,0 45,30 0,60" fill="#111111"/><polygon points="90,0 45,30 90,60" fill="#111111"/><path d="M0,0 L90,60 M90,0 L0,60" stroke="#FED100" stroke-width="9.5"/>`
    ),
  },
  {
    id: 'CR',
    name: { pt: 'Costa Rica', en: 'Costa Rica' },
    question: q('da', 'Costa Rica', 'Costa Rica'),
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Azul, amarelo e verde', en: 'Blue, yellow, and green' },
    flagSvg: hWeightedStripes([
      ['#002B7F', 1],
      ['#FFFFFF', 1],
      ['#CE1126', 2],
      ['#FFFFFF', 1],
      ['#002B7F', 1],
    ]),
  },
  {
    id: 'PA',
    name: { pt: 'Panamá', en: 'Panama' },
    question: q('do', 'Panamá', 'Panama'),
    correctColors: { pt: 'Branco, azul e vermelho', en: 'White, blue, and red' },
    wrongColors: { pt: 'Branco, verde e amarelo', en: 'White, green, and yellow' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#FFFFFF"/><rect x="45" width="45" height="30" fill="#D21034"/><rect y="30" width="45" height="30" fill="#005293"/>${starSvg(22.5, 15, 7, '#005293')}${starSvg(67.5, 45, 7, '#D21034')}`
    ),
  },
  {
    id: 'GT',
    name: { pt: 'Guatemala', en: 'Guatemala' },
    question: q('da', 'Guatemala', 'Guatemala'),
    correctColors: { pt: 'Azul-claro e branco', en: 'Light blue and white' },
    wrongColors: { pt: 'Verde, branco e amarelo', en: 'Green, white, and yellow' },
    flagSvg: vStripes(
      ['#4997D0', '#FFFFFF', '#4997D0'],
      `<circle cx="45" cy="30" r="7" fill="none" stroke="#2E7D32" stroke-width="2"/><circle cx="45" cy="30" r="3" fill="#D4AF37"/>`
    ),
  },
  {
    id: 'DO',
    name: { pt: 'República Dominicana', en: 'the Dominican Republic' },
    question: q('da', 'República Dominicana', 'the Dominican Republic'),
    correctColors: { pt: 'Azul, vermelho e branco', en: 'Blue, red, and white' },
    wrongColors: { pt: 'Verde, branco e laranja', en: 'Green, white, and orange' },
    flagSvg: svgWrap(
      `<rect width="45" height="30" fill="#002D62"/><rect x="45" width="45" height="30" fill="#CE1126"/><rect y="30" width="45" height="30" fill="#CE1126"/><rect x="45" y="30" width="45" height="30" fill="#002D62"/><rect x="39" width="12" height="60" fill="#FFFFFF"/><rect y="24" width="90" height="12" fill="#FFFFFF"/><circle cx="45" cy="30" r="4.5" fill="#006847" stroke="#D4AF37" stroke-width="1"/>`
    ),
  },
  {
    id: 'HN',
    name: { pt: 'Honduras', en: 'Honduras' },
    question: q('de', 'Honduras', 'Honduras'),
    correctColors: { pt: 'Azul-turquesa e branco', en: 'Turquoise blue and white' },
    wrongColors: { pt: 'Azul, amarelo e vermelho', en: 'Blue, yellow, and red' },
    flagSvg: hStripes(
      ['#00BCE4', '#FFFFFF', '#00BCE4'],
      `${starSvg(35, 25, 2.5, '#00BCE4')}${starSvg(35, 35, 2.5, '#00BCE4')}${starSvg(45, 30, 2.5, '#00BCE4')}${starSvg(55, 25, 2.5, '#00BCE4')}${starSvg(55, 35, 2.5, '#00BCE4')}`
    ),
  },

  // ==================== EUROPA (32) ====================
  {
    id: 'PT',
    name: { pt: 'Portugal', en: 'Portugal' },
    question: q('de', 'Portugal', 'Portugal'),
    correctColors: { pt: 'Verde, vermelho e amarelo', en: 'Green, red, and yellow' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: svgWrap(
      `<rect width="36" height="60" fill="#006600"/><rect x="36" width="54" height="60" fill="#FF0000"/><circle cx="36" cy="30" r="11" fill="#FFCC00" stroke="#CC9900" stroke-width="1.2"/>${shieldEmblem(36, 30, '#D52B1E', '#FFFFFF')}`
    ),
  },
  {
    id: 'ES',
    name: { pt: 'Espanha', en: 'Spain' },
    question: q('da', 'Espanha', 'Spain'),
    correctColors: { pt: 'Vermelho e amarelo', en: 'Red and yellow' },
    wrongColors: { pt: 'Vermelho, azul e branco', en: 'Red, blue, and white' },
    flagSvg: hWeightedStripes(
      [
        ['#AA151B', 1],
        ['#F1BF00', 2],
        ['#AA151B', 1],
      ],
      shieldEmblem(26, 30, '#AA151B', '#8C6D1F')
    ),
  },
  {
    id: 'FR',
    name: { pt: 'França', en: 'France' },
    question: q('da', 'França', 'France'),
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: vStripes(['#002395', '#FFFFFF', '#ED2939']),
  },
  {
    id: 'IT',
    name: { pt: 'Itália', en: 'Italy' },
    question: q('da', 'Itália', 'Italy'),
    correctColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    wrongColors: { pt: 'Verde, amarelo e azul', en: 'Green, yellow, and blue' },
    flagSvg: vStripes(['#009246', '#FFFFFF', '#CE2B37']),
  },
  {
    id: 'DE',
    name: { pt: 'Alemanha', en: 'Germany' },
    question: q('da', 'Alemanha', 'Germany'),
    correctColors: { pt: 'Preto, vermelho e amarelo', en: 'Black, red, and yellow' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: hStripes(['#111111', '#DD0000', '#FFCE00']),
  },
  {
    id: 'GB',
    name: { pt: 'Reino Unido', en: 'the United Kingdom' },
    question: q('do', 'Reino Unido', 'the United Kingdom'),
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Verde, branco e laranja', en: 'Green, white, and orange' },
    flagSvg: fullUnionJack(),
  },
  {
    id: 'IE',
    name: { pt: 'Irlanda', en: 'Ireland' },
    question: q('da', 'Irlanda', 'Ireland'),
    correctColors: { pt: 'Verde, branco e laranja', en: 'Green, white, and orange' },
    wrongColors: { pt: 'Verde, branco e azul', en: 'Green, white, and blue' },
    flagSvg: vStripes(['#169B62', '#FFFFFF', '#FF883E']),
  },
  {
    id: 'NL',
    name: { pt: 'Holanda', en: 'the Netherlands' },
    question: q('da', 'Holanda', 'the Netherlands'),
    correctColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    wrongColors: { pt: 'Preto, amarelo e vermelho', en: 'Black, yellow, and red' },
    flagSvg: hStripes(['#AE1C28', '#FFFFFF', '#21468B']),
  },
  {
    id: 'BE',
    name: { pt: 'Bélgica', en: 'Belgium' },
    question: q('da', 'Bélgica', 'Belgium'),
    correctColors: { pt: 'Preto, amarelo e vermelho', en: 'Black, yellow, and red' },
    wrongColors: { pt: 'Azul, amarelo e verde', en: 'Blue, yellow, and green' },
    flagSvg: vStripes(['#111111', '#FAE042', '#ED2939']),
  },
  {
    id: 'LU',
    name: { pt: 'Luxemburgo', en: 'Luxembourg' },
    question: q('de', 'Luxemburgo', 'Luxembourg'),
    correctColors: { pt: 'Vermelho, branco e azul-claro', en: 'Red, white, and light blue' },
    wrongColors: { pt: 'Verde, amarelo e preto', en: 'Green, yellow, and black' },
    flagSvg: hStripes(['#ED2939', '#FFFFFF', '#00A1DE']),
  },
  {
    id: 'CH',
    name: { pt: 'Suíça', en: 'Switzerland' },
    question: q('da', 'Suíça', 'Switzerland'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Azul e branco', en: 'Blue and white' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#D52B1E"/><rect x="39" y="13" width="12" height="34" fill="#FFFFFF"/><rect x="28" y="24" width="34" height="12" fill="#FFFFFF"/>`
    ),
  },
  {
    id: 'AT',
    name: { pt: 'Áustria', en: 'Austria' },
    question: q('da', 'Áustria', 'Austria'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Vermelho, amarelo e preto', en: 'Red, yellow, and black' },
    flagSvg: hStripes(['#ED2939', '#FFFFFF', '#ED2939']),
  },
  {
    id: 'PL',
    name: { pt: 'Polônia', en: 'Poland' },
    question: q('da', 'Polônia', 'Poland'),
    correctColors: { pt: 'Branco e vermelho', en: 'White and red' },
    wrongColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    flagSvg: hStripes(['#FFFFFF', '#DC143C']),
  },
  {
    id: 'CZ',
    name: { pt: 'República Tcheca', en: 'the Czech Republic' },
    question: q('da', 'República Tcheca', 'the Czech Republic'),
    correctColors: { pt: 'Branco, vermelho e azul', en: 'White, red, and blue' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: hoistTriangle(['#FFFFFF', '#D7141A'], '#11457E', '', 42),
  },
  {
    id: 'SK',
    name: { pt: 'Eslováquia', en: 'Slovakia' },
    question: q('da', 'Eslováquia', 'Slovakia'),
    correctColors: { pt: 'Branco, azul e vermelho', en: 'White, blue, and red' },
    wrongColors: { pt: 'Amarelo, azul e verde', en: 'Yellow, blue, and green' },
    flagSvg: hStripes(
      ['#FFFFFF', '#0B4EA2', '#EE1C25'],
      shieldEmblem(27, 30, '#EE1C25', '#FFFFFF', `<rect x="26" y="25" width="2" height="9" fill="#FFFFFF"/><rect x="23.5" y="27" width="7" height="1.6" fill="#FFFFFF"/><rect x="23" y="29.8" width="8" height="1.6" fill="#FFFFFF"/>`)
    ),
  },
  {
    id: 'HU',
    name: { pt: 'Hungria', en: 'Hungary' },
    question: q('da', 'Hungria', 'Hungary'),
    correctColors: { pt: 'Vermelho, branco e verde', en: 'Red, white, and green' },
    wrongColors: { pt: 'Azul, amarelo e vermelho', en: 'Blue, yellow, and red' },
    flagSvg: hStripes(['#CE2939', '#FFFFFF', '#477050']),
  },
  {
    id: 'RO',
    name: { pt: 'Romênia', en: 'Romania' },
    question: q('da', 'Romênia', 'Romania'),
    correctColors: { pt: 'Azul, amarelo e vermelho', en: 'Blue, yellow, and red' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: vStripes(['#002B7F', '#FCD116', '#CE1126']),
  },
  {
    id: 'BG',
    name: { pt: 'Bulgária', en: 'Bulgaria' },
    question: q('da', 'Bulgária', 'Bulgaria'),
    correctColors: { pt: 'Branco, verde e vermelho', en: 'White, green, and red' },
    wrongColors: { pt: 'Azul, branco e amarelo', en: 'Blue, white, and yellow' },
    flagSvg: hStripes(['#FFFFFF', '#00966E', '#D62612']),
  },
  {
    id: 'GR',
    name: { pt: 'Grécia', en: 'Greece' },
    question: q('da', 'Grécia', 'Greece'),
    correctColors: { pt: 'Azul e branco', en: 'Blue and white' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#0D5EAF"/><g fill="#FFFFFF"><rect y="6.6" width="90" height="6.6"/><rect y="20" width="90" height="6.6"/><rect y="33.3" width="90" height="6.6"/><rect y="46.6" width="90" height="6.6"/></g><rect width="33" height="33.3" fill="#0D5EAF"/><rect x="13" width="7" height="33.3" fill="#FFFFFF"/><rect y="13" width="33" height="7" fill="#FFFFFF"/>`
    ),
  },
  {
    id: 'UA',
    name: { pt: 'Ucrânia', en: 'Ukraine' },
    question: q('da', 'Ucrânia', 'Ukraine'),
    correctColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    wrongColors: { pt: 'Branco e vermelho', en: 'White and red' },
    flagSvg: hStripes(['#0057B7', '#FFD700']),
  },
  {
    id: 'SE',
    name: { pt: 'Suécia', en: 'Sweden' },
    question: q('da', 'Suécia', 'Sweden'),
    correctColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    wrongColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    flagSvg: nordicCross('#006AA7', '#FECC00'),
  },
  {
    id: 'NO',
    name: { pt: 'Noruega', en: 'Norway' },
    question: q('da', 'Noruega', 'Norway'),
    correctColors: { pt: 'Vermelho, azul e branco', en: 'Red, blue, and white' },
    wrongColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    flagSvg: nordicCross('#BA0C2F', '#FFFFFF', '#00205B'),
  },
  {
    id: 'DK',
    name: { pt: 'Dinamarca', en: 'Denmark' },
    question: q('da', 'Dinamarca', 'Denmark'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    flagSvg: nordicCross('#C60C30', '#FFFFFF'),
  },
  {
    id: 'FI',
    name: { pt: 'Finlândia', en: 'Finland' },
    question: q('da', 'Finlândia', 'Finland'),
    correctColors: { pt: 'Branco e azul', en: 'White and blue' },
    wrongColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    flagSvg: nordicCross('#FFFFFF', '#003580'),
  },
  {
    id: 'IS',
    name: { pt: 'Islândia', en: 'Iceland' },
    question: q('da', 'Islândia', 'Iceland'),
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Verde, branco e amarelo', en: 'Green, white, and yellow' },
    flagSvg: nordicCross('#02529C', '#FFFFFF', '#DC1E35'),
  },
  {
    id: 'EE',
    name: { pt: 'Estônia', en: 'Estonia' },
    question: q('da', 'Estônia', 'Estonia'),
    correctColors: { pt: 'Azul, preto e branco', en: 'Blue, black, and white' },
    wrongColors: { pt: 'Vermelho, branco e verde', en: 'Red, white, and green' },
    flagSvg: hStripes(['#0072CE', '#111111', '#FFFFFF']),
  },
  {
    id: 'LV',
    name: { pt: 'Letônia', en: 'Latvia' },
    question: q('da', 'Letônia', 'Latvia'),
    correctColors: { pt: 'Vermelho-escuro e branco', en: 'Dark red and white' },
    wrongColors: { pt: 'Azul, preto e branco', en: 'Blue, black, and white' },
    flagSvg: hWeightedStripes([
      ['#9E3039', 2],
      ['#FFFFFF', 1],
      ['#9E3039', 2],
    ]),
  },
  {
    id: 'LT',
    name: { pt: 'Lituânia', en: 'Lithuania' },
    question: q('da', 'Lituânia', 'Lithuania'),
    correctColors: { pt: 'Amarelo, verde e vermelho', en: 'Yellow, green, and red' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: hStripes(['#FDB913', '#006A44', '#C1272D']),
  },
  {
    id: 'HR',
    name: { pt: 'Croácia', en: 'Croatia' },
    question: q('da', 'Croácia', 'Croatia'),
    correctColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    wrongColors: { pt: 'Verde, amarelo e azul', en: 'Green, yellow, and blue' },
    flagSvg: hStripes(
      ['#FF0000', '#FFFFFF', '#171796'],
      `<rect x="39" y="22" width="12" height="14" fill="#FFFFFF" stroke="#FF0000" stroke-width="1"/><rect x="39" y="22" width="4" height="4.5" fill="#FF0000"/><rect x="47" y="22" width="4" height="4.5" fill="#FF0000"/><rect x="43" y="26.5" width="4" height="4.5" fill="#FF0000"/><rect x="39" y="31" width="4" height="5" fill="#FF0000"/><rect x="47" y="31" width="4" height="5" fill="#FF0000"/>`
    ),
  },
  {
    id: 'RS',
    name: { pt: 'Sérvia', en: 'Serbia' },
    question: q('da', 'Sérvia', 'Serbia'),
    correctColors: { pt: 'Vermelho, azul e branco', en: 'Red, blue, and white' },
    wrongColors: { pt: 'Preto, vermelho e amarelo', en: 'Black, red, and yellow' },
    flagSvg: hStripes(
      ['#C6363C', '#0C4076', '#FFFFFF'],
      shieldEmblem(31, 30, '#C6363C', '#F4C430', `<circle cx="31" cy="29" r="2.2" fill="#FFFFFF"/>`)
    ),
  },
  {
    id: 'SI',
    name: { pt: 'Eslovênia', en: 'Slovenia' },
    question: q('da', 'Eslovênia', 'Slovenia'),
    correctColors: { pt: 'Branco, azul e vermelho', en: 'White, blue, and red' },
    wrongColors: { pt: 'Verde, amarelo e preto', en: 'Green, yellow, and black' },
    flagSvg: hStripes(
      ['#FFFFFF', '#005DA4', '#ED1C24'],
      shieldEmblem(24, 21, '#005DA4', '#ED1C24', `<polygon points="19,24 24,18 29,24" fill="#FFFFFF"/>`)
    ),
  },
  {
    id: 'RU',
    name: { pt: 'Rússia', en: 'Russia' },
    question: q('da', 'Rússia', 'Russia'),
    correctColors: { pt: 'Branco, azul e vermelho', en: 'White, blue, and red' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: hStripes(['#FFFFFF', '#0039A6', '#D52B1E']),
  },

  // ==================== ÁSIA (24) ====================
  {
    id: 'JP',
    name: { pt: 'Japão', en: 'Japan' },
    question: q('do', 'Japão', 'Japan'),
    correctColors: { pt: 'Branco e vermelho', en: 'White and red' },
    wrongColors: { pt: 'Branco, azul e vermelho', en: 'White, blue, and red' },
    flagSvg: svgWrap(`<rect width="90" height="60" fill="#FFFFFF"/><circle cx="45" cy="30" r="16" fill="#BC002D"/>`),
  },
  {
    id: 'KR',
    name: { pt: 'Coreia do Sul', en: 'South Korea' },
    question: q('da', 'Coreia do Sul', 'South Korea'),
    correctColors: { pt: 'Branco, vermelho, azul e preto', en: 'White, red, blue, and black' },
    wrongColors: { pt: 'Branco, verde e amarelo', en: 'White, green, and yellow' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#FFFFFF"/><circle cx="45" cy="30" r="13" fill="#0047A0"/><path d="M32 30 A13 13 0 0 1 58 30 A6.5 6.5 0 0 1 45 30 A6.5 6.5 0 0 0 32 30 Z" fill="#CD2E3A"/><g stroke="#111111" stroke-width="2.4"><line x1="16" y1="13" x2="26" y2="21"/><line x1="19" y1="10" x2="29" y2="18"/><line x1="64" y1="18" x2="74" y2="10"/><line x1="61" y1="21" x2="71" y2="13"/><line x1="16" y1="47" x2="26" y2="39"/><line x1="19" y1="50" x2="29" y2="42"/><line x1="64" y1="42" x2="74" y2="50"/><line x1="61" y1="39" x2="71" y2="47"/></g>`
    ),
  },
  {
    id: 'CN',
    name: { pt: 'China', en: 'China' },
    question: q('da', 'China', 'China'),
    correctColors: { pt: 'Vermelho e amarelo', en: 'Red and yellow' },
    wrongColors: { pt: 'Vermelho, branco e preto', en: 'Red, white, and black' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#DE2910"/>${starSvg(15, 17, 8.5, '#FFDE00')}<circle cx="29" cy="9" r="2.2" fill="#FFDE00"/><circle cx="33" cy="15" r="2.2" fill="#FFDE00"/><circle cx="33" cy="23" r="2.2" fill="#FFDE00"/><circle cx="29" cy="29" r="2.2" fill="#FFDE00"/>`
    ),
  },
  {
    id: 'IN',
    name: { pt: 'Índia', en: 'India' },
    question: q('da', 'Índia', 'India'),
    correctColors: { pt: 'Laranja, branco, verde e azul', en: 'Orange, white, green, and blue' },
    wrongColors: { pt: 'Vermelho, amarelo e verde', en: 'Red, yellow, and green' },
    flagSvg: hStripes(
      ['#FF9933', '#FFFFFF', '#138808'],
      `<circle cx="45" cy="30" r="7" fill="none" stroke="#000080" stroke-width="1.6"/><circle cx="45" cy="30" r="1.5" fill="#000080"/>`
    ),
  },
  {
    id: 'PK',
    name: { pt: 'Paquistão', en: 'Pakistan' },
    question: q('do', 'Paquistão', 'Pakistan'),
    correctColors: { pt: 'Verde e branco', en: 'Green and white' },
    wrongColors: { pt: 'Verde, amarelo e vermelho', en: 'Green, yellow, and red' },
    flagSvg: svgWrap(
      `<rect width="23" height="60" fill="#FFFFFF"/><rect x="23" width="67" height="60" fill="#01411C"/>${crescentSvg(54, 30, 12, '#FFFFFF', '#01411C', 4.5)}${starSvg(63, 24, 4.2, '#FFFFFF')}`
    ),
  },
  {
    id: 'BD',
    name: { pt: 'Bangladesh', en: 'Bangladesh' },
    question: q('de', 'Bangladesh', 'Bangladesh'),
    correctColors: { pt: 'Verde e vermelho', en: 'Green and red' },
    wrongColors: { pt: 'Branco e vermelho', en: 'White and red' },
    flagSvg: svgWrap(`<rect width="90" height="60" fill="#006A4E"/><circle cx="40" cy="30" r="15" fill="#F42A41"/>`),
  },
  {
    id: 'TH',
    name: { pt: 'Tailândia', en: 'Thailand' },
    question: q('da', 'Tailândia', 'Thailand'),
    correctColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    wrongColors: { pt: 'Amarelo, azul e verde', en: 'Yellow, blue, and green' },
    flagSvg: hWeightedStripes([
      ['#A51931', 1],
      ['#F4F5F8', 1],
      ['#2D2A4A', 2],
      ['#F4F5F8', 1],
      ['#A51931', 1],
    ]),
  },
  {
    id: 'VN',
    name: { pt: 'Vietnã', en: 'Vietnam' },
    question: q('do', 'Vietnã', 'Vietnam'),
    correctColors: { pt: 'Vermelho e amarelo', en: 'Red and yellow' },
    wrongColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    flagSvg: svgWrap(`<rect width="90" height="60" fill="#DA251D"/>${starSvg(45, 30, 15, '#FFFF00')}`),
  },
  {
    id: 'ID',
    name: { pt: 'Indonésia', en: 'Indonesia' },
    question: q('da', 'Indonésia', 'Indonesia'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Verde e branco', en: 'Green and white' },
    flagSvg: hStripes(['#CE1126', '#FFFFFF']),
  },
  {
    id: 'PH',
    name: { pt: 'Filipinas', en: 'the Philippines' },
    question: q('das', 'Filipinas', 'the Philippines'),
    correctColors: { pt: 'Azul, vermelho, branco e amarelo', en: 'Blue, red, white, and yellow' },
    wrongColors: { pt: 'Verde, branco e amarelo', en: 'Green, white, and yellow' },
    flagSvg: hoistTriangle(
      ['#0038A8', '#CE1126'],
      '#FFFFFF',
      `<circle cx="15" cy="30" r="6" fill="#FCD116"/>${starSvg(6, 9, 2.5, '#FCD116')}${starSvg(6, 51, 2.5, '#FCD116')}${starSvg(31, 30, 2.5, '#FCD116')}`,
      39
    ),
  },
  {
    id: 'MY',
    name: { pt: 'Malásia', en: 'Malaysia' },
    question: q('da', 'Malásia', 'Malaysia'),
    correctColors: { pt: 'Vermelho, branco, azul e amarelo', en: 'Red, white, blue, and yellow' },
    wrongColors: { pt: 'Verde, branco e preto', en: 'Green, white, and black' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#FFFFFF"/><g fill="#CC0001"><rect y="0" width="90" height="5"/><rect y="10" width="90" height="5"/><rect y="20" width="90" height="5"/><rect y="30" width="90" height="5"/><rect y="40" width="90" height="5"/><rect y="50" width="90" height="5"/></g><rect width="42" height="30" fill="#010066"/>${crescentSvg(17, 15, 9, '#FFCC00', '#010066', 3.4)}${starSvg(27, 15, 5.5, '#FFCC00')}`
    ),
  },
  {
    id: 'SG',
    name: { pt: 'Singapura', en: 'Singapore' },
    question: q('de', 'Singapura', 'Singapore'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Azul, amarelo e vermelho', en: 'Blue, yellow, and red' },
    flagSvg: hStripes(
      ['#EF3340', '#FFFFFF'],
      `${crescentSvg(18, 15, 9, '#FFFFFF', '#EF3340', 3.8)}<g fill="#FFFFFF"><circle cx="29" cy="10" r="1.7"/><circle cx="34" cy="14" r="1.7"/><circle cx="32" cy="20" r="1.7"/><circle cx="26" cy="20" r="1.7"/><circle cx="24" cy="14" r="1.7"/></g>`
    ),
  },
  {
    id: 'NP',
    name: { pt: 'Nepal', en: 'Nepal' },
    question: q('do', 'Nepal', 'Nepal'),
    correctColors: { pt: 'Vermelho, azul e branco', en: 'Red, blue, and white' },
    wrongColors: { pt: 'Amarelo, verde e branco', en: 'Yellow, green, and white' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#18202B"/><polygon points="18,4 70,29 36,29 72,56 18,56" fill="#DC143C" stroke="#003893" stroke-width="3.2"/>${crescentSvg(31, 21, 5, '#FFFFFF', '#DC143C', 0)}<circle cx="33" cy="43" r="6" fill="#FFFFFF"/>`
    ),
  },
  {
    id: 'LK',
    name: { pt: 'Sri Lanka', en: 'Sri Lanka' },
    question: q('do', 'Sri Lanka', 'Sri Lanka'),
    correctColors: { pt: 'Amarelo, bordô, verde e laranja', en: 'Yellow, maroon, green, and orange' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#FFBE29"/><rect x="5" y="5" width="12" height="50" fill="#00534E"/><rect x="17" y="5" width="12" height="50" fill="#EB7400"/><rect x="33" y="5" width="52" height="50" fill="#8D153A"/><circle cx="59" cy="30" r="12" fill="#FFBE29"/>`
    ),
  },
  {
    id: 'TR',
    name: { pt: 'Turquia', en: 'Turkey' },
    question: q('da', 'Turquia', 'Turkey'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#E30A17"/>${crescentSvg(38, 30, 14, '#FFFFFF', '#E30A17', 4.6)}${starSvg(56, 30, 6.5, '#FFFFFF')}`
    ),
  },
  {
    id: 'IL',
    name: { pt: 'Israel', en: 'Israel' },
    question: q('de', 'Israel', 'Israel'),
    correctColors: { pt: 'Branco e azul', en: 'White and blue' },
    wrongColors: { pt: 'Branco, verde e vermelho', en: 'White, green, and red' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#FFFFFF"/><rect y="6" width="90" height="7" fill="#0038B8"/><rect y="47" width="90" height="7" fill="#0038B8"/><polygon points="45,19 55,36 35,36" fill="none" stroke="#0038B8" stroke-width="2.2"/><polygon points="45,41 55,24 35,24" fill="none" stroke="#0038B8" stroke-width="2.2"/>`
    ),
  },
  {
    id: 'JO',
    name: { pt: 'Jordânia', en: 'Jordan' },
    question: q('da', 'Jordânia', 'Jordan'),
    correctColors: { pt: 'Preto, branco, verde e vermelho', en: 'Black, white, green, and red' },
    wrongColors: { pt: 'Azul, amarelo e vermelho', en: 'Blue, yellow, and red' },
    flagSvg: hoistTriangle(['#111111', '#FFFFFF', '#007A3D'], '#CE1126', starSvg(14, 30, 4.5, '#FFFFFF'), 39),
  },
  {
    id: 'SA',
    name: { pt: 'Arábia Saudita', en: 'Saudi Arabia' },
    question: q('da', 'Arábia Saudita', 'Saudi Arabia'),
    correctColors: { pt: 'Verde e branco', en: 'Green and white' },
    wrongColors: { pt: 'Verde, vermelho e preto', en: 'Green, red, and black' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#006C35"/><rect x="20" y="21" width="50" height="4" rx="2" fill="#FFFFFF"/><rect x="26" y="28" width="38" height="3.2" rx="1.5" fill="#FFFFFF"/><rect x="22" y="38" width="46" height="3" rx="1.5" fill="#FFFFFF"/><rect x="64" y="35.5" width="3" height="8" fill="#FFFFFF"/>`
    ),
  },
  {
    id: 'AE',
    name: { pt: 'Emirados Árabes Unidos', en: 'the United Arab Emirates' },
    question: q('dos', 'Emirados Árabes Unidos', 'the United Arab Emirates'),
    correctColors: { pt: 'Vermelho, verde, branco e preto', en: 'Red, green, white, and black' },
    wrongColors: { pt: 'Azul, branco e amarelo', en: 'Blue, white, and yellow' },
    flagSvg: svgWrap(
      `<rect width="90" height="20" fill="#00732F"/><rect y="20" width="90" height="20" fill="#FFFFFF"/><rect y="40" width="90" height="20" fill="#111111"/><rect width="23" height="60" fill="#FF0000"/>`
    ),
  },
  {
    id: 'QA',
    name: { pt: 'Catar', en: 'Qatar' },
    question: q('do', 'Catar', 'Qatar'),
    correctColors: { pt: 'Bordô e branco', en: 'Maroon and white' },
    wrongColors: { pt: 'Verde e branco', en: 'Green and white' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#8D1B3D"/><polygon points="0,0 24,0 32,5 24,10 32,15 24,20 32,25 24,30 32,35 24,40 32,45 24,50 32,55 24,60 0,60" fill="#FFFFFF"/>`
    ),
  },
  {
    id: 'IR',
    name: { pt: 'Irã', en: 'Iran' },
    question: q('do', 'Irã', 'Iran'),
    correctColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    wrongColors: { pt: 'Preto, branco e azul', en: 'Black, white, and blue' },
    flagSvg: hStripes(
      ['#239F40', '#FFFFFF', '#DA0000'],
      `<circle cx="45" cy="30" r="6" fill="none" stroke="#DA0000" stroke-width="2"/><rect x="44" y="24" width="2" height="12" fill="#DA0000"/>`
    ),
  },
  {
    id: 'IQ',
    name: { pt: 'Iraque', en: 'Iraq' },
    question: q('do', 'Iraque', 'Iraq'),
    correctColors: { pt: 'Vermelho, branco, preto e verde', en: 'Red, white, black, and green' },
    wrongColors: { pt: 'Azul, amarelo e branco', en: 'Blue, yellow, and white' },
    flagSvg: hStripes(
      ['#CE1126', '#FFFFFF', '#111111'],
      `<rect x="27" y="27" width="36" height="6" rx="2" fill="#007A3D"/>`
    ),
  },
  {
    id: 'KZ',
    name: { pt: 'Cazaquistão', en: 'Kazakhstan' },
    question: q('do', 'Cazaquistão', 'Kazakhstan'),
    correctColors: { pt: 'Azul-claro e amarelo', en: 'Light blue and yellow' },
    wrongColors: { pt: 'Vermelho, branco e verde', en: 'Red, white, and green' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#00AFCA"/><rect x="6" y="6" width="5" height="48" fill="#FEC50C"/><circle cx="48" cy="27" r="9" fill="#FEC50C"/><path d="M32 39 Q48 48 64 39" fill="none" stroke="#FEC50C" stroke-width="3.2"/>`
    ),
  },
  {
    id: 'MN',
    name: { pt: 'Mongólia', en: 'Mongolia' },
    question: q('da', 'Mongólia', 'Mongolia'),
    correctColors: { pt: 'Vermelho, azul e amarelo', en: 'Red, blue, and yellow' },
    wrongColors: { pt: 'Verde, branco e preto', en: 'Green, white, and black' },
    flagSvg: vStripes(
      ['#C4272F', '#015197', '#C4272F'],
      `<circle cx="15" cy="23" r="4" fill="#F9CF02"/><rect x="11" y="30" width="8" height="12" fill="#F9CF02"/>`
    ),
  },

  // ==================== ÁFRICA (20) ====================
  {
    id: 'ZA',
    name: { pt: 'África do Sul', en: 'South Africa' },
    question: q('da', 'África do Sul', 'South Africa'),
    correctColors: {
      pt: 'Verde, amarelo, preto, branco, vermelho e azul',
      en: 'Green, yellow, black, white, red, and blue',
    },
    wrongColors: {
      pt: 'Apenas verde, branco e vermelho',
      en: 'Only green, white, and red',
    },
    flagSvg: svgWrap(
      `<rect width="90" height="30" fill="#E03C31"/><rect y="30" width="90" height="30" fill="#001489"/><polygon points="0,0 38,24 90,24 90,36 38,36 0,60" fill="#FFFFFF"/><polygon points="0,4 36,26 90,26 90,34 36,34 0,56" fill="#007749"/><polygon points="0,10 26,30 0,50" fill="#FFB81C"/><polygon points="0,15 19,30 0,45" fill="#111111"/>`
    ),
  },
  {
    id: 'EG',
    name: { pt: 'Egito', en: 'Egypt' },
    question: q('do', 'Egito', 'Egypt'),
    correctColors: { pt: 'Vermelho, branco, preto e dourado', en: 'Red, white, black, and gold' },
    wrongColors: { pt: 'Verde, branco e azul', en: 'Green, white, and blue' },
    flagSvg: hStripes(
      ['#CE1126', '#FFFFFF', '#111111'],
      `<polygon points="45,23 50,31 48,36 42,36 40,31" fill="#C09300"/>`
    ),
  },
  {
    id: 'MA',
    name: { pt: 'Marrocos', en: 'Morocco' },
    question: q('do', 'Marrocos', 'Morocco'),
    correctColors: { pt: 'Vermelho e verde', en: 'Red and green' },
    wrongColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#C1272D"/><polygon points="45,16 49,28 62,28 51,35 55,47 45,39 35,47 39,35 28,28 41,28" fill="none" stroke="#006233" stroke-width="2.4"/>`
    ),
  },
  {
    id: 'DZ',
    name: { pt: 'Argélia', en: 'Algeria' },
    question: q('da', 'Argélia', 'Algeria'),
    correctColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: svgWrap(
      `<rect width="45" height="60" fill="#006233"/><rect x="45" width="45" height="60" fill="#FFFFFF"/>${crescentSvg(45, 30, 12, '#D21034', '#FFFFFF', 4.2)}<rect x="33" y="18" width="12" height="24" fill="#006233" opacity="0"/>${starSvg(51, 30, 4.5, '#D21034')}`
    ),
  },
  {
    id: 'TN',
    name: { pt: 'Tunísia', en: 'Tunisia' },
    question: q('da', 'Tunísia', 'Tunisia'),
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Verde, branco e amarelo', en: 'Green, white, and yellow' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#E70013"/><circle cx="45" cy="30" r="14" fill="#FFFFFF"/>${crescentSvg(44, 30, 9.5, '#E70013', '#FFFFFF', 3.2)}${starSvg(49, 30, 4.2, '#E70013')}`
    ),
  },
  {
    id: 'NG',
    name: { pt: 'Nigéria', en: 'Nigeria' },
    question: q('da', 'Nigéria', 'Nigeria'),
    correctColors: { pt: 'Verde e branco', en: 'Green and white' },
    wrongColors: { pt: 'Verde, amarelo e vermelho', en: 'Green, yellow, and red' },
    flagSvg: vStripes(['#008751', '#FFFFFF', '#008751']),
  },
  {
    id: 'GH',
    name: { pt: 'Gana', en: 'Ghana' },
    question: q('de', 'Gana', 'Ghana'),
    correctColors: { pt: 'Vermelho, amarelo, verde e preto', en: 'Red, yellow, green, and black' },
    wrongColors: { pt: 'Azul, branco e verde', en: 'Blue, white, and green' },
    flagSvg: hStripes(['#CE1126', '#FCD116', '#006B3F'], starSvg(45, 30, 7.5, '#111111')),
  },
  {
    id: 'SN',
    name: { pt: 'Senegal', en: 'Senegal' },
    question: q('do', 'Senegal', 'Senegal'),
    correctColors: { pt: 'Verde, amarelo e vermelho', en: 'Green, yellow, and red' },
    wrongColors: { pt: 'Azul, amarelo e preto', en: 'Blue, yellow, and black' },
    flagSvg: vStripes(['#00853F', '#FDEF42', '#E31B23'], starSvg(45, 30, 7.5, '#00853F')),
  },
  {
    id: 'CI',
    name: { pt: 'Costa do Marfim', en: 'Ivory Coast' },
    question: q('da', 'Costa do Marfim', 'Ivory Coast'),
    correctColors: { pt: 'Laranja, branco e verde', en: 'Orange, white, and green' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: vStripes(['#F77F00', '#FFFFFF', '#009E60']),
  },
  {
    id: 'CM',
    name: { pt: 'Camarões', en: 'Cameroon' },
    question: q('de', 'Camarões', 'Cameroon'),
    correctColors: { pt: 'Verde, vermelho e amarelo', en: 'Green, red, and yellow' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: vStripes(['#007A5E', '#CE1126', '#FCD116'], starSvg(45, 30, 7.5, '#FCD116')),
  },
  {
    id: 'KE',
    name: { pt: 'Quênia', en: 'Kenya' },
    question: q('do', 'Quênia', 'Kenya'),
    correctColors: { pt: 'Preto, vermelho, verde e branco', en: 'Black, red, green, and white' },
    wrongColors: { pt: 'Azul, amarelo e branco', en: 'Blue, yellow, and white' },
    flagSvg: hWeightedStripes(
      [
        ['#111111', 6],
        ['#FFFFFF', 1],
        ['#BB0000', 6],
        ['#FFFFFF', 1],
        ['#006600', 6],
      ],
      `<ellipse cx="45" cy="30" rx="7" ry="13" fill="#BB0000" stroke="#FFFFFF" stroke-width="1.4"/><ellipse cx="45" cy="30" rx="2.5" ry="6" fill="#111111"/>`
    ),
  },
  {
    id: 'ET',
    name: { pt: 'Etiópia', en: 'Ethiopia' },
    question: q('da', 'Etiópia', 'Ethiopia'),
    correctColors: { pt: 'Verde, amarelo, vermelho e azul', en: 'Green, yellow, red, and blue' },
    wrongColors: { pt: 'Preto, branco e vermelho', en: 'Black, white, and red' },
    flagSvg: hStripes(
      ['#078930', '#FCDD09', '#DA121A'],
      `<circle cx="45" cy="30" r="10.5" fill="#0F47AF"/>${starSvg(45, 30, 7, '#FCDD09')}`
    ),
  },
  {
    id: 'TZ',
    name: { pt: 'Tanzânia', en: 'Tanzania' },
    question: q('da', 'Tanzânia', 'Tanzania'),
    correctColors: { pt: 'Verde, amarelo, preto e azul', en: 'Green, yellow, black, and blue' },
    wrongColors: { pt: 'Vermelho, branco e verde', en: 'Red, white, and green' },
    flagSvg: svgWrap(
      `<polygon points="0,0 90,0 0,60" fill="#1EB53A"/><polygon points="90,0 90,60 0,60" fill="#00A3DD"/><path d="M0,60 L90,0" stroke="#FCD116" stroke-width="18"/><path d="M0,60 L90,0" stroke="#111111" stroke-width="12"/>`
    ),
  },
  {
    id: 'UG',
    name: { pt: 'Uganda', en: 'Uganda' },
    question: q('de', 'Uganda', 'Uganda'),
    correctColors: { pt: 'Preto, amarelo, vermelho e branco', en: 'Black, yellow, red, and white' },
    wrongColors: { pt: 'Verde, azul e branco', en: 'Green, blue, and white' },
    flagSvg: hStripes(
      ['#111111', '#FCDC04', '#D90000', '#111111', '#FCDC04', '#D90000'],
      `<circle cx="45" cy="30" r="9.5" fill="#FFFFFF"/><circle cx="45" cy="28" r="3.2" fill="#D90000"/><rect x="43.5" y="30" width="3" height="6" fill="#111111"/>`
    ),
  },
  {
    id: 'AO',
    name: { pt: 'Angola', en: 'Angola' },
    question: q('de', 'Angola', 'Angola'),
    correctColors: { pt: 'Vermelho, preto e amarelo', en: 'Red, black, and yellow' },
    wrongColors: { pt: 'Verde, amarelo e azul', en: 'Green, yellow, and blue' },
    flagSvg: hStripes(
      ['#CC092F', '#111111'],
      `<path d="M46 18 A12 12 0 1 1 36 39" fill="none" stroke="#FFCB00" stroke-width="3.2"/>${starSvg(44, 28, 4.5, '#FFCB00')}`
    ),
  },
  {
    id: 'MZ',
    name: { pt: 'Moçambique', en: 'Mozambique' },
    question: q('de', 'Moçambique', 'Mozambique'),
    correctColors: { pt: 'Verde, preto, amarelo, branco e vermelho', en: 'Green, black, yellow, white, and red' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: svgWrap(
      `<rect width="90" height="19" fill="#007168"/><rect y="19" width="90" height="2" fill="#FFFFFF"/><rect y="21" width="90" height="18" fill="#111111"/><rect y="39" width="90" height="2" fill="#FFFFFF"/><rect y="41" width="90" height="19" fill="#FCE100"/><polygon points="0,0 36,30 0,60" fill="#D21034"/>${starSvg(13, 30, 7, '#FCE100')}`
    ),
  },
  {
    id: 'CV',
    name: { pt: 'Cabo Verde', en: 'Cape Verde' },
    question: q('de', 'Cabo Verde', 'Cape Verde'),
    correctColors: { pt: 'Azul, branco, vermelho e amarelo', en: 'Blue, white, red, and yellow' },
    wrongColors: { pt: 'Verde, amarelo e preto', en: 'Green, yellow, and black' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#003893"/><rect y="34" width="90" height="10" fill="#FFFFFF"/><rect y="37" width="90" height="4" fill="#CF2027"/><circle cx="33" cy="39" r="11" fill="none" stroke="#F7D116" stroke-width="2" stroke-dasharray="2.4 4.5"/>`
    ),
  },
  {
    id: 'GW',
    name: { pt: 'Guiné-Bissau', en: 'Guinea-Bissau' },
    question: q('da', 'Guiné-Bissau', 'Guinea-Bissau'),
    correctColors: { pt: 'Vermelho, amarelo, verde e preto', en: 'Red, yellow, green, and black' },
    wrongColors: { pt: 'Azul, branco e verde', en: 'Blue, white, and green' },
    flagSvg: svgWrap(
      `<rect x="30" width="60" height="30" fill="#FCD116"/><rect x="30" y="30" width="60" height="30" fill="#009E49"/><rect width="30" height="60" fill="#CE1126"/>${starSvg(15, 30, 8, '#111111')}`
    ),
  },
  {
    id: 'MG',
    name: { pt: 'Madagascar', en: 'Madagascar' },
    question: q('de', 'Madagascar', 'Madagascar'),
    correctColors: { pt: 'Branco, vermelho e verde', en: 'White, red, and green' },
    wrongColors: { pt: 'Amarelo, azul e vermelho', en: 'Yellow, blue, and red' },
    flagSvg: svgWrap(
      `<rect width="30" height="60" fill="#FFFFFF"/><rect x="30" width="60" height="30" fill="#FC3D32"/><rect x="30" y="30" width="60" height="30" fill="#007E3A"/>`
    ),
  },
  {
    id: 'ZW',
    name: { pt: 'Zimbábue', en: 'Zimbabwe' },
    question: q('do', 'Zimbábue', 'Zimbabwe'),
    correctColors: { pt: 'Verde, amarelo, vermelho, preto e branco', en: 'Green, yellow, red, black, and white' },
    wrongColors: { pt: 'Azul, branco e laranja', en: 'Blue, white, and orange' },
    flagSvg: hoistTriangle(
      ['#006400', '#FFD200', '#D40000', '#111111', '#D40000', '#FFD200', '#006400'],
      '#FFFFFF',
      `${starSvg(13, 30, 7.5, '#D40000')}<circle cx="13" cy="30" r="3" fill="#FFD200"/>`,
      34
    ),
  },

  // ==================== OCEANIA (4) ====================
  {
    id: 'AU',
    name: { pt: 'Austrália', en: 'Australia' },
    question: q('da', 'Austrália', 'Australia'),
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Verde, amarelo e preto', en: 'Green, yellow, and black' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#00008B"/>${unionJackCanton(42, 28)}<g fill="#FFFFFF"><circle cx="21" cy="44" r="4.2"/><circle cx="67" cy="14" r="2.6"/><circle cx="58" cy="28" r="2.4"/><circle cx="76" cy="26" r="2.4"/><circle cx="67" cy="45" r="2.8"/><circle cx="72" cy="35" r="1.6"/></g>`
    ),
  },
  {
    id: 'NZ',
    name: { pt: 'Nova Zelândia', en: 'New Zealand' },
    question: q('da', 'Nova Zelândia', 'New Zealand'),
    correctColors: { pt: 'Azul, vermelho e branco', en: 'Blue, red, and white' },
    wrongColors: { pt: 'Verde, branco e amarelo', en: 'Green, white, and yellow' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#00247D"/>${unionJackCanton(42, 28)}${starSvg(67, 14, 3.8, '#CC142B')}${starSvg(58, 28, 3.4, '#CC142B')}${starSvg(76, 26, 3.4, '#CC142B')}${starSvg(67, 46, 4.2, '#CC142B')}`
    ),
  },
  {
    id: 'FJ',
    name: { pt: 'Fiji', en: 'Fiji' },
    question: q('de', 'Fiji', 'Fiji'),
    correctColors: { pt: 'Azul-claro, azul-escuro, vermelho e branco', en: 'Light blue, dark blue, red, and white' },
    wrongColors: { pt: 'Verde, amarelo e preto', en: 'Green, yellow, and black' },
    flagSvg: svgWrap(
      `<rect width="90" height="60" fill="#68BFE5"/>${unionJackCanton(42, 28)}${shieldEmblem(68, 34, '#FFFFFF', '#CE1126', `<rect x="67" y="27" width="2" height="14" fill="#CE1126"/><rect x="62" y="33" width="12" height="2" fill="#CE1126"/>`)}`
    ),
  },
  {
    id: 'PG',
    name: { pt: 'Papua-Nova Guiné', en: 'Papua New Guinea' },
    question: q('da', 'Papua-Nova Guiné', 'Papua New Guinea'),
    correctColors: { pt: 'Vermelho, preto, amarelo e branco', en: 'Red, black, yellow, and white' },
    wrongColors: { pt: 'Azul, verde e branco', en: 'Blue, green, and white' },
    flagSvg: svgWrap(
      `<polygon points="0,0 90,0 90,60" fill="#CE1126"/><polygon points="0,0 90,60 0,60" fill="#111111"/><polygon points="62,12 75,18 68,26 74,31 58,24" fill="#FCD116"/><g fill="#FFFFFF"><circle cx="22" cy="28" r="2.1"/><circle cx="15" cy="36" r="2.1"/><circle cx="28" cy="37" r="2.1"/><circle cx="22" cy="48" r="2.4"/><circle cx="26" cy="42" r="1.4"/></g>`
    ),
  },
];

export function shuffleItems<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Draws a unique batch of `count` countries (default 5) rotating across all 100 countries
 * using persisted `usedFlagIds`. When fewer than `count` unused countries remain, uses the
 * remaining unused ones first and then reshuffles all 100 countries (excluding those already
 * picked in this round) so the same 5-question round NEVER repeats a country.
 */
export function drawFlagQuizRound(
  usedFlagIds: readonly string[],
  count = 5
): { round: FlagQuizCountry[]; nextUsedFlagIds: string[] } {
  const validIdSet = new Set(FLAG_QUIZ_COUNTRIES.map((c) => c.id));
  const sanitizedUsed = Array.from(new Set(usedFlagIds.filter((id) => validIdSet.has(id))));
  const usedSet = new Set(sanitizedUsed);
  const unused = shuffleItems(FLAG_QUIZ_COUNTRIES.filter((c) => !usedSet.has(c.id)));

  if (unused.length >= count) {
    const round = unused.slice(0, count);
    const updatedUsed = [...sanitizedUsed, ...round.map((c) => c.id)];
    const nextUsedFlagIds = updatedUsed.length >= FLAG_QUIZ_COUNTRIES.length ? [] : updatedUsed;
    return { round, nextUsedFlagIds };
  }

  // Fewer than `count` unused countries remain: take all remaining unused first,
  // then start a fresh shuffled cycle excluding what we already picked for this match.
  const pickedIds = new Set(unused.map((c) => c.id));
  const freshPool = shuffleItems(FLAG_QUIZ_COUNTRIES.filter((c) => !pickedIds.has(c.id)));
  const needed = Math.max(0, count - unused.length);
  const overflow = freshPool.slice(0, needed);
  const round = [...unused, ...overflow];
  const nextUsedFlagIds = overflow.map((c) => c.id);
  return { round, nextUsedFlagIds };
}

/**
 * Exact continent assignment for all 100 countries in FLAG_QUIZ_COUNTRIES:
 * Indices 0..19 = Americas (20), 20..51 = Europe (32), 52..75 = Asia (24),
 * 76..95 = Africa (20), 96..99 = Oceania (4). Total = 100 countries.
 */
export function getCountryContinent(countryId: string): ContinentId {
  const idx = FLAG_QUIZ_COUNTRIES.findIndex((c) => c.id === countryId);
  if (idx >= 0 && idx < 20) return 'americas';
  if (idx >= 20 && idx < 52) return 'europe';
  if (idx >= 52 && idx < 76) return 'asia';
  if (idx >= 76 && idx < 96) return 'africa';
  return 'oceania';
}

export function getContinentLabel(continent: ContinentId, isPt: boolean): string {
  const found = CONTINENT_OPTIONS.find((o) => o.id === continent);
  return found ? (isPt ? found.labels.pt : found.labels.en) : continent;
}

/**
 * Generates natural bilingual "Which continent is [Country] in?" questions for all 100 countries,
 * deriving exact Portuguese article agreement ("fica o / fica a / fica / ficam os / ficam as")
 * from the country's existing flag question preposition.
 */
export function buildCountryLocationQuestion(country: FlagQuizCountry): CountryLocationQuestion {
  const continent = getCountryContinent(country.id);
  const qPt = country.question.pt;
  let ptPhrase = `fica ${country.name.pt}`;
  if (qPt.includes('bandeira dos ')) {
    ptPhrase = `ficam os ${country.name.pt}`;
  } else if (qPt.includes('bandeira das ')) {
    ptPhrase = `ficam as ${country.name.pt}`;
  } else if (qPt.includes('bandeira do ')) {
    ptPhrase = `fica o ${country.name.pt}`;
  } else if (qPt.includes('bandeira da ')) {
    ptPhrase = `fica a ${country.name.pt}`;
  }
  return {
    country,
    continent,
    question: {
      pt: `Em qual continente ${ptPhrase}?`,
      en: `Which continent is ${country.name.en} located in?`,
    },
  };
}

/** Complete 100-question Country Location Quiz catalog reusing all 100 countries */
export const COUNTRY_LOCATION_QUESTIONS: readonly CountryLocationQuestion[] =
  FLAG_QUIZ_COUNTRIES.map((c) => buildCountryLocationQuestion(c));

export function drawCountryLocationBatch(
  usedIds: readonly string[],
  count = 20
): { batch: CountryLocationQuestion[]; nextUsedIds: string[] } {
  const { round, nextUsedFlagIds } = drawFlagQuizRound(usedIds, count);
  return {
    batch: round.map((c) => buildCountryLocationQuestion(c)),
    nextUsedIds: nextUsedFlagIds,
  };
}


