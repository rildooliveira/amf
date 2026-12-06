import type { GenderId } from './characterCreator';
import type { Language } from './game/config';

export const MAX_PLAYER_NAME_LENGTH = 16;

export const DEFAULT_PLAYER_NAMES: Record<Language, string> = {
  'pt-BR': 'Aventureiro',
  en: 'Adventurer',
};

export interface PlayerIdentityContext {
  name: string;
  gender: GenderId;
  language: Language;
}

export function getDefaultPlayerName(language: Language): string {
  return DEFAULT_PLAYER_NAMES[language];
}

export function isDefaultPlayerName(name: string): boolean {
  const trimmed = name.trim();
  return (
    trimmed.length === 0 ||
    trimmed === DEFAULT_PLAYER_NAMES['pt-BR'] ||
    trimmed === DEFAULT_PLAYER_NAMES.en
  );
}

/**
 * Sanitizes a user-provided protagonist name: collapses leading whitespace,
 * strips control characters, and clamps to MAX_PLAYER_NAME_LENGTH (16).
 */
export function sanitizePlayerName(raw: string): string {
  const cleaned = raw.replace(/[\r\n\t\u0000-\u001F\u007F]/g, '').replace(/\s{2,}/g, ' ');
  return cleaned.slice(0, MAX_PLAYER_NAME_LENGTH);
}

export function resolveDisplayName(name: string, language: Language): string {
  const trimmed = sanitizePlayerName(name).trim();
  return trimmed.length > 0 ? trimmed : getDefaultPlayerName(language);
}

type TokenMap = Record<string, string>;

const PT_BR_TOKENS: Record<GenderId, TokenMap> = {
  male: {
    pron: 'ele',
    Pron: 'Ele',
    obj: 'ele',
    poss: 'seu',
    art: 'o',
    Art: 'O',
    welcome: 'bem-vindo',
    Welcome: 'Bem-vindo',
    heir: 'herdeiro',
    Heir: 'Herdeiro',
    commissioner: 'comissário',
    Commissioner: 'Comissário',
    rookie: 'novato',
    Rookie: 'Novato',
    dear: 'meu querido',
    Dear: 'Meu querido',
    spouseTitle: 'marido',
    SpouseTitle: 'Marido',
    farmer: 'fazendeiro',
    neighbor: 'vizinho',
    tired: 'cansado',
    thanks: 'obrigado',
    Thanks: 'Obrigado',
    taxpayer: 'novo contribuinte',
    inArt: 'ao',
    ofArt: 'do',
    toHimHer: 'sufocá-lo',
  },
  female: {
    pron: 'ela',
    Pron: 'Ela',
    obj: 'ela',
    poss: 'sua',
    art: 'a',
    Art: 'A',
    welcome: 'bem-vinda',
    Welcome: 'Bem-vinda',
    heir: 'herdeira',
    Heir: 'Herdeira',
    commissioner: 'comissária',
    Commissioner: 'Comissária',
    rookie: 'novata',
    Rookie: 'Novata',
    dear: 'minha querida',
    Dear: 'Minha querida',
    spouseTitle: 'esposa',
    SpouseTitle: 'Esposa',
    farmer: 'fazendeira',
    neighbor: 'vizinha',
    tired: 'cansada',
    thanks: 'obrigada',
    Thanks: 'Obrigada',
    taxpayer: 'nova contribuinte',
    inArt: 'à',
    ofArt: 'da',
    toHimHer: 'sufocá-la',
  },
  other: {
    pron: 'elu',
    Pron: 'Elu',
    obj: 'elu',
    poss: 'seu',
    art: 'ê',
    Art: 'Ê',
    welcome: 'boas-vindas',
    Welcome: 'Boas-vindas',
    heir: 'pessoa herdeira',
    Heir: 'Pessoa herdeira',
    commissioner: 'comissárie',
    Commissioner: 'Comissárie',
    rookie: 'recém-chegade',
    Rookie: 'Recém-chegade',
    dear: 'meu bem',
    Dear: 'Meu bem',
    spouseTitle: 'cônjuge',
    SpouseTitle: 'Cônjuge',
    farmer: 'fazendeire',
    neighbor: 'vizinhe',
    tired: 'cansade',
    thanks: 'obrigade',
    Thanks: 'Obrigade',
    taxpayer: 'nove contribuinte',
    inArt: 'a',
    ofArt: 'de',
    toHimHer: 'sufocar',
  },
};

