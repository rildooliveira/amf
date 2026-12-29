import type { AssetKey } from './assetManager';
import type { GenderId } from './characterCreator';
import type { Language } from './game/config';
import { hasEntitlement } from './game/entitlements';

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
  /** Optional real HD PNG asset key for wardrobe card & character overlay */
  iconAssetKey?: AssetKey;
  /**
   * Optional dedicated Ragnarok HD 4x4 (1024x1024 RGBA) body spritesheet AssetKey in
   * `public/assets/sprites/player/ragnarok_hd/` for store/paid outfits (single sheet or per-gender map).
   */
  outfitSheetKey?: AssetKey | Partial<Record<GenderId, AssetKey>>;
  /** Optional outfit tunic palette RGB (null = preserve native classic forest green) */
  outfitTintRgb?: CosmeticRgb | null;
  /** Optional weapon swing/blade visual accent color */
  weaponGlowHex?: string;
  /** Optional wearable accessory render mode */
  accessoryKind?:
    | 'none'
    | 'straw_hat'
    | 'witch_hat'
    | 'winged_boots'
    | 'emerald_shadow_amulet'
    | 'mist_cloak'
    | 'emerald_aura'
    | 'solar_crown';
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
    outfitSheetKey: 'ragnarokHdBody_ardosia_nevoa',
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
    outfitSheetKey: 'ragnarokHdBody_curador_museu',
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
    outfitSheetKey: 'ragnarokHdBody_terracota_colheita',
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
    outfitSheetKey: 'ragnarokHdBody_ameixa_noturna',
    outfitTintRgb: { r: 132, g: 64, b: 120 },
    unlockGold: 350,
  },
  {
    id: 'traje_couro_explorador',
    names: { 'pt-BR': 'Túnica de Couro do Explorador', en: 'Explorer Leather Tunic' },
    descriptions: {
      'pt-BR': 'Traje de couro marrom com fivelas douradas perfeito para expedições na Pedreira e Bosque.',
      en: 'Brown leather traveler tunic with brass buckles built for Quarry & Woods expeditions.',
    },
    category: 'traje',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#8C5B38',
    iconAssetKey: 'outfitTunicaCouro',
    outfitSheetKey: 'ragnarokHdBody_couro_explorador',
    outfitTintRgb: { r: 146, g: 94, b: 56 },
  },
  {
    id: 'traje_casaco_nobre_gotico',
    names: { 'pt-BR': 'Casaco Nobre Gótico', en: 'Gothic Noble Coat' },
    descriptions: {
      'pt-BR': 'Sobretudo elegante em carmesim escuro e veludo grafite, marca da alta sociedade de Cinzaverde.',
      en: 'Aristocratic dark-crimson and slate velvet overcoat of Cinzaverde high society.',
    },
    category: 'traje',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#6E2538',
    iconAssetKey: 'outfitCasacoNobre',
    outfitSheetKey: 'ragnarokHdBody_casaco_nobre_gotico',
    outfitTintRgb: { r: 118, g: 38, b: 58 },
    unlockGold: 420,
  },
  {
    id: 'traje_armadura_cristal_bruma',
    names: { 'pt-BR': 'Armadura de Cristal da Bruma', en: 'Mist Crystal Armor' },
    descriptions: {
      'pt-BR': 'Visual de placas cristalinas esmeralda forjadas nas profundezas das Minas.',
      en: 'Crystalline emerald-mist armor visual forged from the deep Mines.',
    },
    category: 'traje',
    rarity: 'epico',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#2FA687',
    iconAssetKey: 'outfitArmaduraCristal',
    outfitSheetKey: 'ragnarokHdBody_armadura_cristal_bruma',
    outfitTintRgb: { r: 46, g: 168, b: 142 },
    unlockGold: 780,
  },
  {
    id: 'traje_real_gala',
    names: { 'pt-BR': 'Traje Real de Gala', en: 'Royal Gala Ensemble' },
    descriptions: {
      'pt-BR': 'Traje de gala azul-real com detalhes dourados ideal para festivais e casamentos.',
      en: 'Royal-blue gala attire with gilded trim ideal for seasonal festivals and weddings.',
    },
    category: 'traje',
    rarity: 'mitico',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#2B4C8C',
    iconAssetKey: 'outfitTrajeRealGala',
    outfitSheetKey: 'ragnarokHdBody_real_gala',
    outfitTintRgb: { r: 48, g: 82, b: 152 },
    unlockGold: 950,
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
    iconAssetKey: 'outfitArmaduraCristal',
    outfitSheetKey: 'ragnarokHdBody_guardiao_bruma',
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
    iconAssetKey: 'outfitTrajeRealGala',
    outfitSheetKey: 'ragnarokHdBody_alquimista_real',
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
    id: 'arma_adaga_sombras',
    names: { 'pt-BR': 'Visual Adaga das Sombras', en: 'Shadow Dagger Finish' },
    descriptions: {
      'pt-BR': 'Aplica trilha sombria violeta inspirada na Adaga das Sombras dos Esgotos.',
      en: 'Applies a dark-violet slash finish inspired by the Sewer Shadow Dagger.',
    },
    category: 'armamento_visual',
    rarity: 'epico',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#8E52D4',
    iconAssetKey: 'weaponAdagaSombras',
    weaponGlowHex: '#B469F5',
    unlockGold: 520,
  },
  {
    id: 'arma_arco_bosque',
    names: { 'pt-BR': 'Visual Arco Esmeralda do Bosque', en: 'Emerald Forest Bow Finish' },
    descriptions: {
      'pt-BR': 'Reveste disparos e golpes com energia verdejante do Bosque dos Sussurros.',
      en: 'Infuses arrows and swings with emerald energy from Whispering Woods.',
    },
    category: 'armamento_visual',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#3FE0A0',
    iconAssetKey: 'weaponArcoBosque',
    weaponGlowHex: '#3FE0A0',
    unlockGold: 380,
  },
  {
    id: 'arma_solar_antigo',
    names: { 'pt-BR': 'Espada Solar Mítica (Visual)', en: 'Mythic Solar Sword (Skin)' },
    descriptions: {
      'pt-BR': 'Acabamento mítico banhado em luz dourada solar para sua espada e arsenal.',
      en: 'Mythic sun-gilded finish for your sword and weapon swings.',
    },
    category: 'armamento_visual',
    rarity: 'mitico',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#F2C96B',
    iconAssetKey: 'weaponEspadaSolarMitica',
    weaponGlowHex: '#FFE27A',
    unlockGold: 1100,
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
    names: { 'pt-BR': 'Chapéu de Palha do Fazendeiro', en: 'Farmer Straw Hat' },
    descriptions: {
      'pt-BR': 'Chapéu artesanal de palha dourada com fita verde, perfeito para dias de colheita.',
      en: 'Handwoven golden straw hat with a green ribbon, perfect for harvest days.',
    },
    category: 'acessorio',
    rarity: 'comum',
    origin: 'jogo',
    defaultUnlocked: true,
    swatchHex: '#DFB664',
    iconAssetKey: 'accChapeuPalha',
    accessoryKind: 'straw_hat',
  },
  {
    id: 'acessorio_chapeu_bruxo',
    names: { 'pt-BR': 'Chapéu de Bruxo da Bruma', en: 'Mist Witch Hat' },
    descriptions: {
      'pt-BR': 'Chapéu místico de aba larga com fivela dourada da Bruxa Vespera.',
      en: 'Wide-brimmed mystic pointed hat with golden buckle from Witch Vespera.',
    },
    category: 'acessorio',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#4E3B6E',
    iconAssetKey: 'accChapeuBruxo',
    accessoryKind: 'witch_hat',
    unlockGold: 360,
  },
  {
    id: 'acessorio_botas_aladas',
    names: { 'pt-BR': 'Botas Aladas de Couro', en: 'Winged Leather Boots' },
    descriptions: {
      'pt-BR': 'Botas de couro com pequenas asas douradas visíveis nos pés do personagem.',
      en: 'Leather boots adorned with golden wings visible on your character’s feet.',
    },
    category: 'acessorio',
    rarity: 'raro',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#A66B3C',
    iconAssetKey: 'accBotasAladas',
    accessoryKind: 'winged_boots',
    unlockGold: 420,
  },
  {
    id: 'acessorio_amuleto_esmeralda_sombras',
    names: { 'pt-BR': 'Amuleto Esmeralda das Sombras', en: 'Shadow Emerald Amulet' },
    descriptions: {
      'pt-BR': 'Amuleto esmeralda luminoso que envolve o protagonista com aura verdejante.',
      en: 'Luminous dark-emerald pendant enveloping your character in an emerald shimmer.',
    },
    category: 'acessorio',
    rarity: 'epico',
    origin: 'jogo',
    defaultUnlocked: false,
    swatchHex: '#28C48B',
    iconAssetKey: 'accAmuletoEsmeralda',
    accessoryKind: 'emerald_shadow_amulet',
    unlockGold: 620,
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

/**
 * Resolves an optional dedicated complete 4x4 (512x512) outfit spritesheet AssetKey
 * configured via `CosmeticItemDef.outfitSheetKey`, supporting both a single sheet key
 * and a per-gender sheet map (`male` / `female` / `other`).
 */
export function resolveCosmeticOutfitSheetKey(
  outfitId: string | null | undefined,
  gender: GenderId = 'male'
): AssetKey | null {
  const item = getCosmeticById(outfitId);
  if (!item?.outfitSheetKey) return null;
  if (typeof item.outfitSheetKey === 'string') {
    return item.outfitSheetKey;
  }
  return (
    item.outfitSheetKey[gender] ??
    item.outfitSheetKey.male ??
    item.outfitSheetKey.female ??
    item.outfitSheetKey.other ??
    null
  );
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

export function isCosmeticUnlocked(
  item: CosmeticItemDef,
  saveUnlockedIds: readonly string[]
): boolean {
  if (item.defaultUnlocked) return true;
  if (item.origin === 'loja_especial') {
    return hasEntitlement(item.id);
  }
  return saveUnlockedIds.includes(item.id);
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
      if (!candidate) continue;
      const itemDef = getCosmeticById(candidate);
      if (
        itemDef &&
        (unlocked.has(candidate) ||
          (itemDef.origin === 'loja_especial' && hasEntitlement(candidate)))
      ) {
        equipped[cat] = candidate;
      }
    }
  }
  return {
    unlockedIds: Array.from(unlocked),
    equipped,
  };
}
