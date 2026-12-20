import {
  CivicDecreeDef,
  CivicWorkDef,
  CivicWorkId,
  DecreeId,
  ECONOMY_DATA,
} from '../data/economy';
import type { Language } from './config';
import { ITEM_CATALOG, type FarmingSystem, type ItemId } from './farming';
import type { NpcId, RelationshipSystem } from '../relationships';

export type CivicJobStatus = 'available' | 'accepted' | 'completed';

export interface CivicJobOrder {
  id: string;
  npcId: NpcId;
  itemId: ItemId;
  quantity: number;
  rewardGold: number;
  affinityBonus: number;
  status: CivicJobStatus;
  createdDay: number;
  requestText: Record<Language, string>;
  thankYouText: Record<Language, string>;
}

export interface DecreeDeliverResult {
  delivered: boolean;
  reason?: 'already_completed' | 'missing_items' | 'invalid';
  decree?: CivicDecreeDef;
}

export interface CivicWorkBuildResult {
  built: boolean;
  reason?: 'already_built' | 'insufficient_resources' | 'invalid';
  work?: CivicWorkDef;
}

export interface CivicJobAcceptResult {
  accepted: boolean;
  reason?: 'not_found' | 'already_accepted' | 'already_completed';
  job?: CivicJobOrder;
}

export interface CivicJobDeliverResult {
  delivered: boolean;
  reason?: 'not_found' | 'not_accepted' | 'already_completed' | 'missing_items';
  job?: CivicJobOrder;
  affinityAwarded?: number;
}

export const CIVIC_JOBS_REFRESH_INTERVAL_DAYS = 3;
export const CIVIC_JOBS_BATCH_SIZE = 3;

interface JobItemPoolEntry {
  itemId: ItemId;
  minQty: number;
  maxQty: number;
}

interface NpcJobTemplate {
  npcId: NpcId;
  items: readonly JobItemPoolEntry[];
  requestTemplate: (itemPt: string, itemEn: string, qty: number) => Record<Language, string>;
  thankYouTemplate: (itemPt: string, itemEn: string, qty: number) => Record<Language, string>;
}

