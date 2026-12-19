import type { Language } from '../game/config';
import { ITEM_CATALOG, type ItemId } from '../game/farming';
import type { NpcId } from '../relationships';
import type { FarmBlueprintId } from './blueprints';

export type ShopId =
  | 'bakery'
  | 'general'
  | 'furniture'
  | 'tailor'
  | 'beach'
  | 'forge'
  | 'atelier'
  | 'tavern'
  | 'sewer'
  | 'livestock'
  | 'clinic'
  | 'witch'
  | 'pets';

export type FurnitureId =
  | 'rug_rustic'
  | 'bookshelf'
  | 'painting_cinzaverde'
  | 'table_lamp'
  | 'wooden_crib'
  | 'kitchen_stove'
  | 'atelier_painting_mist'
  | 'atelier_painting_valley'
  | 'plush_mist_slime'
  | 'trophy_gamer_cinzaverde';

export type OutfitId =
  | 'farm_default'
  | 'gothic_overcoat'
  | 'market_vest'
  | 'navigator_cloak'
  | 'atelier_gala'
  | 'atelier_velvet'
  // 17 Modular Paper-Doll Outfits
  | 'outfit_tunic_base'
  | 'outfit_dress_gothic'
  | 'outfit_armor_leather'
  | 'outfit_armor_plate'
  | 'outfit_cloak_noble'
  | 'outfit_blacksmith_apron'
  | 'outfit_merchant_vest'
  | 'outfit_alchemist_robe'
  | 'outfit_druid_tunic'
  | 'outfit_pirate_coat'
  | 'outfit_dress_cottage'
  | 'outfit_neutral_traveler_cloak'
  | 'outfit_neutral_tunic_vest'
  | 'outfit_neutral_scholar_coat'
  | 'outfit_neutral_overalls'
  | 'outfit_neutral_shadow_garb'
  | 'outfit_neutral_festival_tunic';

export interface FurnitureDef {
  id: FurnitureId;
  price: number;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  /** Tile position inside the Farmhouse Interior ('house' map) */
  houseX: number;
  houseY: number;
}

export interface OutfitShopDef {
  id: OutfitId;
  price: number;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  swatchCoat: string;
  swatchScarf: string;
  swatchTrim: string;
}

export type ShopOfferKind = 'item' | 'backpack_upgrade' | 'furniture' | 'outfit' | 'animal' | 'pet';

export interface ShopOfferEntry {
  offerId: string;
  kind: ShopOfferKind;
  price: number;
  itemId?: ItemId;
  furnitureId?: FurnitureId;
  outfitId?: OutfitId;
  animalSpecies?: 'chicken' | 'duck' | 'cow' | 'goat' | 'sheep' | 'pig' | 'horse';
  petSpecies?: 'cachorro' | 'gato' | 'papagaio';
  requiredBlueprint?: FarmBlueprintId;
  backpackTierTarget?: 2 | 3 | 4;
  names?: Record<Language, string>;
  descriptions?: Record<Language, string>;
}

export interface ShopDefinition {
  id: ShopId;
  keeperNpcId: NpcId;
  supportsSellTab: boolean;
  titles: Record<Language, string>;
  subtitles: Record<Language, string>;
  offers: ShopOfferEntry[];
}

export const FURNITURE_CATALOG: Record<FurnitureId, FurnitureDef> = {
  rug_rustic: {
    id: 'rug_rustic',
    price: 150,
    names: { 'pt-BR': 'Tapete Rústico', en: 'Rustic Rug' },
    descriptions: {
      'pt-BR': 'Tapete tecido em lã terracota e ouro cívico. Aquece o centro da sua casa na fazenda.',
      en: 'Hand-woven terracotta and civic-gold rug that warms the heart of your farmhouse.',
    },
    houseX: 14 * 32,
    houseY: 11 * 32,
  },
  bookshelf: {
    id: 'bookshelf',
    price: 220,
    names: { 'pt-BR': 'Estante de Livros', en: 'Bookshelf' },
    descriptions: {
      'pt-BR': 'Estante de carvalho escuro com tomos botânicos e almanaques de Cinzaverde.',
      en: 'Dark oak bookcase filled with botanical tomes and Cinzaverde almanacs.',
    },
    houseX: 11 * 32,
    houseY: 7 * 32,
  },
  painting_cinzaverde: {
    id: 'painting_cinzaverde',
    price: 180,
    names: { 'pt-BR': 'Quadro de Cinzaverde', en: 'Cinzaverde Painting' },
    descriptions: {
      'pt-BR': 'Tela a óleo retratando a torre do relógio envolta pela bruma esmeralda do crepúsculo.',
      en: 'Oil canvas depicting the clock tower veiled in emerald twilight mist.',
    },
    houseX: 15 * 32,
    houseY: 6 * 32 + 12,
  },
  kitchen_stove: {
    id: 'kitchen_stove',
    price: 380,
    names: { 'pt-BR': 'Fogão a Lenha da Cozinha', en: 'Farmhouse Wood Stove' },
    descriptions: {
      'pt-BR': 'Fogão de ferro fundido instalado na Casa da Fazenda. Libera todas as receitas de sopas, pães, chás e assados imediatamente!',
      en: 'Cast-iron wood stove installed inside your Farmhouse. Unlocks all soups, breads, teas, and roasts right away!',
    },
    houseX: 5 * 32,
    houseY: 5 * 32 + 16,
  },
  table_lamp: {
    id: 'table_lamp',
    price: 160,
    names: { 'pt-BR': 'Lampião de Mesa', en: 'Table Lantern' },
    descriptions: {
      'pt-BR': 'Lampião de latão trabalhado que espalha luz âmbar acolhedora na sala à noite.',
      en: 'Wrought brass lantern casting warm amber light across your farmhouse room.',
    },
    houseX: 18 * 32,
    houseY: 9 * 32,
  },
  wooden_crib: {
    id: 'wooden_crib',
    price: 300,
    names: { 'pt-BR': 'Berço de Madeira', en: 'Wooden Crib' },
    descriptions: {
      'pt-BR': 'Berço artesanal de madeira nobre com dossel crema. Pré-requisito para a missão de filho ou adoção.',
      en: 'Handcrafted hardwood crib with cream canopy. Required to start the child or adoption mission.',
    },
    houseX: 18 * 32,
    houseY: 11 * 32,
  },
  atelier_painting_mist: {
    id: 'atelier_painting_mist',
    price: 250,
    names: { 'pt-BR': 'Quadro: Bruma da Torre (Valentin)', en: 'Canvas: Tower Mist (Valentin)' },
    descriptions: {
      'pt-BR': 'Obra exclusiva assinada por Valentin Pincel-Fino retratando a neblina esmeralda sobre a Praça.',
      en: 'Exclusive painting signed by Valentin Fine-Brush depicting emerald mist over the Square.',
    },
    houseX: 252,
    houseY: 84,
  },
  atelier_painting_valley: {
    id: 'atelier_painting_valley',
    price: 250,
    names: { 'pt-BR': 'Quadro: Vale Dourado (Valentin)', en: 'Canvas: Golden Valley (Valentin)' },
    descriptions: {
      'pt-BR': 'Pintura a óleo em moldura dourada da Cachoeira Escondida ao pôr do sol. Decora sua casa.',
      en: 'Gold-framed oil painting of the Hidden Waterfall at sunset. Decorates your farmhouse.',
    },
    houseX: 392,
    houseY: 84,
  },
  plush_mist_slime: {
    id: 'plush_mist_slime',
    price: 0,
    names: { 'pt-BR': 'Pelúcia de Slime da Névoa', en: 'Mist Slime Plushie' },
    descriptions: {
      'pt-BR': 'Pelúcia fofinha esmeralda conquistada no Fliperama Pixel & Vapor! Decora a mesa da sua Casa.',
      en: 'Soft emerald plushie won at Pixel & Steam Arcade! Decorates your Farmhouse.',
    },
    houseX: 162,
    houseY: 222,
  },
  trophy_gamer_cinzaverde: {
    id: 'trophy_gamer_cinzaverde',
    price: 0,
    names: { 'pt-BR': 'Troféu Gamer de Cinzaverde', en: 'Cinzaverde Gamer Trophy' },
    descriptions: {
      'pt-BR': 'Troféu dourado de campeão do Fliperama Pixel & Vapor! Brilha orgulhosamente na sua Casa.',
      en: 'Golden champion trophy from Pixel & Steam Arcade! Shines proudly in your Farmhouse.',
    },
    houseX: 470,
    houseY: 214,
  },
};

