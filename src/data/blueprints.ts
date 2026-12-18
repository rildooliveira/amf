import type { BuildingUpgradeId, Language } from '../game/config';
import type { ItemId } from '../game/farming';

export type FarmBlueprintId = 'coop' | 'barn' | 'well_silo' | 'house_upgrade' | 'shipyard' | 'farm_stone_road';

export interface BlueprintMaterialCost {
  itemId: ItemId;
  quantity: number;
}

export interface FarmBlueprintDef {
  id: FarmBlueprintId;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  benefitLabels: Record<Language, string>;
  costGold: number;
  materials: BlueprintMaterialCost[];
}

export interface BuildingLevelTierDef {
  level: 1 | 2 | 3;
  names: Record<Language, string>;
  descriptions: Record<Language, string>;
  benefitLabels: Record<Language, string>;
  costGold: number;
  materials: BlueprintMaterialCost[];
}

export interface BuildingUpgradeLineDef {
  id: BuildingUpgradeId;
  legacyBlueprintId?: FarmBlueprintId;
  names: Record<Language, string>;
  category: 'farm' | 'village';
  tiers: readonly BuildingLevelTierDef[];
}

export const BUILDING_UPGRADE_CATALOG: readonly BuildingUpgradeLineDef[] = [
  {
    id: 'house',
    legacyBlueprintId: 'house_upgrade',
    names: { 'pt-BR': 'Casa da Fazenda Raiz-Funda', en: 'Deep-Root Farmhouse' },
    category: 'farm',
    tiers: [
      {
        level: 2,
        names: { 'pt-BR': 'Reforma Nv. 2 — Cozinha & Berçário', en: 'Lv. 2 Upgrade — Kitchen & Nursery' },
        descriptions: {
          'pt-BR': 'Amplia a Casa da Fazenda com cenário Full HD, Fogão de 8 receitas, Prateleira das 20 Pelúcias e Berçário.',
          en: 'Expands the Farmhouse with HD interior, 8-recipe Stove, 20-Plushie Display Shelf, and Nursery.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 2 · Libera Cozinha, Prateleira, Berçário e +20 Energia Máx.',
          en: 'Lv. 2 Visual · Unlocks Kitchen, Display Shelf, Nursery & +20 Max Energy',
        },
        costGold: 2600,
        materials: [
          { itemId: 'wood', quantity: 90 },
          { itemId: 'stone', quantity: 45 },
          { itemId: 'iron_ore', quantity: 6 },
        ],
      },
      {
        level: 3,
        names: { 'pt-BR': 'Reforma Nv. 3 — Mansão de Mármore', en: 'Lv. 3 Upgrade — Marble Manor' },
        descriptions: {
          'pt-BR': 'Reveste a Casa da Fazenda com colunas de mármore da Pedreira e telhado imperial dourado.',
          en: 'Elevates the Farmhouse with Quarry marble columns and a gilded slate roof.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 3 Imperial · +30 Energia Máx. extra e +15% ouro em vendas',
          en: 'Lv. 3 Imperial Visual · Extra +30 Max Energy & +15% shipping value',
        },
        costGold: 4200,
        materials: [
          { itemId: 'wood', quantity: 120 },
          { itemId: 'marble_block', quantity: 12 },
          { itemId: 'gold_ore', quantity: 8 },
        ],
      },
    ],
  },
  {
    id: 'farm_stone_road',
    legacyBlueprintId: 'farm_stone_road',
    names: { 'pt-BR': 'Estrada de Pedra da Fazenda', en: 'Farm Cobblestone Road' },
    category: 'farm',
    tiers: [
      {
        level: 1,
        names: { 'pt-BR': 'Pavimentar Estrada de Pedra (Nv. 1)', en: 'Pave Cobblestone Road (Lv. 1)' },
        descriptions: {
          'pt-BR': 'Contrate o Engenheiro Marcos para pavimentar a estrada de pedra que liga a Casa, a ponte do riacho e a saída para Cinzaverde.',
          en: 'Hire Engineer Marcos to pave the cobblestone road linking your Farmhouse, creek bridge, and Cinzaverde exit.',
        },
        benefitLabels: {
          'pt-BR': 'Pavimentação definitiva na Fazenda · +10% velocidade ao caminhar na estrada',
          en: 'Permanent stone road on Farm · +10% movement speed while walking on stone',
        },
        costGold: 480,
        materials: [
          { itemId: 'stone', quantity: 35 },
          { itemId: 'wood', quantity: 10 },
        ],
      },
    ],
  },
  {
    id: 'coop',
    legacyBlueprintId: 'coop',
    names: { 'pt-BR': 'Galinheiro da Fazenda', en: 'Farm Chicken Coop' },
    category: 'farm',
    tiers: [
      {
        level: 1,
        names: { 'pt-BR': 'Construir Galinheiro (Nv. 1)', en: 'Build Chicken Coop (Lv. 1)' },
        descriptions: {
          'pt-BR': 'Ergue o Galinheiro de madeira com ninhos aquecidos na Fazenda.',
          en: 'Constructs the wooden Chicken Coop with warm nests on your Farm.',
        },
        benefitLabels: {
          'pt-BR': 'Libera criação de Galinhas e Patos (até 4 aves)',
          en: 'Unlocks raising Chickens & Ducks (up to 4 birds)',
        },
        costGold: 650,
        materials: [
          { itemId: 'wood', quantity: 40 },
          { itemId: 'stone', quantity: 20 },
        ],
      },
      {
        level: 2,
        names: { 'pt-BR': 'Reforma Nv. 2 — Galinheiro Grande', en: 'Lv. 2 Upgrade — Big Coop' },
        descriptions: {
          'pt-BR': 'Troca o visual para o Galinheiro Nv. 2 ampliado com incubadora e poleiros duplos.',
          en: 'Upgrades to the expanded Lv. 2 Coop with incubator & double roosts.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 2 · +1 Ovo/Pena extra por coleta diária',
          en: 'Lv. 2 Visual · +1 bonus Egg/Feather on daily harvest',
        },
        costGold: 1350,
        materials: [
          { itemId: 'wood', quantity: 65 },
          { itemId: 'stone', quantity: 35 },
          { itemId: 'copper_ore', quantity: 6 },
        ],
      },
      {
        level: 3,
        names: { 'pt-BR': 'Reforma Nv. 3 — Aviário de Mármore', en: 'Lv. 3 Upgrade — Deluxe Aviary' },
        descriptions: {
          'pt-BR': 'Reforma de luxo com base de mármore e alimentador automático dourado.',
          en: 'Luxury marble-trimmed aviary with gilded automatic feeder.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 3 · Produtos de aves valem +25% mais ouro',
          en: 'Lv. 3 Visual · Poultry produce sells for +25% more gold',
        },
        costGold: 2600,
        materials: [
          { itemId: 'wood', quantity: 80 },
          { itemId: 'marble_block', quantity: 8 },
          { itemId: 'iron_ore', quantity: 8 },
        ],
      },
    ],
  },
  {
    id: 'barn',
    legacyBlueprintId: 'barn',
    names: { 'pt-BR': 'Celeiro / Estábulo', en: 'Barn & Stable' },
    category: 'farm',
    tiers: [
      {
        level: 1,
        names: { 'pt-BR': 'Construir Celeiro / Estábulo (Nv. 1)', en: 'Build Barn & Stable (Lv. 1)' },
        descriptions: {
          'pt-BR': 'Constrói o Estábulo amplo para animais de grande porte e baia de montaria.',
          en: 'Builds the spacious Barn & Stable for livestock and a horse stall.',
        },
        benefitLabels: {
          'pt-BR': 'Libera Vacas, Ovelhas, Porcos, Cabras e Cavalo',
          en: 'Unlocks Cows, Sheep, Pigs, Goats & Horse',
        },
        costGold: 1500,
        materials: [
          { itemId: 'wood', quantity: 80 },
          { itemId: 'stone', quantity: 40 },
          { itemId: 'copper_ore', quantity: 5 },
        ],
      },
      {
        level: 2,
        names: { 'pt-BR': 'Reforma Nv. 2 — Grande Celeiro', en: 'Lv. 2 Upgrade — Big Barn' },
        descriptions: {
          'pt-BR': 'Amplia o Celeiro para o modelo Nv. 2 com sótão de feno e baias aquecidas.',
          en: 'Expands the Barn to Lv. 2 architecture with hayloft & heated stalls.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 2 · +1 Leite/Lã/Trufa extra por coleta diária',
          en: 'Lv. 2 Visual · +1 bonus Milk/Wool/Truffle per daily harvest',
        },
        costGold: 2400,
        materials: [
          { itemId: 'wood', quantity: 100 },
          { itemId: 'stone', quantity: 50 },
          { itemId: 'iron_ore', quantity: 8 },
        ],
      },
      {
        level: 3,
        names: { 'pt-BR': 'Reforma Nv. 3 — Haras Real de Mármore', en: 'Lv. 3 Upgrade — Marble Royal Barn' },
        descriptions: {
          'pt-BR': 'Acabamento nobre de mármore e ferragens de ouro que mantém todo o rebanho radiante.',
          en: 'Noble marble masonry and gilded fittings keeping livestock thriving.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 3 · Amizade animal dobra e derivados valem +25%',
          en: 'Lv. 3 Visual · Double animal friendship & +25% livestock produce value',
        },
        costGold: 4000,
        materials: [
          { itemId: 'wood', quantity: 120 },
          { itemId: 'marble_block', quantity: 10 },
          { itemId: 'gold_ore', quantity: 6 },
        ],
      },
    ],
  },
  {
    id: 'well_silo',
    legacyBlueprintId: 'well_silo',
    names: { 'pt-BR': 'Poço de Pedra & Silo', en: 'Stone Well & Silo' },
    category: 'farm',
    tiers: [
      {
        level: 1,
        names: { 'pt-BR': 'Construir Poço e Silo (Nv. 1)', en: 'Build Well & Silo (Lv. 1)' },
        descriptions: {
          'pt-BR': 'Ergue um Poço cristalino para recarregar o Regador e um Silo de ração.',
          en: 'Builds a fresh Stone Well for refilling the Watering Can and a Feed Silo.',
        },
        benefitLabels: {
          'pt-BR': 'Recarga instantânea do Regador e ração na Fazenda',
          en: 'Instant Watering Can refill & farm feed storage',
        },
        costGold: 750,
        materials: [
          { itemId: 'stone', quantity: 30 },
          { itemId: 'wood', quantity: 20 },
        ],
      },
      {
        level: 2,
        names: { 'pt-BR': 'Reforma Nv. 2 — Silo Reforçado', en: 'Lv. 2 Upgrade — Reinforced Silo' },
        descriptions: {
          'pt-BR': 'Reforça o poço com roldana de ferro e amplia a irrigação natural das lavouras.',
          en: 'Reinforces the well with iron pulley & expands moisture retention.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 2 · 20% de chance das plantações amanhecerem regadas',
          en: 'Lv. 2 Visual · 20% chance crops stay watered overnight',
        },
        costGold: 1400,
        materials: [
          { itemId: 'stone', quantity: 55 },
          { itemId: 'iron_ore', quantity: 6 },
        ],
      },
      {
        level: 3,
        names: { 'pt-BR': 'Reforma Nv. 3 — Fonte de Mármore', en: 'Lv. 3 Upgrade — Marble Fountain Well' },
        descriptions: {
          'pt-BR': 'Transforma o poço em fonte de mármore que revitaliza a fazenda inteira.',
          en: 'Transforms the well into a marble fountain that revitalizes the whole farm.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 3 · Beber/recarregar restaura +25 Energia por dia',
          en: 'Lv. 3 Visual · Refilling at the well restores +25 Energy daily',
        },
        costGold: 2600,
        materials: [
          { itemId: 'marble_block', quantity: 8 },
          { itemId: 'gold_ore', quantity: 4 },
        ],
      },
    ],
  },
  {
    id: 'shipyard',
    legacyBlueprintId: 'shipyard',
    names: { 'pt-BR': 'Estaleiro do Rio', en: 'River Shipyard' },
    category: 'farm',
    tiers: [
      {
        level: 1,
        names: { 'pt-BR': 'Construir Estaleiro (Nv. 1)', en: 'Build River Shipyard (Lv. 1)' },
        descriptions: {
          'pt-BR': 'Restaura o ancoradouro e constrói um barco de cedro nas águas de Cinzaverde.',
          en: 'Restores the riverside dockyard and crafts a cedar skiff.',
        },
        benefitLabels: {
          'pt-BR': 'Restaura o Estaleiro para navegação no rio',
          en: 'Restores the Shipyard for river navigation',
        },
        costGold: 1800,
        materials: [
          { itemId: 'wood', quantity: 80 },
          { itemId: 'stone', quantity: 30 },
          { itemId: 'copper_ore', quantity: 5 },
        ],
      },
      {
        level: 2,
        names: { 'pt-BR': 'Reforma Nv. 2 — Cais Pesqueiro', en: 'Lv. 2 Upgrade — Fishing Pier' },
        descriptions: {
          'pt-BR': 'Adiciona farolete de cobre e armadilhas de pesca junto ao ancoradouro.',
          en: 'Adds copper lanterns and riverside fish traps beside the dock.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 2 · +15% chance de peixes raros em todo o vale',
          en: 'Lv. 2 Visual · +15% rare fish chance across the valley',
        },
        costGold: 2600,
        materials: [
          { itemId: 'wood', quantity: 90 },
          { itemId: 'iron_ore', quantity: 8 },
          { itemId: 'coal', quantity: 10 },
        ],
      },
      {
        level: 3,
        names: { 'pt-BR': 'Reforma Nv. 3 — Porto Fluvial de Mármore', en: 'Lv. 3 Upgrade — Marble River Port' },
        descriptions: {
          'pt-BR': 'Cais monumental que atrai mercadores fluviais a Cinzaverde.',
          en: 'Monumental marble pier drawing river merchants to Cinzaverde.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 3 · Renda comercial diária extra (+120 Ouro/dia)',
          en: 'Lv. 3 Visual · Passive river trade income (+120 Gold/day)',
        },
        costGold: 4200,
        materials: [
          { itemId: 'marble_block', quantity: 10 },
          { itemId: 'gold_ore', quantity: 6 },
        ],
      },
    ],
  },
  {
    id: 'village_shops',
    names: { 'pt-BR': 'Lojas da Praça Central', en: 'Central Square Shops' },
    category: 'village',
    tiers: [
      {
        level: 2,
        names: { 'pt-BR': 'Reforma Nv. 2 — Vitrines & Toldos HD', en: 'Lv. 2 Upgrade — Renovated Storefronts' },
        descriptions: {
          'pt-BR': 'O Engenheiro Marcos renova as fachadas das lojas da Praça Central com madeira tratada e lanternas.',
          en: 'Engineer Marcos renovates the Central Square shop facades with fine timber and lanterns.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 2 na Vila · -8% de desconto nas lojas da cidade',
          en: 'Lv. 2 Town Visual · 8% discount across village shops',
        },
        costGold: 1800,
        materials: [
          { itemId: 'wood', quantity: 70 },
          { itemId: 'stone', quantity: 40 },
          { itemId: 'copper_ore', quantity: 6 },
        ],
      },
      {
        level: 3,
        names: { 'pt-BR': 'Reforma Nv. 3 — Galeria de Mármore', en: 'Lv. 3 Upgrade — Marble Trade Gallery' },
        descriptions: {
          'pt-BR': 'Transforma o comércio da Praça Central em galeria nobre revestida de mármore da Pedreira.',
          en: 'Transforms the Central Square shops into a marble-trimmed commercial gallery.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 3 na Vila · -15% desconto total & +10% lucro nas vendas',
          en: 'Lv. 3 Town Visual · 15% total shop discount & +10% sell bonus',
        },
        costGold: 3600,
        materials: [
          { itemId: 'marble_block', quantity: 10 },
          { itemId: 'iron_ore', quantity: 10 },
          { itemId: 'gold_ore', quantity: 5 },
        ],
      },
    ],
  },
  {
    id: 'workshop',
    names: { 'pt-BR': 'Oficina do Engenheiro Marcos', en: "Engineer Marcos's Workshop" },
    category: 'village',
    tiers: [
      {
        level: 2,
        names: { 'pt-BR': 'Reforma Nv. 2 — Oficina Hidráulica', en: 'Lv. 2 Upgrade — Hydraulic Workshop' },
        descriptions: {
          'pt-BR': 'Instala serras hidráulicas e fornalha a carvão na Oficina de Marcos.',
          en: 'Installs water-powered saws and a coal furnace in Marcos’s Workshop.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 2 · -15% no custo de Ouro em todas as futuras obras',
          en: 'Lv. 2 Visual · 15% Gold discount on all future constructions',
        },
        costGold: 1500,
        materials: [
          { itemId: 'wood', quantity: 60 },
          { itemId: 'iron_ore', quantity: 8 },
          { itemId: 'coal', quantity: 12 },
        ],
      },
      {
        level: 3,
        names: { 'pt-BR': 'Reforma Nv. 3 — Ateliê Imperial de Engenharia', en: 'Lv. 3 Upgrade — Master Engineering Guild' },
        descriptions: {
          'pt-BR': 'Eleva a Oficina ao ápice arquitetônico de Cinzaverde com bancadas de mármore e cristais.',
          en: 'Elevates the Workshop to Cinzaverde’s architectural pinnacle with marble & crystal benches.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 3 · -25% no custo de Ouro nas obras e +25% velocidade em máquinas',
          en: 'Lv. 3 Visual · 25% Gold discount on builds & +25% farm machine speed',
        },
        costGold: 3200,
        materials: [
          { itemId: 'marble_block', quantity: 10 },
          { itemId: 'gold_ore', quantity: 6 },
          { itemId: 'emerald_crystal', quantity: 3 },
        ],
      },
    ],
  },
  {
    id: 'clock_tower',
    names: { 'pt-BR': 'Torre do Relógio da Praça', en: 'Central Square Clock Tower' },
    category: 'village',
    tiers: [
      {
        level: 2,
        names: {
          'pt-BR': 'Reforma Nv. 2 — Torre Imperial Dourada',
          en: 'Lv. 2 Upgrade — Gilded Imperial Clock Tower',
        },
        descriptions: {
          'pt-BR': 'O Engenheiro Marcos restaura toda a alvenaria, vitrais e engrenagens douradas da Torre do Relógio da Praça Central.',
          en: 'Engineer Marcos restores the stonework, stained glass, and gilded clockwork of the Central Square Clock Tower.',
        },
        benefitLabels: {
          'pt-BR': 'Visual HD Reformado na Praça · +10% Ouro em recompensas cívicas e +1 Selo Cívico na inauguração',
          en: 'Reformed HD Square Visual · +10% Civic rewards & +1 Civic Seal on completion',
        },
        costGold: 2200,
        materials: [
          { itemId: 'stone', quantity: 60 },
          { itemId: 'marble_block', quantity: 8 },
          { itemId: 'gold_ore', quantity: 6 },
        ],
      },
    ],
  },
  {
    id: 'bandstand',
    names: { 'pt-BR': 'Palco Central & Coreto da Praça', en: 'Central Bandstand & Gazebo' },
    category: 'village',
    tiers: [
      {
        level: 2,
        names: {
          'pt-BR': 'Reforma Nv. 2 — Palco Nobre & Coreto HD',
          en: 'Lv. 2 Upgrade — Grand Bandstand & Gazebo',
        },
        descriptions: {
          'pt-BR': 'Reconstrói o Coreto central em um Palco Nobre com cúpula ornamentada, lanternas festivas e acústica para os festivais de Cinzaverde.',
          en: 'Rebuilds the central Gazebo into a Grand Bandstand with ornate dome, festive lanterns, and festival acoustics.',
        },
        benefitLabels: {
          'pt-BR': 'Visual HD Reformado na Praça · +20% ganho de Amizade com moradores na Praça Central',
          en: 'Reformed HD Square Visual · +20% Friendship gain with villagers in Central Square',
        },
        costGold: 1900,
        materials: [
          { itemId: 'wood', quantity: 80 },
          { itemId: 'marble_block', quantity: 6 },
          { itemId: 'copper_ore', quantity: 8 },
        ],
      },
    ],
  },
  {
    id: 'civic_buildings',
    names: { 'pt-BR': 'Prédios Públicos (Prefeitura, Clínica & Museu)', en: 'Civic Buildings (Town Hall, Clinic & Museum)' },
    category: 'village',
    tiers: [
      {
        level: 2,
        names: {
          'pt-BR': 'Reforma Nv. 2 — Fachadas Nobres & Iluminação',
          en: 'Lv. 2 Upgrade — Noble Facades & Lanterns',
        },
        descriptions: {
          'pt-BR': 'Renova as fachadas e arcos de pedra da Prefeitura, Clínica Médica, Academia, Igrejas e Museu de Cinzaverde.',
          en: 'Renovates the facades and stone arches of Town Hall, Medical Clinic, Gym, Churches, and the Cinzaverde Museum.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 2 (Exterior & Interior) · +15% desconto na Clínica e +1 Selo Cívico',
          en: 'Lv. 2 Exterior & Interior Visual · 15% off Clinic services & +1 Civic Seal',
        },
        costGold: 2800,
        materials: [
          { itemId: 'wood', quantity: 75 },
          { itemId: 'stone', quantity: 75 },
          { itemId: 'marble_block', quantity: 10 },
        ],
      },
      {
        level: 3,
        names: {
          'pt-BR': 'Reforma Nv. 3 — Monumentos Imperiais de Mármore',
          en: 'Lv. 3 Upgrade — Imperial Marble Landmarks',
        },
        descriptions: {
          'pt-BR': 'Eleva a Prefeitura, Clínica, Igrejas, Academia e Museu ao esplendor máximo de mármore esculpido e vitrais dourados.',
          en: 'Elevates Town Hall, Clinic, Churches, Gym, and Museum to sculpted marble and gilded stained-glass splendor.',
        },
        benefitLabels: {
          'pt-BR': 'Visual Nv. 3 Imperial (Exterior & Interior) · -25% desconto na Clínica e prestígio cívico máximo',
          en: 'Lv. 3 Imperial Exterior & Interior · 25% off Clinic services & peak civic prestige',
        },
        costGold: 4600,
        materials: [
          { itemId: 'marble_block', quantity: 16 },
          { itemId: 'iron_ore', quantity: 12 },
          { itemId: 'gold_ore', quantity: 8 },
        ],
      },
    ],
  },
];

