import { AssetKey } from '../assetManager';
import { Language, MapId, WORLD } from './config';

export type CardSeason = 'spring' | 'summer' | 'autumn' | 'winter';

export interface LegendCardDefinition {
  id: number;
  roman: string;
  season: CardSeason;
  accentColor: string;
  assetKey?: AssetKey;
  names: Record<Language, string>;
  titles: Record<Language, string>;
  region: Record<Language, string>;
  lore: Record<Language, string>;
  passiveBonus: Record<Language, string>;
  hint: Record<Language, string>;
}

export interface WorldCardPickup {
  cardId: number;
  mapId: MapId;
  x: number;
  y: number;
  interactRadius: number;
  collected: boolean;
  /** When true, the card only materializes & glows during night (20:00–02:00) */
  nightOnly: boolean;
  /** When true, materializes at dusk/night (after 17:00) */
  eveningOnly?: boolean;
  /** Optional subtle micro-glint reveal radius (in world px, e.g. 64 = 2 tiles) */
  proximityRevealRadius?: number;
}

/**
 * "A Lenda das 12 Cartas" / "The Legend of the 12 Cards" — Alistair Vane's Legacy
 * Card #01 rests by the Ancient Barn's runic threshold (+10% harvest sell value passive).
 * Card #02 ("A Carta do Espantalho Vivo" / "The Living Scarecrow") hides behind the Ancient Barn
 * and ONLY appears & glows in #3FE0A0 at night (20:00–02:00).
 */