export const OUTFIT_CATALOG: Record<OutfitId, OutfitShopDef> = {
  farm_default: {
    id: 'farm_default',
    price: 0,
    names: { 'pt-BR': 'Casaco de Fazendeiro', en: "Farmer's Coat" },
    descriptions: {
      'pt-BR': 'Seu tradicional casaco azul-ardósia com cachecol terracota e fivela de latão.',
      en: 'Your classic slate-blue farm coat with terracotta scarf and brass buckle.',
    },
    swatchCoat: '#2D3846',
    swatchScarf: '#A65238',
    swatchTrim: '#D9B45B',
  },
  gothic_overcoat: {
    id: 'gothic_overcoat',
    price: 240,
    names: { 'pt-BR': 'Sobretudo Gótico', en: 'Gothic Overcoat' },
    descriptions: {
      'pt-BR': 'Sobretudo longo carvão-ébano com gola carmesim e abotoadura dourada da Alfaiataria.',
      en: 'Long charcoal-ebony overcoat with crimson collar and gilded tailor buttons.',
    },
    swatchCoat: '#1E1B24',
    swatchScarf: '#9E2A2B',
    swatchTrim: '#D9B45B',
  },
  market_vest: {
    id: 'market_vest',
    price: 200,
    names: { 'pt-BR': 'Colete da Feira', en: 'Market Vest' },
    descriptions: {
      'pt-BR': 'Colete verde-musgo elegante com lenço creme, perfeito para o Dia da Feira Livre.',
      en: 'Tailored moss-green vest with cream cravat, ideal for Cinzaverde Market Day.',
    },
    swatchCoat: '#355A40',
    swatchScarf: '#EFE4CE',
    swatchTrim: '#E8A849',
  },
  navigator_cloak: {
    id: 'navigator_cloak',
    price: 280,
    names: { 'pt-BR': 'Capa de Navegador', en: "Navigator's Cloak" },
    descriptions: {
      'pt-BR': 'Capa marítima azul-petróleo com forro esmeralda rúnico resistente à maresia do Cais.',
      en: 'Deep teal sea-cloak lined in runic emerald, built for misty nights at the Pier.',
    },
    swatchCoat: '#1D4252',
    swatchScarf: '#3FE0A0',
    swatchTrim: '#D9B45B',
  },
  atelier_gala: {
    id: 'atelier_gala',
    price: 600,
    names: { 'pt-BR': 'Traje de Gala / Casamento', en: 'Gala / Wedding Attire' },
    descriptions: {
      'pt-BR': 'Alta costura em seda marfim e detalhes dourados do Ateliê do Valentin. Concede +15 de Carisma!',
      en: 'Ivory silk & gold-trimmed haute couture from Valentin’s Atelier. Grants +15 Charisma!',
    },
    swatchCoat: '#EFE7D6',
    swatchScarf: '#D9B45B',
    swatchTrim: '#241E1C',
  },
  atelier_velvet: {
    id: 'atelier_velvet',
    price: 400,
    names: { 'pt-BR': 'Traje Artístico de Veludo', en: 'Artistic Velvet Ensemble' },
    descriptions: {
      'pt-BR': 'Sobretudo de veludo vinho com bordados prateados ideal para noites na Taberna. Concede +6 de Carisma!',
      en: 'Crimson-plum velvet coat with silver embroidery for Tavern evenings. Grants +6 Charisma!',
    },
    swatchCoat: '#6B1F38',
    swatchScarf: '#D9B45B',
    swatchTrim: '#EFE4CE',
  },
  // ===== 17 Modular Paper-Doll Outfits =====
  outfit_tunic_base: {
    id: 'outfit_tunic_base',
    price: 0,
    names: { 'pt-BR': 'Túnica Rural Clássica', en: 'Classic Farm Tunic' },
    descriptions: {
      'pt-BR': 'Túnica confortável do dia a dia da Fazenda Raiz-Funda, adaptada na cor escolhida.',
      en: 'Everyday comfortable tunic from Deep-Root Farm, tinted to your chosen starter palette.',
    },
    swatchCoat: '#3A536B',
    swatchScarf: '#A65238',
    swatchTrim: '#D9B45B',
  },
  outfit_dress_gothic: {
    id: 'outfit_dress_gothic',
    price: 520,
    names: { 'pt-BR': 'Vestido Gótico Carmesim', en: 'Crimson Gothic Dress' },
    descriptions: {
      'pt-BR': 'Alta costura sombria em renda preta e veludo carmesim do Ateliê do Valentin (+9 Carisma).',
      en: 'Dark haute couture in black lace and crimson velvet from Valentin’s Atelier (+9 Charisma).',
    },
    swatchCoat: '#251822',
    swatchScarf: '#9E2A3B',
    swatchTrim: '#D9B45B',
  },
  outfit_armor_leather: {
    id: 'outfit_armor_leather',
    price: 420,
    names: { 'pt-BR': 'Armadura de Couro Forjada', en: 'Forged Leather Armor' },
    descriptions: {
      'pt-BR': 'Peitoral de couro reforçado com ombreiras e fivelas de bronze da Forja de Helena (+4 Carisma).',
      en: 'Reinforced leather cuirass with bronze buckles from Helena’s Forge (+4 Charisma).',
    },
    swatchCoat: '#6E452B',
    swatchScarf: '#3B2518',
    swatchTrim: '#D9A84E',
  },
  outfit_armor_plate: {
    id: 'outfit_armor_plate',
    price: 0,
    names: { 'pt-BR': 'Armadura de Placas do Abismo', en: 'Abyssal Plate Armor' },
    descriptions: {
      'pt-BR': 'Recompensa da conquista "Fundo do Poço" (5º andar das Minas). Aço polido com brilho rúnico (+8 Carisma).',
      en: 'Reward for the "Bottom of the Shaft" achievement (Mines Floor 5). Polished steel with runic trim (+8 Charisma).',
    },
    swatchCoat: '#7B8899',
    swatchScarf: '#3FE0A0',
    swatchTrim: '#D9E4F0',
  },
  outfit_cloak_noble: {
    id: 'outfit_cloak_noble',
    price: 0,
    names: { 'pt-BR': 'Manto Nobre de Cinzaverde', en: 'Noble Cloak of Cinzaverde' },
    descriptions: {
      'pt-BR': 'Recompensa da conquista "Coração de Cinzaverde". Manto cerimonial azul-real e ouro (+14 Carisma).',
      en: 'Reward for the "Heart of Cinzaverde" achievement. Ceremonial royal-blue and gold cloak (+14 Charisma).',
    },
    swatchCoat: '#243B6B',
    swatchScarf: '#F2C94C',
    swatchTrim: '#EFE4CE',
  },
  outfit_blacksmith_apron: {
    id: 'outfit_blacksmith_apron',
    price: 300,
    names: { 'pt-BR': 'Avental de Ferreiro', en: 'Blacksmith Apron' },
    descriptions: {
      'pt-BR': 'Avental grosso de couro resistente a faíscas confeccionado na Forja Ferro-Frio (+4 Carisma).',
      en: 'Heavy spark-proof leather apron crafted at Cold-Iron Forge (+4 Charisma).',
    },
    swatchCoat: '#4A3123',
    swatchScarf: '#8C4E2B',
    swatchTrim: '#B8C2CC',
  },
  outfit_merchant_vest: {
    id: 'outfit_merchant_vest',
    price: 260,
    names: { 'pt-BR': 'Colete do Mercador', en: 'Merchant Vest' },
    descriptions: {
      'pt-BR': 'Colete prático com bolsos e camisa creme vendido na Loja Geral Vento-Sul (+4 Carisma).',
      en: 'Practical multi-pocket vest with cream shirt sold at South-Wind General Store (+4 Charisma).',
    },
    swatchCoat: '#6E4C32',
    swatchScarf: '#EFE4CE',
    swatchTrim: '#D9B45B',
  },
  outfit_alchemist_robe: {
    id: 'outfit_alchemist_robe',
    price: 480,
    names: { 'pt-BR': 'Manto do Alquimista', en: 'Alchemist Robe' },
    descriptions: {
      'pt-BR': 'Túnica longa púrpura com frascos no cinto encantada por Vespera (+7 Carisma).',
      en: 'Long amethyst robe with potion vials at the belt enchanted by Vespera (+7 Charisma).',
    },
    swatchCoat: '#452A63',
    swatchScarf: '#3FE0A0',
    swatchTrim: '#D9B45B',
  },
  outfit_druid_tunic: {
    id: 'outfit_druid_tunic',
    price: 0,
    names: { 'pt-BR': 'Túnica do Druida', en: 'Druid Tunic' },
    descriptions: {
      'pt-BR': 'Recompensa da conquista "Arquiteto do Sítio". Traje botânico verde-floresta com folhas bordadas (+8 Carisma).',
      en: 'Reward for the "Farm Architect" achievement. Forest-green botanical tunic with leaf embroidery (+8 Charisma).',
    },
    swatchCoat: '#2E5C3E',
    swatchScarf: '#7BC47F',
    swatchTrim: '#D9B45B',
  },
  outfit_pirate_coat: {
    id: 'outfit_pirate_coat',
    price: 460,
    names: { 'pt-BR': 'Casaco do Corsário', en: 'Corsair Coat' },
    descriptions: {
      'pt-BR': 'Sobretudo náutico carmesim e marinho com punhos dourados do Empório da Praia (+7 Carisma).',
      en: 'Crimson-and-navy nautical greatcoat with gold cuffs from Sofia’s Pier Shop (+7 Charisma).',
    },
    swatchCoat: '#7D222B',
    swatchScarf: '#1E344A',
    swatchTrim: '#F2C94C',
  },
  outfit_dress_cottage: {
    id: 'outfit_dress_cottage',
    price: 360,
    names: { 'pt-BR': 'Vestido Campestre', en: 'Cottage Dress' },
    descriptions: {
      'pt-BR': 'Vestido artesanal de linho florido e avental claro do Ateliê do Valentin (+6 Carisma).',
      en: 'Hand-sewn linen countryside dress with crisp apron from Valentin’s Atelier (+6 Charisma).',
    },
    swatchCoat: '#5E8058',
    swatchScarf: '#EFE4CE',
    swatchTrim: '#E8A849',
  },
  outfit_neutral_traveler_cloak: {
    id: 'outfit_neutral_traveler_cloak',
    price: 320,
    names: { 'pt-BR': 'Capa do Viajante (Unissex)', en: "Traveler's Cloak (Unisex)" },
    descriptions: {
      'pt-BR': 'Capa unissex impermeável com capuz e cinto utilitário para todas as estradas do vale (+5 Carisma).',
      en: 'Unisex weatherproof hooded cloak with utility belt built for every valley road (+5 Charisma).',
    },
    swatchCoat: '#3A4F5C',
    swatchScarf: '#7A563B',
    swatchTrim: '#D9B45B',
  },
  outfit_neutral_tunic_vest: {
    id: 'outfit_neutral_tunic_vest',
    price: 220,
    names: { 'pt-BR': 'Túnica & Colete Neutro (Unissex)', en: 'Neutral Tunic & Vest (Unisex)' },
    descriptions: {
      'pt-BR': 'Conjunto unissex equilibrado de túnica clara e colete estruturado (+3 Carisma).',
      en: 'Balanced unisex pairing of light tunic and tailored vest (+3 Charisma).',
    },
    swatchCoat: '#4B5E54',
    swatchScarf: '#EFE4CE',
    swatchTrim: '#C99642',
  },
  outfit_neutral_scholar_coat: {
    id: 'outfit_neutral_scholar_coat',
    price: 440,
    names: { 'pt-BR': 'Sobretudo do Erudito (Unissex)', en: "Scholar's Coat (Unisex)" },
    descriptions: {
      'pt-BR': 'Casaco unissex elegante de corte reto em lã escura e lapela dourada do Ateliê (+8 Carisma).',
      en: 'Tailored straight-cut unisex wool coat with gilded lapel from Valentin’s Atelier (+8 Charisma).',
    },
    swatchCoat: '#2A3347',
    swatchScarf: '#8C3344',
    swatchTrim: '#D9B45B',
  },
  outfit_neutral_overalls: {
    id: 'outfit_neutral_overalls',
    price: 240,
    names: { 'pt-BR': 'Jardineira Rural (Unissex)', en: 'Farm Overalls (Unisex)' },
    descriptions: {
      'pt-BR': 'Jardineira unissex resistente com camisa confortável para semear e explorar (+3 Carisma).',
      en: 'Durable unisex overalls layered over a soft shirt for farming and exploring (+3 Charisma).',
    },
    swatchCoat: '#3C587A',
    swatchScarf: '#EFE4CE',
    swatchTrim: '#D9A84E',
  },
  outfit_neutral_shadow_garb: {
    id: 'outfit_neutral_shadow_garb',
    price: 0,
    names: { 'pt-BR': 'Traje das Sombras (Unissex)', en: 'Shadow Garb (Unisex)' },
    descriptions: {
      'pt-BR': 'Recompensa da conquista "Capitão do Rio". Vestimenta unissex ágil em tecido noturno (+8 Carisma).',
      en: 'Reward for the "River Captain" achievement. Agile unisex night-woven explorer garb (+8 Charisma).',
    },
    swatchCoat: '#22202E',
    swatchScarf: '#3FE0A0',
    swatchTrim: '#8A78B8',
  },
  outfit_neutral_festival_tunic: {
    id: 'outfit_neutral_festival_tunic',
    price: 0,
    names: { 'pt-BR': 'Túnica de Festival (Unissex)', en: 'Festival Tunic (Unisex)' },
    descriptions: {
      'pt-BR': 'Recompensa da conquista "Lar Verdadeiro". Túnica unissex festiva bordada em esmeralda e ouro (+12 Carisma).',
      en: 'Reward for the "A True Home" achievement. Festive unisex tunic embroidered in emerald and gold (+12 Charisma).',
    },
    swatchCoat: '#23594A',
    swatchScarf: '#F2C94C',
    swatchTrim: '#EFE4CE',
  },
};