const NPC_JOB_TEMPLATES: readonly NpcJobTemplate[] = [
  {
    npcId: 'clara',
    items: [
      { itemId: 'crop_golden_wheat', minQty: 2, maxQty: 4 },
      { itemId: 'animal_egg', minQty: 2, maxQty: 4 },
      { itemId: 'animal_milk', minQty: 1, maxQty: 2 },
      { itemId: 'crop_wall_strawberry', minQty: 2, maxQty: 3 },
      { itemId: 'proc_golden_flour', minQty: 1, maxQty: 2 },
      { itemId: 'food_clara_bread', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Meu forno está a todo vapor! Preciso de ${q}× ${pt} fresquinhos para a fornada da vila.`,
      en: `My hearth is roaring! I need ${q}× fresh ${en} for today’s village bake.`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Que maravilha, você trouxe os ${q}× ${pt}! A padaria inteira já está com cheirinho bom. Aqui está o seu pagamento bem caprichado!`,
      en: `Wonderful, you brought the ${q}× ${en}! The whole bakery already smells heavenly. Here is your generous payment!`,
    }),
  },
  {
    npcId: 'helena',
    items: [
      { itemId: 'wood', minQty: 6, maxQty: 12 },
      { itemId: 'stone', minQty: 6, maxQty: 12 },
      { itemId: 'tijolo', minQty: 2, maxQty: 4 },
      { itemId: 'copper_ore', minQty: 3, maxQty: 5 },
      { itemId: 'iron_ore', minQty: 2, maxQty: 4 },
      { itemId: 'coal', minQty: 2, maxQty: 4 },
      { itemId: 'bar_copper', minQty: 1, maxQty: 2 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `A forja não pode parar! Se puder trazer ${q}× ${pt}, pago acima do mercado na hora.`,
      en: `The forge can’t cool down! Bring me ${q}× ${en} and I’ll pay well above market price right away.`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Material de primeira! Esses ${q}× ${pt} chegaram na hora exata pra bigorna. Toma teu ouro — trabalho bem feito vale cada moeda!`,
      en: `Top-grade supplies! These ${q}× ${en} arrived right on cue for the anvil. Take your gold—solid work deserves every coin!`,
    }),
  },
  {
    npcId: 'silas',
    items: [
      { itemId: 'crop_ash_fennel', minQty: 2, maxQty: 3 },
      { itemId: 'rare_herb', minQty: 1, maxQty: 2 },
      { itemId: 'phosphor_mushroom', minQty: 1, maxQty: 2 },
      { itemId: 'forage_swamp_mushroom', minQty: 2, maxQty: 4 },
      { itemId: 'flower_lavanda_cinza', minQty: 3, maxQty: 5 },
      { itemId: 'flower_lirio_bruma', minQty: 3, maxQty: 5 },
      { itemId: 'mist_essence', minQty: 1, maxQty: 2 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Estou destilando um tônico botânico raro e preciso de ${q}× ${pt} em perfeito estado.`,
      en: `I am distilling a rare botanical tonic and require ${q}× ${en} in pristine condition.`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Fascinante! Esses ${q}× ${pt} têm aroma e pureza impecáveis. Aceite esta recompensa pelos seus serviços à ciência do vale!`,
      en: `Fascinating! These ${q}× ${en} possess impeccable purity. Please accept this reward for your service to the valley’s alchemy!`,
    }),
  },
  {
    npcId: 'bruto',
    items: [
      { itemId: 'fish_truta_cachoeira', minQty: 2, maxQty: 4 },
      { itemId: 'fish_carpa_dourada', minQty: 2, maxQty: 3 },
      { itemId: 'fish_cavala_mar', minQty: 2, maxQty: 3 },
      { itemId: 'food_peixe_grelhado', minQty: 1, maxQty: 1 },
      { itemId: 'food_turnip_soup', minQty: 1, maxQty: 1 },
      { itemId: 'meat_beef', minQty: 1, maxQty: 2 },
      { itemId: 'animal_egg', minQty: 3, maxQty: 4 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Treino pesado pede proteína de verdade! Traz ${q}× ${pt} pra Academia Ferro & Vigor!`,
      en: `Heavy lifting demands real fuel! Bring ${q}× ${en} to Iron & Vigor Gym!`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `ISSO SIM É DISPOSIÇÃO! Com ${q}× ${pt} ninguém derruba a gente no treino! Pega esse ouro merecido, campeão!`,
      en: `NOW THAT’S PURE GRIT! With ${q}× ${en} nothing can stop today’s workout! Take your well-earned gold, champ!`,
    }),
  },
  {
    npcId: 'bartolomeu',
    items: [
      { itemId: 'crop_wall_strawberry', minQty: 2, maxQty: 4 },
      { itemId: 'crop_mist_turnip', minQty: 3, maxQty: 5 },
      { itemId: 'honey_wild', minQty: 1, maxQty: 2 },
      { itemId: 'food_strawberry_jam', minQty: 1, maxQty: 1 },
      { itemId: 'proc_artisan_cheese', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `A Prefeitura precisa receber visitas ilustres! Encomendo ${q}× ${pt} da melhor colheita de Cinzaverde.`,
      en: `Town Hall is hosting distinguished guests! I’m commissioning ${q}× ${en} from Cinzaverde’s finest harvest.`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Esplêndido! Os ${q}× ${pt} estão dignos de banquete oficial. O tesouro municipal paga com gosto — muito obrigado!`,
      en: `Splendid! These ${q}× ${en} are fit for an official banquet. The town treasury gladly pays—many thanks!`,
    }),
  },
  {
    npcId: 'livia',
    items: [
      { itemId: 'flower_lirio_bruma', minQty: 3, maxQty: 5 },
      { itemId: 'flower_rosa_noturna', minQty: 2, maxQty: 4 },
      { itemId: 'flower_dente_ouro', minQty: 3, maxQty: 5 },
      { itemId: 'food_flower_tea', minQty: 1, maxQty: 1 },
      { itemId: 'food_cha_lavanda', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Gostaria de enfeitar a capela e o coreto com ${q}× ${pt}. Você poderia me ajudar?`,
      en: `I would love to adorn the chapel and gazebo with ${q}× ${en}. Could you lend me a hand?`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Que delicadeza! Os ${q}× ${pt} trouxeram paz e beleza para toda a praça. Receba esta oferta de gratidão!`,
      en: `How lovely! These ${q}× ${en} brought serenity and beauty to the whole square. Please accept this token of gratitude!`,
    }),
  },
  {
    npcId: 'camila',
    items: [
      { itemId: 'forage_apple', minQty: 3, maxQty: 5 },
      { itemId: 'forage_wild_berries', minQty: 4, maxQty: 6 },
      { itemId: 'crop_wall_strawberry', minQty: 2, maxQty: 3 },
      { itemId: 'honey_wild', minQty: 1, maxQty: 1 },
      { itemId: 'food_cha_frutas_quente', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Depois da aula de dança todo mundo pede um lanche leve! Consegue ${q}× ${pt} pra mim?`,
      en: `Everyone craves a refreshing snack after dance class! Could you bring me ${q}× ${en}?`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Amei!! ${q}× ${pt} no ritmo certinho! Você salvou o intervalo da turma — aqui está seu pagamento em ouro!`,
      en: `Love it!! ${q}× ${en} right on beat! You saved the class break—here’s your gold payment!`,
    }),
  },
  {
    npcId: 'lucas',
    items: [
      { itemId: 'crop_mist_turnip', minQty: 3, maxQty: 5 },
      { itemId: 'crop_golden_wheat', minQty: 2, maxQty: 4 },
      { itemId: 'forage_apple', minQty: 3, maxQty: 5 },
      { itemId: 'animal_egg', minQty: 2, maxQty: 3 },
      { itemId: 'proc_mayonnaise', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Meu estoque da Loja Geral baixou! Compro ${q}× ${pt} por um preço especial de encomenda.`,
      en: `My General Store stock is running low! I’m buying ${q}× ${en} at a special commission rate.`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Entrega impecável! Esses ${q}× ${pt} vão deixar as prateleiras cheias de novo. Muito obrigado — aqui está seu ouro!`,
      en: `Spotless delivery! These ${q}× ${en} will keep our shelves stocked again. Thank you so much—here’s your gold!`,
    }),
  },
  {
    npcId: 'rafael',
    items: [
      { itemId: 'wood', minQty: 8, maxQty: 14 },
      { itemId: 'hardwood', minQty: 2, maxQty: 3 },
      { itemId: 'stone', minQty: 6, maxQty: 10 },
      { itemId: 'tijolo', minQty: 2, maxQty: 4 },
      { itemId: 'food_clara_bread', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Tenho móveis encomendados na marcenaria e preciso de ${q}× ${pt}. Pago bem pela entrega!`,
      en: `I have custom furniture orders at the workshop and need ${q}× ${en}. Paying top gold on delivery!`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Beleza pura! Com esses ${q}× ${pt} a oficina vai render o dobro hoje. Obrigado pela força — toma teu ouro!`,
      en: `Pure craftsmanship! With these ${q}× ${en} the workshop will fly through orders today. Thanks a ton—here’s your gold!`,
    }),
  },
  {
    npcId: 'beatriz',
    items: [
      { itemId: 'animal_wool', minQty: 1, maxQty: 2 },
      { itemId: 'proc_fine_fabric', minQty: 1, maxQty: 1 },
      { itemId: 'flower_lavanda_cinza', minQty: 3, maxQty: 5 },
      { itemId: 'crop_ash_fennel', minQty: 2, maxQty: 3 },
      { itemId: 'food_strawberry_jam', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Estou criando uma nova coleção na alfaiataria e preciso de ${q}× ${pt} para os acabamentos!`,
      en: `I’m designing a new collection at the tailor shop and need ${q}× ${en} for finishing touches!`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Perfeito, querida visita! Esses ${q}× ${pt} têm exatamente o toque que eu procurava. Aqui está sua recompensa!`,
      en: `Perfection! These ${q}× ${en} have the exact touch I was looking for. Here is your well-deserved reward!`,
    }),
  },
  {
    npcId: 'sofia',
    items: [
      { itemId: 'fish_cavala_mar', minQty: 2, maxQty: 4 },
      { itemId: 'fish_truta_cachoeira', minQty: 2, maxQty: 4 },
      { itemId: 'fish_bagre_pantano', minQty: 2, maxQty: 3 },
      { itemId: 'fish_carpa_dourada', minQty: 2, maxQty: 3 },
      { itemId: 'food_fish_stew', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `A maré virou hoje no cais! Preciso de ${q}× ${pt} para abastecer a turma dos barcos.`,
      en: `The tide turned rough at the pier! I need ${q}× ${en} to supply the boat crew.`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Mãos de pescador de primeira! Obrigado pelos ${q}× ${pt} — aqui vai seu ouro direto do caixa do cais!`,
      en: `Top-notch angler hands! Thanks for the ${q}× ${en}—here’s your gold straight from the pier register!`,
    }),
  },
  {
    npcId: 'samira',
    items: [
      { itemId: 'flower_rosa_noturna', minQty: 3, maxQty: 5 },
      { itemId: 'flower_lirio_bruma', minQty: 3, maxQty: 5 },
      { itemId: 'honey_wild', minQty: 1, maxQty: 2 },
      { itemId: 'forage_wild_berries', minQty: 4, maxQty: 6 },
      { itemId: 'food_flower_tea', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `O Salão Brilho da Bruma quer mimar os clientes! Traz ${q}× ${pt} que eu pago com brilho e ouro!`,
      en: `Mist Glow Salon wants to pamper our guests! Bring ${q}× ${en} and I’ll pay in sparkle and gold!`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Arrasou demais!! Esses ${q}× ${pt} deixaram o salão um luxo só! Toma esse pagamento maravilhoso, meu bem!`,
      en: `You nailed it!! These ${q}× ${en} made the salon feel pure luxury! Take this fabulous reward, darling!`,
    }),
  },
  {
    npcId: 'marcos',
    items: [
      { itemId: 'wood', minQty: 8, maxQty: 14 },
      { itemId: 'stone', minQty: 8, maxQty: 14 },
      { itemId: 'tijolo', minQty: 3, maxQty: 5 },
      { itemId: 'copper_ore', minQty: 3, maxQty: 5 },
      { itemId: 'coal', minQty: 2, maxQty: 4 },
      { itemId: 'bar_iron', minQty: 1, maxQty: 1 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Estou revisando as plantas das obras da vila e preciso de ${q}× ${pt}. Pode entregar na minha mão?`,
      en: `I’m updating blueprints for village repairs and need ${q}× ${en}. Can you deliver them to me?`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Na medida exata! Esses ${q}× ${pt} vão adiantar a obra em dois dias. Obrigado — aqui está seu pagamento!`,
      en: `Measured to the millimeter! These ${q}× ${en} will put construction two days ahead. Thanks—here’s your payment!`,
    }),
  },
  {
    npcId: 'vespera',
    items: [
      { itemId: 'phosphor_mushroom', minQty: 2, maxQty: 3 },
      { itemId: 'forage_swamp_mushroom', minQty: 2, maxQty: 4 },
      { itemId: 'flower_rosa_noturna', minQty: 3, maxQty: 5 },
      { itemId: 'mist_quartz', minQty: 2, maxQty: 3 },
      { itemId: 'mist_essence', minQty: 1, maxQty: 2 },
    ],
    requestTemplate: (pt, en, q) => ({
      'pt-BR': `Meu caldeirão da bruma pede ${q}× ${pt}. Traga até mim e recompensarei muito bem!`,
      en: `My mist cauldron calls for ${q}× ${en}. Bring them to me and I shall reward you handsomely!`,
    }),
    thankYouTemplate: (pt, en, q) => ({
      'pt-BR': `Hihihi, perfeito! Com ${q}× ${pt} o feitiço vai brilhar na névoa! Fique com este ouro de agradecimento!`,
      en: `Hehehe, splendid! With ${q}× ${en} the brew will shimmer through the mist! Take this gold with my gratitude!`,
    }),
  },
];

function shufflePick<T>(arr: readonly T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function computeAttractiveJobGold(itemId: ItemId, quantity: number): number {
  const itemDef = ITEM_CATALOG[itemId];
  const unitSell = Math.max(4, itemDef?.sellPrice ?? 25);
  const baseValue = unitSell * quantity;
  // Attractive 1.55x to 2.20x multiplier + small random bonus, neatly rounded to 5G
  const multiplier = 1.55 + Math.random() * 0.65;
  const flatBonus = 20 + Math.floor(Math.random() * 36); // +20..55G
  const raw = baseValue * multiplier + flatBonus;
  const minAttractive = Math.ceil((baseValue * 1.5) / 5) * 5 + 15;
  return Math.max(minAttractive, Math.round(raw / 5) * 5);
}

/**
 * Generates a fresh batch of up to 3 distinct-NPC village delivery jobs
 * using real obtainable game items matched to each villager's profile.
 */
export function generateCivicJobsBatch(
  currentDay: number,
  excludeNpcIds: readonly NpcId[] = []
): CivicJobOrder[] {
  const preferredPool = NPC_JOB_TEMPLATES.filter((t) => !excludeNpcIds.includes(t.npcId));
  const sourcePool = preferredPool.length >= CIVIC_JOBS_BATCH_SIZE ? preferredPool : NPC_JOB_TEMPLATES;
  const chosenTemplates = shufflePick(sourcePool, CIVIC_JOBS_BATCH_SIZE);

  return chosenTemplates.map((tpl, idx) => {
    const validItems = tpl.items.filter((entry) => Boolean(ITEM_CATALOG[entry.itemId]));
    const picked = validItems[Math.floor(Math.random() * validItems.length)] ?? tpl.items[0];
    const span = Math.max(0, picked.maxQty - picked.minQty);
    const quantity = picked.minQty + (span > 0 ? Math.floor(Math.random() * (span + 1)) : 0);
    const itemDef = ITEM_CATALOG[picked.itemId];
    const itemPt = itemDef?.names['pt-BR'] ?? picked.itemId;
    const itemEn = itemDef?.names.en ?? picked.itemId;
    const rewardGold = computeAttractiveJobGold(picked.itemId, quantity);
    const affinityBonus = 25 + Math.floor(Math.random() * 16); // 25..40 affinity

    return {
      id: `job_d${currentDay}_${idx}_${tpl.npcId}_${picked.itemId}`,
      npcId: tpl.npcId,
      itemId: picked.itemId,
      quantity,
      rewardGold,
      affinityBonus,
      status: 'available',
      createdDay: currentDay,
      requestText: tpl.requestTemplate(itemPt, itemEn, quantity),
      thankYouText: tpl.thankYouTemplate(itemPt, itemEn, quantity),
    };
  });
}

/**
 * Manages Cinzaverde's Civic Seals currency, Town Hall Decrees (municipal orders),
 * Village Delivery Jobs (refreshed every 3 days), and Public Works reconstruction.
 */
export class CivicSystem {
  public civicSeals = 0;
  private completedDecrees = new Set<DecreeId>();
  private completedWorks = new Set<CivicWorkId>();
  private jobs: CivicJobOrder[] = [];
  private lastJobsRefreshDay = 1;

  constructor() {
    this.jobs = generateCivicJobsBatch(1);
    this.lastJobsRefreshDay = 1;
  }

  public reset(currentDay = 1): void {
    this.civicSeals = 0;
    this.completedDecrees.clear();
    this.completedWorks.clear();
    this.lastJobsRefreshDay = Math.max(1, currentDay);
    this.jobs = generateCivicJobsBatch(this.lastJobsRefreshDay);
  }

  public isDecreeCompleted(id: DecreeId): boolean {
    return this.completedDecrees.has(id);
  }

  public isWorkCompleted(id: CivicWorkId): boolean {
    return this.completedWorks.has(id);
  }

  public getCompletedDecreeIds(): DecreeId[] {
    return Array.from(this.completedDecrees);
  }

  public getCompletedWorkIds(): CivicWorkId[] {
    return Array.from(this.completedWorks);
  }

  // ==================== VILLAGE DELIVERY JOBS (3-DAY CYCLE) ====================

  public getJobs(): CivicJobOrder[] {
    return this.jobs.map((j) => ({
      ...j,
      requestText: { ...j.requestText },
      thankYouText: { ...j.thankYouText },
    }));
  }

  public getLastJobsRefreshDay(): number {
    return this.lastJobsRefreshDay;
  }

  public getDaysUntilNextJobsRefresh(currentDay: number): number {
    const elapsed = Math.max(0, currentDay - this.lastJobsRefreshDay);
    const remaining = CIVIC_JOBS_REFRESH_INTERVAL_DAYS - elapsed;
    return Math.max(1, remaining);
  }

  /**
   * Refreshes the 3-job board whenever at least 3 in-game days have elapsed
   * since `lastJobsRefreshDay` (or if the board is empty on legacy saves).
   */
  public ensureJobsUpToDate(currentDay: number): boolean {
    const safeDay = Math.max(1, Math.round(currentDay));
    if (
      this.jobs.length === 0 ||
      safeDay - this.lastJobsRefreshDay >= CIVIC_JOBS_REFRESH_INTERVAL_DAYS
    ) {
      const previousNpcs = this.jobs.map((j) => j.npcId);
      this.jobs = generateCivicJobsBatch(safeDay, previousNpcs);
      this.lastJobsRefreshDay = safeDay;
      return true;
    }
    return false;
  }

  public acceptJob(jobId: string): CivicJobAcceptResult {
    const job = this.jobs.find((j) => j.id === jobId);
    if (!job) return { accepted: false, reason: 'not_found' };
    if (job.status === 'completed') return { accepted: false, reason: 'already_completed', job };
    if (job.status === 'accepted') return { accepted: false, reason: 'already_accepted', job };
    job.status = 'accepted';
    return { accepted: true, job: { ...job } };
  }

  public getAcceptedJobForNpc(npcId: NpcId): CivicJobOrder | null {
    const found = this.jobs.find((j) => j.npcId === npcId && j.status === 'accepted');
    return found ? { ...found } : null;
  }

  public deliverJobToNpc(
    jobId: string,
    farming: FarmingSystem,
    relationships: RelationshipSystem,
    charismaMultiplier = 1
  ): CivicJobDeliverResult {
    const job = this.jobs.find((j) => j.id === jobId);
    if (!job) return { delivered: false, reason: 'not_found' };
    if (job.status === 'completed') return { delivered: false, reason: 'already_completed', job };
    if (job.status !== 'accepted') return { delivered: false, reason: 'not_accepted', job };
    if (farming.getItemCount(job.itemId) < job.quantity) {
      return { delivered: false, reason: 'missing_items', job };
    }

    farming.consumeItemsById(job.itemId, job.quantity);
    farming.gold += job.rewardGold;
    farming.dailyGoldEarned += job.rewardGold;

    const affinityAwarded = Math.max(10, Math.round(job.affinityBonus * charismaMultiplier));
    relationships.markMet(job.npcId);
    relationships.addAffinity(job.npcId, affinityAwarded);

    job.status = 'completed';
    return {
      delivered: true,
      job: { ...job },
      affinityAwarded,
    };
  }

  /** Permanent Clara Shop discount (15% once Central Bakery Restoration is built) */
  public getShopDiscountRate(): number {
    let rate = 0;
    for (const work of ECONOMY_DATA.civicWorks) {
      if (this.completedWorks.has(work.id) && work.shopDiscountRate) {
        rate = Math.max(rate, work.shopDiscountRate);
      }
    }
    return rate;
  }

  /** Daily dawn passive gold income (+80 once Experimental Mist Distillery is built) */
  public getDailyPassiveGold(): number {
    let total = 0;
    for (const work of ECONOMY_DATA.civicWorks) {
      if (this.completedWorks.has(work.id) && work.dailyPassiveGold) {
        total += work.dailyPassiveGold;
      }
    }
    return total;
  }

  public deliverDecree(
    decreeId: DecreeId,
    farming: FarmingSystem,
    relationships: RelationshipSystem
  ): DecreeDeliverResult {
    const decree = ECONOMY_DATA.decrees.find((d) => d.id === decreeId);
    if (!decree) return { delivered: false, reason: 'invalid' };
    if (this.completedDecrees.has(decreeId)) {
      return { delivered: false, reason: 'already_completed' };
    }
    if (farming.getItemCount(decree.requiredItemId) < decree.requiredQuantity) {
      return { delivered: false, reason: 'missing_items' };
    }

    farming.consumeItemsById(decree.requiredItemId, decree.requiredQuantity);
    farming.gold += decree.rewardGold;
    this.civicSeals += decree.rewardSeals;
    if (decree.rewardBenefactor) {
      relationships.addReputation('benefactor', decree.rewardBenefactor);
    }
    if (decree.rewardTycoon) {
      relationships.addReputation('tycoon', decree.rewardTycoon);
    }

    this.completedDecrees.add(decreeId);
    return { delivered: true, decree };
  }

  public buildCivicWork(
    workId: CivicWorkId,
    farming: FarmingSystem,
    relationships: RelationshipSystem
  ): CivicWorkBuildResult {
    const work = ECONOMY_DATA.civicWorks.find((w) => w.id === workId);
    if (!work) return { built: false, reason: 'invalid' };
    if (this.completedWorks.has(workId)) {
      return { built: false, reason: 'already_built' };
    }
    if (farming.gold < work.costGold || this.civicSeals < work.costSeals) {
      return { built: false, reason: 'insufficient_resources' };
    }

    farming.gold -= work.costGold;
    this.civicSeals -= work.costSeals;
    if (work.reputationEffect.benefactor !== 0) {
      relationships.addReputation('benefactor', work.reputationEffect.benefactor);
    }
    if (work.reputationEffect.tycoon !== 0) {
      relationships.addReputation('tycoon', work.reputationEffect.tycoon);
    }

    this.completedWorks.add(workId);
    return { built: true, work };
  }

  public restoreState(data: {
    civicSeals: number;
    completedDecreeIds: DecreeId[];
    completedWorkIds: CivicWorkId[];
    jobs?: CivicJobOrder[];
    lastJobsRefreshDay?: number;
    currentDay?: number;
  }): void {
    const safeDay = Math.max(1, Math.round(data.currentDay ?? 1));
    this.civicSeals = Math.max(0, Math.round(data.civicSeals));
    this.completedDecrees.clear();
    this.completedWorks.clear();
    for (const d of data.completedDecreeIds) this.completedDecrees.add(d);
    for (const w of data.completedWorkIds) this.completedWorks.add(w);

    const validJobs = Array.isArray(data.jobs)
      ? data.jobs
          .filter(
            (j): j is CivicJobOrder =>
              Boolean(j) &&
              typeof j.id === 'string' &&
              typeof j.npcId === 'string' &&
              typeof j.itemId === 'string' &&
              Boolean(ITEM_CATALOG[j.itemId]) &&
              typeof j.quantity === 'number' &&
              j.quantity > 0 &&
              typeof j.rewardGold === 'number' &&
              (j.status === 'available' || j.status === 'accepted' || j.status === 'completed')
          )
          .slice(0, CIVIC_JOBS_BATCH_SIZE)
          .map((j) => ({
            ...j,
            affinityBonus: typeof j.affinityBonus === 'number' ? j.affinityBonus : 30,
            createdDay: typeof j.createdDay === 'number' ? j.createdDay : safeDay,
            requestText: j.requestText ?? {
              'pt-BR': `Preciso de ${j.quantity}× ${ITEM_CATALOG[j.itemId].names['pt-BR']}.`,
              en: `I need ${j.quantity}× ${ITEM_CATALOG[j.itemId].names.en}.`,
            },
            thankYouText: j.thankYouText ?? {
              'pt-BR': 'Muito obrigado pela entrega! Aqui está o seu ouro!',
              en: 'Thank you so much for the delivery! Here is your gold!',
            },
          }))
      : [];

    if (validJobs.length > 0 && typeof data.lastJobsRefreshDay === 'number') {
      this.jobs = validJobs;
      this.lastJobsRefreshDay = Math.max(1, Math.round(data.lastJobsRefreshDay));
      this.ensureJobsUpToDate(safeDay);
    } else {
      this.lastJobsRefreshDay = safeDay;
      this.jobs = generateCivicJobsBatch(safeDay);
    }
  }
}
