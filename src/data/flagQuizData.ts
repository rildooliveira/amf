export interface FlagQuizCountry {
  id: string;
  name: { pt: string; en: string };
  question: { pt: string; en: string };
  correctColors: { pt: string; en: string };
  wrongColors: { pt: string; en: string };
  flagSvg: string;
}

function makeQuestion(ptName: string, enName: string): { pt: string; en: string } {
  return {
    pt: `Quais são as cores da bandeira de ${ptName}?`,
    en: `What are the colors of the flag of ${enName}?`,
  };
}

function makeQuestionBrazil(): { pt: string; en: string } {
  return {
    pt: 'Quais são as cores da bandeira do Brasil?',
    en: 'What are the colors of the flag of Brazil?',
  };
}

/**
 * Complete offline 30-country dataset for Matheus Henrique Fernandes' Flag Colors Quiz.
 * Every flag uses a crisp, self-contained 3:2 SVG (viewBox="0 0 90 60") with zero external assets.
 */
export const FLAG_QUIZ_COUNTRIES: readonly FlagQuizCountry[] = [
  {
    id: 'BR',
    name: { pt: 'Brasil', en: 'Brazil' },
    question: makeQuestionBrazil(),
    correctColors: { pt: 'Verde, amarelo, azul e branco', en: 'Green, yellow, blue, and white' },
    wrongColors: { pt: 'Verde, vermelho e amarelo', en: 'Green, red, and yellow' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#009C3B"/><polygon points="45,7 81,30 45,53 9,30" fill="#FFDF00"/><circle cx="45" cy="30" r="14" fill="#002776"/><path d="M31.5 27.5 Q45 21.5 58.5 31.5" fill="none" stroke="#FFFFFF" stroke-width="3.2"/></svg>`,
  },
  {
    id: 'PT',
    name: { pt: 'Portugal', en: 'Portugal' },
    question: makeQuestion('Portugal', 'Portugal'),
    correctColors: { pt: 'Verde, vermelho e amarelo', en: 'Green, red, and yellow' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="36" height="60" fill="#006600"/><rect x="36" width="54" height="60" fill="#FF0000"/><circle cx="36" cy="30" r="11" fill="#FFCC00" stroke="#CC9900" stroke-width="1.2"/><rect x="31" y="24" width="10" height="12" rx="3" fill="#D52B1E" stroke="#FFFFFF" stroke-width="1.5"/></svg>`,
  },
  {
    id: 'US',
    name: { pt: 'Estados Unidos', en: 'United States' },
    question: {
      pt: 'Quais são as cores da bandeira dos Estados Unidos?',
      en: 'What are the colors of the flag of the United States?',
    },
    correctColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    wrongColors: { pt: 'Azul, amarelo e branco', en: 'Blue, yellow, and white' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#FFFFFF"/><g fill="#B22234"><rect y="0" width="90" height="4.6"/><rect y="9.2" width="90" height="4.6"/><rect y="18.4" width="90" height="4.6"/><rect y="27.6" width="90" height="4.6"/><rect y="36.8" width="90" height="4.6"/><rect y="46" width="90" height="4.6"/><rect y="55.2" width="90" height="4.8"/></g><rect width="38" height="32.2" fill="#3C3B6E"/><g fill="#FFFFFF"><circle cx="7" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="23" cy="6" r="1.4"/><circle cx="31" cy="6" r="1.4"/><circle cx="11" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/><circle cx="27" cy="12" r="1.4"/><circle cx="7" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/><circle cx="23" cy="18" r="1.4"/><circle cx="31" cy="18" r="1.4"/><circle cx="11" cy="24" r="1.4"/><circle cx="19" cy="24" r="1.4"/><circle cx="27" cy="24" r="1.4"/></g></svg>`,
  },
  {
    id: 'CA',
    name: { pt: 'Canadá', en: 'Canada' },
    question: {
      pt: 'Quais são as cores da bandeira do Canadá?',
      en: 'What are the colors of the flag of Canada?',
    },
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Vermelho, azul e branco', en: 'Red, blue, and white' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#FFFFFF"/><rect width="22.5" height="60" fill="#D80621"/><rect x="67.5" width="22.5" height="60" fill="#D80621"/><polygon points="45,12 48,22 55,19 52,27 59,29 53,34 55,38 47,37 47,46 43,46 43,37 35,38 37,34 31,29 38,27 35,19 42,22" fill="#D80621"/></svg>`,
  },
  {
    id: 'MX',
    name: { pt: 'México', en: 'Mexico' },
    question: {
      pt: 'Quais são as cores da bandeira do México?',
      en: 'What are the colors of the flag of Mexico?',
    },
    correctColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    wrongColors: { pt: 'Amarelo, azul e vermelho', en: 'Yellow, blue, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="30" height="60" fill="#006847"/><rect x="30" width="30" height="60" fill="#FFFFFF"/><rect x="60" width="30" height="60" fill="#CE1126"/><circle cx="45" cy="30" r="7" fill="#8B5A2B"/><path d="M39 34 Q45 39 51 34" fill="none" stroke="#006847" stroke-width="2"/></svg>`,
  },
  {
    id: 'AR',
    name: { pt: 'Argentina', en: 'Argentina' },
    question: {
      pt: 'Quais são as cores da bandeira da Argentina?',
      en: 'What are the colors of the flag of Argentina?',
    },
    correctColors: { pt: 'Azul-claro, branco e amarelo', en: 'Light blue, white, and yellow' },
    wrongColors: { pt: 'Verde, branco e azul', en: 'Green, white, and blue' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="20" fill="#74ACDF"/><rect y="20" width="90" height="20" fill="#FFFFFF"/><rect y="40" width="90" height="20" fill="#74ACDF"/><circle cx="45" cy="30" r="6.5" fill="#F6B40E" stroke="#C68400" stroke-width="1"/></svg>`,
  },
  {
    id: 'CL',
    name: { pt: 'Chile', en: 'Chile' },
    question: {
      pt: 'Quais são as cores da bandeira do Chile?',
      en: 'What are the colors of the flag of Chile?',
    },
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Azul, amarelo e vermelho', en: 'Blue, yellow, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="30" fill="#FFFFFF"/><rect y="30" width="90" height="30" fill="#D52B1E"/><rect width="30" height="30" fill="#0039A6"/><polygon points="15,7 17.2,13 23.5,13 18.4,16.8 20.4,23 15,19.2 9.6,23 11.6,16.8 6.5,13 12.8,13" fill="#FFFFFF"/></svg>`,
  },
  {
    id: 'CO',
    name: { pt: 'Colômbia', en: 'Colombia' },
    question: {
      pt: 'Quais são as cores da bandeira da Colômbia?',
      en: 'What are the colors of the flag of Colombia?',
    },
    correctColors: { pt: 'Amarelo, azul e vermelho', en: 'Yellow, blue, and red' },
    wrongColors: { pt: 'Verde, amarelo e vermelho', en: 'Green, yellow, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="30" fill="#FCD116"/><rect y="30" width="90" height="15" fill="#003893"/><rect y="45" width="90" height="15" fill="#CE1126"/></svg>`,
  },
  {
    id: 'UY',
    name: { pt: 'Uruguai', en: 'Uruguay' },
    question: {
      pt: 'Quais são as cores da bandeira do Uruguai?',
      en: 'What are the colors of the flag of Uruguay?',
    },
    correctColors: { pt: 'Azul, branco e amarelo', en: 'Blue, white, and yellow' },
    wrongColors: { pt: 'Azul, verde e branco', en: 'Blue, green, and white' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#FFFFFF"/><g fill="#0038A8"><rect y="6.6" width="90" height="6.6"/><rect y="20" width="90" height="6.6"/><rect y="33.3" width="90" height="6.6"/><rect y="46.6" width="90" height="6.6"/></g><rect width="30" height="30" fill="#FFFFFF"/><circle cx="15" cy="15" r="7" fill="#FCD116" stroke="#C89B00" stroke-width="1"/></svg>`,
  },
  {
    id: 'JP',
    name: { pt: 'Japão', en: 'Japan' },
    question: {
      pt: 'Quais são as cores da bandeira do Japão?',
      en: 'What are the colors of the flag of Japan?',
    },
    correctColors: { pt: 'Branco e vermelho', en: 'White and red' },
    wrongColors: { pt: 'Branco, azul e vermelho', en: 'White, blue, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#FFFFFF"/><circle cx="45" cy="30" r="16" fill="#BC002D"/></svg>`,
  },
  {
    id: 'KR',
    name: { pt: 'Coreia do Sul', en: 'South Korea' },
    question: {
      pt: 'Quais são as cores da bandeira da Coreia do Sul?',
      en: 'What are the colors of the flag of South Korea?',
    },
    correctColors: { pt: 'Branco, vermelho, azul e preto', en: 'White, red, blue, and black' },
    wrongColors: { pt: 'Branco, verde e amarelo', en: 'White, green, and yellow' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#FFFFFF"/><circle cx="45" cy="30" r="13" fill="#0047A0"/><path d="M32 30 A13 13 0 0 1 58 30 A6.5 6.5 0 0 1 45 30 A6.5 6.5 0 0 0 32 30 Z" fill="#CD2E3A"/><g stroke="#111111" stroke-width="2.4"><line x1="16" y1="13" x2="26" y2="21"/><line x1="19" y1="10" x2="29" y2="18"/><line x1="64" y1="18" x2="74" y2="10"/><line x1="61" y1="21" x2="71" y2="13"/><line x1="16" y1="47" x2="26" y2="39"/><line x1="19" y1="50" x2="29" y2="42"/><line x1="64" y1="42" x2="74" y2="50"/><line x1="61" y1="39" x2="71" y2="47"/></g></svg>`,
  },
  {
    id: 'CN',
    name: { pt: 'China', en: 'China' },
    question: {
      pt: 'Quais são as cores da bandeira da China?',
      en: 'What are the colors of the flag of China?',
    },
    correctColors: { pt: 'Vermelho e amarelo', en: 'Red and yellow' },
    wrongColors: { pt: 'Vermelho, branco e preto', en: 'Red, white, and black' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#DE2910"/><polygon points="15,8 17.5,15 25,15 19,19.5 21.5,26.5 15,22 8.5,26.5 11,19.5 5,15 12.5,15" fill="#FFDE00"/><circle cx="29" cy="9" r="2.2" fill="#FFDE00"/><circle cx="33" cy="15" r="2.2" fill="#FFDE00"/><circle cx="33" cy="23" r="2.2" fill="#FFDE00"/><circle cx="29" cy="29" r="2.2" fill="#FFDE00"/></svg>`,
  },
  {
    id: 'IN',
    name: { pt: 'Índia', en: 'India' },
    question: {
      pt: 'Quais são as cores da bandeira da Índia?',
      en: 'What are the colors of the flag of India?',
    },
    correctColors: { pt: 'Laranja, branco, verde e azul', en: 'Orange, white, green, and blue' },
    wrongColors: { pt: 'Vermelho, amarelo e verde', en: 'Red, yellow, and green' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="20" fill="#FF9933"/><rect y="20" width="90" height="20" fill="#FFFFFF"/><rect y="40" width="90" height="20" fill="#138808"/><circle cx="45" cy="30" r="7" fill="none" stroke="#000080" stroke-width="1.6"/><circle cx="45" cy="30" r="1.5" fill="#000080"/></svg>`,
  },
  {
    id: 'FR',
    name: { pt: 'França', en: 'France' },
    question: {
      pt: 'Quais são as cores da bandeira da França?',
      en: 'What are the colors of the flag of France?',
    },
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="30" height="60" fill="#002395"/><rect x="30" width="30" height="60" fill="#FFFFFF"/><rect x="60" width="30" height="60" fill="#ED2939"/></svg>`,
  },
  {
    id: 'DE',
    name: { pt: 'Alemanha', en: 'Germany' },
    question: {
      pt: 'Quais são as cores da bandeira da Alemanha?',
      en: 'What are the colors of the flag of Germany?',
    },
    correctColors: { pt: 'Preto, vermelho e amarelo', en: 'Black, red, and yellow' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="20" fill="#111111"/><rect y="20" width="90" height="20" fill="#DD0000"/><rect y="40" width="90" height="20" fill="#FFCE00"/></svg>`,
  },
  {
    id: 'IT',
    name: { pt: 'Itália', en: 'Italy' },
    question: {
      pt: 'Quais são as cores da bandeira da Itália?',
      en: 'What are the colors of the flag of Italy?',
    },
    correctColors: { pt: 'Verde, branco e vermelho', en: 'Green, white, and red' },
    wrongColors: { pt: 'Verde, amarelo e azul', en: 'Green, yellow, and blue' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="30" height="60" fill="#009246"/><rect x="30" width="30" height="60" fill="#FFFFFF"/><rect x="60" width="30" height="60" fill="#CE2B37"/></svg>`,
  },
  {
    id: 'ES',
    name: { pt: 'Espanha', en: 'Spain' },
    question: {
      pt: 'Quais são as cores da bandeira da Espanha?',
      en: 'What are the colors of the flag of Spain?',
    },
    correctColors: { pt: 'Vermelho e amarelo', en: 'Red and yellow' },
    wrongColors: { pt: 'Vermelho, azul e branco', en: 'Red, blue, and white' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="15" fill="#AA151B"/><rect y="15" width="90" height="30" fill="#F1BF00"/><rect y="45" width="90" height="15" fill="#AA151B"/><rect x="20" y="22" width="10" height="14" rx="2" fill="#AA151B" stroke="#8C6D1F" stroke-width="1.2"/></svg>`,
  },
  {
    id: 'GB',
    name: { pt: 'Reino Unido', en: 'United Kingdom' },
    question: {
      pt: 'Quais são as cores da bandeira do Reino Unido?',
      en: 'What are the colors of the flag of the United Kingdom?',
    },
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Verde, branco e laranja', en: 'Green, white, and orange' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#012169"/><path d="M0,0 L90,60 M90,0 L0,60" stroke="#FFFFFF" stroke-width="11"/><path d="M0,0 L90,60 M90,0 L0,60" stroke="#C8102E" stroke-width="5"/><path d="M45,0 V60 M0,30 H90" stroke="#FFFFFF" stroke-width="16"/><path d="M45,0 V60 M0,30 H90" stroke="#C8102E" stroke-width="9"/></svg>`,
  },
  {
    id: 'NL',
    name: { pt: 'Holanda', en: 'Netherlands' },
    question: {
      pt: 'Quais são as cores da bandeira da Holanda?',
      en: 'What are the colors of the flag of the Netherlands?',
    },
    correctColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    wrongColors: { pt: 'Preto, amarelo e vermelho', en: 'Black, yellow, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="20" fill="#AE1C28"/><rect y="20" width="90" height="20" fill="#FFFFFF"/><rect y="40" width="90" height="20" fill="#21468B"/></svg>`,
  },
  {
    id: 'BE',
    name: { pt: 'Bélgica', en: 'Belgium' },
    question: {
      pt: 'Quais são as cores da bandeira da Bélgica?',
      en: 'What are the colors of the flag of Belgium?',
    },
    correctColors: { pt: 'Preto, amarelo e vermelho', en: 'Black, yellow, and red' },
    wrongColors: { pt: 'Azul, amarelo e verde', en: 'Blue, yellow, and green' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="30" height="60" fill="#111111"/><rect x="30" width="30" height="60" fill="#FAE042"/><rect x="60" width="30" height="60" fill="#ED2939"/></svg>`,
  },
  {
    id: 'CH',
    name: { pt: 'Suíça', en: 'Switzerland' },
    question: {
      pt: 'Quais são as cores da bandeira da Suíça?',
      en: 'What are the colors of the flag of Switzerland?',
    },
    correctColors: { pt: 'Vermelho e branco', en: 'Red and white' },
    wrongColors: { pt: 'Azul e branco', en: 'Blue and white' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#D52B1E"/><rect x="39" y="13" width="12" height="34" fill="#FFFFFF"/><rect x="28" y="24" width="34" height="12" fill="#FFFFFF"/></svg>`,
  },
  {
    id: 'SE',
    name: { pt: 'Suécia', en: 'Sweden' },
    question: {
      pt: 'Quais são as cores da bandeira da Suécia?',
      en: 'What are the colors of the flag of Sweden?',
    },
    correctColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    wrongColors: { pt: 'Vermelho, branco e azul', en: 'Red, white, and blue' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#006AA7"/><rect x="26" width="11" height="60" fill="#FECC00"/><rect y="24.5" width="90" height="11" fill="#FECC00"/></svg>`,
  },
  {
    id: 'NO',
    name: { pt: 'Noruega', en: 'Norway' },
    question: {
      pt: 'Quais são as cores da bandeira da Noruega?',
      en: 'What are the colors of the flag of Norway?',
    },
    correctColors: { pt: 'Vermelho, azul e branco', en: 'Red, blue, and white' },
    wrongColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#BA0C2F"/><rect x="24" width="14" height="60" fill="#FFFFFF"/><rect y="23" width="90" height="14" fill="#FFFFFF"/><rect x="27.5" width="7" height="60" fill="#00205B"/><rect y="26.5" width="90" height="7" fill="#00205B"/></svg>`,
  },
  {
    id: 'IE',
    name: { pt: 'Irlanda', en: 'Ireland' },
    question: {
      pt: 'Quais são as cores da bandeira da Irlanda?',
      en: 'What are the colors of the flag of Ireland?',
    },
    correctColors: { pt: 'Verde, branco e laranja', en: 'Green, white, and orange' },
    wrongColors: { pt: 'Verde, branco e azul', en: 'Green, white, and blue' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="30" height="60" fill="#169B62"/><rect x="30" width="30" height="60" fill="#FFFFFF"/><rect x="60" width="30" height="60" fill="#FF883E"/></svg>`,
  },
  {
    id: 'PL',
    name: { pt: 'Polônia', en: 'Poland' },
    question: {
      pt: 'Quais são as cores da bandeira da Polônia?',
      en: 'What are the colors of the flag of Poland?',
    },
    correctColors: { pt: 'Branco e vermelho', en: 'White and red' },
    wrongColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="30" fill="#FFFFFF"/><rect y="30" width="90" height="30" fill="#DC143C"/></svg>`,
  },
  {
    id: 'UA',
    name: { pt: 'Ucrânia', en: 'Ukraine' },
    question: {
      pt: 'Quais são as cores da bandeira da Ucrânia?',
      en: 'What are the colors of the flag of Ukraine?',
    },
    correctColors: { pt: 'Azul e amarelo', en: 'Blue and yellow' },
    wrongColors: { pt: 'Branco e vermelho', en: 'White and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="30" fill="#0057B7"/><rect y="30" width="90" height="30" fill="#FFD700"/></svg>`,
  },
  {
    id: 'GR',
    name: { pt: 'Grécia', en: 'Greece' },
    question: {
      pt: 'Quais são as cores da bandeira da Grécia?',
      en: 'What are the colors of the flag of Greece?',
    },
    correctColors: { pt: 'Azul e branco', en: 'Blue and white' },
    wrongColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#0D5EAF"/><g fill="#FFFFFF"><rect y="6.6" width="90" height="6.6"/><rect y="20" width="90" height="6.6"/><rect y="33.3" width="90" height="6.6"/><rect y="46.6" width="90" height="6.6"/></g><rect width="33" height="33.3" fill="#0D5EAF"/><rect x="13" width="7" height="33.3" fill="#FFFFFF"/><rect y="13" width="33" height="7" fill="#FFFFFF"/></svg>`,
  },
  {
    id: 'EG',
    name: { pt: 'Egito', en: 'Egypt' },
    question: {
      pt: 'Quais são as cores da bandeira do Egito?',
      en: 'What are the colors of the flag of Egypt?',
    },
    correctColors: { pt: 'Vermelho, branco, preto e dourado', en: 'Red, white, black, and gold' },
    wrongColors: { pt: 'Verde, branco e azul', en: 'Green, white, and blue' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="20" fill="#CE1126"/><rect y="20" width="90" height="20" fill="#FFFFFF"/><rect y="40" width="90" height="20" fill="#111111"/><polygon points="45,23 50,31 48,36 42,36 40,31" fill="#C09300"/></svg>`,
  },
  {
    id: 'ZA',
    name: { pt: 'África do Sul', en: 'South Africa' },
    question: {
      pt: 'Quais são as cores da bandeira da África do Sul?',
      en: 'What are the colors of the flag of South Africa?',
    },
    correctColors: {
      pt: 'Verde, amarelo, preto, branco, vermelho e azul',
      en: 'Green, yellow, black, white, red, and blue',
    },
    wrongColors: {
      pt: 'Apenas verde, branco e vermelho',
      en: 'Only green, white, and red',
    },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="30" fill="#E03C31"/><rect y="30" width="90" height="30" fill="#001489"/><polygon points="0,0 38,24 90,24 90,36 38,36 0,60" fill="#FFFFFF"/><polygon points="0,4 36,26 90,26 90,34 36,34 0,56" fill="#007749"/><polygon points="0,10 26,30 0,50" fill="#FFB81C"/><polygon points="0,15 19,30 0,45" fill="#111111"/></svg>`,
  },
  {
    id: 'AU',
    name: { pt: 'Austrália', en: 'Australia' },
    question: {
      pt: 'Quais são as cores da bandeira da Austrália?',
      en: 'What are the colors of the flag of Australia?',
    },
    correctColors: { pt: 'Azul, branco e vermelho', en: 'Blue, white, and red' },
    wrongColors: { pt: 'Verde, amarelo e preto', en: 'Green, yellow, and black' },
    flagSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60"><rect width="90" height="60" fill="#00008B"/><rect width="42" height="28" fill="#012169"/><path d="M0,0 L42,28 M42,0 L0,28" stroke="#FFFFFF" stroke-width="5"/><path d="M0,0 L42,28 M42,0 L0,28" stroke="#C8102E" stroke-width="2.4"/><path d="M21,0 V28 M0,14 H42" stroke="#FFFFFF" stroke-width="7"/><path d="M21,0 V28 M0,14 H42" stroke="#C8102E" stroke-width="4"/><g fill="#FFFFFF"><circle cx="21" cy="44" r="4.2"/><circle cx="67" cy="14" r="2.6"/><circle cx="58" cy="28" r="2.4"/><circle cx="76" cy="26" r="2.4"/><circle cx="67" cy="45" r="2.8"/><circle cx="72" cy="35" r="1.6"/></g></svg>`,
  },
];