export const LEGEND_CARDS_CATALOG: LegendCardDefinition[] = [
  {
    id: 1,
    roman: 'I',
    season: 'spring',
    accentColor: '#3FE0A0',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Semente da Bruma', en: 'The Mist Seed' },
    titles: { 'pt-BR': 'Carta #01 · Primavera', en: 'Card #01 · Spring' },
    region: { 'pt-BR': 'Fazenda Raiz-Funda', en: 'Deep-Root Farm' },
    lore: {
      'pt-BR':
        'Encontrada junto à fresta rúnica do Celeiro Antigo. Dizem que a primeira semente de Alistair Vane germinou sem sol, nutrida apenas pela névoa esmeralda.',
      en: 'Found beside the runic threshold of the Ancient Barn. Legend says Alistair Vane’s first seed sprouted without sunlight, nourished solely by emerald mist.',
    },
    passiveBonus: {
      'pt-BR': '+10% no valor de venda de todas as colheitas.',
      en: '+10% sell value on all harvested crops.',
    },
    hint: {
      'pt-BR': 'Procure um brilho rúnico diante das portas do Celeiro Antigo.',
      en: 'Search for a runic glimmer before the doors of the Ancient Barn.',
    },
  },
  {
    id: 2,
    roman: 'II',
    season: 'spring',
    accentColor: '#3FE0A0',
    assetKey: 'uiCardSealed',
    names: {
      'pt-BR': 'A Carta do Espantalho Vivo',
      en: 'The Living Scarecrow',
    },
    titles: {
      'pt-BR': 'Carta #02 · Noturna (20:00–02:00)',
      en: 'Card #02 · Nocturnal (20:00–02:00)',
    },
    region: {
      'pt-BR': 'Atrás do Celeiro Antigo',
      en: 'Behind the Ancient Barn',
    },
    lore: {
      'pt-BR':
        'Quando Alistair Vane ergueu a última cerca de Raiz-Funda, selou em palha e cinza de lampião uma promessa silenciosa: enquanto a bruma correr atrás do celeiro à noite, Gideão vigiará o Portão Leste — não para afugentar corvos, mas para guardar o caminho de quem retorna.',
      en: 'When Alistair Vane raised the final fence of Deep-Root Farm, he bound a quiet vow in straw and lantern ash: so long as mist gathers behind the barn after dusk, Gideon will watch the East Gate—not to scare away crows, but to keep the road lit for those who return.',
    },
    passiveBonus: {
      'pt-BR': 'Revela fagulhas esmeralda sutis nas noites de névoa.',
      en: 'Reveals subtle emerald shimmer across misty nights.',
    },
    hint: {
      'pt-BR': 'Um brilho esmeralda desperta atrás do celeiro somente quando a noite cai (20:00–02:00).',
      en: 'An emerald glow awakens behind the barn only once night falls (20:00–02:00).',
    },
  },
  {
    id: 3,
    roman: 'III',
    season: 'spring',
    accentColor: '#D9B45B',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Carimbo Perdido', en: 'The Lost Stamp' },
    titles: { 'pt-BR': 'Carta #03 · Praça Central', en: 'Card #03 · Cinzaverde Square' },
    region: { 'pt-BR': 'Atrás da Prefeitura', en: 'Behind Town Hall' },
    lore: {
      'pt-BR':
        'Oculta no beco úmido atrás da Prefeitura colonial. Reza a crônica que Alistair Vane escondeu o selo original de isenção da Fazenda Raiz-Funda para lembrar os prefeitos de que nenhuma guia burocrática supera o valor da terra viva.',
      en: 'Tucked in the damp alley behind the colonial Town Hall. Chronicles say Alistair Vane hid Deep-Root Farm’s original tax-exemption seal to remind mayors that no parchment charter outweighs living soil.',
    },
    passiveBonus: {
      'pt-BR': 'Prestígio cívico reconhecido nos arquivos de Cinzaverde.',
      en: 'Civic standing recognized across the Cinzaverde archives.',
    },
    hint: {
      'pt-BR': 'Um micro-brilho dourado espreita no corredor estreito atrás da Prefeitura na Praça Central.',
      en: 'A faint golden glint lingers in the narrow alley behind Town Hall in Cinzaverde Square.',
    },
  },
  {
    id: 4,
    roman: 'IV',
    season: 'spring',
    accentColor: '#E8A849',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Fermento de Ouro', en: 'The Golden Yeast' },
    titles: { 'pt-BR': 'Carta #04 · Praça Central', en: 'Card #04 · Cinzaverde Square' },
    region: { 'pt-BR': 'Fundos da Padaria da Clara', en: "Behind Clara's Bakery" },
    lore: {
      'pt-BR':
        'Guardada entre os vasos aromáticos de erva-doce nos fundos da Padaria. Alistair presenteou a família Moinho com a primeira isca de fermento dourado, capaz de aquecer até as noites mais frias de bruma.',
      en: 'Hidden behind the fragrant ash-fennel planters at the rear of the Bakery. Alistair gifted the Moinho family their very first golden yeast starter, warm enough to outlast the coldest misty nights.',
    },
    passiveBonus: {
      'pt-BR': 'Aroma de pão quente que inspira fartura na cozinha e no campo.',
      en: 'Warm hearth aroma inspiring abundance in kitchen and field.',
    },
    hint: {
      'pt-BR': 'Procure um brilho discreto atrás dos vasos de erva-doce nos fundos da Padaria da Dona Clara.',
      en: 'Look for a quiet glimmer behind the ash-fennel planters at the back of Dona Clara’s Bakery.',
    },
  },
  {
    id: 5,
    roman: 'V',
    season: 'spring',
    accentColor: '#A65238',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta da Engrenagem Silenciosa', en: 'The Silent Gear' },
    titles: { 'pt-BR': 'Carta #05 · Praça Central', en: 'Card #05 · Cinzaverde Square' },
    region: { 'pt-BR': 'Forja da Helena (Nordeste)', en: "Helena's Forge (Northeast)" },
    lore: {
      'pt-BR':
        'Escondida atrás da chaminé de tijolos e da pilha de sucata de Helena no canto nordeste da Praça. Dizem que Alistair Vane forjou esta engrenagem sem dentes ruidosos para que o moinho e as máquinas de Cinzaverde trabalhassem em paz com a névoa.',
      en: "Tucked behind Helena's brick chimney and scrap pile in the northeast corner of the Square. Legend says Alistair Vane cast this noiseless brass gear so Cinzaverde's mills and engines might turn in harmony with the mist.",
    },
    passiveBonus: {
      'pt-BR': 'Oficinas e engrenagens de Raiz-Funda operam com precisão silenciosa.',
      en: 'Workshops and gears across Deep-Root Farm turn with quiet precision.',
    },
    hint: {
      'pt-BR': 'Procure um micro-brilho metálico atrás da chaminé e sucata no canto nordeste da Praça Central.',
      en: 'Search for a faint metallic glint behind the chimney and scrap pile in the northeast corner of Cinzaverde Square.',
    },
  },
  {
    id: 6,
    roman: 'VI',
    season: 'summer',
    accentColor: '#3FE0A0',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Frasco Proibido', en: 'The Forbidden Vial Card' },
    titles: { 'pt-BR': 'Carta #06 · Bosque dos Sussurros', en: 'Card #06 · Whispering Woods' },
    region: { 'pt-BR': 'Árvore Retorcida (Oeste)', en: 'Gnarled Tree Hollow (West)' },
    lore: {
      'pt-BR':
        'Escondida no oco de uma árvore retorcida no canto oeste do Bosque dos Sussurros. O rótulo manuscrito por Alistair Vane adverte que a essência esmeralda só deve ser destilada por mãos que respeitam a floresta.',
      en: 'Tucked inside the hollow of a gnarled ancient tree in the western grove of Whispering Woods. Alistair Vane’s handwritten label warns that emerald essence belongs only to hands that revere the forest.',
    },
    passiveBonus: {
      'pt-BR': 'Aguça o olhar botânico ao coletar cogumelos e ervas raras.',
      en: 'Sharpens botanical intuition when foraging rare mushrooms and herbs.',
    },
    hint: {
      'pt-BR': 'Procure um brilho esmeralda no oco da árvore retorcida no canto oeste do Bosque dos Sussurros.',
      en: 'Look for an emerald shimmer inside the gnarled tree hollow in the west corner of Whispering Woods.',
    },
  },
  {
    id: 7,
    roman: 'VII',
    season: 'summer',
    accentColor: '#D9B45B',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta dos Menires', en: 'The Menhir Card' },
    titles: { 'pt-BR': 'Carta #07 · Bosque dos Sussurros', en: 'Card #07 · Whispering Woods' },
    region: { 'pt-BR': 'Círculo de Menires Antigos', en: 'Ancient Menhir Circle' },
    lore: {
      'pt-BR':
        'Repousava no centro exato do círculo de pedras antigas onde as raízes da Fazenda Raiz-Funda encontram o bosque. As runas entalhadas ali marcam o pacto silencioso entre Cinzaverde e a mata.',
      en: 'Rested at the exact center of the ancient standing-stone circle where Deep-Root Farm’s roots meet the forest. Its carved runes record Cinzaverde’s quiet pact with the wilds.',
    },
    passiveBonus: {
      'pt-BR': 'Harmoniza a energia do Bosque dos Sussurros e fortalece a Sabedoria.',
      en: 'Harmonizes the energy of Whispering Woods and strengthens Wisdom.',
    },
    hint: {
      'pt-BR': 'Investigue o centro do círculo de menires antigos no coração do Bosque dos Sussurros.',
      en: 'Investigate the center of the ancient standing-stone circle in Whispering Woods.',
    },
  },
  {
    id: 8,
    roman: 'VIII',
    season: 'autumn',
    accentColor: '#D9B45B',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta da Página Arrancada', en: 'The Torn Page' },
    titles: { 'pt-BR': 'Carta #08 · Praça da Igreja', en: 'Card #08 · Church Square' },
    region: { 'pt-BR': 'Adro da Capela Antiga', en: 'Ancient Chapel Churchyard' },
    lore: {
      'pt-BR':
        'Encontrada sob o banco de pedra mais afastado do adro da Igreja. A folha arrancada do diário de Alistair Vane registra preces antigas pela proteção das colheitas sob a bruma esmeralda.',
      en: "Tucked beneath the farthest stone bench in the Churchyard. This torn leaf from Alistair Vane's journal preserves ancient prayers for harvests sheltered beneath the emerald mist.",
    },
    passiveBonus: {
      'pt-BR': 'Desperta +1 Sabedoria / Arcano e inspira serenidade no vale.',
      en: 'Grants +1 Wisdom / Arcane and inspires quiet serenity across the valley.',
    },
    hint: {
      'pt-BR': 'Procure um brilho discreto sob o banco de pedra mais afastado do adro da Praça da Igreja.',
      en: 'Search for a faint glint beneath the farthest stone bench in the Church Square courtyard.',
    },
  },
  {
    id: 9,
    roman: 'IX',
    season: 'autumn',
    accentColor: '#E8A849',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta da Maré Baixa', en: 'The Low-Tide Card' },
    titles: { 'pt-BR': 'Carta #09 · Cais da Neblina (Após 17:00)', en: 'Card #09 · Mist Pier (After 17:00)' },
    region: { 'pt-BR': 'Extremo Leste do Trapiche', en: 'Far East Abandoned Pier' },
    lore: {
      'pt-BR':
        'Visível somente quando o entardecer abaixa a névoa sobre o extremo leste do trapiche abandonado. Alistair deixou esta carta amarrada à última estaca para os pescadores pacientes da costa.',
      en: 'Visible only as dusk lowers the tide across the far eastern abandoned pier. Alistair tied this card to the last mooring post for patient anglers of the misty coast.',
    },
    passiveBonus: {
      'pt-BR': 'Atrai cardumes serenos ao entardecer no Cais da Neblina.',
      en: 'Draws calm shoals at twilight along Mist Pier.',
    },
    hint: {
      'pt-BR': 'Caminhe até o extremo leste do trapiche abandonado no Cais da Neblina após as 17:00.',
      en: 'Walk to the far east tip of the abandoned dock at Mist Pier after 17:00.',
    },
  },
  {
    id: 10,
    roman: 'X',
    season: 'autumn',
    accentColor: '#3FE0A0',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Navio Fantasma', en: 'The Ghost Ship Card' },
    titles: { 'pt-BR': 'Carta #10 · Águas do Cais (Noite / Domingo)', en: 'Card #10 · Pier Waters (Night / Sunday)' },
    region: { 'pt-BR': 'Ponto Brilhante no Mar', en: 'Glowing Water Shimmer' },
    lore: {
      'pt-BR':
        'Pescada de um ponto luminoso na água quando a noite cai ou no Dia das Sombras. Crônicas portuárias juram que a carta deriva de um veleiro de lanternas esmeralda que jamais atraca.',
      en: 'Reeled from a glowing shimmer in the water at night or on Shadow Day. Harbor lore swears it drifts from an emerald-lanterned schooner that never drops anchor.',
    },
    passiveBonus: {
      'pt-BR': 'Aumenta a sintonia com peixes raros da bruma no Cais.',
      en: 'Deepens attunement with rare mist fish along the Pier.',
    },
    hint: {
      'pt-BR': 'Pesque no ponto brilhante esmeralda nas águas do Cais à noite (após 18:00) ou aos Domingos.',
      en: 'Cast your fishing rod at the glowing emerald water shimmer at Mist Pier at night (after 18:00) or on Sundays.',
    },
  },
  {
    id: 11,
    roman: 'XI',
    season: 'winter',
    accentColor: '#A65238',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Sinete de Ferro', en: 'The Iron Signet Card' },
    titles: { 'pt-BR': 'Carta #11 · Catacumbas (Andar 5)', en: 'Card #11 · Catacombs (Floor 5)' },
    region: { 'pt-BR': 'Câmara Brilhante · Andar 5', en: 'Glowing Vein · Floor 5' },
    lore: {
      'pt-BR':
        'Cunhada em ferro frio e escondida em um veio brilhante no Andar 5 das Catacumbas Municipais. Selava os antigos túneis que ligavam o celeiro de Alistair às galerias subterrâneas da cidade.',
      en: 'Stamped in cold iron and sealed inside a glowing vein on Floor 5 of the Municipal Catacombs. It once bound the hidden shafts linking Alistair’s barn to the town’s vaults.',
    },
    passiveBonus: {
      'pt-BR': 'Fortalece o pulso com picareta e espada nas profundezas.',
      en: 'Steadies pickaxe and sword strikes in the deep catacombs.',
    },
    hint: {
      'pt-BR': 'Desça até o Andar 5 das Catacumbas sob o Celeiro e quebre a rocha brilhante dourada.',
      en: 'Descend to Floor 5 of the Catacombs beneath the Barn and mine the glowing golden rock.',
    },
  },
  {
    id: 12,
    roman: 'XII',
    season: 'winter',
    accentColor: '#D9B45B',
    assetKey: 'uiCardSealed',
    names: { 'pt-BR': 'A Carta do Pacto da Terra', en: 'The Earth Pact Card' },
    titles: { 'pt-BR': 'Carta #12 · Catacumbas (Andar 10)', en: 'Card #12 · Catacombs (Floor 10)' },
    region: { 'pt-BR': 'Cofre Antigo · Andar 10', en: 'Ancient Vault · Floor 10' },
    lore: {
      'pt-BR':
        'Guardada no cofre ancestral do Andar 10 das Catacumbas Municipais. Quando reunida às onze irmãs, desperta o Pacto da Terra de Alistair Vane e revela a lendária Flor do Pacto Eterno.',
      en: 'Kept inside the ancestral vault on Floor 10 of the Municipal Catacombs. Reunited with its eleven siblings, it awakens Alistair Vane’s Earth Pact and reveals the legendary Eternal Pact Flower.',
    },
    passiveBonus: {
      'pt-BR': 'Ao completar 12/12 Cartas: desbloqueia a semente Flor do Pacto Eterno (1.200 moedas).',
      en: 'Completing 12/12 Cards unlocks the Eternal Pact Flower seed (1,200 gold).',
    },
    hint: {
      'pt-BR': 'Alcance o Andar 10 das Catacumbas Municipais e abra o cofre antigo ao sul da câmara.',
      en: 'Reach Floor 10 of the Municipal Catacombs and open the ancient vault on the south side.',
    },
  },
];

