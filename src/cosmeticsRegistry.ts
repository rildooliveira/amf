import type { Language } from './game/config';

export type CosmeticCategory = 'traje' | 'armamento_visual' | 'acessorio' | 'decoracao';
export type CosmeticRarity = 'comum' | 'raro' | 'epico' | 'mitico';
export type CosmeticOrigin = 'jogo' | 'loja_especial';

export interface CosmeticRgb {
  r: number;
  g: number;
  b: number;
}

export interface CosmeticItemDef {
  id: string;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  category: CosmeticCategory;
  rarity: CosmeticRarity;
  origin: CosmeticOrigin;
  defaultUnlocked: boolean;
  /** Preview swatch accent */
  swatchHex: string;
  /** Optional outfit tunic palette RGB (null = preserve native classic forest green) */
  outfitTintRgb?: CosmeticRgb | null;
  /** Optional weapon swing/blade visual accent color */
  weaponGlowHex?: string;
  /** Optional wearable accessory render mode */
  accessoryKind?: 'none' | 'straw_hat' | 'mist_cloak' | 'emerald_aura' | 'solar_crown';
  /** Optional farmhouse visual decoration tag */
  decorationStyle?: 'default' | 'botanical_rug' | 'crystal_trophy' | 'plushie_sanctuary';
  /** Optional in-game gold unlock cost for Jogo items (undefined = starter/special) */
  unlockGold?: number;
}

export interface CosmeticsState {
  unlockedIds: string[];
  equipped: Record<CosmeticCategory, string | null>;
}

export const COSMETIC_CATEGORIES: readonly CosmeticCategory[] = [
  'traje',
  'armamento_visual',
  'acessorio',
  'decoracao',
];

export const COSMETIC_CATEGORY_LABELS: Record<CosmeticCategory, Record<Language, string>> = {
  traje: { 'pt-BR': 'Trajes', en: 'Outfits' },
  armamento_visual: { 'pt-BR': 'Armamentos', en: 'Weapon Skins' },
  acessorio: { 'pt-BR': 'Acessórios', en: 'Accessories' },
  decoracao: { 'pt-BR': 'Decoração', en: 'Home Decor' },
};

export const COSMETIC_RARITY_META: Record<
  CosmeticRarity,
  { labels: Record<Language, string>; color: string; border: string }
> = {
  comum: {
    labels: { 'pt-BR': 'Comum', en: 'Common' },
    color: '#D5CCB8',
    border: '#7C7262',
  },
  raro: {
    labels: { 'pt-BR': 'Raro', en: 'Rare' },
    color: '#6EC6E6',
    border: '#3C8DB0',
  },
  epico: {
    labels: { 'pt-BR': 'Épico', en: 'Epic' },
    color: '#C48BFF',
    border: '#8E52D4',
  },
  mitico: {
    labels: { 'pt-BR': 'Mítico', en: 'Mythic' },
    color: '#E8A849',
    border: '#D9962B',
  },
};

export const COSMETIC_ORIGIN_LABELS: Record<CosmeticOrigin, Record<Language, string>> = {
  jogo: { 'pt-BR': 'Jogo', en: 'In-Game' },
  loja_especial: { 'pt-BR': 'Loja Especial', en: 'Special Store' },
};

/**
 * Commercial-ready Cosmetics & Visual Skins Registry.
 * Supports 4 independent slots (`traje`, `armamento_visual`, `acessorio`, `decoracao`),
 * rarity tiers, unlock provenance (`jogo` vs `loja_especial`), and 3 free starter outfits.
 */