const EN_TOKENS: Record<GenderId, TokenMap> = {
  male: {
    pron: 'he',
    Pron: 'He',
    obj: 'him',
    poss: 'his',
    art: 'the',
    Art: 'The',
    welcome: 'welcome',
    Welcome: 'Welcome',
    heir: 'heir',
    Heir: 'Heir',
    commissioner: 'Commissioner',
    Commissioner: 'Commissioner',
    rookie: 'rookie',
    Rookie: 'Rookie',
    dear: 'my dear',
    Dear: 'My dear',
    spouseTitle: 'husband',
    SpouseTitle: 'Husband',
    farmer: 'farmer',
    neighbor: 'neighbor',
    tired: 'tired',
    thanks: 'thank you',
    Thanks: 'Thank you',
  },
  female: {
    pron: 'she',
    Pron: 'She',
    obj: 'her',
    poss: 'her',
    art: 'the',
    Art: 'The',
    welcome: 'welcome',
    Welcome: 'Welcome',
    heir: 'heiress',
    Heir: 'Heiress',
    commissioner: 'Commissioner',
    Commissioner: 'Commissioner',
    rookie: 'rookie',
    Rookie: 'Rookie',
    dear: 'my dear',
    Dear: 'My dear',
    spouseTitle: 'wife',
    SpouseTitle: 'Wife',
    farmer: 'farmer',
    neighbor: 'neighbor',
    tired: 'tired',
    thanks: 'thank you',
    Thanks: 'Thank you',
  },
  other: {
    pron: 'they',
    Pron: 'They',
    obj: 'them',
    poss: 'their',
    art: 'the',
    Art: 'The',
    welcome: 'welcome',
    Welcome: 'Welcome',
    heir: 'heir',
    Heir: 'Heir',
    commissioner: 'Commissioner',
    Commissioner: 'Commissioner',
    rookie: 'newcomer',
    Rookie: 'Newcomer',
    dear: 'my dear',
    Dear: 'My dear',
    spouseTitle: 'spouse',
    SpouseTitle: 'Spouse',
    farmer: 'farmer',
    neighbor: 'neighbor',
    tired: 'tired',
    thanks: 'thank you',
    Thanks: 'Thank you',
  },
};

/**
 * Formats any bilingual dialogue, scene, toast, or ceremony string with
 * dynamic protagonist name (`{name}`), pronouns, and grammatical agreements
 * matching the player's chosen gender (`male`, `female`, `other`) and active language (`pt-BR` / `en`).
 */
export function formatDialogue(text: string, player: PlayerIdentityContext): string {
  if (!text || !text.includes('{')) return text;
  const displayName = resolveDisplayName(player.name, player.language);
  const table =
    player.language === 'pt-BR' ? PT_BR_TOKENS[player.gender] : EN_TOKENS[player.gender];

  return text.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token: string) => {
    if (token === 'name') return displayName;
    const replacement = table[token];
    return replacement !== undefined ? replacement : match;
  });
}

/**
 * Compact Xbox-friendly virtual keyboard layout for the Character Creator name input.
 * 4 rows × 10 columns = 40 keys covering A-Z, space, accents, delete, and confirm.
 */
export const VIRTUAL_KEYBOARD_ROWS: readonly (readonly string[])[] = [
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
  ['K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T'],
  ['U', 'V', 'W', 'X', 'Y', 'Z', 'Á', 'É', 'Í', 'Ó'],
  ['Ú', 'Ã', 'Õ', 'Ç', '-', ' ', 'DEL', 'CLR', 'OK', 'OK'],
];