export class CardCollectionSystem {
  private unlockedIds = new Set<number>();
  public worldPickups: WorldCardPickup[] = [];

  constructor() {
    this.reset();
  }

  public reset(): void {
    this.unlockedIds.clear();
    this.worldPickups = [
      // Card #01: resting in front of the Ancient Barn runic glow (Deep-Root Farm)
      {
        cardId: 1,
        mapId: 'farm',
        x: 4 * WORLD.TILE_SIZE + 16,
        y: 7 * WORLD.TILE_SIZE + 22,
        interactRadius: 42,
        collected: false,
        nightOnly: false,
      },
      // Card #02 ("A Carta do Espantalho Vivo"): hidden behind Ancient Barn, 20:00–02:00 only
      {
        cardId: 2,
        mapId: 'farm',
        x: 2 * WORLD.TILE_SIZE + 22,
        y: 3 * WORLD.TILE_SIZE + 16,
        interactRadius: 46,
        collected: false,
        nightOnly: true,
      },
      // Card #03 ("A Carta do Carimbo Perdido"): secret alley behind Town Hall (Cinzaverde Square)
      // Reveals subtle micro-glint when player comes within 2 tiles (64px)
      {
        cardId: 3,
        mapId: 'square',
        x: 5 * WORLD.TILE_SIZE + 16,
        y: 3 * WORLD.TILE_SIZE + 14,
        interactRadius: 44,
        collected: false,
        nightOnly: false,
        proximityRevealRadius: 64,
      },
      // Card #04 ("A Carta do Fermento de Ouro"): hidden behind ash-fennel planters at rear of Clara's Bakery
      {
        cardId: 4,
        mapId: 'square',
        x: 21 * WORLD.TILE_SIZE + 16,
        y: 4 * WORLD.TILE_SIZE + 8,
        interactRadius: 44,
        collected: false,
        nightOnly: false,
        proximityRevealRadius: 64,
      },
      // Card #05 ("A Carta da Engrenagem Silenciosa"): hidden behind Helena's Forge chimney & scrap pile (NE Square)
      {
        cardId: 5,
        mapId: 'square',
        x: 26 * WORLD.TILE_SIZE + 24,
        y: 3 * WORLD.TILE_SIZE + 2,
        interactRadius: 46,
        collected: false,
        nightOnly: false,
        proximityRevealRadius: 64,
      },
      // Card #06 ("A Carta do Frasco Proibido"): hollow of gnarled tree in west Whispering Woods
      {
        cardId: 6,
        mapId: 'woods',
        x: 4 * WORLD.TILE_SIZE + 16,
        y: 8 * WORLD.TILE_SIZE + 16,
        interactRadius: 48,
        collected: false,
        nightOnly: false,
        proximityRevealRadius: 88,
      },
      // Card #07 ("A Carta dos Menires"): center of ancient menhir circle in Whispering Woods
      {
        cardId: 7,
        mapId: 'woods',
        x: 15 * WORLD.TILE_SIZE + 16,
        y: 9 * WORLD.TILE_SIZE + 16,
        interactRadius: 46,
        collected: false,
        nightOnly: false,
      },
      // Card #08 ("A Carta da Página Arrancada"): hidden under the farthest stone bench in Church Square
      {
        cardId: 8,
        mapId: 'church',
        x: 25 * WORLD.TILE_SIZE + 16,
        y: 12 * WORLD.TILE_SIZE + 18,
        interactRadius: 46,
        collected: false,
        nightOnly: false,
        proximityRevealRadius: 64,
      },
      // Card #09 ("A Carta da Maré Baixa"): far east abandoned pier tip at Mist Pier, visible after 17:00
      {
        cardId: 9,
        mapId: 'beach',
        x: 25 * WORLD.TILE_SIZE + 16,
        y: 15 * WORLD.TILE_SIZE + 16,
        interactRadius: 48,
        collected: false,
        nightOnly: false,
        eveningOnly: true,
      },
    ];
  }