export function getNextBuildingUpgradeTier(
  structureId: BuildingUpgradeId,
  currentLevel: number
): BuildingLevelTierDef | null {
  const line = BUILDING_UPGRADE_CATALOG.find((b) => b.id === structureId);
  if (!line) return null;
  return line.tiers.find((t) => t.level === currentLevel + 1) ?? null;
}

export function getBuildingUpgradeLine(structureId: BuildingUpgradeId): BuildingUpgradeLineDef | null {
  return BUILDING_UPGRADE_CATALOG.find((b) => b.id === structureId) ?? null;
}

// Legacy compatibility catalog
export const FARM_BLUEPRINTS_CATALOG: readonly FarmBlueprintDef[] = [
  {
    id: 'coop',
    names: { 'pt-BR': 'Planta do Galinheiro', en: 'Chicken Coop Blueprint' },
    descriptions: {
      'pt-BR': 'Constrói o Galinheiro de madeira na sua Fazenda e prepara ninhos aquecidos.',
      en: 'Builds the wooden Chicken Coop on your Farm with warm nesting boxes.',
    },
    benefitLabels: {
      'pt-BR': 'Libera a compra e criação de Galinhas e Patos',
      en: 'Unlocks buying & raising Chickens and Ducks',
    },
    costGold: 650,
    materials: [
      { itemId: 'wood', quantity: 40 },
      { itemId: 'stone', quantity: 20 },
    ],
  },
  {
    id: 'barn',
    names: { 'pt-BR': 'Planta do Celeiro / Estábulo', en: 'Barn & Stable Blueprint' },
    descriptions: {
      'pt-BR': 'Constrói um Estábulo amplo para animais de grande porte e baia de montaria.',
      en: 'Builds a spacious Barn & Stable for livestock and a horse stall.',
    },
    benefitLabels: {
      'pt-BR': 'Libera Vacas, Ovelhas, Porcos, Cabras e Cavalo',
      en: 'Unlocks Cows, Sheep, Pigs, Goats, and Horse',
    },
    costGold: 1500,
    materials: [
      { itemId: 'wood', quantity: 80 },
      { itemId: 'stone', quantity: 40 },
      { itemId: 'copper_ore', quantity: 5 },
    ],
  },
  {
    id: 'well_silo',
    names: { 'pt-BR': 'Planta do Poço e Silo', en: 'Stone Well & Silo Blueprint' },
    descriptions: {
      'pt-BR': 'Ergue um Poço de Pedra com água cristalina e um Silo de ração perto da horta.',
      en: 'Constructs a Stone Well for fresh water and a Feed Silo beside your fields.',
    },
    benefitLabels: {
      'pt-BR': 'Recarga instantânea do Regador e ração automática para animais',
      en: 'Instant Watering Can refill & automatic animal feed storage',
    },
    costGold: 750,
    materials: [
      { itemId: 'stone', quantity: 30 },
      { itemId: 'wood', quantity: 20 },
    ],
  },
  {
    id: 'house_upgrade',
    names: { 'pt-BR': 'Planta de Reforma da Casa (Cozinha + Berçário)', en: 'Farmhouse Expansion (Kitchen + Nursery)' },
    descriptions: {
      'pt-BR': 'Amplia a Casa Raiz-Funda com cozinha equipada, quarto aconchegante e berçário.',
      en: 'Expands Deep-Root Farmhouse with a fitted kitchen, cozy loft, and nursery.',
    },
    benefitLabels: {
      'pt-BR': 'Expande a Casa da Fazenda (+20 Energia Máx. e Berçário pronto)',
      en: 'Expands the Farmhouse (+20 Max Energy & Nursery ready)',
    },
    costGold: 2600,
    materials: [
      { itemId: 'wood', quantity: 90 },
      { itemId: 'stone', quantity: 45 },
      { itemId: 'iron_ore', quantity: 6 },
    ],
  },
  {
    id: 'shipyard',
    names: { 'pt-BR': 'Planta do Estaleiro do Rio', en: 'River Shipyard Blueprint' },
    descriptions: {
      'pt-BR': 'Restaura o ancoradouro e constrói um barco de cedro nas águas de Cinzaverde.',
      en: 'Restores the riverside dockyard and crafts a cedar skiff for Cinzaverde waters.',
    },
    benefitLabels: {
      'pt-BR': 'Restaura o Estaleiro para navegação no rio e travessias rápidas',
      en: 'Restores the Shipyard for river navigation & scenic crossings',
    },
    costGold: 1800,
    materials: [
      { itemId: 'wood', quantity: 80 },
      { itemId: 'stone', quantity: 30 },
      { itemId: 'copper_ore', quantity: 5 },
    ],
  },
  {
    id: 'farm_stone_road',
    names: { 'pt-BR': 'Estrada de Pedra da Fazenda', en: 'Farm Cobblestone Road' },
    descriptions: {
      'pt-BR': 'Pavimenta a estrada principal de pedra da sua Fazenda conectando a Casa ao portão leste.',
      en: 'Paves the main cobblestone farm road connecting your Farmhouse to the east gate.',
    },
    benefitLabels: {
      'pt-BR': 'Estrada de pedra concluída na Fazenda (+10% velocidade ao caminhar)',
      en: 'Finished Farm stone road (+10% walking speed on stone)',
    },
    costGold: 480,
    materials: [
      { itemId: 'stone', quantity: 35 },
      { itemId: 'wood', quantity: 10 },
    ],
  },
];

export function getBlueprintById(id: FarmBlueprintId): FarmBlueprintDef | null {
  return FARM_BLUEPRINTS_CATALOG.find((b) => b.id === id) ?? null;
}