export const SHOPS_CATALOG: Record<ShopId, ShopDefinition> = {
  bakery: {
    id: 'bakery',
    keeperNpcId: 'clara',
    supportsSellTab: true,
    titles: {
      'pt-BR': 'Padaria & Sementes da Dona Clara',
      en: "Dona Clara's Bakery & Seeds",
    },
    subtitles: {
      'pt-BR': 'Sementes de Primavera, pães quentinhos e compra direta de safras.',
      en: 'Spring seeds, warm loaves, and direct crop sales.',
    },
    offers: [
      { offerId: 'bakery_mist_turnip', kind: 'item', itemId: 'seed_mist_turnip', price: 20 },
      { offerId: 'bakery_golden_wheat', kind: 'item', itemId: 'seed_golden_wheat', price: 30 },
      { offerId: 'bakery_ash_fennel', kind: 'item', itemId: 'seed_ash_fennel', price: 40 },
      { offerId: 'bakery_wall_strawberry', kind: 'item', itemId: 'seed_wall_strawberry', price: 60 },
      { offerId: 'bakery_clara_bread', kind: 'item', itemId: 'food_clara_bread', price: 310 },
    ],
  },
  general: {
    id: 'general',
    keeperNpcId: 'lucas',
    supportsSellTab: true,
    titles: {
      'pt-BR': 'Loja Geral Vento-Sul',
      en: 'South-Wind General Store',
    },
    subtitles: {
      'pt-BR': 'Lucas Vento-Sul · Sementes, Biofertilizante e Mochilas Maiores (18, 24 e 36 espaços).',
      en: 'Lucas South-Wind · Seeds, Bio-Fertilizer, and Larger Backpacks (18, 24 & 36 slots).',
    },
    offers: [
      {
        offerId: 'upgrade_backpack_18',
        kind: 'backpack_upgrade',
        backpackTierTarget: 2,
        price: 600,
        names: { 'pt-BR': 'Mochila Média (18 espaços)', en: 'Medium Backpack (18 slots)' },
        descriptions: {
          'pt-BR': 'Mochila resistente de lona que amplia seu inventário de 12 para 18 espaços (grade 6×3).',
          en: 'Sturdy canvas backpack expanding your inventory from 12 to 18 slots (6×3 grid).',
        },
      },
      {
        offerId: 'upgrade_backpack_24',
        kind: 'backpack_upgrade',
        backpackTierTarget: 3,
        price: 1600,
        names: { 'pt-BR': 'Mochila Grande (24 espaços)', en: 'Large Backpack (24 slots)' },
        descriptions: {
          'pt-BR': 'Mochila de couro reforçado com fivelas de latão que amplia sua bolsa para 24 espaços (grade 6×4).',
          en: 'Reinforced leather pack with brass buckles expanding your bag to 24 slots (6×4 grid).',
        },
      },
      {
        offerId: 'upgrade_backpack_36',
        kind: 'backpack_upgrade',
        backpackTierTarget: 4,
        price: 3500,
        names: {
          'pt-BR': 'Mochila do Explorador (36 espaços)',
          en: 'Explorer Backpack (36 slots)',
        },
        descriptions: {
          'pt-BR': 'Mochila lendária expedicionária com compartimentos arcanos que libera 36 espaços completos (grade 6×6).',
          en: 'Legendary expedition pack with arcane pouches unlocking 36 full inventory slots (6×6 grid).',
        },
      },
      { offerId: 'gen_machine_auto_sprinkler', kind: 'item', itemId: 'machine_auto_sprinkler', price: 650 },
      { offerId: 'gen_machine_campfire', kind: 'item', itemId: 'machine_campfire', price: 75 },
      { offerId: 'gen_machine_stone_mill', kind: 'item', itemId: 'machine_stone_mill', price: 240 },
      { offerId: 'gen_scythe', kind: 'item', itemId: 'scythe', price: 90 },
      { offerId: 'gen_milk_pail', kind: 'item', itemId: 'milk_pail', price: 120 },
      { offerId: 'gen_shears', kind: 'item', itemId: 'shears', price: 120 },
      { offerId: 'gen_shovel', kind: 'item', itemId: 'shovel', price: 110 },
      { offerId: 'gen_axe', kind: 'item', itemId: 'axe', price: 85 },
      { offerId: 'gen_bio_fert', kind: 'item', itemId: 'fert_organic_bio', price: 120 },
      { offerId: 'gen_mist_turnip', kind: 'item', itemId: 'seed_mist_turnip', price: 20 },
      { offerId: 'gen_golden_wheat', kind: 'item', itemId: 'seed_golden_wheat', price: 30 },
      { offerId: 'gen_ash_fennel', kind: 'item', itemId: 'seed_ash_fennel', price: 40 },
      { offerId: 'gen_wall_strawberry', kind: 'item', itemId: 'seed_wall_strawberry', price: 60 },
      // Paper-Doll Everyday Outfits & Starter Gear
      { offerId: 'gen_outfit_merchant_vest', kind: 'outfit', outfitId: 'outfit_merchant_vest', price: 260 },
      { offerId: 'gen_outfit_neutral_traveler', kind: 'outfit', outfitId: 'outfit_neutral_traveler_cloak', price: 320 },
      { offerId: 'gen_outfit_neutral_tunic', kind: 'outfit', outfitId: 'outfit_neutral_tunic_vest', price: 220 },
      { offerId: 'gen_outfit_neutral_overalls', kind: 'outfit', outfitId: 'outfit_neutral_overalls', price: 240 },
      { offerId: 'gen_hat_straw', kind: 'item', itemId: 'hat_straw', price: 180 },
      { offerId: 'gen_boots_leather', kind: 'item', itemId: 'boots_leather', price: 160 },
      { offerId: 'gen_gloves_leather', kind: 'item', itemId: 'gloves_leather', price: 150 },
    ],
  },
  furniture: {
    id: 'furniture',
    keeperNpcId: 'rafael',
    supportsSellTab: false,
    titles: {
      'pt-BR': 'Marcenaria & Estações Lenha-Forte',
      en: 'Strong-Wood Furniture & Farm Stations',
    },
    subtitles: {
      'pt-BR': 'Rafael Lenha-Forte · Móveis (Fogão, Estante) e estações móveis posicionáveis na Fazenda.',
      en: 'Rafael Strong-Wood · Home furniture (Stove, Bookcase) & movable Farm stations you can place anywhere.',
    },
    offers: [
      { offerId: 'furn_kitchen_stove', kind: 'furniture', furnitureId: 'kitchen_stove', price: 380 },
      { offerId: 'furn_machine_campfire', kind: 'item', itemId: 'machine_campfire', price: 75 },
      { offerId: 'furn_machine_mill', kind: 'item', itemId: 'machine_stone_mill', price: 240 },
      { offerId: 'furn_machine_oven', kind: 'item', itemId: 'machine_rustic_oven', price: 320 },
      { offerId: 'furn_machine_alchemy', kind: 'item', itemId: 'machine_alchemy_bench', price: 360 },
      { offerId: 'furn_machine_furnace', kind: 'item', itemId: 'machine_smelting_furnace', price: 420 },
      { offerId: 'furn_rug', kind: 'furniture', furnitureId: 'rug_rustic', price: 150 },
      { offerId: 'furn_bookshelf', kind: 'furniture', furnitureId: 'bookshelf', price: 220 },
      { offerId: 'furn_painting', kind: 'furniture', furnitureId: 'painting_cinzaverde', price: 180 },
      { offerId: 'furn_lamp', kind: 'furniture', furnitureId: 'table_lamp', price: 160 },
      { offerId: 'furn_crib', kind: 'furniture', furnitureId: 'wooden_crib', price: 300 },
    ],
  },
  tailor: {
    id: 'tailor',
    keeperNpcId: 'beatriz',
    supportsSellTab: false,
    titles: {
      'pt-BR': 'Alfaiataria Agulha-Dourada',
      en: 'Golden-Needle Tailor Shop',
    },
    subtitles: {
      'pt-BR': 'Beatriz Agulha-Dourada · Trajes sob medida aplicados imediatamente no seu sprite.',
      en: 'Beatriz Golden-Needle · Bespoke outfits worn immediately on your sprite.',
    },
    offers: [
      { offerId: 'outfit_farm', kind: 'outfit', outfitId: 'farm_default', price: 0 },
      { offerId: 'outfit_gothic', kind: 'outfit', outfitId: 'gothic_overcoat', price: 240 },
      { offerId: 'outfit_market', kind: 'outfit', outfitId: 'market_vest', price: 200 },
      { offerId: 'outfit_nav', kind: 'outfit', outfitId: 'navigator_cloak', price: 280 },
      { offerId: 'tailor_straw_hat', kind: 'item', itemId: 'gear_straw_hat', price: 180 },
      { offerId: 'tailor_leather_tunic', kind: 'item', itemId: 'gear_leather_tunic', price: 320 },
      { offerId: 'tailor_gothic_coat', kind: 'item', itemId: 'gear_gothic_coat', price: 540 },
      { offerId: 'tailor_winged_boots', kind: 'item', itemId: 'gear_winged_boots', price: 520 },
    ],
  },
  beach: {
    id: 'beach',
    keeperNpcId: 'sofia',
    supportsSellTab: true,
    titles: {
      'pt-BR': 'Empório da Praia & Cais',
      en: 'Beach & Pier Tackle Shop',
    },
    subtitles: {
      'pt-BR': 'Sofia Maré-Alta · Varas de pescar e Iscas de Névoa para o Cais.',
      en: 'Sofia High-Tide · Fishing rods and Mist Bait for the Pier.',
    },
    offers: [
      { offerId: 'beach_rod_basic', kind: 'item', itemId: 'fishing_rod_basic', price: 150 },
      { offerId: 'beach_rod_fiber', kind: 'item', itemId: 'fishing_rod_fiber', price: 450 },
      { offerId: 'beach_mist_bait', kind: 'item', itemId: 'bait_mist', price: 20 },
      { offerId: 'beach_outfit_pirate', kind: 'outfit', outfitId: 'outfit_pirate_coat', price: 460 },
    ],
  },
  forge: {
    id: 'forge',
    keeperNpcId: 'helena',
    supportsSellTab: true,
    titles: {
      'pt-BR': 'Forja & Armaria Ferro-Frio',
      en: 'Cold-Iron Weapons & Armor Forge',
    },
    subtitles: {
      'pt-BR': 'Helena Ferro-Frio · Armas, armaduras e equipamentos forjados para as Catacumbas.',
      en: 'Helena Cold-Iron · Hand-forged weapons, armor, and gear for the Catacombs.',
    },
    offers: [
      { offerId: 'forge_smelting_furnace', kind: 'item', itemId: 'machine_smelting_furnace', price: 390 },
      { offerId: 'forge_mine_bomb', kind: 'item', itemId: 'mine_bomb', price: 120 },
      { offerId: 'forge_forest_bow', kind: 'item', itemId: 'gear_forest_bow', price: 720 },
      { offerId: 'forge_solar_sword', kind: 'item', itemId: 'gear_solar_sword', price: 1650 },
      { offerId: 'forge_crystal_armor', kind: 'item', itemId: 'gear_crystal_armor', price: 1120 },
      { offerId: 'forge_magnet_ring', kind: 'item', itemId: 'gear_magnet_ring', price: 450 },
      { offerId: 'forge_war_hammer', kind: 'item', itemId: 'gear_war_hammer', price: 650 },
      { offerId: 'forge_mist_staff', kind: 'item', itemId: 'gear_mist_staff', price: 1100 },
      { offerId: 'forge_sword_iron', kind: 'item', itemId: 'gear_sword_iron', price: 300 },
      { offerId: 'forge_sword_mist', kind: 'item', itemId: 'gear_sword_mist', price: 950 },
      { offerId: 'forge_helmet_iron', kind: 'item', itemId: 'gear_helmet_iron', price: 250 },
      { offerId: 'forge_armor_plate', kind: 'item', itemId: 'gear_armor_plate', price: 550 },
      { offerId: 'forge_boots_iron', kind: 'item', itemId: 'gear_boots_iron', price: 300 },
      { offerId: 'forge_amulet_mist', kind: 'item', itemId: 'gear_amulet_mist', price: 420 },
      // Paper-Doll Forge Outfits & Combat Gear
      { offerId: 'forge_outfit_leather', kind: 'outfit', outfitId: 'outfit_armor_leather', price: 420 },
      { offerId: 'forge_outfit_blacksmith', kind: 'outfit', outfitId: 'outfit_blacksmith_apron', price: 300 },
      { offerId: 'forge_hat_iron_helm', kind: 'item', itemId: 'hat_iron_helm', price: 320 },
      { offerId: 'forge_boots_ranger', kind: 'item', itemId: 'boots_ranger', price: 340 },
      { offerId: 'forge_gloves_archer', kind: 'item', itemId: 'gloves_archer', price: 320 },
      { offerId: 'forge_weapon_oak_bow', kind: 'item', itemId: 'weapon_oak_bow', price: 420 },
    ],
  },
  atelier: {
    id: 'atelier',
    keeperNpcId: 'valentin',
    supportsSellTab: false,
    titles: {
      'pt-BR': 'Ateliê "Pincel & Seda"',
      en: '"Brush & Silk" Atelier',
    },
    subtitles: {
      'pt-BR': 'Valentin Pincel-Fino · Alta costura (+Carisma) e quadros exclusivos para a sua casa.',
      en: 'Valentin Fine-Brush · Haute couture (+Charisma) and exclusive canvases for your home.',
    },
    offers: [
      { offerId: 'atelier_gala_offer', kind: 'outfit', outfitId: 'atelier_gala', price: 600 },
      { offerId: 'atelier_velvet_offer', kind: 'outfit', outfitId: 'atelier_velvet', price: 400 },
      // Paper-Doll Couture Outfits & Silk Gloves
      { offerId: 'atelier_outfit_gothic', kind: 'outfit', outfitId: 'outfit_dress_gothic', price: 520 },
      { offerId: 'atelier_outfit_cottage', kind: 'outfit', outfitId: 'outfit_dress_cottage', price: 360 },
      { offerId: 'atelier_outfit_scholar', kind: 'outfit', outfitId: 'outfit_neutral_scholar_coat', price: 440 },
      { offerId: 'atelier_gloves_noble', kind: 'item', itemId: 'gloves_noble', price: 380 },
      { offerId: 'atelier_royal_gala_gear', kind: 'item', itemId: 'gear_royal_gala', price: 880 },
      { offerId: 'atelier_engagement_amulet', kind: 'item', itemId: 'engagement_amulet', price: 450 },
      {
        offerId: 'atelier_paint_mist',
        kind: 'furniture',
        furnitureId: 'atelier_painting_mist',
        price: 250,
      },
      {
        offerId: 'atelier_paint_valley',
        kind: 'furniture',
        furnitureId: 'atelier_painting_valley',
        price: 250,
      },
    ],
  },
  tavern: {
    id: 'tavern',
    keeperNpcId: 'clara',
    supportsSellTab: true,
    titles: {
      'pt-BR': 'Taberna "O Lampião Torto"',
      en: '"The Crooked Lantern" Tavern',
    },
    subtitles: {
      'pt-BR': 'Bar & Salão de Jogos · Cidra, Coquetel da Bruma (+Carisma), Sopa Quente e Café da Névoa (+25% Vel.).',
      en: 'Bar & Games Hall · Cider, Mist Cocktail (+Charisma), Warm Soup, and Mist Coffee (+25% Speed).',
    },
    offers: [
      { offerId: 'tavern_barley_cider', kind: 'item', itemId: 'food_barley_cider', price: 120 },
      { offerId: 'tavern_mist_cocktail', kind: 'item', itemId: 'food_mist_cocktail', price: 160 },
      { offerId: 'tavern_mist_coffee', kind: 'item', itemId: 'food_mist_coffee', price: 150 },
      { offerId: 'tavern_lantern_soup', kind: 'item', itemId: 'food_lantern_soup', price: 180 },
    ],
  },
  sewer: {
    id: 'sewer',
    keeperNpcId: 'shadow_merchant',
    supportsSellTab: true,
    titles: {
      'pt-BR': 'Mercador das Sombras · Esgotos Urbanos',
      en: 'Shadow Merchant · Urban Sewers',
    },
    subtitles: {
      'pt-BR': 'Produtos proibidos e obscuros · Poção da Sombra, Semente Proibida, Relíquia, Pergaminho, Lâmina Sombria & Amuleto Oculto.',
      en: 'Forbidden & occult wares · Shadow Potion, Forbidden Seed, Clandestine Relic, Unlock Scroll, Shadow Blade & Occult Amulet.',
    },
    offers: [
      { offerId: 'sewer_shadow_potion', kind: 'item', itemId: 'shadow_potion', price: 240 },
      { offerId: 'sewer_forbidden_seed', kind: 'item', itemId: 'seed_forbidden_mist', price: 190 },
      { offerId: 'sewer_clandestine_relic', kind: 'item', itemId: 'clandestine_relic', price: 460 },
      { offerId: 'sewer_unlock_scroll', kind: 'item', itemId: 'unlock_scroll', price: 380 },
      { offerId: 'sewer_shadow_blade', kind: 'item', itemId: 'gear_shadow_blade', price: 1150 },
      { offerId: 'sewer_emerald_amulet', kind: 'item', itemId: 'gear_shadow_emerald_amulet', price: 980 },
      { offerId: 'sewer_occult_amulet', kind: 'item', itemId: 'gear_occult_amulet', price: 890 },
      { offerId: 'sewer_mine_bomb', kind: 'item', itemId: 'mine_bomb', price: 95 },
      { offerId: 'sewer_warp_totem', kind: 'item', itemId: 'farm_warp_totem', price: 160 },
    ],
  },
  livestock: {
    id: 'livestock',
    keeperNpcId: 'lucas',
    supportsSellTab: false,
    titles: {
      'pt-BR': 'Rancho & Feira de Animais de Cinzaverde',
      en: 'Cinzaverde Livestock & Ranch Market',
    },
    subtitles: {
      'pt-BR': 'Construa o Galinheiro ou Celeiro com o Engenheiro Marcos para comprar aves, gado e cavalo.',
      en: 'Build the Coop or Barn with Engineer Marcos to purchase poultry, livestock, and your horse.',
    },
    offers: [
      {
        offerId: 'adopt_chicken',
        kind: 'animal',
        animalSpecies: 'chicken',
        requiredBlueprint: 'coop',
        price: 250,
        names: { 'pt-BR': 'Comprar Galinha Poedeira', en: 'Buy Laying Hen' },
        descriptions: {
          'pt-BR': 'Requer Galinheiro construído. Produz Ovos Frescos diariamente na sua Fazenda.',
          en: 'Requires Chicken Coop built. Produces Fresh Eggs daily on your Farm.',
        },
      },
      {
        offerId: 'adopt_duck',
        kind: 'animal',
        animalSpecies: 'duck',
        requiredBlueprint: 'coop',
        price: 320,
        names: { 'pt-BR': 'Comprar Pato do Riacho', en: 'Buy Brook Duck' },
        descriptions: {
          'pt-BR': 'Requer Galinheiro construído. Produz Ovos de Pato e Penas valiosas.',
          en: 'Requires Chicken Coop built. Produces Duck Eggs and prized Feathers.',
        },
      },
      {
        offerId: 'adopt_goat',
        kind: 'animal',
        animalSpecies: 'goat',
        requiredBlueprint: 'barn',
        price: 480,
        names: { 'pt-BR': 'Comprar Cabra Serrana', en: 'Buy Hill Goat' },
        descriptions: {
          'pt-BR': 'Requer Celeiro / Estábulo construído. Produz Leite de Cabra para queijos finos.',
          en: 'Requires Barn & Stable built. Produces rich Goat Milk for artisan cheese.',
        },
      },
      {
        offerId: 'adopt_sheep',
        kind: 'animal',
        animalSpecies: 'sheep',
        requiredBlueprint: 'barn',
        price: 500,
        names: { 'pt-BR': 'Comprar Ovelha Lanuda', en: 'Buy Woolly Sheep' },
        descriptions: {
          'pt-BR': 'Requer Celeiro / Estábulo construído. Tose com a Tesoura para obter Lã Macia.',
          en: 'Requires Barn & Stable built. Shear with Shears for Soft Wool.',
        },
      },
      {
        offerId: 'adopt_cow',
        kind: 'animal',
        animalSpecies: 'cow',
        requiredBlueprint: 'barn',
        price: 550,
        names: { 'pt-BR': 'Comprar Vaca Leiteira', en: 'Buy Dairy Cow' },
        descriptions: {
          'pt-BR': 'Requer Celeiro / Estábulo construído. Ordenhe com o Balde para fazer Queijo Artesanal!',
          en: 'Requires Barn & Stable built. Milk with the Milk Pail to craft Artisan Cheese!',
        },
      },
      {
        offerId: 'adopt_pig',
        kind: 'animal',
        animalSpecies: 'pig',
        requiredBlueprint: 'barn',
        price: 750,
        names: { 'pt-BR': 'Comprar Porco Trufeiro', en: 'Buy Truffle Pig' },
        descriptions: {
          'pt-BR': 'Requer Celeiro / Estábulo construído. Fareja Trufas da Bruma raríssimas na Fazenda!',
          en: 'Requires Barn & Stable built. Sniffs out rare Mist Truffles across your Farm!',
        },
      },
      {
        offerId: 'adopt_horse',
        kind: 'animal',
        animalSpecies: 'horse',
        requiredBlueprint: 'barn',
        price: 900,
        names: { 'pt-BR': 'Comprar Cavalo de Montaria', en: 'Buy Riding Horse' },
        descriptions: {
          'pt-BR': 'Requer Celeiro / Estábulo construído. Aumenta em +55% sua velocidade ao cavalgar pelo vale!',
          en: 'Requires Barn & Stable built. Boosts your outdoor riding speed by +55% across the valley!',
        },
      },
    ],
  },
  clinic: {
    id: 'clinic',
    keeperNpcId: 'henrique',
    supportsSellTab: false,
    titles: {
      'pt-BR': 'Clínica Médica de Cinzaverde',
      en: 'Cinzaverde Medical Clinic',
    },
    subtitles: {
      'pt-BR': 'Dr. Zenon Arquimedes · Tônicos Energéticos, Elixires de Vigor e chás restauradores.',
      en: 'Dr. Zenon Arquimedes · Energy Tonics, Full Vigor Elixirs, and restorative teas.',
    },
    offers: [
      { offerId: 'clinic_tonic_energy', kind: 'item', itemId: 'tonic_energy_clinic', price: 90 },
      { offerId: 'clinic_elixir_vigor', kind: 'item', itemId: 'elixir_vigor_clinic', price: 210 },
      { offerId: 'clinic_flower_tea', kind: 'item', itemId: 'food_flower_tea', price: 210 },
      { offerId: 'clinic_turnip_soup', kind: 'item', itemId: 'food_turnip_soup', price: 220 },
    ],
  },
  witch: {
    id: 'witch',
    keeperNpcId: 'vespera',
    supportsSellTab: true,
    titles: {
      'pt-BR': 'Caldeirão da Bruxa Vespera',
      en: "Witch Vespera's Cauldron",
    },
    subtitles: {
      'pt-BR': 'Poções mágicas, sementes raras e compra de Cogumelos do Pântano, Pinhas & Frutas Silvestres.',
      en: 'Magic potions, rare seeds, and trade for Swamp Mushrooms, Pinecones & Wild Berries.',
    },
    offers: [
      { offerId: 'witch_swamp_vigor', kind: 'item', itemId: 'potion_swamp_vigor', price: 130 },
      { offerId: 'witch_mist_clarity', kind: 'item', itemId: 'potion_mist_clarity', price: 175 },
      { offerId: 'witch_hat_offer', kind: 'item', itemId: 'gear_witch_hat', price: 480 },
      { offerId: 'witch_seed_strawberry', kind: 'item', itemId: 'seed_wall_strawberry', price: 60 },
      { offerId: 'witch_seed_fennel', kind: 'item', itemId: 'seed_ash_fennel', price: 40 },
      { offerId: 'witch_fert_organic', kind: 'item', itemId: 'fert_organic_bio', price: 65 },
      { offerId: 'witch_warp_totem', kind: 'item', itemId: 'farm_warp_totem', price: 140 },
      // Paper-Doll Arcane Outfits & Gear
      { offerId: 'witch_outfit_alchemist', kind: 'outfit', outfitId: 'outfit_alchemist_robe', price: 480 },
      { offerId: 'witch_hat_paperdoll', kind: 'item', itemId: 'hat_witch', price: 460 },
      { offerId: 'witch_boots_mystic', kind: 'item', itemId: 'boots_mystic', price: 440 },
      { offerId: 'witch_weapon_mystic_staff', kind: 'item', itemId: 'weapon_mystic_staff', price: 640 },
    ],
  },
  pets: {
    id: 'pets',
    keeperNpcId: 'bento',
    supportsSellTab: false,
    titles: {
      'pt-BR': 'Loja de Pets de Cinzaverde',
      en: 'Cinzaverde Pet Shop',
    },
    subtitles: {
      'pt-BR': 'Adote filhotes carinhosos para sua Fazenda! Cuide por 5 dias ou 3 corações para vê-los crescer.',
      en: 'Adopt loving baby pets for your Farm! Care for 5 days or 3 hearts to watch them grow to Adult.',
    },
    offers: [
      {
        offerId: 'pet_adopt_dog',
        kind: 'pet',
        petSpecies: 'cachorro',
        price: 400,
        names: { 'pt-BR': 'Filhote de Cachorro', en: 'Baby Puppy' },
        descriptions: {
          'pt-BR':
            'Filhote leal e brincalhão! Quando crescer para Adulto, fareja e desenterra tesouros extras na Fazenda todos os dias.',
          en: 'Loyal, playful puppy! Once grown to Adult, sniffs out and digs up bonus treasures on your Farm daily.',
        },
      },
      {
        offerId: 'pet_adopt_cat',
        kind: 'pet',
        petSpecies: 'gato',
        price: 400,
        names: { 'pt-BR': 'Filhote de Gato', en: 'Baby Kitten' },
        descriptions: {
          'pt-BR':
            'Gatinho curioso e afetuoso! Quando crescer para Adulto, traz presentes e peixinhos fresquinhos na porta de casa pela manhã.',
          en: 'Curious, affectionate kitten! Once grown to Adult, brings morning gifts and fresh fish to your farmhouse doorstep.',
        },
      },
      {
        offerId: 'pet_adopt_parrot',
        kind: 'pet',
        petSpecies: 'papagaio',
        price: 500,
        names: { 'pt-BR': 'Filhote de Papagaio', en: 'Baby Parrot' },
        descriptions: {
          'pt-BR':
            'Papagaio esmeralda esperto! Quando crescer para Adulto, acompanha você nos mapas externos e sinaliza Cartas Lendárias ou recursos raros próximos.',
          en: 'Clever emerald parrot! Once grown to Adult, accompanies you outdoors and pulses alerts near undiscovered Legend Cards or rare resources.',
        },
      },
      {
        offerId: 'pet_food_special',
        kind: 'item',
        itemId: 'pet_food',
        price: 20,
      },
    ],
  },
};