export const COSMETICS_CATALOG: readonly CosmeticItemDef[] = [
  // ===== 1. TRAJES (3 Free Starter Outfits + Expandable Store/Reward Skins) =====
  {
    id: 'traje_classico_vale',
    names: { 'pt-BR': 'Túnica Clássica do Vale', en: 'Classic Valley Tunic' },
    descriptions: {
      'pt-BR': 'Traje inicial tradicional em verde-musgo de Cinzaverde. Confortável para qualquer estação.',
      en: 'Traditional Cinzaverde moss-green starter tunic. Comfortable in every season.',
    },
    category: 'traje',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#4E7A56',
    outfitTintRgb: null,
  },
  {
    id: 'traje_ardosia_nevoa',
    names: { 'pt-BR': 'Túnica Ardósia da Névoa', en: 'Mist Slate Tunic' },
    descriptions: {
      'pt-BR': 'Tecido azul-ardósia inspirado no cais de Cinzaverde. Gratuito para todos os pioneiros.',
      en: 'Slate-blue cloth inspired by Cinzaverde Pier. Free for all pioneers.',
    },
    category: 'traje',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#4B7199',
    outfitTintRgb: { r: 72, g: 108, b: 148 },
  },
  {
    id: 'traje_curador_museu',
    names: { 'pt-BR': 'Traje do Curador Real', en: 'Royal Curator Attire' },
    descriptions: {
      'pt-BR': 'Sobretudo bordô-dourado exclusivo desbloqueado ao doar 6 peças raras ao Museu de Cinzaverde.',
      en: 'Exclusive burgundy-and-gold coat unlocked by donating 6 rare specimens to the Cinzaverde Museum.',
    },
    category: 'traje',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#923444',
    outfitTintRgb: { r: 148, g: 52, b: 68 },
  },
  {
    id: 'traje_terracota_colheita',
    names: { 'pt-BR': 'Túnica Terracota da Colheita', en: 'Harvest Terracotta Tunic' },
    descriptions: {
      'pt-BR': 'Tingida com argila quente e especiarias de outono. Gratuita desde o primeiro dia.',
      en: 'Dyed with warm clay and autumn spices. Free from day one.',
    },
    category: 'traje',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#B85A42',
    outfitTintRgb: { r: 184, g: 88, b: 62 },
  },
  {
    id: 'traje_ameixa_noturna',
    names: { 'pt-BR': 'Veste Ameixa do Crepúsculo', en: 'Twilight Plum Garb' },
    descriptions: {
      'pt-BR': 'Elegante túnica roxo-vinho costurada para noites musicais na Taberna.',
      en: 'Elegant wine-plum tunic tailored for musical evenings at the Tavern.',
    },
    category: 'traje',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#84467C',
    outfitTintRgb: { r: 132, g: 64, b: 120 },
    unlockGold: 350,
  },
  {
    id: 'traje_guardiao_bruma',
    names: { 'pt-BR': 'Manto do Guardião da Bruma', en: 'Mist Warden Mantle' },
    descriptions: {
      'pt-BR': 'Túnica esmeralda-turquesa tecida com fios luminescentes das minas profundas.',
      en: 'Emerald-turquoise tunic woven with luminescent threads from the deep mines.',
    },
    category: 'traje',
    rarity: 'epico',
    origin: 'loja_especial',
    defaultUnlocked: false,
    swatchHex: '#2FA687',
    outfitTintRgb: { r: 44, g: 162, b: 132 },
  },
  {
    id: 'traje_alquimista_real',
    names: { 'pt-BR': 'Traje Dourado de Alistair', en: 'Alistair Gilded Attire' },
    descriptions: {
      'pt-BR': 'Edição lendária em dourado e marfim reservada para pacotes futuros da Loja Especial.',
      en: 'Legendary gold-and-ivory edition reserved for future Special Store collections.',
    },
    category: 'traje',
    rarity: 'mitico',
    origin: 'loja_especial',
    defaultUnlocked: false,
    swatchHex: '#D9A74A',
    outfitTintRgb: { r: 212, g: 162, b: 74 },
  },

  // ===== 2. ARMAMENTO VISUAL (Sword, Pickaxe & Axe Visual Skins) =====
  {
    id: 'arma_aco_classico',
    names: { 'pt-BR': 'Aço Forjado Clássico', en: 'Classic Forged Steel' },
    descriptions: {
      'pt-BR': 'Acabamento tradicional das ferramentas e espadas forjadas em Cinzaverde.',
      en: 'Traditional finish for tools and blades forged in Cinzaverde.',
    },
    category: 'armamento_visual',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#B8C4D4',
    weaponGlowHex: '#D6E2F0',
  },
  {
    id: 'arma_gume_esmeralda',
    names: { 'pt-BR': 'Gume de Cristal da Bruma', en: 'Mist Crystal Edge' },
    descriptions: {
      'pt-BR': 'Envolve golpes de Espada, Picareta e Machado com centelhas esmeralda.',
      en: 'Infuses Sword, Pickaxe, and Axe swings with shimmering emerald sparks.',
    },
    category: 'armamento_visual',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#3FE0A0',
    weaponGlowHex: '#3FE0A0',
    unlockGold: 450,
  },
  {
    id: 'arma_obsidiana_rubi',
    names: { 'pt-BR': 'Forja de Obsidiana & Brasa', en: 'Obsidian & Ember Forge' },
    descriptions: {
      'pt-BR': 'Skin visual sombria com trilha incandescente para armas e ferramentas.',
      en: 'Dark obsidian weapon & tool finish leaving warm ember trails.',
    },
    category: 'armamento_visual',
    rarity: 'epico',
    origin: 'loja_especial',
    defaultUnlocked: false,
    swatchHex: '#C95A3A',
    weaponGlowHex: '#FF7D45',
  },
  {
    id: 'arma_solar_antigo',
    names: { 'pt-BR': 'Arsenal Solar de Alistair', en: 'Alistair Solar Arsenal' },
    descriptions: {
      'pt-BR': 'Acabamento mítico banhado em luz dourada para Espada, Picareta e Machado.',
      en: 'Mythic sun-gilded finish for Sword, Pickaxe, and Axe.',
    },
    category: 'armamento_visual',
    rarity: 'mitico',
    origin: 'loja_especial',
    defaultUnlocked: false,
    swatchHex: '#F2C96B',
    weaponGlowHex: '#FFE27A',
  },

  // ===== 3. ACESSÓRIOS (Hats, Capes & Subtle Auras) =====
  {
    id: 'acessorio_nenhum',
    names: { 'pt-BR': 'Sem Acessório', en: 'No Accessory' },
    descriptions: {
      'pt-BR': 'Exibe seu penteado natural sem chapéu, capa ou aura extra.',
      en: 'Displays your natural hairstyle with no extra hat, cape, or aura.',
    },
    category: 'acessorio',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#6E6458',
    accessoryKind: 'none',
  },
  {
    id: 'acessorio_chapeu_palha',
    names: { 'pt-BR': 'Chapéu de Palha do Vale', en: 'Valley Straw Hat' },
    descriptions: {
      'pt-BR': 'Chapéu artesanal de palha dourada com fita verde, perfeito para dias de colheita.',
      en: 'Handwoven golden straw hat with a green ribbon, perfect for harvest days.',
    },
    category: 'acessorio',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#DFB664',
    accessoryKind: 'straw_hat',
  },
  {
    id: 'acessorio_capa_nevoa',
    names: { 'pt-BR': 'Capa Curta da Bruma', en: 'Short Mist Cloak' },
    descriptions: {
      'pt-BR': 'Capa de viajante azul-noturno que acompanha o movimento ao caminhar pelo vale.',
      en: 'Midnight-blue traveler cloak that sways gently as you walk across the valley.',
    },
    category: 'acessorio',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#355370',
    accessoryKind: 'mist_cloak',
    unlockGold: 400,
  },
  {
    id: 'acessorio_aura_esmeralda',
    names: { 'pt-BR': 'Aura Sutil de Vaga-lumes', en: 'Subtle Firefly Aura' },
    descriptions: {
      'pt-BR': 'Partículas suaves de vaga-lumes esmeralda orbitam ao redor do protagonista.',
      en: 'Gentle emerald firefly motes drift softly around your character.',
    },
    category: 'acessorio',
    rarity: 'epico',
    origin: 'loja_especial',
    defaultUnlocked: false,
    swatchHex: '#3FE0A0',
    accessoryKind: 'emerald_aura',
  },
  {
    id: 'acessorio_coroa_solar',
    names: { 'pt-BR': 'Diadema do Sol Antigo', en: 'Ancient Sun Diadem' },
    descriptions: {
      'pt-BR': 'Coroa delicada dourada com brilho sereno, reservada à coleção mítica.',
      en: 'Delicate golden crown with a serene shimmer, reserved for the mythic collection.',
    },
    category: 'acessorio',
    rarity: 'mitico',
    origin: 'loja_especial',
    defaultUnlocked: false,
    swatchHex: '#F4C95D',
    accessoryKind: 'solar_crown',
  },

  // ===== 4. DECORAÇÃO DA CASA (Furniture Themes & Plushie Showcases) =====
  {
    id: 'deco_casa_rustica',
    names: { 'pt-BR': 'Decoração Rústica Padrão', en: 'Classic Rustic Interior' },
    descriptions: {
      'pt-BR': 'Ambiente acolhedor original da Casa Raiz-Funda.',
      en: 'Warm original interior atmosphere of Deep-Root Farmhouse.',
    },
    category: 'decoracao',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#8C6244',
    decorationStyle: 'default',
  },
  {
    id: 'deco_tapete_botanico',
    names: { 'pt-BR': 'Conjunto Botânico da Primavera', en: 'Spring Botanical Set' },
    descriptions: {
      'pt-BR': 'Tapetes florais e vasos de hera que deixam a casa mais viva e aromática.',
      en: 'Floral rugs and ivy planters that brighten your farmhouse interior.',
    },
    category: 'decoracao',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#4E8F5B',
    decorationStyle: 'botanical_rug',
    unlockGold: 320,
  },
  {
    id: 'deco_trofeu_cristal',
    names: { 'pt-BR': 'Luminária & Pedestal de Cristal', en: 'Crystal Pedestal & Lantern' },
    descriptions: {
      'pt-BR': 'Decoração especial inspirada nos cristais luminosos do 5º andar das Minas.',
      en: 'Special decor inspired by the glowing crystals of Floor 5 in the Mines.',
    },
    category: 'decoracao',
    rarity: 'epico',
    origin: 'loja_especial',
    defaultUnlocked: false,
    swatchHex: '#4ADBC8',
    decorationStyle: 'crystal_trophy',
  },
  {
    id: 'deco_santuario_pelucias',
    names: { 'pt-BR': 'Galeria Real de Pelúcias', en: 'Royal Plushie Showcase' },
    descriptions: {
      'pt-BR': 'Estante iluminada especial para exibir sua coleção de pelúcias do Fliperama.',
      en: 'Illuminated display theme crafted to showcase your Arcade plushie collection.',
    },
    category: 'decoracao',
    rarity: 'mitico',
    origin: 'loja_especial',
    defaultUnlocked: false,
    swatchHex: '#E8A849',
    decorationStyle: 'plushie_sanctuary',
  },
];

