import type { AssetKey } from '../assetManager';
import type { Language } from '../game/config';

export type PlushieItemId =
  | 'plush_01'
  | 'plush_02'
  | 'plush_03'
  | 'plush_04'
  | 'plush_05'
  | 'plush_06'
  | 'plush_07'
  | 'plush_08'
  | 'plush_09'
  | 'plush_10'
  | 'plush_11'
  | 'plush_12'
  | 'plush_13'
  | 'plush_14'
  | 'plush_15'
  | 'plush_16'
  | 'plush_17'
  | 'plush_18'
  | 'plush_19'
  | 'plush_20';

export interface PlushieDef {
  id: PlushieItemId;
  number: number; // 1..20
  rollMin: number; // e.g. 1
  rollMax: number; // e.g. 5
  assetKey: AssetKey;
  imagePath: string;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
}

export const PLUSHIE_CATALOG: readonly PlushieDef[] = [
  {
    id: 'plush_01',
    number: 1,
    rollMin: 1,
    rollMax: 5,
    assetKey: 'plush01',
    imagePath: '/assets/items/plushies/plush_01.png',
    names: { 'pt-BR': 'Slime Esmeralda', en: 'Emerald Slime' },
    descriptions: {
      'pt-BR': 'Pelúcia fofinha do famoso slime luminoso das Catacumbas de Cinzaverde.',
      en: 'Squishy plushie of the famous glowing slime from the Cinzaverde Catacombs.',
    },
  },
  {
    id: 'plush_02',
    number: 2,
    rollMin: 6,
    rollMax: 10,
    assetKey: 'plush02',
    imagePath: '/assets/items/plushies/plush_02.png',
    names: { 'pt-BR': 'Dragãozinho Rubi', en: 'Ruby Baby Dragon' },
    descriptions: {
      'pt-BR': 'Pequeno dragão escarlate de asinhas macias e olhos cintilantes.',
      en: 'Tiny crimson dragon with soft wings and sparkling button eyes.',
    },
  },
  {
    id: 'plush_03',
    number: 3,
    rollMin: 11,
    rollMax: 15,
    assetKey: 'plush03',
    imagePath: '/assets/items/plushies/plush_03.png',
    names: { 'pt-BR': 'Corujinha Sábia', en: 'Wise Little Owl' },
    descriptions: {
      'pt-BR': 'Coruja em miniatura inspirada nas vigias noturnas da Torre do Relógio.',
      en: 'Miniature owl inspired by the night watchers of the Clock Tower.',
    },
  },
  {
    id: 'plush_04',
    number: 4,
    rollMin: 16,
    rollMax: 20,
    assetKey: 'plush04',
    imagePath: '/assets/items/plushies/plush_04.png',
    names: { 'pt-BR': 'Fantasminha Simpático', en: 'Friendly Little Ghost' },
    descriptions: {
      'pt-BR': 'Um fantasma sorridente costurado em algodão macio que espanta pesadelos.',
      en: 'A cheerful cotton ghost stitched to keep gloomy nightmares away.',
    },
  },
  {
    id: 'plush_05',
    number: 5,
    rollMin: 21,
    rollMax: 25,
    assetKey: 'plush05',
    imagePath: '/assets/items/plushies/plush_05.png',
    names: { 'pt-BR': 'Morceguinho Roxo', en: 'Purple Little Bat' },
    descriptions: {
      'pt-BR': 'Morcego lilás de orelhas grandes, querido pelas crianças do Fliperama.',
      en: 'Big-eared lavender bat adored by all the kids at the Arcade.',
    },
  },
  {
    id: 'plush_06',
    number: 6,
    rollMin: 26,
    rollMax: 30,
    assetKey: 'plush06',
    imagePath: '/assets/items/plushies/plush_06.png',
    names: { 'pt-BR': 'Gatinho Preto', en: 'Black Kitty' },
    descriptions: {
      'pt-BR': 'Gatinho de veludo escuro que traz sorte boa em noites de bruma.',
      en: 'Velvety black kitten said to bring good fortune on misty nights.',
    },
  },
  {
    id: 'plush_07',
    number: 7,
    rollMin: 31,
    rollMax: 35,
    assetKey: 'plush07',
    imagePath: '/assets/items/plushies/plush_07.png',
    names: { 'pt-BR': 'Cachorrinho Caramelo', en: 'Caramel Puppy' },
    descriptions: {
      'pt-BR': 'O companheiro caramelo mais fiel do vale, agora em versão abraçável.',
      en: 'The most loyal caramel companion in the valley, now huggable.',
    },
  },
  {
    id: 'plush_08',
    number: 8,
    rollMin: 36,
    rollMax: 40,
    assetKey: 'plush08',
    imagePath: '/assets/items/plushies/plush_08.png',
    names: { 'pt-BR': 'Coelhinho do Bosque', en: 'Woodland Bunny' },
    descriptions: {
      'pt-BR': 'Coelhinho orelhudo do Bosque Sussurrante com pompom fofo.',
      en: 'Floppy-eared bunny from Whispering Woods with a fluffy cotton tail.',
    },
  },
  {
    id: 'plush_09',
    number: 9,
    rollMin: 41,
    rollMax: 45,
    assetKey: 'plush09',
    imagePath: '/assets/items/plushies/plush_09.png',
    names: { 'pt-BR': 'Vaquinha Malhada', en: 'Spotted Cow' },
    descriptions: {
      'pt-BR': 'Vaquinha malhada com sininho dourado bordado no pescoço.',
      en: 'Spotted little cow with a tiny golden bell stitched at its collar.',
    },
  },
  {
    id: 'plush_10',
    number: 10,
    rollMin: 46,
    rollMax: 50,
    assetKey: 'plush10',
    imagePath: '/assets/items/plushies/plush_10.png',
    names: { 'pt-BR': 'Ovelhinha Nuvem', en: 'Cloud Sheep' },
    descriptions: {
      'pt-BR': 'Ovelhinha de lã fofa que parece um pedacinho de nuvem da primavera.',
      en: 'Fluffy wool lamb as soft as a drifting spring cloud.',
    },
  },
  {
    id: 'plush_11',
    number: 11,
    rollMin: 51,
    rollMax: 55,
    assetKey: 'plush11',
    imagePath: '/assets/items/plushies/plush_11.png',
    names: { 'pt-BR': 'Porquinho Rosa', en: 'Pink Piglet' },
    descriptions: {
      'pt-BR': 'Porquinho rosado e rechonchudo farejador de trufas mágicas.',
      en: 'Rosy plump piglet with a nose for finding magical truffles.',
    },
  },
  {
    id: 'plush_12',
    number: 12,
    rollMin: 56,
    rollMax: 60,
    assetKey: 'plush12',
    imagePath: '/assets/items/plushies/plush_12.png',
    names: { 'pt-BR': 'Patinho Real', en: 'Royal Duckling' },
    descriptions: {
      'pt-BR': 'Patinho elegante de penas verde-esmeralda do riacho da Fazenda.',
      en: 'Dapper emerald-plumed duckling from the Deep-Root Farm brook.',
    },
  },
  {
    id: 'plush_13',
    number: 13,
    rollMin: 61,
    rollMax: 65,
    assetKey: 'plush13',
    imagePath: '/assets/items/plushies/plush_13.png',
    names: { 'pt-BR': 'Sapinho do Pântano', en: 'Swamp Frog' },
    descriptions: {
      'pt-BR': 'Sapinho verdinho de bochechas rosadas que ama dias chuvosos.',
      en: 'Rosy-cheeked green froggy who adores misty rainy afternoons.',
    },
  },
  {
    id: 'plush_14',
    number: 14,
    rollMin: 66,
    rollMax: 70,
    assetKey: 'plush14',
    imagePath: '/assets/items/plushies/plush_14.png',
    names: { 'pt-BR': 'Jacarezinho do Brejo', en: 'Marsh Alligator' },
    descriptions: {
      'pt-BR': 'Jacarezinho simpático de dentinhos de feltro bem macios.',
      en: 'Friendly little gator with soft stitched felt teeth.',
    },
  },
  {
    id: 'plush_15',
    number: 15,
    rollMin: 71,
    rollMax: 75,
    assetKey: 'plush15',
    imagePath: '/assets/items/plushies/plush_15.png',
    names: { 'pt-BR': 'Cervinho da Névoa', en: 'Mist Fawn' },
    descriptions: {
      'pt-BR': 'Cervinho delicado com galhadas suaves que lembram o Bosque ao amanhecer.',
      en: 'Gentle fawn with soft antlers reminiscent of dawn in the Woods.',
    },
  },
  {
    id: 'plush_16',
    number: 16,
    rollMin: 76,
    rollMax: 80,
    assetKey: 'plush16',
    imagePath: '/assets/items/plushies/plush_16.png',
    names: { 'pt-BR': 'Corvo Místico', en: 'Mystic Raven' },
    descriptions: {
      'pt-BR': 'Corvo aveludado de olhos dourados que guarda segredos do campanário.',
      en: 'Velvet raven with golden eyes who keeps the belfry secrets.',
    },
  },
  {
    id: 'plush_17',
    number: 17,
    rollMin: 81,
    rollMax: 85,
    assetKey: 'plush17',
    imagePath: '/assets/items/plushies/plush_17.png',
    names: { 'pt-BR': 'Abóbora Sorridente', en: 'Smiling Pumpkin' },
    descriptions: {
      'pt-BR': 'Abóbora outonal festiva com um sorriso acolhedor bordado à mão.',
      en: 'Festive autumn pumpkin with a warm hand-stitched grin.',
    },
  },
  {
    id: 'plush_18',
    number: 18,
    rollMin: 86,
    rollMax: 90,
    assetKey: 'plush18',
    imagePath: '/assets/items/plushies/plush_18.png',
    names: { 'pt-BR': 'Cogumelo Luminoso', en: 'Glowing Mushroom' },
    descriptions: {
      'pt-BR': 'Cogumelo fosforescente de chapéu pintado que brilha na estante.',
      en: 'Spotted phosphor mushroom plushie that cheers up any shelf.',
    },
  },
  {
    id: 'plush_19',
    number: 19,
    rollMin: 91,
    rollMax: 95,
    assetKey: 'plush19',
    imagePath: '/assets/items/plushies/plush_19.png',
    names: { 'pt-BR': 'Polvinho Azul', en: 'Blue Octopus' },
    descriptions: {
      'pt-BR': 'Polvinho marinho de oito tentáculos fofinhos trazido do Cais de Cinzaverde.',
      en: 'Eight-armed sea octopus plushie inspired by Cinzaverde Pier.',
    },
  },
  {
    id: 'plush_20',
    number: 20,
    rollMin: 96,
    rollMax: 100,
    assetKey: 'plush20',
    imagePath: '/assets/items/plushies/plush_20.png',
    names: { 'pt-BR': 'Estrela Dourada da Sorte', en: 'Lucky Golden Star' },
    descriptions: {
      'pt-BR': 'A lendária Estrela da Sorte do Fliperama Pixel & Vapor! Brilha como ouro cívico.',
      en: 'The legendary Lucky Star of Pixel & Steam Arcade! Gleams like civic gold.',
    },
  },
];

export const PLUSHIE_IDS: readonly PlushieItemId[] = PLUSHIE_CATALOG.map((p) => p.id);

const PLUSHIE_MAP = new Map<string, PlushieDef>(PLUSHIE_CATALOG.map((p) => [p.id, p]));

export function isPlushieItemId(id: string | null | undefined): id is PlushieItemId {
  return typeof id === 'string' && PLUSHIE_MAP.has(id);
}

export function getPlushieDef(id: PlushieItemId): PlushieDef {
  return PLUSHIE_MAP.get(id) ?? PLUSHIE_CATALOG[0];
}

/**
 * Exact 1..100 probability roll:
 * 1..5 -> plush_01, 6..10 -> plush_02, ..., 96..100 -> plush_20 (5% each).
 */
export function rollRandomPlushie(): { roll: number; plushie: PlushieDef } {
  const roll = Math.floor(Math.random() * 100) + 1; // integer 1..100
  const idx = Math.min(19, Math.max(0, Math.floor((roll - 1) / 5)));
  return { roll, plushie: PLUSHIE_CATALOG[idx] };
}