/**
 * Defensive anti-arbitrage guard: ensures no buyable shop item ever has
 * buy price <= sellPrice (automatically lifting any violating offer to 1.6x sellPrice).
 */
export function enforceNoShopArbitrage(): void {
  for (const shop of Object.values(SHOPS_CATALOG)) {
    for (const offer of shop.offers) {
      if (offer.kind === 'item' && offer.itemId) {
        const sellPrice = ITEM_CATALOG[offer.itemId]?.sellPrice;
        if (typeof sellPrice === 'number' && sellPrice > 0 && offer.price <= sellPrice) {
          offer.price = Math.ceil(sellPrice * 1.6);
        }
      }
    }
  }
}

enforceNoShopArbitrage();

export interface ArcadePrizeEntry {
  id: string;
  ticketCost: number;
  kind: 'furniture' | 'item';
  furnitureId?: FurnitureId;
  itemId?: ItemId;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
}

export const ARCADE_PRIZE_CATALOG: readonly ArcadePrizeEntry[] = [
  {
    id: 'prize_slime_plush',
    ticketCost: 80,
    kind: 'furniture',
    furnitureId: 'plush_mist_slime',
    names: { 'pt-BR': 'Pelúcia de Slime da Névoa', en: 'Mist Slime Plushie' },
    descriptions: {
      'pt-BR': 'Decoração exclusiva e fofinha para sua Casa na Fazenda Raiz-Funda!',
      en: 'Exclusive cozy plushie decoration installed inside your Farmhouse!',
    },
  },
  {
    id: 'prize_gamer_trophy',
    ticketCost: 140,
    kind: 'furniture',
    furnitureId: 'trophy_gamer_cinzaverde',
    names: { 'pt-BR': 'Troféu Gamer de Cinzaverde', en: 'Cinzaverde Gamer Trophy' },
    descriptions: {
      'pt-BR': 'Troféu dourado de campeão de fliperama exposto com destaque na sua Casa.',
      en: 'Golden arcade champion trophy displayed proudly inside your Farmhouse.',
    },
  },
  {
    id: 'prize_lucky_ring',
    ticketCost: 180,
    kind: 'item',
    itemId: 'gear_lucky_ring',
    names: { 'pt-BR': 'Anel da Sorte', en: 'Lucky Ring' },
    descriptions: {
      'pt-BR': 'Amuleto equipável (+4 Sorte/Sab., +6% Velocidade, +2 DEF, +10 HP)!',
      en: 'Equippable amulet (+4 Luck/Wis, +6% Speed, +2 DEF, +10 HP)!',
    },
  },
  {
    id: 'prize_mine_bomb',
    ticketCost: 35,
    kind: 'item',
    itemId: 'mine_bomb',
    names: { 'pt-BR': 'Bomba das Minas', en: 'Mine Bomb' },
    descriptions: {
      'pt-BR': 'Explode rochas em área nas Catacumbas. Pode ser trocada várias vezes!',
      en: 'Blasts rocks in an area inside the Catacombs. Repeatable prize!',
    },
  },
];
