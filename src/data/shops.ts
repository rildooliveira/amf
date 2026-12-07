import type { Language } from '../game/config';
import type { ItemId } from '../game/farming';
import type { NpcId } from '../relationships';

export type ShopId = 'bakery' | 'general' | 'furniture' | 'tailor' | 'beach' | 'forge';

export type FurnitureId =
  | 'rug_rustic'
  | 'bookshelf'
  | 'painting_cinzaverde'
  | 'table_lamp'
  | 'wooden_crib';

export type OutfitId =
  | 'farm_default'
  | 'gothic_overcoat'
  | 'market_vest'
  | 'navigator_cloak';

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

export type ShopOfferKind = 'item' | 'backpack_upgrade' | 'furniture' | 'outfit';

export interface ShopOfferEntry {
  offerId: string;
  kind: ShopOfferKind;
  price: number;
  itemId?: ItemId;
  furnitureId?: FurnitureId;
  outfitId?: OutfitId;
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
      { offerId: 'bakery_ash_fennel', kind: 'item', itemId: 'seed_ash_fennel', price: 45 },
      { offerId: 'bakery_wall_strawberry', kind: 'item', itemId: 'seed_wall_strawberry', price: 80 },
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
      'pt-BR': 'Lucas Vento-Sul · Sementes, Biofertilizante e Mochila Reforçada (+20 Energia Máx).',
      en: 'Lucas South-Wind · Seeds, Bio-Fertilizer, and Reinforced Pack (+20 Max Energy).',
    },
    offers: [
      {
        offerId: 'upgrade_backpack_18',
        kind: 'backpack_upgrade',
        price: 350,
        names: { 'pt-BR': 'Mochila de Expedição (+20 Energia)', en: 'Expedition Pack (+20 Energy)' },
        descriptions: {
          'pt-BR': 'Alças ergonômicas de couro para sua Mochila de 24 slots, concedendo +20 de Energia Máxima.',
          en: 'Ergonomic leather straps for your 24-slot bag, granting +20 Max Energy permanently.',
        },
      },
      { offerId: 'gen_axe', kind: 'item', itemId: 'axe', price: 85 },
      { offerId: 'gen_bio_fert', kind: 'item', itemId: 'fert_organic_bio', price: 120 },
      { offerId: 'gen_mist_turnip', kind: 'item', itemId: 'seed_mist_turnip', price: 20 },
      { offerId: 'gen_golden_wheat', kind: 'item', itemId: 'seed_golden_wheat', price: 30 },
      { offerId: 'gen_ash_fennel', kind: 'item', itemId: 'seed_ash_fennel', price: 45 },
      { offerId: 'gen_wall_strawberry', kind: 'item', itemId: 'seed_wall_strawberry', price: 80 },
    ],
  },
  furniture: {
    id: 'furniture',
    keeperNpcId: 'rafael',
    supportsSellTab: false,
    titles: {
      'pt-BR': 'Marcenaria & Decoração Lenha-Forte',
      en: 'Strong-Wood Furniture & Decor',
    },
    subtitles: {
      'pt-BR': 'Rafael Lenha-Forte · Móveis instalados diretamente no interior da sua casa.',
      en: 'Rafael Strong-Wood · Furniture placed directly inside your farmhouse.',
    },
    offers: [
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
      { offerId: 'forge_sword_iron', kind: 'item', itemId: 'gear_sword_iron', price: 300 },
      { offerId: 'forge_sword_mist', kind: 'item', itemId: 'gear_sword_mist', price: 950 },
      { offerId: 'forge_helmet_iron', kind: 'item', itemId: 'gear_helmet_iron', price: 250 },
      { offerId: 'forge_armor_plate', kind: 'item', itemId: 'gear_armor_plate', price: 550 },
      { offerId: 'forge_boots_iron', kind: 'item', itemId: 'gear_boots_iron', price: 300 },
      { offerId: 'forge_amulet_mist', kind: 'item', itemId: 'gear_amulet_mist', price: 420 },
    ],
  },
};