  public restoreUnlocked(ids: number[]): void {
    this.unlockedIds.clear();
    for (const pickup of this.worldPickups) {
      pickup.collected = false;
    }
    for (const id of ids) {
      this.unlockedIds.add(id);
      for (const pickup of this.worldPickups) {
        if (pickup.cardId === id) {
          pickup.collected = true;
        }
      }
    }
  }

  public getRandomUndiscoveredCard(): LegendCardDefinition | null {
    const missing = LEGEND_CARDS_CATALOG.filter((c) => !this.unlockedIds.has(c.id));
    if (missing.length === 0) return null;
    const idx = Math.floor(Math.random() * missing.length);
    return missing[idx] ?? missing[0];
  }

  public unlockCard(cardId: number): LegendCardDefinition | null {
    if (this.unlockedIds.has(cardId)) return null;
    const def = LEGEND_CARDS_CATALOG.find((c) => c.id === cardId) ?? null;
    if (!def) return null;
    this.unlockedIds.add(cardId);

    for (const pickup of this.worldPickups) {
      if (pickup.cardId === cardId) {
        pickup.collected = true;
      }
    }
    return def;
  }

  public isUnlocked(cardId: number): boolean {
    return this.unlockedIds.has(cardId);
  }

  public getUnlockedIds(): number[] {
    return Array.from(this.unlockedIds).sort((a, b) => a - b);
  }