export function getCosmeticById(id: string | null | undefined): CosmeticItemDef | null {
  if (!id) return null;
  return COSMETICS_CATALOG.find((c) => c.id === id) ?? null;
}

export function getCosmeticsByCategory(category: CosmeticCategory): CosmeticItemDef[] {
  return COSMETICS_CATALOG.filter((c) => c.category === category);
}

export function createDefaultCosmeticsState(): CosmeticsState {
  const unlockedIds = COSMETICS_CATALOG.filter((c) => c.defaultUnlocked).map((c) => c.id);
  return {
    unlockedIds,
    equipped: {
      traje: 'traje_classico_vale',
      armamento_visual: 'arma_aco_classico',
      acessorio: 'acessorio_nenhum',
      decoracao: 'deco_casa_rustica',
    },
  };
}

export function normalizeCosmeticsState(raw?: Partial<CosmeticsState> | null): CosmeticsState {
  const def = createDefaultCosmeticsState();
  if (!raw) return def;
  const unlocked = new Set<string>(def.unlockedIds);
  if (Array.isArray(raw.unlockedIds)) {
    for (const id of raw.unlockedIds) {
      if (getCosmeticById(id)) unlocked.add(id);
    }
  }
  const equipped: Record<CosmeticCategory, string | null> = { ...def.equipped };
  if (raw.equipped) {
    for (const cat of COSMETIC_CATEGORIES) {
      const candidate = raw.equipped[cat];
      if (candidate && unlocked.has(candidate)) {
        equipped[cat] = candidate;
      }
    }
  }
  return {
    unlockedIds: Array.from(unlocked),
    equipped,
  };
}