  public getCount(): { unlocked: number; total: number } {
    return {
      unlocked: this.unlockedIds.size,
      total: LEGEND_CARDS_CATALOG.length,
    };
  }

  public isPickupVisible(
    pickup: WorldCardPickup,
    currentMap: MapId,
    isNightWindow: boolean,
    playerX?: number,
    playerY?: number,
    isEveningWindow = false
  ): boolean {
    if (pickup.collected) return false;
    if (pickup.mapId !== currentMap) return false;
    if (pickup.nightOnly && !isNightWindow) return false;
    if (pickup.eveningOnly && !isEveningWindow && !isNightWindow) return false;
    if (
      pickup.proximityRevealRadius !== undefined &&
      playerX !== undefined &&
      playerY !== undefined
    ) {
      const dist = Math.hypot(playerX - pickup.x, playerY - pickup.y);
      if (dist > pickup.proximityRevealRadius) return false;
    }
    return true;
  }

  public getNearestPickup(
    currentMap: MapId,
    px: number,
    py: number,
    isNightWindow: boolean,
    isEveningWindow = false
  ): WorldCardPickup | null {
    let best: WorldCardPickup | null = null;
    let bestDist = Infinity;
    for (const pickup of this.worldPickups) {
      if (!this.isPickupVisible(pickup, currentMap, isNightWindow, px, py, isEveningWindow)) {
        continue;
      }
      const dist = Math.hypot(px - pickup.x, py - pickup.y);
      if (dist <= pickup.interactRadius && dist < bestDist) {
        best = pickup;
        bestDist = dist;
      }
    }
    return best;
  }
}
